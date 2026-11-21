import SwiftUI

/// Shield next to the URL pill: blocked count for the current page + popover.
struct ShieldButton: View {
    @ObservedObject var store: BrowserStore
    @ObservedObject var session: WindowSession
    @ObservedObject var adblock: AdblockService
    @State private var open = false
    @Environment(\.sidebarPalette) private var palette

    init(store: BrowserStore, session: WindowSession) {
        self.store = store
        self.session = session
        self.adblock = store.adblock
    }

    private var host: String? {
        session.selectedItemID
            .flatMap { store.live[$0]?.url ?? store.item($0)?.tabData?.url }
            .map(\.displayHost)
    }
    private var blocked: Int { session.selectedItemID.flatMap { store.live[$0]?.blocked } ?? 0 }
    private var active: Bool { host.map(adblock.isEnabled(for:)) ?? adblock.enabled }

    var body: some View {
        Button { open.toggle() } label: {
            HStack(spacing: 3) {
                Image(systemName: active ? "shield.lefthalf.filled" : "shield.slash")
                if active && blocked > 0 {
                    Text(blocked < 1000 ? "\(blocked)" : "999+")
                        .font(.system(size: 10, weight: .semibold).monospacedDigit())
                }
            }
            .padding(.horizontal, 7).frame(height: 30)
            .foregroundStyle(active ? palette.primary : palette.secondary)
            .background(palette.wellFill, in: RoundedRectangle(cornerRadius: 8))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .hoverHighlight()
        .help("Ad Blocker")
        .popover(isPresented: $open, arrowEdge: .bottom) {
            ShieldPopover(session: session, adblock: adblock, host: host, blocked: blocked)
        }
    }
}

struct ShieldPopover: View {
    @ObservedObject var session: WindowSession
    @ObservedObject var adblock: AdblockService
    let host: String?
    let blocked: Int

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Image(systemName: "shield.lefthalf.filled")
                Text("Ad Blocker").font(.headline)
                Spacer()
                Text("\(blocked) blocked on this page").font(.caption).foregroundStyle(.softLabel)
            }

            if let host {
                Toggle(isOn: Binding(
                    get: { adblock.isEnabled(for: host) },
                    set: { on in
                        adblock.setEnabled(on, for: host)
                        session.selectedTab?.reload()
                    })
                ) {
                    Text("Block ads on \(host)")
                }
                .disabled(!adblock.enabled)
            }

            Toggle("Block ads everywhere", isOn: Binding(
                get: { adblock.enabled },
                set: { on in
                    adblock.setEnabled(on)
                    session.selectedTab?.reload()
                }))

            Divider()

            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Filter lists").font(.subheadline)
                    Group {
                        if adblock.isUpdating { Text("Updating…") }
                        else if let date = adblock.lastUpdated {
                            Text("Updated \(date.formatted(.relative(presentation: .named)))")
                        } else { Text("Not downloaded yet") }
                    }
                    .font(.caption).foregroundStyle(.softLabel)
                    if let error = adblock.lastError {
                        Text(error).font(.caption).foregroundStyle(Color(red: 0.72, green: 0.33, blue: 0.0))
                    }
                }
                Spacer()
                if adblock.isUpdating { ProgressView().controlSize(.small) }
                Button("Update Now") { adblock.update() }.disabled(adblock.isUpdating)
            }

            Text(AdblockService.credits)
                .font(.system(size: 11)).foregroundStyle(.softLabel)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(16)
        .frame(width: 320)
        // The popover window's appearance and the sidebar's forced colour scheme
        // disagree (dark text on dark material, or half of each), so depend on
        // neither: draw an opaque light card with a matching light scheme.
        .background(Color(white: 0.97).ignoresSafeArea())
        .environment(\.colorScheme, .light)
        .preferredColorScheme(.light)
    }
}
