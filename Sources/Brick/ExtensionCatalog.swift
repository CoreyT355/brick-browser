import Foundation

/// An installed extension as Brick shows it in the sidebar: its name and the icon file of its toolbar button.
struct ExtensionInfo: Equatable {
    let id: String
    let name: String
    let iconPath: String?
}

/// Reads a Chrome profile folder's installed extensions (Secure Preferences / Preferences and each extension's
/// manifest.json) and its pinned order. Foundation only, so it can be tested on its own.
struct ExtensionCatalog {
    /// Installed, enabled, user-visible extensions by id.
    var extensions: [String: ExtensionInfo] = [:]
    /// Ids in Chrome's pinned (toolbar) order.
    var pinned: [String] = []

    init(extensions: [String: ExtensionInfo] = [:], pinned: [String] = []) {
        self.extensions = extensions
        self.pinned = pinned
    }

    /// Reads the profile folder; an unreadable or missing folder gives an empty catalog.
    init(profileDirectory dir: String) {
        let prefs = Self.json(at: dir + "/Preferences")
        let secure = Self.json(at: dir + "/Secure Preferences")
        var settings: [String: [String: Any]] = [:]
        for source in [prefs, secure] {
            let ext = source?["extensions"] as? [String: Any]
            for (id, value) in (ext?["settings"] as? [String: Any]) ?? [:] {
                if let v = value as? [String: Any] { settings[id, default: [:]].merge(v) { _, new in new } }
            }
        }
        for (id, s) in settings {
            if let info = Self.info(id: id, settings: s, profileDirectory: dir) { extensions[id] = info }
        }
        let prefsExt = (prefs?["extensions"] as? [String: Any]) ?? (secure?["extensions"] as? [String: Any])
        pinned = ((prefsExt?["pinned_extensions"] as? [String]) ?? []).filter { extensions[$0] != nil }
    }

    // MARK: Reading

    private static func json(at path: String) -> [String: Any]? {
        guard let data = FileManager.default.contents(atPath: path) else { return nil }
        return (try? JSONSerialization.jsonObject(with: data)) as? [String: Any]
    }

    /// Location values Chrome uses for component and built-in extensions, which Brick doesn't show.
    private static let hiddenLocations: Set<Int> = [5, 10]  // COMPONENT, EXTERNAL_COMPONENT

    private static func info(id: String, settings s: [String: Any], profileDirectory dir: String) -> ExtensionInfo? {
        if let location = s["location"] as? Int, hiddenLocations.contains(location) { return nil }
        if let reasons = s["disable_reasons"] as? [Any], !reasons.isEmpty { return nil }
        if let reasons = s["disable_reasons"] as? Int, reasons != 0 { return nil }
        guard let rawPath = s["path"] as? String, !rawPath.isEmpty else { return nil }
        let folder = rawPath.hasPrefix("/") ? rawPath : dir + "/Extensions/" + rawPath
        guard let manifest = json(at: folder + "/manifest.json") else { return nil }
        let rawName = manifest["name"] as? String ?? id
        let name = localized(rawName, folder: folder, defaultLocale: manifest["default_locale"] as? String)
        let action = (manifest["action"] ?? manifest["browser_action"] ?? manifest["page_action"]) as? [String: Any]
        let icon = iconFile(action?["default_icon"]) ?? iconFile(manifest["icons"])
        let iconPath = icon.map { folder + "/" + $0.trimmingCharacters(in: CharacterSet(charactersIn: "/")) }
        return ExtensionInfo(id: id, name: name, iconPath: iconPath)
    }

    /// "__MSG_appName__" -> the message from _locales/<en or the default locale>/messages.json.
    static func localized(_ raw: String, folder: String, defaultLocale: String?) -> String {
        guard raw.hasPrefix("__MSG_"), raw.hasSuffix("__"), raw.count > 8 else { return raw }
        let key = String(raw.dropFirst(6).dropLast(2)).lowercased()
        for locale in ["en", "en_US", defaultLocale].compactMap({ $0 }) {
            guard let messages = json(at: "\(folder)/_locales/\(locale)/messages.json") else { continue }
            for (k, v) in messages where k.lowercased() == key {
                if let message = (v as? [String: Any])?["message"] as? String { return message }
            }
        }
        return raw
    }

    /// A string icon, or the size closest to 32 px from a {"16": ..., "32": ...} dictionary.
    static func iconFile(_ value: Any?) -> String? {
        if let s = value as? String { return s }
        guard let sizes = value as? [String: Any] else { return nil }
        let best = sizes.compactMap { k, v -> (Int, String)? in
            guard let size = Int(k), let file = v as? String else { return nil }
            return (size, file)
        }.min { a, b in
            let da = a.0 >= 32 ? a.0 - 32 : (32 - a.0) * 4  // prefer larger over smaller
            let db = b.0 >= 32 ? b.0 - 32 : (32 - b.0) * 4
            return da < db
        }
        return best?.1
    }
}
