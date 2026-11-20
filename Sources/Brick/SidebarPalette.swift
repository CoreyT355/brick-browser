import SwiftUI

/// Foreground colors for the sidebar, derived from the Space's theme rather
/// than the macOS appearance (the background is the theme, not the OS).
/// Values were tuned against WCAG: text >= 4.5:1 and icons >= 3:1 against both
/// gradient stops of every preset, in light and dark system mode.
struct SidebarPalette {
    /// True when the theme is dark enough that white ink reads better.
    let lightInk: Bool

    static let darkInkColor = Color(red: 0.08, green: 0.07, blue: 0.10)

    init(theme: SpaceTheme) { lightInk = theme.prefersLightInk }

    private var ink: Color { lightInk ? .white : Self.darkInkColor }

    var primary: Color { ink.opacity(lightInk ? 1.0 : 0.92) }
    var secondary: Color { ink.opacity(lightInk ? 0.84 : 0.80) }
    var icon: Color { ink.opacity(lightInk ? 0.92 : 0.85) }
    var iconDisabled: Color { ink.opacity(0.35) }
    var divider: Color { ink.opacity(0.18) }

    /// Selected rows/tiles are a near-white pill with dark ink in every theme.
    var selectedFill: Color { .white.opacity(0.92) }
    var selectedInk: Color { Self.darkInkColor.opacity(0.92) }
    var selectedStroke: Color { Self.darkInkColor.opacity(0.08) }
    var hoverFill: Color { lightInk ? .white.opacity(0.12) : .white.opacity(0.35) }

    /// URL pill / shield: a dark well on dark themes, a light chip on light ones.
    var wellFill: Color { lightInk ? .black.opacity(0.22) : .white.opacity(0.55) }
    var tileFill: Color { lightInk ? .white.opacity(0.14) : .white.opacity(0.50) }

    /// Drives `.primary`/`.secondary`, materials and spinners inside the sidebar.
    var colorScheme: ColorScheme { lightInk ? .dark : .light }
}

private struct SidebarPaletteKey: EnvironmentKey {
    static let defaultValue = SidebarPalette(theme: SpaceTheme.presets[0])
}

extension EnvironmentValues {
    var sidebarPalette: SidebarPalette {
        get { self[SidebarPaletteKey.self] }
        set { self[SidebarPaletteKey.self] = newValue }
    }
}

// MARK: - Tokens for system-appearance UI (popovers, command bar, find bar)

extension ShapeStyle where Self == Color {
    /// Replaces `.secondary`/`.tertiary` (3.4:1 and 1.7:1 on white) with >= 7:1 in both appearances.
    static var softLabel: Color { Color.primary.opacity(0.72) }
    /// Row highlight: white text on this is 5.9:1 (the system accent blue gives 3.3:1).
    static var rowHighlight: Color { Color(red: 0.0, green: 0.36, blue: 0.86) }
}

// MARK: - Contrast math (WCAG 2.x relative luminance)

extension RGB {
    var luminance: Double {
        func lin(_ c: Double) -> Double { c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4) }
        return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
    }
}

func contrastRatio(_ a: Double, _ b: Double) -> Double {
    (max(a, b) + 0.05) / (min(a, b) + 0.05)
}

extension SpaceTheme {
    /// Picks whichever ink (white or near-black) has the better worst-case
    /// contrast across both gradient stops.
    var prefersLightInk: Bool {
        let darkInk = RGB(r: 0.08, g: 0.07, b: 0.10).luminance
        let stops = [top.luminance, bottom.luminance]
        let white = stops.map { contrastRatio(1.0, $0) }.min()!
        let dark = stops.map { contrastRatio(darkInk, $0) }.min()!
        return white > dark
    }
}
