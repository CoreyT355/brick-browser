import AppKit
import SwiftUI

/// Something the command bar can run (the same code paths as the menu items).
struct CommandAction: Identifiable {
    let id: String
    let title: String
    let symbol: String
    var shortcut: String?
    let run: () -> Void
}

/// ⌘T / ⌘L floating command bar, as Arc's: recent tabs before you type; then what you typed (autocompleted inline to
/// a site you've been to), search suggestions, matching tabs, actions and history. The panel grows with its rows.
final class CommandBarController: NSObject, ObservableObject {
    /// What the user typed (without the selected inline completion).
    @Published private(set) var query = ""
    @Published var highlighted = 0
    /// The inline completion shown selected after the typed text, and where Return then goes.
    @Published private(set) var completion: (display: String, url: String)?
    @Published private(set) var suggestions: [String] = []
    /// Tabs used most recently, offered before anything is typed.
    @Published private(set) var recent: [BrowserStore.Match] = []
    /// What the bar lists, worked out once per change (typing, suggestions or history arriving), not on every redraw
    /// or key press: it searches the open tabs and up to 20,000 history entries.
    @Published private(set) var rows: [Row] = []
    /// Matches for the typed text. History is searched off the main thread, so typing never waits for it.
    private var tabMatches: [BrowserStore.Match] = []
    private var historyMatches: [HistoryEntry] = []
    private var historyTask: Task<Void, Never>?
    private(set) var editingCurrentURL = false
    /// Set when the bar is picking the content of a new split pane for this row.
    private(set) var splitTarget: UUID?

    /// Supplied by the app delegate, which owns the menu selectors.
    var actionsProvider: (() -> [CommandAction])?

    private let store: BrowserStore
    private let session: WindowSession
    private var panel: CommandPanel?
    private var keyMonitor: Any?
    weak var field: NSTextField?
    /// The first edit replaces the whole (selected) current address when ⌘L opened the bar.
    private var replacingAll = false
    private var suggestionTask: Task<Void, Never>?
    /// The panel's top edge and centre (screen coordinates): it grows downward from there.
    private var anchor = NSPoint.zero

    static let width: CGFloat = 640
    static let fieldHeight: CGFloat = 60
    static let rowHeight: CGFloat = 42
    static let maxVisibleRows = 9

    init(store: BrowserStore, session: WindowSession) { self.store = store; self.session = session }

    enum Row: Identifiable {
        case open(String)
        case search(String)
        case tab(BrowserStore.Match)
        case history(HistoryEntry)
        case action(CommandAction)
        var id: String {
            switch self {
            case .open(let s): "open:\(s)"
            case .search(let s): "search:\(s)"
            case .tab(let m): m.id.uuidString
            case .history(let h): "history:\(h.url)"
            case .action(let a): "action:\(a.id)"
            }
        }
    }

    private func refreshRows() {
        rows = makeRows()
        if !rows.indices.contains(highlighted) { highlighted = 0 }
    }

    private func makeRows() -> [Row] {
        let q = query.trimmingCharacters(in: .whitespaces)
        guard !q.isEmpty else { return editingCurrentURL ? [] : recent.map(Row.tab) }
        var rows: [Row] = []
        if let completion {
            rows += [.open(completion.url), .search(q)]
        } else {
            rows.append(.open(q))
        }
        rows += suggestions.prefix(4).map(Row.search)
        let tabs = tabMatches
        rows += tabs.map(Row.tab)
        if q.count >= 2, let provider = actionsProvider {
            // Prefix or word-start matches only: scattered letters ("yo" in "Copy URL") would crowd out sites.
            let scored = provider().compactMap { a in
                fuzzyScore(query: q, candidate: a.title).flatMap { $0 >= 2 ? (a, $0) : nil }
            }
            rows += scored.sorted { $0.1 > $1.1 }.prefix(5).map { Row.action($0.0) }
        }
        var shown = Set(tabs.map(\.url))
        if let completion { shown.insert(completion.url) }
        rows += historyMatches.filter { !shown.contains($0.url) }.prefix(6).map(Row.history)
        var seen = Set<String>()
        return rows.filter { seen.insert($0.id).inserted }
    }

