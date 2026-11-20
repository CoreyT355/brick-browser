import SwiftUI

struct SidebarView: View {
    @ObservedObject var store: BrowserStore
    var openCommandBar: (_ editingCurrentURL: Bool) -> Void

    @State private var renaming: RenameTarget?
    @State private var renameText = ""
    @State private var showArchive = false

    enum RenameTarget: Identifiable {
        case item(UUID), space(UUID)
        var id: UUID { switch self { case .item(let i), .space(let i): i } }
    }

    private var space: Space { store.currentSpace }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            toolbar
            urlPill
            favorites
            spaceHeader
            ScrollView {
                VStack(alignment: .leading, spacing: 2) {
                    ForEach(space.pinned) { item in
                        SidebarRow(store: store, item: item, depth: 0, onRename: beginRename)
                    }
                    if space.pinned.isEmpty {
                        Text("Drag tabs here to pin them")
                            .font(.caption).foregroundStyle(.secondary).padding(.vertical, 6)
                    }
                    todayDivider
                    newTabRow
                    ForEach(space.today) { item in
                        SidebarRow(store: store, item: item, depth: 0, onRename: beginRename)
                    }
                    Color.clear.frame(height: 40)
                        .dropDestination(for: String.self) { ids, _ in
                            drop(ids, to: .today(space.id)); return true
                        }
                }
            }
            footer
        }
        .padding(.horizontal, 10)
        .padding(.top, 8)
        .padding(.bottom, 10)
        .alert("Rename", isPresented: Binding(get: { renaming != nil }, set: { if !$0 { renaming = nil } })) {
            TextField("Name", text: $renameText)
            Button("Save") { commitRename() }
            Button("Cancel", role: .cancel) { renaming = nil }
        }
    }

    // MARK: Sections

    private var toolbar: some View {
        let live = store.selectedItemID.flatMap { store.live[$0] }
        return HStack(spacing: 12) {
            Spacer()
            IconButton("chevron.left", disabled: !(live?.canGoBack ?? false)) { store.selectedTab?.goBack() }
            IconButton("chevron.right", disabled: !(live?.canGoForward ?? false)) { store.selectedTab?.goForward() }
            IconButton(live?.isLoading == true ? "xmark" : "arrow.clockwise") {
                if live?.isLoading == true { store.selectedTab?.stopLoading() } else { store.selectedTab?.reload() }
            }
        }
        .frame(height: 22)
        .padding(.leading, 70)  // traffic lights
    }

    private var urlPill: some View {
        let url = store.selectedItemID.flatMap { store.live[$0]?.url ?? store.item($0)?.tabData?.url }
        return HStack(spacing: 6) {
            Button { openCommandBar(true) } label: {
                HStack {
                    Text(url?.displayHost ?? "Search or enter URL")
                        .lineLimit(1)
                        .foregroundStyle(url == nil ? .secondary : .primary)
                    Spacer()
                }
                .padding(.horizontal, 10).frame(height: 30)
                .background(.white.opacity(0.35), in: RoundedRectangle(cornerRadius: 8))
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            ShieldButton(store: store)
        }
    }

    private var favorites: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 8) {
            ForEach(store.state.favorites) { item in
                Button { store.select(item.id) } label: {
                    Favicon(item: item, size: 20)
                        .frame(maxWidth: .infinity).frame(height: 44)
                        .background(.white.opacity(store.selectedItemID == item.id ? 0.7 : 0.25),
                                    in: RoundedRectangle(cornerRadius: 10))
                }
                .buttonStyle(.plain)
                .help(item.title)
                .draggable(item.id.uuidString)
                .contextMenu { ItemMenu(store: store, item: item, onRename: beginRename) }
            }
        }
        .dropDestination(for: String.self) { ids, _ in drop(ids, to: .favorites); return true }
    }

    private var spaceHeader: some View {
        HStack(spacing: 6) {
            Text(space.icon)
            Text(space.name).font(.headline)
            Spacer()
        }
        .padding(.horizontal, 6)
        .contentShape(Rectangle())
        .contextMenu {
            Button("Rename Space…") { beginRename(.space(space.id)) }
            Menu("Theme") {
                ForEach(Array(SpaceTheme.presets.enumerated()), id: \.offset) { i, theme in
                    Button("Theme \(i + 1)") { store.updateSpace(space.id) { $0.theme = theme } }
                }
            }
            Button("New Folder") { store.newFolder() }
            Divider()
            Button("Delete Space", role: .destructive) { store.deleteSpace(space.id) }
                .disabled(store.state.spaces.count < 2)
        }
        .dropDestination(for: String.self) { ids, _ in drop(ids, to: .pinned(space.id)); return true }
    }

    private var todayDivider: some View {
        HStack {
            Rectangle().fill(.primary.opacity(0.15)).frame(height: 1)
            if !space.today.isEmpty {
                Button("Clear") { store.clearToday() }
                    .buttonStyle(.plain).font(.caption).foregroundStyle(.secondary)
            }
        }
        .padding(.vertical, 8)
        .dropDestination(for: String.self) { ids, _ in drop(ids, to: .today(space.id), index: 0); return true }
    }

    private var newTabRow: some View {
        Button { openCommandBar(false) } label: {
            Label("New Tab", systemImage: "plus")
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 8).frame(height: 32)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .foregroundStyle(.secondary)
    }

    private var footer: some View {
        HStack(spacing: 10) {
            IconButton("archivebox") { showArchive.toggle() }
                .popover(isPresented: $showArchive) { ArchiveView(store: store) }
            Spacer()
            ForEach(Array(store.state.spaces.enumerated()), id: \.element.id) { i, s in
                Button { store.selectSpace(at: i) } label: {
                    Text(s.icon)
                        .font(.system(size: 13))
                        .opacity(s.id == space.id ? 1 : 0.45)
                }
                .buttonStyle(.plain)
                .help("\(s.name)  ⌃\(i + 1)")
                .dropDestination(for: String.self) { ids, _ in drop(ids, to: .today(s.id), index: 0); return true }
            }
            Spacer()
            IconButton("plus") { store.newSpace() }
        }
    }

    // MARK: Actions

    private func drop(_ ids: [String], to destination: ItemLocation, folder: UUID? = nil, index: Int? = nil) {
        for id in ids.compactMap(UUID.init) {
            store.move(id, to: destination, folder: folder, index: index)
        }
    }

    private func beginRename(_ target: RenameTarget) {
        switch target {
        case .item(let id): renameText = store.item(id)?.title ?? ""
        case .space(let id): renameText = store.state.spaces.first { $0.id == id }?.name ?? ""
        }
        renaming = target
    }

    private func commitRename() {
        guard let target = renaming else { return }
        let name = renameText.trimmingCharacters(in: .whitespaces)
        guard !name.isEmpty else { renaming = nil; return }
        switch target {
        case .item(let id): store.rename(id, to: name)
        case .space(let id): store.updateSpace(id) { $0.name = name }
        }
        renaming = nil
    }
}

