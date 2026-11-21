import Foundation

/// True when a pinned tab's current page is not its pinned page.
func isAwayFromPinnedURL(saved: String, current: String?) -> Bool {
    guard let current, !current.isEmpty else { return false }
    guard let a = pinnedKey(saved), let b = pinnedKey(current) else { return false }
    return a != b
}

private func pinnedKey(_ s: String) -> String? {
    guard let url = URL(string: s), var host = url.host?.lowercased() else { return nil }
    if host.hasPrefix("www.") { host = String(host.dropFirst(4)) }
    var path = url.path
    while path.hasSuffix("/") { path.removeLast() }
    return host + path
}