    var isVisible: Bool { panel?.isVisible ?? false }

    /// Shows the bar centered on `area` (a screen rect: the page area), or on the window when it is nil.
    func show(over window: NSWindow, centeredOn area: NSRect? = nil, editingCurrentURL: Bool, splitTarget: UUID? = nil) {
        self.editingCurrentURL = editingCurrentURL
        self.splitTarget = splitTarget
        let current = session.selectedItemID.flatMap { store.live[$0]?.url ?? store.item($0)?.tabData?.url }
        query = editingCurrentURL ? (current ?? "") : ""
        completion = nil
        suggestions = []
        suggestionTask?.cancel()
        historyTask?.cancel()
        historyMatches = []
        recent = store.recentTabs(excluding: session.selectedItemID, limit: 6)
        highlighted = 0
        replacingAll = editingCurrentURL
        // ⌘L opens on the current address: list what matches it, as if it had been typed.
        let q = query.trimmingCharacters(in: .whitespaces)
        tabMatches = store.search(q)
        refreshRows()
        requestHistory(for: q, typed: query, grew: false)

        let panel = self.panel ?? makePanel()
        self.panel = panel
        // Placed as if at full height, centered on the area, then grown downward from that top edge as rows arrive.
        let full = commandBarFrame(size: NSSize(width: Self.width, height: Self.height(forRows: Self.maxVisibleRows)),
                                   centeredOn: area ?? window.frame)
        anchor = NSPoint(x: full.midX, y: full.maxY - full.height * 0.12)
        fit(rowCount: rows.count)
        window.addChildWindow(panel, ordered: .above)
        panel.makeKeyAndOrderFront(nil)
        if let field {
            field.stringValue = query
            panel.makeFirstResponder(field)
            field.currentEditor()?.selectAll(nil)
        }
        installKeyMonitor()
    }

    static func height(forRows count: Int) -> CGFloat {
        count == 0 ? fieldHeight : fieldHeight + 1 + 16 + CGFloat(min(count, maxVisibleRows)) * rowHeight
    }

    /// Sizes the panel for `rowCount` rows, keeping its top edge where it opened.
    func fit(rowCount: Int) {
        guard let panel else { return }
        let height = Self.height(forRows: rowCount)
        let frame = NSRect(x: (anchor.x - Self.width / 2).rounded(), y: (anchor.y - height).rounded(),
                           width: Self.width, height: height)
        if panel.frame != frame { panel.setFrame(frame, display: true) }
    }

    /// The field's text changed (typing, deleting, pasting). Completes inline only when the text grew at the end, so
    /// deleting a completion doesn't bring it straight back.
    func textChanged(to text: String) {
        let grew = replacingAll || (text.count > query.count && text.hasPrefix(query))
        replacingAll = false
        query = text
        highlighted = 0
        let q = text.trimmingCharacters(in: .whitespaces)
        tabMatches = store.search(q)
        // Until this text's history arrives, complete from the last results: they still hold every match for the
        // longer text, and InlineCompletion only offers a URL the text fits.
        completion = grew ? InlineCompletion.complete(text, urls: historyMatches.map(\.url) + tabMatches.map(\.url)) : nil
        showCompletion(typed: text)
        requestSuggestions(for: q)
        refreshRows()
        requestHistory(for: q, typed: text, grew: grew)
    }

    /// Puts the completion in the field, selected after the typed text.
    private func showCompletion(typed text: String) {
        guard let completion, let editor = field?.currentEditor() else { return }
        let typedLength = (text as NSString).length
        let fullLength = (completion.display as NSString).length
        if fullLength > typedLength {
            editor.string = completion.display
            editor.selectedRange = NSRange(location: typedLength, length: fullLength - typedLength)
        }
    }

