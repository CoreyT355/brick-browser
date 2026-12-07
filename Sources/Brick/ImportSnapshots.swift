#if DEBUG
import AppKit
import SwiftUI

/// `Brick --snapshot-import=<dir>` renders each Import window screen and the space editor in light and dark, then exits (before Chromium
/// starts). The preview uses the first browser found on this Mac. Debug builds only; for UI review.
enum ImportSnapshots {
    static func runIfRequested() {
        guard let arg = CommandLine.arguments.first(where: { $0.hasPrefix("--snapshot-import=") }) else { return }
        let dir = URL(fileURLWithPath: String(arg.dropFirst("--snapshot-import=".count)))
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        MainActor.assumeIsolated {
            _ = NSApplication.shared
            let store = BrowserStore(previewState: BrickState.initial())
            let source = ImportSource.detected().first
                ?? ImportSource(name: "Arc", url: URL(fileURLWithPath: "/dev/null"), isArc: true, bundleID: nil)
            let summary = ImportSummary(lines: [
                .init(symbol: "square.stack.3d.up", text: "9 spaces added with their icons and colours"),
                .init(symbol: "pin", text: "389 tabs pinned"),
                .init(symbol: "rectangle.split.2x1", text: "1 split view"),
                .init(symbol: "star", text: "4 favorites added"),
                .init(symbol: "clock.arrow.circlepath", text: "4,559 history pages imported"),
            ])
            let screens: [(String, ImportPhase, ImportSource?)] = [
                ("choose", .choose, nil), ("preview", .choose, source),
                ("importing", .importing(source), nil), ("done", .done(source, summary), nil),
            ]
            for (name, phase, autoload) in screens {
                for dark in [false, true] {
                    let size = NSSize(width: 600, height: 560)
                    let host = NSHostingView(rootView: ImportView(store: store, currentSpaceID: { nil }, phase: phase,
                                                                 autoload: autoload) {}
                        .frame(width: size.width, height: size.height))
                    let window = NSWindow(contentRect: NSRect(origin: NSPoint(x: -10000, y: -10000), size: size),
                                          styleMask: [.borderless], backing: .buffered, defer: false)
                    window.appearance = NSAppearance(named: dark ? .darkAqua : .aqua)
                    window.contentView = host
                    window.orderFrontRegardless()
                    host.layoutSubtreeIfNeeded()
                    RunLoop.current.run(until: Date().addingTimeInterval(0.8))
                    guard let rep = host.bitmapImageRepForCachingDisplay(in: host.bounds) else { continue }
                    host.cacheDisplay(in: host.bounds, to: rep)
                    window.orderOut(nil)
                    guard let png = rep.representation(using: .png, properties: [:]) else { continue }
                    try? png.write(to: dir.appendingPathComponent("import-\(name)-\(dark ? "dark" : "light").png"))
                }
            }
        }
        // The space editor, for the first starter space.
        MainActor.assumeIsolated {
            let store = BrowserStore(previewState: BrickState.initial())
            for dark in [false, true] {
                let host = NSHostingView(rootView: SpaceEditorView(store: store, spaceID: store.state.spaces[0].id) {})
                host.frame.size = host.fittingSize
                let window = NSWindow(contentRect: NSRect(origin: NSPoint(x: -10000, y: -10000), size: host.fittingSize),
                                      styleMask: [.borderless], backing: .buffered, defer: false)
                window.appearance = NSAppearance(named: dark ? .darkAqua : .aqua)
                window.backgroundColor = dark ? NSColor(white: 0.16, alpha: 1) : .windowBackgroundColor
                window.contentView = host
                window.orderFrontRegardless()
                host.layoutSubtreeIfNeeded()
                RunLoop.current.run(until: Date().addingTimeInterval(0.6))
                guard let rep = host.bitmapImageRepForCachingDisplay(in: host.bounds) else { continue }
                host.cacheDisplay(in: host.bounds, to: rep)
                window.orderOut(nil)
                if let png = rep.representation(using: .png, properties: [:]) {
                    try? png.write(to: dir.appendingPathComponent("space-editor-\(dark ? "dark" : "light").png"))
                }
            }
        }
        print("Wrote import snapshots to \(dir.path)")
        exit(0)
    }
}
#endif
