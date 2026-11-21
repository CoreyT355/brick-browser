import AppKit
import Combine

/// What a space contributes to sync (never Today tabs or selection).
struct SyncedSpace: Codable, Equatable {
    var name: String
    var icon: String
    var theme: SpaceTheme
    var profileID: UUID?
    var pinned: [SidebarItem]

    /// Pinned trees as synced: per-device state (current page, last activity) is stripped so it never counts as a change.
    static func sanitized(_ items: [SidebarItem]) -> [SidebarItem] {
        items.map { item in
            var copy = item
            copy.lastActiveAt = item.createdAt
            if case .tab(var data) = copy.kind { data.currentURL = nil; copy.kind = .tab(data) }
            if !copy.childItems.isEmpty { copy.setChildItems(sanitized(copy.childItems)) }
            return copy
        }
    }

    /// Remote items, keeping this device's own per-device state for items it already has.
    static func adopting(_ remote: [SidebarItem], over local: [SidebarItem]) -> [SidebarItem] {
        let known = Dictionary(local.flattenedAll.map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
        func adopt(_ items: [SidebarItem]) -> [SidebarItem] {
            items.map { item in
                var copy = item
                if let mine = known[item.id] {
                    copy.lastActiveAt = mine.lastActiveAt
                    if case .tab(var data) = copy.kind, let mineData = mine.tabData { data.currentURL = mineData.currentURL; copy.kind = .tab(data) }
                }
                if !copy.childItems.isEmpty { copy.setChildItems(adopt(copy.childItems)) }
                return copy
            }
        }
        return adopt(remote)
    }
}

private extension Array where Element == SidebarItem {
    /// Every item at any depth, folders and splits included.
    var flattenedAll: [SidebarItem] { flatMap { [$0] + $0.childItems.flattenedAll } }
}

/// Favorites, space order and profiles: one record.
struct SyncedLayout: Codable, Equatable {
    var favorites: [SidebarItem]
    var spaceOrder: [UUID]
    var profiles: [Profile]
}

struct SyncFileEntry: Codable, Equatable {
    var id: UUID
    var modifiedAt: Date
    var deviceID: String
}

/// One device's file in Brick Sync/devices/.
struct DeviceFile: Codable {
    var deviceID: String
    var written: Date
    var spaces: [SyncRecord<SyncedSpace>]
    var layout: [SyncRecord<SyncedLayout>]
    var files: [SyncFileEntry]
}

private struct MetaEntry: Codable {
    var modifiedAt: Date
    var deviceID: String
    var deleted: Bool
    var fingerprint: String
}

private struct SyncMeta: Codable {
    var records: [String: MetaEntry] = [:]
    var files: [String: SyncFileEntry] = [:]
}

/// Syncs through a user-chosen folder: each device writes only its own file; every device merges all of them.
final class SyncService: ObservableObject {
    static let shared = SyncService()
    private static let layoutID = UUID(uuidString: "00000000-0000-0000-0000-000000000001")!
    private static let tombstoneLifetime: TimeInterval = 30 * 86400

    @Published private(set) var lastSync: Date?
    @Published private(set) var lastError: String?

    private(set) var deviceID: String
    private weak var store: BrowserStore?
    private var meta = SyncMeta()
    private let metaURL = BrickConfig.supportDirectory.appendingPathComponent("SyncMeta.json")
    private var changeSubscription: AnyCancellable?
    private var settingsSubscription: AnyCancellable?
    private var debounce: DispatchWorkItem?
    private var poll: Timer?
    private var watcher: DispatchSourceFileSystemObject?
    private var watchedPath: String?

    private init() {
        let defaults = UserDefaults.standard
        if let id = defaults.string(forKey: "settings.syncDeviceID") { deviceID = id }
        else {
            deviceID = UUID().uuidString
            defaults.set(deviceID, forKey: "settings.syncDeviceID")
        }
        if let data = try? Data(contentsOf: metaURL), let loaded = try? JSONDecoder().decode(SyncMeta.self, from: data) { meta = loaded }
    }

