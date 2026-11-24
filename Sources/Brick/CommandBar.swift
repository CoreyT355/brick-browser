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

/// ⌘T / ⌘L floating command bar. Rows: "open what you typed", matching tabs, actions, then history.
final class CommandBarController: NSObject, ObservableObject {
    @Published var query = ""
    @Published var highlighted = 0
    private(set) var editingCurrentURL = false
    /// Set when the bar is picking the content of a new split pane for this row.
    private(set) var splitTarget: UUID?

    /// Supplied by the app delegate, which owns the menu selectors.
    var actionsProvider: (() -> [CommandAction])?

    private let store: BrowserStore
    private let session: WindowSession
    private var panel: CommandPanel?
    private var keyMonitor: Any?

    init(store: BrowserStore, session: WindowSession) { self.store = store; self.session = session }

    enum Row: Identifiable {
        case open(String)
        case tab(BrowserStore.Match)
        case history(HistoryEntry)
        case action(CommandAction)
        var id: String {
            switch self {
            case .open(let s): "open:\(s)"
            case .tab(let m): m.id.uuidString
            case .history(let h): "history:\(h.url)"
            case .action(let a): "action:\(a.id)"
            }
        }
    }

    var rows: [Row] {
        let q = query.trimmingCharacters(in: .whitespaces)
        guard !q.isEmpty else { return [] }
        let tabs = store.search(q)
        var rows: [Row] = [.open(q)] + tabs.map(Row.tab)
        if q.count >= 2, let provider = actionsProvider {
            let scored = provider().compactMap { a in fuzzyScore(query: q, candidate: a.title).map { (a, $0) } }
            rows += scored.sorted { $0.1 > $1.1 }.prefix(5).map { Row.action($0.0) }
        }
        let openURLs = Set(tabs.map(\.url))
        rows += HistoryStore.shared.search(q, limit: 12).filter { !openURLs.contains($0.url) }.prefix(6).map(Row.history)
        return rows
    }

    var isVisible: Bool { panel?.isVisible ?? false }

    /// Shows the bar centered on `area` (a screen rect: the page area), or on the window when it is nil.
    func show(over window: NSWindow, centeredOn area: NSRect? = nil, editingCurrentURL: Bool, splitTarget: UUID? = nil) {
        self.editingCurrentURL = editingCurrentURL
        self.splitTarget = splitTarget
        let current = session.selectedItemID.flatMap { store.live[$0]?.url ?? store.item($0)?.tabData?.url }
        query = editingCurrentURL ? (current ?? "") : ""
        highlighted = 0

        let panel = self.panel ?? makePanel()
        self.panel = panel
        let size = NSSize(width: 640, height: 380)
        let frame = area ?? window.frame
        panel.setFrame(commandBarFrame(size: size, centeredOn: frame), display: true)
        window.addChildWindow(panel, ordered: .above)
        panel.makeKeyAndOrderFront(nil)
        installKeyMonitor()
    }

    func hide() {
        splitTarget = nil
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
        switch rows[highlighted] {
        case .open(let text):
            if let target { session.addPane(toRow: target, url: text) }
            else if editingCurrentURL { session.navigateSelected(to: text) } else { session.openTab(text) }
        case .tab(let match):
            if let target { session.addPane(toRow: target, existing: match.id) } else { session.reveal(match.id) }
        case .history(let entry):
            if let target { session.addPane(toRow: target, url: entry.url) }
            else if editingCurrentURL { session.navigateSelected(to: entry.url) } else { session.openTab(entry.url) }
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

    /// Arrow keys / escape go to us, not the text field's field editor.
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

struct CommandBarView: View {
    @ObservedObject var controller: CommandBarController
    @FocusState private var focused: Bool

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 10) {
                Image(systemName: "magnifyingglass").foregroundStyle(.softLabel)
                TextField("Search or enter URL…", text: $controller.query)
                    .textFieldStyle(.plain)
                    .font(.system(size: 20))
                    .focused($focused)
                    .onChange(of: controller.query) { controller.highlighted = 0 }
            }
            .padding(16)

            let rows = controller.rows
            if !rows.isEmpty {
                Divider()
                ScrollView {
                    VStack(spacing: 2) {
                        ForEach(Array(rows.enumerated()), id: \.element.id) { i, row in
                            rowView(row)
                                .padding(.horizontal, 12).frame(height: 40)
                                .background(RoundedRectangle(cornerRadius: 8)
                                    .fill(i == controller.highlighted ? Color.rowHighlight : .clear))
                                .foregroundStyle(i == controller.highlighted ? Color.white : Color.primary)
                                .contentShape(Rectangle())
                                .onTapGesture { controller.highlighted = i; controller.commit() }
                        }
                    }
                    .padding(8)
                }
            }
            Spacer(minLength: 0)
        }
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 14))
        .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(.white.opacity(0.15)))
        .onAppear { focused = true }
    }

    @ViewBuilder
    private func rowView(_ row: CommandBarController.Row) -> some View {
        switch row {
        case .open(let text):
            let url = text.resolvedURL
            let isSearch = url == BrickSettings.shared.searchURL(for: text)
            HStack {
                Image(systemName: isSearch ? "magnifyingglass" : "arrow.up.right.square")
                Text(isSearch ? "Search for “\(text)”" : url).lineLimit(1)
                Spacer()
                Text(controller.splitTarget != nil ? "Add Pane" : (controller.editingCurrentURL ? "Go" : "New Tab")).font(.caption).opacity(0.85)
            }
        case .tab(let match):
            HStack {
                Image(systemName: "square.on.square")
                VStack(alignment: .leading, spacing: 1) {
                    Text(match.title).lineLimit(1)
                    Text(match.url.displayHost).font(.caption).opacity(0.85)
                }
                Spacer()
                Text(match.spaceName.map { "Switch to Tab · \($0)" } ?? "Favorite").font(.caption).opacity(0.85)
            }
        case .history(let entry):
            HStack {
                Image(systemName: "clock")
                VStack(alignment: .leading, spacing: 1) {
                    Text(entry.title.isEmpty ? entry.url.displayHost : entry.title).lineLimit(1)
                    Text(entry.url.displayHost).font(.caption).opacity(0.85)
                }
                Spacer()
                Text("History").font(.caption).opacity(0.85)
            }
        case .action(let action):
            HStack {
                Image(systemName: action.symbol)
                Text(action.title).lineLimit(1)
                Spacer()
                Text(action.shortcut ?? "Action").font(.caption).opacity(0.85)
            }
        }
    }
}

/// The command bar's frame: centered on the area, kept inside it when the area is smaller than the bar.
func commandBarFrame(size: NSSize, centeredOn area: NSRect) -> NSRect {
    let x = area.midX - size.width / 2
    let y = min(max(area.midY - size.height / 2, area.minY), area.maxY - size.height)
    return NSRect(x: x.rounded(), y: y.rounded(), width: size.width, height: size.height)
}
