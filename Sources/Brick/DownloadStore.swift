import AppKit
import BrickEngine

struct DownloadRecord: Codable, Identifiable, Hashable {
    /// Chromium's id for the download; only unique within a launch.
    var identifier: UInt32
    var url: String
    var fullPath: String
    var fileName: String
    var receivedBytes: Int64
    var totalBytes: Int64
    var percent: Int
    var isComplete: Bool
    var isCanceled: Bool
    var isInProgress: Bool
    var startTime: Date
    var isPrivate = false

    /// Stable across launches: start time plus Chromium's id.
    var id: String { "\(Int(startTime.timeIntervalSince1970 * 1000))-\(identifier)" }
}

/// Downloads reported by the engine: live progress plus a persisted list (Downloads.json, last 500).
final class DownloadStore: ObservableObject {
    static let shared = DownloadStore()

    @Published private(set) var records: [DownloadRecord] = []
    private let fileURL = BrickConfig.supportDirectory.appendingPathComponent("Downloads.json")
    private static let maxEntries = 500

    private init() {
        if let data = try? Data(contentsOf: fileURL), var loaded = try? JSONDecoder().decode([DownloadRecord].self, from: data) {
            // Anything still "in progress" from a previous launch can no longer finish.
            for i in loaded.indices where loaded[i].isInProgress { loaded[i].isInProgress = false; loaded[i].isCanceled = true }
            records = loaded
        }
        NotificationCenter.default.addObserver(forName: .BKDownloadDidUpdate, object: nil, queue: .main) { [weak self] note in
            self?.handle(note.userInfo ?? [:])
        }
    }

    private func handle(_ info: [AnyHashable: Any]) {
        guard let identifier = (info["identifier"] as? NSNumber)?.uint32Value else { return }
        let start = Date(timeIntervalSince1970: (info["startTime"] as? NSNumber)?.doubleValue ?? Date().timeIntervalSince1970)
        var record = DownloadRecord(
            identifier: identifier,
            url: info["url"] as? String ?? "",
            fullPath: info["fullPath"] as? String ?? "",
            fileName: info["suggestedFileName"] as? String ?? "",
            receivedBytes: (info["receivedBytes"] as? NSNumber)?.int64Value ?? 0,
            totalBytes: (info["totalBytes"] as? NSNumber)?.int64Value ?? -1,
            percent: (info["percent"] as? NSNumber)?.intValue ?? -1,
            isComplete: (info["isComplete"] as? NSNumber)?.boolValue ?? false,
            isCanceled: (info["isCanceled"] as? NSNumber)?.boolValue ?? false,
            isInProgress: (info["isInProgress"] as? NSNumber)?.boolValue ?? false,
            startTime: start,
            isPrivate: (info["isPrivate"] as? NSNumber)?.boolValue ?? false)
        if record.fileName.isEmpty { record.fileName = (record.fullPath as NSString).lastPathComponent }
        if let i = records.firstIndex(where: { $0.id == record.id }) { records[i] = record }
        else { records.insert(record, at: 0) }
        records.sort { $0.startTime > $1.startTime }
        if records.count > Self.maxEntries { records = Array(records.prefix(Self.maxEntries)) }
        // Private downloads are shown only while running.
        if !record.isInProgress { save() }
    }

    func cancel(_ record: DownloadRecord) { BKDownloads.cancelDownload(withIdentifier: record.identifier) }

    func remove(_ record: DownloadRecord) {
        records.removeAll { $0.id == record.id }
        save()
    }

    private func save() {
        let persisted = records.filter { !$0.isPrivate }
        if let data = try? JSONEncoder().encode(persisted) { try? data.write(to: fileURL, options: .atomic) }
    }
}
