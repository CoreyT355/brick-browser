import Foundation
import SwiftUI

// Persisted model. Like Arc's StorableSidebar, the sidebar is a tree of typed
// items; a Space is a theme plus two containers (pinned tree, flat "today").

extension RGB {
    var color: Color { Color(red: r, green: g, blue: b) }
}

struct SpaceTheme: Codable, Hashable {
    var top: RGB
    var bottom: RGB

    static let names = ["Lavender", "Peach", "Mint", "Lime", "Slate"]

    /// Slate before the contrast audit; saved Spaces using it are upgraded on load.
    static let legacySlate = SpaceTheme(top: RGB(r: 0.40, g: 0.42, b: 0.50), bottom: RGB(r: 0.22, g: 0.23, b: 0.30))

    /// Private windows: fixed and dark.
    static let privateTheme = SpaceTheme(top: RGB(r: 0.17, g: 0.16, b: 0.22), bottom: RGB(r: 0.08, g: 0.07, b: 0.12))

    static let presets: [SpaceTheme] = [
        SpaceTheme(top: RGB(r: 0.55, g: 0.62, b: 0.98), bottom: RGB(r: 0.78, g: 0.58, b: 0.95)),
        SpaceTheme(top: RGB(r: 0.98, g: 0.70, b: 0.52), bottom: RGB(r: 0.96, g: 0.50, b: 0.60)),
        SpaceTheme(top: RGB(r: 0.45, g: 0.85, b: 0.72), bottom: RGB(r: 0.35, g: 0.62, b: 0.88)),
        SpaceTheme(top: RGB(r: 0.92, g: 0.88, b: 0.55), bottom: RGB(r: 0.62, g: 0.85, b: 0.55)),
        SpaceTheme(top: RGB(r: 0.34, g: 0.36, b: 0.44), bottom: RGB(r: 0.20, g: 0.21, b: 0.28)),
    ]
}

struct TabData: Codable, Hashable {
    /// Where a pinned/favorite tab "lives"; closing it resets to here.
    var savedURL: String
    /// Last URL the page was actually on.
    var currentURL: String?
    var faviconURL: String?

    var url: String { currentURL ?? savedURL }
}

struct FolderData: Codable, Hashable {
    var children: [SidebarItem] = []
    var isExpanded: Bool = true
}

/// Two to four tabs shown side by side. One sidebar row; never contains folders or other splits.
struct SplitData: Codable, Hashable {
    var children: [SidebarItem]
    /// One share per child, summing to 1.
    var fractions: [Double]
    var focusedIndex: Int = 0

    init(children: [SidebarItem], fractions: [Double]? = nil, focusedIndex: Int = 0) {
        self.children = children
        self.fractions = fractions ?? Array(repeating: 1 / Double(max(1, children.count)), count: children.count)
        self.focusedIndex = focusedIndex
    }

    var focusedChild: SidebarItem? { children.indices.contains(focusedIndex) ? children[focusedIndex] : children.first }
}

/// A rich-text note; its content lives in Notes/<id>.rtfd.
struct NoteData: Codable, Hashable {
    var id = UUID()
    /// True once the user renamed the note in the sidebar: the title stops following the first line.
    var fixedTitle = false

    init(id: UUID = UUID(), fixedTitle: Bool = false) { self.id = id; self.fixedTitle = fixedTitle }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        id = try c.decode(UUID.self, forKey: .id)
        fixedTitle = try c.decodeIfPresent(Bool.self, forKey: .fixedTitle) ?? false
    }
}

/// A freeform canvas; its content lives in Easels/<id>/easel.json.
struct EaselData: Codable, Hashable {
    var id = UUID()
}

struct SidebarItem: Codable, Identifiable, Hashable {
    enum Kind: Codable, Hashable {
        case tab(TabData)
        case folder(FolderData)
        case split(SplitData)
        case note(NoteData)
        case easel(EaselData)
    }

    var id = UUID()
    var title: String
    var kind: Kind
    var createdAt = Date()
    var lastActiveAt = Date()

    static func tab(_ url: String, title: String? = nil) -> SidebarItem {
        SidebarItem(title: title ?? url.displayHost, kind: .tab(TabData(savedURL: url)))
    }
    static func folder(_ title: String, children: [SidebarItem] = []) -> SidebarItem {
        SidebarItem(title: title, kind: .folder(FolderData(children: children)))
    }

    var tabData: TabData? {
        if case .tab(let data) = kind { return data }
        return nil
    }
    var noteData: NoteData? {
        if case .note(let n) = kind { return n }
        return nil
    }
    var easelData: EaselData? {
        if case .easel(let e) = kind { return e }
        return nil
    }
    /// Notes and easels: documents shown in the page area instead of a web page.
    var isDocument: Bool { noteData != nil || easelData != nil }
    var isFolder: Bool { if case .folder = kind { return true }; return false }
    var splitData: SplitData? {
        if case .split(let s) = kind { return s }
        return nil
    }

    /// Children of a folder or split (empty for a tab).
    var childItems: [SidebarItem] {
        switch kind {
        case .tab, .note, .easel: []
        case .folder(let f): f.children
        case .split(let s): s.children
        }
    }

    /// Replaces a folder's or split's children (no-op for a tab).
    mutating func setChildItems(_ children: [SidebarItem]) {
        switch kind {
        case .tab, .note, .easel: break
        case .folder(var f): f.children = children; kind = .folder(f)
        case .split(var s): s.children = children; kind = .split(s)
        }
    }
}

struct Space: Codable, Identifiable, Hashable {
    var id = UUID()
    var name: String
    var icon: String
    var theme: SpaceTheme
    var pinned: [SidebarItem] = []
    var today: [SidebarItem] = []
    var selectedItemID: UUID?
    /// The browsing profile this space uses; nil is the default profile.
    var profileID: UUID?
}

