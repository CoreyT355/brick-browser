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
    private let findModel = FindBarModel()
    private var findHost: NSHostingView<FindBarView>!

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
        installGestures()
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
        webCard.layer?.cornerCurve = .continuous
        webCard.layer?.masksToBounds = true
        webCard.layer?.backgroundColor = NSColor.windowBackgroundColor.cgColor
        webCard.shadow = NSShadow()

        emptyState = NSHostingView(rootView: EmptyStateView { [weak self] in
            self?.openCommandBar(editingCurrentURL: false)
        })
        emptyState.frame = webCard.bounds
        emptyState.autoresizingMask = [.width, .height]
        webCard.addSubview(emptyState)

        findModel.onChange = { [weak self] text in self?.shownTab?.find(text, forward: true, findNext: false) }
        findModel.onStep = { [weak self] text, forward in self?.shownTab?.find(text, forward: forward, findNext: true) }
        findModel.onClose = { [weak self] in self?.closeFind() }
        findHost = NSHostingView(rootView: FindBarView(model: findModel))
        findHost.isHidden = true

        root.webCard = webCard
        root.findBar = findHost
        root.sidebarVisible = store.state.sidebarVisible
        root.addSubview(root.background!)
        root.addSubview(root.sidebar!)
        root.addSubview(webCard)
        root.addSubview(findHost)  // above the page's native view
        window?.contentView = root
    }

    /// Loads the selected tab. Browser creation needs the view to be in a window,
    /// not for the window to be key, so this must not wait for focus: when macOS
    /// withholds activation (background launch, user busy elsewhere) the page
    /// would otherwise never load.
    func restoreSelection() {
        if shownTab == nil, let id = store.selectedItemID { store.select(id) }
    }

    // MARK: Tab display

    private func show(_ tab: BKTab?) {
        guard tab !== shownTab else { tab?.activate(); return }
        if !findHost.isHidden { closeFind() }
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

    // MARK: Find in page

    func openFind() {
        guard shownTab != nil else { return }
        findHost.isHidden = false
        root.needsLayout = true
        window?.makeFirstResponder(findHost)
        findModel.focusToken += 1
    }

    func findStep(forward: Bool) {
        guard !findModel.text.isEmpty else { return openFind() }
        shownTab?.find(findModel.text, forward: forward, findNext: true)
    }

    func closeFind() {
        findHost.isHidden = true
        shownTab?.stopFinding()
        if let browserView = shownTab?.view { window?.makeFirstResponder(browserView) }
    }

    // MARK: Trackpad gestures

    private var gestureMonitor: Any?
    private var scrollX: CGFloat = 0
    private var scrollY: CGFloat = 0

    /// Arc-style gestures. The monitor never swallows events, so page and sidebar scrolling are unaffected.
    private func installGestures() {
        gestureMonitor = NSEvent.addLocalMonitorForEvents(matching: [.swipe, .scrollWheel]) { [weak self] event in
            self?.handleGesture(event)
            return event
        }
    }

    private func handleGesture(_ event: NSEvent) {
        guard let window, event.window === window, window.isKeyWindow else { return }
        let sidebarEdge = store.state.sidebarVisible ? root.sidebarWidth : 0
        let x = event.locationInWindow.x
        switch event.type {
        case .swipe:
            // Swipe between pages (System Settings → Trackpad), over the page: left = forward, right = back.
            guard x >= sidebarEdge else { return }
            if event.deltaX > 0 { shownTab?.goForward() } else if event.deltaX < 0 { shownTab?.goBack() }
        case .scrollWheel:
            // Two-finger horizontal swipe on the sidebar switches Spaces.
            guard x < sidebarEdge else { return }
            switch event.phase {
            case .began:
                scrollX = 0; scrollY = 0
            case .changed:
                scrollX += event.scrollingDeltaX; scrollY += event.scrollingDeltaY
            case .ended:
                if abs(scrollX) > 90, abs(scrollX) > 2 * abs(scrollY) {
                    store.selectAdjacentSpace(scrollX > 0 ? -1 : 1)
                }
                scrollX = 0; scrollY = 0
            default:
                break
            }
        default:
            break
        }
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
    var findBar: NSView?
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
        // With the sidebar hidden the traffic lights float over the top-left, so
        // the page starts below them instead of underneath.
        let top = sidebarVisible ? inset : 34
        webCard?.frame = NSRect(x: sw + inset * (sidebarVisible ? 0 : 1), y: top,
                                width: bounds.width - sw - inset * (sidebarVisible ? 1 : 2),
                                height: bounds.height - top - inset)
        if let find = findBar, let card = webCard {
            let width = min(360, card.frame.width - 16)
            find.frame = NSRect(x: card.frame.maxX - width - 12, y: card.frame.minY + 10, width: width, height: 40)
        }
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
