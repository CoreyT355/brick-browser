import BrickEngine
import Foundation

/// Brick's ad blocker: downloads filter lists from their publishers at
/// runtime (nothing is bundled), compiles them with the native engine, and
/// keeps per-site preferences.
final class AdblockService: ObservableObject {
    struct FilterList {
        let name: String
        let file: String
        let url: URL
        /// Allowed to use privileged (trusted-*) scriptlets, as uBlock-style blockers do for uAssets.
        var trusted: Bool { file.hasPrefix("uassets-") }
    }

    /// Fetched from their publishers; licenses are noted in `credits`.
    static let lists: [FilterList] = [
        FilterList(name: "EasyList", file: "easylist.txt",
                   url: URL(string: "https://easylist.to/easylist/easylist.txt")!),
        FilterList(name: "EasyPrivacy", file: "easyprivacy.txt",
                   url: URL(string: "https://easylist.to/easylist/easyprivacy.txt")!),
        FilterList(name: "uAssets filters", file: "uassets-filters.txt",
                   url: URL(string: "https://ublockorigin.github.io/uAssets/filters/filters.txt")!),
        FilterList(name: "uAssets privacy", file: "uassets-privacy.txt",
                   url: URL(string: "https://ublockorigin.github.io/uAssets/filters/privacy.txt")!),
        FilterList(name: "uAssets badware", file: "uassets-badware.txt",
                   url: URL(string: "https://ublockorigin.github.io/uAssets/filters/badware.txt")!),
        FilterList(name: "uAssets quick fixes", file: "uassets-quick-fixes.txt",
                   url: URL(string: "https://ublockorigin.github.io/uAssets/filters/quick-fixes.txt")!),
        FilterList(name: "uAssets unbreak", file: "uassets-unbreak.txt",
                   url: URL(string: "https://ublockorigin.github.io/uAssets/filters/unbreak.txt")!),
    ]
    /// Scriptlet + redirect resources in adblock-rust's JSON format.
    static let resourcesURL = URL(string: "https://raw.githubusercontent.com/brave/adblock-resources/master/dist/resources.json")!

    static let credits = """
    Blocking engine: adblock-rust by Brave (MPL-2.0). Filter lists are downloaded from their \
    publishers: EasyList and EasyPrivacy (easylist.to, GPLv3 / CC BY-SA 3.0) and the uAssets \
    community lists (GPLv3). Scriptlets © Raymond Hill and contributors (GPLv3). \
    Full notices: Brick.app/Contents/Resources/Licenses.
    """

    static let refreshInterval: TimeInterval = 4 * 24 * 60 * 60

    @Published private(set) var isUpdating = false
    @Published private(set) var lastUpdated: Date?
    @Published private(set) var lastError: String?
    @Published private(set) var enabled: Bool
    @Published private(set) var disabledHosts: Set<String>

    private let defaults = UserDefaults.standard
    private var refreshTimer: Timer?

    static var directory: URL { BrickConfig.supportDirectory.appendingPathComponent("Adblock", isDirectory: true) }
    private var listsDirectory: URL { Self.directory.appendingPathComponent("lists", isDirectory: true) }

    /// Must run before BKEngine.start so renderers learn the directory.
    static func configureDirectory() {
        BKAdblock.directory = directory.path
    }

    init() {
        enabled = defaults.object(forKey: "adblock.enabled") as? Bool ?? true
        disabledHosts = Set(defaults.stringArray(forKey: "adblock.disabledHosts") ?? [])
        lastUpdated = defaults.object(forKey: "adblock.lastUpdated") as? Date
    }

    func start() {
        BKAdblock.enabled = enabled
        BKAdblock.disabledHosts = disabledHosts
        // Re-merge so an app update's bundled scriptlets apply without a list refresh.
        Self.writeMergedResources(extras: try? String(contentsOf: Self.extrasURL, encoding: .utf8))
        let loaded = BKAdblock.loadSavedEngine()
        let stale = lastUpdated.map { Date().timeIntervalSince($0) > Self.refreshInterval } ?? true
        if !loaded || stale { update() }
        refreshTimer = Timer.scheduledTimer(withTimeInterval: 6 * 60 * 60, repeats: true) { [weak self] _ in
            guard let self, let last = self.lastUpdated,
                  Date().timeIntervalSince(last) > Self.refreshInterval else { return }
            self.update()
        }
    }

