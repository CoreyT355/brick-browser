import XCTest
@testable import Brick

/// The sidebar store without windows or Chromium: loading and saving State.json, and the tree operations. Every test
/// gets its own throwaway support directory (BRICK_SUPPORT_DIR), never ~/Library/Application Support/Brick.
final class BrowserStoreTests: XCTestCase {
    private var dir: URL!
    private var stateURL: URL { dir.appendingPathComponent("State.json") }

    override func setUpWithError() throws {
        dir = FileManager.default.temporaryDirectory.appendingPathComponent("BrickTests-\(UUID().uuidString)")
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        setenv("BRICK_SUPPORT_DIR", dir.path, 1)
    }

    override func tearDownWithError() throws {
        try? FileManager.default.removeItem(at: dir)
    }

    func testArcImportKeepsIconsThemesAndSplits() throws {
        let store = BrowserStore()
        let spaces = try parseArcSidebar(SavedFilesTests.fixture("arc-sidebar-themes.json"))
        let result = store.importSpaces(spaces)
        XCTAssertEqual(result.imported, 9)
        let rockets = try XCTUnwrap(store.state.spaces.first { $0.name == "Rockets" })
        XCTAssertEqual(rockets.icon, "🚀")
        XCTAssertEqual(rockets.theme, spaces[0].theme)
        let split = try XCTUnwrap(rockets.pinned.first?.splitData)
        XCTAssertEqual(split.children.map { $0.tabData?.savedURL }, ["https://left.example.com/", "https://right.example.com/"])
        XCTAssertEqual(split.fractions[0], 0.7, accuracy: 0.0001)
        XCTAssertEqual(split.fractions[1], 0.3, accuracy: 0.0001)
        XCTAssertTrue(rockets.pinned[1].isFolder)
        XCTAssertEqual(rockets.pinned[2].tabData?.savedURL, "https://only.example.com/")
        let plain = try XCTUnwrap(store.state.spaces.first { $0.name == "Plain" })
        XCTAssertTrue(SpaceTheme.presets.contains(plain.theme))
        XCTAssertFalse(plain.icon.isEmpty)
    }

    func testImportedSplitDropsDuplicateTabs() {
        let store = BrowserStore()
        let split = ImportNode(title: "S", url: nil, children: [
            ImportNode(title: "A", url: "https://a.example.com/", splitFraction: 0.5),
            ImportNode(title: "A again", url: "https://a.example.com/"),
        ], isSplit: true)
        store.importSpaces([ImportedSpace(name: "Dupes", pinned: [split], favorites: [])])
        let space = store.state.spaces.first { $0.name == "Dupes" }
        XCTAssertEqual(space?.pinned.count, 1)
        XCTAssertEqual(space?.pinned.first?.tabData?.savedURL, "https://a.example.com/", "one tab left: no split")
    }

    func testFreshProfileStartsWithStarterLayout() {
        let store = BrowserStore()
        XCTAssertEqual(store.state.spaces.map(\.name), ["Personal", "Work"])
        XCTAssertEqual(store.state.favorites.count, 2)
    }

    func testLoadsPublishedStateAndMigrates() throws {
        try SavedFilesTests.fixture("saved/State.json").write(to: stateURL)
        let store = BrowserStore()
        XCTAssertEqual(store.state.spaces.map(\.name), ["Personal", "Work"])
        XCTAssertEqual(store.state.spaces[1].theme, SpaceTheme.presets[4])
        XCTAssertFalse(store.state.sidebarVisible)
    }

    /// The bug once fixed in BrowserStore.init: an unreadable file must never be silently replaced.
    func testUnreadableStateIsKeptAsBackup() throws {
        let corrupt = Data("{\"spaces\": [ this is not json".utf8)
        try corrupt.write(to: stateURL)
        let store = BrowserStore()
        XCTAssertEqual(store.state.spaces.map(\.name), ["Personal", "Work"], "falls back to the starter layout")
        XCTAssertEqual(try Data(contentsOf: dir.appendingPathComponent("State.unreadable.json")), corrupt)
        XCTAssertEqual(try Data(contentsOf: stateURL), corrupt, "nothing is written until something changes")
    }

    func testSaveAndReload() throws {
        let store = BrowserStore()
        let space = store.state.spaces[0].id
        let tab = store.insertTab(url: "https://saved.example/", in: space)
        store.rename(tab.id, to: "Saved")
        store.saveNow()
        let reloaded = BrowserStore()
        XCTAssertEqual(reloaded.item(tab.id)?.title, "Saved")
        XCTAssertEqual(reloaded.location(of: tab.id), .today(space))
    }

