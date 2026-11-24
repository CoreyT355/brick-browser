import Foundation
import BrickEngine

/// A per-site tweak: custom CSS and JavaScript applied on every visit to the site and its subdomains.
struct Boost: Codable, Identifiable, Hashable {
    var id = UUID()
    /// Registrable domain, e.g. "github.com".
    var site: String
    var name: String
    var css: String = ""
    var js: String = ""
    var enabled = true
}

/// Boosts.json plus the push of enabled boosts into every renderer.
final class BoostStore: ObservableObject {
    static let shared = BoostStore()

    @Published private(set) var boosts: [Boost] = []
    private let fileURL = BrickConfig.supportDirectory.appendingPathComponent("Boosts.json")

    private init() {
        if let data = try? Data(contentsOf: fileURL), let loaded = try? JSONDecoder().decode([Boost].self, from: data) {
            boosts = loaded
        }
        push()
    }

    func save(_ boost: Boost) {
        if let i = boosts.firstIndex(where: { $0.id == boost.id }) { boosts[i] = boost } else { boosts.append(boost) }
        commit()
    }

    func delete(_ id: UUID) {
        boosts.removeAll { $0.id == id }
        commit()
    }

    func setEnabled(_ id: UUID, _ enabled: Bool) {
        guard let i = boosts.firstIndex(where: { $0.id == id }) else { return }
        boosts[i].enabled = enabled
        commit()
    }

    /// Boosts that apply to a page host (enabled or not).
    func boosts(forHost host: String) -> [Boost] {
        boosts.filter { registrableDomain(of: host) == $0.site || host == $0.site || host.hasSuffix("." + $0.site) }
    }

    func hasEnabledBoost(forURL url: String) -> Bool {
        guard let host = URL(string: url)?.host else { return false }
        return boosts(forHost: host).contains { $0.enabled }
    }

    private func commit() {
        if let data = try? JSONEncoder().encode(boosts) { try? data.write(to: fileURL, options: .atomic) }
        push()
    }

    /// Enabled boosts as the JSON the renderers read.
    private func push() {
        var enabled = boosts.filter(\.enabled).map { ["site": $0.site, "css": $0.css, "js": $0.js] }
        // Chrome style installs extensions: the store says "Add to Brick" (built in, not a user boost).
        if BKEngine.usesChromeStyle {
            enabled.append(["site": WebStoreBranding.site, "css": "", "js": WebStoreBranding.script])
            enabled.append(["site": WebStoreBranding.calloutSite, "css": "", "js": WebStoreBranding.calloutScript])
        }
        let data = (try? JSONSerialization.data(withJSONObject: enabled)) ?? Data("[]".utf8)
        BKBoosts.setBoostsJSON(String(decoding: data, as: UTF8.self))
    }
}
