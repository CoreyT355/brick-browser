import AppKit
import SwiftUI

/// The space editor: a window centered over the browser window (a popover closed itself as soon as the colour or
/// emoji panel took focus, so picks from those panels went nowhere). Changes apply live; Cancel or Escape puts
/// everything back, Done or closing the window keeps them.
final class SpaceEditorWindowController: NSWindowController, NSWindowDelegate {
    private static var shared: SpaceEditorWindowController?

    /// Opens the editor for `spaceID` over `parent` (or the key window), replacing one already open.
    static func show(store: BrowserStore, spaceID: UUID, over parent: NSWindow? = NSApp.keyWindow) {
        shared?.window?.close()
        let controller = SpaceEditorWindowController(store: store, spaceID: spaceID)
        shared = controller
        guard let window = controller.window else { return }
        let host = parent.flatMap { $0 is NSPanel ? $0.parent : $0 } ?? parent
        if let host {
            let frame = host.frame
            window.setFrameOrigin(NSPoint(x: frame.midX - window.frame.width / 2,
                                          y: frame.midY - window.frame.height / 2 + frame.height * 0.06))
            host.addChildWindow(window, ordered: .above)
        } else {
            window.center()
        }
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    private init(store: BrowserStore, spaceID: UUID) {
        let panel = NSPanel(contentRect: NSRect(x: 0, y: 0, width: 460, height: 600),
                            styleMask: [.titled, .closable, .fullSizeContentView], backing: .buffered, defer: false)
        panel.title = "Edit Space"
        panel.titlebarAppearsTransparent = true
        panel.titleVisibility = .hidden
        panel.isMovableByWindowBackground = true
        panel.isReleasedWhenClosed = false
        panel.becomesKeyOnlyIfNeeded = false
        panel.hidesOnDeactivate = false
        super.init(window: panel)
        panel.delegate = self
        let view = SpaceEditorView(store: store, spaceID: spaceID) { [weak panel] in panel?.close() }
        panel.contentView = NSHostingView(rootView: view)
        panel.setContentSize(panel.contentView!.fittingSize)
    }

    required init?(coder: NSCoder) { fatalError() }

    func windowWillClose(_ notification: Notification) {
        if let window, let parent = window.parent { parent.removeChildWindow(window) }
        NSColorPanel.shared.orderOut(nil)
        if Self.shared === self { Self.shared = nil }
    }
}

struct SpaceEditorView: View {
    @ObservedObject var store: BrowserStore
    let spaceID: UUID
    let dismiss: () -> Void
    @State private var original: Space?
    @State private var name = ""
    @State private var customIcon = ""
    @FocusState private var customIconFocused: Bool

    static let emoji = [
        "🏠", "💼", "📚", "🎮", "🎵", "🎬", "🛒", "✈️", "🍳",
        "💡", "🔬", "🎨", "📰", "💬", "🧠", "🚀", "🌱", "🏋️",
        "🐶", "☕️", "🔥", "⭐️", "❤️", "🌈", "🌙", "☀️", "⚡️",
        "🎯", "🧩", "🛠", "📷", "🎧", "📈", "💰", "🏖", "🍕",
        "🧘", "🏀", "🎓", "🔒", "🌍", "📝", "🧪", "🎁", "🤖",
    ]

    private var space: Space? { store.state.spaces.first { $0.id == spaceID } }
    private var theme: SpaceTheme { space?.theme ?? SpaceTheme.presets[0] }

    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            preview

            section("Name") {
                TextField("Space name", text: $name)
                    .textFieldStyle(.plain)
                    .font(.title3)
                    .padding(.horizontal, 10).padding(.vertical, 7)
                    .background(RoundedRectangle(cornerRadius: 8).fill(.quaternary.opacity(0.6)))
                    .onChange(of: name) { _, new in
                        let trimmed = new.trimmingCharacters(in: .whitespaces)
                        if !trimmed.isEmpty { store.updateSpace(spaceID) { $0.name = trimmed } }
                    }
            }

