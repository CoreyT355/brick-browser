import SwiftUI
import AppKit
import BrickEngine

// Per-window selection.
//
// Approach: everything that reads or writes "which space / which tab is selected" lives HERE, on a
// WindowSession, one per main window. BrowserStore keeps only shared data (spaces, items, live tab state)
// and session-agnostic operations. Views and menu actions reach selection through their window's session
// (SwiftUI: @EnvironmentObject WindowSession; menus: BrowserStore.activeSession, the key window's session).
//
// Rules the store enforces together with the sessions:
//  * One BKTab is on screen in at most one window. Selecting a tab another window shows moves it here;
//    the other window falls back to a neighbouring Today tab, or its empty state.
//  * BrickState.selectedSpaceID and Space.selectedItemID mirror the FIRST session, so State.json and
//    relaunch restore work as before.
//  * When an item disappears from the shared model every session that had it selected is repaired.

final class WindowSession: ObservableObject {
    /// Strong: a private window's store is otherwise owned only by its window controller, and the sidebar's hosting
    /// views can outlive that controller (deinit then read a freed store). The store holds sessions weakly.
    let store: BrowserStore

    @Published private(set) var selectedSpaceID: UUID
    @Published private(set) var selectedItemBySpace: [UUID: UUID]
    /// +1 when the last switch moved to a later space, -1 to an earlier one; the sidebar slides that way.
    @Published private(set) var spaceDirection = 1
    /// A second tab ⌘- or ⇧-clicked in the sidebar: it goes into a split with the selected tab ("Open in Split View").
    @Published private(set) var splitPick: UUID?

    /// The window controller shows these tabs (empty: empty state): one for a tab, 2...4 for a split;
    /// the index is the focused pane.
    var onShowTabs: (([BKTab], Int) -> Void)?
    private var lastPanes: [UUID] = []
    /// A link from a pinned tab or favorite (tab id) should open in Peek.
    var onPeek: ((String, UUID) -> Void)?
    /// The page reported unconsumed horizontal wheel movement (positive = back).
    var onOverscroll: ((BKTab, Double) -> Void)?
    /// A shown page entered (true) or left full screen.
    var onFullscreen: ((BKTab, Bool) -> Void)?

    /// A session for the first window restores the persisted selection; later windows start on
    /// `copying`'s space with nothing selected.
    init(store: BrowserStore, copying other: WindowSession? = nil) {
        self.store = store
        if let other {
            selectedSpaceID = other.selectedSpaceID
            selectedItemBySpace = [:]
        } else {
            selectedSpaceID = store.state.selectedSpaceID
            var map: [UUID: UUID] = [:]
            for space in store.state.spaces { if let id = space.selectedItemID { map[space.id] = id } }
            selectedItemBySpace = map
        }
        store.register(self)
    }

    deinit { store.unregister(self) }

    // MARK: Lookup

    var spaceIndex: Int { store.state.spaces.firstIndex { $0.id == selectedSpaceID } ?? 0 }
    var currentSpace: Space { store.state.spaces[spaceIndex] }
    /// The selected sidebar row: a tab or a split.
    var selectedRowID: UUID? { selectedItemBySpace[currentSpace.id] }
    /// The tab that toolbar actions apply to: the selected tab, or a split's focused pane.
    var selectedItemID: UUID? { selectedRowID.map(store.focusedPaneID(of:)) }
    /// Every tab on screen in this window.
    var shownTabIDs: Set<UUID> { Set(selectedRowID.map(store.paneIDs(of:)) ?? []) }
    var selectedTab: BKTab? { selectedItemID.flatMap { store.existingTab(for: $0) } }

    private var isPrimary: Bool { store.isPrimary(self) }

    // MARK: Selection

    func select(_ id: UUID?) {
        splitPick = nil
        let space = currentSpace.id
        if let id {
            // Selecting a tab that sits in a split selects the split and focuses that pane.
            let row = store.rowID(containing: id)
            if row != id, let index = store.paneIDs(of: row).firstIndex(of: id) { store.setFocus(row, index: index) }
            // A tab can only be on screen once: pull it out of any other window first.
            store.displace(row, except: self)
            selectedItemBySpace[space] = row
            store.touch(row)
        } else {
            selectedItemBySpace[space] = nil
        }
        mirrorToState()
        showSelection()
    }