    /// Starts watching the setting and the store (main store only: private data never syncs).
    func start(store: BrowserStore) {
        self.store = store
        changeSubscription = store.$state.dropFirst().sink { [weak self] _ in
            guard let self, let store = self.store, !store.applyingSync else { return }
            self.schedule(after: 2)
        }
        settingsSubscription = BrickSettings.shared.$syncFolder.removeDuplicates().sink { [weak self] _ in
            DispatchQueue.main.async { self?.configure() }
        }
    }

    private var rootURL: URL? {
        BrickSettings.shared.syncFolder.map { URL(fileURLWithPath: $0, isDirectory: true).appendingPathComponent("Brick Sync", isDirectory: true) }
    }

    private func configure() {
        watcher?.cancel(); watcher = nil; watchedPath = nil
        poll?.invalidate(); poll = nil
        guard rootURL != nil else { lastError = nil; return }
        poll = Timer.scheduledTimer(withTimeInterval: 300, repeats: true) { [weak self] _ in self?.syncNow() }
        syncNow()
    }

    private func schedule(after seconds: TimeInterval) {
        guard rootURL != nil else { return }
        debounce?.cancel()
        let work = DispatchWorkItem { [weak self] in self?.syncNow() }
        debounce = work
        DispatchQueue.main.asyncAfter(deadline: .now() + seconds, execute: work)
    }

    /// Watches the devices folder so other Macs' changes arrive promptly.
    private func watch(_ devices: URL) {
        guard watchedPath != devices.path else { return }
        watcher?.cancel()
        let fd = open(devices.path, O_EVTONLY)
        guard fd >= 0 else { return }
        let source = DispatchSource.makeFileSystemObjectSource(fileDescriptor: fd, eventMask: [.write, .rename], queue: .main)
        source.setEventHandler { [weak self] in self?.schedule(after: 1) }
        source.setCancelHandler { close(fd) }
        source.resume()
        watcher = source
        watchedPath = devices.path
    }

    // MARK: Sync pass

    func syncNow() {
        guard let store, let root = rootURL, !store.applyingSync else { return }
        do {
            try run(store: store, root: root)
            lastSync = Date()
            lastError = nil
        } catch {
            lastError = error.localizedDescription
        }
    }

    private func fingerprint<T: Encodable>(_ value: T) -> String {
        let encoder = JSONEncoder()
        encoder.outputFormatting = .sortedKeys
        let data = (try? encoder.encode(value)) ?? Data()
        var hash: UInt64 = 0xcbf29ce484222325
        for byte in data { hash = (hash ^ UInt64(byte)) &* 0x100000001b3 }
        return String(hash, radix: 16)
    }

