import AppKit
import BrickEngine

#if DEBUG
SidebarSnapshots.runIfRequested()  // --snapshot-sidebar=<dir>: render and exit
ImportSnapshots.runIfRequested()  // --snapshot-import=<dir>: render and exit
#endif

// 1. Set up Chromium's command line. Chromium Framework is weakly linked (see Package.swift): check it loaded.
guard NSClassFromString("BKEngine") != nil, BKEngine.loadFramework() else {
    fatalError("Brick: could not set up Chromium. Build Brick with scripts/bundle.sh.")
}

// 2. Chrome's application class must be the shared application.
let app = BKApplication.shared
let delegate = AppDelegate()
app.delegate = delegate

// 3. Start Chromium, then hand the main thread to its message loop (which runs NSApp).
AdblockService.configureDirectory()  // before start: renderers need the path
let cacheRoot = BrickConfig.supportDirectory.appendingPathComponent("Chromium", isDirectory: true)
prepareChromiumDataDirectory(root: cacheRoot)  // an earlier engine's data is set aside: Brick starts fresh
guard BKEngine.start(withCachePath: cacheRoot.path) else {
    exit(0)
}
BKEngine.runMessageLoop()

// 4. All pages are closed (see AppDelegate.applicationShouldTerminate).
BKEngine.shutdown()
exit(0)
