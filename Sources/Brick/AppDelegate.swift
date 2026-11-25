import AppKit
import BrickEngine

final class AppDelegate: NSObject, NSApplicationDelegate {
    let store = BrowserStore()
    private var controllers: [MainWindowController] = []
    /// The key main window's controller (a command bar panel counts as its parent), else the window the
    /// store last saw become key, else any.
    private var main: MainWindowController? {
        if let key = NSApp.keyWindow,
           let c = controllers.first(where: { $0.window === key || $0.window === key.parent }) { return c }
        if let active = store.activeSession, let c = controllers.first(where: { $0.session === active }) { return c }
        return controllers.first
    }
    private var session: WindowSession? { main?.session }
    private var littleWindows: [LittleWindowController] = []
    private var archiveTimer: Timer?
    private var terminating = false
    private var pendingURLs: [URL] = []

    func applicationWillFinishLaunching(_ notification: Notification) {
        NSApp.mainMenu = buildMainMenu()
    }

    private var shortcutMonitor: Any?

    func applicationDidFinishLaunching(_ notification: Notification) {
        // Before any tab exists: a browser created earlier would hand its renderers an empty blocker.
        store.adblock.start()
        _ = DownloadStore.shared
        _ = BoostStore.shared  // pushes enabled boosts to the renderers
        makeMainWindow(primary: true)
        NSApp.activate(ignoringOtherApps: true)
        installShortcutMonitor()
        BKEngine.chromeWindowURLHandler = { [weak self] url, profilePath in
            self?.openFromChromeWindow(url, profilePath: profilePath)
        }

        store.archiveStaleTabs()
        archiveTimer = Timer.scheduledTimer(withTimeInterval: 600, repeats: true) { [weak self] _ in
            self?.store.archiveStaleTabs()
        }
        pendingURLs.forEach(openExternal)
        pendingURLs = []
        #if BRICK_SMOKE
        SmokeScenario.runIfRequested(delegate: self)
        #endif
    }

    #if BRICK_SMOKE
    /// What the smoke scenarios drive (SmokeScenario.swift).
    var smokeTarget: (window: NSWindow, session: WindowSession, store: BrowserStore)? {
        guard let c = main, let window = c.window else { return nil }
        return (window, c.session, c.store)
    }

    /// A new private window, as File › New Private Window makes it.
    func smokeNewPrivateWindow() -> (window: NSWindow, session: WindowSession)? {
        let c = makeMainWindow(primary: false, privateStore: BrowserStore.makePrivate())
        return c.window.map { ($0, c.session) }
    }
    #endif

    // Links clicked in other apps (once Brick is the default browser).
    func application(_ application: NSApplication, open urls: [URL]) {
        guard !controllers.isEmpty else { pendingURLs += urls; return }
        urls.forEach(openExternal)
    }

