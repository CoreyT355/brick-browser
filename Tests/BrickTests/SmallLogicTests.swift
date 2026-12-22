import CoreGraphics
import XCTest
import SQLite3
@testable import Brick

// Brick's small, self-contained logic (no windows, no Chromium).

final class CommandMatcherTests: XCTestCase {
    func testPrefixBeatsWordStartBeatsScattered() throws {
        let prefix = try XCTUnwrap(fuzzyScore(query: "new", candidate: "New Tab"))
        let word = try XCTUnwrap(fuzzyScore(query: "tab", candidate: "New Tab"))
        let scattered = try XCTUnwrap(fuzzyScore(query: "nt", candidate: "New Tab"))
        XCTAssertGreaterThan(prefix, word)
        XCTAssertGreaterThan(word, scattered)
        XCTAssertNil(fuzzyScore(query: "xyz", candidate: "New Tab"))
        XCTAssertNil(fuzzyScore(query: "", candidate: "New Tab"))
        XCTAssertNil(fuzzyScore(query: "a", candidate: ""))
        XCTAssertNotNil(fuzzyScore(query: "N E W", candidate: "new tab"), "case and query whitespace are ignored")
    }
}

final class EdgeRevealTests: XCTestCase {
    func testRevealsAtEdgeAndHidesAfterDelay() {
        var r = EdgeReveal(panelWidth: 250)
        r.update(pointerX: 100, now: 0, isEnabled: true, suppressHide: false, canReveal: true)
        XCTAssertFalse(r.isRevealed, "away from the edge")
        r.update(pointerX: 3, now: 0, isEnabled: true, suppressHide: false, canReveal: true)
        XCTAssertTrue(r.isRevealed)
        r.update(pointerX: 200, now: 1, isEnabled: true, suppressHide: false, canReveal: true)
        XCTAssertTrue(r.isRevealed, "inside the panel")
        r.update(pointerX: 600, now: 2, isEnabled: true, suppressHide: false, canReveal: true)
        XCTAssertTrue(r.isRevealed, "hide is only scheduled")
        XCTAssertEqual(r.hideDeadline, 2.3)
        r.update(pointerX: 600, now: 2.31, isEnabled: true, suppressHide: false, canReveal: true)
        XCTAssertFalse(r.isRevealed)
    }

    func testReturningCancelsHideAndSuppressKeepsIt() {
        var r = EdgeReveal(panelWidth: 250)
        r.update(pointerX: 0, now: 0, isEnabled: true, suppressHide: false, canReveal: true)
        r.update(pointerX: 600, now: 1, isEnabled: true, suppressHide: false, canReveal: true)
        r.update(pointerX: 100, now: 1.1, isEnabled: true, suppressHide: false, canReveal: true)
        XCTAssertNil(r.hideDeadline)
        r.update(pointerX: 600, now: 5, isEnabled: true, suppressHide: true, canReveal: true)
        r.update(pointerX: 600, now: 9, isEnabled: true, suppressHide: true, canReveal: true)
        XCTAssertTrue(r.isRevealed, "menus and drags keep it open")
        r.update(pointerX: nil, now: 10, isEnabled: false, suppressHide: false, canReveal: true)
        XCTAssertFalse(r.isRevealed, "disabled forces hide")
    }

    func testNoRevealWhenItCannot() {
        var r = EdgeReveal(panelWidth: 250)
        r.update(pointerX: 0, now: 0, isEnabled: true, suppressHide: false, canReveal: false)
        XCTAssertFalse(r.isRevealed)
        r.update(pointerX: nil, now: 0, isEnabled: true, suppressHide: false, canReveal: true)
        XCTAssertFalse(r.isRevealed)
    }
}

