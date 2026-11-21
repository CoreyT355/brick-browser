import Foundation
import CoreGraphics

enum SplitDrop: Equatable {
    case none
    /// Insert the dropped tab at this pane index (0...paneCount).
    case insert(index: Int)
}

/// Where a tab dropped at `point` would be inserted into a split. The outer `edgeFraction` of a pane's width
/// on its left means "before this pane", on its right "after it"; the middle, the gaps and anywhere outside
/// the panes mean nothing. At `maxPanes` no zone is offered.
func splitDrop(at point: CGPoint, paneFrames: [CGRect], edgeFraction: CGFloat, maxPanes: Int) -> SplitDrop {
    guard paneFrames.count < maxPanes else { return .none }
    for (i, frame) in paneFrames.enumerated() where frame.contains(point) {
        let edge = frame.width * edgeFraction
        if point.x < frame.minX + edge { return .insert(index: i) }
        if point.x > frame.maxX - edge { return .insert(index: i + 1) }
        return .none
    }
    return .none
}
