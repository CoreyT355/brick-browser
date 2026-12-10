import JavaScriptCore
import XCTest
@testable import Brick

/// Runs VideoResume.script in JavaScriptCore against a fake page: a window that collects listeners, a localStorage,
/// a location, and plain objects standing in for <video> elements.
final class VideoResumeTests: XCTestCase {
    private let harness = #"""
    var listeners = {};
    var window = this;
    window.top = window;
    window.addEventListener = function (type, fn) { (listeners[type] = listeners[type] || []).push(fn); };
    var data = {};
    window.localStorage = {
      get length() { return Object.keys(data).length; },
      key: function (i) { return Object.keys(data)[i] || null; },
      getItem: function (k) { return k in data ? data[k] : null; },
      setItem: function (k, v) { data[k] = String(v); },
      removeItem: function (k) { delete data[k]; }
    };
    var location = { href: '' };
    var document = { visibilityState: 'visible' };
    var clock = 1e12;
    Date.now = function () { return clock; };
    function fire(type, target) { (listeners[type] || []).forEach(function (fn) { fn({ target: target }); }); }
    function video(duration) {
      return { tagName: 'VIDEO', duration: duration, currentTime: 0, muted: false, ended: false };
    }
    function stored() { return JSON.stringify(data); }
    """#

    private func page() throws -> JSContext {
        let context = try XCTUnwrap(JSContext())
        context.exceptionHandler = { _, error in XCTFail("JS: \(error?.toString() ?? "?")") }
        context.evaluateScript(harness)
        context.evaluateScript(VideoResume.script)
        return context
    }

    private func run(_ context: JSContext, _ js: String) -> JSValue { context.evaluateScript(js) }

    func testSavesThenResumesAfterReload() throws {
        let first = try page()
        _ = run(first, """
            location.href = 'https://www.youtube.com/watch?v=abc';
            var v = video(1200); fire('loadedmetadata', v);
            v.currentTime = 600; fire('timeupdate', v);
            """)
        let saved = run(first, "stored()").toString()!
        XCTAssertTrue(saved.contains("__brickResume:https://www.youtube.com/watch?v=abc"), saved)

        // The page loads again (same storage): the video jumps back to a little before where it was.
        let second = try page()
        _ = run(second, "data = JSON.parse(\(saved.debugDescription)); location.href = 'https://www.youtube.com/watch?v=abc';")
        _ = run(second, "var w = video(1200); fire('loadedmetadata', w);")
        XCTAssertEqual(run(second, "w.currentTime").toDouble(), 597)
    }

    func testThrottlesTimeUpdatesButPauseSavesAtOnce() throws {
        let context = try page()
        _ = run(context, """
            location.href = 'https://dropout.tv/show/e1';
            var v = video(1800); fire('loadedmetadata', v);
            v.currentTime = 100; fire('timeupdate', v);
            clock += 1000; v.currentTime = 101; fire('timeupdate', v);
            """)
        XCTAssertEqual(run(context, "JSON.parse(data['__brickResume:https://dropout.tv/show/e1']).p").toDouble(), 100)
        _ = run(context, "clock += 1000; v.currentTime = 102; fire('pause', v);")
        XCTAssertEqual(run(context, "JSON.parse(data['__brickResume:https://dropout.tv/show/e1']).p").toDouble(), 102)
    }

    func testSkipsShortMutedAndLiveVideos() throws {
        let context = try page()
        _ = run(context, """
            location.href = 'https://example.com/a';
            var short = video(50); fire('loadedmetadata', short); short.currentTime = 40; fire('pause', short);
            var muted = video(900); muted.muted = true; fire('loadedmetadata', muted); muted.currentTime = 400; fire('pause', muted);
            var live = video(Infinity); fire('loadedmetadata', live); live.currentTime = 400; fire('pause', live);
            """)
        XCTAssertEqual(run(context, "stored()").toString(), "{}")
    }

    func testNearTheEndOrStartForgetsThePosition() throws {
        let context = try page()
        _ = run(context, """
            location.href = 'https://example.com/a';
            var v = video(1000); fire('loadedmetadata', v);
            v.currentTime = 500; fire('pause', v);
            """)
        XCTAssertNotEqual(run(context, "stored()").toString(), "{}")
        _ = run(context, "v.currentTime = 990; fire('pause', v);")
        XCTAssertEqual(run(context, "stored()").toString(), "{}")
        _ = run(context, "v.currentTime = 500; fire('pause', v); v.currentTime = 5; fire('seeked', v);")
        XCTAssertEqual(run(context, "stored()").toString(), "{}")
    }

    func testDoesNotOverrideATimedLinkTheSitesOwnResumeOrADifferentLength() throws {
        let entry = #"{"__brickResume:https://www.youtube.com/watch?v=abc":"{\"p\":600,\"d\":1200,\"at\":1000000000000}"}"#
        let context = try page()
        _ = run(context, "data = JSON.parse(\(entry.debugDescription));")
        // A link with t= wins, and its key is the same address without it.
        _ = run(context, "location.href = 'https://www.youtube.com/watch?v=abc&t=42'; var a = video(1200); fire('loadedmetadata', a);")
        XCTAssertEqual(run(context, "a.currentTime").toDouble(), 0)
        _ = run(context, "location.href = 'https://www.youtube.com/watch?v=abc';")
        // The site already resumed it somewhere else.
        _ = run(context, "var b = video(1200); b.currentTime = 300; fire('loadedmetadata', b);")
        XCTAssertEqual(run(context, "b.currentTime").toDouble(), 300)
        // A 30-second ad at the same address.
        _ = run(context, "var c = video(130); fire('loadedmetadata', c);")
        XCTAssertEqual(run(context, "c.currentTime").toDouble(), 0)
        // Older than 30 days.
        _ = run(context, "clock += 31 * 864e5; var d = video(1200); fire('loadedmetadata', d);")
        XCTAssertEqual(run(context, "d.currentTime").toDouble(), 0)
    }

    func testANewVideoOnTheSamePageIsNotSavedUnderTheOldAddress() throws {
        let context = try page()
        _ = run(context, """
            location.href = 'https://www.youtube.com/watch?v=one';
            var v = video(1200); fire('loadedmetadata', v); v.currentTime = 300; fire('pause', v);
            location.href = 'https://www.youtube.com/watch?v=two';
            v.currentTime = 310; fire('pause', v);
            """)
        XCTAssertEqual(run(context, "JSON.parse(data['__brickResume:https://www.youtube.com/watch?v=one']).p").toDouble(), 300)
        XCTAssertTrue(run(context, "data['__brickResume:https://www.youtube.com/watch?v=two'] === undefined").toBool())
    }

    func testASinglePageSiteThatLoadsBeforeChangingTheAddressStillSavesAndResumes() throws {
        let context = try page()
        // YouTube: the clicked video loads while the address is still the home page, then the address changes and it plays.
        _ = run(context, """
            location.href = 'https://www.youtube.com/';
            var v = video(1200); fire('loadstart', v); fire('loadedmetadata', v);
            location.href = 'https://www.youtube.com/watch?v=abc'; fire('playing', v);
            v.currentTime = 400; fire('pause', v);
            """)
        XCTAssertEqual(run(context, "JSON.parse(data['__brickResume:https://www.youtube.com/watch?v=abc']).p").toDouble(), 400)

        // Coming back the same way: restored once it plays at the right address, and not again after that.
        _ = run(context, """
            location.href = 'https://www.youtube.com/';
            var w = video(1200); fire('loadstart', w); fire('loadedmetadata', w);
            location.href = 'https://www.youtube.com/watch?v=abc'; fire('playing', w);
            """)
        XCTAssertEqual(run(context, "w.currentTime").toDouble(), 397)
        _ = run(context, "w.currentTime = 0; fire('playing', w);")
        XCTAssertEqual(run(context, "w.currentTime").toDouble(), 0)
    }

    func testAnEmbeddedPlayerIgnoresItsQueryAndResumes() throws {
        let context = try page()
        _ = run(context, """
            window.top = {};
            location.href = 'https://embed.vhx.tv/videos/123?api=1&auth=abc&token=one';
            var v = video(2400); fire('loadedmetadata', v); v.currentTime = 900; fire('pause', v);
            location.href = 'https://embed.vhx.tv/videos/123?api=1&auth=xyz&token=two';
            var w = video(2400); fire('loadedmetadata', w);
            """)
        XCTAssertNotNil(run(context, "data['__brickResume:https://embed.vhx.tv/videos/123']").toString())
        XCTAssertEqual(run(context, "w.currentTime").toDouble(), 897)
    }

    func testKeepsTheFiftyNewestEntries() throws {
        let context = try page()
        _ = run(context, """
            for (var i = 0; i < 55; i++) {
              location.href = 'https://example.com/v' + i;
              var v = video(1000); fire('loadedmetadata', v); clock += 10; v.currentTime = 100; fire('pause', v);
            }
            """)
        XCTAssertEqual(run(context, "Object.keys(data).length").toInt32(), 50)
        XCTAssertTrue(run(context, "data['__brickResume:https://example.com/v0'] === undefined").toBool())
        XCTAssertFalse(run(context, "data['__brickResume:https://example.com/v54'] === undefined").toBool())
    }
}
