import AppKit
import BrickEngine

/// Dims the page and swallows clicks outside the card (a click there closes the peek).
final class PeekOverlayView: NSView {
    var onBackgroundClick: (() -> Void)?
    var card: NSView?

    override func draw(_ dirtyRect: NSRect) {
        NSColor.black.withAlphaComponent(0.38).setFill()
        bounds.fill()
    }
    override func mouseDown(with event: NSEvent) {
        let p = convert(event.locationInWindow, from: nil)
        if let card, card.frame.contains(p) { return }
        onBackgroundClick?()
    }
}

/// A floating preview of a link opened from a pinned tab or favorite. Owns a temporary BKTab (same profile as
/// the source). "Open as Tab" hands that same tab to the sidebar; closing destroys it.
final class PeekController: NSObject, BKTabDelegate {
    let overlay = PeekOverlayView()
    private let card = NSView()
    private let header = NSView()
    private let content = NSView()
    private let titleLabel = NSTextField(labelWithString: "")
    private let spinner = NSProgressIndicator()
    private(set) var tab: BKTab
    private(set) var title = ""
    private(set) var url: String
    private var keyMonitor: Any?
    var onClose: (() -> Void)?
    var onExpand: (() -> Void)?

    init(tab: BKTab, url: String) {
        self.tab = tab
        self.url = url
        super.init()
        tab.delegate = self
        buildViews()
    }

    private func buildViews() {
        overlay.card = card
        overlay.onBackgroundClick = { [weak self] in self?.onClose?() }
        overlay.wantsLayer = true

        card.wantsLayer = true
        card.layer?.cornerRadius = 14
        card.layer?.cornerCurve = .continuous
        card.layer?.masksToBounds = true
        card.layer?.backgroundColor = NSColor.windowBackgroundColor.cgColor
        card.shadow = NSShadow()
        overlay.addSubview(card)

        header.wantsLayer = true
        header.layer?.backgroundColor = NSColor.controlBackgroundColor.cgColor
        card.addSubview(header)
        card.addSubview(content)

        titleLabel.font = .systemFont(ofSize: 12, weight: .medium)
        titleLabel.lineBreakMode = .byTruncatingTail
        titleLabel.stringValue = url.displayHost
        header.addSubview(titleLabel)

        spinner.style = .spinning
        spinner.controlSize = .small
        spinner.isDisplayedWhenStopped = false
        header.addSubview(spinner)

        header.addSubview(button("arrow.up.left.and.arrow.down.right", "Open as Tab  ⌘↩", #selector(expand)))
        header.addSubview(button("xmark", "Close  Esc", #selector(close)))

        tab.view.frame = content.bounds
        tab.view.autoresizingMask = [.width, .height]
        content.addSubview(tab.view)
    }

    private func button(_ symbol: String, _ help: String, _ action: Selector) -> NSButton {
        let b = NSButton(image: NSImage(systemSymbolName: symbol, accessibilityDescription: help)!, target: self, action: action)
        b.isBordered = false
        b.toolTip = help
        b.bezelStyle = .regularSquare
        return b
    }

    @objc private func expand() { onExpand?() }
    @objc private func close() { onClose?() }

    // MARK: Layout and animation

    private var finalCardFrame: NSRect {
        let b = overlay.bounds
        let w = b.width * 0.88, h = b.height * 0.92
        return NSRect(x: b.midX - w / 2, y: b.midY - h / 2, width: w, height: h)
    }

    func layout(in bounds: NSRect) {
        overlay.frame = bounds
        card.frame = finalCardFrame
        layoutCard()
    }

    private func layoutCard() {
        let headerHeight: CGFloat = 36
        let b = card.bounds
        header.frame = NSRect(x: 0, y: b.height - headerHeight, width: b.width, height: headerHeight)
        content.frame = NSRect(x: 0, y: 0, width: b.width, height: b.height - headerHeight)
        let buttons = header.subviews.compactMap { $0 as? NSButton }
        var x = b.width - 8
        for button in buttons.reversed() {
            x -= 28
            button.frame = NSRect(x: x, y: 4, width: 28, height: 28)
        }
        spinner.frame = NSRect(x: 12, y: 10, width: 16, height: 16)
        let labelX: CGFloat = spinner.isHidden ? 12 : 34
        titleLabel.frame = NSRect(x: labelX, y: 8, width: max(0, x - labelX - 8), height: 20)
    }

    func present(in container: NSView) {
        container.addSubview(overlay)
        overlay.frame = container.bounds
        let final = finalCardFrame
        card.frame = final.insetBy(dx: 18, dy: 14)
        layoutCard()
        overlay.alphaValue = 0
        card.alphaValue = 0
        tab.activate()
        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.18
            overlay.animator().alphaValue = 1
            card.animator().alphaValue = 1
            card.animator().frame = final
        }
        installKeys()
        // Keep the header layout in step with the animating frame.
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { [weak self] in self?.layoutCard() }
    }

    /// Fades the card out and removes it. `destroy`: close the tab too; otherwise the tab is left for the caller.
    func dismiss(destroy: Bool, animated: Bool, completion: (() -> Void)? = nil) {
        if let m = keyMonitor { NSEvent.removeMonitor(m); keyMonitor = nil }
        let finish = { [self] in
            overlay.removeFromSuperview()
            if destroy { tab.close() }
            completion?()
        }
        guard animated else { return finish() }
        NSAnimationContext.runAnimationGroup({ ctx in
            ctx.duration = 0.15
            overlay.animator().alphaValue = 0
        }, completionHandler: finish)
    }

    private func installKeys() {
        keyMonitor = NSEvent.addLocalMonitorForEvents(matching: .keyDown) { [weak self] event in
            // Key events go to the key window: the card's window, or (Chrome style, after a click in the page) the
            // peek's own page window.
            guard let self, let target = event.window,
                  target === self.overlay.window || target === self.tab.pageWindow else { return event }
            if event.keyCode == 53 { self.onClose?(); return nil }                                   // esc
            if event.keyCode == 36, event.modifierFlags.contains(.command) { self.onExpand?(); return nil }  // ⌘↩
            return event
        }
    }

    // MARK: BKTabDelegate

    func tab(_ tab: BKTab, didChangeTitle title: String) {
        self.title = title
        titleLabel.stringValue = title.isEmpty ? url.displayHost : "\(url.displayHost) · \(title)"
    }
    func tab(_ tab: BKTab, didChangeURL url: String) {
        self.url = url
        titleLabel.stringValue = title.isEmpty ? url.displayHost : "\(url.displayHost) · \(title)"
    }
    func tab(_ tab: BKTab, didChangeLoading loading: Bool, canGoBack: Bool, canGoForward: Bool) {
        spinner.isHidden = !loading
        if loading { spinner.startAnimation(nil) } else { spinner.stopAnimation(nil) }
        layoutCard()
    }
    func tab(_ tab: BKTab, didChangeFaviconURL url: String) {}
    func tab(_ tab: BKTab, requestsNewTabWithURL url: String, foreground: Bool) {
        self.url = url
        tab.loadURL(url)  // links inside a peek stay in the peek
    }
    func tabDidClose(_ tab: BKTab) {}
}
