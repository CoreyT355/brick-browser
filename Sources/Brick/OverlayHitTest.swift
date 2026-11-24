import Foundation

/// Whether the overlay should take a mouse event at a point (overlay coordinates).
func overlayAcceptsMouse(at point: CGPoint, interactiveFrames: [CGRect]) -> Bool {
    for frame in interactiveFrames {
        let width = frame.size.width
        let height = frame.size.height
        if width <= 0 || height <= 0 { continue }
        let insideX = point.x >= frame.origin.x && point.x < frame.origin.x + width
        let insideY = point.y >= frame.origin.y && point.y < frame.origin.y + height
        if insideX && insideY { return true }
    }
    return false
}
