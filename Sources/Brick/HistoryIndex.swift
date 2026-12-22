import Foundation

struct HistoryEntry: Codable, Hashable {
    var url: String
    var title: String
    var lastVisit: Date
    var visitCount: Int
}

/// Visited pages keyed by normalised URL (fragment removed), with frecency-ranked search.
struct HistoryIndex: Codable {
    private(set) var entries: [String: HistoryEntry] = [:]
    /// Per entry, what search looks at: lowercased "title url", and the host without "www.". Kept beside the entries
    /// so a search (on every keystroke in the command bar) doesn't rebuild 20,000 strings and parse 20,000 URLs.
    private var searchKeys: [String: SearchKey] = [:]

    private struct SearchKey {
        /// UTF-8 bytes, searched with memmem: far quicker than String.contains over thousands of entries.
        var haystack: [UInt8]
        var host: String
        init(_ entry: HistoryEntry) {
            haystack = Array((entry.title + " " + entry.url).lowercased().utf8)
            host = HistoryIndex.host(of: entry.url)
        }
        func contains(_ word: [UInt8]) -> Bool {
            haystack.withUnsafeBytes { h in
                word.withUnsafeBytes { w in memmem(h.baseAddress, h.count, w.baseAddress, w.count) != nil }
            }
        }
    }

    private enum CodingKeys: String, CodingKey { case entries }

    init() {}

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        entries = try container.decode([String: HistoryEntry].self, forKey: .entries)
        searchKeys = entries.mapValues(SearchKey.init)
    }

    var count: Int { entries.count }

    private mutating func set(_ entry: HistoryEntry, at key: String) {
        let old = entries[key]
        entries[key] = entry
        if old?.title != entry.title || old?.url != entry.url || searchKeys[key] == nil { searchKeys[key] = SearchKey(entry) }
    }

    private static func key(_ url: String) -> String {
        guard let hash = url.firstIndex(of: "#") else { return url }
        return String(url[..<hash])
    }

    mutating func recordVisit(url: String, title: String?, at date: Date) {
        let k = Self.key(url)
        var entry = entries[k] ?? HistoryEntry(url: k, title: "", lastVisit: date, visitCount: 0)
        entry.visitCount += 1
        entry.lastVisit = max(entry.lastVisit, date)
        if let title, !title.isEmpty { entry.title = title }
        set(entry, at: k)
    }

    /// Adds imported entries: visit counts add up, the later visit wins, and an existing title is kept.
    mutating func merge(_ imported: [HistoryEntry]) {
        for item in imported {
            let k = Self.key(item.url)
            guard var entry = entries[k] else {
                set(HistoryEntry(url: k, title: item.title, lastVisit: item.lastVisit, visitCount: max(1, item.visitCount)), at: k)
                continue
            }
            entry.visitCount += max(1, item.visitCount)
            entry.lastVisit = max(entry.lastVisit, item.lastVisit)
            if entry.title.isEmpty { entry.title = item.title }
            set(entry, at: k)
        }
    }

    mutating func updateTitle(url: String, title: String) {
        guard !title.isEmpty, var entry = entries[Self.key(url)] else { return }
        entry.title = title
        set(entry, at: Self.key(url))
    }

    /// Entries where every query word is in the title or URL, best first. Empty query -> [].
    func search(_ query: String, limit: Int, now: Date) -> [HistoryEntry] {
        let words = query.lowercased().split(whereSeparator: \.isWhitespace).map(String.init)
        guard !words.isEmpty, limit > 0 else { return [] }
        let wordBytes = words.map { Array($0.utf8) }
        typealias Scored = (entry: HistoryEntry, hostMatch: Bool, score: Double)
        func better(_ a: Scored, _ b: Scored) -> Bool {
            if a.hostMatch != b.hostMatch { return a.hostMatch }
            if a.score != b.score { return a.score > b.score }
            return a.entry.url < b.entry.url
        }
        // The best `limit`, best first: a short sorted list, rather than sorting every match.
        var best: [Scored] = []
        best.reserveCapacity(limit + 1)
        for (key, entry) in entries {
            let search = searchKeys[key] ?? SearchKey(entry)
            guard wordBytes.allSatisfy(search.contains) else { continue }
            let hostMatch = words.contains { search.host.hasPrefix($0) }
            let days = max(0, now.timeIntervalSince(entry.lastVisit)) / 86_400
            let candidate: Scored = (entry, hostMatch, Double(entry.visitCount) / (1 + days / 7))
            if best.count == limit, let last = best.last, !better(candidate, last) { continue }
            let at = best.firstIndex { better(candidate, $0) } ?? best.endIndex
            best.insert(candidate, at: at)
            if best.count > limit { best.removeLast() }
        }
        return best.map(\.entry)
    }

    /// Keeps only the `max` most recently visited entries.
    mutating func trim(to max: Int) {
        guard entries.count > max else { return }
        let keep = entries.values.sorted { $0.lastVisit > $1.lastVisit }.prefix(Swift.max(0, max))
        entries = Dictionary(uniqueKeysWithValues: keep.map { ($0.url, $0) })
        searchKeys = searchKeys.filter { entries[$0.key] != nil }
    }

    fileprivate static func host(of url: String) -> String {
        guard let host = URL(string: url)?.host?.lowercased() else { return "" }
        return host.hasPrefix("www.") ? String(host.dropFirst(4)) : host
    }
}
