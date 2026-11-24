import AppKit
import BrickEngine

/// The overlay's content view: flipped like RootView, so frames are shared 1:1; never takes a click itself.
final class OverlayRootView: NSView {
    override var isFlipped: Bool { true }
    /// Views that are visible but never take the mouse themselves (their interactive parts are listed by the window's
    /// `extraInteractiveFrames`).
    var passThroughViews: [NSView] = []

    override func hitTest(_ point: NSPoint) -> NSView? {
        let hit = super.hitTest(point)
        return hit === self ? nil : hit
    }
}

/// An outline around the focused split pane (the placeholder's own border is hidden under the page window).
final class PaneFocusRingView: NSView {
    override init(frame: NSRect) {
        super.init(frame: frame)
        wantsLayer = true
        layer?.borderWidth = 2
        layer?.borderColor = NSColor.controlAccentColor.cgColor
        layer?.cornerRadius = 10
        layer?.cornerCurve = .continuous
    }
    required init?(coder: NSCoder) { fatalError() }
    override func hitTest(_ point: NSPoint) -> NSView? { nil }
}

/// The transparent child window above a main window's page windows that hosts Brick's page overlays.
final class PageOverlayWindow: NSWindow {
    let root = OverlayRootView()
    private(set) weak var host: NSWindow?
    /// Text fields (find bar) and key handling (capture, Peek) need this window to be key; otherwise it never is.
    private(set) var wantsKey = false
    /// Frames (overlay coordinates) that take the mouse in addition to the visible direct subviews.
    var extraInteractiveFrames: () -> [CGRect] = { [] }
    /// Whether a drag in progress may switch the window to accepting the mouse (a tab dragged onto the page).
    var acceptsWhilePressed: () -> Bool = { false }
    private var tokens: [Any] = []
    private var mouseTimer: Timer?

    init(host: NSWindow) {
        super.init(contentRect: .zero, styleMask: .borderless, backing: .buffered, defer: false)
        self.host = host
        isOpaque = false
        backgroundColor = .clear
        hasShadow = false
        isReleasedWhenClosed = false
        ignoresMouseEvents = true
        contentView = root
        root.autoresizingMask = [.width, .height]

        let center = NotificationCenter.default
        let resync: (Notification) -> Void = { [weak self] _ in self?.syncToHost() }
        for name in [NSWindow.didResizeNotification, NSWindow.didMoveNotification, NSWindow.didEnterFullScreenNotification,
                     NSWindow.didExitFullScreenNotification, NSWindow.didChangeBackingPropertiesNotification,
                     NSWindow.didMiniaturizeNotification, NSWindow.didDeminiaturizeNotification,
                     NSWindow.didChangeScreenNotification, NSWindow.didExposeNotification] {
            tokens.append(center.addObserver(forName: name, object: host, queue: nil, using: resync))
        }
        tokens.append(center.addObserver(forName: .BKTabPageWindowDidAttach,
                                         object: host, queue: nil) { [weak self] _ in self?.raiseAbovePages() })
        // A page window that becomes key or main is ordered to the front by Chromium: get back above it once that's done.
        let pageRaised: (Notification) -> Void = { [weak self] note in
            guard let self, let window = note.object as? NSWindow, window !== self, window.parent === self.host else { return }
            DispatchQueue.main.async { self.raiseAbovePages() }
        }
        for name in [NSWindow.didBecomeKeyNotification, NSWindow.didBecomeMainNotification] {
            tokens.append(center.addObserver(forName: name, object: nil, queue: nil, using: pageRaised))
        }
        let timer = Timer(timeInterval: 1.0 / 60, repeats: true) { [weak self] _ in self?.updateMouseState() }
        RunLoop.main.add(timer, forMode: .common)
        mouseTimer = timer
        syncToHost()
    }

    deinit {
        tokens.forEach { NotificationCenter.default.removeObserver($0) }
        mouseTimer?.invalidate()
    }

    override var canBecomeKey: Bool { wantsKey }
    override var canBecomeMain: Bool { false }

    func takeKey() {
        wantsKey = true
        makeKey()
    }

    func releaseKey() {
        wantsKey = false
        if isKeyWindow { host?.makeKey() }
    }

    /// Matches the host's content rect, joins it as a child, and orders in with it.
    func syncToHost() {
        guard let host, let content = host.contentView else { return }
        let rect = host.convertToScreen(content.convert(content.bounds, to: nil))
        if rect != frame { setFrame(rect, display: false) }
        if parent !== host { host.addChildWindow(self, ordered: .above) }
        if host.isVisible && !host.isMiniaturized {
            if !isVisible { order(.above, relativeTo: host.windowNumber) }
        } else if isVisible {
            orderOut(nil)
        }
    }

    /// Puts this window back above every other child (the page windows) of the host. Unconditional: Chromium brings
    /// a page window to the front when its page takes focus, and NSApp.orderedWindows can still report the old order.
    func raiseAbovePages() {
        guard let host, isVisible else { return syncToHost() }
        // Child windows are stacked by AppKit in the order they were attached; re-attaching puts this one on top.
        host.removeChildWindow(self)
        host.addChildWindow(self, ordered: .above)
    }

    /// The frames (overlay coordinates) where this window takes mouse events.
    func currentInteractiveFrames() -> [CGRect] {
        var frames: [CGRect] = []
        for view in root.subviews where !root.passThroughViews.contains(where: { $0 === view }) {
            guard !view.isHidden, view.alphaValue > 0.01, view.frame.width > 0, view.frame.height > 0 else { continue }
            frames.append(view.frame)
        }
        return frames + extraInteractiveFrames()
    }

    /// Switches between taking events and letting them through, following the pointer. Events can't be
    /// filtered once they reach a window, so the decision is made ahead of them, a frame at a time.
    private func updateMouseState() {
        guard isVisible else { return }
        let point = root.convert(convertPoint(fromScreen: NSEvent.mouseLocation), from: nil)
        let accepts = overlayAcceptsMouse(at: point, interactiveFrames: currentInteractiveFrames())
        let shouldIgnore = !accepts
        guard shouldIgnore != ignoresMouseEvents else { return }
        // A gesture that began in the page or in the overlay stays with whoever has it.
        if NSEvent.pressedMouseButtons != 0 && !(shouldIgnore == false && acceptsWhilePressed()) { return }
        ignoresMouseEvents = shouldIgnore
    }
}
