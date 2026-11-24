import Foundation

/// Where searches typed in the address/command bar go: DuckDuckGo (the default), Google, or a custom search URL.
enum SearchEngine: String, CaseIterable, Codable {
    case duckDuckGo, google, custom

    var displayName: String {
        switch self {
        case .duckDuckGo: "DuckDuckGo"
        case .google: "Google"
        case .custom: "Custom"
        }
    }

    /// The custom engine's URL with %s where the query goes; shown as the placeholder in Settings.
    static let customExample = "https://search.brave.com/search?q=%s"

    /// The results page for a query. A custom engine uses `customTemplate`; when that isn't a valid template the
    /// search goes to DuckDuckGo.
    func url(for query: String, customTemplate: String = "") -> String {
        switch self {
        case .duckDuckGo: return Self.fill("https://duckduckgo.com/?q=%s", with: query)
        case .google: return Self.fill("https://www.google.com/search?q=%s", with: query)
        case .custom:
            let template = customTemplate.trimmingCharacters(in: .whitespacesAndNewlines)
            return Self.isValidTemplate(template) ? Self.fill(template, with: query) : SearchEngine.duckDuckGo.url(for: query)
        }
    }

    /// An http(s) URL with a host and a %s for the query.
    static func isValidTemplate(_ template: String) -> Bool {
        let t = template.trimmingCharacters(in: .whitespacesAndNewlines)
        guard t.contains("%s"), let url = URL(string: t.replacingOccurrences(of: "%s", with: "x")),
              let scheme = url.scheme?.lowercased(), scheme == "https" || scheme == "http",
              let host = url.host, !host.isEmpty else { return false }
        return true
    }

    /// Puts the percent-encoded query in place of every %s.
    private static func fill(_ template: String, with query: String) -> String {
        // "&", "+", "=", "#" and "?" would otherwise change the URL's meaning.
        var allowed = CharacterSet.urlQueryAllowed
        allowed.remove(charactersIn: "&+=#?/")
        let encoded = query.addingPercentEncoding(withAllowedCharacters: allowed) ?? query
        return template.replacingOccurrences(of: "%s", with: encoded)
    }
}
