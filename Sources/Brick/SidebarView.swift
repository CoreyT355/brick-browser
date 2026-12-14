import BrickEngine
import SwiftUI

struct SidebarView: View {
    @ObservedObject var store: BrowserStore
    @ObservedObject var session: WindowSession
    @ObservedObject private var settings = BrickSettings.shared
    /// Height of the row that holds the window's traffic lights, and how far in the
    /// navigation buttons start (past the lights and the sidebar toggle).
    var chromeHeight: CGFloat = 28
    /// Where the sidebar toggle starts: just past the traffic lights.
    var lightsInset: CGFloat = 75
    var toggleSidebar: () -> Void = {}
    var openCommandBar: (_ editingCurrentURL: Bool) -> Void

    @State private var renaming: RenameTarget?
    @State private var renameText = ""
    @State private var hoveringHeader = false
    @State private var deletingSpaceID: UUID?
    @StateObject private var extensions = SidebarExtensions()

    enum RenameTarget: Identifiable {
        case item(UUID), space(UUID)
        var id: UUID { switch self { case .item(let i), .space(let i): i } }
    }

    private var space: Space { session.currentSpace }
    private var palette: SidebarPalette { SidebarPalette(theme: space.theme) }

    var body: some View {
        content
            .environmentObject(session)
            .environment(\.sidebarPalette, palette)
            .environment(\.colorScheme, palette.colorScheme)
            .foregroundStyle(palette.primary)
            .ignoresSafeArea(.container, edges: .top)  // the toolbar row sits at the very top, beside the traffic lights
            .alert(deleteSpaceTitle, isPresented: Binding(get: { deletingSpaceID != nil },
                                                          set: { if !$0 { deletingSpaceID = nil } })) {
                Button("Delete Space", role: .destructive) {
                    if let id = deletingSpaceID { store.deleteSpace(id) }
                    deletingSpaceID = nil
                }
                Button("Cancel", role: .cancel) { deletingSpaceID = nil }
            } message: {
                Text("Its pinned tabs, folders and Today tabs are closed and removed. This can't be undone.")
            }
            .onChange(of: store.folderToRename) { _, id in
                guard let id else { return }
                store.folderToRename = nil
                beginRename(.item(id))
            }
    }

    private var content: some View {
        VStack(alignment: .leading, spacing: 10) {
            toolbar
            urlPill.padding(.horizontal, 10)
            favorites.padding(.horizontal, 10)
            // Only the per-space part slides when the space changes.
            ZStack {
                spaceContent.id(space.id).transition(slide)
            }
            .clipped()
            footer.padding(.horizontal, 10)
        }
        .padding(.top, 0)
        .padding(.bottom, 10)
        .alert("Rename", isPresented: Binding(get: { renaming != nil }, set: { if !$0 { renaming = nil } })) {
            TextField("Name", text: $renameText)
            Button("Save") { commitRename() }
            Button("Cancel", role: .cancel) { renaming = nil }
        }
    }

    // MARK: Sections

    /// New content enters from the side the user is moving toward; the old content leaves the other way.
    private var slide: AnyTransition {
        let forward = session.spaceDirection > 0
        return .asymmetric(
            insertion: .move(edge: forward ? .trailing : .leading).combined(with: .opacity),
            removal: .move(edge: forward ? .leading : .trailing).combined(with: .opacity))
    }

