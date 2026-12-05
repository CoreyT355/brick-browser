import XCTest
@testable import Brick

/// Files Brick saves (State.json, History.json, Boosts.json, Downloads.json, Air Traffic rules) as published builds
/// write them, frozen in Fixtures/saved. Every later build must still read them: a file that no longer decodes is
/// dropped, and the next save overwrites it, so people would lose their sidebar, history or boosts.
///
/// Never regenerate these to make a test pass. When a format changes on purpose, add a new fixture next to the
/// old ones and keep the old ones passing (new keys need defaults when missing, as BrickState.init(from:) does).
final class SavedFilesTests: XCTestCase {
    static func fixture(_ name: String) throws -> Data {
        let url = try XCTUnwrap(Bundle.module.url(forResource: name, withExtension: nil, subdirectory: "Fixtures"),
                                "missing fixture \(name)")
        return try Data(contentsOf: url)
    }

    static var isoDecoder: JSONDecoder {
        let d = JSONDecoder()
        d.dateDecodingStrategy = .iso8601
        return d
    }

    /// The format of builds 107 and 112 (the first published ones).
    func testStateFromPublishedBuilds() throws {
        var state = try Self.isoDecoder.decode(BrickState.self, from: Self.fixture("saved/State.json"))
        state.migrate()
        XCTAssertEqual(state.spaces.map(\.name), ["Personal", "Work"])
        XCTAssertEqual(state.favorites.first?.tabData?.savedURL, "https://mail.example.com")
        XCTAssertFalse(state.sidebarVisible)
        XCTAssertEqual(state.profiles.map(\.name), ["Work"])
        XCTAssertEqual(state.spaces[1].profileID, state.profiles.first?.id)
        XCTAssertEqual(state.archive.first?.url, "https://old.example/")

        let personal = state.spaces[0]
        XCTAssertEqual(personal.pinned.allTabs.map { $0.tabData!.url },
                       ["https://example.org/a", "https://example.org/inner", "https://github.com/notifications"])
        let inner = personal.pinned.first?.childItems.last
        if case .folder(let f)? = inner?.kind { XCTAssertFalse(f.isExpanded) } else { XCTFail("nested folder lost") }
        let split = try XCTUnwrap(personal.today.last?.splitData)
        XCTAssertEqual(split.fractions, [0.6, 0.4])
        XCTAssertEqual(split.focusedChild?.title, "B")
        XCTAssertEqual(personal.selectedItemID, personal.today.first?.id)
        XCTAssertEqual(state.spaces[1].theme, SpaceTheme.presets[4], "legacy Slate is upgraded")
    }

    /// The oldest layout (the first commit's Model.swift): no profiles, splits, sidebarVisible or profileID yet.
    /// That version always wrote pinned and today, which Space's synthesized decoder still requires.
    func testMinimalV1State() throws {
        let space = UUID()
        let json = """
        {"version": 1, "favorites": [], "archive": [],
         "spaces": [{"id": "\(space)", "name": "Home", "icon": "🏠", "pinned": [], "today": [],
                     "theme": {"top": {"r": 1, "g": 0, "b": 0}, "bottom": {"r": 0, "g": 0, "b": 1}}}],
         "selectedSpaceID": "\(space)"}
        """
        let state = try Self.isoDecoder.decode(BrickState.self, from: Data(json.utf8))
        XCTAssertEqual(state.version, 1)
        XCTAssertEqual(state.favorites, [])
        XCTAssertTrue(state.sidebarVisible)
        XCTAssertEqual(state.spaces.first?.pinned, [])
        XCTAssertNil(state.spaces.first?.profileID)
    }

    func testRoundTrip() throws {
        let original = try Self.isoDecoder.decode(BrickState.self, from: Self.fixture("saved/State.json"))
        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        let again = try Self.isoDecoder.decode(BrickState.self, from: encoder.encode(original))
        XCTAssertEqual(again.spaces, original.spaces)
        XCTAssertEqual(again.favorites, original.favorites)
        XCTAssertEqual(again.archive, original.archive)
    }

