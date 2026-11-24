#if DEBUG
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
            DispatchQueue.main.async { exit(0) }  // never touch real data, and don't wait for CEF
            return
        }
        MainActor.assumeIsolated {
            switch name {
            case "basic": basic(delegate)
            case "focus": focus(delegate)
            case "overlays": overlays(delegate)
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
            log("engine=\(BKEngine.usesChromeStyle ? "chrome" : "alloy")")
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
                                // Windows CEF created for itself: CEF windows that are not one of Brick's tab page windows.
                                let pageWindows = target.store.live.keys.compactMap { target.store.tabFor($0)?.pageWindow }
                                let chrome = NSApp.windows.filter {
                                    String(describing: type(of: $0)).contains("CefNSWindow") && !pageWindows.contains($0)
                                }.count
                                log("chrome windows=\(chrome)")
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

    /// Sends a key press (down and up) to the key window through the normal event path.
    @MainActor private static func press(_ chars: String, keyCode: UInt16, flags: NSEvent.ModifierFlags = []) {
        guard let window = NSApp.keyWindow else { log("press \(chars): no key window"); return }
        for type in [NSEvent.EventType.keyDown, .keyUp] {
            guard let event = NSEvent.keyEvent(with: type, location: .zero, modifierFlags: flags, timestamp: ProcessInfo.processInfo.systemUptime,
                                               windowNumber: window.windowNumber, context: nil, characters: chars,
                                               charactersIgnoringModifiers: chars, isARepeat: false, keyCode: keyCode) else { continue }
            NSApp.sendEvent(event)
        }
    }

    // MARK: Helpers

    /// Chrome style: the page window sits on the placeholder within 1 pt. Alloy has no page window: always 1.
    @MainActor private static func logAligned(_ tab: BKTab) {
        log("page aligned=\(isAligned(tab) ? 1 : 0)")
    }

    @MainActor private static func isAligned(_ tab: BKTab) -> Bool {
        guard BKEngine.usesChromeStyle else { return true }
        guard let page = tab.pageWindow, let host = tab.view.window else { return false }
        let expected = host.convertToScreen(tab.view.convert(tab.view.bounds, to: nil))
        let actual = page.frame
        return abs(actual.minX - expected.minX) <= 1 && abs(actual.minY - expected.minY) <= 1
            && abs(actual.width - expected.width) <= 1 && abs(actual.height - expected.height) <= 1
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
