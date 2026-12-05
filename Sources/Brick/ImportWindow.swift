import AppKit
import SwiftUI

/// File > Import…: bring in Arc spaces or Chrome-family bookmarks.
final class ImportWindowController: NSWindowController {
    private static var shared: ImportWindowController?

    static func show(store: BrowserStore, currentSpaceID: @escaping () -> UUID?) {
        if let open = shared, open.window?.isVisible == true {
            open.window?.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps: true)
            return
        }
        let controller = ImportWindowController(store: store, currentSpaceID: currentSpaceID)
        shared = controller
        controller.showWindow(nil)
        controller.window?.center()
        NSApp.activate(ignoringOtherApps: true)
    }

    private init(store: BrowserStore, currentSpaceID: @escaping () -> UUID?) {
        let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 600, height: 560),
                              styleMask: [.titled, .closable, .resizable, .fullSizeContentView], backing: .buffered, defer: false)
        window.title = "Import"
        window.titlebarAppearsTransparent = true
        window.titleVisibility = .hidden
        window.isMovableByWindowBackground = true
        window.isReleasedWhenClosed = false
        window.minSize = NSSize(width: 520, height: 480)
        super.init(window: window)
        window.contentView = NSHostingView(rootView: ImportView(store: store, currentSpaceID: currentSpaceID) { [weak window] in
            window?.close()
        })
    }

    required init?(coder: NSCoder) { fatalError() }
}

// MARK: - Sources

struct ImportSource: Identifiable {
    var id: String { name }
    let name: String
    let url: URL
    let isArc: Bool
    let bundleID: String?

    var subtitle: String { isArc ? "Spaces, pinned tabs, splits, favorites and history" : "Bookmarks" }

    /// The browser's own app icon, or nil when it isn't installed (a file chosen by hand).
    var appIcon: NSImage? {
        guard let bundleID, let app = NSWorkspace.shared.urlForApplication(withBundleIdentifier: bundleID) else { return nil }
        return NSWorkspace.shared.icon(forFile: app.path)
    }

    static func detected() -> [ImportSource] {
        let support = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        let candidates: [(String, String, Bool, String)] = [
            ("Arc", "Arc/StorableSidebar.json", true, "company.thebrowser.Browser"),
            ("Google Chrome", "Google/Chrome/Default/Bookmarks", false, "com.google.Chrome"),
            ("Brave", "BraveSoftware/Brave-Browser/Default/Bookmarks", false, "com.brave.Browser"),
            ("Microsoft Edge", "Microsoft Edge/Default/Bookmarks", false, "com.microsoft.edgemac"),
            ("Vivaldi", "Vivaldi/Default/Bookmarks", false, "com.vivaldi.Vivaldi"),
        ]
        return candidates.compactMap { name, path, isArc, bundleID in
            let url = support.appendingPathComponent(path)
            return FileManager.default.fileExists(atPath: url.path)
                ? ImportSource(name: name, url: url, isArc: isArc, bundleID: bundleID) : nil
        }
    }
}

/// A node with a stable id so the preview can toggle it.
struct PreviewNode: Identifiable {
    let id = UUID()
    var node: ImportNode
    var children: [PreviewNode]
    init(_ node: ImportNode) { self.node = node; children = node.children.map(PreviewNode.init) }

    /// The node minus unchecked descendants; nil if it is unchecked or an emptied folder.
    func filtered(excluding excluded: Set<UUID>) -> ImportNode? {
        guard !excluded.contains(id) else { return nil }
        if node.url != nil { return node }
        let kept = children.compactMap { $0.filtered(excluding: excluded) }
        guard !kept.isEmpty else { return nil }
        var copy = node
        copy.children = kept
        return copy
    }

    var optionalChildren: [PreviewNode]? { node.url == nil ? children : nil }
}

enum ImportLoaded {
    case arc([ImportedSpace])
    case bookmarks([ImportNode])
}

/// What the finished screen lists.
struct ImportSummary: Equatable {
    struct Line: Equatable { var symbol: String; var text: String }
    var lines: [Line]
    var problem: String?
}

enum ImportPhase {
    case choose
    case preview(ImportSource, ImportLoaded)
    case importing(ImportSource)
    case done(ImportSource, ImportSummary)
}

// MARK: - Counting

private func countSplits(_ nodes: [ImportNode]) -> Int {
    nodes.reduce(0) { $0 + ($1.isSplit ? 1 : 0) + countSplits($1.children) }
}

private func plural(_ n: Int, _ word: String, _ plural: String? = nil) -> String {
    "\(n.formatted()) \(n == 1 ? word : plural ?? word + "s")"
}

