import AppKit
import BrickEngine
import SwiftUI

/// One Brick window: themed background, sidebar, and an inset web card.
final class MainWindowController: NSWindowController, NSWindowDelegate {
    let store: BrowserStore
    let commandBar: CommandBarController
    private let root = RootView()
    private let webCard = NSView()
    private var emptyState: NSView!
    private var shownTab: BKTab?

    init(store: BrowserStore) {
        self.store = store
        self.commandBar = CommandBarController(store: store)
        let window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1360, height: 860),
            styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView],
            backing: .buffered, defer: false)
        window.titlebarAppearsTransparent = true
        window.titleVisibility = .hidden
        window.isMovableByWindowBackground = true
        window.minSize = NSSize(width: 640, height: 400)
        window.setFrameAutosaveName("BrickMainWindow")
        window.tabbingMode = .disallowed
        super.init(window: window)
        window.delegate = self
        buildViews()
        store.onShowTab = { [weak self] tab in self?.show(tab) }
    }

    required init?(coder: NSCoder) { fatalError() }

    private func buildViews() {
        root.background = NSHostingView(rootView: ThemeBackground(store: store))
        root.sidebar = NSHostingView(rootView: SidebarView(store: store) { [weak self] editing in
            self?.openCommandBar(editingCurrentURL: editing)
        })
        webCard.wantsLayer = true
        webCard.layer?.cornerRadius = 10
        webCard.layer?.masksToBounds = true
        webCard.layer?.backgroundColor = NSColor.windowBackgroundColor.cgColor
        webCard.shadow = NSShadow()

        emptyState = NSHostingView(rootView: EmptyStateView { [weak self] in
            self?.openCommandBar(editingCurrentURL: false)
        })
        emptyState.frame = webCard.bounds
        emptyState.autoresizingMask = [.width, .height]
        webCard.addSubview(emptyState)

        root.webCard = webCard
        root.sidebarVisible = store.state.sidebarVisible
        root.addSubview(root.background!)
        root.addSubview(root.sidebar!)
        root.addSubview(webCard)
        window?.contentView = root
    }

    func windowDidBecomeKey(_ notification: Notification) {
        // Restore selection on first show (browser creation needs a window).
        if shownTab == nil, let id = store.selectedItemID { store.select(id) }
    }

    // MARK: Tab display

    private func show(_ tab: BKTab?) {
        guard tab !== shownTab else { tab?.activate(); return }
        if let old = shownTab {
            old.deactivate()
            old.view.removeFromSuperview()
        }
        shownTab = tab
        emptyState.isHidden = tab != nil
        guard let tab else { return }
        tab.view.frame = webCard.bounds
        tab.view.autoresizingMask = [.width, .height]
        webCard.addSubview(tab.view)
        tab.activate()
    }

    // MARK: Actions (wired from the main menu)

    func openCommandBar(editingCurrentURL: Bool) {
        guard let window else { return }
        commandBar.show(over: window, editingCurrentURL: editingCurrentURL)
    }

    func toggleSidebar() {
        store.state.sidebarVisible.toggle()
        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.2
            root.sidebarVisible = store.state.sidebarVisible
            root.layoutSubtreeIfNeeded()
        }
    }
}

/// Manual layout: sidebar | 8pt gutter | rounded web card.
final class RootView: NSView {
    var background: NSView?
    var sidebar: NSView?
    var webCard: NSView?
    var sidebarVisible = true { didSet { needsLayout = true } }
    let sidebarWidth: CGFloat = 250
    let inset: CGFloat = 8

    override var isFlipped: Bool { true }

    override func layout() {
        super.layout()
        background?.frame = bounds
        let sw = sidebarVisible ? sidebarWidth : 0
        sidebar?.frame = NSRect(x: 0, y: 0, width: sidebarWidth, height: bounds.height)
        sidebar?.isHidden = !sidebarVisible
        webCard?.frame = NSRect(x: sw + inset * (sidebarVisible ? 0 : 1), y: inset,
                                width: bounds.width - sw - inset * (sidebarVisible ? 1 : 2),
                                height: bounds.height - inset * 2)
    }
}

struct EmptyStateView: View {
    var newTab: () -> Void
    var body: some View {
        VStack(spacing: 12) {
            Image(nsImage: NSApp.applicationIconImage)
                .resizable().frame(width: 96, height: 96)
            Text("Nothing open").font(.title3.weight(.semibold))
            Button("New Tab  ⌘T", action: newTab)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}
