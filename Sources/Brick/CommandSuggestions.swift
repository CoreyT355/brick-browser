import Foundation

/// Inline autocomplete for the command bar, as Arc and Chrome do it: typing the start of a site you've been to fills in
/// the rest, selected, so Return goes there and typing on replaces it.
enum InlineCompletion {
    /// The completion for `typed` among `urls` (best first: history by frecency, then open tabs). `display` starts with
    /// what was typed (in the typed case) and is what the field shows; `url` is where Return goes. Nil when nothing
    /// fits, when the text holds a space (a search), or names a scheme. A typed host completes to the host alone
    /// ("you" → youtube.com); typing past the host ("youtube.com/fe") completes to a full address.
    static func complete(_ typed: String, urls: [String]) -> (display: String, url: String)? {
        guard !typed.isEmpty, !typed.contains(where: \.isWhitespace), !typed.contains("://") else { return nil }
        let lower = typed.lowercased()
        for url in urls {
            guard let parsed = URL(string: url), let scheme = parsed.scheme?.lowercased(),
                  scheme == "https" || scheme == "http", var host = parsed.host?.lowercased() else { continue }
            if host.hasPrefix("www.") && !lower.hasPrefix("www.") { host = String(host.dropFirst(4)) }
            if host.hasPrefix(lower) {
                return (typed + host.dropFirst(typed.count), "\(scheme)://\(parsed.host!)/")
            }
            // Past the host: complete the rest of this address.
            var rest = url.dropFirst(scheme.count + 3)
            if rest.lowercased().hasPrefix("www.") && !lower.hasPrefix("www.") { rest = rest.dropFirst(4) }
            if lower.contains("/"), rest.lowercased().hasPrefix(lower) {
                return (typed + rest.dropFirst(typed.count), url)
            }
        }
        return nil
    }
}

/// Search suggestions from the chosen engine (DuckDuckGo or Google; none for a custom engine), as the engines' own
/// pages show them. Sent without cookies.
enum SearchSuggestions {
    static func endpoint(for query: String, engine: SearchEngine) -> URL? {
        var components: URLComponents
        switch engine {
        case .duckDuckGo:
            components = URLComponents(string: "https://duckduckgo.com/ac/")!
            components.queryItems = [URLQueryItem(name: "q", value: query), URLQueryItem(name: "type", value: "list")]
        case .google:
            components = URLComponents(string: "https://suggestqueries.google.com/complete/search")!
            components.queryItems = [URLQueryItem(name: "client", value: "firefox"), URLQueryItem(name: "q", value: query)]
        case .custom:
            return nil
        }
        return components.url
    }

    /// The suggestions in an OpenSearch response (["query", ["suggestion", ...], ...]), minus the query itself.
    static func parse(_ data: Data, query: String) -> [String] {
        guard let array = try? JSONSerialization.jsonObject(with: data) as? [Any], array.count >= 2,
              let list = array[1] as? [String] else { return [] }
        let typed = query.trimmingCharacters(in: .whitespaces).lowercased()
        var seen = Set<String>()
        return list.filter { s in
            let key = s.lowercased()
            return key != typed && !s.isEmpty && seen.insert(key).inserted
        }
    }

    private static let session: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.httpCookieStorage = nil
        config.httpShouldSetCookies = false
        config.timeoutIntervalForRequest = 3
        return URLSession(configuration: config)
    }()

    static func fetch(_ query: String, engine: SearchEngine) async -> [String] {
        guard let url = endpoint(for: query, engine: engine),
              let (data, _) = try? await session.data(from: url) else { return [] }
        return parse(data, query: query)
    }
}
