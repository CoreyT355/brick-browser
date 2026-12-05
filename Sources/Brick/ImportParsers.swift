import Foundation
import SQLite3

struct ImportNode: Equatable {
    var title: String
    /// nil for a folder.
    var url: String?
    var children: [ImportNode] = []
    /// An Arc split view: `children` are its tabs, shown side by side.
    var isSplit = false
    /// A tab's share of its split's width, when Arc recorded one.
    var splitFraction: Double?
}

struct ImportedSpace: Equatable {
    var name: String
    var pinned: [ImportNode]
    var favorites: [ImportNode]
    /// The space's emoji, when Arc's icon could be matched to one.
    var icon: String?
    /// The space's colours, when Arc had a theme for it.
    var theme: SpaceTheme?
}

struct ImportError: LocalizedError {
    let message: String
    var errorDescription: String? { message }
}

/// Tabs (url nodes) in a tree.
func countTabs(_ nodes: [ImportNode]) -> Int {
    nodes.reduce(0) { $0 + ($1.url != nil ? 1 : countTabs($1.children)) }
}

private func usableURL(_ s: String?) -> String? {
    guard let s, let scheme = URL(string: s)?.scheme?.lowercased(), ["http", "https", "file"].contains(scheme) else { return nil }
    return s
}

/// One folder node per non-empty root of a Chrome-family Bookmarks file.
func parseChromeBookmarks(_ data: Data) throws -> [ImportNode] {
    guard let root = try JSONSerialization.jsonObject(with: data) as? [String: Any] else {
        throw ImportError(message: "Not a bookmarks file.")
    }
    let roots = root["roots"] as? [String: Any] ?? [:]

    func convert(_ raw: Any) -> ImportNode? {
        guard let node = raw as? [String: Any] else { return nil }
        let title = (node["name"] as? String) ?? ""
        if node["type"] as? String == "url" {
            guard let url = usableURL(node["url"] as? String) else { return nil }
            return ImportNode(title: title.isEmpty ? url : title, url: url)
        }
        let children = (node["children"] as? [Any] ?? []).compactMap(convert)
        guard !children.isEmpty else { return nil }
        return ImportNode(title: title.isEmpty ? "Folder" : title, url: nil, children: children)
    }

    var result: [ImportNode] = []
    for (key, title) in [("bookmark_bar", "Bookmarks Bar"), ("other", "Other Bookmarks"), ("synced", "Mobile Bookmarks")] {
        guard let rootNode = roots[key] as? [String: Any] else { continue }
        let children = (rootNode["children"] as? [Any] ?? []).compactMap(convert)
        if !children.isEmpty { result.append(ImportNode(title: title, url: nil, children: children)) }
    }
    return result
}

