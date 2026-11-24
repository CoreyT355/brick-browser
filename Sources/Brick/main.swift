import AppKit
import BrickEngine

#if DEBUG
SidebarSnapshots.runIfRequested()  // --snapshot-sidebar=<dir>: render and exit
#endif

// 1. Load the Chromium Embedded Framework from Contents/Frameworks.
guard BKEngine.loadFramework() else {
    fatalError("Brick: could not load Chromium Embedded Framework. Run scripts/bundle.sh and launch build/Brick.app.")
}

// Chrome-style runtime spike (docs/chrome-style-feasibility.md): no Brick windows, a throwaway cache, and
// none of the user's data. Off unless BRICK_CHROME_SPIKE is set.
let spikeEnv = ProcessInfo.processInfo.environment
let chromeSpike = !(spikeEnv["BRICK_CHROME_SPIKE"] ?? "").isEmpty

// 2. CEF requires our NSApplication subclass to be the shared application.
let app = BKApplication.shared
let delegate: AppDelegate? = chromeSpike ? nil : AppDelegate()
app.delegate = delegate

// 3. Start Chromium, then hand the main thread to its message loop (which runs NSApp).
if !chromeSpike { AdblockService.configureDirectory() }  // before start: renderers need the path
let cachePath = chromeSpike
    ? (spikeEnv["BRICK_CHROME_CACHE"] ?? NSTemporaryDirectory() + "brick-chrome-spike")
    : BrickConfig.supportDirectory.appendingPathComponent("Chromium", isDirectory: true).path
if chromeSpike {
    // The spike compiles its own one-line filter list into a throwaway directory.
    let adblockDir = cachePath + "/adblock"
    try? FileManager.default.createDirectory(atPath: adblockDir, withIntermediateDirectories: true)
    BKAdblock.directory = adblockDir
}
// Chrome-style page windows (extensions) are opt-in per launch until the migration finishes (handoffs 46-52).
if !chromeSpike && spikeEnv["BRICK_CHROME_STYLE"] == "1" { BKEngine.usesChromeStyle = true }
if BKEngine.usesChromeStyle && !chromeSpike { runChromeStyleMigrationIfNeeded(root: URL(fileURLWithPath: cachePath)) }
guard BKEngine.start(withCachePath: cachePath) else {
    // CefInitialize also fails when Brick is already running (the running copy was told, and comes forward):
    // that is a normal second launch, not a crash.
    exit(0)
}
if chromeSpike { BKRunChromeSpike(spikeEnv["BRICK_CHROME_URL"] ?? "https://example.com/") }
BKEngine.runMessageLoop()

// 4. All browsers are closed (see AppDelegate.applicationShouldTerminate).
BKEngine.shutdown()
exit(0)
