import AppKit
import BrickEngine
import Combine
import SwiftUI

/// One Brick window: themed background, sidebar, and an inset web card.
final class MainWindowController: NSWindowController, NSWindowDelegate {
    let store: BrowserStore
    let commandBar: CommandBarController
    private let root = RootView()
    private let webCard = NSView()
    private var emptyState: NSView!
    private var shownTab: BKTab?
    private let findModel = FindBarModel()
    private var findHost: NSHostingView<FindBarView>!
    private var edgeReveal = EdgeReveal(panelWidth: 250)
    private var revealHideTimer: Timer?
    private var mouseDownInside = false
    private var menuTracking = false
    private var spaceChangeSubscription: AnyCancellable?

    init(store: BrowserStore) {
        self.store = store
        self.commandBar = CommandBarController(store: store)
        let window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1360, height: 860),
            styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
            backing: .buffered, defer: false)
        window.titlebarAppearsTransparent = true
        window.titleVisibility = .hidden
        // Only the top bar moves the window (see installWindowDrag); dragging a tab must not.
        window.isMovableByWindowBackground = false
        window.minSize = NSSize(width: 640, height: 400)
        window.setFrameAutosaveName("BrickMainWindow")
        window.tabbingMode = .disallowed
        super.init(window: window)
        window.delegate = self
        window.acceptsMouseMovedEvents = true
        buildViews()
        installGestures()
        installWindowDrag()
        installEdgeReveal()
        store.onShowTab = { [weak self] tab in self?.show(tab) }
        spaceChangeSubscription = store.$state.map(\.selectedSpaceID).sink { [weak self] _ in
            self?.updateThemeColor()
        }
    }

    required init?(coder: NSCoder) { fatalError() }

    private func buildViews() {
        root.background = NSHostingView(rootView: ThemeBackground(store: store))
        // Line the toolbar and the sidebar toggle up with the real traffic lights.
        let lights = trafficLightGeometry()
        let toggleSize = SidebarToggleButton.size
        let toggleX = lights.maxX + 4
        root.chromeHeight = lights.centerY * 2
        root.toggleFrame = NSRect(x: toggleX, y: lights.centerY - toggleSize / 2, width: toggleSize, height: toggleSize)
        root.sidebar = NSHostingView(rootView: SidebarView(
            store: store,
            chromeHeight: lights.centerY * 2,
            lightsInset: toggleX,
            toggleSidebar: { [weak self] in self?.toggleSidebar() }
        ) { [weak self] editing in
            self?.openCommandBar(editingCurrentURL: editing)
        })
        root.sidebarToggle = NSHostingView(rootView: SidebarToggleButton(store: store) { [weak self] in
            self?.toggleSidebar()
        })
        root.sidebarToggle?.setValue([], forKey: "safeAreaRegions")  // belt-and-braces; zero inset
        webCard.wantsLayer = true
        webCard.layer?.cornerRadius = 10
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
        root.setSidebarVisible(store.state.sidebarVisible, animated: false)
        root.addSubview(root.background!)
        root.addSubview(root.sidebar!)
        root.addSubview(webCard)
        root.addSubview(findHost)  // above the page's native view
        root.addSubview(root.sidebarToggle!)  // stays visible, beside the traffic lights, when the sidebar is collapsed
        window?.contentView = root
    }

    /// Loads the selected tab. Browser creation needs the view to be in a window,
    /// not for the window to be key, so this must not wait for focus: when macOS
    /// withholds activation (background launch, user busy elsewhere) the page
    /// would otherwise never load.
    func restoreSelection() {
        if shownTab == nil, let id = store.selectedItemID { store.select(id) }
    }

    // MARK: Tab display

    private func show(_ tab: BKTab?) {
        guard tab !== shownTab else { tab?.activate(); return }
        if !findHost.isHidden { closeFind() }
        if let old = shownTab {
            old.deactivate()
            old.view.removeFromSuperview()
        }
        shownTab = tab
        emptyState.isHidden = tab != nil
        guard let tab else { return }
        tab.view.frame = webCard.bounds
        tab.view.autoresizingMask = [.width, .height]
        webCard.addSubview(tab.view)
        tab.activate()
    }

    // MARK: Actions (wired from the main menu)

    func openCommandBar(editingCurrentURL: Bool) {
        guard let window else { return }
        commandBar.show(over: window, editingCurrentURL: editingCurrentURL)
    }

    // MARK: Find in page

    func openFind() {
        guard shownTab != nil else { return }
        findHost.isHidden = false
        root.needsLayout = true
        window?.makeFirstResponder(findHost)
        findModel.focusToken += 1
    }

    func findStep(forward: Bool) {
        guard !findModel.text.isEmpty else { return openFind() }
        shownTab?.find(findModel.text, forward: forward, findNext: true)
    }

    func closeFind() {
        findHost.isHidden = true
        shownTab?.stopFinding()
        if let browserView = shownTab?.view { window?.makeFirstResponder(browserView) }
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

    /// The window moves only when dragged by the top bar: the empty part of the sidebar's toolbar row
    /// and the strip above the page. Everything else, tab rows included, is left alone.
    private func installWindowDrag() {
        dragMonitor = NSEvent.addLocalMonitorForEvents(matching: .leftMouseDown) { [weak self] event in
            guard let self, self.startWindowDrag(event) else { return event }
            return nil
        }
    }

    private func startWindowDrag(_ event: NSEvent) -> Bool {
        guard let window, event.window === window, !window.styleMask.contains(.fullScreen) else { return false }
        let point = event.locationInWindow
        let fromTop = root.bounds.height - point.y
        let progress = root.sidebarProgress
        let sidebarEdge = root.sidebarWidth * progress
        let clearOfControls = root.toggleFrame.maxX + 2  // traffic lights and the toggle
        let inBar: Bool
        if point.x < sidebarEdge {
            // Sidebar toolbar row: between the toggle and back/forward/reload (about 100pt wide).
            inBar = fromTop < root.chromeHeight && point.x > clearOfControls && point.x < sidebarEdge - 100
        } else {
            // The strip above the page (taller when the sidebar is collapsed).
            let cardTop = root.inset + (34 - root.inset) * (1 - progress)
            inBar = fromTop < cardTop && point.x > clearOfControls
        }
        guard inBar else { return false }
        if event.clickCount == 2 { window.performZoom(nil) } else { window.performDrag(with: event) }
        return true
    }

    // MARK: Trackpad gestures

    private var gestureMonitor: Any?
    private var scrollX: CGFloat = 0
    private var scrollY: CGFloat = 0

    /// Arc-style gestures. The monitor never swallows events, so page and sidebar scrolling are unaffected.
    private func installGestures() {
        gestureMonitor = NSEvent.addLocalMonitorForEvents(matching: [.swipe, .scrollWheel]) { [weak self] event in
            self?.handleGesture(event)
            return event
        }
    }

    private func handleGesture(_ event: NSEvent) {
        guard let window, event.window === window, window.isKeyWindow else { return }
        let sidebarEdge = store.state.sidebarVisible ? root.sidebarWidth : 0
        let x = event.locationInWindow.x
        switch event.type {
        case .swipe:
            // Swipe between pages (System Settings → Trackpad), over the page: left = forward, right = back.
            guard x >= sidebarEdge else { return }
            if event.deltaX > 0 { shownTab?.goForward() } else if event.deltaX < 0 { shownTab?.goBack() }
        case .scrollWheel:
            // Two-finger horizontal swipe on the sidebar switches Spaces.
            guard x < sidebarEdge else { return }
            switch event.phase {
            case .began:
                scrollX = 0; scrollY = 0
            case .changed:
                scrollX += event.scrollingDeltaX; scrollY += event.scrollingDeltaY
            case .ended:
                if abs(scrollX) > 90, abs(scrollX) > 2 * abs(scrollY) {
                    store.selectAdjacentSpace(scrollX > 0 ? -1 : 1)
                }
                scrollX = 0; scrollY = 0
            default:
                break
            }
        default:
            break
        }
    }

    func toggleSidebar() {
        edgeReveal = EdgeReveal(panelWidth: 250)
        revealHideTimer?.invalidate()
        store.state.sidebarVisible.toggle()
        root.setSidebarVisible(store.state.sidebarVisible, animated: true)
    }

    // MARK: Edge-reveal floating panel

    private var dragMonitorEdge: Any?
    private var mouseDownMonitor: Any?
    private var mouseUpMonitor: Any?
    private var menuMonitor: Any?

    private func installEdgeReveal() {
        dragMonitorEdge = NSEvent.addLocalMonitorForEvents(matching: .mouseMoved) { [weak self] event in
            self?.handleEdgeReveal(event)
            return nil
        }
        mouseDownMonitor = NSEvent.addLocalMonitorForEvents(matching: [.leftMouseDown, .rightMouseDown]) { [weak self] _ in
            self?.mouseDownInside = false
            return nil
        }
        mouseUpMonitor = NSEvent.addLocalMonitorForEvents(matching: [.leftMouseUp, .rightMouseUp]) { [weak self] _ in
            self?.mouseDownInside = false
            return nil
        }
        menuMonitor = NSEvent.addLocalMonitorForEvents(matching: [.rightMouseDown, .rightMouseUp]) { [weak self] event in
            switch event.type {
            case .rightMouseDown: self?.menuTracking = true
            case .rightMouseUp: self?.menuTracking = false
            default: break
            }
            return nil
        }
    }

    private func handleEdgeReveal(_ event: NSEvent) {
        guard let window, event.window === window, window.isKeyWindow else { return }
        let now = CACurrentMediaTime()
        let point = event.locationInWindow
        let pointerX = point.x
        let canReveal = store.state.sidebarVisible == false
        let suppressHide = mouseDownInside || menuTracking || hasVisibleChildWindow(window)

        edgeReveal.update(pointerX: pointerX, now: now, isEnabled: canReveal, suppressHide: suppressHide, canReveal: canReveal)

        // Track drag-in: button down while pointer is over the panel area.
        if NSEvent.pressedMouseButtons != 0, pointerX >= 0, pointerX <= 250 + 12 {
            mouseDownInside = true
        }

        // Schedule one-shot hide timer if a deadline was set.
        if let deadline = edgeReveal.hideDeadline, now < deadline {
            scheduleRevealHide(deadline)
        }

        root.setRevealVisible(edgeReveal.isRevealed, animated: true)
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
        guard let window else { return }
        let now = CACurrentMediaTime()
        let canReveal = store.state.sidebarVisible == false
        let suppressHide = mouseDownInside || menuTracking || hasVisibleChildWindow(window)

        edgeReveal.update(pointerX: nil, now: now, isEnabled: canReveal, suppressHide: suppressHide, canReveal: canReveal)
        root.setRevealVisible(edgeReveal.isRevealed, animated: true)
    }

    private func hasVisibleChildWindow(_ window: NSWindow) -> Bool {
        for child in window.sheets {
            if child.isVisible && child != window { return true }
        }
        return false
    }

    private func updateThemeColor() {
        root.themeBackgroundColor = NSColor(
            red: store.currentSpace.theme.top.r,
            green: store.currentSpace.theme.top.g,
            blue: store.currentSpace.theme.top.b,
            alpha: 1.0
        )
    }
}