    /// Searches history on a background thread (a copy of the index), then updates the rows and the completion if
    /// the text hasn't changed meanwhile.
    private func requestHistory(for q: String, typed text: String, grew: Bool) {
        historyTask?.cancel()
        guard !q.isEmpty else { historyMatches = []; return }
        let index = HistoryStore.shared.snapshot
        historyTask = Task { @MainActor [weak self] in
            let found = await Task.detached(priority: .userInitiated) { index.search(q, limit: 12, now: Date()) }.value
            guard !Task.isCancelled, let self, self.query == text else { return }
            self.historyMatches = found
            if grew, let editor = self.field?.currentEditor() {
                // Only while the field still shows what we left there: the typed text, with any completion selected.
                let typedLength = (text as NSString).length
                let range = editor.selectedRange
                let untouched = range.location == typedLength && NSMaxRange(range) == (editor.string as NSString).length
                if untouched {
                    let better = InlineCompletion.complete(text, urls: found.map(\.url) + self.tabMatches.map(\.url))
                    if better?.url != self.completion?.url || better?.display != self.completion?.display {
                        self.completion = better
                        if better == nil { editor.string = text; editor.selectedRange = NSRange(location: typedLength, length: 0) }
                        else { self.showCompletion(typed: text) }
                    }
                }
            }
            self.refreshRows()
        }
    }

    /// Tab (or → at the end) keeps the completion: it becomes typed text.
    private func acceptCompletion() -> Bool {
        guard let completion, let editor = field?.currentEditor() else { return false }
        editor.string = completion.display
        editor.selectedRange = NSRange(location: (completion.display as NSString).length, length: 0)
        query = completion.display
        self.completion = nil
        refreshRows()
        return true
    }

    private func requestSuggestions(for q: String) {
        suggestionTask?.cancel()
        let settings = BrickSettings.shared
        guard settings.showSearchSuggestions, !q.isEmpty, !q.contains("://") else { suggestions = []; return }
        let engine = settings.searchEngine
        suggestionTask = Task { @MainActor [weak self] in
            try? await Task.sleep(nanoseconds: 120_000_000)
            guard !Task.isCancelled else { return }
            let results = await SearchSuggestions.fetch(q, engine: engine)
            guard !Task.isCancelled, let self, self.query.trimmingCharacters(in: .whitespaces) == q else { return }
            self.suggestions = results
            self.refreshRows()
        }
    }

    func hide() {
        splitTarget = nil
        suggestionTask?.cancel()
        historyTask?.cancel()
        if let monitor = keyMonitor { NSEvent.removeMonitor(monitor) }
        keyMonitor = nil
        guard let panel else { return }
        panel.parent?.removeChildWindow(panel)
        panel.orderOut(nil)
        panel.parent?.makeKey()
    }

    func commit() {
        let rows = self.rows
        let target = splitTarget
        guard rows.indices.contains(highlighted) else { return hide() }
        func open(_ url: String) {
            if let target { session.addPane(toRow: target, url: url) }
            else if editingCurrentURL { session.navigateSelected(to: url) } else { session.openTab(url) }
        }
        switch rows[highlighted] {
        case .open(let text): open(text)
        case .search(let text): open(BrickSettings.shared.searchURL(for: text))
        case .tab(let match):
            if let target { session.addPane(toRow: target, existing: match.id) } else { session.reveal(match.id) }
        case .history(let entry): open(entry.url)
        case .action(let action):
            hide()
            action.run()
            return
        }
        hide()
    }

    private func makePanel() -> CommandPanel {
        let panel = CommandPanel(contentRect: .zero, styleMask: [.borderless, .nonactivatingPanel],
                                 backing: .buffered, defer: false)
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = true
        panel.level = .floating
        let host = NSHostingView(rootView: CommandBarView(controller: self))
        panel.contentView = host
        panel.onResignKey = { [weak self] in self?.hide() }
        return panel
    }

