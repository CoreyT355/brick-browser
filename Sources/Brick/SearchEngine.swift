import Foundation

enum SearchEngine: String, CaseIterable, Codable {
    case google, duckDuckGo, bing, kagi, ecosia

    var displayName: String {
        switch self {
        case .google: "Google"
        case .duckDuckGo: "DuckDuckGo"
        case .bing: "Bing"
        case .kagi: "Kagi"
        case .ecosia: "Ecosia"
        }
    }

    private var endpoint: String {
        switch self {
        case .google: "https://www.google.com/search"
        case .duckDuckGo: "https://duckduckgo.com/"
        case .bing: "https://www.bing.com/search"
        case .kagi: "https://kagi.com/search"
        case .ecosia: "https://www.ecosia.org/search"
        }
    }

    /// The results page for a query, with the query percent-encoded as `q`.
    func url(for query: String) -> String {
        var c = URLComponents(string: endpoint)!
        c.queryItems = [URLQueryItem(name: "q", value: query)]
        // URLComponents leaves "&", "+" and "=" raw in values; they would corrupt the query.
        var allowed = CharacterSet.urlQueryAllowed
        allowed.remove(charactersIn: "&+=#")
        let encoded = query.addingPercentEncoding(withAllowedCharacters: allowed) ?? query
        c.percentEncodedQuery = "q=" + encoded
        return c.string!
    }
}