final class GestureTrackerTests: XCTestCase {
    func testOverscrollBackForwardAndStaleReset() {
        var t = OverscrollTracker(threshold: 100)
        t.add(deltaX: 60, now: 0); t.add(deltaX: 60, now: 0.05)
        XCTAssertEqual(t.progress, 1)
        XCTAssertEqual(t.end(), .back)
        t.add(deltaX: -150, now: 1)
        XCTAssertEqual(t.end(), .forward)
        t.add(deltaX: 90, now: 2); t.add(deltaX: 90, now: 3)  // the first add went stale
        XCTAssertEqual(t.end(), .none)
        XCTAssertEqual(t.signedTotal, 0, "end resets")
    }

    func testSpaceSwipeFiresOncePerGesture() {
        var t = SpaceSwipeTracker(threshold: 40)
        XCTAssertNil(t.handle(phase: .began, deltaX: 20, deltaY: 0))
        XCTAssertEqual(t.handle(phase: .changed, deltaX: 30, deltaY: 0), -1, "fingers right: previous space")
        XCTAssertNil(t.handle(phase: .changed, deltaX: 100, deltaY: 0), "once per gesture")
        XCTAssertNil(t.handle(phase: .ended, deltaX: 0, deltaY: 0))
        XCTAssertEqual(t.handle(phase: .began, deltaX: -50, deltaY: 0), 1)
        _ = t.handle(phase: .ended, deltaX: 0, deltaY: 0)
        XCTAssertNil(t.handle(phase: .began, deltaX: 50, deltaY: 60), "mostly vertical is a scroll")
        XCTAssertNil(t.handle(phase: .momentum, deltaX: 500, deltaY: 0))
        XCTAssertNil(t.handle(phase: .none, deltaX: 500, deltaY: 0), "mouse wheels don't switch spaces")
    }
}

final class LayoutTests: XCTestCase {
    func testSplitFramesFillBoundsWithGapsAndMinimums() {
        let bounds = CGRect(x: 10, y: 5, width: 1000, height: 600)
        let frames = splitFrames(in: bounds, fractions: [0.5, 0.5], gap: 8, minWidth: 200)
        XCTAssertEqual(frames.count, 2)
        XCTAssertEqual(frames[0].minX, 10)
        XCTAssertEqual(frames[1].maxX, 1010, accuracy: 0.001)
        XCTAssertEqual(frames[1].minX - frames[0].maxX, 8, accuracy: 0.001)
        let skewed = splitFrames(in: bounds, fractions: [0.95, 0.05], gap: 8, minWidth: 200)
        XCTAssertEqual(skewed[1].width, 200, accuracy: 0.001, "raised to the minimum")
        XCTAssertEqual(skewed[0].width + skewed[1].width, 992, accuracy: 0.001)
        let cramped = splitFrames(in: CGRect(x: 0, y: 0, width: 300, height: 100), fractions: [0.9, 0.1], gap: 0, minWidth: 200)
        XCTAssertEqual(cramped.map(\.width), [150, 150], "too narrow: equal shares")
        XCTAssertEqual(splitFrames(in: bounds, fractions: [], gap: 8, minWidth: 0), [])
    }

    func testNormalizedFractions() {
        XCTAssertEqual(normalizedFractions([2, 2]), [0.5, 0.5])
        XCTAssertEqual(normalizedFractions([0, 0, 0]).reduce(0, +), 1, accuracy: 1e-9)
        XCTAssertEqual(normalizedFractions([-1, .nan, 3]), [0, 0, 1])
    }

    func testSplitDropZones() {
        let panes = [CGRect(x: 0, y: 0, width: 100, height: 100), CGRect(x: 110, y: 0, width: 100, height: 100)]
        XCTAssertEqual(splitDrop(at: CGPoint(x: 5, y: 50), paneFrames: panes, edgeFraction: 0.25, maxPanes: 4), .insert(index: 0))
        XCTAssertEqual(splitDrop(at: CGPoint(x: 95, y: 50), paneFrames: panes, edgeFraction: 0.25, maxPanes: 4), .insert(index: 1))
        XCTAssertEqual(splitDrop(at: CGPoint(x: 205, y: 50), paneFrames: panes, edgeFraction: 0.25, maxPanes: 4), .insert(index: 2))
        XCTAssertEqual(splitDrop(at: CGPoint(x: 50, y: 50), paneFrames: panes, edgeFraction: 0.25, maxPanes: 4), .none)
        XCTAssertEqual(splitDrop(at: CGPoint(x: 105, y: 50), paneFrames: panes, edgeFraction: 0.25, maxPanes: 4), .none, "gap")
        XCTAssertEqual(splitDrop(at: CGPoint(x: 5, y: 50), paneFrames: panes, edgeFraction: 0.25, maxPanes: 2), .none, "full")
    }

