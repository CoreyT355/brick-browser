import AppKit
import SwiftUI

/// File > Import…: bring in Arc spaces or Chrome-family bookmarks.
final class ImportWindowController: NSWindowController {
    private static var shared: ImportWindowController?

    static func show(store: BrowserStore, currentSpaceID: @escaping () -> UUID?) {
        let controller = ImportWindowController(store: store, currentSpaceID: currentSpaceID)
        shared = controller
        controller.showWindow(nil)
        controller.window?.center()
        NSApp.activate(ignoringOtherApps: true)
    }

    private init(store: BrowserStore, currentSpaceID: @escaping () -> UUID?) {
        let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 560, height: 520),
                              styleMask: [.titled, .closable, .resizable], backing: .buffered, defer: false)
        window.title = "Import"
        window.isReleasedWhenClosed = false
        super.init(window: window)
        window.contentView = NSHostingView(rootView: ImportView(store: store, currentSpaceID: currentSpaceID))
    }

    required init?(coder: NSCoder) { fatalError() }
}

private struct ImportSource: Identifiable {
    var id: String { name }
    let name: String
    let url: URL
    let isArc: Bool

    static func detected() -> [ImportSource] {
        let support = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        let candidates: [(String, String, Bool)] = [
            ("Arc", "Arc/StorableSidebar.json", true),
            ("Google Chrome", "Google/Chrome/Default/Bookmarks", false),
            ("Brave", "BraveSoftware/Brave-Browser/Default/Bookmarks", false),
            ("Microsoft Edge", "Microsoft Edge/Default/Bookmarks", false),
            ("Vivaldi", "Vivaldi/Default/Bookmarks", false),
        ]
        return candidates.compactMap { name, path, isArc in
            let url = support.appendingPathComponent(path)
            return FileManager.default.fileExists(atPath: url.path) ? ImportSource(name: name, url: url, isArc: isArc) : nil
        }
    }
}

/// A node with a stable id so the preview can toggle it.
private struct PreviewNode: Identifiable {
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
}

private enum Loaded {
    case arc([ImportedSpace])
    case bookmarks(sourceName: String, [ImportNode])
}

