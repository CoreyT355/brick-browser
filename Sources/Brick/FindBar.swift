import SwiftUI

/// ⌘F bar floating over the top-right of the page.
final class FindBarModel: ObservableObject {
    @Published var text = ""
    @Published var focusToken = 0
    var onChange: (String) -> Void = { _ in }
    var onStep: (String, Bool) -> Void = { _, _ in }
    var onClose: () -> Void = {}
}

struct FindBarView: View {
    @ObservedObject var model: FindBarModel
    @FocusState private var focused: Bool

    var body: some View {
        HStack(spacing: 6) {
            Image(systemName: "magnifyingglass").foregroundStyle(.softLabel)
            TextField("Find in page", text: $model.text)
                .textFieldStyle(.plain)
                .focused($focused)
                .onSubmit { model.onStep(model.text, NSEvent.modifierFlags.contains(.shift) == false) }
                .onChange(of: model.text) { model.onChange(model.text) }
                .onExitCommand { model.onClose() }
            Button { model.onStep(model.text, false) } label: { Image(systemName: "chevron.up") }
                .buttonStyle(.plain).help("Previous match  ⇧⌘G")
            Button { model.onStep(model.text, true) } label: { Image(systemName: "chevron.down") }
                .buttonStyle(.plain).help("Next match  ⌘G")
            Button { model.onClose() } label: { Image(systemName: "xmark") }
                .buttonStyle(.plain).help("Close  esc")
        }
        .padding(.horizontal, 12)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 10))
        .overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(.primary.opacity(0.15)))
        .shadow(color: .black.opacity(0.2), radius: 6, y: 2)
        .onChange(of: model.focusToken) { focused = true }
        .onAppear { focused = true }
    }
}
