import AppKit
import os
import BrickEngine
import Combine
import SwiftUI

/// One Brick window: themed background, sidebar, and an inset web card.
final class MainWindowController: NSWindowController, NSWindowDelegate {
    let store: BrowserStore
    let session: WindowSession
    let commandBar: CommandBarController
    private let isPrimaryWindow: Bool
    /// Per window; the first window mirrors it into State.json.
    private var sidebarVisible = true {
        didSet { if isPrimaryWindow { store.state.sidebarVisible = sidebarVisible } }
    }
    /// Called when the window closes so the app can forget this controller.
    var onClose: ((MainWindowController) -> Void)?
    private let root = RootView()
    private let webCard = NSView()
    private var emptyState: NSView!
    private var shownTab: BKTab?  // the focused pane
    private var shownPanes: [BKTab] = []
    private let paneOverlay = PaneOverlayView(frame: .zero)
    /// Everything drawn over the page lives in this transparent child window (Chromium draws pages in layers of its
    /// own, above Brick's views). `cardMirror` has the card's geometry inside it (toasts, Peek, capture and the pane
    /// overlay).
    private var overlayWindow: PageOverlayWindow?
    private let cardMirror = NSView()
    private let paneRing = PaneFocusRingView()
    /// Where views drawn over the page go.
    private var pageHost: NSView { cardMirror }
    /// Divider positions while one is being dragged (committed to the store on release).
    private var dragFractions: [Double]?
    private var dragWatch: Timer?
    private var dragBaseline = NSPasteboard(name: .drag).changeCount
    private var paneFocusMonitor: Any?
    private var paneResizeObserver: Any?
    private let findModel = FindBarModel()
    private var findHost: NSHostingView<FindBarView>!
    private var edgeReveal = EdgeReveal(edgeWidth: 10, panelWidth: BrickSettings.shared.sidebarWidth)
    private var revealHideTimer: Timer?
    private var revealPollTimer: Timer?
    #if BRICK_SMOKE
    /// Smoke tests: where the edge-reveal logic believes the pointer is (screen coordinates).
    var smokePointer: NSPoint?
    #endif
    private var mouseDownInside = false
    /// The page in full screen (a video's full-screen button), if any: it fills the window.
    private var fullscreenTab: BKTab?
    /// Brick put the window into macOS full screen for that page, so it takes it out again afterwards.
    private var fullscreenOwnsWindow = false
    private var fullscreenEscMonitor: Any?
    private var menuTracking = false
    private var sideSubscription: AnyCancellable?
    private var widthSubscription: AnyCancellable?
    private var spaceChangeSubscription: AnyCancellable?
    private var menuBeginObserver: AnyCancellable?
    private var menuEndObserver: AnyCancellable?

