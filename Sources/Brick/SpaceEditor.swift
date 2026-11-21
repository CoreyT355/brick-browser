import AppKit
import SwiftUI

/// Edits a space's name, emoji and colours. Changes apply live; Cancel (or Escape) puts everything back,
/// Done keeps it.
struct SpaceEditorView: View {
    @ObservedObject var store: BrowserStore
    let spaceID: UUID
    let dismiss: () -> Void
    @State private var original: Space?
    @State private var name = ""

    private static let emoji = [
        "🏠", "💼", "📚", "🎮", "🎵", "🎬", "🛒", "✈️", "🍳", "💡",
        "🔬", "🎨", "📰", "💬", "🧠", "🚀", "🌱", "🏋️", "🐶", "☕️",
        "🔥", "⭐️", "❤️", "🌈", "🌙", "☀️", "⚡️", "🎯", "🧩", "🛠",
        "📷", "🎧", "📈", "💰", "🏖", "🍕", "🧘", "🏀", "🎓", "🔒",
        "🌍", "📝", "🧪", "🎁",
    ]

    private var space: Space? { store.state.spaces.first { $0.id == spaceID } }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            TextField("Space name", text: $name)
                .textFieldStyle(.roundedBorder)
                .onChange(of: name) { _, new in
                    let trimmed = new.trimmingCharacters(in: .whitespaces)
                    if !trimmed.isEmpty { store.updateSpace(spaceID) { $0.name = trimmed } }
                }

            Text("Icon").font(.caption).foregroundStyle(.secondary)
            LazyVGrid(columns: Array(repeating: GridItem(.fixed(28), spacing: 4), count: 8), spacing: 4) {
                ForEach(Self.emoji, id: \.self) { e in
                    Button { setIcon(e) } label: {
                        Text(e).font(.system(size: 17)).frame(width: 28, height: 28)
                            .background(space?.icon == e ? Color.accentColor.opacity(0.3) : .clear,
                                        in: RoundedRectangle(cornerRadius: 6))
                    }
                    .buttonStyle(.plain)
                }
            }
            HStack {
                TextField("Icon", text: Binding(
                    get: { space?.icon ?? "" },
                    set: { new in if let first = new.last { setIcon(String(first)) } }))
                    .frame(width: 60).textFieldStyle(.roundedBorder)
                Button("More emoji…") { NSApp.orderFrontCharacterPalette(nil) }
            }

            Text("Colors").font(.caption).foregroundStyle(.secondary)
            HStack(spacing: 8) {
                ForEach(Array(SpaceTheme.presets.enumerated()), id: \.offset) { i, theme in
                    Button { store.updateSpace(spaceID) { $0.theme = theme } } label: {
                        Circle()
                            .fill(LinearGradient(colors: [theme.top.color, theme.bottom.color], startPoint: .top, endPoint: .bottom))
                            .frame(width: 24, height: 24)
                            .overlay(Circle().strokeBorder(space?.theme == theme ? Color.primary : .clear, lineWidth: 2))
                    }
                    .buttonStyle(.plain)
                    .help(SpaceTheme.names[i])
                }
            }
            HStack {
                ColorPicker("Top", selection: colorBinding(\.top))
                ColorPicker("Bottom", selection: colorBinding(\.bottom))
            }

            if !store.state.profiles.isEmpty {
                Picker("Profile", selection: Binding(
                    get: { space?.profileID },
                    set: { store.setSpaceProfile(spaceID, to: $0) })) {
                    Text("Default").tag(UUID?.none)
                    ForEach(store.state.profiles) { Text($0.name).tag(UUID?.some($0.id)) }
                }
            }

            HStack {
                Spacer()
                Button("Cancel") { revert(); dismiss() }.keyboardShortcut(.cancelAction)
                Button("Done") { dismiss() }.keyboardShortcut(.defaultAction)
            }
        }
        .padding(16)
        .frame(width: 300)
        .onAppear {
            original = space
            name = space?.name ?? ""
        }
        .onExitCommand { revert(); dismiss() }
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
