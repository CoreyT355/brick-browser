#if DEBUG
import AppKit
import SwiftUI

/// `Brick --snapshot-sidebar=<dir>` renders the sidebar for every theme preset
/// in light and dark system appearance, then exits (before Chromium starts).
/// Debug builds only; used for UI/contrast audits.
enum SidebarSnapshots {
    static func runIfRequested() {
        guard let arg = CommandLine.arguments.first(where: { $0.hasPrefix("--snapshot-sidebar=") }) else { return }
        let dir = URL(fileURLWithPath: String(arg.dropFirst("--snapshot-sidebar=".count)))
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        MainActor.assumeIsolated {
            _ = NSApplication.shared
            for (i, theme) in SpaceTheme.presets.enumerated() {
                for dark in [false, true] {
                    let store = demoStore(theme: theme)
                    let session = WindowSession(store: store)
                    let size = NSSize(width: 250, height: 620)
                    let host = NSHostingView(rootView: ZStack(alignment: .topLeading) {
                        ThemeBackground(store: store, session: session)
                        SidebarView(store: store, session: session) { _ in }
                    }.frame(width: size.width, height: size.height))
                    // A real (offscreen) window so AppKit-backed SwiftUI views render
                    // and the system appearance applies exactly as in the app.
                    let window = NSWindow(contentRect: NSRect(origin: NSPoint(x: -10000, y: -10000), size: size),
                                          styleMask: [.borderless], backing: .buffered, defer: false)
                    window.appearance = NSAppearance(named: dark ? .darkAqua : .aqua)
                    window.contentView = host
                    window.orderFrontRegardless()
                    host.layoutSubtreeIfNeeded()
                    RunLoop.current.run(until: Date().addingTimeInterval(0.4))
                    guard let rep = host.bitmapImageRepForCachingDisplay(in: host.bounds) else { continue }
                    host.cacheDisplay(in: host.bounds, to: rep)
                    window.orderOut(nil)
                    guard let png = rep.representation(using: .png, properties: [:]) else { continue }
                    let name = "sidebar-theme\(i + 1)-\(dark ? "dark" : "light").png"
                    try? png.write(to: dir.appendingPathComponent(name))
                }
            }
        }
        print("Wrote sidebar snapshots to \(dir.path)")
        exit(0)
    }

    private static func demoStore(theme: SpaceTheme) -> BrowserStore {
        let selected = SidebarItem.tab("https://github.com/brick/brick/pulls", title: "Pull requests · brick")
        let loading = SidebarItem.tab("https://news.ycombinator.com", title: "Hacker News")
        var space = Space(name: "Personal", icon: "🏠", theme: theme)
        space.pinned = [
            .folder("Reading", children: [.tab("https://arstechnica.com", title: "Ars Technica"),
                                          .tab("https://www.theverge.com", title: "The Verge")]),
            selected,
        ]
        space.today = [loading, .tab("https://developer.apple.com/documentation/swiftui", title: "SwiftUI | Apple Developer"),
                       .tab("https://www.figma.com", title: "Figma")]
        space.selectedItemID = selected.id
        let work = Space(name: "Work", icon: "💼", theme: SpaceTheme.presets[2])
        let state = BrickState(
            favorites: [.tab("https://mail.google.com", title: "Mail"), .tab("https://calendar.google.com", title: "Calendar"),
                        .tab("https://www.notion.so", title: "Notion"), .tab("https://music.apple.com", title: "Music")],
            spaces: [space, work], selectedSpaceID: space.id)
        let store = BrowserStore(previewState: state)
        store.setPreviewLive(selected.id, LiveTabState(title: selected.title, url: selected.tabData!.url,
                                                       isLoading: false, canGoBack: true, canGoForward: false, blocked: 12))
        store.setPreviewLive(loading.id, LiveTabState(title: loading.title, url: loading.tabData!.url, isLoading: true))
        return store
    }
}
#endif
