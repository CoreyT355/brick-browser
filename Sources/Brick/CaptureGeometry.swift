import Foundation
import CoreGraphics

/// Converts a selection in the page view's coordinates to a CSS-pixel rect from the viewport's top-left.
func cssRect(fromViewRect rect: CGRect, viewHeight: CGFloat, viewIsFlipped: Bool, zoomLevel: Double) -> CGRect {
    let factor = CGFloat(pow(1.2, zoomLevel))
    let r = rect.standardized
    let top = viewIsFlipped ? r.minY : viewHeight - r.maxY
    return CGRect(x: r.minX / factor, y: top / factor, width: r.width / factor, height: r.height / factor)
}