// MARK: - View

struct ImportView: View {
    let store: BrowserStore
    let currentSpaceID: () -> UUID?
    let close: () -> Void

    @State private var phase: ImportPhase
    @State private var sources = ImportSource.detected()
    @State private var tree: [PreviewNode] = []
    /// Arc only: each space's icon and colours, keyed by its top-level preview row.
    @State private var spaceLooks: [UUID: (icon: String?, theme: SpaceTheme?)] = [:]
    @State private var excluded = Set<UUID>()
    @State private var asNewSpace = false
    @State private var historyFiles: [URL] = []
    @State private var importHistory = true
    @State private var error: String?
    @State private var celebrate = false

    /// Debug snapshots only: a source to open straight into its preview.
    private let autoload: ImportSource?

    init(store: BrowserStore, currentSpaceID: @escaping () -> UUID?, phase: ImportPhase = .choose,
         autoload: ImportSource? = nil, close: @escaping () -> Void) {
        self.store = store
        self.currentSpaceID = currentSpaceID
        self.close = close
        self.autoload = autoload
        _phase = State(initialValue: phase)
    }

    var body: some View {
        ZStack {
            switch phase {
            case .choose: chooseScreen.transition(.opacity)
            case .preview(let source, let loaded): previewScreen(source, loaded).transition(.opacity)
            case .importing(let source): importingScreen(source).transition(.opacity)
            case .done(let source, let summary): doneScreen(source, summary).transition(.scale(scale: 0.96).combined(with: .opacity))
            }
        }
        .frame(minWidth: 520, minHeight: 480)
        .background(.background)
        .animation(.easeInOut(duration: 0.25), value: phaseKey)
        .onAppear { if let autoload { load(autoload) } }
    }

    private var phaseKey: Int {
        switch phase { case .choose: 0; case .preview: 1; case .importing: 2; case .done: 3 }
    }

    // MARK: Choose

    private var chooseScreen: some View {
        VStack(spacing: 0) {
            VStack(spacing: 8) {
                Image(systemName: "square.and.arrow.down.on.square")
                    .font(.system(size: 38, weight: .light))
                    .foregroundStyle(.tint)
                Text("Bring your browser with you").font(.title2.weight(.semibold))
                Text("Pick where to import from. Brick only reads the other browser's files and never changes them.")
                    .font(.callout).foregroundStyle(.secondary).multilineTextAlignment(.center)
                    .frame(maxWidth: 380)
            }
            .padding(.top, 44).padding(.bottom, 24)

            ScrollView {
                VStack(spacing: 10) {
                    ForEach(sources) { source in
                        SourceCard(source: source) { load(source) }
                    }
                    if sources.isEmpty {
                        Text("No supported browsers found on this Mac.").foregroundStyle(.secondary).padding(.vertical, 20)
                    }
                }
                .padding(.horizontal, 32)
            }

            if let error { errorLine(error).padding(.horizontal, 32) }
            HStack {
                Button("Choose a File…", action: chooseFile).buttonStyle(.link)
                Spacer()
                Button("Cancel", action: close).keyboardShortcut(.cancelAction)
            }
            .padding(.horizontal, 32).padding(.vertical, 18)
        }
    }

    // MARK: Preview