    // MARK: Preferences

    func setEnabled(_ on: Bool) {
        enabled = on
        defaults.set(on, forKey: "adblock.enabled")
        BKAdblock.enabled = on
    }

    func isEnabled(for host: String) -> Bool { enabled && !disabledHosts.contains(host) }

    func setEnabled(_ on: Bool, for host: String) {
        if on { disabledHosts.remove(host) } else { disabledHosts.insert(host) }
        defaults.set(Array(disabledHosts).sorted(), forKey: "adblock.disabledHosts")
        BKAdblock.disabledHosts = disabledHosts
    }

    // MARK: Updating

    func update() {
        guard !isUpdating else { return }
        isUpdating = true
        lastError = nil
        Task.detached(priority: .utility) { [listsDirectory] in
            try? FileManager.default.createDirectory(at: listsDirectory, withIntermediateDirectories: true)
            var texts: [String] = []
            let trusted = NSMutableIndexSet()
            var failures: [String] = []
            for list in Self.lists {
                let cached = listsDirectory.appendingPathComponent(list.file)
                var text = await Self.download(list.url)
                if text != nil { try? text!.write(to: cached, atomically: true, encoding: .utf8) }
                else { text = try? String(contentsOf: cached, encoding: .utf8) }  // offline fallback
                if let text {
                    if list.trusted { trusted.add(texts.count) }
                    texts.append(text)
                } else {
                    failures.append(list.name)
                }
            }
            var extras = await Self.download(Self.resourcesURL)
            if extras != nil { try? extras!.write(to: Self.extrasURL, atomically: true, encoding: .utf8) }
            else { extras = try? String(contentsOf: Self.extrasURL, encoding: .utf8) }
            let resources = Self.writeMergedResources(extras: extras)
            let ok = !texts.isEmpty && BKAdblock.rebuild(withLists: texts, trusted: trusted as IndexSet, resourcesJSON: resources)
            let failed = failures
            await MainActor.run {
                self.isUpdating = false
                if ok {
                    self.lastUpdated = Date()
                    self.defaults.set(self.lastUpdated, forKey: "adblock.lastUpdated")
                }
                if !ok { self.lastError = "Couldn't update filter lists." }
                else if !failed.isEmpty { self.lastError = "Couldn't download: \(failed.joined(separator: ", "))" }
            }
        }
    }

    // MARK: Scriptlet resources

    /// Brave's extra resources, cached as downloaded.
    private static var extrasURL: URL { directory.appendingPathComponent("brave-resources.json") }

    /// Bundled scriptlet library (Contents/Resources/Adblock/scriptlets.json).
    private static var bundledScriptletsURL: URL? {
        Bundle.main.url(forResource: "scriptlets", withExtension: "json", subdirectory: "Adblock")
    }

    /// Bundled scriptlets + downloaded extras (bundled wins on name clashes),
    /// written to resources.json, which renderers also read.
    @discardableResult
    static func writeMergedResources(extras: String?) -> String? {
        func array(_ data: Data?) -> [[String: Any]] {
            (data.flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [[String: Any]]) ?? []
        }
        var merged = array(bundledScriptletsURL.flatMap { try? Data(contentsOf: $0) })
        let names = Set(merged.compactMap { $0["name"] as? String })
        merged += array(extras?.data(using: .utf8)).filter { !names.contains($0["name"] as? String ?? "") }
        guard !merged.isEmpty, let data = try? JSONSerialization.data(withJSONObject: merged),
              let json = String(data: data, encoding: .utf8) else { return nil }
        try? json.write(to: directory.appendingPathComponent("resources.json"), atomically: true, encoding: .utf8)
        return json
    }

    private static func download(_ url: URL) async -> String? {
        var request = URLRequest(url: url, timeoutInterval: 30)
        request.setValue("Brick", forHTTPHeaderField: "User-Agent")
        guard let (data, response) = try? await URLSession.shared.data(for: request),
              (response as? HTTPURLResponse)?.statusCode == 200,
              let text = String(data: data, encoding: .utf8), !text.isEmpty else { return nil }
        return text
    }
}