    private func openExternal(_ url: URL) {
        let settings = BrickSettings.shared
        let spaceIDs = Set(store.state.spaces.map(\.id))
        let routed = routeSpace(for: url.absoluteString, rules: settings.airTrafficRules, existingSpaces: spaceIDs)
            ?? settings.airTrafficFallback.flatMap { spaceIDs.contains($0) ? $0 : nil }
        if let spaceID = routed,
           let controller = [main].compactMap({ $0 }).first(where: { !$0.store.isPrivate }) ?? controllers.first(where: { !$0.store.isPrivate }),
           let index = store.state.spaces.firstIndex(where: { $0.id == spaceID }) {
            let session = controller.session
            session.selectSpace(at: index)
            let item = store.insertTab(url: url.absoluteString, in: spaceID)
            DispatchQueue.main.async { session.select(item.id) }  // after the space switch lands
            controller.window?.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps: true)
            return
        }
        let little = LittleWindowController(url: url.absoluteString, store: store)
        little.onClose = { [weak self] lw in self?.littleWindows.removeAll { $0 === lw } }
        littleWindows.append(little)
        little.present()
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        if !flag {
            if let c = main { c.window?.makeKeyAndOrderFront(nil) } else { makeMainWindow(primary: true) }
        }
        return true
    }

    /// Opens a main window with its own session. The first one (or one reopened after all were closed) restores
    /// the persisted selection; later ones start on the key window's space with nothing selected.
    @discardableResult
    private func makeMainWindow(primary: Bool, privateStore: BrowserStore? = nil) -> MainWindowController {
        let windowStore = privateStore ?? store
        let session = WindowSession(store: windowStore, copying: primary || privateStore != nil ? nil : self.session)
        let controller = MainWindowController(store: windowStore, session: session, primary: primary)
        controller.commandBar.actionsProvider = { [weak self] in self?.commandActions() ?? [] }
        controller.onClose = { [weak self] c in
            self?.controllers.removeAll { $0 === c }
            c.store.shutdownPrivate()
        }
        if !primary, let frame = main?.window?.frame {
            controller.window?.setFrame(frame.offsetBy(dx: 28, dy: -28), display: false)
        }
        controllers.append(controller)
        controller.showWindow(nil)
        controller.window?.makeKeyAndOrderFront(nil)
        controller.restoreSelection()
        windowStore.activeSession = session
        if privateStore == nil { store.activeSession = session }
        return controller
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { false }

    /// CEF must close every browser before the message loop exits; main.swift
    /// then calls CefShutdown and exits.
    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        if !terminating {
            terminating = true
            HistoryStore.shared.flush()
            archiveTimer?.invalidate()
            littleWindows.forEach { $0.window?.close() }
            store.closeAll { BKEngine.quitMessageLoop() }
        }
        return .terminateCancel
    }

    // MARK: Menu actions

    /// What the command bar can run. Each calls the same method the menu item does.
    func commandActions() -> [CommandAction] {
        func action(_ title: String, _ symbol: String, _ shortcut: String? = nil, _ run: @escaping () -> Void) -> CommandAction {
            CommandAction(id: title, title: title, symbol: symbol, shortcut: shortcut, run: run)
        }
        var list = [
            action("Copy URL", "link", "⌘⇧C") { [self] in copyURL(nil) },
            action("Copy URL as Markdown", "doc.on.doc", "⌘⌥⇧C") { [self] in copyURLAsMarkdown(nil) },
            action("Reopen Closed Tab", "arrow.uturn.backward", "⌘⇧T") { [self] in reopenClosedTab(nil) },
            action("Hard Reload", "arrow.clockwise", "⌘⇧R") { [self] in hardReload(nil) },
            action("Toggle Sidebar", "sidebar.left", "⌘S") { [self] in toggleSidebar(nil) },
            action("Pin / Unpin Tab", "pin", "⌘D") { [self] in togglePin(nil) },
            action("New Space", "plus.square.on.square", "⌃⌘N") { [self] in newSpace(nil) },
            action("New Private Window", "theatermasks", "⌘⇧N") { [self] in newPrivateWindow(nil) },
            action("New Folder", "folder.badge.plus") { [self] in newFolder(nil) },
            action("Clear Today", "trash") { [self] in session?.clearToday() },
            action("Clear Browsing Data", "eraser") { [self] in clearBrowsingData(nil) },
            action("Toggle Ad Blocker on This Site", "shield.lefthalf.filled") { [self] in
                guard let id = session?.selectedItemID,
                      let url = store.live[id]?.url ?? store.item(id)?.tabData?.url else { return }
                let host = url.displayHost
                store.adblock.setEnabled(!store.adblock.isEnabled(for: host), for: host)
                session?.selectedTab?.reload()
            },
            action("Boost This Site", "paintbrush.pointed") { [self] in
                guard let id = session?.selectedItemID,
                      let url = store.live[id]?.url ?? store.item(id)?.tabData?.url,
                      let host = URL(string: url)?.host else { return }
                let site = registrableDomain(of: host)
                BoostEditorController.show(boost: BoostStore.shared.boosts.first { $0.site == site }, site: site, store: store)
            },
            action("Capture", "camera.viewfinder", "⌘⇧2") { [self] in capture(nil) },
            action("Open Library", "books.vertical", "⌘⇧L") { [self] in openLibrary(nil) },
            action("Open Settings", "gearshape", "⌘,") { [self] in openSettings(nil) },
            action("Check for Updates", "arrow.down.circle") { [self] in checkForUpdates(nil) },
            action("Developer Tools", "hammer", "⌘⌥I") { [self] in devTools(nil) },
        ]
        if BKEngine.usesChromeStyle {
            list.append(action("Manage Extensions", "puzzlepiece.extension") { [self] in manageExtensions(nil) })
            list.append(action("Chrome Web Store", "bag") { [self] in openChromeWebStore(nil) })
        }
        for (i, space) in store.state.spaces.enumerated() {
            list.append(action("Switch to \(space.name)", "square.stack", i < 9 ? "⌃\(i + 1)" : nil) { [self] in
                session?.selectSpace(at: i)
            })
        }
        return list
    }

    @objc func addSplitView(_ sender: Any?) { main?.addSplitPane() }
    @objc func removePane(_ sender: Any?) { session?.removeFocusedPane() }
    @objc func separateSplit(_ sender: Any?) { session?.separateSelectedSplit() }
    @objc func focusNextPane(_ sender: Any?) { session?.moveFocus(+1) }
    @objc func focusPreviousPane(_ sender: Any?) { session?.moveFocus(-1) }
    @objc func newWindow(_ sender: Any?) { makeMainWindow(primary: false) }
    @objc func newPrivateWindow(_ sender: Any?) { makeMainWindow(primary: false, privateStore: BrowserStore.makePrivate()) }
    @objc func closeWindow(_ sender: Any?) { main?.window?.performClose(nil) }
    @objc func newTab(_ sender: Any?) { main?.openCommandBar(editingCurrentURL: false) }
    @objc func openLocation(_ sender: Any?) { main?.openCommandBar(editingCurrentURL: true) }
    @objc func closeTab(_ sender: Any?) {
        if let key = NSApp.keyWindow, key !== main?.window, !(key is CommandPanel) { key.performClose(nil); return }
        session?.closeSelected()
    }
    @objc func newSpace(_ sender: Any?) { session?.newSpace() }
    @objc func newFolder(_ sender: Any?) { session?.newFolder() }
    @objc func toggleSidebar(_ sender: Any?) { main?.toggleSidebar() }
    @objc func importData(_ sender: Any?) {
        ImportWindowController.show(store: store) { [weak self] in self?.session?.currentSpace.id }
    }
    @objc func capture(_ sender: Any?) { main?.startCapture() }
    @objc func find(_ sender: Any?) { main?.openFind() }
    @objc func findNext(_ sender: Any?) { main?.findStep(forward: true) }
    @objc func findPrevious(_ sender: Any?) { main?.findStep(forward: false) }
    @objc func reloadPage(_ sender: Any?) { session?.selectedTab?.reload() }
    @objc func goBack(_ sender: Any?) { session?.selectedTab?.goBack() }
    @objc func goForward(_ sender: Any?) { session?.selectedTab?.goForward() }
    @objc func zoomIn(_ sender: Any?) { adjustZoom(+0.5) }
    @objc func zoomOut(_ sender: Any?) { adjustZoom(-0.5) }
    @objc func actualSize(_ sender: Any?) { session?.selectedTab?.setZoomLevel(0) }
    @objc func devTools(_ sender: Any?) { session?.selectedTab?.showDevTools() }
    @objc func togglePin(_ sender: Any?) { session?.selectedItemID.map(store.togglePin) }
    @objc func nextTab(_ sender: Any?) { session?.selectAdjacentTab(+1) }
    @objc func reopenClosedTab(_ sender: Any?) { session?.reopenClosedTab() }
    @objc func hardReload(_ sender: Any?) { session?.selectedTab?.reloadIgnoringCache() }
    @objc func selectPinnedTab(_ sender: NSMenuItem) { session?.selectPinned(at: sender.tag) }
    @objc func nextSpace(_ sender: Any?) { session?.selectAdjacentSpace(+1) }
    @objc func previousSpace(_ sender: Any?) { session?.selectAdjacentSpace(-1) }
    @objc func copyURLAsMarkdown(_ sender: Any?) {
        guard let id = session?.selectedItemID,
              let url = store.live[id]?.url ?? store.item(id)?.tabData?.url else { return }
        let title = (store.live[id]?.title ?? store.item(id)?.title ?? url)
            .replacingOccurrences(of: "[", with: "\\[").replacingOccurrences(of: "]", with: "\\]")
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString("[\(title)](\(url))", forType: .string)
        main?.showToast("Link copied as Markdown")
    }
    @objc func previousTab(_ sender: Any?) { session?.selectAdjacentTab(-1) }
    /// Chromium's view sees key equivalents before the menu does and can swallow
    /// chords like ⌘⇧C. Offer ⌘-chords to the main menu first so Brick's own
    /// shortcuts work while a page has focus. Plain editing chords (⌘C/V/X/A/Z)
    /// are left to the page and text fields.
    private func installShortcutMonitor() {
        shortcutMonitor = NSEvent.addLocalMonitorForEvents(matching: .keyDown) { event in
            let flags = event.modifierFlags.intersection(.deviceIndependentFlagsMask)
            guard let key = event.charactersIgnoringModifiers?.lowercased(), !key.isEmpty else { return event }
            // ⌃Tab and ⌃1…⌃9 (Spaces) are Control chords the page would otherwise get first.
            if !flags.contains(.command) {
                let arrows = [NSLeftArrowFunctionKey, NSRightArrowFunctionKey].compactMap { UnicodeScalar($0).map(String.init) }
                let controlChord = flags.contains(.control) &&
                    (key == "\t" || key.first!.isNumber || ["=", "+", "-", "_"].contains(key) || arrows.contains(key))
                return controlChord && NSApp.mainMenu?.performKeyEquivalent(with: event) == true ? nil : event
            }
            let shift = flags.contains(.shift)
            let editing: Set<String> = ["c", "v", "x", "a", "z", "y"]
            if editing.contains(key) && !(shift && key == "c") && !flags.contains(.option) { return event }
            return NSApp.mainMenu?.performKeyEquivalent(with: event) == true ? nil : event
        }
    }

    @objc func copyURL(_ sender: Any?) {
        guard let id = session?.selectedItemID,
              let url = store.live[id]?.url ?? store.item(id)?.tabData?.url else { return }
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(url, forType: .string)
        main?.showToast("Link copied")
    }
    @objc func clearHistory(_ sender: Any?) {
        let alert = NSAlert()
        alert.messageText = "Clear browsing history?"
        alert.informativeText = "Every page in your history is removed. Pinned tabs, favorites and the archive stay."
        alert.addButton(withTitle: "Clear History")
        alert.addButton(withTitle: "Cancel")
        alert.alertStyle = .warning
        if alert.runModal() == .alertFirstButtonReturn { HistoryStore.shared.clear() }
    }
    @objc func clearBrowsingData(_ sender: Any?) {
        let alert = NSAlert()
        alert.messageText = "Clear browsing data?"
        alert.informativeText = "Removes history, cookies (you will be signed out of sites), cached files and certificate exceptions in every profile. Pinned tabs, favorites and the archive stay. Private windows are not affected."
        alert.addButton(withTitle: "Clear Data")
        alert.addButton(withTitle: "Cancel")
        alert.alertStyle = .warning
        guard alert.runModal() == .alertFirstButtonReturn else { return }
        BrowserStore.clearBrowsingData(profileIDs: store.state.profiles.map(\.id)) {}
    }
    @objc func openLibrary(_ sender: Any?) { showLibrary(.downloads) }
    func showLibrary(_ section: LibrarySection) {
        LibraryWindowController.show(store: store, section: section) { [weak self] in self?.session }
    }
    @objc func showAbout(_ sender: Any?) {
        let info = Bundle.main.infoDictionary
        let versionLine = aboutVersionLine(appVersion: info?["CFBundleShortVersionString"] as? String,
                                           build: info?["CFBundleVersion"] as? String,
                                           commit: info?["BrickCommit"] as? String,
                                           buildDate: info?["BrickBuildDate"] as? String,
                                           channel: info?["BrickReleaseChannel"] as? String,
                                           cefVersion: BKEngine.cefVersion())
        let text = """
        \(versionLine)

        Brick is free software released under the GNU General Public License v3 (GPLv3). It is provided “as is”, without warranty of any kind, and security updates are best-effort.

        Built on the Chromium Embedded Framework (CEF 158, BSD license) and Chromium. Ad blocking uses uBlock Origin's filtering engines (GPLv3).

        Brick is not affiliated with or endorsed by Google, the Chromium project or The Browser Company (Arc).

        Full license texts are in Brick.app/Contents/Resources/Licenses.
        """
        let credits = NSAttributedString(string: text, attributes: [
            .font: NSFont.systemFont(ofSize: 11), .foregroundColor: NSColor.secondaryLabelColor,
        ])
        // The panel's own "Version 0.1.0 beta (112)" line under the name.
        let version = displayVersion(info?["CFBundleShortVersionString"] as? String,
                                     channel: info?["BrickReleaseChannel"] as? String)
        NSApp.orderFrontStandardAboutPanel(options: [.credits: credits, .applicationVersion: version])
    }
    @objc func checkForUpdates(_ sender: Any?) {
        if let url = releasesURL(from: Bundle.main.infoDictionary ?? [:]) {
            session?.openTab(url.absoluteString)
            return
        }
        let alert = NSAlert()
        alert.messageText = "Updates aren't set up for this build"
        alert.informativeText = "Download the latest Brick from the place you got it, and compare its version with Brick > About Brick."
        alert.addButton(withTitle: "OK")
        alert.alertStyle = .informational
        alert.runModal()
    }
    @objc func openSettings(_ sender: Any?) { SettingsWindowController.show(store: store) }
    /// A page Chrome wanted in a window of its own (an extension's welcome page, chrome.tabs.create) becomes a
    /// sidebar tab in the front window: in the current space when it uses the opening profile, else in the first
    /// space that does.
    private func openFromChromeWindow(_ url: String, profilePath: String) {
        guard let c = controllers.first(where: { !$0.session.store.isPrivate && $0.session === session })
                ?? controllers.first(where: { !$0.session.store.isPrivate }) else { return }
        let s = c.session
        let folder = (profilePath as NSString).lastPathComponent
        let profileID = folder.hasPrefix("Profile-") ? UUID(uuidString: String(folder.dropFirst("Profile-".count))) : nil
        let space = s.currentSpace.profileID == profileID
            ? s.currentSpace : (s.store.state.spaces.first { $0.profileID == profileID } ?? s.currentSpace)
        if space.id != s.currentSpace.id, let index = s.store.state.spaces.firstIndex(where: { $0.id == space.id }) {
            s.selectSpace(at: index)
        }
        s.openTab(url, foreground: true, in: space.id)
        c.window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    @objc func manageExtensions(_ sender: Any?) { session?.openTab("chrome://extensions") }
    @objc func openChromeWebStore(_ sender: Any?) { session?.openTab("https://chromewebstore.google.com/") }

    /// The Extensions menu needs the Chrome-style engine.
    func validateMenuItem(_ item: NSMenuItem) -> Bool {
        if item.action == #selector(manageExtensions(_:)) || item.action == #selector(openChromeWebStore(_:)) {
            return BKEngine.usesChromeStyle
        }
        if item.action == #selector(separateSplit(_:)) {
            return session.flatMap { s in s.selectedRowID.flatMap { s.store.item($0)?.splitData } } != nil
        }
        return true
    }
    @objc func selectSpace(_ sender: NSMenuItem) { session?.selectSpace(at: sender.tag) }

    private func adjustZoom(_ delta: Double) {
        guard let tab = session?.selectedTab else { return }
        tab.setZoomLevel(tab.zoomLevel() + delta)
    }

    // MARK: Menu

    private func buildMainMenu() -> NSMenu {
        let menu = NSMenu()

        func submenu(_ title: String, _ items: [NSMenuItem]) {
            let item = NSMenuItem(title: title, action: nil, keyEquivalent: "")
            let sub = NSMenu(title: title)
            items.forEach(sub.addItem)
            item.submenu = sub
            menu.addItem(item)
        }
        func item(_ title: String, _ action: Selector?, _ key: String = "",
                  _ mods: NSEvent.ModifierFlags = .command, target: AnyObject? = nil) -> NSMenuItem {
            let i = NSMenuItem(title: title, action: action, keyEquivalent: key)
            i.keyEquivalentModifierMask = mods
            i.target = target
            return i
        }

        submenu("Brick", [
            item("About Brick", #selector(showAbout), target: self),
            item("Check for Updates…", #selector(checkForUpdates), "", target: self),
            .separator(),
            item("Settings…", #selector(openSettings), ",", target: self),
            .separator(),
            item("Hide Brick", #selector(NSApplication.hide(_:)), "h"),
            item("Hide Others", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option]),
            .separator(),
            item("Quit Brick", #selector(NSApplication.terminate(_:)), "q"),
        ])
        submenu("File", [
            item("New Window", #selector(newWindow), "n", target: self),
            item("New Tab", #selector(newTab), "t", target: self),
            item("Open Location…", #selector(openLocation), "l", target: self),
            item("New Private Window", #selector(newPrivateWindow), "n", [.command, .shift], target: self),
            item("Capture", #selector(capture), "2", [.command, .shift], target: self),
            item("Import…", #selector(importData), "", target: self),
            item("New Space", #selector(newSpace), "n", [.control, .command], target: self),
            item("New Folder", #selector(newFolder), "", target: self),
            .separator(),
            item("Close Tab", #selector(closeTab), "w", target: self),
            item("Close Window", #selector(closeWindow), "w", [.command, .shift], target: self),
            item("Reopen Closed Tab", #selector(reopenClosedTab), "t", [.command, .shift], target: self),
        ])
        submenu("Edit", [
            item("Undo", Selector(("undo:")), "z"),
            item("Redo", Selector(("redo:")), "z", [.command, .shift]),
            .separator(),
            item("Cut", #selector(NSText.cut(_:)), "x"),
            item("Copy", #selector(NSText.copy(_:)), "c"),
            item("Paste", #selector(NSText.paste(_:)), "v"),
            item("Select All", #selector(NSText.selectAll(_:)), "a"),
            .separator(),
            item("Copy URL", #selector(copyURL), "c", [.command, .shift], target: self),
            item("Copy URL as Markdown", #selector(copyURLAsMarkdown), "c", [.command, .shift, .option], target: self),
            .separator(),
            item("Find…", #selector(find), "f", target: self),
            item("Find Next", #selector(findNext), "g", target: self),
            item("Find Previous", #selector(findPrevious), "g", [.command, .shift], target: self),
        ])
        submenu("View", [
            item("Toggle Sidebar", #selector(toggleSidebar), "s", target: self),
            .separator(),
            item("Reload Page", #selector(reloadPage), "r", target: self),
            item("Hard Reload", #selector(hardReload), "r", [.command, .shift], target: self),
            item("Zoom In", #selector(zoomIn), "=", target: self),
            item("Zoom Out", #selector(zoomOut), "-", target: self),
            item("Actual Size", #selector(actualSize), "0", target: self),
            .separator(),
            item("Developer Tools", #selector(devTools), "i", [.command, .option], target: self),
        ])
        submenu("History", [
            item("Back", #selector(goBack), "[", target: self),
            item("Forward", #selector(goForward), "]", target: self),
            .separator(),
            item("Clear History…", #selector(clearHistory), "", target: self),
            item("Clear Browsing Data…", #selector(clearBrowsingData), "", target: self),
        ])
        submenu("Tabs", [
            item("Pin / Unpin Tab", #selector(togglePin), "d", target: self),
            item("Add Split View", #selector(addSplitView), "=", [.control, .shift], target: self),
            item("Remove Pane", #selector(removePane), "-", [.control, .shift], target: self),
            item("Separate Split", #selector(separateSplit), "", target: self),
            item("Focus Next Pane", #selector(focusNextPane), String(UnicodeScalar(NSRightArrowFunctionKey)!), [.control, .option], target: self),
            item("Focus Previous Pane", #selector(focusPreviousPane), String(UnicodeScalar(NSLeftArrowFunctionKey)!), [.control, .option], target: self),
            item("Next Tab", #selector(nextTab), String(UnicodeScalar(NSDownArrowFunctionKey)!), [.command, .option], target: self),
            item("Previous Tab", #selector(previousTab), String(UnicodeScalar(NSUpArrowFunctionKey)!), [.command, .option], target: self),
            item("Next Tab", #selector(nextTab), "\t", .control, target: self),
            item("Previous Tab", #selector(previousTab), "\t", [.control, .shift], target: self),
            item("Next Tab", #selector(nextTab), "]", [.command, .shift], target: self),
            item("Previous Tab", #selector(previousTab), "[", [.command, .shift], target: self),
            .separator(),
        ] + (0..<9).map { i in
            let mi = item("Pinned Tab \(i + 1)", #selector(selectPinnedTab(_:)), "\(i + 1)", .command, target: self)
            mi.tag = i
            return mi
        })
        let extensionItems = [
            item("Manage Extensions…", #selector(manageExtensions(_:)), "", target: self),
            item("Chrome Web Store", #selector(openChromeWebStore(_:)), "", target: self),
        ]
        if !BKEngine.usesChromeStyle { extensionItems.forEach { $0.toolTip = "Extensions need the Chrome-style engine" } }
        submenu("Extensions", extensionItems)
        submenu("Spaces", [
            item("Next Space", #selector(nextSpace), String(UnicodeScalar(NSRightArrowFunctionKey)!), [.command, .option], target: self),
            item("Previous Space", #selector(previousSpace), String(UnicodeScalar(NSLeftArrowFunctionKey)!), [.command, .option], target: self),
            .separator(),
        ] + (0..<9).map { i in
            let mi = item("Space \(i + 1)", #selector(selectSpace(_:)), "\(i + 1)", .control, target: self)
            mi.tag = i
            return mi
        })
        let windowMenu = NSMenu(title: "Window")
        windowMenu.addItem(item("Minimize", #selector(NSWindow.performMiniaturize(_:)), "m"))
        windowMenu.addItem(item("Library", #selector(openLibrary), "l", [.command, .shift], target: self))
        let windowItem = NSMenuItem(title: "Window", action: nil, keyEquivalent: "")
        windowItem.submenu = windowMenu
        menu.addItem(windowItem)
        NSApp.windowsMenu = windowMenu
        return menu
    }
}