    private func previewScreen(_ source: ImportSource, _ loaded: ImportLoaded) -> some View {
        let isArc: Bool = { if case .arc = loaded { return true }; return false }()
        let chosen = tree.compactMap { $0.filtered(excluding: excluded) }
        let tabs = countTabs(chosen)
        let splits = countSplits(chosen)
        var facts: [String] = []
        if isArc { facts.append(plural(tree.filter { spaceLooks[$0.id] != nil && !excluded.contains($0.id) }.count, "space")) }
        facts.append(plural(tabs, "tab"))
        if splits > 0 { facts.append(plural(splits, "split view")) }
        if isArc && importHistory && !historyFiles.isEmpty { facts.append("history") }

        return VStack(spacing: 0) {
            HStack(spacing: 14) {
                SourceIcon(source: source, size: 44)
                VStack(alignment: .leading, spacing: 3) {
                    Text("Import from \(source.name)").font(.title3.weight(.semibold))
                    Text(facts.joined(separator: " · ")).font(.callout).foregroundStyle(.secondary)
                        .contentTransition(.numericText())
                        .animation(.default, value: tabs)
                }
                Spacer()
            }
            .padding(.horizontal, 24).padding(.top, 36).padding(.bottom, 14)

            List {
                OutlineGroup(tree, children: \.optionalChildren) { item in
                    previewRow(item)
                }
            }
            .listStyle(.inset)
            .scrollContentBackground(.hidden)
            .background(RoundedRectangle(cornerRadius: 10).fill(.quaternary.opacity(0.5)))
            .clipShape(RoundedRectangle(cornerRadius: 10))
            .padding(.horizontal, 24)

            VStack(alignment: .leading, spacing: 8) {
                if isArc {
                    if !historyFiles.isEmpty {
                        Toggle("Also import Arc's browsing history", isOn: $importHistory)
                    }
                    Text("Each Arc space becomes a Brick space with its icon and colours. Favorites join your favorites.")
                        .font(.caption).foregroundStyle(.secondary)
                } else {
                    Picker("Put them in", selection: $asNewSpace) {
                        Text("A folder in the current space").tag(false)
                        Text("A new space").tag(true)
                    }
                    .pickerStyle(.radioGroup)
                }
                if let error { errorLine(error) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, 24).padding(.top, 12)

            HStack {
                Button("Back") { error = nil; phase = .choose }
                Spacer()
                Button(tabs == 0 && !(isArc && importHistory && !historyFiles.isEmpty) ? "Nothing Selected" : "Import \(plural(tabs, "Tab"))") {
                    runImport(source, loaded)
                }
                .keyboardShortcut(.defaultAction)
                .buttonStyle(.borderedProminent)
                .disabled(tabs == 0 && !(isArc && importHistory && !historyFiles.isEmpty))
            }
            .padding(.horizontal, 24).padding(.vertical, 18)
        }
    }

    @ViewBuilder private func previewRow(_ item: PreviewNode) -> some View {
        let on = Binding(get: { !excluded.contains(item.id) }, set: { on in
            if on { excluded.remove(item.id) } else { excluded.insert(item.id) }
        })
        Toggle(isOn: on) {
            if let look = spaceLooks[item.id] {
                HStack(spacing: 10) {
                    SpaceChip(icon: look.icon, theme: look.theme)
                    Text(item.node.title).font(.body.weight(.medium)).lineLimit(1)
                    Spacer(minLength: 8)
                    Text(plural(countTabs(item.node.children), "tab")).font(.caption).foregroundStyle(.secondary)
                }
                .padding(.vertical, 3)
            } else {
                HStack(spacing: 8) {
                    Image(systemName: item.node.url != nil ? "globe" : item.node.isSplit ? "rectangle.split.2x1" : "folder")
                        .foregroundStyle(.secondary).frame(width: 16)
                    Text(item.node.title).lineLimit(1)
                    if let url = item.node.url, let host = URL(string: url)?.host {
                        Text(host).font(.caption).foregroundStyle(.tertiary).lineLimit(1)
                    }
                }
            }
        }
        .opacity(excluded.contains(item.id) ? 0.55 : 1)
    }

    // MARK: Importing and done

    private func importingScreen(_ source: ImportSource) -> some View {
        VStack(spacing: 16) {
            Spacer()
            SourceIcon(source: source, size: 56)
            ProgressView().controlSize(.regular)
            Text("Importing from \(source.name)…").font(.headline)
            Text("Reading history can take a few seconds.").font(.callout).foregroundStyle(.secondary)
            Spacer()
        }
        .frame(maxWidth: .infinity)
    }

    private func doneScreen(_ source: ImportSource, _ summary: ImportSummary) -> some View {
        VStack(spacing: 0) {
            Spacer()
            Image(systemName: "checkmark.circle.fill")
                .font(.system(size: 64))
                .foregroundStyle(.white, .green)
                .symbolEffect(.bounce, value: celebrate)
                .shadow(color: .green.opacity(0.35), radius: 14, y: 4)
                .padding(.bottom, 16)
            Text("You're all set").font(.title.weight(.semibold))
            Text("Your \(source.name) \(source.isArc ? "sidebar is" : "bookmarks are") now in Brick.")
                .font(.callout).foregroundStyle(.secondary).padding(.top, 4)

            VStack(alignment: .leading, spacing: 10) {
                ForEach(summary.lines, id: \.text) { line in
                    Label {
                        Text(line.text)
                    } icon: {
                        Image(systemName: line.symbol).foregroundStyle(.tint).frame(width: 20)
                    }
                }
                if let problem = summary.problem { errorLine(problem) }
            }
            .padding(20)
            .frame(maxWidth: 360, alignment: .leading)
            .background(RoundedRectangle(cornerRadius: 12).fill(.quaternary.opacity(0.5)))
            .padding(.top, 24)
            Spacer()
            HStack {
                Button("Import More") { error = nil; phase = .choose }
                Spacer()
                Button("Done", action: close).keyboardShortcut(.defaultAction).buttonStyle(.borderedProminent)
            }
            .padding(.horizontal, 24).padding(.vertical, 18)
        }
        .frame(maxWidth: .infinity)
        .onAppear { DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) { celebrate.toggle() } }
    }

