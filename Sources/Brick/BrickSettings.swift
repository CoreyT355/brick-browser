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
    /// Ask the search engine for suggestions as you type in the command bar (DuckDuckGo and Google; sent without
    /// cookies).
    @Published var showSearchSuggestions: Bool {
        didSet { defaults.set(showSearchSuggestions, forKey: "settings.showSearchSuggestions") }
    }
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

    /// Remember where long videos were and pick up there when their page loads again (see VideoResume).
    @Published var resumeVideos: Bool {
        didSet {
            defaults.set(resumeVideos, forKey: "settings.resumeVideos")
            BoostStore.shared.push()
        }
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

    /// The docked sidebar's width in points, set by dragging its inner edge.
    static let defaultSidebarWidth: Double = 250
    static let sidebarWidthRange: ClosedRange<Double> = 200...420
    @Published var sidebarWidth: Double {
        didSet { defaults.set(sidebarWidth, forKey: "settings.sidebarWidth") }
    }

    /// Show pinned extensions' buttons next to the address in the sidebar. Applies to tabs opened after the change.
    @Published var showExtensionsToolbar: Bool {
        didSet {
            defaults.set(showExtensionsToolbar, forKey: "settings.showExtensionsToolbar")
            BKEngine.showsExtensionsToolbar = showExtensionsToolbar
        }
    }

    private let defaults = UserDefaults.standard

    private init() {
        // DuckDuckGo by default; a saved engine Brick no longer offers (Bing, Kagi, Ecosia) also falls back to it.
        searchEngine = defaults.string(forKey: "settings.searchEngine").flatMap(SearchEngine.init(rawValue:)) ?? .duckDuckGo
        customSearchURL = defaults.string(forKey: "settings.customSearchURL") ?? ""
        let hours = defaults.object(forKey: "settings.archiveAfterHours") as? Int ?? 12
        sidebarSide = defaults.string(forKey: "settings.sidebarSide").flatMap(SidebarSide.init(rawValue:)) ?? .left
        let width = defaults.object(forKey: "settings.sidebarWidth") as? Double ?? Self.defaultSidebarWidth
        sidebarWidth = min(Self.sidebarWidthRange.upperBound, max(Self.sidebarWidthRange.lowerBound, width))
        airTrafficRules = defaults.data(forKey: "settings.airTrafficRules").flatMap { try? JSONDecoder().decode([AirTrafficRule].self, from: $0) } ?? []
        airTrafficFallback = defaults.string(forKey: "settings.airTrafficFallback").flatMap(UUID.init(uuidString:))
        autoPictureInPicture = defaults.object(forKey: "settings.autoPictureInPicture") as? Bool ?? true
        showSearchSuggestions = defaults.object(forKey: "settings.showSearchSuggestions") as? Bool ?? true
        resumeVideos = defaults.object(forKey: "settings.resumeVideos") as? Bool ?? true
        archiveAfterHours = Self.archiveChoices.contains(hours) ? hours : 12
        let idle = defaults.object(forKey: "settings.unloadIdleAfterMinutes") as? Int ?? 60
        unloadIdleAfterMinutes = Self.unloadChoices.contains(idle) ? idle : 60
        showExtensionsToolbar = defaults.object(forKey: "settings.showExtensionsToolbar") as? Bool ?? true
        BKEngine.showsExtensionsToolbar = showExtensionsToolbar
    }
}
