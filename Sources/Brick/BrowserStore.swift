import SwiftUI
import AppKit
import BrickEngine
import Combine

/// Runtime state for one tab that isn't persisted.
struct LiveTabState: Equatable {
    var title: String?
    var url: String?
    var isLoading = false
    var canGoBack = false
    var canGoForward = false
    var blocked = 0
    var isAudible = false
    var isPlayingVideo = false
    var isMuted = false
}

enum ItemLocation: Equatable {
    case favorites
    case pinned(UUID)
    case today(UUID)
}

/// Owns the persisted sidebar state and the live CEF tabs behind it.
/// Everything here runs on the main thread (CEF's UI thread on macOS).
final class BrowserStore: NSObject, ObservableObject {
    @Published var state: BrickState { didSet { scheduleSave() } }
    @Published private(set) var live: [UUID: LiveTabState] = [:]
    let adblock = AdblockService()

    /// Called whenever the tab that should be on screen changes.
    var onShowTab: ((BKTab?) -> Void)?
    /// The page reported unconsumed horizontal wheel movement (positive = back).
    var onOverscroll: ((BKTab, Double) -> Void)?

    private var media: [UUID: MediaState] = [:]
    private var tabs: [UUID: BKTab] = [:]
    private var idsByTab: [ObjectIdentifier: UUID] = [:]
    private var saveWork: DispatchWorkItem?
    private let stateURL = BrickConfig.supportDirectory.appendingPathComponent("State.json")
    private var persistent = true

    /// In-memory store (snapshots, previews): never reads or writes State.json.
    init(previewState: BrickState) {
        persistent = false
        state = previewState
        super.init()
    }

    override init() {
        // Must mirror saveNow(): it writes ISO-8601 dates, and the default decoder
        // rejects them, which silently reset everyone to the starter layout on launch.
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        if let data = try? Data(contentsOf: stateURL),
           var decoded = try? decoder.decode(BrickState.self, from: data),
           !decoded.spaces.isEmpty {
            decoded.migrate()
            state = decoded
        } else {
            if FileManager.default.fileExists(atPath: stateURL.path) {
                // Unreadable (corrupt or from a newer version): keep it instead of overwriting it.
                let backup = stateURL.deletingLastPathComponent().appendingPathComponent("State.unreadable.json")
                try? FileManager.default.removeItem(at: backup)
                try? FileManager.default.copyItem(at: stateURL, to: backup)
            }
            state = .initial()
        }
        super.init()
    }

    // MARK: Persistence

