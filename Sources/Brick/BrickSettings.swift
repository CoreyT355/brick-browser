import BrickEngine
import Foundation

/// Every user preference, persisted in UserDefaults under "settings.*".
final class BrickSettings: ObservableObject {
    static let shared = BrickSettings()

    /// Hours Today tabs may sit untouched before archiving; 0 means never.
    static let archiveChoices = [6, 12, 24, 48, 168, 0]

    @Published var searchEngine: SearchEngine {
        didSet { defaults.set(searchEngine.rawValue, forKey: "settings.searchEngine") }
    }
    /// The custom search engine: a URL with %s where the query goes.
    @Published var customSearchURL: String {
        didSet { defaults.set(customSearchURL, forKey: "settings.customSearchURL") }
    }

    /// The results page for a query with the chosen engine.
    func searchURL(for query: String) -> String { searchEngine.url(for: query, customTemplate: customSearchURL) }
    @Published var archiveAfterHours: Int {
        didSet { defaults.set(archiveAfterHours, forKey: "settings.archiveAfterHours") }
    }

    /// Memory saver: minutes a tab may stay off screen before its page is unloaded (the row stays, asleep, and
    /// reloads when shown); 0 means never.
    static let unloadChoices = [30, 60, 120, 240, 0]
    @Published var unloadIdleAfterMinutes: Int {
        didSet { defaults.set(unloadIdleAfterMinutes, forKey: "settings.unloadIdleAfterMinutes") }
    }

    /// Pop playing video out into picture-in-picture when switching away from its tab.
    @Published var autoPictureInPicture: Bool {
        didSet { defaults.set(autoPictureInPicture, forKey: "settings.autoPictureInPicture") }
    }

    /// Air Traffic Control: rules for links opened from other apps, top to bottom.
    @Published var airTrafficRules: [AirTrafficRule] {
        didSet { defaults.set(try? JSONEncoder().encode(airTrafficRules), forKey: "settings.airTrafficRules") }
    }
    /// Where unmatched external links go: a space, or nil for the Little window.
    @Published var airTrafficFallback: UUID? {
        didSet { defaults.set(airTrafficFallback?.uuidString, forKey: "settings.airTrafficFallback") }
    }

    /// Which window edge the sidebar sits on.
    @Published var sidebarSide: SidebarSide {
        didSet { defaults.set(sidebarSide.rawValue, forKey: "settings.sidebarSide") }
    }

    /// Chrome style: show Chrome's slim toolbar strip above pages, which carries extension buttons. Applies to tabs
    /// opened after the change.
    @Published var showExtensionsToolbar: Bool {
        didSet {
            defaults.set(showExtensionsToolbar, forKey: "settings.showExtensionsToolbar")
            BKEngine.showsExtensionsToolbar = showExtensionsToolbar
        }
    }

    /// The page engine, read once at launch (changing it takes effect after a relaunch).
    @Published var engine: BrowserEngineChoice {
        didSet { defaults.set(engine.rawValue, forKey: "settings.engine") }
    }

    private let defaults = UserDefaults.standard

    private init() {
        // DuckDuckGo by default; a saved engine Brick no longer offers (Bing, Kagi, Ecosia) also falls back to it.
        searchEngine = defaults.string(forKey: "settings.searchEngine").flatMap(SearchEngine.init(rawValue:)) ?? .duckDuckGo
        customSearchURL = defaults.string(forKey: "settings.customSearchURL") ?? ""
        let hours = defaults.object(forKey: "settings.archiveAfterHours") as? Int ?? 12
        sidebarSide = defaults.string(forKey: "settings.sidebarSide").flatMap(SidebarSide.init(rawValue:)) ?? .left
        airTrafficRules = defaults.data(forKey: "settings.airTrafficRules").flatMap { try? JSONDecoder().decode([AirTrafficRule].self, from: $0) } ?? []
        airTrafficFallback = defaults.string(forKey: "settings.airTrafficFallback").flatMap(UUID.init(uuidString:))
        autoPictureInPicture = defaults.object(forKey: "settings.autoPictureInPicture") as? Bool ?? true
        archiveAfterHours = Self.archiveChoices.contains(hours) ? hours : 12
        let idle = defaults.object(forKey: "settings.unloadIdleAfterMinutes") as? Int ?? 60
        unloadIdleAfterMinutes = Self.unloadChoices.contains(idle) ? idle : 60
        engine = defaults.string(forKey: "settings.engine").flatMap(BrowserEngineChoice.init(rawValue:)) ?? .chromeStyle
        showExtensionsToolbar = defaults.object(forKey: "settings.showExtensionsToolbar") as? Bool ?? true
        BKEngine.showsExtensionsToolbar = showExtensionsToolbar
    }
}
