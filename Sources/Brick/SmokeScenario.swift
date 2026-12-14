#if BRICK_SMOKE
import AppKit
import BrickEngine

/// `BRICK_SMOKE=<scenario>` runs a scripted check after launch, logs `[smoke]` lines to stderr, then quits.
/// Debug builds only; driven by scripts/smoke.sh, which always sets BRICK_SUPPORT_DIR to a throwaway directory.
enum SmokeScenario {
    /// Runs the scenario named by BRICK_SMOKE after launch, logs `[smoke]` lines, then quits the app.
    static func runIfRequested(delegate: AppDelegate) {
        let env = ProcessInfo.processInfo.environment
        guard let name = env["BRICK_SMOKE"], !name.isEmpty else { return }
        guard let dir = env["BRICK_SUPPORT_DIR"], !dir.isEmpty else {
            log("refused: BRICK_SUPPORT_DIR not set")
            DispatchQueue.main.async { exit(0) }  // never touch real data, and don't wait for Chromium
            return
        }
        MainActor.assumeIsolated {
            switch name {
            case "basic": basic(delegate)
            case "focus": focus(delegate)
            case "overlays": overlays(delegate)
            case "split": split(delegate)
            case "extensions": extensions(delegate)
            case "extension-popup": extensionPopup(delegate)
            case "eyedropper": eyedropper(delegate)
            case "cookies-set": cookiesSet(delegate)
            case "cookies-check": cookiesCheck(delegate)
            case "command-bar": commandBar(delegate)
            case "yt-set": youTubeResume(delegate, set: true)
            case "yt-check": youTubeResume(delegate, set: false)
            case "yt-relaunch": youTubeRelaunch(delegate)
            case "context-menu": contextMenu(delegate)
            case "resume-set": resumeProbe(delegate, set: true)
            case "resume-check": resumeProbe(delegate, set: false)
            case "peek": peek(delegate)
            case "peek-esc": peekEsc(delegate)
            case "little": little(delegate)
            case "collapsed": collapsed(delegate)
            case "fullscreen": fullscreen(delegate)
            case "swipe": swipe(delegate)
            case "swipe-timing": swipeTiming(delegate)
            case "space-swipe": spaceSwipe(delegate)
            case "memory": memory(delegate)
            case "memory-saver": memorySaver(delegate)
            case "crash-check": crashCheck(delegate)
            case "soak": soak(delegate)
            case "credentials": credentials(delegate)
            case "viewport": viewport(delegate)
            case "drag-areas": dragAreas(delegate)
            case "engine-features": engineFeatures(delegate)
            case "background-tabs": backgroundTabs(delegate)
            case "idle-site": idleSite(delegate)
            case "auth-dialog": authDialog(delegate)
            case "ui-tour": uiTour(delegate)
            case "safe-browsing": safeBrowsing(delegate)
            default:
                log("unknown scenario \(name)")
                finish()
            }
        }
    }

    // MARK: Scenarios

    /// Opens a page, then checks the page area stays aligned through a resize and a sidebar toggle.
    @MainActor private static func basic(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        target.session.openTab("https://example.com/")
        var tab: BKTab?
        var waited = 0.0
        poll(every: 0.1, until: {
            waited += 0.1
            guard let id = target.session.selectedItemID, let t = target.store.tabFor(id) else { return false }
            tab = t
            let live = target.store.live[id]
            return waited >= 15 || (t.isLoaded && live?.isLoading == false && live?.url != nil)
        }) {
            guard let tab else { log("no tab"); finish(); return }
            log("engine=\(BKEngine.engineVersion())")
            // Give the first frame a moment to settle before measuring.
            after(1.0) {
                logAligned(tab)
                var frame = target.window.frame
                frame.size.width += 120
                target.window.setFrame(frame, display: true)
                after(1.0) {
                    logAligned(tab)
                    delegate.toggleSidebar(nil)
                    after(1.2) {
                        let collapsedAligned = isAligned(tab)
                        delegate.toggleSidebar(nil)
                        after(1.2) {
                            // One line for the collapse and the restore: aligned after both animations.
                            log("page aligned=\(collapsedAligned && isAligned(tab) ? 1 : 0)")
                            log("done")
                            finish()
                        }
                    }
                }
            }
        }
    }

    /// Typing reaches the page, ⌘T reaches Brick's command bar, and Chrome creates no windows of its own.
    @MainActor private static func focus(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        target.session.openTab("https://example.com/")
        var tab: BKTab?
        var itemID: UUID?
        var waited = 0.0
        poll(every: 0.1, until: {
            waited += 0.1
            guard let id = target.session.selectedItemID, let t = target.store.tabFor(id) else { return false }
            tab = t
            itemID = id
            let live = target.store.live[id]
            return waited >= 15 || (t.isLoaded && live?.isLoading == false && live?.url != nil)
        }) {
            guard let tab, let itemID else { log("no tab"); finish(); return }
            after(1.0) {
                // A page with a single focused input (data: URLs are treated as searches by the address logic).
                tab.evaluate(withUserGesture: "document.body.innerHTML = '<input id=i>'; document.getElementById('i').focus()")
                tab.focusPage()
                after(0.5) {
                    let main = NSApp.mainWindow.map { String(describing: type(of: $0)) } ?? "nil"
                    let key = NSApp.keyWindow.map { String(describing: type(of: $0)) } ?? "nil"
                    log("main=\(main) key=\(key)")
                    press("a", keyCode: 0)
                    press("b", keyCode: 11)
                    after(0.7) {
                        tab.evaluate(withUserGesture: "document.title = document.getElementById('i').value")
                        after(1.0) {
                            log("typed=\(target.store.live[itemID]?.title ?? "nil")")
                            press("t", keyCode: 17, flags: .command)
                            after(0.7) {
                                let open = NSApp.windows.contains { $0 is NSPanel && $0.isVisible && $0.parent === target.window }
                                log("command bar open=\(open ? 1 : 0)")
                                log("chrome windows=\(strayChromeWindows())")
                                log("done")
                                finish()
                            }
                        }
                    }
                }
            }
        }
    }

    /// Find bar, toast and the revealed sidebar panel are drawn above the page, and the overlay lets clicks through.
    @MainActor private static func overlays(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        target.session.openTab("https://example.com/")
        var waited = 0.0
        poll(every: 0.1, until: {
            waited += 0.1
            guard let id = target.session.selectedItemID, let t = target.store.tabFor(id) else { return false }
            let live = target.store.live[id]
            return waited >= 15 || (t.isLoaded && live?.isLoading == false && live?.url != nil)
        }) {
            after(1.0) {
                controller.openFind()
                after(0.5) {
                    log("find visible=\(controller.smokeFindVisible() ? 1 : 0) above page=\(controller.smokeOverlayAbovePage() ? 1 : 0)")
                    log("toast host=\(controller.smokeToastHost())")
                    controller.smokeToggleSidebar()  // collapse
                    after(1.0) {
                        controller.smokeForceReveal(true)
                        after(0.3) {
                            log("reveal panel above page=\(controller.smokeRevealPanelAbovePage() ? 1 : 0)")
                            controller.smokeForceReveal(false)
                            controller.smokeToggleSidebar()  // restore
                            after(1.0) {
                                log("overlay accepts page-centre=\(controller.smokeOverlayAccepts(findBar: false) ? 1 : 0) find-bar=\(controller.smokeOverlayAccepts(findBar: true) ? 1 : 0)")
                                log("done")
                                finish()
                            }
                        }
                    }
                }
            }
        }
    }

