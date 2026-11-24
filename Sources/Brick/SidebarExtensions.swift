import AppKit
import BrickEngine
import SwiftUI

/// The extension buttons in the sidebar's address bar, as in Arc: up to `maxShown` of the selected tab's profile's
/// pinned extensions (pin them on chrome://extensions, "Pin to toolbar"). Chrome keeps its own toolbar collapsed in
/// each page window; clicking a sidebar button shows it masked above the card just long enough to click the matching
/// Chrome button, so the extension's popup opens where Chrome anchors it (top right of the page).
@MainActor
final class SidebarExtensions: ObservableObject {
    static let maxShown = 3

    struct Item: Identifiable, Equatable {
        let index: Int  // position in the Chrome toolbar
        let name: String
        let iconPath: String?
        var id: String { "\(index)|\(name)" }
    }

    @Published private(set) var items: [Item] = []
    private weak var session: WindowSession?
    private var timer: Timer?
    private var catalogs: [String: (stamp: Date, catalog: ExtensionCatalog)] = [:]
    private var icons: [String: NSImage] = [:]

    func start(session: WindowSession) {
        self.session = session
        guard timer == nil, BKEngine.usesChromeStyle else { return }
        refresh()
        // Pins, installs and removals happen inside Chrome's UI, which tells Brick nothing: re-read the profile's
        // preferences when Chrome has rewritten them (it writes them a few seconds after a change).
        let timer = Timer(timeInterval: 1.5, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated { self?.refresh() }
        }
        RunLoop.main.add(timer, forMode: .common)
        self.timer = timer
    }

    func refresh() {
        guard let tab = session?.selectedTab, let dir = tab.profile.dataDirectory else {
            if !items.isEmpty { items = [] }
            return
        }
        let catalog = catalog(for: dir)
        let fresh = catalog.pinned.prefix(Self.maxShown).enumerated().compactMap { index, id -> Item? in
            guard let info = catalog.extensions[id] else { return nil }
            return Item(index: index, name: info.name, iconPath: info.iconPath)
        }
        if fresh != items { items = fresh }
    }

    func press(_ item: Item) {
        _ = session?.selectedTab?.pressToolbarExtensionNamed(item.name, index: item.index)
    }

    func icon(for item: Item) -> NSImage? {
        guard let path = item.iconPath else { return nil }
        if let cached = icons[path] { return cached }
        let image = NSImage(contentsOfFile: path)
        icons[path] = image
        return image
    }

    /// Re-read only when Chrome rewrote the profile's preferences.
    private func catalog(for dir: String) -> ExtensionCatalog {
        let stamp = ["Preferences", "Secure Preferences"].compactMap {
            (try? FileManager.default.attributesOfItem(atPath: dir + "/" + $0))?[.modificationDate] as? Date
        }.max() ?? .distantPast
        if let cached = catalogs[dir], cached.stamp == stamp { return cached.catalog }
        let catalog = ExtensionCatalog(profileDirectory: dir)
        catalogs[dir] = (stamp, catalog)
        return catalog
    }
}

/// The extension buttons and the Extensions button at the end of the sidebar's address bar.
struct SidebarExtensionButtons: View {
    @ObservedObject var model: SidebarExtensions
    let openExtensionsPage: () -> Void
    @Environment(\.sidebarPalette) private var palette

    var body: some View {
        HStack(spacing: 0) {
            ForEach(model.items) { item in
                Button { model.press(item) } label: {
                    Group {
                        if let image = model.icon(for: item) {
                            Image(nsImage: image).resizable().interpolation(.high).scaledToFit()
                        } else {
                            Text(String(item.name.prefix(1)).uppercased())
                                .font(.system(size: 10, weight: .bold))
                                .frame(width: 16, height: 16)
                                .background(palette.tileFill, in: Circle())
                        }
                    }
                    .frame(width: 16, height: 16)
                    .frame(width: 24, height: 24).contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .hoverHighlight(radius: 6)
                .help(item.name)
                .accessibilityLabel(item.name)
            }
            Button(action: openExtensionsPage) {
                Image(systemName: "puzzlepiece.extension").font(.system(size: 12, weight: .medium))
                    .frame(width: 24, height: 24).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .foregroundStyle(palette.icon)
            .hoverHighlight(radius: 6)
            .help("Extensions")
        }
    }
}
