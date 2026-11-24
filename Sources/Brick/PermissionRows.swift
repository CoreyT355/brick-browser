import Foundation

struct PermissionRow: Equatable, Identifiable {
    var id: String
    var site: String
    var what: String
    var allowed: Bool
    var profileName: String
}

/// Display rows for the remembered-permissions list, sorted by site then permission wording.
func permissionRows(from entries: [[String: Any]], profileNames: [UUID: String]) -> [PermissionRow] {
    func profileName(for path: String) -> String {
        // `<root>/Profile-<uuid>` today; `<root>/Profiles/<uuid>` before profiles could be persisted.
        guard let range = path.range(of: "/Profile-") ?? path.range(of: "/Profiles/") else { return "Default" }
        let component = path[range.upperBound...].split(separator: "/").first.map(String.init) ?? ""
        guard let uuid = UUID(uuidString: component) else { return "Deleted profile" }
        return profileNames[uuid] ?? "Deleted profile"
    }
    let rows: [PermissionRow] = entries.compactMap { entry in
        guard let key = entry["key"] as? String, let path = entry["profilePath"] as? String,
              let origin = entry["origin"] as? String, let phrase = entry["phrase"] as? String,
              let allow = entry["allow"] as? Bool else { return nil }
        let site = URL(string: origin)?.host ?? origin
        return PermissionRow(id: key, site: site, what: phrase.prefix(1).uppercased() + phrase.dropFirst(),
                             allowed: allow, profileName: profileName(for: path))
    }
    return rows.sorted {
        let order: [(String, String)] = [($0.site, $1.site), ($0.what, $1.what), ($0.profileName, $1.profileName)]
        for (a, b) in order {
            let c = a.caseInsensitiveCompare(b)
            if c != .orderedSame { return c == .orderedAscending }
        }
        return false
    }
}