    func testChromeFramesBothSides() {
        let bounds = CGRect(x: 0, y: 0, width: 1000, height: 700)
        let left = chromeFrames(bounds: bounds, side: .left, sidebarWidth: 250, progress: 1, inset: 8, revealWidth: 6)
        XCTAssertEqual(left.sidebar, CGRect(x: 0, y: 0, width: 250, height: 700))
        XCTAssertEqual(left.card, CGRect(x: 250, y: 8, width: 742, height: 684))
        let collapsed = chromeFrames(bounds: bounds, side: .left, sidebarWidth: 250, progress: 0, inset: 8, revealWidth: 6)
        XCTAssertEqual(collapsed.sidebar.maxX, 0, "off screen")
        XCTAssertEqual(collapsed.card, CGRect(x: 8, y: 8, width: 984, height: 684))
        let right = chromeFrames(bounds: bounds, side: .right, sidebarWidth: 250, progress: 1, inset: 8, revealWidth: 6)
        XCTAssertEqual(right.sidebar.maxX, 1000)
        XCTAssertEqual(right.card, CGRect(x: 8, y: 8, width: 742, height: 684))
        XCTAssertEqual(right.revealZone, CGRect(x: 994, y: 0, width: 6, height: 700))
        XCTAssertEqual(edgeDistance(pointerX: 990, boundsWidth: 1000, side: .right), 10)
    }

    func testOverlayHitTestAndCaptureRect() {
        let frames = [CGRect(x: 10, y: 10, width: 20, height: 20), CGRect(x: 0, y: 0, width: 0, height: 50)]
        XCTAssertTrue(overlayAcceptsMouse(at: CGPoint(x: 10, y: 10), interactiveFrames: frames))
        XCTAssertFalse(overlayAcceptsMouse(at: CGPoint(x: 30, y: 10), interactiveFrames: frames), "max edge is outside")
        XCTAssertFalse(overlayAcceptsMouse(at: CGPoint(x: 0, y: 5), interactiveFrames: frames), "empty frames ignored")
        let r = cssRect(fromViewRect: CGRect(x: 10, y: 20, width: 100, height: 50), viewHeight: 500, viewIsFlipped: false, zoomLevel: 0)
        XCTAssertEqual(r, CGRect(x: 10, y: 430, width: 100, height: 50), "unflipped: measured from the top")
        let zoomed = cssRect(fromViewRect: CGRect(x: 12, y: 0, width: 120, height: 12), viewHeight: 500, viewIsFlipped: true, zoomLevel: 1)
        XCTAssertEqual(zoomed.minX, 10, accuracy: 1e-9)
        XCTAssertEqual(zoomed.width, 100, accuracy: 1e-9)
    }
}

final class URLLogicTests: XCTestCase {
    func testPeekOnlyForOtherSites() {
        XCTAssertEqual(registrableDomain(of: "a.b.example.co.uk"), "example.co.uk")
        XCTAssertEqual(registrableDomain(of: "Mail.Google.com."), "google.com")
        XCTAssertTrue(shouldPeek(sourceIsPinnedOrFavorite: true, pinnedURL: "https://mail.google.com", destination: "https://example.com/x"))
        XCTAssertFalse(shouldPeek(sourceIsPinnedOrFavorite: true, pinnedURL: "https://mail.google.com", destination: "https://docs.google.com/"))
        XCTAssertFalse(shouldPeek(sourceIsPinnedOrFavorite: false, pinnedURL: "https://mail.google.com", destination: "https://example.com/"))
        XCTAssertFalse(shouldPeek(sourceIsPinnedOrFavorite: true, pinnedURL: "https://mail.google.com", destination: "mailto:a@b.c"))
    }