    /// Focuses one pane of a split (and selects the split).
    func focusPane(_ rowID: UUID, index: Int) {
        store.setFocus(rowID, index: index)
        if selectedRowID == rowID { showSelection() } else { select(rowID) }
    }

    // MARK: Split view commands

    /// Adds a new pane showing `url` to the selected row (a tab becomes a split).
    func addPane(toRow rowID: UUID, url: String) {
        let space = currentSpace.id
        let item = store.insertTab(url: url.resolvedURL, in: space)
        addPane(toRow: rowID, existing: item.id)
    }

    /// Moves an existing tab into the selected row's split (a tab becomes a split) and shows it.
    func addPane(toRow rowID: UUID, existing tabID: UUID) {
        guard let split = store.insertIntoSplit(tabID, row: rowID, at: Int.max) else { return }
        select(split)
    }

    /// Adds a pane to the selected tab by letting the user pick its content in the command bar.
    var canAddPane: Bool {
        guard let row = selectedRowID, let item = store.item(row), store.location(of: row) != .favorites else { return false }
        return item.tabData != nil || (item.splitData?.children.count ?? 4) < 4
    }

    func removeFocusedPane() {
        guard let row = selectedRowID, store.item(row)?.splitData != nil else { return }
        store.removeFocusedPane(of: row)
        refreshIfNeeded()
    }

    /// ⌃⌥←/→: moves focus between panes (wrapping).
    func moveFocus(_ delta: Int) {
        guard let row = selectedRowID, let split = store.item(row)?.splitData else { return }
        let n = split.children.count
        focusPane(row, index: (split.focusedIndex + delta + n) % n)
    }

    func separateSplit(_ rowID: UUID) { store.dissolveSplit(rowID) }

    /// Whether `id` can join the selected tab in a split: both are plain tabs (not splits) outside Favorites.
    func canSplit(withSelected id: UUID) -> Bool {
        guard let row = selectedRowID, row != id,
              store.item(row)?.tabData != nil, store.location(of: row) != .favorites,
              store.item(id)?.tabData != nil, store.location(of: id) != .favorites else { return false }
        return true
    }

    /// ⌘/⇧-click: picks (or un-picks) the second tab of a two-tab split. Picking another replaces it.
    func toggleSplitPick(_ id: UUID) {
        guard canSplit(withSelected: id) else { NSSound.beep(); return }
        splitPick = splitPick == id ? nil : id
    }

    /// Puts the selected tab and `other` (default: the picked tab) side by side, the selected one on the left.
    func splitSelected(with other: UUID? = nil) {
        guard let other = other ?? splitPick, let row = selectedRowID, canSplit(withSelected: other) else { return }
        splitPick = nil
        if let split = store.insertIntoSplit(other, row: row, at: 1) { select(split) }
    }

    /// Splits the selected row back into separate tabs.
    func separateSelectedSplit() {
        guard let row = selectedRowID, store.item(row)?.splitData != nil else { return }
        separateSplit(row)
    }

    /// Hands the window the tabs of the current selection.
    func showSelection() {
        let space = currentSpace.id
        let row = selectedRowID
        let ids = row.map(store.paneIDs(of:)) ?? []
        let tabs = ids.compactMap { store.tabFor($0, shownIn: space) }
        lastPanes = tabs.isEmpty ? [] : ids
        let focused = row.flatMap { store.item($0)?.splitData?.focusedIndex } ?? 0
        onShowTabs?(tabs, min(focused, max(0, tabs.count - 1)))
    }

    /// Re-shows the selection when its panes changed (a split lost a tab, a tab changed profile).
    func refreshIfNeeded() {
        guard let row = selectedRowID else {
            if !lastPanes.isEmpty { showSelection() }
            return
        }
        if store.paneIDs(of: row) != lastPanes { showSelection() }
    }

    /// A row id changed identity (a split dissolved into its last tab) or vanished (nil).
    func replaceRow(_ old: UUID, with new: UUID?) {
        for (space, row) in selectedItemBySpace where row == old { selectedItemBySpace[space] = new }
        mirrorToState()
        refreshIfNeeded()
    }

    func refresh() { showSelection() }