// MARK: - Rows

struct SidebarRow: View {
    @ObservedObject var store: BrowserStore
    let item: SidebarItem
    let depth: Int
    var onRename: (SidebarView.RenameTarget) -> Void
    @State private var hovering = false

    var body: some View {
        switch item.kind {
        case .tab: tabRow
        case .folder(let folder): folderRows(folder)
        }
    }

    private var isSelected: Bool { store.selectedItemID == item.id }

    private var tabRow: some View {
        let live = store.live[item.id]
        let title = live?.title ?? item.title
        return HStack(spacing: 8) {
            Favicon(item: item, size: 16)
                .opacity(store.isLoaded(item.id) || isSelected ? 1 : 0.55)
            Text(title.isEmpty ? (item.tabData?.url.displayHost ?? "") : title)
                .lineLimit(1)
                .foregroundStyle(.primary)
            Spacer(minLength: 0)
            if live?.isLoading == true { ProgressView().controlSize(.mini) }
            if hovering {
                Button { store.close(item.id) } label: { Image(systemName: "xmark").font(.system(size: 10, weight: .bold)) }
                    .buttonStyle(.plain).foregroundStyle(.secondary)
            }
        }
        .padding(.leading, 8 + CGFloat(depth) * 14).padding(.trailing, 8)
        .frame(height: 32)
        .background(RoundedRectangle(cornerRadius: 8)
            .fill(.white.opacity(isSelected ? 0.75 : (hovering ? 0.25 : 0))))
        .contentShape(Rectangle())
        .onTapGesture { store.select(item.id) }
        .onHover { hovering = $0 }
        .draggable(item.id.uuidString)
        .dropDestination(for: String.self) { ids, _ in
            moveBefore(ids); return true
        }
        .contextMenu { ItemMenu(store: store, item: item, onRename: onRename) }
    }

    @ViewBuilder
    private func folderRows(_ folder: FolderData) -> some View {
        HStack(spacing: 8) {
            Image(systemName: folder.isExpanded ? "folder" : "folder.fill").frame(width: 16)
            Text(item.title).lineLimit(1)
            Spacer()
        }
        .padding(.leading, 8 + CGFloat(depth) * 14)
        .frame(height: 30)
        .contentShape(Rectangle())
        .onTapGesture { store.toggleFolder(item.id) }
        .dropDestination(for: String.self) { ids, _ in
            guard let loc = store.location(of: item.id) else { return false }
            for id in ids.compactMap(UUID.init) { store.move(id, to: loc, folder: item.id) }
            return true
        }
        .contextMenu { ItemMenu(store: store, item: item, onRename: onRename) }

        if folder.isExpanded {
            ForEach(folder.children) { child in
                SidebarRow(store: store, item: child, depth: depth + 1, onRename: onRename)
            }
        }
    }