    /// "Manage Extensions…" opens chrome://extensions, and a tab opened with the extension buttons off still loads.
    @MainActor private static func extensions(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let settings = BrickSettings.shared
        let original = settings.showExtensionsToolbar
        settings.showExtensionsToolbar = true
        func secondTab() {
            settings.showExtensionsToolbar = false
            openAndWait(target, "https://example.org/") { _, _ in
                settings.showExtensionsToolbar = original
                log("done")
                finish()
            }
        }
        delegate.manageExtensions(nil)
        var waited = 0.0
        var found: (UUID, BKTab)?
        poll(every: 0.1, until: {
            waited += 0.1
            guard let id = target.session.selectedItemID, let t = target.store.tabFor(id) else { return false }
            found = (id, t)
            let live = target.store.live[id]
            return waited >= 15 || (t.isLoaded && live?.isLoading == false && live?.url != nil)
        }) {
            guard let (id, tab) = found else { log("no tab"); finish(); return }
            after(1.5) {
                tab.evaluate(withUserGesture: "document.title = 'em' + (!!document.querySelector('extensions-manager'))")
                after(0.8) {
                    let url = target.store.live[id]?.url ?? ""
                    let manager = target.store.live[id]?.title == "emtrue"
                    log("extensions page=\(url.hasPrefix("chrome://extensions") && manager ? 1 : 0) url=\(url) title=\(target.store.live[id]?.title ?? "nil")")
                    secondTab()
                }
            }
        }
    }

    /// Clicks a pinned extension's button as the sidebar does, and checks its popup opens (a visible child window
    /// of the page window), Chrome's hidden toolbar collapses again once it is closed, and a button that isn't
    /// there gives up cleanly. The name is matched even when the position is wrong. Needs the test extension in
    /// Tests/SmokeExtension loaded and pinned (scripts/smoke.sh extension-popup does both).
    @MainActor private static func extensionPopup(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        // Another tab first: every Brick tab is a Chrome window of its own, and the extension must see this one.
        openAndWait(target, "https://example.org/") { _, _ in
        openAndWait(target, "https://example.com/") { id, tab in
            // Chrome opens an extension's popup as a child window of Brick's window, next to its button.
            func popups() -> [NSWindow] {
                (target.window.childWindows ?? []).filter { $0.isVisible && !($0 is PageOverlayWindow) }
            }
            // BRICK_SMOKE_FRONT=1 (smoke.sh brings the test copy to the front first): click as a person would, in
            // the active app, where Chrome closes a popup when its browser window becomes active again.
            let front = ProcessInfo.processInfo.environment["BRICK_SMOKE_FRONT"] == "1"
            after(front ? 5.0 : 1.0) {
                log("active=\(NSApp.isActive ? 1 : 0)")
                _ = tab.pressToolbarExtensionNamed("Brick Smoke Popup", index: 7)
                var waited = 0.0
                poll(every: 0.1, until: { waited += 0.1; return !popups().isEmpty || waited >= 15 }) {
                    let open = popups()
                    log("popup opened=\(open.isEmpty ? 0 : 1) after=\(String(format: "%.1f", waited))s")
                    // The popup reports what it sees in the page's title (Tests/SmokeExtension/popup.js).
                    var reported = 0.0
                    poll(every: 0.1, until: {
                        reported += 0.1
                        return (target.store.live[id]?.title ?? "").hasPrefix("popup:") || reported >= 6
                    }) {
                    log("extension saw \(target.store.live[id]?.title ?? "nothing")")
                    popups().forEach { $0.close() }
                    after(1.5) {
                        log("after close popups=\(popups().count)")
                        _ = tab.pressToolbarExtensionNamed("Brick Smoke Popup", index: 0)
                        var again = 0.0
                        poll(every: 0.05, until: { again += 0.05; return !popups().isEmpty || again >= 10 }) {
                        log("second popup opened=\(popups().isEmpty ? 0 : 1) after=\(String(format: "%.2f", again))s")
                        popups().forEach { $0.close() }
                        after(1.5) {
                        _ = tab.pressToolbarExtensionNamed("No Such Extension", index: 7)
                        after(0.3) {
                            after(2.5) {
                                log("missing button popups=\(popups().count)")
                                log("done")
                                finish()
                            }
                        }
                        }
                        }
                    }
                    }
                }
            }
        }
        }
    }

    /// The page EyeDropper API (colour pickers use it): opened with a user gesture, it must start the system colour
    /// sampler, which the scenario cancels after a moment (AbortError), not fail at once (unsupported).
    @MainActor private static func eyedropper(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        openAndWait(target, "https://example.com/") { id, tab in
            after(1.0) {
                tab.evaluate(withUserGesture: """
                    if (!window.EyeDropper) { document.title = 'eyedropper: missing'; } else {
                      const ac = new AbortController(); setTimeout(() => ac.abort(), 800);
                      new EyeDropper().open({ signal: ac.signal }).then(
                        r => { document.title = 'eyedropper: picked ' + r.sRGBHex; },
                        e => { document.title = 'eyedropper: ' + e.name + ' ' + e.message; });
                    }
                    """)
                after(3.0) {
                    log("\(target.store.live[id]?.title ?? "no title")")
                    log("done")
                    finish()
                }
            }
        }
    }

    typealias Target = (window: NSWindow, session: WindowSession, store: BrowserStore)

    /// The default-profile space and a space on a named profile "smoke-profile" (created on first use, kept in State.json).
    @MainActor private static func profileSpaces(_ store: BrowserStore) -> (default: Int, named: Int) {
        if !store.state.profiles.contains(where: { $0.name == "smoke-profile" }) {
            store.state.profiles.append(Profile(name: "smoke-profile"))
        }
        let profileID = store.state.profiles.first { $0.name == "smoke-profile" }!.id
        let defaultIndex = store.state.spaces.firstIndex { $0.profileID == nil } ?? 0
        if let named = store.state.spaces.firstIndex(where: { $0.profileID == profileID }) { return (defaultIndex, named) }
        store.addSpace()
        let named = store.state.spaces.count - 1
        store.state.spaces[named].profileID = profileID
        return (defaultIndex, named)
    }

    /// Opens example.com in the given space (optionally setting a persistent cookie first) and reports whether
    /// the page sees the cookie.
    @MainActor private static func cookieProbe(_ target: Target, space: Int, set: Bool, then: @escaping @MainActor (Bool) -> Void) {
        target.session.selectSpace(at: space)
        // selectSpace switches on the next turn; wait for it so the tab opens in that space.
        after(0.8) { openAndWait(target, "https://example.com/") { id, tab in
            let read = "document.title = 'c' + (document.cookie.includes('brick=1') ? 1 : 0)"
            tab.evaluate(withUserGesture: set ? "document.cookie = 'brick=1; max-age=86400; path=/'; " + read : read)
            after(0.8) {
                log("probe space=\(space) profile=\(tab.profile.identifier)")
                then(target.store.live[id]?.title == "c1")
            }
        } }
    }

    /// Command bar: with youtube.com in history and two tabs open, ⌘T shows recent tabs; typing "yo" completes inline
    /// to youtube.com (the rest selected); deleting doesn't bring the completion back; typing on does; Return opens
    /// it. Logs each state and writes shot-<state>.png of the bar into the data folder.
    @MainActor private static func commandBar(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController
        else { log("no main window"); finish(); return }
        let bar = controller.commandBar
        for _ in 0..<3 { HistoryStore.shared.record(url: "https://www.youtube.com/watch?v=brick", title: "A YouTube video") }
        HistoryStore.shared.record(url: "https://github.com/CoreyT355/brick-browser", title: "brick-browser")
        func state(_ name: String) {
            let editor = bar.field?.currentEditor()
            let range = editor?.selectedRange ?? NSRange()
            log("bar \(name) text=\(bar.field?.stringValue ?? "?") selected=\(range.location),\(range.length) "
                + "rows=\(bar.rows.map(\.id).prefix(4).joined(separator: " | ")) count=\(bar.rows.count) "
                + "height=\(Int(bar.field?.window?.frame.height ?? 0))")
            if let view = bar.field?.window?.contentView, let rep = view.bitmapImageRepForCachingDisplay(in: view.bounds) {
                view.cacheDisplay(in: view.bounds, to: rep)
                try? rep.representation(using: .png, properties: [:])?
                    .write(to: BrickConfig.supportDirectory.appendingPathComponent("shot-\(name).png"))
            }
        }
        func type(_ text: String) { (bar.field?.currentEditor() as? NSTextView)?.insertText(text, replacementRange: NSRange(location: NSNotFound, length: 0)) }
        openAndWait(target, "https://example.com/") { _, _ in
            openAndWait(target, "https://en.wikipedia.org/wiki/Brick") { _, _ in
                delegate.newTab(nil)
                after(1) {
                    state("empty")
                    type("y"); type("o")
                    after(0.3) {
                        state("typed")
                        after(1.5) {
                            state("suggestions")
                            (bar.field?.currentEditor() as? NSTextView)?.deleteBackward(nil)
                            after(0.3) {
                                state("deleted")
                                type("u")
                                after(0.3) {
                                    state("retyped")
                                    bar.commit()
                                    after(2) {
                                        let url = target.session.selectedItemID.flatMap { target.store.live[$0]?.url } ?? "?"
                                        log("bar opened \(url)")
                                        log("done")
                                        finish()
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    /// Video resume on a tab restored at launch (run on the data yt-set left, or a copy of a profile): reports the
    /// restored video (YouTube leaves it paused at 0 until played), presses YouTube's play button, reports again.
    @MainActor private static func youTubeRelaunch(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let report = "var v = document.querySelector('video');"
            + "document.title = 'R script=' + !!window.__brickResume + ' url=' + location.href"
            + " + ' t=' + (v ? Math.round(v.currentTime) : -1) + ' d=' + (v ? Math.round(v.duration) : -1)"
            + " + ' muted=' + (v ? v.muted : '-') + ' paused=' + (v ? v.paused : '-')"
        var waited = 0.0
        poll(every: 0.5, until: {
            waited += 0.5
            return waited > 30 || target.session.selectedItemID.flatMap { target.store.tabFor($0) } != nil
        }) {
            guard let id = target.session.selectedItemID, let tab = target.store.tabFor(id) else { log("no restored tab"); finish(); return }
            log("restored \(target.store.live[id]?.url ?? "?")")
            after(10) {
                tab.evaluate(withUserGesture: report)
                after(1) {
                    log("before-play \(target.store.live[id]?.title ?? "?")")
                    tab.evaluate(withUserGesture: "var b = document.querySelector('.ytp-large-play-button') "
                        + "|| document.querySelector('.ytp-play-button'); b && b.click();")
                    after(5) {
                        tab.evaluate(withUserGesture: report)
                        after(1) { log("after-play \(target.store.live[id]?.title ?? "?")"); log("done"); finish() }
                    }
                }
            }
        }
    }

    /// Video resume on real YouTube (network). yt-set: search results, click the first video (YouTube's in-page
    /// navigation, which loads the video before changing the address), play from 3:20 for a few seconds, pause, quit.
    /// yt-check, on the same data: opens the address the first half ended on and reports where the video starts.
    @MainActor private static func youTubeResume(_ delegate: AppDelegate, set: Bool) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let report = "var v = document.querySelector('video');"
            + "var keys = Object.keys(localStorage).filter(function (k) { return k.indexOf('__brickResume') === 0; });"
            + "document.title = 'yt script=' + !!window.__brickResume + ' url=' + location.pathname + location.search"
            + " + ' t=' + (v ? Math.round(v.currentTime) : -1) + ' d=' + (v ? Math.round(v.duration) : -1)"
            + " + ' muted=' + (v ? v.muted : '-') + ' paused=' + (v ? v.paused : '-') + ' keys=' + keys.join(',')"
            + " + ' saved=' + (keys[0] ? localStorage.getItem(keys[0]) : '')"
        func read(_ id: UUID, _ tab: BKTab, _ label: String, then: @escaping @MainActor () -> Void) {
            tab.evaluate(withUserGesture: report)
            after(1) { log("\(label) \(target.store.live[id]?.title ?? "?")"); then() }
        }
        let marker = BrickConfig.supportDirectory.appendingPathComponent("yt-url.txt")
        if set {
            openAndWait(target, "https://www.youtube.com/results?search_query=big+buck+bunny+10+minutes") { id, tab in
                after(5) {
                    tab.evaluate(withUserGesture: "var a = document.querySelector('a#video-title[href^=\"/watch\"]') "
                        + "|| document.querySelector('a[href^=\"/watch\"]'); a && a.click();")
                    after(8) {
                        tab.evaluate(withUserGesture: "var v = document.querySelector('video'); if (v) { v.muted = false; "
                            + "v.currentTime = 200; v.play(); }")
                        after(8) {
                            tab.evaluate(withUserGesture: "var v = document.querySelector('video'); v && v.pause();")
                            after(1.5) {
                                read(id, tab, "yt after-pause") {
                                    try? (target.store.live[id]?.url ?? "").write(to: marker, atomically: true, encoding: .utf8)
                                    target.store.saveNow()
                                    log("done"); finish()
                                }
                            }
                        }
                    }
                }
            }
        } else {
            let url = (try? String(contentsOf: marker, encoding: .utf8)) ?? ""
            log("yt reopening \(url)")
            openAndWait(target, url) { id, tab in
                after(8) { read(id, tab, "yt reopened") { log("done"); finish() } }
            }
        }
    }

    /// Video resume (VideoResume, injected on every site). resume-set: a 20-minute "video" on example.com is paused at
    /// 10:00 and the page reports whether the position was stored. resume-check, on the same data after a relaunch:
    /// a new video of the same length on the same page reports where the script moved it (expected 597, 3 s back).
    /// The video is a real <video> element whose duration and time are stubbed, so no media is needed.
    @MainActor private static func resumeProbe(_ delegate: AppDelegate, set: Bool) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        openAndWait(target, "https://example.com/") { id, tab in
            let video = "var v = document.createElement('video'), t = 0;"
                + "Object.defineProperty(v, 'duration', { get: function () { return 1200; } });"
                + "Object.defineProperty(v, 'currentTime', { get: function () { return t; }, set: function (x) { t = x; } });"
                + "document.body.appendChild(v); v.dispatchEvent(new Event('loadedmetadata'));"
            let probe = set
                ? "t = 600; v.dispatchEvent(new Event('pause'));"
                    + "document.title = 'stored ' + (localStorage.getItem('__brickResume:https://example.com/') ? 1 : 0)"
                : "document.title = 'resumed ' + t"
            tab.evaluate(withUserGesture: video + probe)
            after(0.8) {
                log("resume \(target.store.live[id]?.title ?? "?")")
                log("done")
                finish()
            }
        }
    }

    /// First half of the cross-style cookie check: sets a persistent cookie in the default and a named profile.
    @MainActor private static func cookiesSet(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let spaces = profileSpaces(target.store)
        log("spaces default=\(spaces.default) named=\(spaces.named)")
        cookieProbe(target, space: spaces.default, set: true) { defaultOK in
            cookieProbe(target, space: spaces.named, set: true) { namedOK in
                log("set default=\(defaultOK ? 1 : 0) named=\(namedOK ? 1 : 0)")
                target.store.saveNow()
                // Chromium writes cookie databases on a timer (30 s); a quit sooner than that may not have flushed them.
                BKProfile.flushAllStores {
                    log("done")
                    finish()
                }
            }
        }
    }

    /// Second half, run in the other engine style on the same data: both cookies survived, a private window writes
    /// nothing under its own profile, and Clear Browsing Data empties the default profile.
    @MainActor private static func cookiesCheck(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let spaces = profileSpaces(target.store)
        let chromium = BrickConfig.supportDirectory.appendingPathComponent("Chromium", isDirectory: true)
        func listing() -> Set<String> {
            var paths = Set<String>()
            if let walker = FileManager.default.enumerator(atPath: chromium.path) { for case let path as String in walker { paths.insert(path) } }
            return paths
        }
        cookieProbe(target, space: spaces.default, set: false) { defaultOK in
            cookieProbe(target, space: spaces.named, set: false) { namedOK in
                log("default cookie=\(defaultOK ? 1 : 0) named cookie=\(namedOK ? 1 : 0)")
                let before = listing()
                delegate.newPrivateWindow(nil)
                after(1.0) {
                    guard let controller = NSApp.windows.compactMap({ $0.windowController as? MainWindowController }).first(where: { $0.store.isPrivate }),
                          let window = controller.window else { log("no private window"); finish(); return }
                    let privateTarget: Target = (window, controller.session, controller.store)
                    openAndWait(privateTarget, "https://example.com/") { id, tab in
                        tab.evaluate(withUserGesture: "document.cookie = 'brick=1; max-age=86400; path=/'")
                        after(1.5) {
                            let created = listing().subtracting(before).filter { $0.contains("ephemeral") }
                            log("private wrote to disk=\(created.isEmpty ? 0 : 1)")
                            window.close()
                            BrowserStore.clearBrowsingData(profileIDs: target.store.state.profiles.map(\.id)) {
                                cookieProbe(target, space: spaces.default, set: false) { after in
                                    log("after clear default cookie=\(after ? 1 : 0)")
                                    log("done")
                                    finish()
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    /// Opens a URL in a new tab and calls `then` with its item id and tab once loaded (or after 15 s).
    @MainActor private static func openAndWait(_ target: (window: NSWindow, session: WindowSession, store: BrowserStore), _ url: String,
                                               then: @escaping @MainActor (UUID, BKTab) -> Void) {
        target.session.openTab(url)
        var waited = 0.0
        var found: (UUID, BKTab)?
        poll(every: 0.1, until: {
            waited += 0.1
            guard let id = target.session.selectedItemID, let t = target.store.tabFor(id) else { return false }
            found = (id, t)
            let live = target.store.live[id]
            return waited >= 15 || (t.isLoaded && live?.isLoading == false && live?.url != nil)
        }) {
            guard let found else { log("no tab"); finish(); return }
            after(1.0) { then(found.0, found.1) }
        }
    }

    /// Visible top-level windows of Chrome's own (its browser windows stay hidden; Brick shows every page itself).
    @MainActor private static func strayChromeWindows() -> Int {
        NSApp.windows.filter {
            $0.isVisible && $0.parent == nil && String(describing: type(of: $0)).contains("NativeWidget")
                && !$0.title.contains("DevTools")
        }.count
    }

    /// Two panes side by side: each page window on its placeholder, a click focuses a pane, removing the split leaves
    /// no stray page window.
    @MainActor private static func split(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        openAndWait(target, "https://example.com/") { first, _ in
            openAndWait(target, "https://example.org/") { second, _ in
                guard let row = target.store.makeSplit([first, second]) else { log("no split"); finish(); return }
                target.session.select(row)
                after(1.5) {
                    let panes = controller.smokePanes
                    log("split panes=\(panes.count) aligned=\(panes.allSatisfy { isAligned($0) } ? 1 : 0)")
                    controller.smokeClick(pane: 1)
                    after(1.0) {
                        log("focused pane=\(controller.smokeFocusedPaneIndex ?? -1)")
                        target.session.separateSplit(row)
                        after(1.5) {
                            let remaining = controller.smokePanes
                            log("split panes=\(remaining.count) aligned=\(remaining.allSatisfy { isAligned($0) } ? 1 : 0) stray page windows=\(strayChromeWindows())")
                            // The sidebar's two-tab split: select one tab, pick the other, Open in Split View;
                            // then Separate Split.
                            target.session.select(first)
                            target.session.toggleSplitPick(second)
                            let picked = target.session.splitPick == second
                            target.session.splitSelected()
                            after(1.5) {
                                log("picked=\(picked ? 1 : 0) split panes=\(controller.smokePanes.count)")
                                target.session.separateSelectedSplit()
                                after(1.5) {
                                    log("separated panes=\(controller.smokePanes.count)")
                                    log("done")
                                    finish()
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    /// Two-finger swipe back: horizontal wheel events the page can't scroll reach Brick and go back a page.
    @MainActor private static func swipe(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        openAndWait(target, "https://example.com/") { id, tab in
            target.session.navigateSelected(to: "https://example.org/")
            after(3.0) {
                log("before url=\(target.store.live[id]?.url ?? "-") canGoBack=\(target.store.live[id]?.canGoBack == true ? 1 : 0)")
                // Brick's overlay window sits above the page; if Chromium counts it as covering the
                // page, requestAnimationFrame stalls and these never reach Brick (reports=0).
                // Fingers moving right: wheel deltaX negative, which the page reports as positive (back).
                tab.evaluate(withUserGesture: """
                    for (let i = 0; i < 12; i++) setTimeout(() => document.body.dispatchEvent(
                      new WheelEvent('wheel', {deltaX: -40, deltaY: 0, bubbles: true})), i * 20);
                    """)
                after(3.0) {
                    log("overscroll reports=\(controller.smokeOverscrollReports)")
                    let url = target.store.live[id]?.url ?? "-"
                    log("after url=\(url)")
                    if url == "https://example.com/" { log("done") } else { log("swipe did not go back") }
                    finish()
                }
            }
        }
    }

    /// Back swipe with real trackpad phases and a second of momentum after the fingers lift: the page must go back
    /// soon after the lift, not once the momentum has died out (it used to lag by the whole coast).
    @MainActor private static func swipeTiming(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        openAndWait(target, "https://example.com/") { id, tab in
            target.session.navigateSelected(to: "https://example.org/")
            after(3.0) {
                controller.smokeFocusPage()
                let x = target.window.contentView!.bounds.width * 0.6
                // Brick sees the trackpad's phases (fingers lift at 0.1 s, momentum until 1.3 s); Chromium ignores
                // posted scroll events, so the page's side (wheel events for the whole coast) is dispatched in it.
                tab.evaluate(withUserGesture: """
                    for (let i = 0; i < 65; i++) setTimeout(() => document.body.dispatchEvent(
                      new WheelEvent('wheel', {deltaX: -40, deltaY: 0, bubbles: true})), i * 20);
                    """)
                controller.smokeTrackpadSwipe(x: x, dx: 60, momentum: 60)
                let lift = CACurrentMediaTime() + 0.1
                @MainActor func poll(_ n: Int) {
                    let url = target.store.live[id]?.url ?? "-"
                    if url == "https://example.com/" {
                        let ms = Int((CACurrentMediaTime() - lift) * 1000)
                        log("went back \(ms) ms after the fingers lifted (reports=\(controller.smokeOverscrollReports))")
                        log(ms < 500 ? "done" : "swipe lagged")
                        finish()
                    } else if n > 150 {
                        log("scroll events seen: \(controller.smokeScrollEvents.prefix(8).joined(separator: " ")) … \(controller.smokeScrollEvents.count)")
                        log("swipe did not go back (reports=\(controller.smokeOverscrollReports))"); finish()
                    } else {
                        after(0.02) { poll(n + 1) }
                    }
                }
                poll(0)
            }
        }
    }

    /// Memory: opens a fixed set of real sites one by one and logs "[smoke] memory step N" after each settles, so
    /// scripts/measure-memory.sh can read the processes' footprint at each step. Holds 20 s at the end.
    @MainActor private static func memory(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let sites = ["https://en.wikipedia.org/wiki/Brick", "https://github.com/", "https://www.youtube.com/",
                     "https://www.nytimes.com/", "https://www.reddit.com/", "https://news.ycombinator.com/"]
        log("memory step 0 tabs=0")
        func open(_ i: Int) {
            guard i < sites.count else {
                after(20) {
                    // Requests the ad blocker stopped on each site (the shield's count).
                    let counts = target.store.live.values.compactMap { live -> String? in
                        guard let host = live.url.flatMap({ URL(string: $0)?.host }) else { return nil }
                        return "\(host)=\(live.blocked)"
                    }.sorted()
                    log("memory blocked \(counts.joined(separator: " "))")
                    log("done"); finish()
                }
                return
            }
            target.session.openTab(sites[i])
            after(12) { log("memory step \(i + 1) tabs=\(i + 1)"); open(i + 1) }
        }
        after(8) { open(0) }
    }

    /// Soak: BRICK_SOAK_ROUNDS rounds (default 10) of the paths that have crashed before or could leak: open four
    /// pages, split two and separate them, Peek and close it, switch spaces, sleep a tab and show it again (reload),
    /// open and close a private window, close the round's tabs. Logs "[smoke] soak round N ..." after each round;
    /// scripts/soak.sh samples memory and processes there and fails on growth. Run it with scripts/soak.sh.
    @MainActor private static func soak(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        let store = target.store, session = target.session
        let rounds = Int(ProcessInfo.processInfo.environment["BRICK_SOAK_ROUNDS"] ?? "") ?? 10
        let sites = ["https://example.com/", "https://example.org/", "https://en.wikipedia.org/wiki/Brick", "https://example.net/"]
        func open(_ urls: [String], _ ids: [UUID], _ then: @escaping @MainActor ([UUID]) -> Void) {
            guard let url = urls.first else { then(ids); return }
            openAndWait(target, url) { id, _ in open(Array(urls.dropFirst()), ids + [id], then) }
        }
        func round(_ n: Int) {
            guard n <= rounds else { log("done"); finish(); return }
            open(sites, []) { ids in
                let (a, b, c, d) = (ids[0], ids[1], ids[2], ids[3])
                let split = store.makeSplit([a, b])
                if let split { session.select(split) }
                after(1.5) {
                    if let split { store.dissolveSplit(split) }
                    controller.smokeShowPeek("https://example.org/peek", from: c)
                    after(2.5) {
                        controller.smokeClosePeek()
                        session.selectSpace(at: 1)
                        after(1.0) {
                            session.selectSpace(at: 0)
                            store.sleep(c)
                            after(0.5) {
                                session.select(c)  // reloads
                                after(2.0) {
                                    guard let priv = delegate.smokeNewPrivateWindow() else { log("no private window"); finish(); return }
                                    priv.session.openTab("https://example.com/private")
                                    after(3.0) {
                                        priv.window.performClose(nil)
                                        after(1.5) {
                                            for id in [a, b, c, d] { store.close(id) }
                                            after(2.0) {
                                                let windows = NSApp.windows.filter(\.isVisible).count
                                                log("soak round \(n) open tabs=\(store.live.count) windows=\(windows)")
                                                after(10.0) { round(n + 1) }  // idle while soak.sh samples
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        after(3.0) { round(1) }
    }

    /// Brick stores no passwords, cards or addresses: in the default profile, a named profile and a private window,
    /// Chrome's password saving, auto sign-in and address / card autofill must all be off, as live preference values.
    /// It then switches them on in each profile while Brick runs (as Chrome's settings page would) and checks Brick
    /// turned them off again. scripts/smoke.sh also runs it twice on one data folder and switches them on in every
    /// profile's Preferences file in between, so the second launch checks they don't stay on across a relaunch.
    @MainActor private static func credentials(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let names = ["credentials_enable_service", "credentials_enable_autosignin",
                     "autofill.profile_enabled", "autofill.credit_card_enabled"]
        var allOff = true
        func check(_ kind: String, _ profile: BKProfile) {
            let values = names.map { name -> String in
                guard let value = profile.preferenceValue(forName: name) as? NSNumber else { allOff = false; return "\(name)=missing" }
                if value.boolValue { allOff = false }
                return "\(name)=\(value.boolValue ? "on" : "off")"
            }
            log("credentials \(kind): " + values.joined(separator: " "))
        }
        let spaces = profileSpaces(target.store)
        target.session.selectSpace(at: spaces.default)
        after(0.8) { openAndWait(target, "https://example.com/") { _, defaultTab in
            check("default", defaultTab.profile)
            target.session.selectSpace(at: spaces.named)
            after(0.8) { openAndWait(target, "https://example.org/") { _, namedTab in
                check("named", namedTab.profile)
                guard let priv = delegate.smokeNewPrivateWindow() else { log("no private window"); finish(); return }
                priv.session.openTab("https://example.net/")
                after(4.0) {
                    var profiles = [("default", defaultTab.profile), ("named", namedTab.profile)]
                    if let id = priv.session.selectedItemID, let tab = priv.session.store.existingTab(for: id) {
                        profiles.append(("private", tab.profile))
                        check("private", tab.profile)
                    } else { allOff = false; log("credentials private: no tab") }
                    // Switched back on while Brick runs (Chrome's settings page, an extension): Brick turns them off.
                    for (_, profile) in profiles { for name in names { _ = profile.setPreferenceValue(true, forName: name) } }
                    after(1.0) {
                        for (kind, profile) in profiles { check(kind + " after switching on", profile) }
                        target.store.saveNow()
                        log(allOff ? "done" : "credential storage is on")
                        finish()
                    }
                }
            } }
        } }
    }

    /// The page's viewport is the visible card: window.innerWidth / innerHeight (CSS px at zoom 0) match the card's
    /// size, with the sidebar shown and collapsed, and nothing is laid out wider than the card. BRICK_VIEWPORT_URL
    /// picks the page (default example.com) and the overflow line names what sticks out past the right edge, if
    /// anything (a page's own layout can be wider than a narrow viewport: the Chrome Web Store's is, in Chrome too).
    @MainActor private static func viewport(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        let url = ProcessInfo.processInfo.environment["BRICK_VIEWPORT_URL"] ?? "https://example.com/"
        var ok = true
        func measure(_ label: String, _ tab: BKTab, then: @escaping @MainActor () -> Void) {
            let card = tab.view.bounds.size
            tab.evaluate(withUserGesture: "document.title = ['vp', innerWidth, innerHeight, document.documentElement.clientWidth, "
                         + "document.documentElement.scrollWidth, devicePixelRatio, visualViewport ? visualViewport.width : 0, "
                         + "outerWidth, screen.width].join(' ')")
            // The outermost elements that reach past the viewport's right edge, for diagnosis.
            tab.evaluate(withUserGesture: """
                window.__bkWide = [...document.querySelectorAll('body *')].filter(e => {
                  const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1 &&
                    !(e.parentElement && e.parentElement.getBoundingClientRect().right > innerWidth + 1); })
                  .slice(0, 6).map(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
                    return e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).slice(0,2).join('.') : '')
                      + ' left=' + Math.round(r.left) + ' w=' + Math.round(r.width) + ' minW=' + cs.minWidth + ' pos=' + cs.position; });
                """)
            after(0.8) {
                let id = target.session.selectedItemID
                let title = id.flatMap { target.store.live[$0]?.title } ?? ""
                let parts = title.split(separator: " ").dropFirst().compactMap { Double($0) }
                tab.evaluate(withUserGesture: "document.title = 'wide ' + window.__bkWide.join(' | ')")
                after(0.5) {
                    log("viewport \(label) overflow: \(id.flatMap { target.store.live[$0]?.title } ?? "")")
                }
                log("viewport \(label): card=\(Int(card.width))x\(Int(card.height)) "
                    + "page=\(title.dropFirst(3))")
                if parts.count >= 2, abs(parts[0] - card.width) > 2 || abs(parts[1] - card.height) > 2 {
                    ok = false; log("viewport \(label): innerWidth x innerHeight differs from the card")
                }
                after(0.6) { then() }
            }
        }
        if !controller.smokeSidebarVisible { controller.smokeToggleSidebar() }
        openAndWait(target, url) { _, tab in
            after(2.0) {
                measure("docked", tab) {
                    controller.smokeToggleSidebar()
                    after(1.5) {
                        measure("collapsed", tab) {
                            log(ok ? "done" : "viewport mismatch")
                            finish()
                        }
                    }
                }
            }
        }
    }

    /// Which parts of the window move it (MainWindowController.dragArea), with the sidebar docked and collapsed: every
    /// top margin outside the page does, the page, the resize margins along the side and bottom edges and the corners, tab rows and the header's New
    /// Folder spot do not, and the blank part of the space header starts a drag once the pointer moves.
    @MainActor private static func dragAreas(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        var ok = true
        func expect(_ label: String, _ x: CGFloat, _ fromTop: CGFloat, _ want: String) {
            let got = controller.smokeDragArea(x: x, fromTop: fromTop)
            log("drag-areas \(label) (\(Int(x)),\(Int(fromTop))): \(got)\(got == want ? "" : " (expected \(want))")")
            if got != want { ok = false }
        }
        func check(_ mode: String) {
            let size = controller.smokeRootSize
            guard let card = controller.smokeCardFrame else { ok = false; log("drag-areas \(mode): no card"); return }
            // Points halfway into each margin (the card frame is measured from the top, like fromTop).
            expect("\(mode) top margin", card.midX, card.minY / 2, "drag")
            // The side and bottom margins are where macOS resizes (and shows its resize pointer): left to it.
            expect("\(mode) right margin", (card.maxX + size.width) / 2, card.midY, "none")
            expect("\(mode) bottom margin", card.midX, (card.maxY + size.height) / 2, "none")
            if mode == "collapsed" { expect("\(mode) left margin", card.minX / 2 + 1.5, card.midY, "none") }
            expect("\(mode) page", card.midX, card.midY, "none")
            expect("\(mode) right edge", size.width - 1, card.midY, "none")
            expect("\(mode) right edge 5pt in", size.width - 5, card.midY, "none")
            expect("\(mode) bottom edge", card.midX, size.height - 1, "none")
            expect("\(mode) bottom edge 5pt in", card.midX, size.height - 5, "none")
            expect("\(mode) left edge", 1, card.midY, "none")
            expect("\(mode) top edge", card.midX, 1, "none")
            expect("\(mode) top-right corner", size.width - 12, 6, "none")
            expect("\(mode) bottom-right corner", size.width - 12, size.height - 12, "none")
            expect("\(mode) top bar beside the corner", size.width - 40, 6, "drag")
        }
        if !controller.smokeSidebarVisible { controller.smokeToggleSidebar() }
        openAndWait(target, "https://example.com/") { _, _ in
            after(1.5) {
                check("docked")
                let size = controller.smokeRootSize
                expect("docked toolbar gap", 125, 10, "drag")
                expect("docked sidebar toggle", 88, 10, "none")
                expect("docked reload button", 230, 10, "none")
                expect("docked traffic lights", 20, 10, "none")
                expect("docked tab row", 120, size.height * 0.6, "none")
                if let header = controller.smokeHeaderFrame() {
                    expect("docked header blank", header.minX + 30, header.midY, "header")
                    expect("docked header button", header.maxX + 10, header.midY, "none")
                } else {
                    ok = false; log("drag-areas: no space header in the main window")
                }
                controller.smokeToggleSidebar()
                after(1.5) {
                    check("collapsed")
                    expect("collapsed top-left", 20, 4, "drag")
                    log(ok ? "done" : "drag-areas mismatch")
                    finish()
                }
            }
        }
    }

    /// Self-test for scripts/smoke.sh's crash detection: crashes a page's renderer (Chromium's chrome://crash), then
    /// prints "done". smoke.sh must still FAIL this scenario; it is not part of "all".
    @MainActor private static func crashCheck(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        target.session.openTab("https://example.com/")
        after(5) {
            guard let id = target.session.selectedItemID, let tab = target.store.tabFor(id) else { log("no tab"); finish(); return }
            tab.loadURL("chrome://crash")
            after(5) { log("done"); finish() }
        }
    }

    /// Memory saver: of three loaded tabs, only the one that is off screen and untyped-in unloads; it reloads its page
    /// when selected; and a typed-in tab becomes unloadable once its page navigates. The idle clock is simulated by
    /// passing `now` to unloadIdleTabs.
    @MainActor private static func memorySaver(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let store = target.store, session = target.session
        func openAndWait(_ url: String, _ then: @escaping @MainActor (UUID, BKTab) -> Void) {
            session.openTab(url)
            var waited = 0.0
            poll(every: 0.1, until: {
                waited += 0.1
                guard let id = session.selectedItemID, let t = store.tabFor(id) else { return false }
                return waited >= 15 || (t.isLoaded && store.live[id]?.isLoading == false && store.live[id]?.url != nil)
            }) {
                guard let id = session.selectedItemID, let t = store.tabFor(id) else { log("no tab"); finish(); return }
                after(1.0) { then(id, t) }
            }
        }
        var clock = Date()
        func sweep() -> [UUID] {
            clock = clock.addingTimeInterval(61)
            return store.unloadIdleTabs(now: clock, after: 1)
        }
        openAndWait("https://example.com/") { typed, typedTab in
            // Typing into a field: the page reports typed input.
            typedTab.evaluate(withUserGesture: "document.body.innerHTML = '<input id=i>'; document.getElementById('i').focus()")
            typedTab.focusPage()
            after(0.5) {
                // Through Chromium's input pipeline (trusted events): key presses need Brick to be the active app,
                // and a test copy launched in the background isn't.
                typedTab.insertText(asUser: "ab")
                after(0.7) {
                    typedTab.evaluate(withUserGesture: "document.title = 'typed:' + document.getElementById('i').value")
                }
                after(1.5) {
                    log("saver typed=\(store.live[typed]?.title ?? "nil")")
                    openAndWait("https://example.org/") { idle, _ in
                        openAndWait("https://example.net/") { shown, _ in
                            _ = sweep()  // starts the clocks
                            let first = sweep()  // also the starter tab a fresh profile opens with
                            var ok = store.live[typed]?.title == "typed:ab" && first.contains(idle)
                                && !first.contains(typed) && !first.contains(shown) && !store.isLoaded(idle)
                            log("saver unloaded idle=\(first.contains(idle) ? 1 : 0) typed=\(first.contains(typed) ? 1 : 0) "
                                + "shown=\(first.contains(shown) ? 1 : 0) asleep=\(store.isLoaded(idle) ? 0 : 1)")
                            session.select(idle)
                            var waited = 0.0
                            poll(every: 0.1, until: {
                                waited += 0.1
                                return waited >= 15 || (store.isLoaded(idle) && store.live[idle]?.isLoading == false
                                                        && store.live[idle]?.url != nil)
                            }) {
                                log("saver reloaded=\(store.isLoaded(idle) ? 1 : 0) url=\(store.live[idle]?.url ?? "-")")
                                ok = ok && store.isLoaded(idle) && store.live[idle]?.url == "https://example.org/"
                                // Navigating the typed-in page drops its typed input: it can unload now.
                                typedTab.loadURL("https://example.com/")
                                after(3.0) {
                                    session.select(shown)
                                    after(1.0) {
                                        _ = sweep()
                                        let second = sweep()
                                        log("saver after navigation typed=\(second.contains(typed) ? 1 : 0) shown=\(second.contains(shown) ? 1 : 0) "
                                            + "earlier=\(ok ? 1 : 0)")
                                        log(ok && second.contains(typed) && !second.contains(shown) ? "done" : "memory saver failed")
                                        finish()
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    /// Two-finger horizontal swipe on the sidebar switches Spaces, docked (with the page focused) and revealed.
    @MainActor private static func spaceSwipe(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        // Each space has a loaded tab, as a real profile does: switching shows (and may focus) another page window.
        openAndWait(target, "https://example.com/") { _, _ in
            if target.store.state.spaces.count < 2 { target.store.addSpace() }
            func index() -> Int { target.store.state.spaces.firstIndex { $0.id == target.session.selectedSpaceID } ?? -1 }
            target.session.selectSpace(at: 1)
            after(1.0) {
            openAndWait(target, "https://example.org/") { _, _ in
            target.session.selectSpace(at: 0)
            if !controller.smokeSidebarVisible { controller.smokeToggleSidebar() }
            after(1.5) {
            controller.smokeFocusPage()
            after(1.0) {
                let start = index()
                controller.smokeTrackpadSwipe(x: 120, dx: start == 0 ? -20 : 20)
                after(1.0) {
                    let docked = index()
                    log("docked from=\(start) to=\(docked)")
                    controller.smokeToggleSidebar()  // collapse
                    controller.smokeFocusPage()
                    after(1.0) {
                        controller.smokeEdgeHover(x: 3)
                        after(0.8) {
                            controller.smokeEdgeHover(x: 120)  // pointer over the revealed panel keeps it open
                            controller.smokeTrackpadSwipe(x: 120, dx: docked == 0 ? -20 : 20)
                            after(1.0) {
                                let revealed = index()
                                log("revealed from=\(docked) to=\(revealed)")
                                // Dock it from the hover panel (⌘S while it shows), then swipe over the docked sidebar.
                                controller.smokeToggleSidebar()
                                after(1.0) {
                                    controller.smokeEdgeHover(x: nil)
                                    log("pinned visible=\(controller.smokeSidebarVisible ? 1 : 0)")
                                    controller.smokeTrackpadSwipe(x: 120, dx: revealed == 0 ? -20 : 20)
                                    after(1.0) {
                                        let pinned = index()
                                        log("pinned from=\(revealed) to=\(pinned)")
                                        // The page is not the sidebar: a swipe there must not switch spaces.
                                        controller.smokeTrackpadSwipe(x: 600, dx: pinned == 0 ? -20 : 20)
                                        after(1.0) {
                                            let overPage = index()
                                            log("over page from=\(pinned) to=\(overPage)")
                                            let ok = docked != start && revealed != docked && pinned != revealed && overPage == pinned
                                            log(ok ? "done" : "space swipe failed")
                                            finish()
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    }
    }
    }

    /// Page full screen (a video's full-screen button): the page fills Brick's window in macOS full screen, no Chrome
    /// window appears, and Esc brings everything back.
    @MainActor private static func fullscreen(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        func pageState(_ tab: BKTab, then: @escaping @MainActor (String) -> Void) {
            tab.evaluate(withUserGesture: "document.title = 'fs ' + (document.fullscreenElement ? 1 : 0) + ' ' + innerWidth + 'x' + innerHeight")
            after(0.6) { then(target.session.selectedItemID.flatMap { target.store.live[$0]?.title } ?? "") }
        }
        openAndWait(target, "https://example.com/") { _, tab in
            log("before: " + controller.smokeFullscreenReport())
            controller.smokeFocusPage()  // Chromium refuses full screen to a page without focus
            tab.evaluate(withUserGesture: "document.body.requestFullscreen().then(() => document.title = 'request ok', e => document.title = 'request failed: ' + e.message)")
            after(1.0) { log("request: " + (target.session.selectedItemID.flatMap { target.store.live[$0]?.title } ?? "")) }
            after(3.0) {
                log("entered: " + controller.smokeFullscreenReport())
                pageState(tab) { state in
                    log("entered page: \(state)")
                    controller.smokePressEscape()
                    after(3.0) {
                        log("after esc: " + controller.smokeFullscreenReport())
                        pageState(tab) { state in
                            log("after esc page: \(state)")
                            log("done")
                            finish()
                        }
                    }
                }
            }
        }
    }

    /// Sidebar collapsed: window ownership at the edge and above the page, and the edge reveal.
    @MainActor private static func collapsed(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        openAndWait(target, "https://example.com/") { _, _ in
            let startedCollapsed = !controller.smokeSidebarVisible
            log("started collapsed=\(startedCollapsed ? 1 : 0)")
            if !startedCollapsed { controller.smokeToggleSidebar() }
            controller.smokeFocusPage()  // Chromium orders a focused page window to the front
            after(1.0) {
                controller.smokeCollapsedReport().forEach { log($0) }
                controller.smokeEdgeHover(x: 3)
                after(0.8) {
                    controller.smokeCollapsedReport().forEach { log("at edge: " + $0) }
                    // The panel's stand-in minimize light minimizes the Brick window (it used to only beep).
                    log("minimize light \(controller.smokeClickPanelLight(1))")
                    after(1.5) {
                        log("minimized=\(controller.smokeWindowMiniaturized ? 1 : 0)")
                        controller.smokeDeminiaturize()
                        after(1.5) {
                            // An empty click-through child window, as the engine leaves over a page once it has shown
                            // a Chrome dialog: it must not keep the panel open (it used to, until the tab closed).
                            let holder = NSWindow(contentRect: target.window.frame.insetBy(dx: 40, dy: 40), styleMask: .borderless,
                                                  backing: .buffered, defer: false)
                            holder.isOpaque = false
                            holder.backgroundColor = .clear
                            holder.ignoresMouseEvents = true
                            holder.isReleasedWhenClosed = false
                            target.window.addChildWindow(holder, ordered: .above)
                            controller.smokeEdgeHover(x: 700)
                            after(1.0) {
                                controller.smokeCollapsedReport().prefix(1).forEach { log("away: " + $0) }
                                target.window.removeChildWindow(holder)
                                holder.orderOut(nil)
                                // The stand-in close light closes the window.
                                controller.smokeEdgeHover(x: 3)
                                after(0.8) {
                                    log("close light \(controller.smokeClickPanelLight(0))")
                                    after(1.0) {
                                        log("window closed=\(controller.smokeWindowVisible ? 0 : 1)")
                                        controller.smokeEdgeHover(x: nil)
                                        log("done")
                                        finish()
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    /// Peek keeps its browser when expanded to a tab.
    @MainActor private static func peek(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        openAndWait(target, "https://example.org/") { source, _ in
            controller.smokeShowPeek("https://example.com/", from: source)
            after(4.0) {
                guard let peekTab = controller.smokePeekTab else { log("no peek"); finish(); return }
                log("peek aligned=\(isAligned(peekTab) ? 1 : 0)")
                peekTab.evaluate(withUserGesture: "document.title = 'h' + history.length")
                after(0.7) {
                    let before = controller.smokePeekTitle
                    controller.smokeExpandPeek()
                    after(1.5) {
                        guard let id = target.session.selectedItemID, let tab = target.store.existingTab(for: id) else {
                            log("expanded: no tab"); finish(); return
                        }
                        tab.evaluate(withUserGesture: "document.title = 'h' + history.length")
                        after(0.7) {
                            let after = target.store.live[id]?.title ?? ""
                            let reloaded = tab !== peekTab || before != after
                            log("expanded aligned=\(isAligned(tab) ? 1 : 0) reloaded=\(reloaded ? 1 : 0)")
                            log("done")
                            finish()
                        }
                    }
                }
            }
        }
    }

    /// Esc closes Peek even after the peek's page has focus.
    @MainActor private static func peekEsc(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        openAndWait(target, "https://example.org/") { source, _ in
            controller.smokeShowPeek("https://example.com/", from: source)
            after(4.0) {
                guard let peekTab = controller.smokePeekTab else { log("no peek"); finish(); return }
                peekTab.focusPage()
                after(0.5) {
                    // Esc as the Brick window would receive it once the page is focused; sent to that window directly
                    // so the check doesn't depend on Brick being the active app.
                    press("\u{1b}", keyCode: 53, to: target.window)
                    after(0.8) {
                        log("peek closed by esc=\(controller.smokePeekTab == nil ? 1 : 0)")
                        log("done")
                        finish()
                    }
                }
            }
        }
    }

    /// The Little Window's page moves into a Brick window without reloading.
    @MainActor private static func little(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController else {
            log("no main window"); finish(); return
        }
        let window = LittleWindowController(url: "https://example.com/", store: target.store)
        window.present()
        after(5.0) {
            let tab = window.smokeTab
            log("little aligned=\(isAligned(tab) ? 1 : 0)")
            window.smokePromote()
            after(2.0) {
                guard let id = target.session.selectedItemID, let moved = target.store.existingTab(for: id) else {
                    log("moved: no tab"); finish(); return
                }
                log("moved aligned=\(isAligned(moved) ? 1 : 0) reloaded=\(moved === tab ? 0 : 1) stray page windows=\(strayChromeWindows())")
                window.window?.close()
                log("done")
                finish()
            }
        }
    }

    /// Right-clicking a link on a page opens Chrome's context menu: a right mouse down and up on example.com's link,
    /// then logs the menu's items (the menu is closed again) or that none opened.
    @MainActor private static func contextMenu(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        openAndWait(target, "https://example.com/") { id, tab in
            tab.evaluate(withUserGesture: "var r = document.querySelector('a').getBoundingClientRect();"
                + "document.title = 'rect ' + (r.left + r.width / 2) + ' ' + (r.top + r.height / 2);")
            after(1) {
                let parts = (target.store.live[id]?.title ?? "").split(separator: " ")
                guard parts.count == 3, parts[0] == "rect", let x = Double(parts[1]), let y = Double(parts[2]) else {
                    log("no link rect: \(target.store.live[id]?.title ?? "nil")"); finish(); return
                }
                let view = tab.view
                guard let window = view.window else { log("tab view has no window"); finish(); return }
                // CSS pixels from the page's top left; the view isn't flipped.
                let inView = NSPoint(x: x, y: view.bounds.height - y)
                let point = view.convert(inView, to: nil)
                let hit = window.contentView?.hitTest(window.contentView!.convert(point, from: nil))
                log("link at \(Int(x)),\(Int(y)) hit=\(hit.map { String(describing: type(of: $0)) } ?? "nil")")
                tab.evaluate(withUserGesture: "window.__cm = 0; addEventListener('contextmenu', function () {"
                    + " document.title = 'contextmenu events ' + (++window.__cm); }, true);")
                var shown = false
                let token = NotificationCenter.default.addObserver(forName: NSMenu.didBeginTrackingNotification, object: nil,
                                                                   queue: nil) { note in
                    guard let menu = note.object as? NSMenu else { return }
                    shown = true
                    log("menu items=\(menu.items.filter { !$0.isSeparatorItem }.prefix(6).map(\.title))")
                    // BRICK_CONTEXT_ITEM picks an item to run (its title), else the menu is just closed.
                    let pick = ProcessInfo.processInfo.environment["BRICK_CONTEXT_ITEM"] ?? ""
                    DispatchQueue.main.async {
                        if let i = menu.items.firstIndex(where: { $0.title == pick }) {
                            log("choosing \(pick)")
                            menu.cancelTracking()
                            menu.performActionForItem(at: i)
                        } else {
                            menu.cancelTracking()
                        }
                    }
                }
                for type in [NSEvent.EventType.rightMouseDown, .rightMouseUp] {
                    guard let event = NSEvent.mouseEvent(with: type, location: point, modifierFlags: [],
                                                         timestamp: ProcessInfo.processInfo.systemUptime,
                                                         windowNumber: window.windowNumber, context: nil, eventNumber: 0,
                                                         clickCount: 1, pressure: 1) else { continue }
                    NSApp.sendEvent(event)
                }
                after(3) {
                    NotificationCenter.default.removeObserver(token)
                    log("page: \(target.store.live[id]?.title ?? "nil")")
                    log(shown ? "context menu shown" : "context menu NOT shown")
                    log("today=\(target.session.currentSpace.today.count) selected=\(target.session.selectedItemID.flatMap { target.store.live[$0]?.url } ?? "nil") stray chrome windows=\(strayChromeWindows()) windows=\(NSApp.windows.filter(\.isVisible).map { $0.title })")
                    log("done"); finish()
                }
            }
        }
    }

    /// Sends a key press (down and up) to the key window through the normal event path.
    @MainActor private static func press(_ chars: String, keyCode: UInt16, flags: NSEvent.ModifierFlags = [],
                                         to receiver: NSWindow? = nil) {
        guard let window = receiver ?? NSApp.keyWindow else { log("press \(chars): no key window"); return }
        for type in [NSEvent.EventType.keyDown, .keyUp] {
            guard let event = NSEvent.keyEvent(with: type, location: .zero, modifierFlags: flags, timestamp: ProcessInfo.processInfo.systemUptime,
                                               windowNumber: window.windowNumber, context: nil, characters: chars,
                                               charactersIgnoringModifiers: chars, isARepeat: false, keyCode: keyCode) else { continue }
            NSApp.sendEvent(event)
        }
    }

    // MARK: Helpers

    /// The page's view fills the tab's view.
    @MainActor private static func logAligned(_ tab: BKTab) {
        log("page aligned=\(isAligned(tab) ? 1 : 0)")
    }

    /// What the engine shows or does outside the page itself: a page dialog and a permission request as Brick's
    /// sheets on its window, page capture, a download (into the test copy's folder) and DevTools in a window of its
    /// own.
    /// UI tour: puts Brick's main views on screen one after another and logs "[smoke] shot <name>" when each is
    /// ready, then holds it 3 s, so a script outside (screencapture) can photograph every state of each engine.
    @MainActor private static func uiTour(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget, let controller = target.window.windowController as? MainWindowController
        else { log("no main window"); finish(); return }
        // BRICK_SMOKE_SHOT_HOLD: seconds each state stays on screen (default 3).
        let hold = Double(ProcessInfo.processInfo.environment["BRICK_SMOKE_SHOT_HOLD"] ?? "") ?? 3
        func shot(_ name: String, then: @escaping @MainActor () -> Void) {
            log("shot \(name)"); after(hold, then)
        }
        after(4) {
            shot("start") {
                openAndWait(target, "https://en.wikipedia.org/wiki/Brick") { _, _ in
                    after(2) {
                        shot("page") {
                            controller.openFind()
                            after(1) {
                                shot("find") {
                                    controller.closeFind()
                                    delegate.newTab(nil)
                                    after(1) {
                                        shot("command-bar") {
                                            target.window.makeKeyAndOrderFront(nil)  // the command bar hides
                                            openAndWait(target, "https://news.ycombinator.com/") { second, _ in
                                                let first = target.store.live.keys.first { $0 != second }
                                                if let first, let row = target.store.makeSplit([first, second]) {
                                                    target.session.select(row)
                                                }
                                                after(3) {
                                                    shot("split") {
                                                        delegate.openSettings(nil)
                                                        after(1.5) {
                                                            shot("settings") { log("done"); finish() }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    /// Auth dialog: a page that asks for a user name and password (HTTP authentication) shows Chrome's sign-in
    /// dialog where you can see it, over Brick's window. Logs "[smoke] auth dialog=<1 if a visible window shows it>"
    /// and each window Brick has, then cancels it with Escape. Fetches httpbin.org's test page; signs in to nothing.
    @MainActor private static func authDialog(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let before = Set(NSApp.windows.map(ObjectIdentifier.init))
        target.session.openTab("https://httpbin.org/basic-auth/brick/smoke")
        after(6) {
            let new = NSApp.windows.filter { !before.contains(ObjectIdentifier($0)) }
            for w in new {
                let parent = w.parent.map { String(describing: type(of: $0)) + ($0.isVisible ? " visible" : " hidden") } ?? "none"
                log("auth window \(type(of: w)) visible=\(w.isVisible ? 1 : 0) onscreen=\(w.occlusionState.contains(.visible) ? 1 : 0) parent=\(parent) size=\(Int(w.frame.width))x\(Int(w.frame.height))")
            }
            // Chrome's dialog is a small views window (NativeWidgetMacNSWindow) inside Brick's window, and every
            // window it hangs from is shown. Brick's own page-sized helper doesn't count.
            func chainVisible(_ w: NSWindow) -> Bool {
                var p: NSWindow? = w
                while let c = p { if !c.isVisible { return false }; p = c.parent }
                return true
            }
            let shown = new.contains {
                String(describing: type(of: $0)).contains("NativeWidgetMac") && $0.frame.width < 600
                    && chainVisible($0) && target.window.frame.contains($0.frame)
            }
            log("auth dialog=\(shown ? 1 : 0)")
            log("shot auth")
            after(Double(ProcessInfo.processInfo.environment["BRICK_SMOKE_SHOT_HOLD"] ?? "") ?? 3) { log("done"); finish() }
        }
    }

    /// Idle site: opens BRICK_SMOKE_URL (default Wikipedia), logs "[smoke] idle shown", after 20 s opens a blank
    /// page over it and logs "[smoke] idle hidden", then holds 20 s. For measuring a page's CPU from outside.
    @MainActor private static func idleSite(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let url = ProcessInfo.processInfo.environment["BRICK_SMOKE_URL"] ?? "https://en.wikipedia.org/wiki/Brick"
        if ProcessInfo.processInfo.environment["BRICK_SMOKE_NO_ADBLOCK"] != nil { target.store.adblock.setEnabled(false) }
        openAndWait(target, url) { _, _ in
            log("idle shown")
            after(20) {
                openAndWait(target, "https://example.org/") { _, _ in
                    log("idle hidden")
                    after(20) { log("done"); finish() }
                }
            }
        }
    }

    /// Background tabs: a tab you switched away from reports itself hidden and stops drawing (no animation frames).
    /// Logs "[smoke] background visibility=<state> frames=<n in 1 s>"; hidden and 0 pass.
    @MainActor private static func backgroundTabs(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let url = ProcessInfo.processInfo.environment["BRICK_SMOKE_URL"] ?? "https://example.com/"
        openAndWait(target, url) { first, firstTab in
            firstTab.evaluate(withUserGesture: """
                window.__frames = 0; (function f() { window.__frames++; requestAnimationFrame(f) })();
                """)
            openAndWait(target, "https://example.org/") { _, _ in
                after(3) {
                    firstTab.evaluate(withUserGesture: """
                        const start = window.__frames;
                        setTimeout(() => document.title = 'vis:' + document.visibilityState + ' frames:' + (window.__frames - start)
                          + ' playing:' + [...document.querySelectorAll('video')].filter(v => !v.paused).length
                          + ' pip:' + (document.pictureInPictureElement ? 1 : 0), 1000);
                        """)
                    after(2.5) {
                        let title = target.store.live[first]?.title ?? "-"
                        let parts = title.replacingOccurrences(of: "vis:", with: "").split(separator: " ")
                        log("background visibility=\(parts.first ?? "-") \(parts.dropFirst().joined(separator: " ").replacingOccurrences(of: ":", with: "="))")
                        log("done"); finish()
                    }
                }
            }
        }
    }

    @MainActor private static func engineFeatures(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let window = target.window
        func texts(_ view: NSView) -> [String] {
            ((view as? NSTextField).map { [$0.stringValue] } ?? []) + view.subviews.flatMap(texts)
        }
        func waitForSheet(_ then: @escaping @MainActor (NSWindow?) -> Void) {
            var waited = 0.0
            poll(every: 0.1, until: { waited += 0.1; return waited >= 5 || window.attachedSheet != nil }) {
                // Let the sheet finish appearing before answering it.
                after(0.8) { then(window.attachedSheet) }
            }
        }
        openAndWait(target, "https://example.com/") { id, tab in
            // A page's confirm(): Brick's sheet; OK answers true.
            tab.evaluate(withUserGesture: "setTimeout(() => { document.title = 'confirm:' + confirm('Brick smoke') }, 0)")
            waitForSheet { sheet in
                let words = sheet.map { texts($0.contentView!) } ?? []
                log("dialog sheet=\(sheet == nil ? 0 : 1) says=\(words.contains { $0.contains("example.com says") } ? 1 : 0)")
                if !words.contains(where: { $0.contains("example.com says") }) { log("dialog words=\(words)") }
                if let sheet { window.endSheet(sheet, returnCode: .alertFirstButtonReturn) }
                after(1.0) {
                    log("dialog answer=\(target.store.live[id]?.title ?? "-")")
                    // A permission request (installed fonts: no macOS prompt of its own). Block it.
                    tab.evaluate(withUserGesture: """
                        window.queryLocalFonts().then(f => f.length ? 'allowed' : 'blocked', e => e.name).then(r =>
                          navigator.permissions.query({name: 'local-fonts'}).then(p =>
                            document.title = 'fonts:' + r + ' state:' + p.state))
                        """)
                    waitForSheet { sheet in
                        let words = sheet.map { texts($0.contentView!) } ?? []
                        log("permission sheet=\(sheet == nil ? 0 : 1) asks=\(words.contains { $0.contains("fonts") } ? 1 : 0)")
                        if let sheet { window.endSheet(sheet, returnCode: .alertSecondButtonReturn) }
                        after(1.5) {
                            log("permission answer=\(target.store.live[id]?.title ?? "-")")
                            tab.captureRegion(.zero, fullPage: false) { image in
                                log("capture image=\(image == nil ? 0 : 1) width=\(Int(image?.size.width ?? 0))")
                                download(tab) { devTools(tab) }
                            }
                        }
                    }
                }
            }
        }
        func download(_ tab: BKTab, then: @escaping @MainActor () -> Void) {
            let folder = BrickConfig.supportDirectory.appendingPathComponent("Downloads").path
            try? FileManager.default.createDirectory(atPath: folder, withIntermediateDirectories: true)
            _ = BKProfile.default().setPreferenceValue(folder, forName: "download.default_directory")
            var done = false
            let observer = NotificationCenter.default.addObserver(forName: .BKDownloadDidUpdate, object: nil, queue: .main) { note in
                let info = note.userInfo ?? [:]
                guard !done, (info["isComplete"] as? Bool) == true else { return }
                done = true
                let path = info["fullPath"] as? String ?? ""
                log("download complete=1 in test folder=\(path.hasPrefix(folder) ? 1 : 0) bytes=\(info["receivedBytes"] ?? 0)")
            }
            tab.evaluate(withUserGesture: """
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob(['brick smoke download'], {type: 'text/plain'}));
                a.download = 'brick-smoke.txt'; document.body.appendChild(a); a.click();
                """)
            after(5) {
                NotificationCenter.default.removeObserver(observer)
                if !done { log("download complete=0") }
                then()
            }
        }
        func devTools(_ tab: BKTab) {
            let before = Set(NSApp.windows.map(ObjectIdentifier.init))
            tab.showDevTools()
            after(4) {
                let opened = NSApp.windows.filter { !before.contains(ObjectIdentifier($0)) && $0.isVisible }
                log("devtools windows=\(opened.count) separate=\(opened.contains { $0 !== window && $0.title.contains("DevTools") } ? 1 : 0)")
                opened.forEach { $0.performClose(nil) }
                after(1) { log("done"); finish() }
            }
        }
    }

    /// Safe Browsing downloads its lists (Chromium waits 1-5 minutes before the first download), then Google's phishing and malware test pages get Chromium's warning page
    /// while an ordinary page doesn't. Needs a build with google_api_key set.
    @MainActor private static func safeBrowsing(_ delegate: AppDelegate) {
        guard let target = delegate.smokeTarget else { log("no main window"); finish(); return }
        let lists = BrickConfig.supportDirectory.appendingPathComponent("Chromium/Safe Browsing")
        func storeFiles() -> [String] {
            ((try? FileManager.default.contentsOfDirectory(atPath: lists.path)) ?? []).filter { $0.hasSuffix(".store") }
        }
        let limit = Double(ProcessInfo.processInfo.environment["BRICK_SB_WAIT"] ?? "") ?? 330
        if ProcessInfo.processInfo.environment["BRICK_SB_STATUS"] == "1" {
            // Chromium's own status page every 20 s, for diagnosing a list that never arrives.
            openAndWait(target, "chrome://safe-browsing/") { id, tab in
                var rounds = 0
                @MainActor func dump() {
                    tab.evaluate(withUserGesture: "document.title = (document.getElementById('database-info-list').textContent || 'empty').replace(/\\s+/g, ' ').slice(0, 300)")
                    after(2) {
                        log("status t=\(rounds * 20) \(target.store.live[id]?.title ?? "-")")
                        rounds += 1
                        if Double(rounds * 20) >= limit { log("done"); finish(); return }
                        after(18) { tab.loadURL("chrome://safe-browsing/"); after(3) { dump() } }
                    }
                }
                dump()
            }
            return
        }
        var waited = 0.0
        poll(every: 1, until: { waited += 1; return waited >= limit || storeFiles().count >= 2 }) {
            let bytes = storeFiles().reduce(0) { sum, name in
                sum + ((try? FileManager.default.attributesOfItem(atPath: lists.appendingPathComponent(name).path)[.size]
                        as? Int) ?? 0)
            }
            log("lists files=\(storeFiles().count) bytes=\(bytes) after=\(Int(waited))s")
            openAndWait(target, "https://example.com/") { id, _ in
                log("control title=\(target.store.live[id]?.title ?? "-")")
                check("phishing", "https://testsafebrowsing.appspot.com/s/phishing.html") {
                    check("malware", "https://testsafebrowsing.appspot.com/s/malware.html") { log("done"); finish() }
                }
            }
        }
        func check(_ name: String, _ url: String, then: @escaping @MainActor () -> Void) {
            openAndWait(target, url) { id, _ in
                after(2) {
                    log("\(name) title=\(target.store.live[id]?.title ?? "-")")
                    then()
                }
            }
        }
    }

    /// The page's view sits inside the tab's view, filling it, in a window.
    @MainActor private static func isAligned(_ tab: BKTab) -> Bool {
        tab.view.window != nil && tab.view.subviews.contains { !$0.isHidden && $0.frame.equalTo(tab.view.bounds) }
    }

    static func log(_ line: String) {
        FileHandle.standardError.write(Data("[smoke] \(line)\n".utf8))
    }

    /// Quits through the normal path so every browser closes first.
    @MainActor private static func finish() {
        NSApp.terminate(nil)
    }

    @MainActor private static func after(_ seconds: Double, _ block: @escaping @MainActor () -> Void) {
        DispatchQueue.main.asyncAfter(deadline: .now() + seconds) { MainActor.assumeIsolated { block() } }
    }

    /// Calls `condition` every `interval` seconds until it returns true, then runs `then`.
    @MainActor private static func poll(every interval: Double, until condition: @escaping @MainActor () -> Bool,
                                        then: @escaping @MainActor () -> Void) {
        if condition() { then(); return }
        after(interval) { poll(every: interval, until: condition, then: then) }
    }
}
#endif
