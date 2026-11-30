import Foundation

/// What to do with Chromium's data folder (`<support>/Chromium`) before Chromium starts.
enum ChromiumDataAction: Equatable {
    /// Already Brick's Chromium engine data (or nothing there yet): use it as it is.
    case use
    /// Data left by Brick's earlier CEF engine: Brick starts fresh. The folder is renamed to `cefDataSetAsideName`, never
    /// deleted, so nothing is lost; people can delete it themselves.
    case setAside
}

/// The marker Brick writes into the Chromium data folder once it belongs to the Chromium engine.
let chromiumEngineMarker = ".brick-chromium-engine"
/// Where a CEF-era data folder goes, next to the new one.
let cefDataSetAsideName = "Chromium (earlier engine)"

/// Whether the data folder is the Chromium engine's own, from its file names. A folder with the marker is; a missing
/// or empty one becomes it; anything else was written by the CEF engine (same location, same Chrome layout, but
/// Brick doesn't carry those logins and cookies over).
func chromiumDataAction(listing: Set<String>?) -> ChromiumDataAction {
    guard let listing else { return .use }
    let visible = listing.filter { $0 != ".DS_Store" }
    if visible.isEmpty || visible.contains(chromiumEngineMarker) { return .use }
    return .setAside
}

/// Applies chromiumDataAction to `root` and marks the folder as the Chromium engine's. Never deletes anything: a
/// CEF-era folder is renamed (with a number when that name is taken).
func prepareChromiumDataDirectory(root: URL) {
    let fm = FileManager.default
    if chromiumDataAction(listing: (try? fm.contentsOfDirectory(atPath: root.path)).map(Set.init)) == .setAside {
        let parent = root.deletingLastPathComponent()
        var target = parent.appendingPathComponent(cefDataSetAsideName, isDirectory: true)
        var n = 2
        while fm.fileExists(atPath: target.path) {
            target = parent.appendingPathComponent("\(cefDataSetAsideName) \(n)", isDirectory: true)
            n += 1
        }
        do {
            try fm.moveItem(at: root, to: target)
            NSLog("Brick: set aside the earlier engine's data as %@", target.lastPathComponent)
        } catch {
            NSLog("Brick: couldn't set aside the earlier engine's data: %@", error.localizedDescription)
            return  // leave the folder unmarked: the next launch tries again
        }
    }
    try? fm.createDirectory(at: root, withIntermediateDirectories: true)
    fm.createFile(atPath: root.appendingPathComponent(chromiumEngineMarker).path, contents: Data())
}
