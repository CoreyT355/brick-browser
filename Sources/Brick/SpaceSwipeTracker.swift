import Foundation

/// An AppKit-free view of an NSEvent scroll phase. `momentum` is any event after lift-off (phase empty,
/// momentumPhase set); `none` is a non-gesture event (e.g. a mouse wheel).
enum ScrollPhase { case none, mayBegin, began, changed, ended, cancelled, momentum }

/// Turns two-finger horizontal scrolls over the sidebar into "previous / next space", once per gesture.
struct SpaceSwipeTracker {
    private let threshold: Double
    private let dominance: Double
    private var totalX: Double = 0
    private var totalY: Double = 0
    private var fired = false

    init(threshold: Double = 40, dominance: Double = 1.5) {
        self.threshold = threshold
        self.dominance = dominance
    }

    /// Feeds one scroll event; returns -1 (previous space) or +1 (next space) on the single event that
    /// crosses the threshold, otherwise nil.
    mutating func handle(phase: ScrollPhase, deltaX: Double, deltaY: Double) -> Int? {
        switch phase {
        case .none, .momentum:
            return nil
        case .mayBegin:
            reset()
            return nil
        case .ended, .cancelled:
            reset()
            return nil
        case .began, .changed:
            if phase == .began { reset() }
            totalX += deltaX
            totalY += deltaY
            guard !fired, abs(totalX) > threshold, abs(totalX) > dominance * abs(totalY) else { return nil }
            fired = true
            return totalX > 0 ? -1 : 1
        }
    }

    private mutating func reset() {
        totalX = 0; totalY = 0; fired = false
    }
}