            section("Icon") {
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 6), count: 9), spacing: 6) {
                    ForEach(Self.emoji, id: \.self) { e in
                        let selected = space?.icon == e
                        Button { setIcon(e) } label: {
                            Text(e).font(.system(size: 22))
                                .frame(maxWidth: .infinity).frame(height: 38)
                                .background(RoundedRectangle(cornerRadius: 8)
                                    .fill(selected ? Color.accentColor.opacity(0.22) : Color.primary.opacity(0.04)))
                                .overlay(RoundedRectangle(cornerRadius: 8)
                                    .strokeBorder(selected ? Color.accentColor : .clear, lineWidth: 2))
                                .contentShape(Rectangle())
                        }
                        .buttonStyle(.plain)
                    }
                }
                HStack(spacing: 8) {
                    TextField("Any emoji", text: $customIcon)
                        .textFieldStyle(.roundedBorder)
                        .frame(width: 110)
                        .focused($customIconFocused)
                        .onChange(of: customIcon) { _, new in
                            guard let last = new.last, last.isEmojiLike else { return }
                            setIcon(String(last))
                        }
                    Button {
                        customIcon = ""
                        customIconFocused = true
                        // The palette types into the focused field, so focus it first.
                        DispatchQueue.main.async { NSApp.orderFrontCharacterPalette(nil) }
                    } label: {
                        Label("Emoji & Symbols…", systemImage: "face.smiling")
                    }
                    Spacer()
                }
            }

            section("Colours") {
                HStack(spacing: 10) {
                    ForEach(Array(SpaceTheme.presets.enumerated()), id: \.offset) { i, preset in
                        let selected = theme == preset
                        Button { store.updateSpace(spaceID) { $0.theme = preset } } label: {
                            VStack(spacing: 5) {
                                RoundedRectangle(cornerRadius: 10)
                                    .fill(LinearGradient(colors: [preset.top.color, preset.bottom.color],
                                                         startPoint: .top, endPoint: .bottom))
                                    .frame(height: 40)
                                    .overlay(RoundedRectangle(cornerRadius: 10)
                                        .strokeBorder(selected ? Color.accentColor : Color.primary.opacity(0.1),
                                                      lineWidth: selected ? 2.5 : 1))
                                    .overlay {
                                        if selected {
                                            Image(systemName: "checkmark").font(.system(size: 13, weight: .bold))
                                                .foregroundStyle(SidebarPalette(theme: preset).lightInk ? .white : .black.opacity(0.7))
                                        }
                                    }
                                Text(SpaceTheme.names[i]).font(.caption).foregroundStyle(.secondary)
                            }
                            .contentShape(Rectangle())
                        }
                        .buttonStyle(.plain)
                    }
                }
                HStack(spacing: 16) {
                    ColorPicker("Top", selection: colorBinding(\.top), supportsOpacity: false)
                    ColorPicker("Bottom", selection: colorBinding(\.bottom), supportsOpacity: false)
                    Spacer()
                    if !SpaceTheme.presets.contains(theme) {
                        Text("Custom").font(.caption.weight(.medium)).foregroundStyle(.secondary)
                    }
                }
            }

            if !store.state.profiles.isEmpty {
                section("Profile") {
                    Picker("", selection: Binding(
                        get: { space?.profileID },
                        set: { store.setSpaceProfile(spaceID, to: $0) })) {
                        Text("Default").tag(UUID?.none)
                        ForEach(store.state.profiles) { Text($0.name).tag(UUID?.some($0.id)) }
                    }
                    .labelsHidden()
                    .frame(maxWidth: 220, alignment: .leading)
                }
            }

            HStack {
                Spacer()
                Button("Cancel") { revert(); dismiss() }.keyboardShortcut(.cancelAction)
                Button("Done") { dismiss() }.keyboardShortcut(.defaultAction).buttonStyle(.borderedProminent)
            }
        }
        .padding(.horizontal, 24).padding(.top, 34).padding(.bottom, 20)
        .frame(width: 460)
        .background(Color(nsColor: .windowBackgroundColor))
        .onAppear {
            original = space
            name = space?.name ?? ""
        }
        .onExitCommand { revert(); dismiss() }
    }

    /// The space as the sidebar will show it: its colours, its icon and name in the sidebar's own ink.
    private var preview: some View {
        let palette = SidebarPalette(theme: theme)
        return HStack(spacing: 14) {
            Text(space?.icon ?? "")
                .font(.system(size: 38))
                .frame(width: 64, height: 64)
                .background(RoundedRectangle(cornerRadius: 16).fill(palette.tileFill))
                .contentTransition(.identity)
            VStack(alignment: .leading, spacing: 3) {
                Text(space?.name ?? "").font(.title2.weight(.semibold)).foregroundStyle(palette.primary).lineLimit(1)
                Text("How it looks in the sidebar").font(.caption).foregroundStyle(palette.secondary)
            }
            Spacer()
        }
        .padding(18)
        .frame(maxWidth: .infinity)
        .background(RoundedRectangle(cornerRadius: 16)
            .fill(LinearGradient(colors: [theme.top.color, theme.bottom.color], startPoint: .topLeading, endPoint: .bottomTrailing)))
        .overlay(RoundedRectangle(cornerRadius: 16).strokeBorder(Color.primary.opacity(0.08)))
        .animation(.easeInOut(duration: 0.25), value: theme)
    }

    private func section<Content: View>(_ title: String, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title).font(.subheadline.weight(.semibold)).foregroundStyle(.secondary)
            content()
        }
    }

    private func setIcon(_ icon: String) {
        store.updateSpace(spaceID) { $0.icon = icon }
    }

    private func revert() {
        guard let original else { return }
        store.updateSpace(spaceID) { $0.name = original.name; $0.icon = original.icon; $0.theme = original.theme }
        if store.state.spaces.first(where: { $0.id == spaceID })?.profileID != original.profileID {
            store.setSpaceProfile(spaceID, to: original.profileID)
        }
    }

    private func colorBinding(_ keyPath: WritableKeyPath<SpaceTheme, RGB>) -> Binding<Color> {
        Binding(
            get: { (space?.theme[keyPath: keyPath] ?? RGB(r: 0.5, g: 0.5, b: 0.5)).color },
            set: { color in
                guard let c = NSColor(color).usingColorSpace(.sRGB) else { return }
                let rgb = RGB(r: Double(c.redComponent), g: Double(c.greenComponent), b: Double(c.blueComponent))
                store.updateSpace(spaceID) { $0.theme[keyPath: keyPath] = rgb }
            })
    }
}

private extension Character {
    /// An emoji (or symbol) rather than a letter, digit or punctuation typed by accident.
    var isEmojiLike: Bool {
        unicodeScalars.contains { $0.properties.isEmojiPresentation || ($0.properties.isEmoji && $0.value > 0x238C) }
    }
}
