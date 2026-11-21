import Foundation

struct ImportNode: Equatable {
    var title: String
    /// nil for a folder.
    var url: String?
    var children: [ImportNode] = []
}

struct ImportedSpace: Equatable {
    var name: String
    var pinned: [ImportNode]
    var favorites: [ImportNode]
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
        guard data != nil else { return nil }
        let children = children(of: item)
        guard data?["list"] != nil, !children.isEmpty else { return nil }
        return ImportNode(title: title.isEmpty ? "Folder" : title, url: nil, children: children)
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
        spaces.append(ImportedSpace(name: name.isEmpty ? "Arc Space" : name, pinned: pinnedID.map(rootChildren) ?? [], favorites: []))
    }
    guard !spaces.isEmpty else { throw ImportError(message: "No Arc spaces found") }
    // Favorites are global in Arc; they ride along with the first space.
    spaces[0].favorites = favoriteContainerIDs.flatMap(rootChildren)
    return spaces
}
