import Foundation

/// A human-readable engine line from CEF's version string, e.g. "CEF 158.0.3 · Chromium 158.0.8127.18".
func engineVersionLine(cefVersion: String) -> String {
    guard !cefVersion.isEmpty else { return "CEF unknown" }
    let cef = cefVersion.split(separator: "+", maxSplits: 1, omittingEmptySubsequences: false).first.map(String.init) ?? cefVersion
    if let range = cefVersion.range(of: "+chromium-") {
        let chromium = String(cefVersion[range.upperBound...])
        if !chromium.isEmpty { return "CEF \(cef) · Chromium \(chromium)" }
    }
    return "CEF \(cef)"
}

/// The configured releases page (Info.plist "BrickReleasesURL"), or nil when it is missing, empty, not a
/// string, or not an https URL with a host.
func releasesURL(from info: [String: Any]) -> URL? {
    guard let raw = info["BrickReleasesURL"] as? String else { return nil }
    let text = raw.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !text.isEmpty, let url = URL(string: text), url.scheme?.lowercased() == "https",
          let host = url.host, !host.isEmpty else { return nil }
    return url
}

/// The first line of the About credits, e.g. "Brick 0.1.0 (1) · CEF 158.0.3 · Chromium 158.0.8127.18".
func aboutVersionLine(appVersion: String?, build: String?, cefVersion: String) -> String {
    var line = "Brick \(appVersion ?? "unknown")"
    if let build { line += " (\(build))" }
    return "\(line) · \(engineVersionLine(cefVersion: cefVersion))"
}
