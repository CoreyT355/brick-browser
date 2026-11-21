import Foundation

/// Every user preference, persisted in UserDefaults under "settings.*".
final class BrickSettings: ObservableObject {
    static let shared = BrickSettings()

    /// Hours Today tabs may sit untouched before archiving; 0 means never.
    static let archiveChoices = [6, 12, 24, 48, 168, 0]

    @Published var searchEngine: SearchEngine {
        didSet { defaults.set(searchEngine.rawValue, forKey: "settings.searchEngine") }
    }
    @Published var archiveAfterHours: Int {
        didSet { defaults.set(archiveAfterHours, forKey: "settings.archiveAfterHours") }
    }

    /// Pop playing video out into picture-in-picture when switching away from its tab.
    @Published var autoPictureInPicture: Bool {
        didSet { defaults.set(autoPictureInPicture, forKey: "settings.autoPictureInPicture") }
    }

    private let defaults = UserDefaults.standard

    private init() {
        searchEngine = defaults.string(forKey: "settings.searchEngine").flatMap(SearchEngine.init(rawValue:)) ?? .google
        let hours = defaults.object(forKey: "settings.archiveAfterHours") as? Int ?? 12
        autoPictureInPicture = defaults.object(forKey: "settings.autoPictureInPicture") as? Bool ?? true
        archiveAfterHours = Self.archiveChoices.contains(hours) ? hours : 12
    }
}
