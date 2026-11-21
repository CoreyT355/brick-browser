import Foundation

/// Where an item lives, with the profile of the space it belongs to (nil = the default profile).
enum ItemPlace {
    case favorite
    case pinned(spaceProfile: UUID?)
    case today(spaceProfile: UUID?)
}

/// The profile (nil = default) a tab should run in: pinned and Today tabs use their own space's profile,
/// favorites use the profile of the space they are being shown in.
func profileID(for place: ItemPlace, shownInSpaceProfile: UUID?) -> UUID? {
    switch place {
    case .favorite: shownInSpaceProfile
    case .pinned(let own), .today(let own): own
    }
}

/// True exactly when a live tab's profile differs from the one it should have (nil and nil are equal).
func needsReload(current: UUID?, desired: UUID?) -> Bool { current != desired }
