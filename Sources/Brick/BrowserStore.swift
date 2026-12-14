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

/// Owns the persisted sidebar state and the live tabs behind it.
/// Everything here runs on the main thread (Chromium's UI thread on macOS).
final class BrowserStore: NSObject, ObservableObject {
    @Published var state: BrickState { didSet { scheduleSave() } }
    @Published private(set) var live: [UUID: LiveTabState] = [:]
    /// One blocker for the whole app: private windows' stores share it.
    private static let sharedAdblock = AdblockService()
    let adblock = BrowserStore.sharedAdblock
    /// Private windows: in memory, never saved, one ephemeral profile for all their tabs.
    private(set) var isPrivate = false
    private var profile = BKProfile.default()

    /// One session per main window (see WindowSession.swift). Weakly held; the windows own them.
    private struct WeakSession { weak var session: WindowSession? }
    private var sessionRefs: [WeakSession] = []
    var sessions: [WindowSession] { sessionRefs.compactMap(\.session) }
    /// The key main window's session: where menu commands and links from other apps act.
    weak var activeSession: WindowSession?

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
            state = .initial(welcomeURL: WelcomePage.fileURL.absoluteString)
        }
        WelcomePage.install()
        super.init()
    }

    /// An in-memory store for a private window, using one ephemeral profile for all its tabs.
    static func makePrivate() -> BrowserStore {
        let space = Space(name: "Private", icon: "🕶", theme: SpaceTheme.privateTheme)
        let store = BrowserStore(previewState: BrickState(favorites: [], spaces: [space], selectedSpaceID: space.id))
        store.isPrivate = true
        store.profile = BKProfile.ephemeral()
        return store
    }

    /// Closes every browser of a private window; its profile goes with the store.
    func shutdownPrivate() {
        guard isPrivate else { return }
        for id in Array(tabs.keys) { unload(id) }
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

    func register(_ session: WindowSession) {
        sessionRefs.removeAll { $0.session == nil }
        sessionRefs.append(WeakSession(session: session))
        if activeSession == nil { activeSession = session }
    }

    func unregister(_ session: WindowSession) {
        sessionRefs.removeAll { $0.session == nil || $0.session === session }
    }

    func isPrimary(_ session: WindowSession) -> Bool { sessions.first === session }

    /// The session new content goes to: the key window's, else the first.
    private var routingSession: WindowSession? { activeSession ?? sessions.first }

    func existingTab(for id: UUID) -> BKTab? { tabs[id] }

    func touch(_ id: UUID) { mutateItem(id) { $0.lastActiveAt = Date() } }

    /// Whether a window other than `session` has this row (or any of its tabs) on screen.
    func isShown(_ id: UUID, except session: WindowSession) -> Bool {
        let panes = Set(paneIDs(of: id))
        return sessions.contains { $0 !== session && !$0.shownTabIDs.isDisjoint(with: panes) }
    }

    /// Moves a row's tabs out of every other window before `session` shows them.
    func displace(_ id: UUID, except session: WindowSession) {
        let panes = Set(paneIDs(of: id))
        for other in sessions where other !== session && !other.shownTabIDs.isDisjoint(with: panes) {
            if let row = other.selectedRowID { other.itemGone(row, replacement: neighborForClose(of: row)) }
        }
    }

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
        var hit = state.favorites.remove(id)
        if hit == nil {
            for i in state.spaces.indices {
                if let found = state.spaces[i].pinned.remove(id) ?? state.spaces[i].today.remove(id) { hit = found; break }
            }
        }
        if hit != nil { normalizeSplits() }
        return hit
    }

    // MARK: Split view

    /// The item ids on screen for a selection row: a split's panes, or the item itself.
    func paneIDs(of rowID: UUID) -> [UUID] {
        guard let split = item(rowID)?.splitData else { return [rowID] }
        return split.children.map(\.id)
    }

    /// The pane that toolbar actions apply to: a split's focused child, else the item itself.
    func focusedPaneID(of rowID: UUID) -> UUID {
        item(rowID)?.splitData?.focusedChild?.id ?? rowID
    }

    /// The selection row for an item: the split that holds it, else the item itself.
    func rowID(containing id: UUID) -> UUID {
        for space in state.spaces {
            for list in [space.pinned, space.today] {
                for row in list.flattenedRows where row.splitData?.children.contains(where: { $0.id == id }) == true { return row.id }
            }
        }
        return id
    }

    func setFocus(_ splitID: UUID, index: Int) {
        mutateItem(splitID) { item in
            if case .split(var s) = item.kind, s.children.indices.contains(index) { s.focusedIndex = index; item.kind = .split(s) }
        }
    }

    /// Groups 2...4 tabs that sit in the same Today or pinned list into one split row, placed where the first was.
    @discardableResult
    func makeSplit(_ ids: [UUID]) -> UUID? {
        guard (2...4).contains(ids.count), Set(ids).count == ids.count,
              let first = container(of: ids[0]), first.location != .favorites else { return nil }
        let items = ids.compactMap { item($0) }
        guard items.count == ids.count, items.allSatisfy({ $0.tabData != nil }),
              ids.allSatisfy({ container(of: $0)?.location == first.location && container(of: $0)?.parent == first.parent })
        else { return nil }
        let index = first.items.firstIndex { $0.id == ids[0] } ?? 0
        for id in ids { _ = removeItem(id) }
        let split = SidebarItem(title: items.map(\.title).joined(separator: " | "), kind: .split(SplitData(children: items)))
        insert(split, at: first.location, folder: first.parent, index: index)
        return split.id
    }

    /// Adds a tab to a split row (or turns a plain tab row into a split) at a pane index. The dropped tab may live
    /// anywhere except favorites; it moves into the split's list. Returns the split's id.
    @discardableResult
    func insertIntoSplit(_ tabID: UUID, row rowID: UUID, at index: Int) -> UUID? {
        guard tabID != rowID, let tab = item(tabID), tab.tabData != nil, location(of: tabID) != .favorites,
              location(of: rowID) != .favorites, item(rowID) != nil else { return nil }
        if let split = item(rowID)?.splitData {
            guard split.children.count < 4 else { return nil }
            guard let moved = removeItem(tabID) else { return nil }
            mutateItem(rowID) { row in
                guard case .split(var s) = row.kind else { return }
                let at = max(0, min(index, s.children.count))
                let share = 1 / Double(s.children.count + 1)
                s.fractions = s.fractions.map { $0 * (1 - share) }
                s.fractions.insert(share, at: at)
                s.children.insert(moved, at: at)
                s.focusedIndex = at
                row.kind = .split(s)
            }
            return rowID
        }
        guard item(rowID)?.tabData != nil else { return nil }
        guard let moved = removeItem(tabID), let base = item(rowID), let container = container(of: rowID) else { return nil }
        let at = container.items.firstIndex { $0.id == rowID } ?? 0
        let ordered = index <= 0 ? [moved, base] : [base, moved]
        _ = removeItem(rowID)
        let split = SidebarItem(title: ordered.map(\.title).joined(separator: " | "),
                                kind: .split(SplitData(children: ordered, focusedIndex: index <= 0 ? 0 : 1)))
        insert(split, at: container.location, folder: container.parent, index: at)
        for session in sessions { session.replaceRow(rowID, with: split.id) }
        return split.id
    }

    /// Takes the focused pane out of a split: it becomes the first tab in the space's Today list.
    func removeFocusedPane(of rowID: UUID) {
        guard let split = item(rowID)?.splitData, let child = split.focusedChild,
              case let place? = location(of: rowID) else { return }
        let space: UUID
        switch place {
        case .pinned(let s), .today(let s): space = s
        case .favorites: return
        }
        guard let moved = removeItem(child.id) else { return }
        insert(moved, at: .today(space), folder: nil, index: 0)
    }

    /// Replaces a split with its tabs, in place.
    func dissolveSplit(_ rowID: UUID) {
        guard let split = item(rowID)?.splitData else { return }
        let focused = split.focusedChild?.id
        let children = split.children
        if state.favorites.replace(rowID, with: children) == false {
            for i in state.spaces.indices {
                if state.spaces[i].pinned.replace(rowID, with: children) || state.spaces[i].today.replace(rowID, with: children) { break }
            }
        }
        for session in sessions { session.replaceRow(rowID, with: focused) }
    }

    /// Persists divider positions.
    func setFractions(_ rowID: UUID, _ fractions: [Double]) {
        mutateItem(rowID) { row in
            if case .split(var s) = row.kind, s.children.count == fractions.count {
                s.fractions = normalizedFractions(fractions)
                row.kind = .split(s)
            }
        }
    }

    /// Keeps the "2...4 tabs" invariant: a split left with one tab becomes that tab, with none it disappears;
    /// focus and fractions follow.
    private func normalizeSplits() {
        var changedRows: [UUID: UUID?] = [:]  // split id -> replacement (nil: gone)
        var didChange = false
        func fix(_ items: inout [SidebarItem]) {
            var i = 0
            while i < items.count {
                if case .split(var s) = items[i].kind {
                    if s.children.count < 2 {
                        changedRows[items[i].id] = s.children.first?.id
                        didChange = true
                        if let only = s.children.first { items[i] = only; i += 1 } else { items.remove(at: i) }
                        continue
                    }
                    if s.fractions.count != s.children.count {
                        s.fractions = normalizedFractions(Array(repeating: 1, count: s.children.count))
                        didChange = true
                    }
                    if !s.children.indices.contains(s.focusedIndex) {
                        s.focusedIndex = max(0, s.children.count - 1)
                        didChange = true
                    }
                    items[i].kind = .split(s)
                } else if case .folder(var f) = items[i].kind {
                    fix(&f.children)
                    items[i].kind = .folder(f)
                }
                i += 1
            }
        }
        var next = state
        fix(&next.favorites)
        for i in next.spaces.indices { fix(&next.spaces[i].pinned); fix(&next.spaces[i].today) }
        if didChange { state = next }
        for session in sessions {
            for (old, new) in changedRows { session.replaceRow(old, with: new) }
            session.refreshIfNeeded()
        }
    }

    /// The engine tab backing an item, created on demand (its page is lazy).
    /// `shownIn` is the space it is about to be shown in (decides a favorite's profile).
    func tabFor(_ id: UUID, shownIn spaceID: UUID? = nil) -> BKTab? {
        let desired = desiredProfile(of: id, shownIn: spaceID)
        if let tab = tabs[id] {
            if isPrivate || !needsReload(current: tabProfiles[id]?.id, desired: desired) { return tab }
            unload(id)  // running in the wrong profile: reopen in the right one
        }
        guard let data = item(id)?.tabData else { return nil }
        let tab = BKTab(url: data.url, profile: bkProfile(for: desired), delegate: self)
        tabs[id] = tab
        tabProfiles[id] = LiveProfile(id: desired)
        idsByTab[ObjectIdentifier(tab)] = id
        startIdleSweep()
        return tab
    }

    // MARK: Privacy

    /// Clears history plus cookies, HTTP cache and certificate exceptions in the default profile and every
    /// named profile. (Private windows keep nothing on disk, so they are not touched.) Runs `completion` on main.
    static func clearBrowsingData(profileIDs: [UUID], completion: @escaping () -> Void) {
        HistoryStore.shared.clear()
        var profiles = [BKProfile.default()]
        profiles += profileIDs.map { BKProfile(identifier: $0.uuidString) }
        let group = DispatchGroup()
        for p in profiles {
            group.enter()
            p.clearAllData { group.leave() }
        }
        group.notify(queue: .main, execute: completion)
    }

    // MARK: Profiles

    private struct LiveProfile { var id: UUID? }
    /// The profile each live tab was created in (nil = default).
    private var tabProfiles: [UUID: LiveProfile] = [:]

    private func bkProfile(for id: UUID?) -> BKProfile {
        if isPrivate { return profile }
        guard let id else { return BKProfile.default() }
        return BKProfile(identifier: id.uuidString)
    }

    /// Which profile an item should run in (nil = default).
    private func desiredProfile(of id: UUID, shownIn spaceID: UUID?) -> UUID? {
        func profile(ofSpace s: UUID?) -> UUID? { state.spaces.first { $0.id == s }?.profileID }
        switch location(of: id) {
        case .favorites?:
            return profileID(for: .favorite, shownInSpaceProfile: profile(ofSpace: spaceID ?? routingSession?.currentSpace.id))
        case .pinned(let s)?: return profileID(for: .pinned(spaceProfile: profile(ofSpace: s)), shownInSpaceProfile: nil)
        case .today(let s)?: return profileID(for: .today(spaceProfile: profile(ofSpace: s)), shownInSpaceProfile: nil)
        case nil: return nil
        }
    }

    /// After a move or a space's profile change: a live tab in the wrong profile is closed and, if a window
    /// shows it, reopened in the right one.
    func applyProfile(to ids: [UUID]) {
        guard !isPrivate else { return }
        for id in ids {
            guard tabs[id] != nil else { continue }
            let showers = sessions.filter { $0.shownTabIDs.contains(id) }
            let space = showers.first?.currentSpace.id
            // A favorite nobody shows is re-evaluated when it is next shown.
            if case .favorites? = location(of: id), space == nil { continue }
            guard needsReload(current: tabProfiles[id]?.id, desired: desiredProfile(of: id, shownIn: space)) else { continue }
            unload(id)
            for s in showers { s.select(id) }
        }
    }

    func setSpaceProfile(_ spaceID: UUID, to profileID: UUID?) {
        updateSpace(spaceID) { $0.profileID = profileID }
        guard let space = state.spaces.first(where: { $0.id == spaceID }) else { return }
        applyProfile(to: (space.pinned.allTabs + space.today + state.favorites.allTabs).map(\.id))
    }

    /// Deletes a profile: spaces using it go back to the default profile, their tabs close, its data is removed.
    func deleteProfile(_ id: UUID) {
        for space in state.spaces where space.profileID == id { setSpaceProfile(space.id, to: nil) }
        state.profiles.removeAll { $0.id == id }
        // The tabs above close asynchronously; the engine refuses to delete a folder a live browser uses.
        for delay in [1.5, 6.0] {
            DispatchQueue.main.asyncAfter(deadline: .now() + delay) { BKProfile.deleteData(withIdentifier: id.uuidString) }
        }
    }

    // MARK: Commands

    /// Creates a Today tab at the top of a space without selecting it.
    @discardableResult
    func insertTab(url: String, in spaceID: UUID) -> SidebarItem {
        let item = SidebarItem.tab(url)
        let index = state.spaces.firstIndex { $0.id == spaceID } ?? 0
        state.spaces[index].today.insert(item, at: 0)
        return item
    }

    /// Opens a tab in the key window (links from other apps, "Open in Brick").
    func openTab(_ input: String, foreground: Bool = true, in spaceID: UUID? = nil) {
        routingSession?.openTab(input, foreground: foreground, in: spaceID)
    }

    func navigate(_ id: UUID, to url: String) {
        if let tab = tabFor(id) { tab.loadURL(url) }
        mutateItem(id) { item in
            if case .tab(var data) = item.kind { data.currentURL = url; item.kind = .tab(data) }
        }
    }

    // MARK: Import

    struct ImportResult { var imported = 0; var skippedDuplicates = 0
        var message: String {
            "Imported \(imported) tab\(imported == 1 ? "" : "s")" + (skippedDuplicates > 0 ? ", skipped \(skippedDuplicates) duplicate\(skippedDuplicates == 1 ? "" : "s")" : "")
        }
    }

    enum ImportDestination {
        case newSpace(name: String)
        case folder(in: UUID, name: String)
    }

    /// Turns imported nodes into dormant sidebar items, dropping URLs in `seen` (and adding new ones to it).
    private func sidebarItems(from nodes: [ImportNode], seen: inout Set<String>, result: inout ImportResult) -> [SidebarItem] {
        var items: [SidebarItem] = []
        for node in nodes {
            if let url = node.url {
                if seen.insert(url).inserted {
                    items.append(.tab(url, title: node.title))
                    result.imported += 1
                } else {
                    result.skippedDuplicates += 1
                }
            } else if node.isSplit {
                items.append(contentsOf: splitItems(from: node, seen: &seen, result: &result))
            } else {
                let children = sidebarItems(from: node.children, seen: &seen, result: &result)
                if !children.isEmpty { items.append(.folder(node.title, children: children)) }
            }
        }
        return items
    }

    /// An imported split: a split row when two or more of its tabs are new, else its one new tab (or nothing).
    private func splitItems(from node: ImportNode, seen: inout Set<String>, result: inout ImportResult) -> [SidebarItem] {
        let fresh = node.children.filter { $0.url != nil }.prefix(4)
        let tabs = sidebarItems(from: Array(fresh), seen: &seen, result: &result)
        guard tabs.count >= 2 else { return tabs }
        let kept = fresh.filter { child in tabs.contains { $0.tabData?.savedURL == child.url } }
        let known = kept.compactMap(\.splitFraction).reduce(0, +)
        let missing = kept.filter { $0.splitFraction == nil }.count
        let share = missing > 0 && known < 1 ? (1 - known) / Double(missing) : 0
        var fractions = kept.map { $0.splitFraction ?? share }
        let total = fractions.reduce(0, +)
        fractions = fractions.count == tabs.count && total > 0 && fractions.allSatisfy({ $0 > 0.05 }) ? fractions.map { $0 / total } : Array(repeating: 1 / Double(tabs.count), count: tabs.count)
        return [SidebarItem(title: tabs.map(\.title).joined(separator: " | "), kind: .split(SplitData(children: tabs, fractions: fractions)))]
    }

    /// Arc import: one new space per Arc space (pinned tree), favorites added to the global favorites.
    func importSpaces(_ spaces: [ImportedSpace]) -> ImportResult {
        var result = ImportResult()
        var seenFavorites = Set(state.favorites.allTabs.compactMap { $0.tabData?.savedURL })
        let icons = ["✨", "🎨", "📚", "🧪", "🎧", "🌱"]
        for imported in spaces {
            var seen = Set<String>()
            let pinned = sidebarItems(from: imported.pinned, seen: &seen, result: &result)
            let theme = imported.theme ?? SpaceTheme.presets[state.spaces.count % SpaceTheme.presets.count]
            let icon = imported.icon ?? icons[state.spaces.count % icons.count]
            state.spaces.append(Space(name: imported.name, icon: icon, theme: theme, pinned: pinned))
            let favorites = sidebarItems(from: imported.favorites, seen: &seenFavorites, result: &result)
            state.favorites.append(contentsOf: favorites)
        }
        return result
    }

    /// Bookmarks import: a new space, or a folder at the end of a space's pinned area. URLs already pinned in the
    /// destination space are skipped.
    func importNodes(_ nodes: [ImportNode], into destination: ImportDestination) -> ImportResult {
        var result = ImportResult()
        switch destination {
        case .newSpace(let name):
            var seen = Set<String>()
            let pinned = sidebarItems(from: nodes, seen: &seen, result: &result)
            let theme = SpaceTheme.presets[state.spaces.count % SpaceTheme.presets.count]
            state.spaces.append(Space(name: name, icon: "📥", theme: theme, pinned: pinned))
        case .folder(let spaceID, let name):
            guard let i = state.spaces.firstIndex(where: { $0.id == spaceID }) else { return result }
            var seen = Set(state.spaces[i].pinned.allTabs.compactMap { $0.tabData?.savedURL })
            let items = sidebarItems(from: nodes, seen: &seen, result: &result)
            if !items.isEmpty { state.spaces[i].pinned.append(.folder(name, children: items)) }
        }
        return result
    }

    /// ⌘W (WindowSession.closeSelected). Today tabs are archived; pinned/favorites are unloaded and reset.
    func close(_ id: UUID) {
        guard let loc = location(of: id) else { return }
        if let split = item(id)?.splitData {  // closing a split closes its tabs
            for child in split.children { close(child.id) }
            return
        }
        let neighbor = neighborForClose(of: rowID(containing: id))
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
        repairSelections(id, replacement: neighbor)
    }

    /// Every window that had `id` selected moves on.
    private func repairSelections(_ id: UUID, replacement: UUID?) {
        for session in sessions { session.itemGone(id, replacement: replacement) }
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

    /// The Today tab to show after `id` goes away: the next one, else the previous, skipping tabs other
    /// windows are showing. Nil for pinned tabs and favorites (the window shows its empty state).
    func neighborForClose(of id: UUID) -> UUID? {
        guard case .today(let spaceID)? = location(of: id),
              let space = state.spaces.first(where: { $0.id == spaceID }),
              let i = space.today.firstIndex(where: { $0.id == id }) else { return nil }
        let today = space.today.map(\.id)
        let shown = Set(sessions.compactMap(\.selectedRowID))
        let candidates = Array(today[(i + 1)...]) + today[..<i].reversed()
        return candidates.first { !shown.contains($0) }
    }

    func unload(_ id: UUID) {
        guard let tab = tabs.removeValue(forKey: id) else { return }
        idsByTab[ObjectIdentifier(tab)] = nil
        live[id] = nil
        media[id] = nil
        tabProfiles[id] = nil
        hiddenSince[id] = nil
        typedInput.remove(id)
        tab.close()
        objectWillChange.send()  // rows show "open" vs "asleep" from `tabs`, which isn't published
    }

    /// The dash button: closes the page but keeps the row in the sidebar, asleep.
    func sleep(_ id: UUID) {
        let neighbor = neighborForClose(of: id)
        unload(id)
        repairSelections(id, replacement: neighbor)
    }

    /// The X button on a sleeping tab: takes it out of the sidebar. It stays in the archive.
    func removeFromList(_ id: UUID) {
        guard let item = item(id) else { return }
        let neighbor = neighborForClose(of: id)
        let spaceID: UUID
        switch location(of: id) {
        case .pinned(let s), .today(let s): spaceID = s
        default: spaceID = routingSession?.currentSpace.id ?? state.spaces[0].id
        }
        unload(id)
        if let data = item.tabData {
            state.archive.insert(ArchivedTab(title: item.title, url: data.url, spaceID: spaceID), at: 0)
            state.archive = Array(state.archive.prefix(500))
        }
        _ = removeItem(id)
        repairSelections(id, replacement: neighbor)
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
    func newFolder(containing tab: UUID? = nil, in spaceID: UUID) -> UUID {
        let folder = SidebarItem.folder("New Folder")
        let index = state.spaces.firstIndex { $0.id == spaceID } ?? 0
        state.spaces[index].pinned.insert(folder, at: 0)
        if let tab { move(tab, to: .pinned(spaceID), folder: folder.id) }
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
        // Splits live in a space; they can't be favorites, and a split can't go inside a folder-less split.
        if destination == .favorites, item(id)?.splitData != nil { return }
        guard let moved = removeItem(id) else { return }
        insert(moved, at: destination, folder: folder, index: index)
        applyProfile(to: [moved].allTabs.map(\.id))
    }

    /// Puts an item into a container (optionally inside a folder) at an index.
    private func insert(_ moved: SidebarItem, at destination: ItemLocation, folder: UUID?, index: Int?) {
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

    func addSpace() {
        let theme = SpaceTheme.presets[state.spaces.count % SpaceTheme.presets.count]
        let icons = ["✨", "🎨", "📚", "🧪", "🎧", "🌱"]
        let space = Space(name: "Space \(state.spaces.count + 1)", icon: icons[state.spaces.count % icons.count], theme: theme)
        state.spaces.append(space)
    }

    func deleteSpace(_ id: UUID) {
        guard state.spaces.count > 1, let i = state.spaces.firstIndex(where: { $0.id == id }) else { return }
        let space = state.spaces[i]
        for tab in space.pinned.allTabs + space.today { unload(tab.id) }
        state.spaces.remove(at: i)
        for session in sessions {
            let wasShowing = session.selectedSpaceID == id
            session.spaceGone(id)
            if wasShowing { session.selectSpace(at: max(0, i - 1)) }
        }
    }

    func updateSpace(_ id: UUID, _ body: (inout Space) -> Void) {
        guard let i = state.spaces.firstIndex(where: { $0.id == id }) else { return }
        body(&state.spaces[i])
    }

    /// Closes a space's Today tabs, except ones a window has selected.
    func clearToday(in spaceID: UUID) {
        guard let space = state.spaces.first(where: { $0.id == spaceID }) else { return }
        let shown = Set(sessions.compactMap(\.selectedRowID))
        for tab in space.today where !shown.contains(tab.id) { close(tab.id) }
    }

    /// Arc-style auto-archive: Today tabs untouched for the interval in Settings (0 = never).
    func archiveStaleTabs() {
        let hours = BrickSettings.shared.archiveAfterHours
        guard hours > 0 else { return }
        let cutoff = Date().addingTimeInterval(-Double(hours) * 3600)
        for space in state.spaces {
            let shown = Set(sessions.compactMap(\.selectedRowID))
            for tab in space.today where tab.lastActiveAt < cutoff && !shown.contains(tab.id) {
                close(tab.id)
            }
        }
    }

    // MARK: Memory saver

    /// When each loaded tab was last seen on screen (or last busy). Runtime only: after a relaunch every tab
    /// starts asleep anyway.
    private var hiddenSince: [UUID: Date] = [:]
    /// Tabs whose page has typed, possibly unsaved input (cleared when the page navigates).
    private var typedInput: Set<UUID> = []
    private var idleTimer: Timer?

    /// Starts the once-a-minute memory-saver sweep the first time this store opens a page.
    private func startIdleSweep() {
        guard idleTimer == nil, persistent || isPrivate else { return }  // preview stores never sweep
        idleTimer = Timer.scheduledTimer(withTimeInterval: 60, repeats: true) { [weak self] _ in self?.unloadIdleTabs() }
    }

    /// Memory saver: unloads every loaded tab that no window has shown for `minutes` (0 = never). Tabs on screen,
    /// playing sound or video, or holding typed input don't count as idle; their clock starts when that ends.
    /// The rows stay in the sidebar, asleep, and reload their current page when shown. Returns the unloaded ids.
    @discardableResult
    func unloadIdleTabs(now: Date = Date(), after minutes: Int = BrickSettings.shared.unloadIdleAfterMinutes) -> [UUID] {
        guard minutes > 0 else { hiddenSince = [:]; return [] }
        let shown = sessions.reduce(into: Set<UUID>()) { $0.formUnion($1.shownTabIDs) }
        var unloaded: [UUID] = []
        for (id, tab) in tabs where tab.isLoaded {
            let busy = shown.contains(id) || typedInput.contains(id)
                || live[id]?.isAudible == true || live[id]?.isPlayingVideo == true
            if busy { hiddenSince[id] = nil; continue }
            guard let since = hiddenSince[id] else { hiddenSince[id] = now; continue }
            if now.timeIntervalSince(since) >= Double(minutes) * 60 { unloaded.append(id) }
        }
        for id in unloaded { unload(id) }
        hiddenSince = hiddenSince.filter { tabs[$0.key] != nil }
        return unloaded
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
        var favicon: String? = nil
    }

    /// Open tabs (favorites, pinned and Today in every space) by when they were last used, newest first.
    func recentTabs(excluding excluded: UUID?, limit: Int) -> [Match] {
        var all: [(SidebarItem, String?)] = state.favorites.map { ($0, nil) }
        for space in state.spaces { all += (space.pinned.allTabs + space.today).map { ($0, space.name) } }
        return all.filter { $0.0.id != excluded && $0.0.tabData != nil }
            .sorted { $0.0.lastActiveAt > $1.0.lastActiveAt }
            .prefix(limit)
            .map { item, space in
                let data = item.tabData!
                return Match(id: item.id, title: live[item.id]?.title ?? item.title, url: live[item.id]?.url ?? data.url,
                             spaceName: space, favicon: data.faviconURL)
            }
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
                    results.append(Match(id: item.id, title: title, url: data.url, spaceName: spaceName, favicon: data.faviconURL))
                }
            }
        }
        consider(state.favorites, nil)
        for space in state.spaces { consider(space.pinned.allTabs + space.today, space.name) }
        return Array(results.prefix(8))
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
        if WelcomePage.isWelcome(url) {
            // Its buttons set the fragment to an action; the page itself stays out of history.
            if let action = WelcomePage.action(in: url) { (NSApp.delegate as? AppDelegate)?.performWelcomeAction(action) }
            return
        }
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

    /// Peek: a user-initiated link from a pinned tab or favorite to another site opens in a preview card.
    private func peekOwner(for id: UUID, url: String) -> WindowSession? {
        guard let data = item(id)?.tabData, let owner = sessions.first(where: { $0.shownTabIDs.contains(id) }) else { return nil }
        var pinned = false
        switch location(of: id) {
        case .favorites?, .pinned?: pinned = true
        default: break
        }
        return shouldPeek(sourceIsPinnedOrFavorite: pinned, pinnedURL: data.savedURL, destination: url) ? owner : nil
    }

    func tab(_ tab: BKTab, shouldPeekURL url: String) -> Bool {
        guard let id = id(for: tab), let owner = peekOwner(for: id, url: url) else { return false }
        owner.onPeek?(url, id)
        return true
    }

    /// Turns a peek's tab into a real Today tab (the same browser, no reload) in a space.
    @discardableResult
    func adoptTab(_ tab: BKTab, title: String, url: String, profileOf source: UUID, in spaceID: UUID) -> UUID {
        let item = SidebarItem.tab(url, title: title.isEmpty ? nil : title)
        let index = state.spaces.firstIndex { $0.id == spaceID } ?? 0
        state.spaces[index].today.insert(item, at: 0)
        tabs[item.id] = tab
        tabProfiles[item.id] = LiveProfile(id: tabProfiles[source]?.id)
        idsByTab[ObjectIdentifier(tab)] = item.id
        tab.delegate = self
        live[item.id] = LiveTabState(title: title, url: url)
        startIdleSweep()
        return item.id
    }

    func tab(_ tab: BKTab, requestsNewTabWithURL url: String, foreground: Bool) {
        if foreground, let id = id(for: tab), let owner = peekOwner(for: id, url: url) {
            owner.onPeek?(url, id)
            return
        }
        let owner = id(for: tab).flatMap { id in sessions.first { $0.shownTabIDs.contains(id) } } ?? routingSession
        owner?.openTab(url, foreground: foreground)
    }

    /// Whether the page in this tab is currently playing video.
    func isPlayingVideo(_ tab: BKTab) -> Bool {
        id(for: tab).flatMap { live[$0]?.isPlayingVideo } ?? false
    }

    func tabDidStartNavigation(_ tab: BKTab) {
        guard let id = id(for: tab) else { return }
        live[id, default: LiveTabState()].blocked = 0
        typedInput.remove(id)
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

    func tabDidReceiveTypedInput(_ tab: BKTab) {
        guard let id = id(for: tab) else { return }
        typedInput.insert(id)
    }

    /// The speaker button: mutes or unmutes the whole tab.
    func toggleMute(_ id: UUID) {
        guard let tab = tabs[id] else { return }
        tab.setAudioMuted(!tab.isAudioMuted)
        live[id, default: LiveTabState()].isMuted = tab.isAudioMuted
    }

    func tab(_ tab: BKTab, didOverscrollHorizontally deltaX: Double) {
        guard let id = id(for: tab) else { return }
        sessions.first { $0.selectedItemID == id }?.onOverscroll?(tab, deltaX)
    }

    func tab(_ tab: BKTab, didChangeFullscreen fullscreen: Bool) {
        guard let id = id(for: tab) else { return }
        if let owner = sessions.first(where: { $0.shownTabIDs.contains(id) }) {
            owner.onFullscreen?(tab, fullscreen)
        } else if fullscreen {
            tab.exitFullscreen()  // not on screen in any window
        }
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
        hiddenSince[id] = nil
        typedInput.remove(id)
    }
}