    /// Arrow keys, Tab, Return and Escape go to us, not the text field's field editor.
    private func installKeyMonitor() {
        if keyMonitor != nil { return }
        keyMonitor = NSEvent.addLocalMonitorForEvents(matching: .keyDown) { [weak self] event in
            guard let self, self.panel?.isKeyWindow == true else { return event }
            let count = self.rows.count
            switch event.keyCode {
            case 53: self.hide(); return nil                                   // esc
            case 125: if count > 0 { self.highlighted = (self.highlighted + 1) % count }; return nil  // ↓
            case 126: if count > 0 { self.highlighted = (self.highlighted - 1 + count) % count }; return nil // ↑
            case 36, 76: self.commit(); return nil                             // return / enter
            case 48: return self.acceptCompletion() ? nil : event              // tab
            default: return event
            }
        }
    }
}

final class CommandPanel: NSPanel {
    var onResignKey: (() -> Void)?
    override var canBecomeKey: Bool { true }
    override func resignKey() {
        super.resignKey()
        onResignKey?()
    }
}

/// The bar's text field: AppKit's, so an inline completion can sit selected after the typed text.
struct CommandField: NSViewRepresentable {
    let controller: CommandBarController

    func makeCoordinator() -> Coordinator { Coordinator(controller: controller) }

    func makeNSView(context: Context) -> NSTextField {
        let field = NSTextField()
        field.isBordered = false
        field.drawsBackground = false
        field.focusRingType = .none
        field.font = .systemFont(ofSize: 20)
        field.placeholderString = "Search or enter URL…"
        field.cell?.isScrollable = true
        field.cell?.wraps = false
        field.delegate = context.coordinator
        controller.field = field
        return field
    }

    func updateNSView(_ field: NSTextField, context: Context) {}

    final class Coordinator: NSObject, NSTextFieldDelegate {
        let controller: CommandBarController
        init(controller: CommandBarController) { self.controller = controller }
        func controlTextDidChange(_ notification: Notification) {
            guard let field = notification.object as? NSTextField else { return }
            controller.textChanged(to: field.stringValue)
        }
    }
}

struct CommandBarView: View {
    @ObservedObject var controller: CommandBarController

