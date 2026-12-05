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

    var count: Int { entries.count }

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
        entries[k] = entry
    }

    /// Adds imported entries: visit counts add up, the later visit wins, and an existing title is kept.
    mutating func merge(_ imported: [HistoryEntry]) {
        for item in imported {
            let k = Self.key(item.url)
            guard var entry = entries[k] else {
                entries[k] = HistoryEntry(url: k, title: item.title, lastVisit: item.lastVisit, visitCount: max(1, item.visitCount))
                continue
            }
            entry.visitCount += max(1, item.visitCount)
            entry.lastVisit = max(entry.lastVisit, item.lastVisit)
            if entry.title.isEmpty { entry.title = item.title }
            entries[k] = entry
        }
    }

    mutating func updateTitle(url: String, title: String) {
        guard !title.isEmpty, var entry = entries[Self.key(url)] else { return }
        entry.title = title
        entries[Self.key(url)] = entry
    }

    /// Entries where every query word is in the title or URL, best first. Empty query -> [].
    func search(_ query: String, limit: Int, now: Date) -> [HistoryEntry] {
        let words = query.lowercased().split(whereSeparator: \.isWhitespace).map(String.init)
        guard !words.isEmpty, limit > 0 else { return [] }
        var scored: [(entry: HistoryEntry, hostMatch: Bool, score: Double)] = []
        for entry in entries.values {
            let haystack = (entry.title + " " + entry.url).lowercased()
            guard words.allSatisfy({ haystack.contains($0) }) else { continue }
            let host = Self.host(of: entry.url)
            let hostMatch = words.contains { host.hasPrefix($0) }
            let days = max(0, now.timeIntervalSince(entry.lastVisit)) / 86_400
            let score = Double(entry.visitCount) / (1 + days / 7)
            scored.append((entry, hostMatch, score))
        }
        scored.sort {
            if $0.hostMatch != $1.hostMatch { return $0.hostMatch }
            if $0.score != $1.score { return $0.score > $1.score }
            return $0.entry.url < $1.entry.url
        }
        return scored.prefix(limit).map(\.entry)
    }

    /// Keeps only the `max` most recently visited entries.
    mutating func trim(to max: Int) {
        guard entries.count > max else { return }
        let keep = entries.values.sorted { $0.lastVisit > $1.lastVisit }.prefix(Swift.max(0, max))
        entries = Dictionary(uniqueKeysWithValues: keep.map { ($0.url, $0) })
    }

    private static func host(of url: String) -> String {
        guard let host = URL(string: url)?.host?.lowercased() else { return "" }
        return host.hasPrefix("www.") ? String(host.dropFirst(4)) : host
    }
}