    func selectSpace(at index: Int) {
        guard store.state.spaces.indices.contains(index), index != spaceIndex else { return }
        splitPick = nil
        // Publish the direction first and change the space on the next turn: SwiftUI plays a
        // removed view's transition as it was last rendered, so the direction must already be
        // in the old content when it leaves.
        spaceDirection = index > spaceIndex ? 1 : -1
        let id = store.state.spaces[index].id
        DispatchQueue.main.async { [self] in
            guard store.state.spaces.contains(where: { $0.id == id }) else { return }
            withAnimation(.easeInOut(duration: 0.3)) { selectedSpaceID = id }
            // Restore this space's last selection unless another window has taken that tab.
            if let remembered = selectedItemBySpace[id], store.isShown(remembered, except: self) {
                selectedItemBySpace[id] = nil
            }
            mirrorToState()
            showSelection()
        }
    }

    func selectAdjacentSpace(_ delta: Int) {
        selectSpace(at: spaceIndex + delta)  // ignored past either end
    }

    func selectAdjacentTab(_ delta: Int) {
        let order = (store.state.favorites + currentSpace.pinned.allTabs + currentSpace.today).map(\.id)
        guard !order.isEmpty else { return }
        let current = selectedItemID.flatMap { order.firstIndex(of: $0) } ?? 0
        select(order[(current + delta + order.count) % order.count])
    }

    /// ⌘1…⌘9: favorites first, then this space's pinned tabs, as in Arc.
    func selectPinned(at index: Int) {
        let order = (store.state.favorites + currentSpace.pinned.allTabs).map(\.id)
        guard order.indices.contains(index) else { return }
        select(order[index])
    }

    /// Jumps to an item wherever it lives (switching space if needed) and selects it.
    func reveal(_ id: UUID) {
        switch store.location(of: id) {
        case .pinned(let s), .today(let s):
            if s != selectedSpaceID { selectedSpaceID = s }
        default: break
        }
        select(id)
    }

    // MARK: Commands that select

    /// Opens a Today tab at the top of a space (this window's by default) and, in the foreground, selects it
    /// when that space is the one on screen.
    func openTab(_ input: String, foreground: Bool = true, in spaceID: UUID? = nil) {
        let target = spaceID ?? currentSpace.id
        let item = store.insertTab(url: input.resolvedURL, in: target)
        if foreground && target == selectedSpaceID { select(item.id) }
    }

    func navigateSelected(to input: String) {
        guard let id = selectedItemID else { return openTab(input) }
        store.navigate(id, to: input.resolvedURL)
    }

    func closeSelected() { selectedItemID.map(store.close) }

    @discardableResult
    func newFolder(containing tab: UUID? = nil) -> UUID {
        store.newFolder(containing: tab, in: currentSpace.id)
    }

    func newSpace() {
        store.addSpace()
        selectSpace(at: store.state.spaces.count - 1)
    }

    /// Closes this space's Today tabs except the ones any window has selected.
    func clearToday() { store.clearToday(in: currentSpace.id) }

    func reopenClosedTab() {
        guard let last = store.state.archive.first else { return }
        restore(last)
    }

    func restore(_ archived: ArchivedTab) {
        store.state.archive.removeAll { $0.id == archived.id }
        openTab(archived.url, in: archived.spaceID)
    }

    // MARK: Store callbacks

    /// `id` left the shared model (or was reset); drop it from this window's selection.
    func itemGone(_ id: UUID, replacement: UUID?) {
        for (space, item) in selectedItemBySpace where item == id {
            if space == selectedSpaceID {
                select(replacement)
            } else {
                selectedItemBySpace[space] = nil
            }
        }
        refreshIfNeeded()
    }

    func spaceGone(_ id: UUID) {
        selectedItemBySpace[id] = nil
        guard selectedSpaceID == id else { return }
        let fallback = store.state.spaces.first?.id ?? id
        selectedSpaceID = fallback
        mirrorToState()
        showSelection()
    }

    // MARK: Persistence mirror

    /// The first window's selection is what State.json keeps.
    private func mirrorToState() {
        guard isPrimary else { return }
        store.state.selectedSpaceID = selectedSpaceID
        for i in store.state.spaces.indices {
            store.state.spaces[i].selectedItemID = selectedItemBySpace[store.state.spaces[i].id]
        }
    }
}

// MARK: - SwiftUI

extension BrowserStore {
    /// Folders in a space's pinned area, nested ones included.
    func folders(in space: Space) -> [SidebarItem] {
        func collect(_ items: [SidebarItem]) -> [SidebarItem] {
            items.flatMap { item -> [SidebarItem] in
                guard case .folder(let f) = item.kind else { return [] }
                return [item] + collect(f.children)
            }
        }
        return collect(space.pinned)
    }
}
