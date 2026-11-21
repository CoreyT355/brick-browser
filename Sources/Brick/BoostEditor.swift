import AppKit
import SwiftUI

/// A monospaced plain-text editor with smart quotes and autocorrect off (they ruin code).
struct CodeEditor: NSViewRepresentable {
    @Binding var text: String

    func makeNSView(context: Context) -> NSScrollView {
        let scroll = NSTextView.scrollableTextView()
        let view = scroll.documentView as! NSTextView
        view.font = .monospacedSystemFont(ofSize: 12, weight: .regular)
        view.isAutomaticQuoteSubstitutionEnabled = false
        view.isAutomaticDashSubstitutionEnabled = false
        view.isAutomaticTextReplacementEnabled = false
        view.isAutomaticSpellingCorrectionEnabled = false
        view.isContinuousSpellCheckingEnabled = false
        view.isRichText = false
        view.allowsUndo = true
        view.delegate = context.coordinator
        view.string = text
        scroll.borderType = .lineBorder
        return scroll
    }

    func updateNSView(_ scroll: NSScrollView, context: Context) {
        let view = scroll.documentView as! NSTextView
        if view.string != text { view.string = text }
    }

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    final class Coordinator: NSObject, NSTextViewDelegate {
        let parent: CodeEditor
        init(_ parent: CodeEditor) { self.parent = parent }
        func textDidChange(_ notification: Notification) {
            guard let view = notification.object as? NSTextView else { return }
            parent.text = view.string
        }
    }
}

/// The editor window for one boost.
final class BoostEditorController: NSWindowController {
    private static var open: [UUID: BoostEditorController] = [:]

    /// Opens the editor for an existing boost, or a new one for `site`.
    static func show(boost: Boost?, site: String, store: BrowserStore) {
        let draft = boost ?? Boost(site: site, name: "\(site) boost")
        if let existing = open[draft.id] { existing.window?.makeKeyAndOrderFront(nil); return }
        let controller = BoostEditorController(draft: draft, isNew: boost == nil, store: store)
        open[draft.id] = controller
        controller.showWindow(nil)
        controller.window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    private let id: UUID

    private init(draft: Boost, isNew: Bool, store: BrowserStore) {
        id = draft.id
        let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 560, height: 560),
                              styleMask: [.titled, .closable, .resizable], backing: .buffered, defer: false)
        window.title = "Boost · \(draft.site)"
        window.isReleasedWhenClosed = false
        super.init(window: window)
        window.contentView = NSHostingView(rootView: BoostEditorView(draft: draft, isNew: isNew, store: store) { [weak self] in
            self?.window?.close()
        })
        window.center()
        NotificationCenter.default.addObserver(forName: NSWindow.willCloseNotification, object: window, queue: .main) { [id] _ in
            BoostEditorController.open[id] = nil
        }
    }

    required init?(coder: NSCoder) { fatalError() }
}

struct BoostEditorView: View {
    @State var draft: Boost
    let isNew: Bool
    let store: BrowserStore
    let close: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                TextField("Name", text: $draft.name).textFieldStyle(.roundedBorder)
                Toggle("Enabled", isOn: $draft.enabled).toggleStyle(.switch)
            }
            HStack {
                Text("Applies to").foregroundStyle(.secondary)
                TextField("example.com", text: $draft.site).textFieldStyle(.roundedBorder)
                Text("and its subdomains").foregroundStyle(.secondary)
            }
            Text("CSS").font(.caption).foregroundStyle(.secondary)
            CodeEditor(text: $draft.css)
            Text("JavaScript — runs when the page starts loading; wrap DOM work in a DOMContentLoaded listener.")
                .font(.caption).foregroundStyle(.secondary)
            CodeEditor(text: $draft.js)
            HStack {
                Spacer()
                Button("Cancel", action: close).keyboardShortcut(.cancelAction)
                Button("Save") { save(reload: false) }
                Button("Save & Reload Page") { save(reload: true) }.keyboardShortcut(.defaultAction)
            }
        }
        .padding(16)
        .frame(minWidth: 480, minHeight: 440)
    }

    private func save(reload: Bool) {
        var boost = draft
        boost.site = boost.site.trimmingCharacters(in: .whitespaces).lowercased()
        guard !boost.site.isEmpty else { NSSound.beep(); return }
        BoostStore.shared.save(boost)
        if reload { store.activeSession?.selectedTab?.reload() }
        close()
    }
}
