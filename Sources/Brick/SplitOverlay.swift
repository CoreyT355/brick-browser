import AppKit

/// A draggable divider between two split panes.
final class SplitDividerView: NSView {
    var index = 0
    var onDrag: ((Int, CGFloat) -> Void)?   // divider index, pointer x in the card's coordinates
    var onEnd: ((Int) -> Void)?
    var onReset: (() -> Void)?

    override func resetCursorRects() { addCursorRect(bounds, cursor: .resizeLeftRight) }
    override func mouseDown(with event: NSEvent) {
        if event.clickCount == 2 { onReset?() }
    }
    override func mouseDragged(with event: NSEvent) {
        guard let card = superview?.superview else { return }
        onDrag?(index, card.convert(event.locationInWindow, from: nil).x)
    }
    override func mouseUp(with event: NSEvent) { if event.clickCount < 2 { onEnd?(index) } }
}

/// Sits over the page card. Click-through, except for the dividers; while a sidebar tab is being dragged it
/// takes the drag, highlighting where the tab would be inserted into the split.
final class PaneOverlayView: NSView {
    var paneFrames: [CGRect] = []
    var dragActive = false
    var onDrop: ((UUID, Int) -> Void)?
    private(set) var dividers: [SplitDividerView] = []
    private var highlight: SplitDrop = .none { didSet { needsDisplay = true } }

    override init(frame: NSRect) {
        super.init(frame: frame)
        registerForDraggedTypes([.string])
        autoresizingMask = [.width, .height]
    }
    required init?(coder: NSCoder) { fatalError() }

    override func hitTest(_ point: NSPoint) -> NSView? {
        let local = convert(point, from: superview)
        for d in dividers where d.frame.contains(local) { return d }
        return dragActive ? self : nil
    }

    /// One divider per gap between panes.
    func setDividers(_ frames: [NSRect], configure: (SplitDividerView, Int) -> Void) {
        while dividers.count > frames.count { dividers.removeLast().removeFromSuperview() }
        while dividers.count < frames.count {
            let d = SplitDividerView()
            addSubview(d)
            dividers.append(d)
        }
        for (i, f) in frames.enumerated() {
            dividers[i].frame = f
            dividers[i].index = i
            configure(dividers[i], i)
        }
        window?.invalidateCursorRects(for: self)
    }

    // MARK: Drag destination

    private func zone(_ sender: NSDraggingInfo) -> SplitDrop {
        splitDrop(at: convert(sender.draggingLocation, from: nil), paneFrames: paneFrames, edgeFraction: 0.25, maxPanes: 4)
    }

    override func draggingEntered(_ sender: NSDraggingInfo) -> NSDragOperation { draggingUpdated(sender) }
    override func draggingUpdated(_ sender: NSDraggingInfo) -> NSDragOperation {
        highlight = zone(sender)
        return highlight == .none ? [] : .move
    }
    override func draggingExited(_ sender: NSDraggingInfo?) { highlight = .none }
    override func performDragOperation(_ sender: NSDraggingInfo) -> Bool {
        defer { highlight = .none }
        guard case .insert(let index) = zone(sender),
              let text = sender.draggingPasteboard.string(forType: .string), let id = UUID(uuidString: text) else { return false }
        onDrop?(id, index)
        return true
    }

    override func draw(_ dirtyRect: NSRect) {
        guard case .insert(let index) = highlight, !paneFrames.isEmpty else { return }
        let pane = paneFrames[min(index, paneFrames.count - 1)]
        let half = pane.width / 2
        let rect = index < paneFrames.count ? NSRect(x: pane.minX, y: pane.minY, width: half, height: pane.height)
                                            : NSRect(x: pane.maxX - half, y: pane.minY, width: half, height: pane.height)
        let path = NSBezierPath(roundedRect: rect.insetBy(dx: 4, dy: 4), xRadius: 10, yRadius: 10)
        NSColor.controlAccentColor.withAlphaComponent(0.25).setFill()
        path.fill()
        NSColor.controlAccentColor.withAlphaComponent(0.8).setStroke()
        path.lineWidth = 2
        path.stroke()
    }
}
