import Foundation
import CoreGraphics

enum SidebarSide: String, Codable { case left, right }

struct ChromeFrames: Equatable {
    var sidebar: CGRect
    var card: CGRect
    var revealZone: CGRect
}

/// Sidebar, web card and edge-reveal frames for a window, for either side and any collapse progress.
/// `progress` 1 is fully shown, 0 collapsed. The card keeps `inset` on the three sides away from the sidebar,
/// and on the sidebar's side too as the sidebar collapses.
func chromeFrames(bounds: CGRect, side: SidebarSide, sidebarWidth: CGFloat, progress: CGFloat, inset: CGFloat,
                  revealWidth: CGFloat) -> ChromeFrames {
    let p = min(1, max(0, progress))
    let shown = sidebarWidth * p
    // Left-side geometry, measured from the window's left edge.
    let sidebarMinX = -sidebarWidth * (1 - p)
    let cardMinX = shown + inset * (1 - p)
    let cardMaxX = bounds.width - inset
    let card = CGRect(x: cardMinX, y: bounds.minY + inset, width: cardMaxX - cardMinX, height: bounds.height - 2 * inset)
    let sidebar = CGRect(x: sidebarMinX, y: bounds.minY, width: sidebarWidth, height: bounds.height)
    let reveal = CGRect(x: 0, y: bounds.minY, width: revealWidth, height: bounds.height)

    func mirrored(_ r: CGRect) -> CGRect {
        CGRect(x: bounds.minX + bounds.maxX - r.maxX, y: r.minY, width: r.width, height: r.height)
    }
    switch side {
    case .left:
        return ChromeFrames(sidebar: sidebar.offsetBy(dx: bounds.minX, dy: 0), card: card.offsetBy(dx: bounds.minX, dy: 0),
                            revealZone: reveal.offsetBy(dx: bounds.minX, dy: 0))
    case .right:
        return ChromeFrames(sidebar: mirrored(sidebar.offsetBy(dx: bounds.minX, dy: 0)),
                            card: mirrored(card.offsetBy(dx: bounds.minX, dy: 0)),
                            revealZone: mirrored(reveal.offsetBy(dx: bounds.minX, dy: 0)))
    }
}

/// Pointer distance from the sidebar's edge of the window (what the edge-reveal logic works in).
func edgeDistance(pointerX: Double, boundsWidth: Double, side: SidebarSide) -> Double {
    side == .left ? pointerX : boundsWidth - pointerX
}