/// Spaces, pinned trees and favorites from Arc's undocumented StorableSidebar.json; unknown shapes are skipped.
func parseArcSidebar(_ data: Data) throws -> [ImportedSpace] {
    guard let root = try JSONSerialization.jsonObject(with: data) as? [String: Any] else {
        throw ImportError(message: "Not an Arc sidebar file.")
    }
    let sidebar = root["sidebar"] as? [String: Any] ?? root
    let containers = (sidebar["containers"] as? [Any] ?? []).compactMap { $0 as? [String: Any] }

    /// Arc stores id strings and objects alternating in one array (objects alone also occur).
    func entries(_ raw: Any?) -> [(id: String, object: [String: Any])] {
        guard let array = raw as? [Any] else { return [] }
        var result: [(String, [String: Any])] = []
        var pendingID: String?
        for element in array {
            if let s = element as? String { pendingID = s; continue }
            if let object = element as? [String: Any] {
                if let id = (object["id"] as? String) ?? pendingID { result.append((id, object)) }
            }
            pendingID = nil
        }
        return result
    }

    var items: [String: [String: Any]] = [:]
    var spaceObjects: [(id: String, object: [String: Any])] = []
    var favoriteContainerIDs: [String] = []
    for container in containers {
        for (id, object) in entries(container["items"]) { items[id] = object }
        for entry in entries(container["spaces"]) where !spaceObjects.contains(where: { $0.id == entry.id }) { spaceObjects.append(entry) }
        for element in container["topAppsContainerIDs"] as? [Any] ?? [] {
            if let id = element as? String { favoriteContainerIDs.append(id) }
        }
    }

    var visited = Set<String>()
    func node(_ id: String) -> ImportNode? {
        guard let item = items[id], visited.insert(id).inserted else { return nil }
        let data = item["data"] as? [String: Any]
        let title = (item["title"] as? String) ?? ""
        if let tab = data?["tab"] as? [String: Any] {
            guard let url = usableURL(tab["savedURL"] as? String) else { return nil }
            let name = (tab["savedTitle"] as? String) ?? (title.isEmpty ? url : title)
            return ImportNode(title: name.isEmpty ? url : name, url: url)
        }
        if let split = data?["splitView"] as? [String: Any] { return splitNode(item, split, title: title) }
        guard data != nil else { return nil }
        let children = children(of: item)
        guard data?["list"] != nil, !children.isEmpty else { return nil }
        return ImportNode(title: title.isEmpty ? "Folder" : title, url: nil, children: children)
    }
    /// A split of two to four tabs; one tab comes back as itself, more than four as a folder.
    func splitNode(_ item: [String: Any], _ split: [String: Any], title: String) -> ImportNode? {
        var factors: [String: Double] = [:]
        let raw = split["itemWidthFactors"] as? [Any] ?? []
        for (i, element) in raw.enumerated() where i + 1 < raw.count {
            if let id = element as? String, let value = (raw[i + 1] as? NSNumber)?.doubleValue, value > 0, value < 1 { factors[id] = value }
        }
        var tabs: [ImportNode] = []
        for case let id as String in item["childrenIds"] as? [Any] ?? [] {
            guard var tab = node(id) else { continue }
            if tab.url == nil { tabs.append(contentsOf: tab.children.filter { $0.url != nil }); continue }
            tab.splitFraction = factors[id]
            tabs.append(tab)
        }
        switch tabs.count {
        case 0: return nil
        case 1: return tabs[0]
        case 2...4:
            let name = title.isEmpty ? tabs.map(\.title).joined(separator: " | ") : title
            return ImportNode(title: name, url: nil, children: tabs, isSplit: true)
        default:
            return ImportNode(title: title.isEmpty ? "Split" : title, url: nil, children: tabs)
        }
    }
    func children(of item: [String: Any]) -> [ImportNode] {
        (item["childrenIds"] as? [Any] ?? []).compactMap { ($0 as? String).flatMap(node) }
    }
    /// The children of a container item (the pinned or top-apps root).
    func rootChildren(_ id: String) -> [ImportNode] {
        guard let container = items[id] else { return [] }
        return children(of: container)
    }

    var spaces: [ImportedSpace] = []
    for (_, object) in spaceObjects {
        let ids = object["containerIDs"] as? [Any] ?? []
        var pinnedID: String?
        for (i, element) in ids.enumerated() where (element as? String) == "pinned" && i + 1 < ids.count { pinnedID = ids[i + 1] as? String }
        let name = (object["title"] as? String) ?? (object["name"] as? String) ?? "Arc Space"
        let custom = object["customInfo"] as? [String: Any]
        spaces.append(ImportedSpace(name: name.isEmpty ? "Arc Space" : name, pinned: pinnedID.map(rootChildren) ?? [], favorites: [],
                                    icon: arcSpaceIcon(custom?["iconType"]), theme: arcSpaceTheme(custom?["windowTheme"])))
    }
    guard !spaces.isEmpty else { throw ImportError(message: "No Arc spaces found") }
    // Favorites are global in Arc; they ride along with the first space.
    spaces[0].favorites = favoriteContainerIDs.flatMap(rootChildren)
    return spaces
}

/// Arc's built-in space icons, by name, as the nearest emoji. Unknown names fall back to Brick's own choice.
private let arcIconEmoji: [String: String] = [
    "planet": "🪐", "filetrayfull": "🗂", "construction": "🚧", "skull": "💀", "server": "🖥", "star": "⭐️",
    "heart": "❤️", "briefcase": "💼", "house": "🏠", "home": "🏠", "book": "📚", "books": "📚", "code": "💻",
    "terminal": "💻", "laptop": "💻", "music": "🎵", "gamecontroller": "🎮", "game": "🎮", "globe": "🌐",
    "bolt": "⚡️", "lightning": "⚡️", "leaf": "🌿", "plant": "🌱", "flame": "🔥", "fire": "🔥", "moon": "🌙",
    "sun": "☀️", "cart": "🛒", "bag": "🛍", "graduationcap": "🎓", "school": "🎓", "airplane": "✈️",
    "camera": "📷", "paintbrush": "🎨", "palette": "🎨", "flask": "🧪", "beaker": "🧪", "rocket": "🚀",
    "money": "💰", "dollar": "💵", "chart": "📈", "calendar": "📅", "mail": "✉️", "envelope": "✉️",
    "person": "👤", "people": "👥", "film": "🎬", "tv": "📺", "pencil": "✏️", "folder": "📁", "bookmark": "🔖",
    "lock": "🔒", "key": "🔑", "gift": "🎁", "coffee": "☕️", "dog": "🐶", "cat": "🐱", "tree": "🌳",
    "mountain": "⛰", "flag": "🚩", "trophy": "🏆", "puzzle": "🧩", "lightbulb": "💡", "sparkles": "✨",
]

/// An Arc space's icon as an emoji: Arc's own emoji when it has one, else its named icon mapped to the nearest emoji.
func arcSpaceIcon(_ raw: Any?) -> String? {
    guard let icon = raw as? [String: Any] else { return nil }
    if let emoji = icon["emoji_v2"] as? String, !emoji.isEmpty, emoji.count == 1 { return emoji }
    if let code = (icon["emoji"] as? NSNumber)?.uint32Value, let scalar = Unicode.Scalar(code), scalar.properties.isEmoji {
        return String(Character(scalar))
    }
    if let name = icon["icon"] as? String { return arcIconEmoji[name.lowercased()] }
    return nil
}