    func testPinnedHome() {
        XCTAssertFalse(isAwayFromPinnedURL(saved: "https://github.com", current: "https://www.github.com/"))
        XCTAssertTrue(isAwayFromPinnedURL(saved: "https://github.com", current: "https://github.com/notifications"))
        XCTAssertFalse(isAwayFromPinnedURL(saved: "https://github.com", current: nil))
    }

    func testSearchEngines() {
        XCTAssertEqual(SearchEngine.duckDuckGo.url(for: "a&b c"), "https://duckduckgo.com/?q=a%26b%20c")
        XCTAssertEqual(SearchEngine.google.url(for: "x"), "https://www.google.com/search?q=x")
        XCTAssertEqual(SearchEngine.custom.url(for: "q", customTemplate: " https://s.example/?k=%s "), "https://s.example/?k=q")
        XCTAssertEqual(SearchEngine.custom.url(for: "q", customTemplate: "ftp://bad/%s"), "https://duckduckgo.com/?q=q", "invalid: DuckDuckGo")
        XCTAssertFalse(SearchEngine.isValidTemplate("https://example.com/search"), "no %s")
    }

    func testAirTrafficRouting() {
        let work = UUID(), home = UUID()
        let rules = [AirTrafficRule(pattern: "*.corp.example", spaceID: work),
                     AirTrafficRule(pattern: "https://Example.com/Home", spaceID: home),
                     AirTrafficRule(pattern: "github.com", spaceID: work, enabled: false)]
        let spaces: Set = [work, home]
        XCTAssertEqual(routeSpace(for: "https://wiki.corp.example/x", rules: rules, existingSpaces: spaces), work)
        XCTAssertNil(routeSpace(for: "https://corp.example/", rules: rules, existingSpaces: spaces), "*. needs a subdomain")
        XCTAssertEqual(routeSpace(for: "https://example.com/Home/page", rules: rules, existingSpaces: spaces), home)
        XCTAssertNil(routeSpace(for: "https://github.com/", rules: rules, existingSpaces: spaces), "disabled")
        XCTAssertNil(routeSpace(for: "https://wiki.corp.example/", rules: rules, existingSpaces: [home]), "deleted space")
        XCTAssertFalse(isValidPattern("has space.com"))
        XCTAssertFalse(isValidPattern("localhost"))
        XCTAssertTrue(isValidPattern("*.example.com"))
    }

    func testResolvedURL() {
        XCTAssertEqual("example.com".resolvedURL, "https://example.com")
        XCTAssertEqual("  https://x.y/z ".resolvedURL, "https://x.y/z")
        XCTAssertEqual("about:blank".resolvedURL, "about:blank")
        XCTAssertTrue("two words".resolvedURL.hasPrefix("https://"), "a search")
        XCTAssertEqual("https://www.example.com/a".displayHost, "example.com")
    }
}

final class MiscLogicTests: XCTestCase {
    func testSidebarResizeWidth() {
        XCTAssertEqual(SidebarResizeHandle.width(startWidth: 250, startX: 250, x: 300, side: .left), 300)
        XCTAssertEqual(SidebarResizeHandle.width(startWidth: 250, startX: 900, x: 850, side: .right), 300, "right side grows leftwards")
        XCTAssertEqual(SidebarResizeHandle.width(startWidth: 250, startX: 250, x: 0, side: .left), 200, "clamped to the minimum")
        XCTAssertEqual(SidebarResizeHandle.width(startWidth: 250, startX: 250, x: 900, side: .left), 420, "clamped to the maximum")
    }

