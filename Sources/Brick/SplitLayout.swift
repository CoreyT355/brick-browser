import Foundation
import CoreGraphics

/// Non-negative shares that sum to 1 (equal shares when the input sums to 0).
func normalizedFractions(_ fractions: [Double]) -> [Double] {
    guard !fractions.isEmpty else { return [] }
    let clean = fractions.map { max(0, $0.isFinite ? $0 : 0) }
    let total = clean.reduce(0, +)
    if total <= 0 { return Array(repeating: 1 / Double(clean.count), count: clean.count) }
    return clean.map { $0 / total }
}

/// Pane frames, left to right, for a horizontal split. Frames share the bounds' y and height and are
/// separated by exactly `gap`; each is at least `minWidth` wide when the bounds allow it (otherwise all
/// panes share the width equally).
func splitFrames(in bounds: CGRect, fractions: [Double], gap: CGFloat, minWidth: CGFloat) -> [CGRect] {
    let n = fractions.count
    guard n > 0 else { return [] }
    let available = max(0, bounds.width - gap * CGFloat(n - 1))
    let shares = normalizedFractions(fractions)
    var widths = shares.map { CGFloat($0) * available }

    if available < minWidth * CGFloat(n) {
        widths = Array(repeating: available / CGFloat(n), count: n)
    } else {
        // Raise panes below the minimum and take the difference from the others, in proportion.
        var locked = Set<Int>()
        var changed = true
        while changed {
            changed = false
            let free = (0..<n).filter { !locked.contains($0) }
            let remaining = available - locked.reduce(CGFloat(0)) { $0 + widths[$1] }
            let freeShare = free.reduce(0.0) { $0 + shares[$1] }
            for i in free {
                let w = freeShare > 0 ? remaining * CGFloat(shares[i] / freeShare) : remaining / CGFloat(free.count)
                if w < minWidth { widths[i] = minWidth; locked.insert(i); changed = true } else { widths[i] = w }
            }
        }
    }

    var x = bounds.minX
    return widths.map { w in
        defer { x += w + gap }
        return CGRect(x: x, y: bounds.minY, width: w, height: bounds.height)
    }
}