    func testCloseArchivesTodayTabsAndResetsPinned() throws {
        let store = BrowserStore()
        let space = store.state.spaces[0].id
        let today = store.insertTab(url: "https://today.example/", in: space)
        store.close(today.id)
        XCTAssertNil(store.item(today.id))
        XCTAssertEqual(store.state.archive.first?.url, "https://today.example/")

        let pinned = try XCTUnwrap(store.state.spaces[0].pinned.first)
        store.updateSpace(space) { s in s.pinned.mutate(pinned.id) { item in
            if case .tab(var d) = item.kind { d.currentURL = "https://github.com/away"; item.kind = .tab(d) }
        } }
        store.close(pinned.id)
        XCTAssertEqual(store.item(pinned.id)?.tabData?.url, pinned.tabData?.savedURL, "pinned tabs go home, not away")
    }

    func testFolderCannotMoveIntoItself() {
        let store = BrowserStore()
        let space = store.state.spaces[0].id
        let outer = store.newFolder(in: space)
        let inner = store.newFolder(in: space)
        store.move(inner, to: .pinned(space), folder: outer)
        let before = store.state.spaces[0].pinned
        store.move(outer, to: .pinned(space), folder: inner)
        XCTAssertEqual(store.state.spaces[0].pinned, before, "refused: the folder would vanish with its tabs")
        XCTAssertNotNil(store.item(outer))
    }

    func testSplitsKeepTheirInvariants() throws {
        let store = BrowserStore()
        let space = store.state.spaces[0].id
        let a = store.insertTab(url: "https://a.example/", in: space)
        let b = store.insertTab(url: "https://b.example/", in: space)
        let c = store.insertTab(url: "https://c.example/", in: space)
        XCTAssertNil(store.makeSplit([a.id]), "needs two to four tabs")
        let split = try XCTUnwrap(store.makeSplit([a.id, b.id]))
        XCTAssertEqual(store.paneIDs(of: split), [a.id, b.id])
        XCTAssertEqual(store.rowID(containing: b.id), split)
        XCTAssertNotNil(store.insertIntoSplit(c.id, row: split, at: 1))
        XCTAssertEqual(store.paneIDs(of: split), [a.id, c.id, b.id])
        store.setFractions(split, [3, 1, 0])
        XCTAssertEqual(store.item(split)?.splitData?.fractions, [0.75, 0.25, 0])
        XCTAssertNil(store.makeSplit([store.state.favorites[0].id, a.id]), "favorites can't split")

        // Closing panes down to one turns the split back into a plain tab.
        store.close(c.id)
        store.close(b.id)
        XCTAssertNil(store.item(split))
        XCTAssertEqual(store.location(of: a.id), .today(space))
    }

    func testDeleteSpaceKeepsAtLeastOne() {
        let store = BrowserStore()
        store.deleteSpace(store.state.spaces[1].id)
        XCTAssertEqual(store.state.spaces.count, 1)
        store.deleteSpace(store.state.spaces[0].id)
        XCTAssertEqual(store.state.spaces.count, 1, "the last space stays")
    }

    func testImportSkipsDuplicates() throws {
        let store = BrowserStore()
        let nodes = try parseChromeBookmarks(SavedFilesTests.fixture("chrome-bookmarks.json"))
        let first = store.importNodes(nodes, into: .folder(in: store.state.spaces[0].id, name: "Chrome"))
        XCTAssertGreaterThan(first.imported, 0)
        let second = store.importNodes(nodes, into: .folder(in: store.state.spaces[0].id, name: "Again"))
        XCTAssertEqual(second.imported, 0)
        XCTAssertEqual(second.skippedDuplicates, first.imported)
    }

    func testMemorySaverIgnoresTabsThatNeverLoaded() {
        // Tabs restored from State.json have a BKTab but no browser until shown: nothing to unload.
        let store = BrowserStore()
        let id = store.state.spaces[0].pinned[0].id
        XCTAssertNotNil(store.tabFor(id))
        XCTAssertFalse(store.isLoaded(id))
        XCTAssertEqual(store.unloadIdleTabs(now: Date(), after: 1), [])
        XCTAssertEqual(store.unloadIdleTabs(now: Date().addingTimeInterval(3600), after: 1), [])
        XCTAssertEqual(store.unloadIdleTabs(after: 0), [], "never")
    }
}
