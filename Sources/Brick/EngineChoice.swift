import Foundation

/// Which page engine Brick runs with. Chrome style hosts pages in Chrome-style windows and supports extensions;
/// classic embeds Alloy views (no extensions).
enum BrowserEngineChoice: String, CaseIterable {
    case chromeStyle, classic
}

/// Whether this launch uses Chrome style.
///
/// BRICK_CHROME_STYLE=1 or =0 in the environment wins (for tests); any other value is ignored and the saved
/// setting decides.
func resolvedUsesChromeStyle(setting: BrowserEngineChoice, environment: [String: String]) -> Bool {
    switch environment["BRICK_CHROME_STYLE"] {
    case "1": return true
    case "0": return false
    default: return setting == .chromeStyle
    }
}