/// Manual layout: sidebar | 8pt gutter | rounded web card.
final class RootView: NSView {
    var background: NSView?
    var sidebar: NSView?
    var webCard: NSView?
    var findBar: NSView?
    /// The toggle that stays on screen while the sidebar is collapsed. While it is open, the
    /// sidebar's own toolbar row carries the same button, in line with back/forward/reload.
    var sidebarToggle: NSView?
    var toggleFrame = NSRect(x: 78, y: 0, width: 28, height: 28)
    /// Height of the top bar row (the traffic lights' row).
    var chromeHeight: CGFloat = 32

    /// 1 = sidebar fully shown, 0 = hidden, in between while it animates.
    private(set) var sidebarProgress: CGFloat = 1
    private var animation: (from: CGFloat, to: CGFloat, start: CFTimeInterval)?
    private var displayLink: CADisplayLink?
    private let animationDuration: CFTimeInterval = 0.28

    /// 0…1 progress of the edge-reveal panel animation.
    private(set) var revealProgress: CGFloat = 0
    private var revealAnimation: (from: CGFloat, to: CGFloat, start: CFTimeInterval)?
    private let revealAnimationDuration: CFTimeInterval = 0.22
    /// Background color for the edge-reveal panel, derived from the current Space's theme.
    var themeBackgroundColor: NSColor? = NSColor(red: 0.15, green: 0.14, blue: 0.18, alpha: 1.0)