    private var spaceContent: some View {
        VStack(alignment: .leading, spacing: 10) {
            spaceHeader
            ScrollView {
                VStack(alignment: .leading, spacing: 2) {
                    sectionLabel("Pinned", help: "Pinned tabs stay until you remove them.")
                        .padding(.bottom, 2)
                        .frame(maxWidth: .infinity, alignment: .leading).contentShape(Rectangle())
                        .dropDestination(for: String.self) { ids, _ in drop(ids, to: .pinned(space.id), index: 0); return true }
                    ForEach(space.pinned) { item in
                        SidebarRow(store: store, item: item, depth: 0, onRename: beginRename)
                    }
                    if space.pinned.isEmpty {
                        Text("Drag tabs here to pin them")
                            .font(.caption).foregroundStyle(palette.secondary).padding(.vertical, 6)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .contentShape(Rectangle())
                            .dropDestination(for: String.self) { ids, _ in drop(ids, to: .pinned(space.id)); return true }
                    } else {
                        // Dropping here moves a tab out of its folder to the end of the pinned list.
                        Color.clear.frame(height: 8).contentShape(Rectangle())
                            .dropDestination(for: String.self) { ids, _ in drop(ids, to: .pinned(space.id)); return true }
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
            // Right-click on empty sidebar space: the space's menu. Rows keep their own menus (the innermost wins).
            .contentShape(Rectangle())
            .contextMenu { spaceMenu(space.id) }
        }
        .padding(.horizontal, 10)
    }

    private var deleteSpaceTitle: String {
        let name = deletingSpaceID.flatMap { id in store.state.spaces.first { $0.id == id }?.name } ?? "Space"
        return "Delete “\(name)”?"
    }

    /// The right-click menu for a space: on its name, on empty sidebar space and on its icon in the footer.
    /// Actions that work on the current space (New Tab, New Folder, Clear Today) switch to that space first.
    @ViewBuilder
    private func spaceMenu(_ id: UUID) -> some View {
        if !store.isPrivate {
            let index = store.state.spaces.firstIndex { $0.id == id }
            let target = index.map { store.state.spaces[$0] }
            let showIn = { (action: @escaping () -> Void) in
                if let index, id != space.id {
                    session.selectSpace(at: index)
                    DispatchQueue.main.async { action() }  // the space changes on the next turn
                } else {
                    action()
                }
            }
            Button("New Tab") { showIn { openCommandBar(false) } }
            Button("New Folder") { showIn { _ = session.newFolder() } }
            Button("Clear Today") { showIn { session.clearToday() } }
                .disabled(target?.today.isEmpty ?? true)
            Divider()
            Button("Edit Space…") { editSpace(id) }
            Button("New Space") { session.newSpace() }
            Divider()
            Button("Delete Space…", role: .destructive) { deletingSpaceID = id }
                .disabled(store.state.spaces.count < 2)
        }
    }

    private var toolbar: some View {
        let live = session.selectedItemID.flatMap { store.live[$0] }
        let onRight = settings.sidebarSide == .right
        return HStack(spacing: 2) {
            // Left: the same row, and so the same level, as the traffic lights. Right: the lights are elsewhere.
            IconButton(onRight ? "sidebar.right" : "sidebar.left", action: toggleSidebar)
                .help("Toggle Sidebar  ⌘S")
                .padding(.leading, onRight ? 8 : lightsInset)
            Spacer(minLength: 4)
            IconButton("chevron.left", disabled: !(live?.canGoBack ?? false)) { session.selectedTab?.goBack() }
            IconButton("chevron.right", disabled: !(live?.canGoForward ?? false)) { session.selectedTab?.goForward() }
            IconButton(live?.isLoading == true ? "xmark" : "arrow.clockwise") {
                if live?.isLoading == true { session.selectedTab?.stopLoading() } else { session.selectedTab?.reload() }
            }
        }
        .padding(.trailing, 6)
        .frame(height: chromeHeight)
    }

    private var urlPill: some View {
        let url = session.selectedItemID.flatMap { store.live[$0]?.url ?? store.item($0)?.tabData?.url }
        return HStack(spacing: 6) {
            HStack(spacing: 0) {
                Button { openCommandBar(true) } label: {
                    HStack {
                        Text(url?.displayHost ?? "Search or enter URL")
                            .lineLimit(1)
                            .foregroundStyle(url == nil ? palette.secondary : palette.primary)
                        Spacer(minLength: 0)
                    }
                    .padding(.leading, 10).frame(height: 30)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                // The selected tab's pinned extensions and the Extensions button, as in Arc.
                if settings.showExtensionsToolbar && !store.isPrivate {
                    SidebarExtensionButtons(model: extensions) { session.openTab("chrome://extensions") }
                        .padding(.trailing, 3)
                } else {
                    Color.clear.frame(width: 10, height: 1)
                }
            }
            .background(palette.wellFill, in: RoundedRectangle(cornerRadius: 8))
            .hoverHighlight()
            ShieldButton(store: store, session: session)
        }
        .onAppear { extensions.start(session: session) }
        .onChange(of: session.selectedItemID) { _, _ in extensions.refresh() }
    }

    private var favorites: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 8) {
            ForEach(store.state.favorites) { item in
                let selected = session.selectedRowID == item.id
                Button { session.select(item.id) } label: {
                    Favicon(item: item, size: 20)
                        .frame(maxWidth: .infinity).frame(height: 44)
                        .background(selected ? palette.selectedFill : palette.tileFill,
                                    in: RoundedRectangle(cornerRadius: 10))
                        .overlay(RoundedRectangle(cornerRadius: 10)
                            .strokeBorder(selected ? palette.selectedStroke : .clear))
                        .shadow(color: .black.opacity(selected ? 0.14 : 0), radius: 3, y: 1)
                        .overlay(alignment: .topTrailing) {
                            let live = store.live[item.id]
                            if live?.isAudible == true || live?.isMuted == true {
                                Image(systemName: live?.isMuted == true ? "speaker.slash.fill" : "speaker.wave.2.fill")
                                    .font(.system(size: 8, weight: .bold))
                                    .foregroundStyle(palette.secondary).padding(4)
                            }
                        }
                }
                .buttonStyle(.plain)
                .hoverHighlight(radius: 10)
                .help(item.title)
                .draggable(item.id.uuidString)
                .contextMenu { ItemMenu(store: store, session: session, item: item, onRename: beginRename) }
            }
        }
        .dropDestination(for: String.self) { ids, _ in drop(ids, to: .favorites); return true }
    }

    private var spaceHeader: some View {
        HStack(spacing: 6) {
            if store.isPrivate {
                Image(systemName: "theatermasks.fill")
            } else {
                Text(space.icon)
            }
            Text(space.name).font(.headline).foregroundStyle(palette.primary)
            Spacer(minLength: IconButton.size)  // the name never runs under the New Folder button
        }
        .padding(.horizontal, 6)
        .frame(minHeight: 22)
        // Drawn over the header rather than in its row: the 28 pt button would otherwise make the 22 pt header
        // taller while the pointer is over it, shifting everything below.
        .overlay(alignment: .trailing) {
            if hoveringHeader && !store.isPrivate {
                IconButton("folder.badge.plus") { session.newFolder() }
                    .help("New Folder")
                    .padding(.trailing, 6)  // where it sat inside the padded row before
            }
        }
        .background(SpaceHeaderDragMarker())  // its blank part moves the window (MainWindowController.dragArea)
        .contentShape(Rectangle())
        .onHover { hoveringHeader = $0 }
        .onTapGesture(count: 2) { if !store.isPrivate { editSpace(space.id) } }
        .contextMenu { spaceMenu(space.id) }
        .dropDestination(for: String.self) { ids, _ in drop(ids, to: .pinned(space.id)); return true }
    }

    /// A small section heading in the space's list ("Pinned", "Today"), explained on hover.
    private func sectionLabel(_ title: String, help: String) -> some View {
        Text(title)
            .font(.caption.weight(.semibold)).foregroundStyle(palette.secondary)
            .padding(.leading, 8)
            .help(help)
    }

    private var todayHelp: String {
        let hours = BrickSettings.shared.archiveAfterHours
        guard hours > 0 else { return "Today tabs stay until you close them (archiving is off in Settings)." }
        return "Today tabs you haven't looked at for \(SettingsView.label(forHours: hours)) move to the Archive. "
            + "Pin a tab (⌘D) to keep it."
    }

    private var todayDivider: some View {
        HStack(spacing: 8) {
            sectionLabel("Today", help: todayHelp)
            Rectangle().fill(palette.divider).frame(height: 1)
            if !space.today.isEmpty {
                Button("Clear") { session.clearToday() }
                    .buttonStyle(.plain).font(.caption.weight(.medium)).foregroundStyle(palette.secondary)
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
        .foregroundStyle(palette.secondary)
        .hoverHighlight()
    }

    private var footer: some View {
        HStack(spacing: 10) {
            IconButton("archivebox") { (NSApp.delegate as? AppDelegate)?.showLibrary(.archive) }
            // Too many spaces to fit: the icons scroll sideways instead of widening (and clipping) the whole sidebar.
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 10) { Spacer(minLength: 0); spaceButtons; Spacer(minLength: 0) }
                ScrollViewReader { proxy in
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 10) { spaceButtons }.padding(.horizontal, 2)
                    }
                    .onAppear { proxy.scrollTo(space.id, anchor: .center) }
                    .onChange(of: space.id) { _, id in withAnimation { proxy.scrollTo(id, anchor: .center) } }
                }
            }
            .frame(maxWidth: .infinity)
            if !store.isPrivate { IconButton("plus") { session.newSpace() } }
        }
    }

