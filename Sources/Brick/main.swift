import AppKit
import BrickEngine

#if DEBUG
SidebarSnapshots.runIfRequested()  // --snapshot-sidebar=<dir>: render and exit
#endif

// 1. Load the Chromium Embedded Framework from Contents/Frameworks.
guard BKEngine.loadFramework() else {
    fatalError("Brick: could not load Chromium Embedded Framework. Run scripts/bundle.sh and launch build/Brick.app.")
}

// 2. CEF requires our NSApplication subclass to be the shared application.
let app = BKApplication.shared
let delegate = AppDelegate()
app.delegate = delegate

// 3. Start Chromium, then hand the main thread to its message loop (which runs NSApp).
AdblockService.configureDirectory()  // before start: renderers need the path
let cachePath = BrickConfig.supportDirectory.appendingPathComponent("Chromium", isDirectory: true).path
guard BKEngine.start(withCachePath: cachePath) else {
    // CefInitialize also fails when Brick is already running (the running copy was told, and comes forward):
    // that is a normal second launch, not a crash.
    exit(0)
}
BKEngine.runMessageLoop()

// 4. All browsers are closed (see AppDelegate.applicationShouldTerminate).
BKEngine.shutdown()
exit(0)
