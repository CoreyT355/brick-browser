import Foundation

/// Turns horizontal overscroll deltas into a back/forward decision.
///
/// Convention: positive deltaX means the fingers moved right (content dragged right), which is "back";
/// negative is "forward". The page-side reporter already flips the DOM's wheel deltaX to this sign.
struct OverscrollTracker {
    enum Action { case none, back, forward }

    private let threshold: Double
    private let staleAfter: Double = 0.15
    private var total: Double = 0
    private var lastAdd: Double?

    init(threshold: Double = 120) { self.threshold = threshold }

    /// 0...1, how close the gesture is to triggering.
    var progress: Double { min(1, abs(total) / threshold) }
    /// Signed accumulated delta (for placing the indicator on the left or right edge).
    var signedTotal: Double { total }

    mutating func add(deltaX: Double, now: Double) {
        if let last = lastAdd, now - last > staleAfter { total = 0 }
        total += deltaX
        lastAdd = now
    }

    /// Finishes the gesture, returning what to do, and resets.
    mutating func end() -> Action {
        defer { total = 0; lastAdd = nil }
        if total >= threshold { return .back }
        if total <= -threshold { return .forward }
        return .none
    }
}