    private func scheduleSave() {
        guard persistent else { return }
        saveWork?.cancel()
        let work = DispatchWorkItem { [weak self] in self?.saveNow() }
        saveWork = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5, execute: work)
    }

    func saveNow() {
        guard persistent else { return }
        saveWork?.cancel()
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        encoder.dateEncodingStrategy = .iso8601
        guard let data = try? encoder.encode(state) else { return }
        try? data.write(to: stateURL, options: .atomic)
    }

    // MARK: Lookup

    var spaceIndex: Int {
        state.spaces.firstIndex { $0.id == state.selectedSpaceID } ?? 0
    }
    var currentSpace: Space { state.spaces[spaceIndex] }
    var selectedItemID: UUID? { currentSpace.selectedItemID }
    var selectedTab: BKTab? { selectedItemID.flatMap { tabs[$0] } }

    func item(_ id: UUID) -> SidebarItem? {
        if let hit = state.favorites.find(id) { return hit }
        for space in state.spaces {
            if let hit = space.pinned.find(id) ?? space.today.find(id) { return hit }
        }
        return nil
    }

    func location(of id: UUID) -> ItemLocation? {
        if state.favorites.find(id) != nil { return .favorites }
        for space in state.spaces {
            if space.pinned.find(id) != nil { return .pinned(space.id) }
            if space.today.find(id) != nil { return .today(space.id) }
        }
        return nil
    }

    func isLoaded(_ id: UUID) -> Bool { tabs[id]?.isLoaded ?? false }

    /// Mutates an item wherever it lives.
    private func mutateItem(_ id: UUID, _ body: (inout SidebarItem) -> Void) {
        if state.favorites.mutate(id, body) { return }
        for i in state.spaces.indices {
            if state.spaces[i].pinned.mutate(id, body) { return }
            if state.spaces[i].today.mutate(id, body) { return }
        }
    }

    private func removeItem(_ id: UUID) -> SidebarItem? {
        if let hit = state.favorites.remove(id) { return hit }
        for i in state.spaces.indices {
            if let hit = state.spaces[i].pinned.remove(id) ?? state.spaces[i].today.remove(id) { return hit }
        }
        return nil
    }

    // MARK: Selection

    func select(_ id: UUID?) {
        state.spaces[spaceIndex].selectedItemID = id
        if let id { mutateItem(id) { $0.lastActiveAt = Date() } }
        onShowTab?(id.flatMap(tabFor))
    }

    /// +1 when the last switch moved to a later space, -1 to an earlier one. The sidebar
    /// slides its content that way.
    @Published private(set) var spaceDirection = 1

    func selectSpace(at index: Int) {
        guard state.spaces.indices.contains(index), index != spaceIndex else { return }
        // Publish the direction first and change the space on the next turn: SwiftUI plays a
        // removed view's transition as it was last rendered, so the direction must already be
        // in the old content when it leaves.
        spaceDirection = index > spaceIndex ? 1 : -1
        let id = state.spaces[index].id
        DispatchQueue.main.async { [self] in
            withAnimation(.easeInOut(duration: 0.3)) { state.selectedSpaceID = id }
            onShowTab?(selectedItemID.flatMap(tabFor))
        }
    }

    func selectAdjacentTab(_ delta: Int) {
        let order = (state.favorites + currentSpace.pinned.allTabs + currentSpace.today).map(\.id)
        guard !order.isEmpty else { return }
        let current = selectedItemID.flatMap { order.firstIndex(of: $0) } ?? 0
        select(order[(current + delta + order.count) % order.count])
    }

    /// ⌘1…⌘9: favorites first, then this space's pinned tabs, as in Arc.
    func selectPinned(at index: Int) {
        let order = (state.favorites + currentSpace.pinned.allTabs).map(\.id)
        guard order.indices.contains(index) else { return }
        select(order[index])
    }

    func selectAdjacentSpace(_ delta: Int) {
        selectSpace(at: spaceIndex + delta)  // ignored past either end
    }

    /// ⌘⇧T: the most recently closed (or auto-archived) tab.
    func reopenClosedTab() {
        guard let last = state.archive.first else { return }
        restore(last)
    }

    /// The CEF tab backing an item, created on demand (browser itself is lazy).
    private func tabFor(_ id: UUID) -> BKTab? {
        if let tab = tabs[id] { return tab }
        guard let data = item(id)?.tabData else { return nil }
        let tab = BKTab(url: data.url, delegate: self)
        tabs[id] = tab
        idsByTab[ObjectIdentifier(tab)] = id
        return tab
    }

    // MARK: Commands

    func openTab(_ input: String, foreground: Bool = true, in spaceID: UUID? = nil) {
        let url = input.resolvedURL
        let item = SidebarItem.tab(url)
        let index = spaceID.flatMap { id in state.spaces.firstIndex { $0.id == id } } ?? spaceIndex
        state.spaces[index].today.insert(item, at: 0)
        if foreground && index == spaceIndex { select(item.id) }
    }

    func navigateSelected(to input: String) {
        guard let id = selectedItemID else { return openTab(input) }
        let url = input.resolvedURL
        if let tab = tabFor(id) { tab.loadURL(url) }
        mutateItem(id) { item in
            if case .tab(var data) = item.kind { data.currentURL = url; item.kind = .tab(data) }
        }
    }

    /// ⌘W. Today tabs are archived; pinned/favorites are unloaded and reset.
    func closeSelected() {
        guard let id = selectedItemID else { return }
        close(id)
    }

    func close(_ id: UUID) {
        guard let loc = location(of: id) else { return }
        let neighbor = neighborForClose(of: id)
        unload(id)
        switch loc {
        case .today(let spaceID):
            if let removed = removeItem(id), let data = removed.tabData {
                state.archive.insert(ArchivedTab(title: removed.title, url: data.url, spaceID: spaceID), at: 0)
                state.archive = Array(state.archive.prefix(500))
            }
        case .favorites, .pinned:
            mutateItem(id) { item in
                if case .tab(var data) = item.kind { data.currentURL = nil; item.kind = .tab(data) }
            }
        }
        if selectedItemID == id { select(neighbor) }
    }

    /// Sends a pinned tab or favorite back to its pinned URL.
    func returnToPinnedURL(_ id: UUID) {
        guard let loc = location(of: id), let data = item(id)?.tabData else { return }
        if case .today = loc { return }
        if let tab = tabs[id] { tab.loadURL(data.savedURL) }
        mutateItem(id) { item in
            if case .tab(var d) = item.kind { d.currentURL = nil; item.kind = .tab(d) }
        }
        objectWillChange.send()
    }

    private func neighborForClose(of id: UUID) -> UUID? {
        let today = currentSpace.today.map(\.id)
        if let i = today.firstIndex(of: id) {
            if i + 1 < today.count { return today[i + 1] }
            if i > 0 { return today[i - 1] }
        }
        return nil
    }

    func unload(_ id: UUID) {
        guard let tab = tabs.removeValue(forKey: id) else { return }
        idsByTab[ObjectIdentifier(tab)] = nil
        live[id] = nil
        media[id] = nil
        tab.close()
        objectWillChange.send()  // rows show "open" vs "asleep" from `tabs`, which isn't published
    }

    /// The dash button: closes the page but keeps the row in the sidebar, asleep.
    func sleep(_ id: UUID) {
        let wasSelected = selectedItemID == id
        let neighbor = neighborForClose(of: id)
        unload(id)
        if wasSelected { select(neighbor) }
    }

    /// The X button on a sleeping tab: takes it out of the sidebar. It stays in the archive.
    func removeFromList(_ id: UUID) {
        guard let item = item(id) else { return }
        let neighbor = neighborForClose(of: id)
        let spaceID: UUID
        switch location(of: id) {
        case .pinned(let s), .today(let s): spaceID = s
        default: spaceID = currentSpace.id
        }
        unload(id)
        if let data = item.tabData {
            state.archive.insert(ArchivedTab(title: item.title, url: data.url, spaceID: spaceID), at: 0)
            state.archive = Array(state.archive.prefix(500))
        }
        _ = removeItem(id)
        if selectedItemID == id { select(neighbor) }
    }

    /// ⌘D. Moves a tab between Today and Pinned in its space.
    func togglePin(_ id: UUID) {
        guard let loc = location(of: id), let si = state.spaces.firstIndex(where: {
            if case .pinned(let s) = loc { return $0.id == s }
            if case .today(let s) = loc { return $0.id == s }
            return false
        }) else { return }
        guard var moved = removeItem(id) else { return }
        if case .today = loc {
            if case .tab(var data) = moved.kind {
                data.savedURL = data.url
                data.currentURL = nil
                moved.kind = .tab(data)
            }
            state.spaces[si].pinned.append(moved)
        } else {
            state.spaces[si].today.insert(moved, at: 0)
        }
    }

    func addToFavorites(_ id: UUID) {
        guard location(of: id) != .favorites, var moved = removeItem(id) else { return }
        if case .tab(var data) = moved.kind { data.savedURL = data.url; moved.kind = .tab(data) }
        state.favorites.append(moved)
    }

    /// Set when a folder has just been created so the sidebar can prompt for its name.
    @Published var folderToRename: UUID?

    /// Creates a folder at the top of this space's pinned area (as Arc does), optionally
    /// moving a tab into it, and asks the sidebar to name it.
    @discardableResult
    func newFolder(containing tab: UUID? = nil) -> UUID {
        let folder = SidebarItem.folder("New Folder")
        state.spaces[spaceIndex].pinned.insert(folder, at: 0)
        if let tab { move(tab, to: .pinned(currentSpace.id), folder: folder.id) }
        folderToRename = folder.id
        return folder.id
    }

    func toggleFolder(_ id: UUID) {
        mutateItem(id) { item in
            if case .folder(var f) = item.kind { f.isExpanded.toggle(); item.kind = .folder(f) }
        }
    }

    func rename(_ id: UUID, to title: String) {
        mutateItem(id) { $0.title = title }
    }

    /// Drag-and-drop: move an item into a container (optionally into a folder).
    func move(_ id: UUID, to destination: ItemLocation, folder: UUID? = nil, index: Int? = nil) {
        // A folder can't go into itself or one of its own subfolders (it would vanish with its tabs).
        if let folder, let moving = item(id), [moving].find(folder) != nil { return }
        guard let moved = removeItem(id) else { return }
        func insert(into list: inout [SidebarItem]) {
            if let folder {
                list.mutate(folder) { f in
                    if case .folder(var data) = f.kind {
                        data.isExpanded = true  // show what was just dropped in
                        data.children.insert(moved, at: min(index ?? data.children.count, data.children.count))
                        f.kind = .folder(data)
                    }
                }
            } else {
                list.insert(moved, at: min(index ?? list.count, list.count))
            }
        }
        switch destination {
        case .favorites: insert(into: &state.favorites)
        case .pinned(let s):
            if let i = state.spaces.firstIndex(where: { $0.id == s }) { insert(into: &state.spaces[i].pinned) }
        case .today(let s):
            if let i = state.spaces.firstIndex(where: { $0.id == s }) { insert(into: &state.spaces[i].today) }
        }
    }

    func newSpace() {
        let theme = SpaceTheme.presets[state.spaces.count % SpaceTheme.presets.count]
        let icons = ["✨", "🎨", "📚", "🧪", "🎧", "🌱"]
        let space = Space(name: "Space \(state.spaces.count + 1)", icon: icons[state.spaces.count % icons.count], theme: theme)
        state.spaces.append(space)
        selectSpace(at: state.spaces.count - 1)
    }

    func deleteSpace(_ id: UUID) {
        guard state.spaces.count > 1, let i = state.spaces.firstIndex(where: { $0.id == id }) else { return }
        let space = state.spaces[i]
        for tab in space.pinned.allTabs + space.today { unload(tab.id) }
        state.spaces.remove(at: i)
        if state.selectedSpaceID == id { selectSpace(at: max(0, i - 1)) }
    }

    func updateSpace(_ id: UUID, _ body: (inout Space) -> Void) {
        guard let i = state.spaces.firstIndex(where: { $0.id == id }) else { return }
        body(&state.spaces[i])
    }

    func clearToday() {
        for tab in currentSpace.today where tab.id != selectedItemID { close(tab.id) }
    }

    func restore(_ archived: ArchivedTab) {
        state.archive.removeAll { $0.id == archived.id }
        openTab(archived.url, in: archived.spaceID)
    }

    /// Arc-style auto-archive: Today tabs untouched for the interval in Settings (0 = never).
    func archiveStaleTabs() {
        let hours = BrickSettings.shared.archiveAfterHours
        guard hours > 0 else { return }
        let cutoff = Date().addingTimeInterval(-Double(hours) * 3600)
        for space in state.spaces {
            for tab in space.today where tab.lastActiveAt < cutoff && tab.id != space.selectedItemID {
                close(tab.id)
            }
        }
    }

    func closeAll(completion: @escaping () -> Void) {
        saveNow()
        BKEngine.closeAllTabs(completion: completion)
    }

    // MARK: Search (command bar)

    struct Match: Identifiable {
        let id: UUID
        let title: String
        let url: String
        let spaceName: String?
    }

    func search(_ query: String) -> [Match] {
        let q = query.lowercased()
        guard !q.isEmpty else { return [] }
        var results: [Match] = []
        func consider(_ items: [SidebarItem], _ spaceName: String?) {
            for item in items {
                guard let data = item.tabData else { continue }
                let title = live[item.id]?.title ?? item.title
                if title.lowercased().contains(q) || data.url.lowercased().contains(q) {
                    results.append(Match(id: item.id, title: title, url: data.url, spaceName: spaceName))
                }
            }
        }
        consider(state.favorites, nil)
        for space in state.spaces { consider(space.pinned.allTabs + space.today, space.name) }
        return Array(results.prefix(8))
    }

    func reveal(_ id: UUID) {
        if case .pinned(let s) = location(of: id), let i = state.spaces.firstIndex(where: { $0.id == s }) {
            state.selectedSpaceID = state.spaces[i].id
        } else if case .today(let s) = location(of: id), let i = state.spaces.firstIndex(where: { $0.id == s }) {
            state.selectedSpaceID = state.spaces[i].id
        }
        select(id)
    }
}