    /// `primary` is the first window: it autosaves its frame and restores on relaunch. Later windows cascade.
    init(store: BrowserStore, session: WindowSession, primary: Bool = true) {
        self.store = store
        self.session = session
        self.isPrimaryWindow = primary
        self.commandBar = CommandBarController(store: store, session: session)
        let window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1360, height: 860),
            styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
            backing: .buffered, defer: false)
        window.titlebarAppearsTransparent = true
        window.titleVisibility = .hidden
        // Only the top bar moves the window (see installWindowDrag); dragging a tab must not.
        window.isMovableByWindowBackground = false
        window.minSize = NSSize(width: 640, height: 400)
        if primary { window.setFrameAutosaveName("BrickMainWindow") }
        window.tabbingMode = .disallowed
        if store.isPrivate { window.title = "Private" }
        super.init(window: window)
        window.delegate = self
        window.acceptsMouseMovedEvents = true
        sidebarVisible = store.state.sidebarVisible
        buildViews()
        installGestures()
        installWindowDrag()
        installEdgeReveal()
        runEdgeRevealUpdate(pointerX: nil)  // starts the edge poll when the window opens with the sidebar collapsed
        root.panelTheme = session.currentSpace.theme
        session.onShowTabs = { [weak self] tabs, focused in self?.show(tabs, focused: focused) }
        paneOverlay.frame = webCard.bounds
        paneOverlay.onDrop = { [weak self] id, index in
            guard let self, let row = self.session.selectedRowID else { return }
            if let split = self.store.insertIntoSplit(id, row: row, at: index) { self.session.select(split) }
        }
        webCard.addSubview(paneOverlay)
        ensureOverlay()
        startPaneInteractions()
        webCard.postsFrameChangedNotifications = true
        paneResizeObserver = NotificationCenter.default.addObserver(
            forName: NSView.frameDidChangeNotification, object: webCard, queue: .main) { [weak self] _ in
            self?.applyPaneLayout()
        }
        session.onOverscroll = { [weak self] tab, dx in self?.handleOverscroll(tab, dx) }
        session.onFullscreen = { [weak self] tab, on in self?.pageFullscreenChanged(tab, on) }
        session.onPeek = { [weak self] url, source in self?.showPeek(url, from: source) }
        spaceChangeSubscription = session.$selectedSpaceID.sink { [weak self] _ in
            self?.updateThemeColor()
        }
    }

    required init?(coder: NSCoder) { fatalError() }

    func windowDidBecomeKey(_ notification: Notification) {
        store.activeSession = session
    }

    func windowDidExitFullScreen(_ notification: Notification) {
        // Left macOS full screen another way (the green button, ⌃⌘F): the page leaves it too.
        guard fullscreenTab != nil else { return }
        fullscreenOwnsWindow = false
        leavePageFullscreen()
    }

    func windowWillClose(_ notification: Notification) {
        if store.activeSession === session { store.activeSession = store.sessions.first { $0 !== session } }
        onClose?(self)
    }

    deinit {
        dragWatch?.invalidate()
        if let m = paneFocusMonitor { NSEvent.removeMonitor(m) }
        if let o = paneResizeObserver { NotificationCenter.default.removeObserver(o) }
        revealHideTimer?.invalidate()
        revealPollTimer?.invalidate()
        if let m = dragMonitorEdge { NSEvent.removeMonitor(m) }
        if let m = dragMonitorEdge2 { NSEvent.removeMonitor(m) }
        if let m = mouseDownEdge { NSEvent.removeMonitor(m) }
        if let m = mouseUpEdge { NSEvent.removeMonitor(m) }
        if let m = fullscreenEscMonitor { NSEvent.removeMonitor(m) }
        menuBeginObserver?.cancel()
        menuEndObserver?.cancel()
    }

    /// Creates the overlay window and moves the find bar, swipe indicator and pane overlay into it.
    @discardableResult
    private func ensureOverlay() -> PageOverlayWindow? {
        guard let window else { return nil }
        if let existing = overlayWindow { return existing }
        let overlay = PageOverlayWindow(host: window)
        overlayWindow = overlay
        overlay.root.addSubview(cardMirror)
        cardMirror.wantsLayer = true
        cardMirror.addSubview(paneOverlay)
        paneRing.isHidden = true
        cardMirror.addSubview(paneRing)
        overlay.root.addSubview(findHost)
        overlay.root.addSubview(swipeIndicator)
        overlay.root.passThroughViews = [cardMirror, swipeIndicator]
        overlay.extraInteractiveFrames = { [weak self] in self?.overlayExtraFrames() ?? [] }
        overlay.acceptsWhilePressed = { [weak self] in self?.paneOverlay.dragActive ?? false }
        root.overlayRoot = overlay.root
        syncCardMirror()
        overlay.syncToHost()
        return overlay
    }

    private func syncCardMirror() {
        guard cardMirror.frame != webCard.frame else { return }
        cardMirror.frame = webCard.frame
    }

    /// Where the overlay takes the mouse beyond its direct subviews: the split dividers, the whole card while a tab is
    /// dragged over it, and whatever was added to the card mirror (Peek, capture overlay, toasts).
    private func overlayExtraFrames() -> [CGRect] {
        guard let overlay = overlayWindow else { return [] }
        var frames: [CGRect] = []
        for divider in paneOverlay.dividers where !divider.isHidden {
            frames.append(overlay.root.convert(divider.bounds, from: divider))
        }
        if paneOverlay.dragActive { frames.append(overlay.root.convert(paneOverlay.bounds, from: paneOverlay)) }
        for view in cardMirror.subviews where view !== paneOverlay && view !== paneRing {
            guard !view.isHidden, view.alphaValue > 0.01 else { continue }
            frames.append(overlay.root.convert(view.bounds, from: view))
        }
        return frames
    }

    private func buildViews() {
        root.background = NSHostingView(rootView: ThemeBackground(store: store, session: session))
        // Line the toolbar and the sidebar toggle up with the real traffic lights.
        let lights = trafficLightGeometry()
        let toggleSize = CollapsedChromeBar.height
        let toggleX = lights.maxX + 4
        root.chromeHeight = lights.centerY * 2
        root.lightsMaxX = lights.maxX
        root.toggleFrame = NSRect(x: toggleX, y: lights.centerY - toggleSize / 2, width: CollapsedChromeBar.width, height: toggleSize)
        root.sidebar = NSHostingView(rootView: SidebarView(
            store: store,
            session: session,
            chromeHeight: lights.centerY * 2,
            lightsInset: toggleX,
            toggleSidebar: { [weak self] in self?.toggleSidebar() }
        ) { [weak self] editing in
            self?.openCommandBar(editingCurrentURL: editing)
        })
        let toggleHost = NSHostingView(rootView: CollapsedChromeBar(store: store, session: session) { [weak self] in
            self?.toggleSidebar()
        })
        toggleHost.safeAreaRegions = []
        root.sidebarToggle = toggleHost
        webCard.wantsLayer = true
        webCard.layer?.cornerRadius = 16
        webCard.layer?.cornerCurve = .continuous
        webCard.layer?.masksToBounds = true
        webCard.layer?.backgroundColor = NSColor.windowBackgroundColor.cgColor
        webCard.shadow = NSShadow()

        emptyState = NSHostingView(rootView: EmptyStateView { [weak self] in
            self?.openCommandBar(editingCurrentURL: false)
        })
        emptyState.frame = webCard.bounds
        emptyState.autoresizingMask = [.width, .height]
        webCard.addSubview(emptyState)

        findModel.onChange = { [weak self] text in self?.shownTab?.find(text, forward: true, findNext: false) }
        findModel.onStep = { [weak self] text, forward in self?.shownTab?.find(text, forward: forward, findNext: true) }
        findModel.onClose = { [weak self] in self?.closeFind() }
        findHost = NSHostingView(rootView: FindBarView(model: findModel))
        findHost.isHidden = true

        root.webCard = webCard
        root.findBar = findHost
        root.setSidebarVisible(sidebarVisible, animated: false)

        // Create panel background for edge-reveal: layer-backed view with CAGradientLayer
        let panelBg = NSView()
        panelBg.wantsLayer = true
        panelBg.layer?.isOpaque = false
        panelBg.layer?.cornerRadius = 0
        panelBg.layer?.cornerCurve = .continuous
        panelBg.layer?.shadowColor = NSColor.black.cgColor
        panelBg.layer?.shadowOpacity = 0.15
        panelBg.layer?.shadowRadius = 8
        panelBg.layer?.shadowOffset = CGSize(width: 2, height: 0)
        let gradient = CAGradientLayer()
        gradient.startPoint = CGPoint(x: 0.5, y: 0.0)
        gradient.endPoint = CGPoint(x: 0.5, y: 1.0)
        gradient.locations = [NSNumber(value: 0.0), NSNumber(value: 1.0)]
        gradient.cornerRadius = 12
        gradient.maskedCorners = [.layerMaxXMinYCorner, .layerMaxXMaxYCorner]
        gradient.masksToBounds = true
        panelBg.layer?.addSublayer(gradient)
        panelBg.layer?.masksToBounds = false
        root.panelBackground = panelBg
        root.setSide(BrickSettings.shared.sidebarSide, animated: false)
        root.updatePanelCorners()
        // Changing the setting slides every window's sidebar across.
        sideSubscription = BrickSettings.shared.$sidebarSide.dropFirst().removeDuplicates().sink { [weak self] side in
            DispatchQueue.main.async { self?.root.setSide(side, animated: true) }
        }
        // Dragging the sidebar's edge in one window resizes it in every window.
        root.sidebarWidth = CGFloat(BrickSettings.shared.sidebarWidth)
        widthSubscription = BrickSettings.shared.$sidebarWidth.dropFirst().removeDuplicates().sink { [weak self] width in
            DispatchQueue.main.async {
                guard let self else { return }
                self.root.sidebarWidth = CGFloat(width)
                self.edgeReveal = EdgeReveal(edgeWidth: 10, panelWidth: width)
            }
        }
        let handle = SidebarResizeHandle()
        handle.side = { [weak self] in self?.root.side ?? .left }
        handle.currentWidth = { [weak self] in self?.root.sidebarWidth ?? CGFloat(BrickSettings.defaultSidebarWidth) }
        handle.onResize = { [weak self] width in self?.root.sidebarWidth = width }
        handle.onResizeEnd = { width in BrickSettings.shared.sidebarWidth = Double(width) }
        root.resizeHandle = handle

        root.addSubview(root.background!)
        root.addSubview(root.sidebar!)
        root.addSubview(panelBg)  // below sidebar, above webCard
        root.addSubview(webCard)
        root.addSubview(findHost)  // above the page's native view
        root.addSubview(swipeIndicator)
        root.addSubview(root.sidebarToggle!)  // stays visible, beside the traffic lights, when the sidebar is collapsed
        window?.contentView = root
    }

    /// Loads the selected tab. Browser creation needs the view to be in a window,
    /// not for the window to be key, so this must not wait for focus: when macOS
    /// withholds activation (background launch, user busy elsewhere) the page
    /// would otherwise never load.
    func restoreSelection() {
        if shownTab == nil, let id = session.selectedRowID { session.select(id) }
    }

    // MARK: Peek

    private var peek: PeekController?
    private var peekSource: UUID?

    private func showPeek(_ url: String, from source: UUID) {
        closePeek(animated: false)
        guard let sourceTab = store.existingTab(for: source) else { return }
        let controller = PeekController(tab: BKTab(url: url, profile: sourceTab.profile, delegate: nil), url: url)
        controller.onClose = { [weak self] in self?.closePeek(animated: true) }
        controller.onExpand = { [weak self] in self?.expandPeek() }
        peek = controller
        peekSource = source
        controller.present(in: pageHost)
        overlayWindow?.takeKey()  // Esc / ⌘↩ are read from the window that shows the card
    }

    private func closePeek(animated: Bool) {
        guard let controller = peek else { return }
        peek = nil
        peekSource = nil
        releaseOverlayKey()
        controller.dismiss(destroy: true, animated: animated)
    }

    /// "Open as Tab": the peek's own browser becomes a Today tab in this window's space.
    private func expandPeek() {
        guard let controller = peek, let source = peekSource else { return }
        peek = nil
        peekSource = nil
        releaseOverlayKey()
        let tab = controller.tab
        let title = controller.title, url = controller.url
        controller.dismiss(destroy: false, animated: false) { [self] in
            let id = store.adoptTab(tab, title: title, url: url, profileOf: source, in: session.currentSpace.id)
            session.select(id)
        }
    }

    // MARK: Auto picture-in-picture

    /// Tabs whose video we popped out ourselves; a PiP window the user opened is never closed for them.
    private var autoPiPTabs = Set<ObjectIdentifier>()

    /// Largest playing video with sound that allows PiP (a muted loop is decoration, like GitHub's home page, not
    /// something you're watching). Sets a page flag once PiP really started, cleared when it ends, so exitPiPScript
    /// only ever closes a window this feature opened.
    private static let enterPiPScript = """
    (() => { try {
      if (document.pictureInPictureElement) return;
      const vs = [...document.querySelectorAll('video')].filter(v =>
        !v.paused && !v.ended && v.videoWidth > 0 && v.videoHeight > 0 && !v.disablePictureInPicture
        && !v.muted && v.volume > 0);
      vs.sort((a, b) => b.videoWidth * b.videoHeight - a.videoWidth * a.videoHeight);
      const v = vs[0];
      if (!v) return;
      v.requestPictureInPicture().then(() => {
        window.__brickAutoPiP = true;
        v.addEventListener('leavepictureinpicture', () => { window.__brickAutoPiP = false; }, { once: true });
      }).catch(() => {});
    } catch (e) {} })()
    """

    private static let exitPiPScript = """
    (() => { try {
      if (window.__brickAutoPiP && document.pictureInPictureElement) document.exitPictureInPicture().catch(() => {});
      window.__brickAutoPiP = false;
    } catch (e) {} })()
    """

    // MARK: Page swipe navigation

    private var overscroll = OverscrollTracker()
    private var overscrollTimer: Timer?
    /// Where the trackpad gesture behind the page's overscroll reports is. Devices without scroll phases (a mouse
    /// wheel) stay `.unknown` and fall back to deciding once the reports stop.
    private enum SwipePhase { case unknown, fingersDown, lifted, settled }
    private var swipePhase = SwipePhase.unknown
    private let swipeIndicator = SwipeIndicator()

    #if BRICK_SMOKE
    private(set) var smokeOverscrollReports = 0
    var smokeScrollEvents: [String] = []
    #endif

    private func handleOverscroll(_ tab: BKTab, _ deltaX: Double) {
        #if BRICK_SMOKE
        smokeOverscrollReports += 1
        #endif
        guard tab === shownTab, let id = session.selectedItemID, let live = store.live[id] else { return }
        let wantsBack = deltaX > 0
        if (wantsBack && !live.canGoBack) || (!wantsBack && !live.canGoForward) { return }
        // The momentum that coasts on after the fingers lift belongs to a gesture already decided.
        if swipePhase == .settled { return }
        overscroll.add(deltaX: deltaX, now: CACurrentMediaTime())
        swipeIndicator.update(progress: overscroll.progress, back: overscroll.signedTotal >= 0, in: root.webCard?.frame ?? .zero)
        // A trackpad gesture is decided when the fingers lift (noteSwipePhase); otherwise once the reports stop.
        guard swipePhase == .unknown else { return }
        overscrollTimer?.invalidate()
        overscrollTimer = Timer.scheduledTimer(withTimeInterval: 0.15, repeats: false) { [weak self] _ in
            self?.finishSwipe()
        }
    }

    /// Goes back or forward if the gesture went far enough, and hides the indicator.
    private func finishSwipe() {
        overscrollTimer?.invalidate()
        switch overscroll.end() {
        case .back: shownTab?.goBack()
        case .forward: shownTab?.goForward()
        case .none: break
        }
        swipeIndicator.hide()
    }

    /// Follows the trackpad's scroll phases for back/forward swipes: navigation happens as the fingers lift, not after
    /// the momentum that follows has died out (the page keeps reporting it, so waiting for quiet lagged by up to a
    /// second).
    private func noteSwipePhase(_ event: NSEvent) {
        guard event.type == .scrollWheel, let window else { return }
        #if BRICK_SMOKE
        smokeScrollEvents.append("\(event.window.map { String(describing: type(of: $0)) } ?? "nil"):\(event.phase.rawValue)/\(event.momentumPhase.rawValue)")
        #endif
        var owner = event.window
        while let w = owner, w !== window { owner = w.parent }
        guard owner === window else { return }
        if event.phase.contains(.began) || event.phase.contains(.mayBegin) {
            if swipePhase == .lifted { finishSwipe() }  // a new gesture before the last one was decided
            overscrollTimer?.invalidate()
            _ = overscroll.end()
            swipeIndicator.hide()
            swipePhase = .fingersDown
        } else if event.phase.contains(.ended) || event.phase.contains(.cancelled), swipePhase == .fingersDown {
            // The page's last reports trail the event by a frame or two.
            swipePhase = .lifted
            overscrollTimer?.invalidate()
            overscrollTimer = Timer.scheduledTimer(withTimeInterval: 0.05, repeats: false) { [weak self] _ in
                guard let self else { return }
                self.swipePhase = .settled
                self.finishSwipe()
            }
        } else if event.phase.isEmpty && event.momentumPhase.isEmpty {
            swipePhase = .unknown  // a device without phases
        }
    }

    // MARK: Tab display

    /// Shows one tab, or a split's panes side by side; `focused` is the pane toolbar actions apply to.
    private func show(_ tabs: [BKTab], focused: Int) {
        let newFocus = tabs.indices.contains(focused) ? tabs[focused] : nil
        let samePanes = tabs.count == shownPanes.count && zip(tabs, shownPanes).allSatisfy { $0 === $1 }
        if let page = fullscreenTab, !tabs.contains(where: { $0 === page }) { leavePageFullscreen() }
        if samePanes && newFocus === shownTab {
            applyPaneLayout()
            newFocus?.activate()
            return
        }
        if !findHost.isHidden && newFocus !== shownTab { closeFind() }
        if !samePanes { closePeek(animated: false) }
        for old in shownPanes where !tabs.contains(where: { $0 === old }) {
            // Switching tabs inside Brick (not the app losing focus): pop playing video out.
            if BrickSettings.shared.autoPictureInPicture, store.isPlayingVideo(old) {
                old.evaluate(withUserGesture: Self.enterPiPScript)
                autoPiPTabs.insert(ObjectIdentifier(old))
            }
            old.deactivate()
            old.view.removeFromSuperview()
        }
        shownPanes = tabs
        shownTab = newFocus
        emptyState.isHidden = !tabs.isEmpty
        for tab in tabs {
            if autoPiPTabs.remove(ObjectIdentifier(tab)) != nil { tab.evaluate(withUserGesture: Self.exitPiPScript) }
            if tab.view.superview !== webCard { webCard.addSubview(tab.view) }
        }
        applyPaneLayout()
        for tab in tabs where tab !== newFocus { tab.activate() }
        newFocus?.activate()
    }

    /// Lays the panes out in the card: one fills it; a split uses SplitLayout with a gap, and the focused pane
    /// gets an accent outline. Dividers sit in the gaps.
    private func applyPaneLayout() {
        syncCardMirror()
        peek?.layout(in: webCard.bounds)
        paneOverlay.frame = webCard.bounds
        paneRing.isHidden = true
        guard !shownPanes.isEmpty else {
            paneOverlay.paneFrames = []
            paneOverlay.setDividers([]) { _, _ in }
            return
        }
        for tab in shownPanes { tab.view.isHidden = fullscreenTab.map { $0 !== tab } ?? false }
        if let page = fullscreenTab, shownPanes.contains(where: { $0 === page }) {
            // Page full screen: that pane alone fills the card, which fills the window.
            page.view.autoresizingMask = [.width, .height]
            page.view.frame = webCard.bounds
            page.view.layer?.borderWidth = 0
            paneOverlay.paneFrames = []
            paneOverlay.setDividers([]) { _, _ in }
            return
        }
        if shownPanes.count == 1 {
            let view = shownPanes[0].view
            view.frame = webCard.bounds
            view.autoresizingMask = [.width, .height]
            view.layer?.borderWidth = 0
            paneOverlay.paneFrames = [webCard.bounds]
            paneOverlay.setDividers([]) { _, _ in }
            return
        }
        var fractions = dragFractions ?? session.selectedRowID.flatMap { store.item($0)?.splitData?.fractions } ?? []
        if fractions.count != shownPanes.count { fractions = Array(repeating: 1, count: shownPanes.count) }
        let frames = splitFrames(in: webCard.bounds, fractions: fractions, gap: 6, minWidth: Self.minPaneWidth)
        for (tab, frame) in zip(shownPanes, frames) {
            tab.view.autoresizingMask = []
            tab.view.frame = frame
            tab.view.layer?.borderWidth = tab === shownTab ? 2 : 0
            tab.view.layer?.borderColor = NSColor.controlAccentColor.cgColor
        }
        paneOverlay.paneFrames = frames
        if let focused = shownPanes.firstIndex(where: { $0 === shownTab }), frames.indices.contains(focused) {
            paneRing.frame = frames[focused]
            paneRing.isHidden = false
        }
        let gaps = zip(frames, frames.dropFirst()).map { NSRect(x: $0.0.maxX - 2, y: 0, width: 10, height: webCard.bounds.height) }
        paneOverlay.setDividers(gaps) { [weak self] divider, _ in
            divider.onDrag = { [weak self] i, x in self?.dragDivider(i, to: x) }
            divider.onEnd = { [weak self] _ in self?.endDividerDrag() }
            divider.onReset = { [weak self] in self?.resetDividers() }
        }
    }

    private static let minPaneWidth: CGFloat = 240

    // MARK: Split view interactions

    private func dragDivider(_ index: Int, to x: CGFloat) {
        let frames = paneOverlay.paneFrames
        guard frames.indices.contains(index + 1) else { return }
        var widths = frames.map(\.width)
        let left = frames[index], total = widths[index] + widths[index + 1]
        let lo = Self.minPaneWidth, hi = max(lo, total - Self.minPaneWidth)
        widths[index] = min(max(x - left.minX, lo), hi)
        widths[index + 1] = total - widths[index]
        dragFractions = widths.map { Double($0) }
        applyPaneLayout()
    }

    private func endDividerDrag() {
        defer { dragFractions = nil }
        guard let fractions = dragFractions, let row = session.selectedRowID else { return }
        store.setFractions(row, fractions)
    }

    private func resetDividers() {
        guard let row = session.selectedRowID else { return }
        store.setFractions(row, Array(repeating: 1, count: shownPanes.count))
        applyPaneLayout()
    }

    /// Click-to-focus on panes, and the drag watcher that lets the overlay accept a dragged sidebar tab.
    private func startPaneInteractions() {
        paneFocusMonitor = NSEvent.addLocalMonitorForEvents(matching: .leftMouseDown) { [weak self] event in
            self?.focusPane(at: event)
            return event  // never consumed: the page still gets the click
        }
        let timer = Timer(timeInterval: 0.05, repeats: true) { [weak self] _ in self?.pollDrag() }
        RunLoop.main.add(timer, forMode: .common)
        dragWatch = timer
    }

    private func focusPane(at event: NSEvent) {
        guard let eventWindow = event.window, let window, shownPanes.count > 1, let row = session.selectedRowID else { return }
        guard eventWindow === window else { return }
        let point = webCard.convert(event.locationInWindow, from: nil)
        guard let index = paneOverlay.paneFrames.firstIndex(where: { $0.contains(point) }),
              store.item(row)?.splitData?.focusedIndex != index else { return }
        session.focusPane(row, index: index)
    }

    /// A drag from the sidebar is under way when the mouse is down and the drag pasteboard changed since idle
    /// and holds the id of a tab that could join a split.
    private func pollDrag() {
        let pasteboard = NSPasteboard(name: .drag)
        guard NSEvent.pressedMouseButtons & 1 != 0 else {
            dragBaseline = pasteboard.changeCount
            paneOverlay.dragActive = false
            return
        }
        guard !shownPanes.isEmpty, shownPanes.count < 4, pasteboard.changeCount != dragBaseline,
              let text = pasteboard.string(forType: .string), let id = UUID(uuidString: text),
              let dragged = store.item(id), dragged.tabData != nil, store.location(of: id) != .favorites,
              !shownPanes.contains(where: { $0 === store.existingTab(for: id) }) else {
            paneOverlay.dragActive = false
            return
        }
        paneOverlay.dragActive = true
    }

    // MARK: Actions (wired from the main menu)

    /// Control-Shift-=: a new pane next to the selected tab; the command bar picks what goes in it.
    func addSplitPane() {
        guard let window, session.canAddPane, let row = session.selectedRowID else { NSSound.beep(); return }
        commandBar.show(over: window, centeredOn: pageAreaOnScreen, editingCurrentURL: false, splitTarget: row)
    }

    func openCommandBar(editingCurrentURL: Bool) {
        guard let window else { return }
        commandBar.show(over: window, centeredOn: pageAreaOnScreen, editingCurrentURL: editingCurrentURL)
    }

    /// The web card on screen: the command bar centers on it.
    private var pageAreaOnScreen: NSRect? {
        guard let window, webCard.window === window else { return nil }
        return window.convertToScreen(webCard.convert(webCard.bounds, to: nil))
    }

    // MARK: Capture

    private var captureOverlay: CaptureOverlayView?

    /// ⌘⇧2: dim the focused pane and let the user drag a region (or capture it all).
    func startCapture() {
        guard let tab = shownTab, captureOverlay == nil else { return }
        let overlay = CaptureOverlayView(frame: tab.view.frame)  // card coordinates; pageHost has the card's geometry
        overlay.autoresizingMask = []
        overlay.onFinish = { [weak self, weak tab, weak overlay] rect, fullPage in
            guard let self, let overlay else { return }
            overlay.removeFromSuperview()
            self.captureOverlay = nil
            self.releaseOverlayKey()
            guard let tab, rect != nil || fullPage else { return }
            let css = rect.map {
                cssRect(fromViewRect: $0, viewHeight: overlay.bounds.height, viewIsFlipped: overlay.isFlipped, zoomLevel: tab.zoomLevel())
            } ?? .zero
            tab.captureRegion(css, fullPage: fullPage) { [weak self] image in
                guard let self, let image, CaptureStore.save(image) != nil else { NSSound.beep(); return }
                CaptureToast.show(in: self.pageHost) {
                    (NSApp.delegate as? AppDelegate)?.showLibrary(.captures)
                }
            }
        }
        pageHost.addSubview(overlay, positioned: .above, relativeTo: nil)
        captureOverlay = overlay
        if let overlayWindow {
            overlayWindow.takeKey()
            overlayWindow.makeFirstResponder(overlay)
        } else {
            window?.makeFirstResponder(overlay)
        }
    }

    // MARK: Find in page

    func openFind() {
        guard shownTab != nil else { return }
        findHost.isHidden = false
        root.needsLayout = true
        if let overlayWindow {
            overlayWindow.takeKey()  // the find field is in the overlay window and must be key to type
            overlayWindow.makeFirstResponder(findHost)
        } else {
            window?.makeFirstResponder(findHost)
        }
        findModel.focusToken += 1
    }

    func findStep(forward: Bool) {
        guard !findModel.text.isEmpty else { return openFind() }
        shownTab?.find(findModel.text, forward: forward, findNext: true)
    }

    /// Gives key back from the overlay window to the page.
    private func releaseOverlayKey() {
        guard let overlayWindow else { return }
        overlayWindow.releaseKey()
        shownTab?.focusPage()
    }

    func closeFind() {
        findHost.isHidden = true
        overlayWindow?.releaseKey()
        shownTab?.stopFinding()
        shownTab?.focusPage()
    }

    /// Where the window's traffic lights are: distance of their centre from the top of the window,
    /// and the right edge of the last one. Falls back to the standard metrics.
    private func trafficLightGeometry() -> (centerY: CGFloat, maxX: CGFloat) {
        guard let window, let zoom = window.standardWindowButton(.zoomButton) else { return (14, 70) }
        let frame = zoom.convert(zoom.bounds, to: nil)
        guard frame.height > 0 else { return (14, 70) }
        return (window.frame.height - frame.midY, frame.maxX)
    }

    // MARK: Window dragging

    private var dragMonitor: Any?
    /// A mouse-down on the blank part of the space header, kept until the pointer moves (window drag) or lifts.
    private var headerMouseDown: NSEvent?

    /// What a mouse-down at a point would do: move the window, start a deferred drag from the space header (its
    /// clicks, double-click and menu stay SwiftUI's until the pointer moves), or nothing.
    enum DragArea: String { case drag, header, none }

    /// The window moves when dragged by any margin outside the page (top bar, sides, bottom), by the empty part of
    /// the sidebar's toolbar row, and by the blank part of the space header. Tab rows, controls and the page itself
    /// are left alone, as is a thin band at the left, right and bottom edges so macOS edge resizing keeps working.
    private func installWindowDrag() {
        dragMonitor = NSEvent.addLocalMonitorForEvents(matching: [.leftMouseDown, .leftMouseDragged, .leftMouseUp]) { [weak self] event in
            guard let self else { return event }
            switch event.type {
            case .leftMouseDown:
                self.headerMouseDown = nil
                guard let window = self.window, event.window === window else { return event }
                switch self.dragArea(at: event.locationInWindow) {
                case .drag:
                    if event.clickCount == 2 { window.performZoom(nil) } else { window.performDrag(with: event) }
                    return nil
                case .header:
                    if event.clickCount == 1 { self.headerMouseDown = event }
                    return event
                case .none:
                    return event
                }
            case .leftMouseDragged:
                guard let down = self.headerMouseDown, let window = self.window, event.window === window else { return event }
                let a = down.locationInWindow, b = event.locationInWindow
                guard hypot(b.x - a.x, b.y - a.y) > 3 else { return event }
                self.headerMouseDown = nil
                window.performDrag(with: down)
                return nil
            default:
                self.headerMouseDown = nil
                return event
            }
        }
    }

    /// Bands along the window's edges that stay with macOS for resizing. macOS resizes from about 5 pt inside the left,
    /// right and bottom edges (further at the corners) and shows its resize pointer there; a drag taken there moved
    /// the window instead. So the whole margin beside the page on those edges (8 pt) is left to resizing, as are a
    /// thin band along the top and a square at each corner.
    static let resizeBand: CGFloat = 8
    static let topResizeBand: CGFloat = 3
    static let resizeCorner: CGFloat = 16

    func dragArea(at point: NSPoint) -> DragArea {
        guard let window, !window.styleMask.contains(.fullScreen) else { return .none }
        // The sidebar's resize strip handles its own drags.
        if let handle = root.resizeHandle, !handle.isHidden, handle.frame.contains(root.convert(point, from: nil)) { return .none }
        let width = root.bounds.width
        let fromTop = root.bounds.height - point.y
        if point.x < Self.resizeBand || point.x > width - Self.resizeBand || point.y < Self.resizeBand { return .none }
        if fromTop < Self.topResizeBand { return .none }
        let nearSide = point.x < Self.resizeCorner || point.x > width - Self.resizeCorner
        if nearSide && (point.y < Self.resizeCorner || fromTop < Self.resizeCorner) { return .none }
        let progress = root.sidebarProgress
        // The edge panel floats over the page while it is revealed: leave everything to it.
        if progress == 0 && root.revealProgress > 0 { return .none }
        let sidebarEdge = root.sidebarWidth * progress
        // Traffic lights plus the sidebar's own toggle, which sits where the collapsed bar starts.
        let clearOfToggle = root.toggleFrame.minX + IconButton.size + 2
        let inSidebar = progress > 0 && (root.side == .left ? point.x < sidebarEdge : point.x >= width - sidebarEdge)
        if inSidebar {
            if fromTop < root.chromeHeight {
                // Toolbar row: between the toggle and back/forward/reload (about 100pt wide).
                if root.side == .left {
                    return point.x > clearOfToggle && point.x < sidebarEdge - 100 ? .drag : .none
                }
                let sidebarLeft = width - sidebarEdge
                return point.x > sidebarLeft + 8 + CollapsedChromeBar.height + 4 && point.x < width - 100 ? .drag : .none
            }
            return SpaceHeaderDragMarker.contains(point, in: window) ? .header : .none
        }
        if let card = root.webCard, card.frame.contains(root.convert(point, from: nil)) { return .none }
        // The traffic lights (and, left side, the toggle beside them while the sidebar slides) are in the top bar.
        if progress > 0, fromTop < max(root.chromeHeight, 34) {
            let clearOfControls = root.side == .left ? clearOfToggle : root.lightsMaxX + 2
            if point.x <= clearOfControls { return .none }
        }
        return .drag
    }

    // MARK: Trackpad gestures

    private var gestureMonitor: Any?
    private var spaceSwipe = SpaceSwipeTracker()

    /// Arc-style gestures. The monitor never swallows events, so page and sidebar scrolling are unaffected.
    private func installGestures() {
        gestureMonitor = NSEvent.addLocalMonitorForEvents(matching: [.swipe, .scrollWheel]) { [weak self] event in
            self?.noteSwipePhase(event)
            self?.handleGesture(event)
            return event
        }
    }

    static let gestureDebug = UserDefaults.standard.bool(forKey: "BrickGestureDebug")
    private static let gestureLogger = Logger(subsystem: "dev.brick.Brick", category: "gesture")
    static func gestureLog(_ line: String) { gestureLogger.notice("[gesture] \(line, privacy: .public)") }

    private func handleGesture(_ event: NSEvent) {
        // The event may come from the overlay window that holds the revealed sidebar when it is collapsed (a child
        // window of this one).
        if Self.gestureDebug, event.type == .scrollWheel, window == nil || Self.screenLocation(of: event) == nil {
            Self.gestureLog("dropped early: window=\(window == nil ? 0 : 1) location=\(Self.screenLocation(of: event) == nil ? 0 : 1)")
        }
        guard let window, let screenPoint = Self.screenLocation(of: event) else { return }
        let number = event.window?.windowNumber ?? NSWindow.windowNumber(at: screenPoint, belowWindowWithWindowNumber: 0)
        var owner = NSApp.window(withWindowNumber: number)
        while let w = owner, w !== window { owner = w.parent }
        let sidebarEdge = (sidebarVisible || root.revealProgress > 0.5) ? root.sidebarWidth : 0
        let point = window.convertPoint(fromScreen: screenPoint)
        // Distance from the sidebar's side of the window, so both sides share one comparison.
        let x = CGFloat(edgeDistance(pointerX: Double(point.x), boundsWidth: Double(root.bounds.width), side: root.side))
        // `defaults write dev.brick.Brick BrickGestureDebug -bool YES`, then `log stream --predicate 'category == "gesture"'`.
        if Self.gestureDebug, event.type == .scrollWheel {
            let source = event.window.map { w -> String in
                if w === window { return "main" }
                if w === overlayWindow { return "overlay" }
                return String(describing: type(of: w))
            } ?? "nil"
            Self.gestureLog("src=\(source) owned=\(owner === window ? 1 : 0) x=\(Int(x)) edge=\(Int(sidebarEdge)) visible=\(sidebarVisible ? 1 : 0) reveal=\(root.revealProgress) phase=\(event.phase.rawValue) momentum=\(event.momentumPhase.rawValue) precise=\(event.hasPreciseScrollingDeltas ? 1 : 0) dx=\(event.scrollingDeltaX) dy=\(event.scrollingDeltaY) key=\(NSApp.keyWindow.map { String(describing: type(of: $0)) } ?? "nil")")
        }
        guard owner === window else { return }
        switch event.type {
        case .swipe:
            // Swipe between pages (System Settings → Trackpad), over the page: left = forward, right = back.
            guard x >= sidebarEdge else { return }
            if event.deltaX > 0 { shownTab?.goForward() } else if event.deltaX < 0 { shownTab?.goBack() }
        case .scrollWheel:
            // Two-finger horizontal swipe on the sidebar switches Spaces. It fires once, as soon as the
            // swipe is clearly horizontal and long enough, instead of waiting for the fingers to lift.
            guard x < sidebarEdge, event.hasPreciseScrollingDeltas else { return }
            let phase: ScrollPhase
            switch event.phase {
            case .mayBegin: phase = .mayBegin
            case .began: phase = .began
            case .changed: phase = .changed
            case .ended: phase = .ended
            case .cancelled: phase = .cancelled
            default: phase = event.momentumPhase.isEmpty ? .none : .momentum
            }
            if let delta = spaceSwipe.handle(phase: phase, deltaX: Double(event.scrollingDeltaX),
                                             deltaY: Double(event.scrollingDeltaY)) {
                if Self.gestureDebug { Self.gestureLog("fired \(delta) space=\(session.spaceIndex)") }
                session.selectAdjacentSpace(delta)
                if Self.gestureDebug {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { [weak self] in
                        Self.gestureLog("after fire space=\(self?.session.spaceIndex ?? -1)")
                    }
                }
            }
        default:
            break
        }
    }

    /// The event's pointer position in screen coordinates.
    private static func screenLocation(of event: NSEvent) -> NSPoint? {
        // The CGEvent's location is in global coordinates (top-left origin of the primary display) for real and
        // posted events alike; locationInWindow of a posted event is not reliable.
        if let cg = event.cgEvent?.location, let primary = NSScreen.screens.first?.frame.height {
            return NSPoint(x: cg.x, y: primary - cg.y)
        }
        return event.window.map { $0.convertPoint(toScreen: event.locationInWindow) }
    }

    /// A short centered message at the bottom of the page ("Link copied").
    func showToast(_ message: String) { MessageToast.show(message, in: pageHost) }

    // MARK: Page full screen

    /// A page asked for full screen (or left it). Chromium keeps it inside the tab's view; Brick makes that view
    /// fill the window, with no sidebar or margins, and puts the window into macOS full screen.
    private func pageFullscreenChanged(_ tab: BKTab, _ on: Bool) {
        guard on else {
            if fullscreenTab === tab { leavePageFullscreen() }
            return
        }
        guard let window, shownPanes.contains(where: { $0 === tab }) else { tab.exitFullscreen(); return }
        if let other = fullscreenTab, other !== tab { other.exitFullscreen() }
        fullscreenTab = tab
        if !findHost.isHidden { closeFind() }
        closePeek(animated: false)
        root.pageFullscreen = true
        webCard.layer?.cornerRadius = 0
        root.layoutSubtreeIfNeeded()
        applyPaneLayout()
        runEdgeRevealUpdate(pointerX: pointerXInWindow())  // hides a revealed sidebar panel
        if fullscreenEscMonitor == nil {
            fullscreenEscMonitor = NSEvent.addLocalMonitorForEvents(matching: .keyDown) { [weak self] event in
                guard let self, let page = self.fullscreenTab, event.keyCode == 53,
                      let key = NSApp.keyWindow, key === self.window || key.parent === self.window else { return event }
                page.exitFullscreen()
                return nil
            }
        }
        if !window.styleMask.contains(.fullScreen) {
            fullscreenOwnsWindow = true
            window.toggleFullScreen(nil)
        }
        showToast("Press Esc to exit full screen")
    }

    /// Back to the normal layout, and out of macOS full screen if Brick entered it for the page.
    private func leavePageFullscreen() {
        guard let page = fullscreenTab else { return }
        fullscreenTab = nil
        if let m = fullscreenEscMonitor { NSEvent.removeMonitor(m); fullscreenEscMonitor = nil }
        if page.isFullscreen { page.exitFullscreen() }
        root.pageFullscreen = false
        webCard.layer?.cornerRadius = 16
        root.layoutSubtreeIfNeeded()
        applyPaneLayout()
        runEdgeRevealUpdate(pointerX: pointerXInWindow())
        if fullscreenOwnsWindow {
            fullscreenOwnsWindow = false
            if let window, window.styleMask.contains(.fullScreen) { window.toggleFullScreen(nil) }
        }
    }

    func toggleSidebar() {
        edgeReveal = EdgeReveal(edgeWidth: 10, panelWidth: Double(root.sidebarWidth))
        revealHideTimer?.invalidate()
        revealPollTimer?.invalidate()
        revealPollTimer = nil
        defer { runEdgeRevealUpdate(pointerX: pointerXInWindow()) }  // restarts polling once collapsed
        // If opening from a revealed panel, use pinFromReveal for smooth animation
        if sidebarVisible == false && root.revealProgress > 0 {
            sidebarVisible = true  // docked from here on: gestures, window drag and the edge poll go by this
            root.pinFromReveal()
            return
        }
        sidebarVisible.toggle()
        root.setSidebarVisible(sidebarVisible, animated: true)
    }

    // MARK: Edge-reveal floating panel

    private var dragMonitorEdge: Any?
    private var dragMonitorEdge2: Any?
    private var mouseDownEdge: Any?
    private var mouseUpEdge: Any?

    private func installEdgeReveal() {
        // mouseMoved: feed runEdgeRevealUpdate
        // Events can arrive in a page or overlay window (the page window is key while a page has focus), so the
        // pointer is always read in this window's coordinates rather than from event.locationInWindow.
        dragMonitorEdge = NSEvent.addLocalMonitorForEvents(matching: .mouseMoved) { [weak self] event in
            self?.runEdgeRevealUpdate(pointerX: self?.pointerXInWindow())
            return event
        }
        // leftMouseDragged: feed runEdgeRevealUpdate for drag-out suppression
        dragMonitorEdge2 = NSEvent.addLocalMonitorForEvents(matching: .leftMouseDragged) { [weak self] event in
            self?.runEdgeRevealUpdate(pointerX: self?.pointerXInWindow())
            return event
        }
        // leftMouseDown: if panel is revealed and click x is within panel area, suppress reveal
        mouseDownEdge = NSEvent.addLocalMonitorForEvents(matching: .leftMouseDown) { [weak self] event in
            guard let self else { return event }
            let sidebarWidth = self.root.sidebarWidth
            if Self.gestureDebug, self.edgeReveal.isRevealed {
                let source = event.window.map { w -> String in
                    if w === self.window { return "main" }
                    if w === self.overlayWindow { return "overlay" }
                    return String(describing: type(of: w))
                } ?? "nil"
                let p = event.locationInWindow
                Self.gestureLog("panel mouseDown win=\(source) at=\(Int(p.x)),\(Int(p.y)) overlayIgnores=\(self.overlayWindow?.ignoresMouseEvents == true ? 1 : 0) reveal=\(self.root.revealProgress)")
            }
            guard let x = self.pointerXInWindow() else { return event }
            let distance = CGFloat(edgeDistance(pointerX: x, boundsWidth: Double(self.root.bounds.width), side: self.root.side))
            if self.edgeReveal.isRevealed && distance <= sidebarWidth {
                self.mouseDownInside = true
            }
            return event
        }
        // leftMouseUp: clear suppression
        mouseUpEdge = NSEvent.addLocalMonitorForEvents(matching: .leftMouseUp) { [weak self] event in
            self?.mouseDownInside = false
            return event
        }
        // NSMenu tracking notifications
        menuBeginObserver = NotificationCenter.default.publisher(for: NSMenu.didBeginTrackingNotification)
            .sink { [weak self] _ in self?.menuTracking = true }
        menuEndObserver = NotificationCenter.default.publisher(for: NSMenu.didEndTrackingNotification)
            .sink { [weak self] _ in
                self?.menuTracking = false
                // Re-run reveal update with current pointer position
                self?.runEdgeRevealUpdate(pointerX: self?.pointerXInWindow())
            }
    }

    /// Shared update function: computes isEnabled, canReveal, suppressHide,
    /// calls edgeReveal.update, schedules hide timer, manages poll timer,
    /// and calls root.setRevealVisible.
    private func runEdgeRevealUpdate(pointerX rawX: Double?) {
        guard let window else { return }
        #if DEBUG
        if ProcessInfo.processInfo.environment["BRICK_REVEAL_DEBUG"] != nil, rawX.map({ $0 < 20 }) ?? true {
            let n = NSWindow.windowNumber(at: NSEvent.mouseLocation, belowWindowWithWindowNumber: 0)
            let w = NSApp.window(withWindowNumber: n)
            NSLog("[reveal] x=\(rawX.map { String($0) } ?? "nil") mouse=\(NSEvent.mouseLocation) local=\(window.mouseLocationOutsideOfEventStream) front=\(n) \(w.map { String(describing: type(of: $0)) } ?? "foreign") visible=\(sidebarVisible) progress=\(root.sidebarProgress) buttons=\(NSEvent.pressedMouseButtons) revealed=\(edgeReveal.isRevealed)")
        }
        #endif
        // The reveal logic works in distance from the sidebar's edge (the left or right edge of the window).
        let pointerX = rawX.map { edgeDistance(pointerX: $0, boundsWidth: Double(root.bounds.width), side: root.side) }
        let now = CACurrentMediaTime()

        // isEnabled: sidebar must be collapsed (so a pin-open animation force-hides)
        let isEnabled = sidebarVisible == false && root.sidebarProgress == 0 && fullscreenTab == nil

        // canReveal: sidebar collapsed, progress 0, no buttons pressed
        let canReveal = sidebarVisible == false && root.sidebarProgress == 0 && NSEvent.pressedMouseButtons == 0

        // A press inside the panel holds it open only while a button is still down: a drag session, or a click that
        // minimizes or closes the window, swallows the mouse-up, which would otherwise leave the panel stuck open.
        if mouseDownInside && NSEvent.pressedMouseButtons == 0 { mouseDownInside = false }

        // suppressHide: dragging, menu tracking, or visible child window
        let suppressHide = mouseDownInside || menuTracking || hasVisibleChildWindow(window)

        let wasRevealed = edgeReveal.isRevealed
        edgeReveal.update(pointerX: pointerX, now: now, isEnabled: isEnabled, suppressHide: suppressHide, canReveal: canReveal)

        // Schedule one-shot hide timer if a deadline was set.
        if let deadline = edgeReveal.hideDeadline, now < deadline {
            scheduleRevealHide(deadline)
        }

        // Poll while the sidebar is collapsed or revealed: mouse-moved events only reach the key window, and a page
        // window (key while a page has focus) gets none for the strip of window outside it.
        if edgeReveal.isRevealed || !sidebarVisible {
            if revealPollTimer == nil { startRevealPollTimer() }
        } else {
            revealPollTimer?.invalidate()
            revealPollTimer = nil
        }

        // Only on a change: this runs on every poll tick, and each call restarts the reveal animation.
        if edgeReveal.isRevealed != wasRevealed {
            if edgeReveal.isRevealed { overlayWindow?.raiseAbovePages() }  // the panel is drawn in the overlay
            root.setRevealVisible(edgeReveal.isRevealed, animated: true)
        }
    }

    private func startRevealPollTimer() {
        revealPollTimer?.invalidate()
        let pollTimer = Timer(timeInterval: 0.05, repeats: true) { [weak self] _ in
            guard let self else { return }
            self.runEdgeRevealUpdate(pointerX: self.pointerXInWindow())
        }
        revealPollTimer = pollTimer
        RunLoop.main.add(pollTimer, forMode: .common)
    }

    private func scheduleRevealHide(_ deadline: Double) {
        revealHideTimer?.invalidate()
        let fireDate = Date(timeIntervalSinceNow: deadline - CACurrentMediaTime())
        revealHideTimer = Timer(fire: fireDate, interval: 0, repeats: false) { [weak self] _ in
            self?.onRevealHideTimer()
        }
        RunLoop.main.add(revealHideTimer!, forMode: .common)
    }

    private func onRevealHideTimer() {
        // Sample real pointer position instead of passing nil
        runEdgeRevealUpdate(pointerX: pointerXInWindow())
    }

    /// The pointer's x in this window's content view, or nil when it is outside the window (or another app's
    /// window is in front of it there).
    private func pointerXInWindow(screenPoint: NSPoint? = nil, ownWindowsOnly: Bool = false) -> Double? {
        guard let window, let content = window.contentView else { return nil }
        #if BRICK_SMOKE
        // A test copy runs in the background, behind whatever else is on screen, so other apps' windows would cover
        // the simulated pointer: only Brick's own windows (pages, overlay, Peek) decide what is in front.
        if screenPoint == nil, let fake = smokePointer { return pointerXInWindow(screenPoint: fake, ownWindowsOnly: true) }
        #endif
        let screen = screenPoint ?? NSEvent.mouseLocation
        let point = screenPoint.map { window.convertPoint(fromScreen: $0) } ?? window.mouseLocationOutsideOfEventStream
        let number = ownWindowsOnly
            ? (NSWindow.windowNumbers(options: [])?.first { n in
                NSApp.window(withWindowNumber: n.intValue).map { $0.isVisible && $0.frame.contains(screen) } ?? false
              }?.intValue ?? 0)
            : NSWindow.windowNumber(at: screen, belowWindowWithWindowNumber: 0)
        guard content.bounds.contains(point) else {
            // Just outside the window on the sidebar's side, over the desktop: counts as the edge, so moving the
            // pointer to the window's edge doesn't have to stop inside a few points.
            let outside = root.side == .left ? -point.x : point.x - content.bounds.width
            guard outside > 0, outside <= Self.outsideRevealMargin, point.y >= 0, point.y <= content.bounds.height,
                  isDesktopWindow(number) else { return nil }
            return root.side == .left ? 0 : Double(content.bounds.width)
        }
        var front = NSApp.window(withWindowNumber: number)
        while let w = front, w !== window { front = w.parent }  // a page, overlay or Peek window belongs to this one
        return front === window ? Double(point.x) : nil
    }

    /// How far outside the window (sidebar side) the pointer still reveals the panel when it is over the desktop.
    static let outsideRevealMargin: CGFloat = 12

    /// Whether a window number is the desktop (wallpaper or icons), which sits below every normal window.
    private func isDesktopWindow(_ number: Int) -> Bool {
        if NSApp.window(withWindowNumber: number) != nil { return false }
        guard let info = (CGWindowListCopyWindowInfo([.optionIncludingWindow], CGWindowID(number)) as? [[String: Any]])?.first,
              let layer = info[kCGWindowLayer as String] as? Int else { return false }
        return layer < 0
    }

    /// A visible window the person can use. The engine's click-through holders (the dialog host over a page, the
    /// extension popup anchor) stay shown, empty, once used; only what they hold counts.
    private func hasVisiblePopup(_ child: NSWindow) -> Bool {
        guard child.isVisible else { return false }
        if !child.ignoresMouseEvents { return true }
        return (child.childWindows ?? []).contains { hasVisiblePopup($0) }
    }

    private func hasVisibleChildWindow(_ window: NSWindow) -> Bool {
        // Check sheets
        for child in window.sheets {
            if child.isVisible && child != window { return true }
        }
        // Check child windows
        // The page overlay is part of this window, not a popup.
        for child in (window.childWindows ?? []) where !(child is PageOverlayWindow) {
            if hasVisiblePopup(child) { return true }
        }
        // Check Popover windows
        for appWindow in NSApp.windows {
            if appWindow.className.contains("Popover"), appWindow.isVisible {
                return true
            }
        }
        return false
    }

    private func updateThemeColor() {
        root.themeBackgroundColor = NSColor(
            red: session.currentSpace.theme.top.r,
            green: session.currentSpace.theme.top.g,
            blue: session.currentSpace.theme.top.b,
            alpha: 1.0
        )
        root.panelTheme = session.currentSpace.theme
    }
}

