import Foundation

/// One copy the first Chrome-style launch would need to make, as paths relative to the Chromium cache root.
struct ProfileMigrationStep: Equatable {
    var source: String
    var destination: String
}

/// The copy steps needed before the first Chrome-style launch, from the names in the root cache directory.
///
/// None are needed: both engines keep the default profile in `<root>/Default`, and named profiles were never written
/// to disk before the `Profile-<id>` layout (docs/chrome-style-migration.md), so there is nothing to carry over. The
/// function stays so a future layout change has one place to add steps; it returns [] for every input today.
func chromeStyleMigrationSteps(rootListing: Set<String>, markerPresent: Bool) -> [ProfileMigrationStep] {
    []
}

/// Backs up and applies chromeStyleMigrationSteps once; returns true when the app may continue (always today:
/// there are no steps, so nothing is touched).
@discardableResult
func runChromeStyleMigrationIfNeeded(root: URL) -> Bool {
    let marker = root.appendingPathComponent(".chrome-style-migrated").path
    let listing = Set((try? FileManager.default.contentsOfDirectory(atPath: root.path)) ?? [])
    let steps = chromeStyleMigrationSteps(rootListing: listing, markerPresent: FileManager.default.fileExists(atPath: marker))
    return steps.isEmpty  // with steps, a backup directory and the marker file would be written first (never deleting originals)
}