    func setSidebarVisible(_ visible: Bool, animated: Bool) {
        let target: CGFloat = visible ? 1 : 0
        guard animated, window != nil else {
            displayLink?.invalidate(); displayLink = nil; animation = nil
            sidebarProgress = target
            needsLayout = true
            return
        }
        animation = (sidebarProgress, target, CACurrentMediaTime())
        if displayLink == nil {
            displayLink = self.displayLink(target: self, selector: #selector(animationStep(_:)))
            displayLink?.add(to: .main, forMode: .common)
        }
    }

    /// Show or hide the edge-reveal floating panel.
    func setRevealVisible(_ visible: Bool, animated: Bool) {
        let target: CGFloat = visible ? 1 : 0
        guard animated, window != nil else {
            revealProgress = target
            needsLayout = true
            return
        }
        revealAnimation = (revealProgress, target, CACurrentMediaTime())
        if displayLink == nil {
            displayLink = self.displayLink(target: self, selector: #selector(animationStep(_:)))
            displayLink?.add(to: .main, forMode: .common)
        }
    }

    @objc private func animationStep(_ link: CADisplayLink) {
        let now = CACurrentMediaTime()
        var sidebarDone = true
        var revealDone = true

        // Sidebar animation
        if let a = animation {
            let t = min(1, (now - a.start) / animationDuration)
            let eased = t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2  // ease in-out
            sidebarProgress = a.from + (a.to - a.from) * CGFloat(eased)
            if t >= 1 { animation = nil } else { sidebarDone = false }
        }

        // Reveal animation
        if let a = revealAnimation {
            let t = min(1, (now - a.start) / revealAnimationDuration)
            let eased = t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2  // ease in-out
            revealProgress = a.from + (a.to - a.from) * CGFloat(eased)
            if t >= 1 { revealAnimation = nil } else { revealDone = false }
        }

        needsLayout = true
        layoutSubtreeIfNeeded()

        if sidebarDone && revealDone {
            link.invalidate(); displayLink = nil
        }
    }

    let sidebarWidth: CGFloat = 250
    let inset: CGFloat = 8

    override var isFlipped: Bool { true }

    override func layout() {
        super.layout()
        background?.frame = bounds
        let p = sidebarProgress
        let sw = sidebarWidth * p
        let rp = revealProgress

        // Edge-reveal panel: shown when sidebar is collapsed and revealProgress > 0.
        if rp > 0 && p == 0 {
            let slideOffset = -sidebarWidth * (1 - rp)
            sidebar?.frame = NSRect(x: slideOffset, y: 0, width: sidebarWidth, height: bounds.height)
            sidebar?.isHidden = false
            sidebar?.alphaValue = Double(rp)
            // Shadow and rounded right corners on the hosting view's layer.
            sidebar?.wantsLayer = true
            sidebar?.layer?.cornerRadius = 12
            sidebar?.layer?.cornerCurve = .continuous
            sidebar?.layer?.masksToBounds = false
            sidebar?.layer?.shadowColor = NSColor.black.cgColor
            sidebar?.layer?.shadowOpacity = 0.15
            sidebar?.layer?.shadowRadius = 8
            sidebar?.layer?.shadowOffset = CGSize(width: 2, height: 0)
            // Theme-colored background so the transparent sidebar content is readable over the page.
            sidebar?.layer?.backgroundColor = themeBackgroundColor?.cgColor
        } else {
            // Normal sidebar layout.
            sidebar?.layer?.shadowColor = nil
            sidebar?.layer?.shadowOpacity = 0
            sidebar?.layer?.cornerRadius = 0
            sidebar?.layer?.backgroundColor = nil
            sidebar?.frame = NSRect(x: -sidebarWidth * (1 - p), y: 0, width: sidebarWidth, height: bounds.height)
            sidebar?.isHidden = p == 0
            sidebar?.alphaValue = 1
        }

        sidebarToggle?.frame = toggleFrame
        // Fade the collapsed toggle out while the panel shows.
        if rp > 0 && p == 0 {
            sidebarToggle?.alphaValue = 1 - rp
        } else {
            sidebarToggle?.alphaValue = 1 - p  // fades in as the sidebar's own copy slides away
        }
        sidebarToggle?.isHidden = p == 1 && rp == 0
        // With the sidebar hidden the traffic lights float over the top-left, so
        // the page starts below them instead of underneath.
        let top = inset + (34 - inset) * (1 - p)
        let left = sw + inset * (1 - p)
        webCard?.frame = NSRect(x: left, y: top, width: bounds.width - left - inset,
                                height: bounds.height - top - inset)
        if let find = findBar, let card = webCard {
            let width = min(360, card.frame.width - 16)
            find.frame = NSRect(x: card.frame.maxX - width - 12, y: card.frame.minY + 10, width: width, height: 40)
        }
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