#if DEBUG
extension BrowserStore {
    func setPreviewLive(_ id: UUID, _ state: LiveTabState) { live[id] = state }
}
#endif

// MARK: - BKTabDelegate

extension BrowserStore: BKTabDelegate {
    private func id(for tab: BKTab) -> UUID? { idsByTab[ObjectIdentifier(tab)] }

    func tab(_ tab: BKTab, didChangeTitle title: String) {
        guard let id = id(for: tab) else { return }
        live[id, default: LiveTabState()].title = title
        if persistent, let url = live[id]?.url { HistoryStore.shared.updateTitle(url: url, title: title) }
        if case .today = location(of: id) { mutateItem(id) { $0.title = title } }
    }

    func tab(_ tab: BKTab, didChangeURL url: String) {
        guard let id = id(for: tab) else { return }
        live[id, default: LiveTabState()].url = url
        if persistent { HistoryStore.shared.record(url: url, title: live[id]?.title) }
        mutateItem(id) { item in
            if case .tab(var data) = item.kind, data.currentURL != url {
                data.currentURL = url
                item.kind = .tab(data)
            }
        }
    }

    func tab(_ tab: BKTab, didChangeLoading loading: Bool, canGoBack: Bool, canGoForward: Bool) {
        guard let id = id(for: tab) else { return }
        live[id, default: LiveTabState()].isLoading = loading
        live[id]?.canGoBack = canGoBack
        live[id]?.canGoForward = canGoForward
    }