/// A named browsing profile (cookies, storage, cache, permissions are separate per profile).
struct Profile: Codable, Identifiable, Hashable {
    var id = UUID()
    var name: String
}

struct ArchivedTab: Codable, Identifiable, Hashable {
    var id = UUID()
    var title: String
    var url: String
    var archivedAt = Date()
    var spaceID: UUID
}

struct BrickState: Codable {
    var version = 1
    var favorites: [SidebarItem] = []
    var spaces: [Space]
    var selectedSpaceID: UUID
    var archive: [ArchivedTab] = []
    var sidebarVisible = true
    var profiles: [Profile] = []

    static func initial() -> BrickState {
        let welcome = SidebarItem.tab("https://www.google.com", title: "Google")
        let personal = Space(
            name: "Personal", icon: "🏠", theme: SpaceTheme.presets[0],
            pinned: [.tab("https://github.com", title: "GitHub")],
            today: [welcome],
            selectedItemID: welcome.id
        )
        let work = Space(name: "Work", icon: "💼", theme: SpaceTheme.presets[2])
        return BrickState(
            favorites: [.tab("https://mail.google.com", title: "Mail"),
                        .tab("https://calendar.google.com", title: "Calendar")],
            spaces: [personal, work],
            selectedSpaceID: personal.id
        )
    }
}

// Written as an extension so the memberwise initialiser survives. Keys added after v1 are optional
// on disk: older State.json files decode with defaults.
extension BrickState {
    private enum CodingKeys: String, CodingKey {
        case version, favorites, spaces, selectedSpaceID, archive, sidebarVisible, profiles
    }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        version = try c.decodeIfPresent(Int.self, forKey: .version) ?? 1
        favorites = try c.decodeIfPresent([SidebarItem].self, forKey: .favorites) ?? []
        spaces = try c.decode([Space].self, forKey: .spaces)
        selectedSpaceID = try c.decode(UUID.self, forKey: .selectedSpaceID)
        archive = try c.decodeIfPresent([ArchivedTab].self, forKey: .archive) ?? []
        sidebarVisible = try c.decodeIfPresent(Bool.self, forKey: .sidebarVisible) ?? true
        profiles = try c.decodeIfPresent([Profile].self, forKey: .profiles) ?? []
    }
}

extension BrickState {
    mutating func migrate() {
        for i in spaces.indices where spaces[i].theme == SpaceTheme.legacySlate {
            spaces[i].theme = SpaceTheme.presets[4]
        }
    }
}

// MARK: - Tree helpers

extension Array where Element == SidebarItem {
    func find(_ id: UUID) -> SidebarItem? {
        for item in self {
            if item.id == id { return item }
            if let hit = item.childItems.find(id) { return hit }
        }
        return nil
    }

    /// Mutates the item with `id` anywhere in the tree. Returns true if found.
    @discardableResult
    mutating func mutate(_ id: UUID, _ body: (inout SidebarItem) -> Void) -> Bool {
        for i in indices {
            if self[i].id == id { body(&self[i]); return true }
            var children = self[i].childItems
            if !children.isEmpty, children.mutate(id, body) {
                self[i].setChildItems(children)
                return true
            }
        }
        return false
    }

    /// Removes and returns the item with `id` anywhere in the tree.
    mutating func remove(_ id: UUID) -> SidebarItem? {
        if let i = firstIndex(where: { $0.id == id }) { return remove(at: i) }
        for i in indices {
            var children = self[i].childItems
            if !children.isEmpty, let hit = children.remove(id) {
                self[i].setChildItems(children)
                return hit
            }
        }
        return nil
    }

    /// Replaces the item with `id` (anywhere in the tree) by `items`, in place. Returns true if found.
    @discardableResult
    mutating func replace(_ id: UUID, with items: [SidebarItem]) -> Bool {
        if let i = firstIndex(where: { $0.id == id }) {
            replaceSubrange(i...i, with: items)
            return true
        }
        for i in indices {
            var children = self[i].childItems
            if !children.isEmpty, children.replace(id, with: items) {
                self[i].setChildItems(children)
                return true
            }
        }
        return false
    }

    /// Every item that can be a selection row (tabs and splits), flattening folders but not splits.
    var flattenedRows: [SidebarItem] {
        flatMap { item -> [SidebarItem] in
            if case .folder(let f) = item.kind { return f.children.flattenedRows }
            return [item]
        }
    }

    /// Every tab in display order, flattening folders.
    var allTabs: [SidebarItem] {
        flatMap { item -> [SidebarItem] in
            switch item.kind {
            case .tab: return [item]
            case .note, .easel: return []
            case .folder(let f): return f.children.allTabs
            case .split(let s): return s.children.allTabs
            }
        }
    }
}

// MARK: - URL helpers

extension String {
    var displayHost: String {
        guard let host = URL(string: self)?.host else { return self }
        return host.hasPrefix("www.") ? String(host.dropFirst(4)) : host
    }

    /// Turns command-bar input into a URL: explicit URLs, bare domains, or a search.
    var resolvedURL: String {
        let text = trimmingCharacters(in: .whitespacesAndNewlines)
        if text.contains("://") || text.hasPrefix("about:") { return text }
        let looksLikeHost = !text.contains(" ") && (text.contains(".") || text.hasPrefix("localhost"))
        if looksLikeHost { return "https://" + text }
        return BrickSettings.shared.searchEngine.url(for: text)
    }
}

enum BrickConfig {
    static var supportDirectory: URL {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        let dir = base.appendingPathComponent("Brick", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir
    }
}
