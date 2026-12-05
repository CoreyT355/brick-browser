import AppKit

/// The docked sidebar's inner edge: drag to resize it, double-click to go back to the default width.
final class SidebarResizeHandle: NSView {
    var side: () -> SidebarSide = { .left }
    var currentWidth: () -> CGFloat = { CGFloat(BrickSettings.defaultSidebarWidth) }
    /// Every drag step, with the clamped width.
    var onResize: (CGFloat) -> Void = { _ in }
    /// When the drag ends (or on a double-click), with the width to keep.
    var onResizeEnd: (CGFloat) -> Void = { _ in }

    private var start: (x: CGFloat, width: CGFloat)?

    /// The sidebar width for a drag that started at `startX` with `startWidth`, now at `x`; clamped to the allowed range.
    static func width(startWidth: CGFloat, startX: CGFloat, x: CGFloat, side: SidebarSide) -> CGFloat {
        let delta = side == .left ? x - startX : startX - x
        let range = BrickSettings.sidebarWidthRange
        return min(CGFloat(range.upperBound), max(CGFloat(range.lowerBound), (startWidth + delta).rounded()))
    }

    override func resetCursorRects() {
        addCursorRect(bounds, cursor: .resizeLeftRight)
    }

    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }

    override func mouseDown(with event: NSEvent) {
        if event.clickCount == 2 {
            start = nil
            let width = CGFloat(BrickSettings.defaultSidebarWidth)
            onResize(width)
            onResizeEnd(width)
            return
        }
        start = (event.locationInWindow.x, currentWidth())
    }

    override func mouseDragged(with event: NSEvent) {
        guard let start else { return }
        NSCursor.resizeLeftRight.set()
        onResize(Self.width(startWidth: start.width, startX: start.x, x: event.locationInWindow.x, side: side()))
    }

    override func mouseUp(with event: NSEvent) {
        guard start != nil else { return }
        start = nil
        onResizeEnd(currentWidth())
    }
}