    private var spaceButtons: some View {
        ForEach(store.isPrivate ? [] : Array(store.state.spaces.enumerated()), id: \.element.id) { i, s in
            let active = s.id == space.id
            Button { session.selectSpace(at: i) } label: {
                Text(s.icon)
                    .font(.system(size: 13))
                    .opacity(active ? 1 : 0.75)
                    .frame(width: 24, height: 24)
                    .background(active ? palette.tileFill : .clear, in: Circle())
                    .overlay(alignment: .bottomTrailing) {
                        if s.profileID != nil {
                            Circle().fill(palette.primary.opacity(0.8)).frame(width: 6, height: 6)
                        }
                    }
            }
            .buttonStyle(.plain)
            .hoverHighlight(radius: 12)
            .help("\(s.name)  ⌃\(i + 1)")
            .contextMenu { spaceMenu(s.id) }
            .dropDestination(for: String.self) { ids, _ in drop(ids, to: .today(s.id), index: 0); return true }
        }
    }

    // MARK: Actions

    private func editSpace(_ id: UUID) {
        SpaceEditorWindowController.show(store: store, spaceID: id)
    }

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
    @EnvironmentObject var session: WindowSession
    @ObservedObject private var boosts = BoostStore.shared
    let item: SidebarItem
    let depth: Int
    var onRename: (SidebarView.RenameTarget) -> Void
    @State private var hovering = false
    @Environment(\.sidebarPalette) private var palette