/// Manual layout: sidebar | 8pt gutter | rounded web card.
final class RootView: NSView {
    var background: NSView?
    var sidebar: NSView?
    var webCard: NSView?
    var findBar: NSView?
    /// The overlay window's root, which hosts the floating sidebar panel while it is revealed (the page would
    /// otherwise cover it).
    var overlayRoot: NSView?
    /// The toggle that stays on screen while the sidebar is collapsed. While it is open, the
    /// sidebar's own toolbar row carries the same button, in line with back/forward/reload.
    var sidebarToggle: NSView?
    var toggleFrame = NSRect(x: 78, y: 0, width: 28, height: 28)
    /// Height of the top bar row (the traffic lights' row).
    var chromeHeight: CGFloat = 32
    /// A page is in full screen: the card fills the view, with no sidebar, panel or traffic lights.
    var pageFullscreen = false { didSet { needsLayout = true } }

    static let panelInset: CGFloat = 16
    private var panelLights: PanelLights?

    /// Draws stand-in traffic lights inside the floating panel (the real ones can't be moved off their spot).
    private func showPanelLights(in panel: NSRect, alpha: Double) {
        guard side == .left else { return }
        let host: NSView = sidebar?.superview ?? self  // the panel's parent: this view, or the overlay
        if panelLights == nil {
            let lights = PanelLights()
            host.addSubview(lights, positioned: .above, relativeTo: sidebar)
            panelLights = lights
        }
        guard let lights = panelLights else { return }
        if lights.superview !== host {
            lights.removeFromSuperview()
            host.addSubview(lights, positioned: .above, relativeTo: sidebar)
        } else if let sidebar, (host.subviews.firstIndex(of: lights) ?? 0) < (host.subviews.firstIndex(of: sidebar) ?? 0) {
            lights.removeFromSuperview()
            host.addSubview(lights, positioned: .above, relativeTo: sidebar)
        }
        lights.isHidden = false
        lights.alphaValue = alpha
        // Centred on the toolbar row, which is chromeHeight tall at the panel's top.
        lights.frame = NSRect(x: panel.minX + 14, y: panel.minY + chromeHeight / 2 - lights.height / 2,
                              width: lights.width, height: lights.height)
    }