    var body: some View {
        let rows = controller.rows
        VStack(spacing: 0) {
            HStack(spacing: 10) {
                Image(systemName: controller.editingCurrentURL ? "link" : "magnifyingglass").foregroundStyle(.softLabel)
                CommandField(controller: controller)
            }
            .padding(.horizontal, 16)
            .frame(height: CommandBarController.fieldHeight)

            if !rows.isEmpty {
                Divider()
                ScrollViewReader { proxy in
                    ScrollView {
                        VStack(spacing: 2) {
                            ForEach(Array(rows.enumerated()), id: \.element.id) { i, row in
                                let selected = i == controller.highlighted
                                rowView(row, selected: selected)
                                    .padding(.horizontal, 12).frame(height: CommandBarController.rowHeight - 2)
                                    .background(RoundedRectangle(cornerRadius: 8)
                                        .fill(selected ? Color.rowHighlight : .clear))
                                    .foregroundStyle(selected ? Color.white : Color.primary)
                                    .contentShape(Rectangle())
                                    .onHover { inside in if inside { controller.highlighted = i } }
                                    .onTapGesture { controller.highlighted = i; controller.commit() }
                                    .id(row.id)
                            }
                        }
                        .padding(8)
                    }
                    .onChange(of: controller.highlighted) { _, i in
                        if rows.indices.contains(i) { proxy.scrollTo(rows[i].id) }
                    }
                }
            }
        }
        .frame(width: CommandBarController.width, height: CommandBarController.height(forRows: rows.count), alignment: .top)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(.white.opacity(0.15)))
        .onChange(of: rows.count) { _, n in controller.fit(rowCount: n) }
    }

    private func trailing(_ text: String) -> some View {
        Text(text).font(.caption).opacity(0.85)
    }

    @ViewBuilder
    private func rowView(_ row: CommandBarController.Row, selected: Bool) -> some View {
        switch row {
        case .open(let text):
            let url = text.resolvedURL
            let isSearch = url == BrickSettings.shared.searchURL(for: text)
            HStack(spacing: 10) {
                if isSearch { Image(systemName: "magnifyingglass").frame(width: 18) } else { SiteIcon(page: url).frame(width: 18) }
                Text(isSearch ? "Search for “\(text)”" : url.shortDisplayURL).lineLimit(1)
                Spacer()
                trailing(controller.splitTarget != nil ? "Add Pane" : (controller.editingCurrentURL ? "Go" : "Open"))
            }
        case .search(let text):
            HStack(spacing: 10) {
                Image(systemName: "magnifyingglass").frame(width: 18)
                Text(text).lineLimit(1)
                Spacer()
                trailing(BrickSettings.shared.searchEngine.displayName)
            }
        case .tab(let match):
            HStack(spacing: 10) {
                SiteIcon(page: match.url, icon: match.favicon).frame(width: 18)
                VStack(alignment: .leading, spacing: 1) {
                    Text(match.title.isEmpty ? match.url.displayHost : match.title).lineLimit(1)
                    Text(match.url.displayHost).font(.caption).opacity(0.75)
                }
                Spacer()
                trailing(match.spaceName.map { "Switch to Tab · \($0)" } ?? "Favorite")
            }
        case .history(let entry):
            HStack(spacing: 10) {
                SiteIcon(page: entry.url).frame(width: 18)
                VStack(alignment: .leading, spacing: 1) {
                    Text(entry.title.isEmpty ? entry.url.displayHost : entry.title).lineLimit(1)
                    Text(entry.url.displayHost).font(.caption).opacity(0.75)
                }
                Spacer()
                trailing("History")
            }
        case .action(let action):
            HStack(spacing: 10) {
                Image(systemName: action.symbol).frame(width: 18)
                Text(action.title).lineLimit(1)
                Spacer()
                trailing(action.shortcut ?? "Action")
            }
        }
    }
}

/// A site's icon: the tab's own favicon when known, else the site's /favicon.ico, else a globe.
struct SiteIcon: View {
    let page: String
    var icon: String? = nil

    private var url: URL? {
        if let icon, let url = URL(string: icon) { return url }
        guard let page = URL(string: page), let scheme = page.scheme, let host = page.host else { return nil }
        return URL(string: "\(scheme)://\(host)/favicon.ico")
    }

    var body: some View {
        AsyncImage(url: url) { image in
            image.resizable().interpolation(.high)
        } placeholder: {
            Image(systemName: "globe").resizable().opacity(0.6)
        }
        .frame(width: 16, height: 16)
        .clipShape(RoundedRectangle(cornerRadius: 3))
    }
}

extension String {
    /// "https://www.youtube.com/" → "youtube.com"; "https://github.com/a/b" → "github.com/a/b".
    var shortDisplayURL: String {
        var s = Substring(self)
        for prefix in ["https://", "http://"] where s.hasPrefix(prefix) { s = s.dropFirst(prefix.count) }
        if s.hasPrefix("www.") { s = s.dropFirst(4) }
        if s.hasSuffix("/") && s.filter({ $0 == "/" }).count == 1 { s = s.dropLast() }
        return String(s)
    }
}

/// The command bar's frame: centered on the area, kept inside it when the area is smaller than the bar.
func commandBarFrame(size: NSSize, centeredOn area: NSRect) -> NSRect {
    let x = area.midX - size.width / 2
    let y = min(max(area.midY - size.height / 2, area.minY), area.maxY - size.height)
    return NSRect(x: x.rounded(), y: y.rounded(), width: size.width, height: size.height)
}