    private func run(store: BrowserStore, root: URL) throws {
        let fm = FileManager.default
        let devices = root.appendingPathComponent("devices", isDirectory: true)
        let filesRoot = root.appendingPathComponent("files", isDirectory: true)
        try fm.createDirectory(at: devices, withIntermediateDirectories: true)
        try fm.createDirectory(at: filesRoot, withIntermediateDirectories: true)
        watch(devices)
        let now = Date()

        // 1. Local records, bumping modifiedAt for anything that changed since the last pass.
        var localSpaces: [UUID: SyncedSpace] = [:]
        for space in store.state.spaces {
            localSpaces[space.id] = SyncedSpace(name: space.name, icon: space.icon, theme: space.theme, profileID: space.profileID,
                                                pinned: SyncedSpace.sanitized(space.pinned))
        }
        let localLayout = SyncedLayout(favorites: SyncedSpace.sanitized(store.state.favorites),
                                       spaceOrder: store.state.spaces.map(\.id), profiles: store.state.profiles)
        func touch(_ id: UUID, fingerprint fp: String) {
            let key = id.uuidString
            if let m = meta.records[key], !m.deleted, m.fingerprint == fp { return }
            meta.records[key] = MetaEntry(modifiedAt: now, deviceID: deviceID, deleted: false, fingerprint: fp)
        }
        for (id, value) in localSpaces { touch(id, fingerprint: fingerprint(value)) }
        touch(Self.layoutID, fingerprint: fingerprint(localLayout))
        for (key, entry) in meta.records where !entry.deleted {
            guard let id = UUID(uuidString: key), id != Self.layoutID, localSpaces[id] == nil else { continue }
            meta.records[key] = MetaEntry(modifiedAt: now, deviceID: deviceID, deleted: true, fingerprint: "")
        }

        func ownSpaceRecords() -> [SyncRecord<SyncedSpace>] {
            meta.records.compactMap { key, m in
                guard let id = UUID(uuidString: key), id != Self.layoutID else { return nil }
                return SyncRecord(id: id, modifiedAt: m.modifiedAt, deleted: m.deleted, deviceID: m.deviceID, value: m.deleted ? nil : localSpaces[id])
            }
        }
        let layoutMeta = meta.records[Self.layoutID.uuidString]!
        let ownLayout = SyncRecord(id: Self.layoutID, modifiedAt: layoutMeta.modifiedAt, deleted: false, deviceID: layoutMeta.deviceID, value: localLayout)

        // 2. Everyone else's files.
        let decoder = JSONDecoder()
        var otherSpaces: [[SyncRecord<SyncedSpace>]] = []
        var otherLayouts: [[SyncRecord<SyncedLayout>]] = []
        var otherFiles: [SyncFileEntry] = []
        for url in (try? fm.contentsOfDirectory(at: devices, includingPropertiesForKeys: nil)) ?? [] where url.pathExtension == "json" {
            guard let data = try? Data(contentsOf: url), let file = try? decoder.decode(DeviceFile.self, from: data), file.deviceID != deviceID else { continue }
            otherSpaces.append(file.spaces)
            otherLayouts.append(file.layout)
            otherFiles += file.files
        }

        // 3. Merge and apply what changed.
        let mergedSpaces = mergeRecords([ownSpaceRecords()] + otherSpaces)
        let mergedLayout = mergeRecords([[ownLayout]] + otherLayouts).first
        var updates: [(id: UUID, value: SyncedSpace)] = []
        var deletions: Set<UUID> = []
        for winner in mergedSpaces {
            let key = winner.id.uuidString
            let mine = meta.records[key]
            if winner.deviceID == deviceID, let mine, mine.modifiedAt == winner.modifiedAt { continue }
            if winner.deleted {
                if localSpaces[winner.id] != nil, localSpaces.count - deletions.count > 1 { deletions.insert(winner.id) }
                meta.records[key] = MetaEntry(modifiedAt: winner.modifiedAt, deviceID: winner.deviceID, deleted: true, fingerprint: "")
            } else if let value = winner.value {
                let fp = fingerprint(value)
                if mine?.fingerprint != fp || mine?.deleted == true { updates.append((winner.id, value)) }
                meta.records[key] = MetaEntry(modifiedAt: winner.modifiedAt, deviceID: winner.deviceID, deleted: false, fingerprint: fp)
            }
        }
        var layoutUpdate: SyncedLayout?
        if let winner = mergedLayout, winner.deviceID != deviceID || winner.modifiedAt != layoutMeta.modifiedAt, let value = winner.value {
            let fp = fingerprint(value)
            if fp != layoutMeta.fingerprint { layoutUpdate = value }
            meta.records[Self.layoutID.uuidString] = MetaEntry(modifiedAt: winner.modifiedAt, deviceID: winner.deviceID, deleted: false, fingerprint: fp)
        }
        if !updates.isEmpty || !deletions.isEmpty || layoutUpdate != nil {
            store.applySynced(spaces: updates, deleted: deletions, layout: layoutUpdate)
        }

        // 4. Notes and easels in synced scope.
        try syncFiles(store: store, filesRoot: filesRoot, others: otherFiles)

        // 5. Write this device's file (the merged view), only if it changed.
        let cutoff = now.addingTimeInterval(-Self.tombstoneLifetime)
        let spaces = purgeTombstones(mergeRecords([ownSpaceRecords()] + otherSpaces), olderThan: cutoff)
        for key in meta.records.keys where meta.records[key]!.deleted && meta.records[key]!.modifiedAt < cutoff { meta.records[key] = nil }
        let layoutRecords = [mergedLayout ?? ownLayout]
        let file = DeviceFile(deviceID: deviceID, written: now, spaces: spaces, layout: layoutRecords, files: Array(meta.files.values))
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        let out = devices.appendingPathComponent("\(deviceID).json")
        let existing = (try? Data(contentsOf: out)).flatMap { try? decoder.decode(DeviceFile.self, from: $0) }
        if existing == nil || existing!.spaces != file.spaces || existing!.layout != file.layout || existing!.files != file.files {
            try encoder.encode(file).write(to: out, options: .atomic)
        }
        if let data = try? JSONEncoder().encode(meta) { try? data.write(to: metaURL, options: .atomic) }
    }