    func tab(_ tab: BKTab, didChangeFaviconURL url: String) {
        guard let id = id(for: tab) else { return }
        mutateItem(id) { item in
            if case .tab(var data) = item.kind, data.faviconURL != url {
                data.faviconURL = url
                item.kind = .tab(data)
            }
        }
    }

    func tab(_ tab: BKTab, requestsNewTabWithURL url: String, foreground: Bool) {
        openTab(url, foreground: foreground)
    }

    /// Whether the page in this tab is currently playing video.
    func isPlayingVideo(_ tab: BKTab) -> Bool {
        id(for: tab).flatMap { live[$0]?.isPlayingVideo } ?? false
    }

    func tabDidStartNavigation(_ tab: BKTab) {
        guard let id = id(for: tab) else { return }
        live[id, default: LiveTabState()].blocked = 0
        media[id] = nil
        live[id]?.isAudible = false
        live[id]?.isPlayingVideo = false
    }

    func tab(_ tab: BKTab, didChangeAudible audible: Bool, playingVideo: Bool, inFrame frame: String) {
        guard let id = id(for: tab) else { return }
        var state = media[id] ?? MediaState()
        state.update(frame: frame, audible: audible, playingVideo: playingVideo)
        media[id] = state
        live[id, default: LiveTabState()].isAudible = state.isAudible
        live[id]?.isPlayingVideo = state.isPlayingVideo
    }

    /// The speaker button: mutes or unmutes the whole tab.
    func toggleMute(_ id: UUID) {
        guard let tab = tabs[id] else { return }
        tab.setAudioMuted(!tab.isAudioMuted)
        live[id, default: LiveTabState()].isMuted = tab.isAudioMuted
    }

    func tab(_ tab: BKTab, didOverscrollHorizontally deltaX: Double) {
        onOverscroll?(tab, deltaX)
    }

    func tab(_ tab: BKTab, didBlockRequestToURL url: String) {
        guard let id = id(for: tab) else { return }
        live[id, default: LiveTabState()].blocked += 1
    }

    func tabDidClose(_ tab: BKTab) {
        guard let id = id(for: tab) else { return }
        tabs[id] = nil
        idsByTab[ObjectIdentifier(tab)] = nil
        live[id] = nil
    }
}
