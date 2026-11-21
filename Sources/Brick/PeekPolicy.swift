import Foundation

private let multiPartSuffixes: Set<String> = ["co.uk", "com.au", "co.jp", "com.br", "co.nz", "org.uk", "ac.uk", "gov.uk"]

/// Approximate site of a host: its last two labels, or last three when those two form a known multi-part
/// public suffix (co.uk, com.au, ...).
func registrableDomain(of host: String) -> String {
    var h = host.lowercased()
    while h.hasSuffix(".") { h.removeLast() }
    let labels = h.split(separator: ".").map(String.init)
    guard labels.count > 2 else { return h }
    let lastTwo = labels.suffix(2).joined(separator: ".")
    if multiPartSuffixes.contains(lastTwo) { return labels.suffix(3).joined(separator: ".") }
    return lastTwo
}

/// Whether a link from a pinned tab or favorite should open in Peek: only for web links to a different site
/// than the pinned page's.
func shouldPeek(sourceIsPinnedOrFavorite: Bool, pinnedURL: String, destination: String) -> Bool {
    guard sourceIsPinnedOrFavorite,
          let dest = URL(string: destination), let scheme = dest.scheme?.lowercased(),
          scheme == "http" || scheme == "https", let destHost = dest.host,
          let pinnedHost = URL(string: pinnedURL)?.host else { return false }
    return registrableDomain(of: destHost) != registrableDomain(of: pinnedHost)
}