private struct ImportView: View {
    let store: BrowserStore
    let currentSpaceID: () -> UUID?
    @State private var sources = ImportSource.detected()
    @State private var loaded: Loaded?
    @State private var tree: [PreviewNode] = []
    @State private var excluded = Set<UUID>()
    @State private var asNewSpace = false
    @State private var message: String?
    @State private var error: String?
    @State private var historyFiles: [URL] = []
    @State private var importHistory = true

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            if loaded == nil {
                sourcePicker
            } else {
                preview
            }
            if let error { Text(error).foregroundStyle(.red) }
            if let message { Text(message).foregroundStyle(.green) }
        }
        .padding(20)
        .frame(minWidth: 480, minHeight: 400)
    }

    private var sourcePicker: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Import from").font(.headline)
            Text("Nothing is read until you pick a source. Files are only read, never changed.")
                .font(.caption).foregroundStyle(.secondary)
            ForEach(sources) { source in
                Button(source.name) { load(source.url, isArc: source.isArc, name: source.name) }
            }
            if sources.isEmpty { Text("No supported browsers found.").foregroundStyle(.secondary) }
            Divider()
            Button("Choose File…", action: chooseFile)
            Spacer()
        }
    }

    private var preview: some View {
        VStack(alignment: .leading, spacing: 10) {
            List {
                OutlineGroup(tree, children: \.optionalChildren) { item in
                    Toggle(isOn: Binding(get: { !excluded.contains(item.id) }, set: { on in
                        if on { excluded.remove(item.id) } else { excluded.insert(item.id) }
                    })) {
                        HStack {
                            Image(systemName: item.node.url != nil ? "globe" : item.node.isSplit ? "rectangle.split.2x1" : "folder")
                                .foregroundStyle(.secondary)
                            Text(item.node.title).lineLimit(1)
                        }
                    }
                }
            }
            if case .bookmarks = loaded {
                Picker("Destination", selection: $asNewSpace) {
                    Text("Folder in current space").tag(false)
                    Text("New space").tag(true)
                }
                .pickerStyle(.radioGroup)
            } else {
                Text("Each Arc space becomes a new space with its icon and colours. Favorites are added to your favorites.")
                    .font(.caption).foregroundStyle(.secondary)
                if !historyFiles.isEmpty {
                    Toggle("Also import Arc's browsing history", isOn: $importHistory)
                }
            }
            HStack {
                Button("Back") { loaded = nil; message = nil; error = nil; historyFiles = [] }
                Spacer()
                Button("Import", action: runImport).keyboardShortcut(.defaultAction)
            }
        }
    }

    private func chooseFile() {
        let panel = NSOpenPanel()
        panel.message = "Choose a Chrome-family Bookmarks file or Arc's StorableSidebar.json"
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = false
        guard panel.runModal() == .OK, let url = panel.url else { return }
        load(url, isArc: url.lastPathComponent.localizedCaseInsensitiveContains("StorableSidebar"), name: url.lastPathComponent)
    }

    private func load(_ url: URL, isArc: Bool, name: String) {
        error = nil; message = nil; excluded = []
        do {
            let data = try Data(contentsOf: url)
            if isArc {
                let spaces = try parseArcSidebar(data)
                loaded = .arc(spaces)
                historyFiles = arcHistoryFiles(besideSidebar: url)
                // Top level: one folder-like node per space (favorites shown as their own group).
                var groups = spaces.map { ImportNode(title: [$0.icon, $0.name].compactMap { $0 }.joined(separator: " "), url: nil, children: $0.pinned) }
                if let favorites = spaces.first?.favorites, !favorites.isEmpty {
                    groups.append(ImportNode(title: "Favorites", url: nil, children: favorites))
                }
                tree = groups.map(PreviewNode.init)
            } else {
                let nodes = try parseChromeBookmarks(data)
                guard !nodes.isEmpty else { error = "No bookmarks found."; return }
                loaded = .bookmarks(sourceName: name, nodes)
                tree = nodes.map(PreviewNode.init)
            }
        } catch {
            self.error = error.localizedDescription
        }
    }

    private func runImport() {
        switch loaded {
        case .arc(let spaces):
            // Re-apply the checkboxes: groups are spaces in order, then Favorites.
            var chosen: [ImportedSpace] = []
            for (i, space) in spaces.enumerated() {
                guard i < tree.count, !excluded.contains(tree[i].id) else { continue }
                var copy = space
                copy.pinned = tree[i].children.compactMap { $0.filtered(excluding: excluded) }
                copy.favorites = []
                chosen.append(copy)
            }
            if let favoritesNode = tree.last(where: { $0.node.title == "Favorites" && $0.node.url == nil }), tree.count > spaces.count,
               let kept = favoritesNode.filtered(excluding: excluded) {
                if chosen.isEmpty, let first = spaces.first { chosen.append(ImportedSpace(name: first.name, pinned: [], favorites: kept.children)) }
                else { chosen[0].favorites = kept.children }
            }
            let history = importHistory ? historyFiles : []
            guard !chosen.isEmpty || !history.isEmpty else { message = "Nothing selected."; return }
            var parts: [String] = []
            if !chosen.isEmpty { parts.append(store.importSpaces(chosen).message) }
            if !history.isEmpty {
                do {
                    let entries = try history.flatMap { try readChromiumHistory($0) }
                    let added = HistoryStore.shared.importEntries(entries)
                    parts.append("\(added) new history page\(added == 1 ? "" : "s")")
                } catch {
                    self.error = "History: \(error.localizedDescription)"
                }
            }
            message = parts.joined(separator: "; ")
        case .bookmarks(let name, _):
            let nodes = tree.compactMap { $0.filtered(excluding: excluded) }
            guard !nodes.isEmpty else { message = "Nothing selected."; return }
            if asNewSpace {
                message = store.importNodes(nodes, into: .newSpace(name: "\(name) Import")).message
            } else if let spaceID = currentSpaceID() {
                message = store.importNodes(nodes, into: .folder(in: spaceID, name: "Imported from \(name)")).message
            }
        case nil: break
        }
    }
}

private extension PreviewNode {
    var optionalChildren: [PreviewNode]? { node.url == nil ? children : nil }
}
