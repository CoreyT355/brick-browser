import AppKit
import BrickEngine
import SwiftUI

/// Links opened from other apps land in a small, disposable window
/// (Arc's "Little Arc" idea). "Open in Brick" promotes it to a Today tab.
final class LittleWindowController: NSWindowController, NSWindowDelegate, BKTabDelegate {
    private let store: BrowserStore
    private let tab: BKTab
    private let model = Model()
    private var promoted = false
    var onClose: ((LittleWindowController) -> Void)?

    final class Model: ObservableObject {
        @Published var url = ""
        @Published var title = ""
        @Published var loading = false
    }

    init(url: String, store: BrowserStore) {
        self.store = store
        self.tab = BKTab(url: url, delegate: nil)
        model.url = url
        let window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 900, height: 680),
            styleMask: [.titled, .closable, .resizable, .fullSizeContentView],
            backing: .buffered, defer: false)
        window.titlebarAppearsTransparent = true
        window.titleVisibility = .hidden
        window.isReleasedWhenClosed = false
        super.init(window: window)
        tab.delegate = self
        window.delegate = self

        let header = NSHostingView(rootView: LittleHeader(model: model) { [weak self] in self?.promote() })
        let container = NSView()
        let stack = NSStackView(views: [header, container])
        stack.orientation = .vertical
        stack.spacing = 0
        header.heightAnchor.constraint(equalToConstant: 38).isActive = true
        window.contentView = stack
        tab.view.frame = container.bounds
        tab.view.autoresizingMask = [.width, .height]
        container.addSubview(tab.view)
        window.center()
    }

    required init?(coder: NSCoder) { fatalError() }

    func present() {
        showWindow(nil)
        window?.makeKeyAndOrderFront(nil)
        DispatchQueue.main.async { [tab] in tab.activate() }
    }

    /// The window's own browser moves into the active Brick window's space as a Today tab (no reload).
    private func promote() {
        guard let session = store.activeSession else {
            store.openTab(model.url)
            window?.close()
            return
        }
        promoted = true
        let id = store.adoptTab(tab, title: model.title, url: model.url, profileOf: UUID(), in: session.currentSpace.id)
        let target = NSApp.windows.first { ($0.windowController as? MainWindowController)?.session === session }
            ?? NSApp.windows.first { $0.windowController is MainWindowController }
        target?.makeKeyAndOrderFront(nil)
        session.select(id)
        window?.close()
    }

    func windowWillClose(_ notification: Notification) {
        if !promoted {
            tab.pageWindow?.orderOut(nil)  // Chrome style: no page window outlives its host
            tab.close()
        }
        onClose?(self)
    }

    // BKTabDelegate
    func tab(_ tab: BKTab, didChangeTitle title: String) { model.title = title }
    func tab(_ tab: BKTab, didChangeURL url: String) { model.url = url }
    func tab(_ tab: BKTab, didChangeLoading loading: Bool, canGoBack: Bool, canGoForward: Bool) { model.loading = loading }
    func tab(_ tab: BKTab, didChangeFaviconURL url: String) {}
    func tab(_ tab: BKTab, requestsNewTabWithURL url: String, foreground: Bool) { store.openTab(url, foreground: foreground) }
    func tabDidClose(_ tab: BKTab) {}
}

struct LittleHeader: View {
    @ObservedObject var model: LittleWindowController.Model
    var promote: () -> Void

    var body: some View {
        HStack {
            Spacer().frame(width: 70)
            if model.loading { ProgressView().controlSize(.small) }
            Text(model.url.displayHost).font(.system(size: 12, weight: .medium)).lineLimit(1)
            Spacer()
            Button("Open in Brick", action: promote).controlSize(.small)
        }
        .padding(.horizontal, 10)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(.bar)
    }
}

#if BRICK_SMOKE
extension LittleWindowController {
    var smokeTab: BKTab { tab }
    func smokePromote() { promote() }
}
#endif