    func testOtherSavedFiles() throws {
        let history = try Self.isoDecoder.decode(HistoryIndex.self, from: Self.fixture("saved/History.json"))
        XCTAssertEqual(history.entries["https://example.com/page"]?.visitCount, 2)

        let boosts = try JSONDecoder().decode([Boost].self, from: Self.fixture("saved/Boosts.json"))
        XCTAssertEqual(boosts.first?.site, "github.com")
        XCTAssertEqual(boosts.first?.css, "main{max-width:none}")

        let downloads = try JSONDecoder().decode([DownloadRecord].self, from: Self.fixture("saved/Downloads.json"))
        XCTAssertEqual(downloads.first?.fileName, "f.zip")
        XCTAssertEqual(downloads.first?.isComplete, true)

        let rules = try JSONDecoder().decode([AirTrafficRule].self, from: Self.fixture("saved/airTrafficRules.json"))
        XCTAssertEqual(rules.first?.pattern, "*.example.com")
    }
}

final class ImportParserTests: XCTestCase {
    func testChromeBookmarks() throws {
        let nodes = try parseChromeBookmarks(SavedFilesTests.fixture("chrome-bookmarks.json"))
        let all = flatten(nodes)
        XCTAssertTrue(all.contains("https://example.com/"))
        XCTAssertTrue(all.contains("https://example.org/two"))
        XCTAssertTrue(all.contains("http://misc.example.com/"))
        XCTAssertFalse(all.contains { $0.hasPrefix("javascript:") }, "script URLs are never imported")
        XCTAssertEqual(countTabs(nodes), all.count)
        XCTAssertThrowsError(try parseChromeBookmarks(Data("[1,2]".utf8)))
    }

    func testArcSidebar() throws {
        let spaces = try parseArcSidebar(SavedFilesTests.fixture("arc-sidebar.json"))
        XCTAssertEqual(spaces.map(\.name), ["Work", "Home"])
        XCTAssertEqual(spaces[0].favorites.map(\.title), ["Mail", "Calendar"])
        let docs = try XCTUnwrap(spaces[0].pinned.first)
        XCTAssertEqual(docs.title, "Docs")
        XCTAssertEqual(docs.children.map(\.title), ["Spec", "Plan", "Notes"])
        XCTAssertEqual(spaces[1].pinned.map(\.title), ["Recipes"], "broken and missing entries are skipped")
        XCTAssertThrowsError(try parseArcSidebar(Data("{}".utf8)))
    }

    func testArcSidebarIconsThemesAndSplits() throws {
        let spaces = try parseArcSidebar(SavedFilesTests.fixture("arc-sidebar-themes.json"))
        XCTAssertEqual(spaces.map(\.name), ["Rockets", "Servers", "Plain"])
        XCTAssertEqual(spaces.map(\.icon), ["🚀", "🖥", nil], "unknown Arc icon names fall back to Brick's choice")
        XCTAssertEqual(spaces[0].theme, SpaceTheme(top: RGB(r: 0.6, g: 0.5, b: 0.7), bottom: RGB(r: 0.1, g: 0.2, b: 1)),
                       "single colour under its mid tone, clamped to 0...1")
        XCTAssertEqual(spaces[1].theme, SpaceTheme(top: RGB(r: 1, g: 0, b: 0), bottom: RGB(r: 0, g: 0, b: 1)))
        XCTAssertNil(spaces[2].theme)

        let pinned = spaces[0].pinned
        XCTAssertEqual(pinned.count, 3)
        XCTAssertTrue(pinned[0].isSplit)
        XCTAssertEqual(pinned[0].children.map(\.title), ["Left", "Right"])
        XCTAssertEqual(pinned[0].children.map(\.splitFraction), [0.7, nil])
        XCTAssertFalse(pinned[1].isSplit, "more than four tabs becomes a folder")
        XCTAssertEqual(pinned[1].children.count, 5)
        XCTAssertEqual(pinned[2].url, "https://only.example.com/", "a split with one usable tab is just that tab")
    }

    private func flatten(_ nodes: [ImportNode]) -> [String] {
        nodes.flatMap { $0.url.map { [$0] } ?? flatten($0.children) }
    }
}
