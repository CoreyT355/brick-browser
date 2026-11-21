import Foundation

/// One synced record as written by one device. A tombstone has `deleted` true and usually no value.
struct SyncRecord<T: Codable & Equatable>: Codable, Equatable {
    var id: UUID
    var modifiedAt: Date
    var deleted: Bool
    /// The device that made the change this record describes.
    var deviceID: String
    var value: T?
}

/// The winning version of every record id across all devices.
func mergeRecords<T>(_ sources: [[SyncRecord<T>]]) -> [SyncRecord<T>] {
    var winners: [UUID: SyncRecord<T>] = [:]
    for record in sources.joined() {
        guard let current = winners[record.id] else { winners[record.id] = record; continue }
        // Last writer wins; equal times go to the larger device id. A tombstone is just a record.
        if record.modifiedAt > current.modifiedAt || (record.modifiedAt == current.modifiedAt && record.deviceID > current.deviceID) {
            winners[record.id] = record
        }
    }
    return winners.values.sorted { $0.id.uuidString < $1.id.uuidString }
}

/// Drops tombstones last modified before `cutoff`.
func purgeTombstones<T>(_ records: [SyncRecord<T>], olderThan cutoff: Date) -> [SyncRecord<T>] {
    records.filter { !($0.deleted && $0.modifiedAt < cutoff) }
}