    // MARK: Note and easel files

    private func localFileURL(for item: SidebarItem) -> (url: URL, remoteName: String)? {
        if let note = item.noteData { return (NoteFiles.url(for: note.id), "note.rtfd") }
        if let easel = item.easelData { return (EaselFiles.folder(easel.id), "easel") }
        return nil
    }

    private func modificationDate(_ url: URL) -> Date? {
        // An easel's folder mtime misses edits to easel.json; use the newest entry.
        var newest = (try? url.resourceValues(forKeys: [.contentModificationDateKey]))?.contentModificationDate
        if let entries = try? FileManager.default.contentsOfDirectory(at: url, includingPropertiesForKeys: [.contentModificationDateKey]) {
            for entry in entries {
                if let d = (try? entry.resourceValues(forKeys: [.contentModificationDateKey]))?.contentModificationDate, d > (newest ?? .distantPast) { newest = d }
            }
        }
        return newest
    }

    private func replace(_ destination: URL, with source: URL) throws {
        let fm = FileManager.default
        try fm.createDirectory(at: destination.deletingLastPathComponent(), withIntermediateDirectories: true)
        let staging = destination.deletingLastPathComponent().appendingPathComponent(".incoming-\(UUID().uuidString)")
        try fm.copyItem(at: source, to: staging)
        if fm.fileExists(atPath: destination.path) { try fm.removeItem(at: destination) }
        try fm.moveItem(at: staging, to: destination)
    }

    private func syncFiles(store: BrowserStore, filesRoot: URL, others: [SyncFileEntry]) throws {
        var scope: [SidebarItem] = store.state.favorites.flattenedRows.filter(\.isDocument)
        for space in store.state.spaces { scope += space.pinned.flattenedRows.filter(\.isDocument) }
        var best: [UUID: SyncFileEntry] = [:]
        for entry in others {
            if let cur = best[entry.id], (cur.modifiedAt, cur.deviceID) >= (entry.modifiedAt, entry.deviceID) { continue }
            best[entry.id] = entry
        }
        for item in scope {
            guard let (local, remoteName) = localFileURL(for: item) else { continue }
            let id = item.noteData?.id ?? item.easelData!.id
            let remote = filesRoot.appendingPathComponent(id.uuidString, isDirectory: true).appendingPathComponent(remoteName)
            let localDate = FileManager.default.fileExists(atPath: local.path) ? modificationDate(local) : nil
            let known = meta.files[id.uuidString]
            if let winner = best[id], winner.modifiedAt > (known?.modifiedAt ?? .distantPast), winner.modifiedAt > (localDate ?? .distantPast).addingTimeInterval(1),
               FileManager.default.fileExists(atPath: remote.path) {
                // Another device has the newer copy.
                try replace(local, with: remote)
                meta.files[id.uuidString] = SyncFileEntry(id: id, modifiedAt: winner.modifiedAt, deviceID: winner.deviceID)
            } else if let localDate, localDate > (known?.modifiedAt ?? .distantPast).addingTimeInterval(1) || (known == nil && best[id] == nil) {
                // This device's copy is new.
                try replace(remote, with: local)
                meta.files[id.uuidString] = SyncFileEntry(id: id, modifiedAt: localDate, deviceID: deviceID)
            }
        }
    }
}