/// An Arc space's colours as a Brick gradient: Arc's two gradient colours, or its single colour under its mid tone.
func arcSpaceTheme(_ raw: Any?) -> SpaceTheme? {
    guard let theme = raw as? [String: Any] else { return nil }
    func rgb(_ raw: Any?) -> RGB? {
        guard let c = raw as? [String: Any],
              let r = (c["red"] as? NSNumber)?.doubleValue, let g = (c["green"] as? NSNumber)?.doubleValue,
              let b = (c["blue"] as? NSNumber)?.doubleValue else { return nil }
        if let alpha = (c["alpha"] as? NSNumber)?.doubleValue, alpha <= 0 { return nil }
        let clamp = { (v: Double) in min(1, max(0, v)) }
        return RGB(r: clamp(r), g: clamp(g), b: clamp(b))
    }
    /// Arc wraps enum payloads as {"case": {"_0": value}}.
    func payload(_ raw: Any?, _ key: String) -> [String: Any]? {
        guard let wrapper = (raw as? [String: Any])?[key] as? [String: Any] else { return nil }
        return (wrapper["_0"] as? [String: Any]) ?? wrapper
    }
    let midTone = rgb((theme["primaryColorPalette"] as? [String: Any])?["midTone"])
    let style = payload((payload(theme["background"], "single")?["style"] as? [String: Any]), "color")
    if let gradient = payload(style, "blendedGradient") {
        let colors = (gradient["baseColors"] as? [Any] ?? []).compactMap(rgb)
        if colors.count >= 2 { return SpaceTheme(top: colors[0], bottom: colors[colors.count - 1]) }
        if let only = colors.first { return SpaceTheme(top: midTone ?? only, bottom: only) }
    }
    if let single = payload(style, "blendedSingleColor"), let color = rgb(single["color"]) {
        return SpaceTheme(top: midTone ?? color, bottom: color)
    }
    return midTone.map { SpaceTheme(top: $0, bottom: $0) }
}

/// Arc's per-profile History databases (Default first), found beside its sidebar file.
func arcHistoryFiles(besideSidebar sidebar: URL) -> [URL] {
    let userData = sidebar.deletingLastPathComponent().appendingPathComponent("User Data")
    let names = (try? FileManager.default.contentsOfDirectory(atPath: userData.path)) ?? []
    let profiles = ["Default"] + names.filter { $0.hasPrefix("Profile ") }.sorted()
    return profiles.map { userData.appendingPathComponent($0).appendingPathComponent("History") }
        .filter { FileManager.default.fileExists(atPath: $0.path) }
}

/// The most recently visited http(s) pages in a Chromium History database, newest first. The database is copied
/// first, so a running browser's lock doesn't matter and the original is never opened.
func readChromiumHistory(_ file: URL, limit: Int = 20_000) throws -> [HistoryEntry] {
    let folder = FileManager.default.temporaryDirectory.appendingPathComponent("brick-history-\(UUID().uuidString)")
    try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
    defer { try? FileManager.default.removeItem(at: folder) }
    let copy = folder.appendingPathComponent("History")
    try FileManager.default.copyItem(at: file, to: copy)
    for suffix in ["-journal", "-wal"] {
        let side = URL(fileURLWithPath: file.path + suffix)
        if FileManager.default.fileExists(atPath: side.path) { try? FileManager.default.copyItem(at: side, to: URL(fileURLWithPath: copy.path + suffix)) }
    }

    var db: OpaquePointer?
    guard sqlite3_open_v2(copy.path, &db, SQLITE_OPEN_READONLY, nil) == SQLITE_OK else {
        sqlite3_close(db)
        throw ImportError(message: "Couldn't read the history file.")
    }
    defer { sqlite3_close(db) }
    let sql = "SELECT url, title, visit_count, last_visit_time FROM urls WHERE hidden = 0 AND last_visit_time > 0 AND (url LIKE 'http://%' OR url LIKE 'https://%') ORDER BY last_visit_time DESC LIMIT ?"
    var statement: OpaquePointer?
    guard sqlite3_prepare_v2(db, sql, -1, &statement, nil) == SQLITE_OK else {
        sqlite3_finalize(statement)
        throw ImportError(message: "Not a history file.")
    }
    defer { sqlite3_finalize(statement) }
    sqlite3_bind_int64(statement, 1, Int64(max(0, limit)))

    var entries: [HistoryEntry] = []
    while sqlite3_step(statement) == SQLITE_ROW {
        guard let rawURL = sqlite3_column_text(statement, 0) else { continue }
        let url = String(cString: rawURL)
        guard url.hasPrefix("http://") || url.hasPrefix("https://") else { continue }
        let title = sqlite3_column_text(statement, 1).map { String(cString: $0) } ?? ""
        let visits = max(1, Int(sqlite3_column_int64(statement, 2)))
        // Chromium time: microseconds since 1601-01-01 UTC.
        let seconds = Double(sqlite3_column_int64(statement, 3)) / 1_000_000 - 11_644_473_600
        entries.append(HistoryEntry(url: url, title: title, lastVisit: Date(timeIntervalSince1970: seconds), visitCount: visits))
    }
    return entries
}