    private func errorLine(_ text: String) -> some View {
        Label(text, systemImage: "exclamationmark.triangle.fill")
            .font(.callout).foregroundStyle(.orange)
    }

    // MARK: Actions

    private func chooseFile() {
        let panel = NSOpenPanel()
        panel.message = "Choose a Chrome-family Bookmarks file or Arc's StorableSidebar.json"
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = false
        guard panel.runModal() == .OK, let url = panel.url else { return }
        let isArc = url.lastPathComponent.localizedCaseInsensitiveContains("StorableSidebar")
        load(ImportSource(name: isArc ? "Arc" : url.lastPathComponent, url: url, isArc: isArc,
                          bundleID: isArc ? "company.thebrowser.Browser" : nil))
    }

    private func load(_ source: ImportSource) {
        error = nil; excluded = []; spaceLooks = [:]; historyFiles = []
        do {
            let data = try Data(contentsOf: source.url)
            if source.isArc {
                let spaces = try parseArcSidebar(data)
                historyFiles = arcHistoryFiles(besideSidebar: source.url)
                var rows = spaces.map { PreviewNode(ImportNode(title: $0.name, url: nil, children: $0.pinned)) }
                for (row, space) in zip(rows, spaces) { spaceLooks[row.id] = (space.icon, space.theme) }
                if let favorites = spaces.first?.favorites, !favorites.isEmpty {
                    rows.append(PreviewNode(ImportNode(title: "Favorites", url: nil, children: favorites)))
                }
                tree = rows
                phase = .preview(source, .arc(spaces))
            } else {
                let nodes = try parseChromeBookmarks(data)
                guard !nodes.isEmpty else { error = "No bookmarks found in \(source.name)."; return }
                tree = nodes.map(PreviewNode.init)
                phase = .preview(source, .bookmarks(nodes))
            }
        } catch {
            self.error = error.localizedDescription
        }
    }

    private func runImport(_ source: ImportSource, _ loaded: ImportLoaded) {
        error = nil
        switch loaded {
        case .arc(let spaces):
            // Rows are the spaces in order, then Favorites.
            var chosen: [ImportedSpace] = []
            for (i, space) in spaces.enumerated() where i < tree.count && !excluded.contains(tree[i].id) {
                var copy = space
                copy.pinned = tree[i].children.compactMap { $0.filtered(excluding: excluded) }
                copy.favorites = []
                chosen.append(copy)
            }
            var favorites: [ImportNode] = []
            if tree.count > spaces.count, let kept = tree[spaces.count].filtered(excluding: excluded) { favorites = kept.children }
            if !favorites.isEmpty {
                if chosen.isEmpty, let first = spaces.first {
                    chosen.append(ImportedSpace(name: first.name, pinned: [], favorites: favorites, icon: first.icon, theme: first.theme))
                } else {
                    chosen[0].favorites = favorites
                }
            }
            let history = importHistory ? historyFiles : []
            phase = .importing(source)
            Task { @MainActor in
                // Reading history is the slow part: off the main thread. The sidebar changes happen back on it.
                let (read, problem) = await Task.detached(priority: .userInitiated) { () -> ([HistoryEntry], String?) in
                    do { return (try history.flatMap { try readChromiumHistory($0) }, nil) }
                    catch { return ([], "History couldn't be read: \(error.localizedDescription)") }
                }.value
                do {
                    var lines: [ImportSummary.Line] = []
                    if !chosen.isEmpty {
                        let result = store.importSpaces(chosen)
                        lines.append(.init(symbol: "square.stack.3d.up", text: "\(plural(chosen.count, "space")) added with their icons and colours"))
                        lines.append(.init(symbol: "pin", text: "\(plural(result.imported, "tab")) pinned"))
                        let splits = countSplits(chosen.flatMap(\.pinned))
                        if splits > 0 { lines.append(.init(symbol: "rectangle.split.2x1", text: plural(splits, "split view"))) }
                        if !favorites.isEmpty { lines.append(.init(symbol: "star", text: "\(plural(countTabs(favorites), "favorite")) added")) }
                        if result.skippedDuplicates > 0 {
                            lines.append(.init(symbol: "arrow.triangle.merge", text: "\(plural(result.skippedDuplicates, "duplicate")) skipped"))
                        }
                    }
                    if !read.isEmpty {
                        let added = HistoryStore.shared.importEntries(read)
                        lines.append(.init(symbol: "clock.arrow.circlepath",
                                           text: "\(plural(read.count, "history page")) imported" + (added < read.count ? " (\(added.formatted()) new)" : "")))
                    }
                    phase = .done(source, ImportSummary(lines: lines, problem: problem))
                }
            }
        case .bookmarks:
            let nodes = tree.compactMap { $0.filtered(excluding: excluded) }
            guard !nodes.isEmpty else { return }
            let result: BrowserStore.ImportResult
            let place: String
            if asNewSpace {
                result = store.importNodes(nodes, into: .newSpace(name: "\(source.name) Import"))
                place = "In a new space, “\(source.name) Import”"
            } else if let spaceID = currentSpaceID() {
                result = store.importNodes(nodes, into: .folder(in: spaceID, name: "Imported from \(source.name)"))
                let spaceName = store.state.spaces.first { $0.id == spaceID }?.name ?? "the current space"
                place = "In the folder “Imported from \(source.name)” in \(spaceName)"
            } else {
                error = "Open a Brick window first."
                return
            }
            var lines = [ImportSummary.Line(symbol: "bookmark", text: "\(plural(result.imported, "bookmark")) imported"),
                         ImportSummary.Line(symbol: "folder", text: place)]
            if result.skippedDuplicates > 0 {
                lines.append(.init(symbol: "arrow.triangle.merge", text: "\(plural(result.skippedDuplicates, "duplicate")) skipped"))
            }
            phase = .done(source, ImportSummary(lines: lines))
        }
    }
}