    private func hidePanelLights() { panelLights?.isHidden = true }

    /// Which window edge the sidebar is on; changing it slides everything across (blend 0 -> 1).
    private(set) var side: SidebarSide = .left
    private var previousSide: SidebarSide = .left
    private var sideBlend: CGFloat = 1
    private var sideAnimationStart: CFTimeInterval?
    /// Right edge of the traffic lights (the window drag zone starts after it).
    var lightsMaxX: CGFloat = 70

    func setSide(_ new: SidebarSide, animated: Bool) {
        guard new != side else { return }
        previousSide = side
        side = new
        updatePanelCorners()
        guard animated, window != nil else {
            sideBlend = 1
            needsLayout = true
            return
        }
        sideBlend = 0
        sideAnimationStart = CACurrentMediaTime()
        startAnimating()
    }

    /// 1 = sidebar fully shown, 0 = hidden, in between while it animates.
    private(set) var sidebarProgress: CGFloat = 1
    private var animation: (from: CGFloat, to: CGFloat, start: CFTimeInterval)?
    private var displayLink: CADisplayLink?
    private let animationDuration: CFTimeInterval = 0.28

    /// 0…1 progress of the edge-reveal panel animation.
    private(set) var revealProgress: CGFloat = 0
    private var revealAnimation: (from: CGFloat, to: CGFloat, start: CFTimeInterval)?
    /// Flag to keep sidebar at x=0 during pinFromReveal animation.
    private var pinningFromReveal = false
    /// Direction of the current reveal animation (for duration/easing selection).
    private var revealDirection: Direction?
    private enum Direction { case show, hide }