    /// Dropping onto a row inserts the dragged item just above it (same container).
    private func moveBefore(_ ids: [String]) {
        guard let loc = store.location(of: item.id) else { return }
        for id in ids.compactMap(UUID.init) where id != item.id {
            let siblings: [SidebarItem]
            switch loc {
            case .favorites: siblings = store.state.favorites
            case .pinned(let s): siblings = store.state.spaces.first { $0.id == s }?.pinned ?? []
            case .today(let s): siblings = store.state.spaces.first { $0.id == s }?.today ?? []
            }
            // Top-level reordering only; folders accept drops on their header.
            let without = siblings.filter { $0.id != id }
            store.move(id, to: loc, index: without.firstIndex { $0.id == item.id })
        }
    }
}

struct ItemMenu: View {
    @ObservedObject var store: BrowserStore
    let item: SidebarItem
    var onRename: (SidebarView.RenameTarget) -> Void

    var body: some View {
        if let data = item.tabData {
            switch store.location(of: item.id) {
            case .today: Button("Pin Tab") { store.togglePin(item.id) }
            case .pinned: Button("Unpin Tab") { store.togglePin(item.id) }
            default: EmptyView()
            }
            if store.location(of: item.id) != .favorites {
                Button("Add to Favorites") { store.addToFavorites(item.id) }
            }
            Button("Copy URL") {
                NSPasteboard.general.clearContents()
                NSPasteboard.general.setString(store.live[item.id]?.url ?? data.url, forType: .string)
            }
            Menu("Move to Space") {
                ForEach(store.state.spaces) { s in
                    Button("\(s.icon) \(s.name)") { store.move(item.id, to: .today(s.id), index: 0) }
                }
            }
            if store.isLoaded(item.id) {
                Button("Unload Tab") { store.unload(item.id) }
            }
        }
        Button("Rename…") { onRename(.item(item.id)) }
        Divider()
        Button(item.isFolder ? "Delete Folder" : "Close Tab", role: .destructive) {
            if item.isFolder {
                store.deleteFolder(item.id)
            } else {
                store.close(item.id)
            }
        }
    }
}

extension BrowserStore {
    func deleteFolder(_ id: UUID) {
        guard let folder = item(id), folder.isFolder else { return }
        for child in [folder].allTabs { unload(child.id) }
        if selectedItemID.map({ [folder].find($0) != nil }) == true { select(nil) }
        if state.favorites.remove(id) != nil { return }
        for i in state.spaces.indices {
            if state.spaces[i].pinned.remove(id) != nil { return }
        }
    }
}

// MARK: - Small views

struct Favicon: View {
    let item: SidebarItem
    let size: CGFloat

    private var url: URL? {
        guard let data = item.tabData else { return nil }
        if let icon = data.faviconURL { return URL(string: icon) }
        guard let page = URL(string: data.url), let scheme = page.scheme, let host = page.host else { return nil }
        return URL(string: "\(scheme)://\(host)/favicon.ico")
    }

    var body: some View {
        AsyncImage(url: url) { image in
            image.resizable().interpolation(.high)
        } placeholder: {
            Image(systemName: "globe").resizable().foregroundStyle(.secondary)
        }
        .frame(width: size, height: size)
        .clipShape(RoundedRectangle(cornerRadius: 3))
    }
}

struct IconButton: View {
    let symbol: String
    var disabled = false
    let action: () -> Void

    init(_ symbol: String, disabled: Bool = false, action: @escaping () -> Void) {
        self.symbol = symbol
        self.disabled = disabled
        self.action = action
    }

    var body: some View {
        Button(action: action) {
            Image(systemName: symbol).font(.system(size: 13, weight: .medium))
                .frame(width: 22, height: 22).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .foregroundStyle(.primary.opacity(disabled ? 0.3 : 0.75))
        .disabled(disabled)
    }
}

struct ArchiveView: View {
    @ObservedObject var store: BrowserStore

    var body: some View {
        VStack(alignment: .leading) {
            Text("Archived Tabs").font(.headline)
            if store.state.archive.isEmpty {
                Text("Tabs from Today are archived after 12 hours.")
                    .foregroundStyle(.secondary).font(.caption)
            }
            List(store.state.archive.prefix(100)) { tab in
                Button { store.restore(tab) } label: {
                    VStack(alignment: .leading) {
                        Text(tab.title).lineLimit(1)
                        Text(tab.url.displayHost).font(.caption).foregroundStyle(.secondary)
                    }
                }
                .buttonStyle(.plain)
            }
            .frame(width: 320, height: 360)
        }
        .padding()
    }
}

struct ThemeBackground: View {
    @ObservedObject var store: BrowserStore

    var body: some View {
        let theme = store.currentSpace.theme
        LinearGradient(colors: [theme.top.color, theme.bottom.color], startPoint: .top, endPoint: .bottom)
            .animation(.easeInOut(duration: 0.35), value: theme)
            .ignoresSafeArea()
    }
}