    func testHistoryMerge() {
        var h = HistoryIndex()
        let old = Date(timeIntervalSince1970: 1_000_000)
        let new = Date(timeIntervalSince1970: 2_000_000)
        h.recordVisit(url: "https://a.example.com/#x", title: "Mine", at: old)
        h.merge([HistoryEntry(url: "https://a.example.com/", title: "Theirs", lastVisit: new, visitCount: 3),
                 HistoryEntry(url: "https://b.example.com/", title: "B", lastVisit: old, visitCount: 0)])
        XCTAssertEqual(h.count, 2)
        let a = h.search("a.example", limit: 5, now: new).first
        XCTAssertEqual(a?.title, "Mine", "an existing title is kept")
        XCTAssertEqual(a?.visitCount, 4)
        XCTAssertEqual(a?.lastVisit, new)
        XCTAssertEqual(h.search("b.example", limit: 5, now: new).first?.visitCount, 1)
    }

    func testReadChromiumHistory() throws {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent("BrickHistory-\(UUID().uuidString)")
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: dir) }
        let file = dir.appendingPathComponent("History")
        var db: OpaquePointer?
        XCTAssertEqual(sqlite3_open(file.path, &db), SQLITE_OK)
        // 13_000_000_000_000_000 µs after 1601 = 1_355_526_400 s after 1970.
        let sql = """
        CREATE TABLE urls(id INTEGER PRIMARY KEY, url TEXT, title TEXT, visit_count INTEGER, typed_count INTEGER,
                          last_visit_time INTEGER, hidden INTEGER);
        INSERT INTO urls(url, title, visit_count, last_visit_time, hidden) VALUES
          ('https://new.example.com/', 'New', 5, 13000000000000000, 0),
          ('https://old.example.com/', NULL, 0, 12000000000000000, 0),
          ('chrome://settings/', 'Settings', 9, 13100000000000000, 0),
          ('https://hidden.example.com/', 'Hidden', 1, 13200000000000000, 1),
          ('https://never.example.com/', 'Never', 1, 0, 0);
        """
        XCTAssertEqual(sqlite3_exec(db, sql, nil, nil, nil), SQLITE_OK)
        sqlite3_close(db)

        let entries = try readChromiumHistory(file)
        XCTAssertEqual(entries.map(\.url), ["https://new.example.com/", "https://old.example.com/"])
        XCTAssertEqual(entries[0].title, "New")
        XCTAssertEqual(entries[0].visitCount, 5)
        XCTAssertEqual(entries[0].lastVisit.timeIntervalSince1970, 1_355_526_400, accuracy: 1)
        XCTAssertEqual(entries[1].title, "")
        XCTAssertEqual(entries[1].visitCount, 1)
        XCTAssertEqual(try readChromiumHistory(file, limit: 1).count, 1)
        XCTAssertThrowsError(try readChromiumHistory(dir.appendingPathComponent("missing")))
    }

    func testHistoryIndex() {
        var h = HistoryIndex()
        let now = Date()
        h.recordVisit(url: "https://example.com/a#one", title: "A", at: now)
        h.recordVisit(url: "https://example.com/a#two", title: nil, at: now)
        h.recordVisit(url: "https://other.net/example", title: "Other", at: now.addingTimeInterval(-30 * 86_400))
        XCTAssertEqual(h.count, 2, "fragments are ignored")
        XCTAssertEqual(h.entries["https://example.com/a"]?.visitCount, 2)
        XCTAssertEqual(h.entries["https://example.com/a"]?.title, "A", "nil title keeps the old one")
        XCTAssertEqual(h.search("example", limit: 5, now: now).first?.url, "https://example.com/a", "host match first")
        XCTAssertEqual(h.search("", limit: 5, now: now), [])
        h.trim(to: 1)
        XCTAssertEqual(h.count, 1)
        XCTAssertNotNil(h.entries["https://example.com/a"], "keeps the most recent")
    }

    func testHistorySearchKeepsUpWithChangesAndDecoding() throws {
        var h = HistoryIndex()
        let now = Date()
        for i in 0..<30 { h.recordVisit(url: "https://site\(i).example.com/", title: "Page \(i)", at: now) }
        for _ in 0..<5 { h.recordVisit(url: "https://site7.example.com/", title: nil, at: now) }
        XCTAssertEqual(h.search("example", limit: 3, now: now).count, 3, "limited")
        XCTAssertEqual(h.search("example", limit: 3, now: now).first?.url, "https://site7.example.com/", "most visited first")
        XCTAssertEqual(h.search("PAGE 12", limit: 5, now: now).map(\.url), ["https://site12.example.com/"], "every word, any case")
        h.updateTitle(url: "https://site3.example.com/", title: "Brick Wall")
        XCTAssertEqual(h.search("wall", limit: 5, now: now).map(\.url), ["https://site3.example.com/"], "a new title is searchable")
        XCTAssertFalse(h.search("page 3", limit: 30, now: now).map(\.url).contains("https://site3.example.com/"), "the old title is not")
        let encoder = JSONEncoder(), decoder = JSONDecoder()
        let data = try encoder.encode(h)
        XCTAssertFalse(String(decoding: data, as: UTF8.self).contains("searchKeys"), "the cache isn't saved")
        let decoded = try decoder.decode(HistoryIndex.self, from: data)
        XCTAssertEqual(decoded.search("wall", limit: 5, now: now).map(\.url), ["https://site3.example.com/"])
        XCTAssertEqual(decoded.search("café", limit: 5, now: now), [])
        h.recordVisit(url: "https://café.example.com/menu", title: "Café Menü", at: now)
        XCTAssertEqual(h.search("menü", limit: 5, now: now).count, 1, "non-ASCII text matches")
    }

    func testRGBHex() {
        XCTAssertEqual(RGB(hex: "#1A2B3C")?.hex, "#1A2B3C")
        XCTAssertEqual(RGB(hex: "ff00aa")?.hex, "#FF00AA")
        XCTAssertNil(RGB(hex: "#12345"))
        XCTAssertNil(RGB(hex: "#GG0000"))
        XCTAssertEqual(RGB(r: 2, g: -1, b: 0.5).hex, "#FF0080", "clamped")
    }

    func testMediaStateAggregatesFrames() {
        var m = MediaState()
        m.update(frame: "main", audible: true, playingVideo: false)
        m.update(frame: "iframe", audible: false, playingVideo: true)
        XCTAssertTrue(m.isAudible); XCTAssertTrue(m.isPlayingVideo)
        m.update(frame: "main", audible: false, playingVideo: false)
        XCTAssertFalse(m.isAudible); XCTAssertTrue(m.isPlayingVideo)
        m.removeFrame("iframe")
        XCTAssertEqual(m, MediaState())
    }

    func testProfilesAndChromiumDataFolder() {
        let space = UUID(), shown = UUID()
        XCTAssertEqual(profileID(for: .favorite, shownInSpaceProfile: shown), shown)
        XCTAssertEqual(profileID(for: .pinned(spaceProfile: space), shownInSpaceProfile: shown), space)
        XCTAssertNil(profileID(for: .today(spaceProfile: nil), shownInSpaceProfile: shown))
        XCTAssertFalse(needsReload(current: nil, desired: nil))
        XCTAssertTrue(needsReload(current: nil, desired: space))
        // A missing or empty folder is the Chromium engine's; one with the marker is kept; a CEF-era one is set aside.
        XCTAssertEqual(chromiumDataAction(listing: nil), .use)
        XCTAssertEqual(chromiumDataAction(listing: []), .use)
        XCTAssertEqual(chromiumDataAction(listing: [".DS_Store"]), .use)
        XCTAssertEqual(chromiumDataAction(listing: ["Default", "Local State", chromiumEngineMarker]), .use)
        XCTAssertEqual(chromiumDataAction(listing: ["Default", "Local State"]), .setAside)
    }

    func testChromiumDataFolderSetAside() throws {
        let fm = FileManager.default
        let support = fm.temporaryDirectory.appendingPathComponent("brick-test-\(UUID().uuidString)", isDirectory: true)
        defer { try? fm.removeItem(at: support) }
        let root = support.appendingPathComponent("Chromium", isDirectory: true)
        try fm.createDirectory(at: root.appendingPathComponent("Default"), withIntermediateDirectories: true)
        try Data("cef".utf8).write(to: root.appendingPathComponent("Local State"))
        // Taken name: the earlier data goes to the next free one, and nothing is deleted.
        try fm.createDirectory(at: support.appendingPathComponent(cefDataSetAsideName), withIntermediateDirectories: true)
        prepareChromiumDataDirectory(root: root)
        let aside = support.appendingPathComponent("\(cefDataSetAsideName) 2")
        XCTAssertEqual(try String(contentsOf: aside.appendingPathComponent("Local State"), encoding: .utf8), "cef")
        XCTAssertEqual(try fm.contentsOfDirectory(atPath: root.path), [chromiumEngineMarker])
        // The next launch keeps what the Chromium engine wrote.
        try Data("chromium".utf8).write(to: root.appendingPathComponent("Local State"))
        prepareChromiumDataDirectory(root: root)
        XCTAssertEqual(try String(contentsOf: root.appendingPathComponent("Local State"), encoding: .utf8), "chromium")
        XCTAssertFalse(fm.fileExists(atPath: support.appendingPathComponent("\(cefDataSetAsideName) 3").path))
    }

    func testAboutLine() {
        XCTAssertEqual(engineVersionLine(engineVersion: "Chromium 159.0.8154.34"), "Chromium 159.0.8154.34")
        XCTAssertEqual(engineVersionLine(engineVersion: ""), "Chromium unknown")
        XCTAssertEqual(displayVersion("0.1.0", channel: " beta "), "0.1.0 beta")
        XCTAssertEqual(displayVersion("1.0", channel: ""), "1.0")
        let line = aboutVersionLine(appVersion: "0.1.0", build: "112", commit: "abc1234", buildDate: "2026-11-24T12:19:00Z",
                                    channel: "beta", engineVersion: "Chromium 159.0.8154.34", timeZone: TimeZone(identifier: "UTC")!)
        XCTAssertEqual(line, "Brick 0.1.0 beta (112) · abc1234 · Nov 24, 2026 at 12:19 · Chromium 159.0.8154.34")
        XCTAssertNil(releasesURL(from: ["BrickReleasesURL": "http://insecure.example"]))
        XCTAssertNotNil(releasesURL(from: ["BrickReleasesURL": " https://github.com/x/y/releases "]))
    }

    func testDayGroups() {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone(identifier: "UTC")!
        let now = ISO8601DateFormatter().date(from: "2026-11-24T12:00:00Z")!
        let dates = [now.addingTimeInterval(-86_400), now, now.addingTimeInterval(-3 * 86_400), now.addingTimeInterval(-60)]
        let groups = dayGroups(dates, date: { $0 }, now: now, calendar: cal)
        XCTAssertEqual(groups.map(\.title).prefix(2), ["Today", "Yesterday"])
        XCTAssertEqual(groups.count, 3)
        XCTAssertEqual(groups[0].items, [now, now.addingTimeInterval(-60)], "newest first")
    }

    func testSidebarTreeHelpers() {
        let inner = SidebarItem.tab("https://b.example/")
        let folder = SidebarItem.folder("F", children: [.tab("https://a.example/"), .folder("G", children: [inner])])
        var list = [folder, SidebarItem.tab("https://c.example/")]
        XCTAssertEqual(list.find(inner.id)?.id, inner.id)
        XCTAssertEqual(list.allTabs.count, 3)
        XCTAssertEqual(list.flattenedRows.count, 3)
        XCTAssertTrue(list.mutate(inner.id) { $0.title = "Renamed" })
        XCTAssertEqual(list.find(inner.id)?.title, "Renamed")
        XCTAssertEqual(list.remove(inner.id)?.id, inner.id)
        XCTAssertNil(list.find(inner.id))
        XCTAssertFalse(list.mutate(UUID()) { _ in })
    }
}
