import Foundation

/// The engine line for About and Settings, e.g. "Chromium 159.0.8154.34" (from BKEngine.engineVersion).
func engineVersionLine(engineVersion: String) -> String {
    engineVersion.isEmpty ? "Chromium unknown" : engineVersion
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

/// "0.1.0 beta" while Brick is in beta (Info.plist BrickReleaseChannel), else just the version.
func displayVersion(_ appVersion: String?, channel: String?) -> String {
    let version = appVersion ?? "unknown"
    guard let channel = channel?.trimmingCharacters(in: .whitespaces), !channel.isEmpty else { return version }
    return "\(version) \(channel)"
}

/// The first line of the About credits, e.g.
/// "Brick 0.1.0 beta (112) · 398037e · Nov 24, 2026 at 12:19 · Chromium 159.0.8154.34".
/// `commit` and `buildDate` (ISO 8601) are stamped by scripts/bundle.sh; either is left out when missing, and a
/// date that doesn't parse is shown as given. `channel` ("beta", from Info.plist BrickReleaseChannel) follows the
/// version; none for a final release.
func aboutVersionLine(appVersion: String?, build: String?, commit: String? = nil, buildDate: String? = nil,
                      channel: String? = nil, engineVersion: String, timeZone: TimeZone = .current) -> String {
    var line = "Brick \(displayVersion(appVersion, channel: channel))"
    if let build { line += " (\(build))" }
    if let commit, !commit.isEmpty { line += " · \(commit)" }
    if let buildDate, !buildDate.isEmpty {
        if let date = ISO8601DateFormatter().date(from: buildDate) {
            let f = DateFormatter()
            f.locale = Locale(identifier: "en_US_POSIX")
            f.timeZone = timeZone
            f.dateFormat = "MMM d, yyyy 'at' HH:mm"
            line += " · \(f.string(from: date))"
        } else {
            line += " · \(buildDate)"
        }
    }
    return "\(line) · \(engineVersionLine(engineVersion: engineVersion))"
}
