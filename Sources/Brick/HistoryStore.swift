import Foundation

/// The persisted browsing history (History.json), saved at most every 5 seconds and on quit.
final class HistoryStore {
    static let shared = HistoryStore()

    private static let maxEntries = 20_000
    private let fileURL = BrickConfig.supportDirectory.appendingPathComponent("History.json")
    private var index = HistoryIndex()
    private var saveWork: DispatchWorkItem?
    private var dirty = false

    private init() {
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        if let data = try? Data(contentsOf: fileURL), let loaded = try? decoder.decode(HistoryIndex.self, from: data) {
            index = loaded
        }
    }

    /// Records a page visit. Only http(s) URLs are kept.
    func record(url: String, title: String?) {
        guard url.hasPrefix("http://") || url.hasPrefix("https://") else { return }
        index.recordVisit(url: url, title: title, at: Date())
        index.trim(to: Self.maxEntries)
        scheduleSave()
    }

    func updateTitle(url: String, title: String) {
        guard url.hasPrefix("http://") || url.hasPrefix("https://") else { return }
        index.updateTitle(url: url, title: title)
        scheduleSave()
    }

    /// Merges imported history (http(s) only), keeps the newest 20,000 entries, and saves now. Returns the entries added.
    @discardableResult
    func importEntries(_ entries: [HistoryEntry]) -> Int {
        let before = index.count
        index.merge(entries.filter { $0.url.hasPrefix("http://") || $0.url.hasPrefix("https://") })
        index.trim(to: Self.maxEntries)
        dirty = true
        flush()
        return max(0, index.count - before)
    }

    func search(_ query: String, limit: Int) -> [HistoryEntry] {
        index.search(query, limit: limit, now: Date())
    }

    /// A copy of the index to search off the main thread (copy-on-write: nothing is copied unless history changes).
    var snapshot: HistoryIndex { index }

    func clear() {
        index = HistoryIndex()
        saveWork?.cancel()
        dirty = false
        try? FileManager.default.removeItem(at: fileURL)
    }

    /// Writes any pending changes now.
    func flush() {
        saveWork?.cancel()
        guard dirty else { return }
        dirty = false
        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        guard let data = try? encoder.encode(index) else { return }
        try? data.write(to: fileURL, options: .atomic)
    }

    private func scheduleSave() {
        dirty = true
        guard saveWork == nil || saveWork!.isCancelled else { return }
        let work = DispatchWorkItem { [weak self] in
            self?.saveWork = nil
            self?.flush()
        }
        saveWork = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 5, execute: work)
    }
}
