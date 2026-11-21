import Foundation

/// Decides when the floating sidebar panel is shown, from pointer positions and times.
struct EdgeReveal {
    /// Distance from the left edge (in window-local points) at which the panel starts to reveal.
    private let edgeWidth: Double
    /// The full width of the panel (used for the "stay revealed" zone).
    private let panelWidth: Double
    /// Extra margin beyond the panel edge before the hide timer starts.
    private let margin: Double
    /// Seconds the pointer must stay outside the reveal zone before the panel hides.
    private let hideDelay: Double

    /// True when the panel is currently visible.
    private(set) var isRevealed: Bool
    /// Wall-clock time when a pending hide will fire; nil if no hide is pending.
    private(set) var hideDeadline: Double?

    init(edgeWidth: Double = 6, panelWidth: Double, margin: Double = 12, hideDelay: Double = 0.3) {
        self.edgeWidth = edgeWidth
        self.panelWidth = panelWidth
        self.margin = margin
        self.hideDelay = hideDelay
        self.isRevealed = false
        self.hideDeadline = nil
    }

    /// Update reveal state from the current pointer position and time.
    ///
    /// - Parameters:
    ///   - pointerX: Pointer X in window-local coordinates, or nil if outside the window.
    ///   - now: Current time (for testing and hide scheduling).
    ///   - isEnabled: Whether edge-reveal is enabled (sidebar collapsed).
    ///   - suppressHide: True while dragging, menu tracking, or a child window is visible.
    ///   - canReveal: True when the sidebar is collapsed and ready to reveal.
    mutating func update(pointerX: Double?, now: Double, isEnabled: Bool, suppressHide: Bool, canReveal: Bool) {
        // Disabled: force hide.
        guard isEnabled else {
            isRevealed = false
            hideDeadline = nil
            return
        }

        if !isRevealed {
            // Try to reveal.
            guard canReveal, let x = pointerX, x >= 0, x <= edgeWidth else { return }
            isRevealed = true
            return
        }

        // Already revealed.
        guard !suppressHide else {
            hideDeadline = nil
            return
        }

        // Check if pointer is still in the safe zone.
        guard let x = pointerX, x >= 0, x <= panelWidth + margin else {
            // Pointer left: schedule hide.
            if hideDeadline == nil {
                hideDeadline = now + hideDelay
            }
            if now >= hideDeadline! {
                isRevealed = false
                hideDeadline = nil
            }
            return
        }

        // Pointer back in safe zone: cancel any pending hide.
        hideDeadline = nil
    }
}