// MARK: - Pieces

private struct SourceIcon: View {
    let source: ImportSource
    let size: CGFloat
    var body: some View {
        if let icon = source.appIcon {
            Image(nsImage: icon).resizable().interpolation(.high).frame(width: size, height: size)
        } else {
            Image(systemName: source.isArc ? "sidebar.left" : "book.closed")
                .font(.system(size: size * 0.45))
                .foregroundStyle(.secondary)
                .frame(width: size, height: size)
                .background(RoundedRectangle(cornerRadius: size * 0.22).fill(.quaternary))
        }
    }
}

private struct SourceCard: View {
    let source: ImportSource
    let action: () -> Void
    @State private var hovering = false

    var body: some View {
        Button(action: action) {
            HStack(spacing: 14) {
                SourceIcon(source: source, size: 40)
                VStack(alignment: .leading, spacing: 2) {
                    HStack(spacing: 6) {
                        Text(source.name).font(.headline)
                        if source.isArc {
                            Text("Recommended").font(.caption2.weight(.semibold))
                                .padding(.horizontal, 6).padding(.vertical, 2)
                                .background(Capsule().fill(.tint.opacity(0.15)))
                                .foregroundStyle(.tint)
                        }
                    }
                    Text(source.subtitle).font(.callout).foregroundStyle(.secondary)
                }
                Spacer()
                Image(systemName: "chevron.right").font(.callout.weight(.semibold)).foregroundStyle(.tertiary)
                    .offset(x: hovering ? 3 : 0)
            }
            .padding(14)
            .contentShape(RoundedRectangle(cornerRadius: 12))
            .background(RoundedRectangle(cornerRadius: 12).fill(hovering ? AnyShapeStyle(.quaternary) : AnyShapeStyle(.quaternary.opacity(0.5))))
            .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(.separator.opacity(hovering ? 1 : 0.5)))
            .scaleEffect(hovering ? 1.01 : 1)
        }
        .buttonStyle(.plain)
        .onHover { hovering = $0 }
        .animation(.easeOut(duration: 0.15), value: hovering)
    }
}

/// A space's emoji on its own colours, like the space buttons in the sidebar.
private struct SpaceChip: View {
    let icon: String?
    let theme: SpaceTheme?
    var body: some View {
        let colors = theme.map { [$0.top.color, $0.bottom.color] } ?? [Color.secondary.opacity(0.25), Color.secondary.opacity(0.4)]
        Text(icon ?? "•")
            .font(.system(size: 14))
            .frame(width: 28, height: 28)
            .background(RoundedRectangle(cornerRadius: 7).fill(LinearGradient(colors: colors, startPoint: .top, endPoint: .bottom)))
            .overlay(RoundedRectangle(cornerRadius: 7).strokeBorder(.white.opacity(0.25)))
    }
}