    /// Background view for the edge-reveal panel with gradient and shadow.
    var panelBackground: NSView?

    /// Background color for the edge-reveal panel, derived from the current Space's theme.
    var themeBackgroundColor: NSColor? = NSColor(red: 0.15, green: 0.14, blue: 0.18, alpha: 1.0)
    /// Current space theme for the panel background gradient.
    var panelTheme: SpaceTheme?

    func setSidebarVisible(_ visible: Bool, animated: Bool) {
        let target: CGFloat = visible ? 1 : 0
        guard animated, window != nil else {
            displayLink?.invalidate(); displayLink = nil; animation = nil
            sidebarProgress = target
            needsLayout = true
            return
        }
        animation = (sidebarProgress, target, CACurrentMediaTime())
        startAnimating()
    }

    /// Show or hide the edge-reveal floating panel.
    func setRevealVisible(_ visible: Bool, animated: Bool) {
        let target: CGFloat = visible ? 1 : 0
        revealDirection = visible ? .show : .hide
        guard animated, window != nil else {
            revealProgress = target
            needsLayout = true
            return
        }
        revealAnimation = (revealProgress, target, CACurrentMediaTime())
        startAnimating()
    }

    /// Drives the animations from a display link, with a timer behind it: macOS pauses display links while the window
    /// can't be seen (covered by other windows, on a sleeping display), and a collapse left unfinished meant the edge
    /// reveal (which waits for progress 0) never opened until the window was seen again.
    private func startAnimating() {
        if displayLink == nil {
            displayLink = self.displayLink(target: self, selector: #selector(animationStep(_:)))
            displayLink?.add(to: .main, forMode: .common)
        }
        animationBackstop?.cancel()
        let backstop = DispatchWorkItem { [weak self] in
            guard let self, self.advanceAnimations(now: CACurrentMediaTime()) else { return }
            self.displayLink?.invalidate(); self.displayLink = nil
        }
        animationBackstop = backstop
        // Longer than the longest animation (0.28 s), so it only finishes what the display link didn't.
        DispatchQueue.main.asyncAfter(deadline: .now() + animationDuration + 0.15, execute: backstop)
    }
    private var animationBackstop: DispatchWorkItem?

    @objc private func animationStep(_ link: CADisplayLink) {
        if advanceAnimations(now: CACurrentMediaTime()) {
            link.invalidate(); displayLink = nil
            animationBackstop?.cancel(); animationBackstop = nil
        }
    }

    /// Moves every running animation to `now` and lays out; true when all of them have finished.
    private func advanceAnimations(now: CFTimeInterval) -> Bool {
        var sidebarDone = true
        var revealDone = true
        var sideDone = true

        if let start = sideAnimationStart {
            let t = min(1, (now - start) / animationDuration)
            sideBlend = CGFloat(t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2)
            if t >= 1 { sideAnimationStart = nil; sideBlend = 1 } else { sideDone = false }
        }

        // Sidebar animation
        if let a = animation {
            let t = min(1, (now - a.start) / animationDuration)
            let eased = t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2  // ease in-out
            sidebarProgress = a.from + (a.to - a.from) * CGFloat(eased)
            if t >= 1 {
                animation = nil
                pinningFromReveal = false
            } else {
                sidebarDone = false
            }
        }

        // Reveal animation with direction-dependent duration and easing
        if let a = revealAnimation {
            let duration: CFTimeInterval
            let easing: (CGFloat) -> CGFloat
            if revealDirection == .show {
                // 0.22s ease-out: 1 - pow(1 - t, 3)
                duration = 0.22
                easing = { t in 1 - pow(1 - t, 3) }
            } else {
                // 0.18s ease-in: t * t * t
                duration = 0.18
                easing = { t in t * t * t }
            }
            let t = min(1, (now - a.start) / duration)
            revealProgress = a.from + (a.to - a.from) * CGFloat(easing(t))
            if t >= 1 {
                revealAnimation = nil
                revealDirection = nil
                // Clear pinning flag when reveal animation ends
                if revealProgress == 0 {
                    pinningFromReveal = false
                }
            } else {
                revealDone = false
            }
        }

        needsLayout = true
        layoutSubtreeIfNeeded()
        return sidebarDone && revealDone && sideDone
    }

    // MARK: Pin from reveal

    func pinFromReveal() {
        revealProgress = 0
        revealAnimation = nil
        revealDirection = nil
        pinningFromReveal = true
        needsLayout = true
        layoutSubtreeIfNeeded()

        // Animate sidebarProgress 0→1 like setSidebarVisible
        let target: CGFloat = 1
        guard window != nil else {
            sidebarProgress = target
            return
        }
        animation = (sidebarProgress, target, CACurrentMediaTime())
        startAnimating()
    }

    var sidebarWidth = CGFloat(BrickSettings.defaultSidebarWidth) { didSet { if sidebarWidth != oldValue { needsLayout = true } } }
    let inset: CGFloat = 8
    /// The strip along the docked sidebar's inner edge that resizes it.
    var resizeHandle: SidebarResizeHandle? {
        didSet { oldValue?.removeFromSuperview(); if let resizeHandle { addSubview(resizeHandle) } }
    }

    override var isFlipped: Bool { true }

    override func layout() {
        super.layout()
        background?.frame = bounds
        let p = sidebarProgress
        let rp = revealProgress
        let sidebarCollapsed = p == 0

        /// Frames for a given progress, blended between the previous and current side while the side animates.
        // The page keeps its frame (the margin around it) whether or not the sidebar is shown.
        let margin = inset
        func frames(progress: CGFloat) -> ChromeFrames {
            let now = chromeFrames(bounds: bounds, side: side, sidebarWidth: sidebarWidth, progress: progress, inset: margin, revealWidth: 6)
            guard sideBlend < 1 else { return now }
            let before = chromeFrames(bounds: bounds, side: previousSide, sidebarWidth: sidebarWidth, progress: progress, inset: margin, revealWidth: 6)
            func mix(_ a: CGRect, _ b: CGRect) -> CGRect {
                let t = sideBlend
                return CGRect(x: a.minX + (b.minX - a.minX) * t, y: a.minY + (b.minY - a.minY) * t,
                              width: a.width + (b.width - a.width) * t, height: a.height + (b.height - a.height) * t)
            }
            return ChromeFrames(sidebar: mix(before.sidebar, now.sidebar), card: mix(before.card, now.card),
                                revealZone: mix(before.revealZone, now.revealZone))
        }

        // Update panel background layer colors from current theme
        updatePanelBackground()

        // Edge-reveal panel: shown when sidebar is collapsed and revealProgress > 0.
        if rp > 0 && sidebarCollapsed {
            moveSidebarPanel(toOverlay: true)
            // A floating panel over the page, 16pt from the window's top, bottom and sidebar edge.
            var panelFrame = frames(progress: rp).sidebar.insetBy(dx: 0, dy: Self.panelInset)
            panelFrame.origin.x += (side == .left ? Self.panelInset : -Self.panelInset) * rp
            sidebar?.frame = panelFrame
            sidebar?.layer?.cornerRadius = 12
            sidebar?.layer?.masksToBounds = true
            showPanelLights(in: panelFrame, alpha: Double(rp))
            sidebar?.isHidden = false
            sidebar?.alphaValue = Double(rp)

            // Panel background: same frame, sits below sidebar in z-order
            panelBackground?.frame = panelFrame
            updatePanelBackground()
            panelBackground?.isHidden = false
            panelBackground?.alphaValue = Double(rp)

            // Z-order: move sidebar above findBar and below sidebarToggle
            // Only reorder when the order actually needs to change
            if overlayRoot == nil { reorderSubviewsForReveal() }
        } else if pinningFromReveal {
            moveSidebarPanel(toOverlay: true)
            // During pinFromReveal: sidebar stays at its edge, alpha=1, no shadow/corner/background
            sidebar?.frame = frames(progress: 1).sidebar
            sidebar?.isHidden = false
            sidebar?.alphaValue = 1
            sidebar?.layer?.shadowColor = nil
            sidebar?.layer?.shadowOpacity = 0
            sidebar?.layer?.cornerRadius = 0
            sidebar?.layer?.backgroundColor = nil

            // Panel background hidden during pin animation
            panelBackground?.isHidden = true

            // Z-order: sidebar above findBar, below toggle
            if overlayRoot == nil { reorderSubviewsForReveal() }
        } else {
            moveSidebarPanel(toOverlay: false)
            // Normal sidebar layout.
            sidebar?.layer?.shadowColor = nil
            sidebar?.layer?.shadowOpacity = 0
            sidebar?.layer?.cornerRadius = 0
            sidebar?.layer?.backgroundColor = nil
            sidebar?.frame = frames(progress: p).sidebar
            sidebar?.isHidden = p == 0
            sidebar?.alphaValue = 1

            // Panel background hidden when not revealed
            panelBackground?.isHidden = true

            // Z-order: move sidebar back below webCard (normal order)
            if let sidebar = sidebar, let webCard = webCard, sidebar.superview === self {
                let sidebarIdx = self.subviews.firstIndex(of: sidebar) ?? -1
                let webCardIdx = self.subviews.firstIndex(of: webCard) ?? -1
                if sidebarIdx > webCardIdx {
                    // sidebar is currently above webCard; move it below webCard
                    sidebar.removeFromSuperview()
                    self.addSubview(sidebar, positioned: .below, relativeTo: webCard)
                }
            }
        }

        // Collapsed means chrome-free (⌘S or the edge panel bring it back): no floating toggle bar.
        sidebarToggle?.isHidden = true

        // The real traffic lights belong to the docked sidebar. In the floating panel (left side) stand-in lights
        // are drawn inside it, so they can sit with the panel's own inset.
        if !(rp > 0 && p == 0 && side == .left) { hidePanelLights() }
        let lightsAlpha = p
        for kind in [NSWindow.ButtonType.closeButton, .miniaturizeButton, .zoomButton] {
            guard let button = window?.standardWindowButton(kind) else { continue }
            button.alphaValue = lightsAlpha
            button.isHidden = lightsAlpha == 0
        }
        // The page starts below the traffic lights: with the sidebar hidden (they float over the top-left),
        // and always when the sidebar is on the right (the strip above the page is the window's top bar).
        let card = frames(progress: p).card
        // Right-hand sidebar: the strip above the page holds the traffic lights (collapsed: just the frame).
        let top = side == .right ? margin + (34 - margin) * p : margin
        webCard?.frame = NSRect(x: card.minX, y: top, width: card.width, height: bounds.height - top - margin)
        if pageFullscreen {
            sidebar?.isHidden = true
            panelBackground?.isHidden = true
            hidePanelLights()
            for kind in [NSWindow.ButtonType.closeButton, .miniaturizeButton, .zoomButton] {
                window?.standardWindowButton(kind)?.isHidden = true
            }
            webCard?.frame = bounds
        }
        if let find = findBar, let card = webCard {
            let width = min(360, card.frame.width - 16)
            find.frame = NSRect(x: card.frame.maxX - width - 12, y: card.frame.minY + 10, width: width, height: 40)
        }
        layoutResizeHandle(sidebarFrame: frames(progress: p).sidebar,
                           docked: p == 1 && rp == 0 && !pinningFromReveal && !pageFullscreen && sideBlend >= 1)
    }

    /// Mostly inside the sidebar (the page's own edge and scroll bar stay the page's), below the toolbar row, and
    /// always on top so the page's view can't take its clicks.
    private func layoutResizeHandle(sidebarFrame: CGRect, docked: Bool) {
        guard let handle = resizeHandle else { return }
        handle.isHidden = !docked
        guard docked else { return }
        let inside: CGFloat = 5, outside: CGFloat = 2
        let x = side == .left ? sidebarFrame.maxX - inside : sidebarFrame.minX - outside
        let top = chromeHeight + 8
        let frame = NSRect(x: x, y: top, width: inside + outside, height: max(0, bounds.height - top))
        if handle.frame != frame { handle.frame = frame; window?.invalidateCursorRects(for: handle) }
        if subviews.last !== handle { addSubview(handle, positioned: .above, relativeTo: nil) }
    }

    /// The revealed floating panel (sidebar, its background and stand-in lights) lives in the overlay window so it is
    /// drawn over the page; the docked sidebar lives in this view.
    private func moveSidebarPanel(toOverlay: Bool) {
        guard let overlay = overlayRoot, let sidebar, let panel = panelBackground else { return }
        if toOverlay {
            for view in [panel, sidebar] where view.superview !== overlay {
                view.removeFromSuperview()
                overlay.addSubview(view)
            }
        } else if sidebar.superview !== self {
            sidebar.removeFromSuperview()
            if let webCard { addSubview(sidebar, positioned: .below, relativeTo: webCard) } else { addSubview(sidebar) }
            panel.removeFromSuperview()
            addSubview(panel, positioned: .above, relativeTo: sidebar)
        }
    }

    /// Reorder subviews for reveal: sidebar above findBar, below sidebarToggle.
    /// Falls back to normal order (sidebar below webCard) when not revealed.
    private func reorderSubviewsForReveal() {
        guard let sidebar = sidebar, let findBar = findBar, let toggle = sidebarToggle,
              sidebar.superview === self, findBar.superview === self, toggle.superview === self else {
            return
        }

        let sidebarIdx = self.subviews.firstIndex(of: sidebar) ?? -1
        let findBarIdx = self.subviews.firstIndex(of: findBar) ?? -1
        let toggleIdx = self.subviews.firstIndex(of: toggle) ?? -1

        // Check if sidebar is in the correct position: above findBar, below toggle
        let inRevealOrder = sidebarIdx > findBarIdx && sidebarIdx < toggleIdx

        if !inRevealOrder {
            // Remove and reinsert at correct position (above findBar, below toggle)
            sidebar.removeFromSuperview()
            self.addSubview(sidebar, positioned: .above, relativeTo: findBar)
        }
        // The panel's background sits directly beneath the sidebar content.
        if let panel = panelBackground, panel.superview === self,
           (subviews.firstIndex(of: panel) ?? 0) != (subviews.firstIndex(of: sidebar) ?? 0) - 1 {
            panel.removeFromSuperview()
            addSubview(panel, positioned: .below, relativeTo: sidebar)
        }
    }

    /// The panel's rounded corners and shadow face the page, whichever side it is on.
    func updatePanelCorners() {
        guard let panel = panelBackground, let gradient = panel.layer?.sublayers?.first as? CAGradientLayer else { return }
        CATransaction.setDisableActions(true)
        gradient.maskedCorners = [.layerMinXMinYCorner, .layerMinXMaxYCorner, .layerMaxXMinYCorner, .layerMaxXMaxYCorner]
        panel.layer?.shadowOffset = CGSize(width: side == .left ? 2 : -2, height: 0)
    }

    /// Update the panel background gradient layer from the current theme.
    private func updatePanelBackground() {
        guard let panel = panelBackground, let layer = panel.layer?.sublayers?.first as? CAGradientLayer, let theme = panelTheme else { return }

        CATransaction.setDisableActions(true)
        layer.frame = panel.bounds
        layer.colors = [
            NSColor(red: theme.top.r, green: theme.top.g, blue: theme.top.b, alpha: 1.0).cgColor,
            NSColor(red: theme.bottom.r, green: theme.bottom.g, blue: theme.bottom.b, alpha: 1.0).cgColor
        ]
    }
}

struct EmptyStateView: View {
    var newTab: () -> Void
    var body: some View {
        VStack(spacing: 12) {
            Image(nsImage: NSApp.applicationIconImage)
                .resizable().frame(width: 96, height: 96)
            Text("Nothing open").font(.title3.weight(.semibold))
            Button("New Tab  ⌘T", action: newTab)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}


/// Translucent circle with an arrow that follows a page-swipe gesture at the page's edge.
final class SwipeIndicator: NSView {
    private let icon = NSImageView()
    private let size: CGFloat = 40

    override init(frame: NSRect) {
        super.init(frame: frame)
        wantsLayer = true
        layer?.cornerRadius = size / 2
        layer?.backgroundColor = NSColor.black.withAlphaComponent(0.55).cgColor
        icon.contentTintColor = .white
        icon.frame = NSRect(x: 8, y: 8, width: size - 16, height: size - 16)
        addSubview(icon)
        alphaValue = 0
        isHidden = true
    }

    required init?(coder: NSCoder) { fatalError() }
    override func hitTest(_ point: NSPoint) -> NSView? { nil }

    func update(progress: Double, back: Bool, in card: NSRect) {
        icon.image = NSImage(systemSymbolName: back ? "arrow.left" : "arrow.right", accessibilityDescription: nil)
        let travel = CGFloat(progress) * 16
        let x = back ? card.minX + 4 + travel : card.maxX - size - 4 - travel
        frame = NSRect(x: x, y: card.midY - size / 2, width: size, height: size)
        isHidden = false
        alphaValue = CGFloat(progress)
    }

    func hide() {
        NSAnimationContext.runAnimationGroup({ ctx in
            ctx.duration = 0.2
            animator().alphaValue = 0
        }, completionHandler: { [weak self] in
            if self?.alphaValue == 0 { self?.isHidden = true }
        })
    }
}


/// Three stand-in traffic lights for the floating sidebar panel.
final class PanelLights: NSView {
    let width: CGFloat = 52
    let height: CGFloat = 12
    private let kinds: [(NSColor, Selector)] = [
        (NSColor(srgbRed: 1.00, green: 0.37, blue: 0.34, alpha: 1), #selector(closeWindow)),
        (NSColor(srgbRed: 1.00, green: 0.74, blue: 0.18, alpha: 1), #selector(minimizeWindow)),
        (NSColor(srgbRed: 0.16, green: 0.78, blue: 0.25, alpha: 1), #selector(zoomWindow)),
    ]

    override init(frame: NSRect) {
        super.init(frame: frame)
        for (i, kind) in kinds.enumerated() {
            let button = NSButton(frame: NSRect(x: CGFloat(i) * 20, y: 0, width: 12, height: 12))
            button.title = ""
            button.isBordered = false
            button.wantsLayer = true
            button.layer?.backgroundColor = kind.0.cgColor
            button.layer?.cornerRadius = 6
            button.target = self
            button.action = kind.1
            addSubview(button)
        }
    }
    required init?(coder: NSCoder) { fatalError() }

    /// The Brick window these lights stand in for. In the revealed panel they live in the overlay window, a child of
    /// the Brick window that can't close, minimize or zoom itself (it would only beep).
    private var browserWindow: NSWindow? { window?.parent ?? window }

    /// Logs (BrickGestureDebug) what the window did a moment after a light was pressed.
    private func logAfterPress(_ name: String, _ target: NSWindow) {
        guard MainWindowController.gestureDebug else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) { [weak target] in
            MainWindowController.gestureLog("panel light \(name): window visible=\(target?.isVisible == true ? 1 : 0) minimized=\(target?.isMiniaturized == true ? 1 : 0)")
        }
    }

    // performClose / performMiniaturize act as a click on the window's own button, and macOS refuses them (silently or
    // with a beep) while that button is hidden or covered, which it always is while these stand-ins show. So the
    // window is asked directly: its delegate still gets its say before closing.
    @objc private func closeWindow() {
        guard let target = browserWindow else { return }
        if target.delegate?.windowShouldClose?(target) ?? true { target.close() }
        logAfterPress("close", target)
    }
    @objc private func minimizeWindow() {
        guard let target = browserWindow else { return }
        // miniaturize also refuses while the minimize button is hidden: show it for the moment at 1% opacity (enough
        // for macOS, too faint to see). It doesn't need the button to be clickable, unlike performMiniaturize.
        let button = target.standardWindowButton(.miniaturizeButton)
        let (wasHidden, alpha) = (button?.isHidden ?? false, button?.alphaValue ?? 1)
        button?.isHidden = false
        button?.alphaValue = max(alpha, 0.01)
        target.miniaturize(nil)
        button?.isHidden = wasHidden
        button?.alphaValue = alpha
        logAfterPress("minimize", target)
    }
    @objc private func zoomWindow() { browserWindow?.performZoom(nil) }
}

#if BRICK_SMOKE
/// What the "overlays" smoke scenario inspects (SmokeScenario.swift).
extension MainWindowController {
    /// "drag-areas" scenario: what a mouse-down at a point (window coordinates, measured from the top) would do.
    func smokeDragArea(x: CGFloat, fromTop: CGFloat) -> String {
        dragArea(at: NSPoint(x: x, y: root.bounds.height - fromTop)).rawValue
    }

    /// The space header's frame in window coordinates (y measured from the top), if it is in the main window.
    func smokeHeaderFrame() -> NSRect? {
        guard let window, let frame = SpaceHeaderDragMarker.frames(in: window).first else { return nil }
        return NSRect(x: frame.minX, y: root.bounds.height - frame.maxY, width: frame.width, height: frame.height)
    }

    /// Window content size, for picking points in the margins.
    var smokeRootSize: NSSize { root.bounds.size }
    var smokeCardFrame: NSRect? { root.webCard?.frame }

    /// Whether the overlay window is in front of the Brick window's contents (it is a child window, always above).
    func smokeOverlayAbovePage() -> Bool { overlayWindow?.parent === window }

    func smokeFocusPage() { shownTab?.focusPage() }

    /// Collapsed-sidebar diagnostics: who would get the pointer at the left edge and in the strip above the page,
    /// and what the edge-reveal logic makes of the edge.
    func smokeCollapsedReport() -> [String] {
        guard let window else { return ["no window"] }
        func owner(_ p: NSPoint) -> String {
            let n = NSWindow.windowNumber(at: p, belowWindowWithWindowNumber: 0)
            guard let w = NSApp.window(withWindowNumber: n) else { return "none(\(n))" }
            if w === window { return "main" }
            if w === overlayWindow { return "overlay(ignores=\(w.ignoresMouseEvents ? 1 : 0))" }
            return String(describing: type(of: w))
        }
        let content = window.contentView!.bounds
        func screen(_ x: CGFloat, fromTop: CGFloat) -> NSPoint {
            window.convertPoint(toScreen: NSPoint(x: x, y: content.height - fromTop))
        }
        let edge = screen(3, fromTop: content.height / 2)
        let strip = screen(content.width / 2, fromTop: 4)
        let pageTop = screen(content.width / 2, fromTop: 16)
        var lines = ["collapsed visible=\(sidebarVisible ? 1 : 0) progress=\(root.sidebarProgress) reveal=\(root.revealProgress) poll=\(revealPollTimer != nil ? 1 : 0) revealed=\(edgeReveal.isRevealed ? 1 : 0) holdOpen=\(mouseDownInside ? "mouseDown " : "")\(menuTracking ? "menu " : "")\(hasVisibleChildWindow(window) ? "child" : "")"]
        lines.append("edge owner=\(owner(edge)) x=\(pointerXInWindow(screenPoint: edge).map { String($0) } ?? "nil")")
        lines.append("strip owner=\(owner(strip)) pageTop owner=\(owner(pageTop))")
        lines.append("overlay frames=\(overlayWindow?.currentInteractiveFrames().map { NSStringFromRect($0) } ?? [])")
        if let sidebar = root.sidebar, let overlay = overlayWindow {
            let overlayAbove = smokeOverlayAbovePage()
            lines.append("panel inOverlay=\(sidebar.window === overlay ? 1 : 0) frame=\(NSStringFromRect(sidebar.frame)) hidden=\(sidebar.isHidden ? 1 : 0) alpha=\(sidebar.alphaValue) overlayVisible=\(overlay.isVisible ? 1 : 0) overlayAbovePage=\(overlayAbove ? 1 : 0)")
            // The stand-in traffic lights: who gets a click on each, and which view inside that window.
            if let lights = overlay.root.subviews.first(where: { $0 is PanelLights }) as? PanelLights {
                lines.append("lights hidden=\(lights.isHidden ? 1 : 0) frame=\(NSStringFromRect(lights.frame)) overlayIgnoresMouse=\(overlay.ignoresMouseEvents ? 1 : 0)")
                for (name, button) in zip(["close", "minimize", "zoom"], lights.subviews) {
                    let center = button.convert(NSPoint(x: button.bounds.midX, y: button.bounds.midY), to: nil)
                    let onScreen = overlay.convertPoint(toScreen: center)
                    // hitTest takes the point in the receiver's superview: for the content view, window coordinates.
                    let hit = overlay.contentView?.hitTest(center)
                    let mainPoint = window.convertPoint(fromScreen: onScreen)
                    lines.append("light \(name) owner=\(owner(onScreen)) overlayHit=\(hit.map { String(describing: type(of: $0)) } ?? "nil") hitIsButton=\(hit === button ? 1 : 0) mainDragArea=\(dragArea(at: mainPoint).rawValue)")
                }
            } else {
                lines.append("lights none in overlay")
            }
        }
        return lines
    }

    var smokeSidebarVisible: Bool { sidebarVisible }

    /// Clicks a stand-in traffic light in the revealed panel (0 close, 1 minimize, 2 zoom) with mouse events sent to
    /// the overlay window, as a real click there would arrive.
    func smokeClickPanelLight(_ index: Int) -> String {
        guard let overlay = overlayWindow,
              let lights = overlay.root.subviews.first(where: { $0 is PanelLights }), !lights.isHidden,
              index < lights.subviews.count else { return "no lights" }
        let button = lights.subviews[index]
        let point = button.convert(NSPoint(x: button.bounds.midX, y: button.bounds.midY), to: nil)
        func event(_ type: NSEvent.EventType) -> NSEvent? {
            NSEvent.mouseEvent(with: type, location: point, modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime,
                               windowNumber: overlay.windowNumber, context: nil, eventNumber: 0,
                               clickCount: 1, pressure: type == .leftMouseDown ? 1 : 0)
        }
        guard let down = event(.leftMouseDown), let up = event(.leftMouseUp) else { return "no event" }
        // The mouse-up waits in the queue: a button's mouse tracking after the mouse-down reads it from there.
        NSApp.postEvent(up, atStart: false)
        NSApp.sendEvent(down)
        return "clicked"
    }

    /// Page full screen: Brick's state, the window's, the card's size, and which windows are on screen.
    func smokeFullscreenReport() -> String {
        guard let window, let content = window.contentView else { return "no window" }
        let visible = NSApp.windows.filter { $0.isVisible && $0.alphaValue > 0 }.map { String(describing: type(of: $0)) }
        return "page=\(fullscreenTab != nil ? 1 : 0) window=\(window.styleMask.contains(.fullScreen) ? 1 : 0) "
            + "card=\(Int(webCard.frame.width))x\(Int(webCard.frame.height)) content=\(Int(content.bounds.width))x\(Int(content.bounds.height)) "
            + "windows=\(visible.joined(separator: ","))"
    }

    /// Presses Esc in the window, through the app's event queue (so key monitors see it).
    func smokePressEscape() {
        guard let window, let e = NSEvent.keyEvent(with: .keyDown, location: .zero, modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime,
                                                   windowNumber: window.windowNumber, context: nil, characters: "\u{1b}",
                                                   charactersIgnoringModifiers: "\u{1b}", isARepeat: false, keyCode: 53) else { return }
        window.makeKey()
        NSApp.postEvent(e, atStart: false)
    }

    var smokeWindowMiniaturized: Bool { window?.isMiniaturized ?? false }
    var smokeWindowVisible: Bool { window?.isVisible ?? false }
    func smokeDeminiaturize() { window?.deminiaturize(nil) }

    /// Puts the edge-reveal logic's pointer at window x (nil: the real pointer) and runs an update.
    func smokeEdgeHover(x: CGFloat?) {
        guard let window, let content = window.contentView else { return }
        smokePointer = x.map { window.convertPoint(toScreen: NSPoint(x: $0, y: content.bounds.height / 2)) }
        runEdgeRevealUpdate(pointerX: pointerXInWindow())
    }

    /// Posts a two-finger trackpad swipe at window x (dx < 0: fingers moving left, next space) through the app's event
    /// queue and gesture monitor; the window is whichever is under that point (main, page or overlay).
    func smokeTrackpadSwipe(x: CGFloat, dx: Int32, momentum: Int = 0) {
        guard let window, let content = window.contentView else { return }
        let screen = window.convertPoint(toScreen: NSPoint(x: x, y: content.bounds.height / 2))
        let primary = NSScreen.screens.first?.frame.height ?? 0
        let cgPoint = CGPoint(x: screen.x, y: primary - screen.y)
        // The window the window server delivers to: the frontmost of ours under the point that takes mouse events.
        var routed = 0
        let info = (CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as? [[String: Any]]) ?? []
        for w in info {
            guard let n = w[kCGWindowNumber as String] as? Int, let b = w[kCGWindowBounds as String] as? [String: CGFloat],
                  CGRect(x: b["X"] ?? 0, y: b["Y"] ?? 0, width: b["Width"] ?? 0, height: b["Height"] ?? 0).contains(cgPoint),
                  let ours = NSApp.window(withWindowNumber: n), !ours.ignoresMouseEvents else { continue }
            routed = n; break
        }
        // phase: 1 began, 2 changed, 4 ended; then `momentum` events coasting on (momentum phase 1 begin, 2 continue,
        // 3 end), as a trackpad sends after the fingers lift.
        var steps: [(phase: Int64, momentum: Int64, dx: Int32)] = [(1, 0, dx), (2, 0, dx), (2, 0, dx), (2, 0, dx), (2, 0, dx), (4, 0, 0)]
        for m in 0..<momentum {
            steps.append((0, m == 0 ? 1 : (m == momentum - 1 ? 3 : 2), m == momentum - 1 ? 0 : max(1, dx / 2)))
        }
        for (i, step) in steps.enumerated() {
            DispatchQueue.main.asyncAfter(deadline: .now() + Double(i) * 0.02) {
                guard let e = CGEvent(scrollWheelEvent2Source: nil, units: .pixel, wheelCount: 2,
                                      wheel1: 0, wheel2: step.dx, wheel3: 0) else { return }
                e.location = cgPoint
                e.setIntegerValueField(.scrollWheelEventIsContinuous, value: 1)
                e.setIntegerValueField(.scrollWheelEventScrollPhase, value: step.phase)
                e.setIntegerValueField(.scrollWheelEventMomentumPhase, value: step.momentum)
                e.setIntegerValueField(CGEventField(rawValue: 51)!, value: Int64(routed))  // the window it is delivered to
                if let ns = NSEvent(cgEvent: e) { NSApp.postEvent(ns, atStart: false) }
            }
        }
    }

    func smokeFindVisible() -> Bool { !findHost.isHidden && findHost.window != nil }

    /// "overlay", "root" or "webCard": where a toast shown now is hosted.
    func smokeToastHost() -> String {
        showToast("Smoke")
        if cardMirror.subviews.contains(where: { $0 is MessageToast }) { return "overlay" }
        if webCard.subviews.contains(where: { $0 is MessageToast }) { return "webCard" }
        return "root"
    }

    func smokeForceReveal(_ visible: Bool) {
        root.setRevealVisible(visible, animated: false)
        root.layoutSubtreeIfNeeded()
    }

    /// The floating panel is drawn over the page: in the overlay window, which is above the page.
    func smokeRevealPanelAbovePage() -> Bool {
        return root.sidebar?.window === overlayWindow && smokeOverlayAbovePage()
    }

    /// Whether the overlay would take the mouse at the page centre / the find bar centre.
    func smokeOverlayAccepts(findBar: Bool) -> Bool {
        let point = findBar ? CGPoint(x: findHost.frame.midX, y: findHost.frame.midY)
                            : CGPoint(x: webCard.frame.midX, y: webCard.frame.midY)
        guard let overlay = overlayWindow else { return findBar && smokeFindVisible() }
        return overlayAcceptsMouse(at: point, interactiveFrames: overlay.currentInteractiveFrames())
    }

    func smokeToggleSidebar() { toggleSidebar() }

    var smokePanes: [BKTab] { shownPanes }
    var smokeFocusedPaneIndex: Int? { session.selectedRowID.flatMap { store.item($0)?.splitData?.focusedIndex } }
    var smokePeekTab: BKTab? { peek?.tab }
    var smokePeekTitle: String { peek?.title ?? "" }
    var smokeOverlayWindow: NSWindow? { overlayWindow }

    /// A left mouse-down in the middle of a pane's card region, sent through the normal event path so the pane-focus
    /// monitor sees it.
    func smokeClick(pane index: Int) {
        guard shownPanes.indices.contains(index), let window else { return }
        let frame = paneOverlay.paneFrames.indices.contains(index) ? paneOverlay.paneFrames[index] : webCard.bounds
        let location = webCard.convert(NSPoint(x: frame.midX, y: frame.midY), to: nil)
        guard let event = NSEvent.mouseEvent(with: .leftMouseDown, location: location, modifierFlags: [],
                                             timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: window.windowNumber,
                                             context: nil, eventNumber: 0, clickCount: 1, pressure: 1) else { return }
        NSApp.sendEvent(event)
    }

    func smokeShowPeek(_ url: String, from source: UUID) { showPeek(url, from: source) }
    func smokeExpandPeek() { expandPeek() }
    func smokeClosePeek() { closePeek(animated: false) }
}
#endif
