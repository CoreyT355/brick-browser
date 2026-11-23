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
