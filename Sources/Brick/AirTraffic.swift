import Foundation

/// One Air Traffic Control rule: links matching `pattern` open in `spaceID`.
struct AirTrafficRule: Codable, Identifiable, Hashable {
    var id = UUID()
    var pattern: String
    var spaceID: UUID
    var enabled = true
}

/// Whether a rule pattern is usable: non-empty, no whitespace, and a host or an http(s) URL prefix.
func isValidPattern(_ pattern: String) -> Bool {
    guard !pattern.isEmpty, pattern.rangeOfCharacter(from: .whitespacesAndNewlines) == nil else { return false }
    let lower = pattern.lowercased()
    if lower.hasPrefix("http://") || lower.hasPrefix("https://") {
        return lower.split(separator: "/", omittingEmptySubsequences: true).count >= 2
    }
    if lower.contains("://") || lower.contains("/") { return false }
    let host = lower.hasPrefix("*.") ? String(lower.dropFirst(2)) : lower
    return !host.isEmpty && !host.contains("*") && host.contains(".")
}

/// Lowercases the scheme and host of a URL string, leaving the path as written.
private func normalizedPrefixForm(_ s: String) -> String {
    guard let range = s.range(of: "://") else { return s.lowercased() }
    let rest = s[range.upperBound...]
    let slash = rest.firstIndex(of: "/") ?? rest.endIndex
    return s[..<range.lowerBound].lowercased() + "://" + rest[..<slash].lowercased() + rest[slash...]
}

/// The space a link from another app should open in, or nil for the fallback.
func routeSpace(for url: String, rules: [AirTrafficRule], existingSpaces: Set<UUID>) -> UUID? {
    guard let parsed = URL(string: url), let scheme = parsed.scheme?.lowercased(),
          scheme == "http" || scheme == "https", let host = parsed.host?.lowercased() else { return nil }
    let normalizedURL = normalizedPrefixForm(url)
    for rule in rules where rule.enabled && isValidPattern(rule.pattern) && existingSpaces.contains(rule.spaceID) {
        let pattern = rule.pattern.lowercased()
        let matched: Bool
        if pattern.hasPrefix("http://") || pattern.hasPrefix("https://") {
            matched = normalizedURL.hasPrefix(normalizedPrefixForm(rule.pattern))
        } else if pattern.hasPrefix("*.") {
            matched = host.hasSuffix("." + pattern.dropFirst(2))
        } else {
            matched = host == pattern || host.hasSuffix("." + pattern)
        }
        if matched { return rule.spaceID }
    }
    return nil
}