    var body: some View {
        switch item.kind {
        case .tab: tabRow
        case .folder(let folder): folderRows(folder)
        case .split(let split): splitRow(split)
        }
    }

    /// Selected, or picked as the second tab of a split (both are drawn selected).
    private var isSelected: Bool { session.selectedRowID == item.id || session.splitPick == item.id }

    /// One row for a split: a favicon per pane (click one to focus it) and the focused pane's title.
    private func splitRow(_ split: SplitData) -> some View {
        let focused = split.focusedChild
        let title = focused.map { store.live[$0.id]?.title ?? $0.title } ?? item.title
        return HStack(spacing: 6) {
            ForEach(Array(split.children.enumerated()), id: \.element.id) { i, child in
                if i > 0 { Rectangle().fill(palette.divider).frame(width: 1, height: 16) }
                Button { session.focusPane(item.id, index: i) } label: {
                    Favicon(item: child, size: 16)
                        .opacity(i == split.focusedIndex ? 1 : 0.6)
                        .padding(3)
                        .background(i == split.focusedIndex && isSelected ? palette.tileFill : .clear,
                                    in: RoundedRectangle(cornerRadius: 5))
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .help(child.title)
            }
            Text(title).lineLimit(1)
                .fontWeight(isSelected ? .medium : .regular)
                .foregroundStyle(isSelected ? palette.selectedInk : palette.primary)
            Spacer(minLength: 0)
            if hovering {
                Button { store.close(item.id) } label: {
                    Image(systemName: "xmark").font(.system(size: 10, weight: .bold))
                        .frame(width: 20, height: 20).contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .foregroundStyle(isSelected ? palette.selectedInk.opacity(0.7) : palette.secondary)
                .help("Close split")
            }
        }
        .padding(.leading, 8 + CGFloat(depth) * 14).padding(.trailing, 8)
        .frame(height: 32)
        .environment(\.colorScheme, isSelected ? .light : palette.colorScheme)
        .background {
            RoundedRectangle(cornerRadius: 8)
                .fill(isSelected ? palette.selectedFill : (hovering ? palette.hoverFill : .clear))
                .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(isSelected ? palette.selectedStroke : .clear))
                .shadow(color: .black.opacity(isSelected ? 0.14 : 0), radius: 3, y: 1)
        }
        .contentShape(Rectangle())
        .onTapGesture { session.select(item.id) }
        .onHover { hovering = $0 }
        .draggable(item.id.uuidString)
        .contextMenu { ItemMenu(store: store, session: session, item: item, onRename: onRename) }
    }

    private var isPinnedHere: Bool {
        if case .today = store.location(of: item.id) { return false }
        return store.location(of: item.id) != nil
    }

    private var tabRow: some View {
        let live = store.live[item.id]
        let title = live?.title ?? item.title
        return HStack(spacing: 8) {
            if hovering, isPinnedHere, let data = item.tabData,
               isAwayFromPinnedURL(saved: data.savedURL, current: live?.url ?? data.currentURL) {
                Button { store.returnToPinnedURL(item.id) } label: {
                    Image(systemName: "arrow.uturn.backward").font(.system(size: 11, weight: .semibold))
                        .frame(width: 16, height: 16).contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .foregroundStyle(isSelected ? palette.selectedInk : palette.icon)
                .help("Back to pinned page")
            } else {
                Favicon(item: item, size: 16)
                    .grayscale(store.isLoaded(item.id) || isSelected ? 0 : 1)
                    .opacity(store.isLoaded(item.id) || isSelected ? 1 : 0.7)
            }
            Text(title.isEmpty ? (item.tabData?.url.displayHost ?? "") : title)
                .lineLimit(1)
                .fontWeight(isSelected ? .medium : .regular)
                .foregroundStyle(isSelected ? palette.selectedInk : palette.primary)
                .opacity(store.isLoaded(item.id) || isSelected ? 1 : 0.6)  // asleep tabs read as dormant
            if boosts.hasEnabledBoost(forURL: live?.url ?? item.tabData?.url ?? "") {
                Image(systemName: "paintbrush.pointed.fill").font(.system(size: 9))
                    .foregroundStyle(isSelected ? palette.selectedInk.opacity(0.6) : palette.icon)
                    .help("Boosted")
            }
            Spacer(minLength: 0)
            if live?.isLoading == true {
                LoadingSpinner(color: isSelected ? palette.selectedInk : palette.icon)
            }
            if live?.isAudible == true || live?.isMuted == true {
                Button { store.toggleMute(item.id) } label: {
                    Image(systemName: live?.isMuted == true ? "speaker.slash.fill" : "speaker.wave.2.fill")
                        .font(.system(size: 10, weight: .semibold))
                        .frame(width: 20, height: 20).contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .foregroundStyle(isSelected ? palette.selectedInk.opacity(0.7) : palette.secondary)
                .help(live?.isMuted == true ? "Unmute tab" : "Mute tab")
            }
            if hovering {
                // Open: a dash puts the tab to sleep (the row stays). Asleep: an X removes the row.
                let open = store.isLoaded(item.id)
                Button { open ? store.sleep(item.id) : store.removeFromList(item.id) } label: {
                    Image(systemName: open ? "minus" : "xmark").font(.system(size: 10, weight: .bold))
                        .frame(width: 20, height: 20).contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .foregroundStyle(isSelected ? palette.selectedInk.opacity(0.7) : palette.secondary)
                .help(open ? "Close tab (keeps it in the sidebar)" : "Remove from sidebar")
            }
        }
        .padding(.leading, 8 + CGFloat(depth) * 14).padding(.trailing, 8)
        .frame(height: 32)
        // The selected pill is near-white on every theme, so render its content light.
        .environment(\.colorScheme, isSelected ? .light : palette.colorScheme)
        .background {
            RoundedRectangle(cornerRadius: 8)
                .fill(isSelected ? palette.selectedFill : (hovering ? palette.hoverFill : .clear))
                .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(isSelected ? palette.selectedStroke : .clear))
                .shadow(color: .black.opacity(isSelected ? 0.14 : 0), radius: 3, y: 1)
        }
        .contentShape(Rectangle())
        .onTapGesture {
            // ⌘- or ⇧-click picks a second tab for a split, as in Arc; right-click › Open in Split View.
            let flags = NSEvent.modifierFlags
            if flags.contains(.command) || flags.contains(.shift) { session.toggleSplitPick(item.id) } else { session.select(item.id) }
        }
        .onHover { hovering = $0 }
        .draggable(item.id.uuidString)
        .dropDestination(for: String.self) { ids, _ in
            moveBefore(ids); return true
        }
        .contextMenu { ItemMenu(store: store, session: session, item: item, onRename: onRename) }
    }

    @ViewBuilder
    private func folderRows(_ folder: FolderData) -> some View {
        let count = [item].allTabs.count
        HStack(spacing: 6) {
            Image(systemName: "chevron.right")
                .font(.system(size: 9, weight: .bold))
                .rotationEffect(.degrees(folder.isExpanded ? 90 : 0))
                .frame(width: 10)
                .foregroundStyle(palette.secondary)
            Image(systemName: folder.isExpanded ? "folder" : "folder.fill").frame(width: 16)
                .foregroundStyle(palette.icon)
            Text(item.title).lineLimit(1).foregroundStyle(palette.primary)
            Spacer()
            if !folder.isExpanded && count > 0 {
                Text("\(count)").font(.caption).foregroundStyle(palette.secondary)
            }
        }
        .padding(.leading, 4 + CGFloat(depth) * 14).padding(.trailing, 8)
        .frame(height: 30)
        .background(RoundedRectangle(cornerRadius: 8).fill(hovering ? palette.hoverFill : .clear))
        .contentShape(Rectangle())
        .onHover { hovering = $0 }
        .onTapGesture { withAnimation(.easeInOut(duration: 0.2)) { store.toggleFolder(item.id) } }
        .draggable(item.id.uuidString)
        .dropDestination(for: String.self) { ids, _ in
            guard let loc = store.location(of: item.id) else { return false }
            withAnimation(.easeInOut(duration: 0.2)) {
                for id in ids.compactMap(UUID.init) { store.move(id, to: loc, folder: item.id) }
            }
            return true
        }
        .contextMenu { ItemMenu(store: store, session: session, item: item, onRename: onRename) }

        Collapsible(isExpanded: folder.isExpanded) {
            VStack(alignment: .leading, spacing: 2) {
                ForEach(folder.children) { child in
                    SidebarRow(store: store, item: child, depth: depth + 1, onRename: onRename)
                }
            }
        }
    }

    /// Dropping onto a row inserts the dragged item just above it, in that row's own container
    /// (the top level, or the folder it sits in).
    private func moveBefore(_ ids: [String]) {
        guard let container = store.container(of: item.id) else { return }
        for id in ids.compactMap(UUID.init) where id != item.id {
            let without = container.items.filter { $0.id != id }
            store.move(id, to: container.location, folder: container.parent,
                       index: without.firstIndex { $0.id == item.id })
        }
    }
}

struct ItemMenu: View {
    @ObservedObject var store: BrowserStore
    @ObservedObject var session: WindowSession
    let item: SidebarItem
    var onRename: (SidebarView.RenameTarget) -> Void

    var body: some View {
        // Two tabs picked (the selected one and a ⌘/⇧-clicked one), or any other tab: side by side.
        if session.splitPick != nil && (item.id == session.splitPick || item.id == session.selectedRowID) {
            Button("Open in Split View") { session.splitSelected() }
            Divider()
        } else if session.canSplit(withSelected: item.id) {
            Button("Open in Split View with Current Tab") { session.splitSelected(with: item.id) }
            Divider()
        }
        if let data = item.tabData {
            switch store.location(of: item.id) {
            case .today: Button("Pin Tab") { store.togglePin(item.id) }
            case .pinned: Button("Unpin Tab") { store.togglePin(item.id) }
            case .favorites:
                // Like Arc: the tab leaves the favorites row and carries on as a regular tab in this space.
                Button("Remove from Favorites") { store.move(item.id, to: .today(session.currentSpace.id), index: 0) }
            default: EmptyView()
            }
            if store.location(of: item.id) != .favorites && !store.isPrivate {
                Button("Add to Favorites") { store.addToFavorites(item.id) }
            }
            Button("Copy URL") {
                NSPasteboard.general.clearContents()
                NSPasteboard.general.setString(store.live[item.id]?.url ?? data.url, forType: .string)
            }
            if store.location(of: item.id) != .favorites && !store.isPrivate {
                Menu("Move to Folder") {
                    ForEach(store.folders(in: session.currentSpace)) { folder in
                        Button(folder.title) {
                            store.move(item.id, to: .pinned(session.currentSpace.id), folder: folder.id)
                        }
                    }
                    if !store.folders(in: session.currentSpace).isEmpty { Divider() }
                    Button("New Folder…") { session.newFolder(containing: item.id) }
                }
            }
            if !store.isPrivate {
                Menu("Move to Space") {
                    ForEach(store.state.spaces) { s in
                        Button("\(s.icon) \(s.name)") { store.move(item.id, to: .today(s.id), index: 0) }
                    }
                }
            }
            if store.isLoaded(item.id) {
                Button("Unload Tab") { store.unload(item.id) }
            }
        }
        if case .folder(let f) = item.kind {
            Button(f.isExpanded ? "Collapse Folder" : "Expand Folder") {
                withAnimation(.easeInOut(duration: 0.2)) { store.toggleFolder(item.id) }
            }
        }
        if item.splitData != nil {
            Button("Separate Tabs") { session.separateSplit(item.id) }
        }
        Button("Rename…") { onRename(.item(item.id)) }
        Divider()
        Button(item.isFolder ? "Delete Folder" : (item.splitData != nil ? "Close Split" : "Close Tab"), role: .destructive) {
            if item.isFolder {
                store.deleteFolder(item.id)
            } else {
                store.close(item.id)
            }
        }
    }
}

extension BrowserStore {
    /// Where an item sits: its top-level section, the folder directly holding it (nil at the top
    /// level), and the items next to it (including itself), in order.
    func container(of id: UUID) -> (location: ItemLocation, parent: UUID?, items: [SidebarItem])? {
        func search(_ items: [SidebarItem], parent: UUID?) -> (UUID?, [SidebarItem])? {
            if items.contains(where: { $0.id == id }) { return (parent, items) }
            for item in items {
                if case .folder(let f) = item.kind, let hit = search(f.children, parent: item.id) { return hit }
            }
            return nil
        }
        guard let location = location(of: id) else { return nil }
        let roots: [SidebarItem]
        switch location {
        case .favorites: roots = state.favorites
        case .pinned(let s): roots = state.spaces.first { $0.id == s }?.pinned ?? []
        case .today(let s): roots = state.spaces.first { $0.id == s }?.today ?? []
        }
        guard let (parent, items) = search(roots, parent: nil) else { return nil }
        return (location, parent, items)
    }

    func deleteFolder(_ id: UUID) {
        guard let folder = item(id), folder.isFolder else { return }
        for child in [folder].allTabs { unload(child.id) }
        for session in sessions where session.selectedItemID.map({ [folder].find($0) != nil }) == true { session.select(nil) }
        if state.favorites.remove(id) != nil { return }
        for i in state.spaces.indices {
            if state.spaces[i].pinned.remove(id) != nil { return }
        }
    }
}

// MARK: - Small views

/// Theme-colored spinner (the system mini spinner ignores tint and washes out).
struct LoadingSpinner: View {
    let color: Color
    @State private var spinning = false

    var body: some View {
        Circle()
            .trim(from: 0.15, to: 0.85)
            .stroke(color, style: StrokeStyle(lineWidth: 1.8, lineCap: .round))
            .frame(width: 11, height: 11)
            .rotationEffect(.degrees(spinning ? 360 : 0))
            .animation(.linear(duration: 0.8).repeatForever(autoreverses: false), value: spinning)
            .onAppear { spinning = true }
    }
}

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

/// Marks the space header's area for window dragging. It takes no clicks (SwiftUI keeps the header's tap, double-click,
/// hover button and menu); the window controller looks up its frame and starts a drag once the pointer moves.
struct SpaceHeaderDragMarker: NSViewRepresentable {
    final class Marker: NSView {
        override func hitTest(_ point: NSPoint) -> NSView? { nil }
    }

    private static let markers = NSHashTable<Marker>.weakObjects()

    func makeNSView(context: Context) -> Marker {
        let view = Marker()
        Self.markers.add(view)
        return view
    }

    func updateNSView(_ nsView: Marker, context: Context) {}

    /// Frames (window coordinates) of the headers shown in a window, minus the trailing New Folder button's spot.
    @MainActor static func frames(in window: NSWindow) -> [NSRect] {
        markers.allObjects.compactMap { marker in
            guard marker.window === window, !marker.isHiddenOrHasHiddenAncestor, marker.alphaValue > 0.01 else { return nil }
            var frame = marker.convert(marker.bounds, to: nil)
            frame.size.width -= IconButton.size + 12
            guard frame.width > 0, frame.height > 0 else { return nil }
            // Clipped by a scroll view (the header scrolled away) or a space page swiped off screen.
            frame = frame.intersection(marker.convert(marker.visibleRect, to: nil))
            return frame.isEmpty ? nil : frame
        }
    }

    @MainActor static func contains(_ point: NSPoint, in window: NSWindow) -> Bool {
        frames(in: window).contains { $0.contains(point) }
    }
}

struct IconButton: View {
    /// Square hit area: comfortably bigger than the glyph.
    static let size: CGFloat = 28
    let symbol: String
    var disabled = false
    let action: () -> Void
    @Environment(\.sidebarPalette) private var palette

    init(_ symbol: String, disabled: Bool = false, action: @escaping () -> Void) {
        self.symbol = symbol
        self.disabled = disabled
        self.action = action
    }

    var body: some View {
        Button(action: action) {
            Image(systemName: symbol).font(.system(size: 13, weight: .medium))
                .frame(width: IconButton.size, height: IconButton.size).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .foregroundStyle(disabled ? palette.iconDisabled : palette.icon)
        .disabled(disabled)
        .hoverHighlight(radius: 7, enabled: !disabled)
    }
}

/// Subtle theme-aware fill while the pointer is over a sidebar control. Drawn as
/// an overlay so it shows on top of controls that already have their own fill.
struct HoverHighlight: ViewModifier {
    let radius: CGFloat
    let enabled: Bool
    @State private var hovering = false
    @Environment(\.sidebarPalette) private var palette

    func body(content: Content) -> some View {
        content
            .overlay(
                RoundedRectangle(cornerRadius: radius)
                    .fill(hovering && enabled ? palette.hoverFill : .clear)
                    .allowsHitTesting(false)
            )
            .onHover { hovering = $0 }
            .animation(.easeOut(duration: 0.12), value: hovering)
    }
}

extension View {
    func hoverHighlight(radius: CGFloat = 8, enabled: Bool = true) -> some View {
        modifier(HoverHighlight(radius: radius, enabled: enabled))
    }
}

private struct CollapsibleHeightKey: PreferenceKey {
    static let defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) {
        value = max(value, nextValue())
    }
}

/// Shows content at full height when expanded and at zero height when not, animating
/// when isExpanded changes inside withAnimation.
struct Collapsible<Content: View>: View {
    let isExpanded: Bool
    let content: () -> Content

    @State private var measuredHeight: CGFloat?

    init(isExpanded: Bool, @ViewBuilder content: @escaping () -> Content) {
        self.isExpanded = isExpanded
        self.content = content
    }

    var body: some View {
        content()
            .fixedSize(horizontal: false, vertical: true)
            .background(
                GeometryReader { geo in
                    Color.clear.preference(key: CollapsibleHeightKey.self, value: geo.size.height)
                }
            )
            .onPreferenceChange(CollapsibleHeightKey.self) { measuredHeight = $0 }
            .frame(height: isExpanded ? (measuredHeight ?? 0) : 0, alignment: .top)
            .clipped()
            .opacity(isExpanded ? 1 : 0)
            .allowsHitTesting(isExpanded)
            .accessibilityHidden(!isExpanded)
    }
}

struct ThemeBackground: View {
    @ObservedObject var store: BrowserStore
    @ObservedObject var session: WindowSession

    var body: some View {
        let theme = session.currentSpace.theme
        LinearGradient(colors: [theme.top.color, theme.bottom.color], startPoint: .top, endPoint: .bottom)
            .animation(.easeInOut(duration: 0.35), value: theme)
            .ignoresSafeArea()
    }
}

/// Collapses or expands the sidebar. Lives beside the traffic lights, outside the sidebar itself,
/// so it is still there when the sidebar is hidden.
struct CollapsedChromeBar: View {
    static let height = IconButton.size
    /// Toggle plus back, forward and reload, with the row's spacing.
    static let width = IconButton.size * 4 + 2 * 3
    @ObservedObject var store: BrowserStore
    @ObservedObject var session: WindowSession
    @ObservedObject private var settings = BrickSettings.shared
    let action: () -> Void

    var body: some View {
        let live = session.selectedItemID.flatMap { store.live[$0] }
        HStack(spacing: 2) {
            IconButton(settings.sidebarSide == .right ? "sidebar.right" : "sidebar.left", action: action)
                .help("Toggle Sidebar  ⌘S")
            IconButton("chevron.left", disabled: !(live?.canGoBack ?? false)) { session.selectedTab?.goBack() }
            IconButton("chevron.right", disabled: !(live?.canGoForward ?? false)) { session.selectedTab?.goForward() }
            IconButton(live?.isLoading == true ? "xmark" : "arrow.clockwise") {
                if live?.isLoading == true { session.selectedTab?.stopLoading() } else { session.selectedTab?.reload() }
            }
        }
        .environment(\.sidebarPalette, SidebarPalette(theme: session.currentSpace.theme))
        .frame(width: Self.width, height: Self.height)
        .ignoresSafeArea(.container, edges: .top)  // avoid titlebar safe-area inset pushing the icons down
    }
}
