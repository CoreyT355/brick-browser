import AppKit
import BrickEngine
import SwiftUI

/// One Settings window. Opening it again focuses the existing one.
final class SettingsWindowController: NSWindowController {
    static var shared: SettingsWindowController?

    static func show(store: BrowserStore) {
        if shared == nil { shared = SettingsWindowController(store: store) }
        shared?.showWindow(nil)
        shared?.window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    private init(store: BrowserStore) {
        let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 700, height: 420),
                              styleMask: [.titled, .closable, .miniaturizable], backing: .buffered, defer: false)
        window.title = "Settings"
        window.isReleasedWhenClosed = false
        window.contentView = NSHostingView(rootView: SettingsView(store: store))
        window.setContentSize(NSSize(width: 700, height: 420))
        window.center()
        window.setFrameAutosaveName("BrickSettingsWindow2")
        super.init(window: window)
    }

    required init?(coder: NSCoder) { fatalError() }
}

enum SettingsPane: String, CaseIterable, Identifiable {
    case general, adblock, appearance, profiles, permissions, airTraffic, boosts
    var id: String { rawValue }
    var title: String {
        switch self {
        case .general: "General"
        case .adblock: "Ad Blocker"
        case .appearance: "Appearance"
        case .profiles: "Profiles"
        case .permissions: "Permissions"
        case .airTraffic: "Air Traffic Control"
        case .boosts: "Boosts"
        }
    }
    var icon: String {
        switch self {
        case .general: "gearshape"
        case .adblock: "shield.lefthalf.filled"
        case .appearance: "sidebar.right"
        case .profiles: "person.2"
        case .permissions: "hand.raised"
        case .airTraffic: "airplane"
        case .boosts: "paintbrush.pointed"
        }
    }
}

struct SettingsView: View {
    @ObservedObject var store: BrowserStore
    @State private var pane: SettingsPane = .general
    @ObservedObject private var settings = BrickSettings.shared

    var body: some View {
        // The extension point: later phases add a tab here (Profiles, Air Traffic Control, Appearance…).
        HStack(spacing: 0) {
            List(SettingsPane.allCases, selection: $pane) { p in
                Label(p.title, systemImage: p.icon).tag(p)
            }
            .listStyle(.sidebar)
            .frame(width: 190)
            Divider()
            Group {
                switch pane {
                case .general: general
                case .adblock: AdblockSettingsTab(store: store)
                case .appearance: AppearanceSettingsTab()
                case .profiles: ProfilesSettingsTab(store: store)
                case .permissions: PermissionsSettingsTab(store: store)
                case .airTraffic: AirTrafficSettingsTab(store: store)
                case .boosts: BoostsSettingsTab(store: store)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .frame(width: 700, height: 420)
    }

    private var general: some View {
        Form {
            Picker("Search engine", selection: $settings.searchEngine) {
                ForEach(SearchEngine.allCases, id: \.self) { Text($0.displayName).tag($0) }
            }
            if settings.searchEngine == .custom {
                TextField("Search URL", text: $settings.customSearchURL, prompt: Text(SearchEngine.customExample))
                Text(SearchEngine.isValidTemplate(settings.customSearchURL)
                     ? "Put %s where the search terms go."
                     : "Enter an http(s) address with %s where the search terms go. Until then, searches use DuckDuckGo.")
                    .font(.caption).foregroundStyle(.secondary)
            }
            Picker("Archive Today tabs after", selection: $settings.archiveAfterHours) {
                ForEach(BrickSettings.archiveChoices, id: \.self) { Text(Self.label(forHours: $0)).tag($0) }
            }
            Text("Tabs in Today that you haven't touched for this long move to the archive.")
                .font(.caption).foregroundStyle(.secondary)
            Picker("Unload background tabs after", selection: $settings.unloadIdleAfterMinutes) {
                ForEach(BrickSettings.unloadChoices, id: \.self) { Text(Self.label(forMinutes: $0)).tag($0) }
            }
            Text("Saves memory: a tab you haven't looked at for this long closes its page and stays in the sidebar, "
                 + "asleep, until you click it. Tabs playing sound or video, or with text you've typed, stay loaded.")
                .font(.caption).foregroundStyle(.secondary)
            Toggle("Automatic Picture in Picture", isOn: $settings.autoPictureInPicture)
            Text("Video that is playing pops out when you switch to another tab, and returns when you come back.")
                .font(.caption).foregroundStyle(.secondary)
            Section("Engine") {
                #if BRICK_CHROMIUM_ENGINE
                LabeledContent("Engine", value: engineVersionLine(cefVersion: BKEngine.cefVersion()))
                Text("Brick's own Chromium build. Supports extensions.").font(.caption).foregroundStyle(.secondary)
                #else
                Picker("Engine", selection: $settings.engine) {
                    Text("Chrome style (supports extensions)").tag(BrowserEngineChoice.chromeStyle)
                    Text("Classic (no extensions)").tag(BrowserEngineChoice.classic)
                }
                Text("Takes effect after Brick relaunches.").font(.caption).foregroundStyle(.secondary)
                if (settings.engine == .chromeStyle) != BKEngine.usesChromeStyle {
                    Button("Relaunch Now") { Self.relaunch() }
                }
                #endif
            }
            Section("Extensions") {
                if BKEngine.usesChromeStyle {
                    Toggle("Show extension buttons in the address bar", isOn: $settings.showExtensionsToolbar)
                    Text("Pinned extensions appear next to the address in the sidebar. Applies to tabs opened after you change it.")
                        .font(.caption).foregroundStyle(.secondary)
                    HStack {
                        Button("Manage Extensions…") { (NSApp.delegate as? AppDelegate)?.manageExtensions(nil) }
                        Button("Chrome Web Store") { (NSApp.delegate as? AppDelegate)?.openChromeWebStore(nil) }
                    }
                    Text("Extensions are installed per profile and don't run in private windows.")
                        .font(.caption).foregroundStyle(.secondary)
                } else {
                    Text("Extensions need the Chrome-style engine.")
                        .font(.caption).foregroundStyle(.secondary)
                }
            }
        }
        .formStyle(.grouped)
    }

    /// Starts a fresh copy of the app and quits this one.
    private static func relaunch() {
        let config = NSWorkspace.OpenConfiguration()
        config.createsNewApplicationInstance = true
        NSWorkspace.shared.openApplication(at: Bundle.main.bundleURL, configuration: config) { _, _ in
            DispatchQueue.main.async { NSApp.terminate(nil) }
        }
    }

    static func label(forMinutes m: Int) -> String {
        switch m {
        case 0: "Never"
        case 60: "1 hour"
        case let m where m % 60 == 0: "\(m / 60) hours"
        default: "\(m) minutes"
        }
    }

    static func label(forHours h: Int) -> String {
        switch h {
        case 0: "Never"
        case 168: "1 week"
        case 24: "1 day"
        case 48: "2 days"
        default: "\(h) hours"
        }
    }
}

struct AdblockSettingsTab: View {
    @ObservedObject var store: BrowserStore
    @ObservedObject private var adblock: AdblockService

    init(store: BrowserStore) {
        self.store = store
        self.adblock = store.adblock
    }

    var body: some View {
        Form {
            Toggle("Block ads everywhere", isOn: Binding(
                get: { adblock.enabled },
                set: { on in
                    adblock.setEnabled(on)
                    store.activeSession?.selectedTab?.reload()
                }))
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Filter lists")
                    Group {
                        if adblock.isUpdating { Text("Updating…") }
                        else if let date = adblock.lastUpdated {
                            Text("Updated \(date.formatted(.relative(presentation: .named)))")
                        } else { Text("Not downloaded yet") }
                    }
                    .font(.caption).foregroundStyle(.secondary)
                    if let error = adblock.lastError {
                        Text(error).font(.caption).foregroundStyle(.orange)
                    }
                }
                Spacer()
                if adblock.isUpdating { ProgressView().controlSize(.small) }
                Button("Update Now") { adblock.update() }.disabled(adblock.isUpdating)
            }
            Text(AdblockService.credits).font(.caption).foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)
        }
        .formStyle(.grouped)
    }
}

/// Browsing profiles: separate cookies, storage and permissions. A space picks one in its editor.
struct ProfilesSettingsTab: View {
    @ObservedObject var store: BrowserStore
    @State private var newName = ""

    var body: some View {
        Form {
            Section("Profiles") {
                HStack {
                    Text("Default").foregroundStyle(.secondary)
                    Spacer()
                    Text("Used by spaces without a profile").font(.caption).foregroundStyle(.secondary)
                }
                ForEach($store.state.profiles) { $profile in
                    HStack {
                        TextField("Name", text: $profile.name)
                        Text(spacesUsing(profile.id)).font(.caption).foregroundStyle(.secondary)
                        Button("Delete", role: .destructive) { confirmDelete(profile) }
                    }
                }
                HStack {
                    TextField("New profile name", text: $newName)
                    Button("Add") {
                        let name = newName.trimmingCharacters(in: .whitespaces)
                        guard !name.isEmpty else { return }
                        store.state.profiles.append(Profile(name: name))
                        newName = ""
                    }
                    .disabled(newName.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
        }
        .formStyle(.grouped)
    }

    private func spacesUsing(_ id: UUID) -> String {
        let names = store.state.spaces.filter { $0.profileID == id }.map(\.name)
        return names.isEmpty ? "Not used" : names.joined(separator: ", ")
    }

    private func confirmDelete(_ profile: Profile) {
        let alert = NSAlert()
        alert.messageText = "Delete the profile “\(profile.name)”?"
        alert.informativeText = "Its cookies, logins and site data are removed. Spaces using it switch to the default profile and their tabs reload."
        alert.addButton(withTitle: "Delete Profile")
        alert.addButton(withTitle: "Cancel")
        alert.alertStyle = .warning
        if alert.runModal() == .alertFirstButtonReturn { store.deleteProfile(profile.id) }
    }
}

/// Remembered site permissions for this session, with Forget and Forget All.
struct PermissionsSettingsTab: View {
    @ObservedObject var store: BrowserStore
    @State private var rows: [PermissionRow] = []

    var body: some View {
        Form {
            if rows.isEmpty {
                Text("No remembered choices. Brick only remembers a choice when you tick “Remember until I quit Brick” in a permission prompt, and forgets it when Brick quits.")
                    .foregroundStyle(.secondary)
            }
            ForEach(rows) { row in
                HStack {
                    VStack(alignment: .leading) {
                        Text(row.site)
                        Text("\(row.allowed ? "Allowed" : "Blocked"): \(row.what.prefix(1).lowercased() + row.what.dropFirst())"
                             + (row.profileName == "Default" ? "" : " · \(row.profileName)"))
                            .font(.caption).foregroundStyle(.secondary)
                    }
                    Spacer()
                    Button("Forget") { BKEngine.forgetPermission(withKey: row.id); reload() }
                }
            }
            Section {
                Button("Forget All", role: .destructive) { BKEngine.forgetAllPermissions(); reload() }
                    .disabled(rows.isEmpty)
            }
        }
        .formStyle(.grouped)
        .onAppear(perform: reload)
    }

    private func reload() {
        let names = Dictionary(uniqueKeysWithValues: store.state.profiles.map { ($0.id, $0.name) })
        rows = permissionRows(from: BKEngine.rememberedPermissions() as? [[String: Any]] ?? [], profileNames: names)
    }
}

/// Every boost: toggle, edit, delete. New boosts start from the command bar ("Boost This Site").
struct BoostsSettingsTab: View {
    let store: BrowserStore
    @ObservedObject private var boosts = BoostStore.shared

    var body: some View {
        Form {
            if boosts.boosts.isEmpty {
                Text("No boosts yet. Open the command bar (⌘T) and choose “Boost This Site”.").foregroundStyle(.secondary)
            }
            ForEach(boosts.boosts) { boost in
                HStack {
                    Toggle(isOn: Binding(get: { boost.enabled }, set: { boosts.setEnabled(boost.id, $0) })) {
                        VStack(alignment: .leading) {
                            Text(boost.name)
                            Text(boost.site).font(.caption).foregroundStyle(.secondary)
                        }
                    }
                    Spacer()
                    Button("Edit") { BoostEditorController.show(boost: boost, site: boost.site, store: store) }
                    Button("Delete", role: .destructive) { boosts.delete(boost.id) }
                }
            }
        }
        .formStyle(.grouped)
    }
}

/// Rules that send links from other apps to a space.
struct AirTrafficSettingsTab: View {
    @ObservedObject var store: BrowserStore
    @ObservedObject private var settings = BrickSettings.shared

    var body: some View {
        let spaces = store.state.spaces
        Form {
            Text("Links opened from other apps go to the first matching rule. Use “example.com”, “*.example.com” (subdomains only), or a URL starting with https://.")
                .font(.caption).foregroundStyle(.secondary)
            List {
                ForEach($settings.airTrafficRules) { $rule in
                    HStack {
                        Toggle("", isOn: $rule.enabled).labelsHidden()
                        TextField("example.com", text: $rule.pattern).textFieldStyle(.roundedBorder)
                        Picker("", selection: $rule.spaceID) {
                            ForEach(spaces) { Text("\($0.icon) \($0.name)").tag($0.id) }
                            if !spaces.contains(where: { $0.id == rule.spaceID }) { Text("Deleted space").tag(rule.spaceID) }
                        }
                        .labelsHidden().frame(width: 140)
                        if !isValidPattern(rule.pattern) {
                            Image(systemName: "exclamationmark.triangle").foregroundStyle(.orange).help("Invalid pattern — ignored")
                        } else if !spaces.contains(where: { $0.id == rule.spaceID }) {
                            Image(systemName: "exclamationmark.triangle").foregroundStyle(.orange).help("This space was deleted — rule ignored")
                        }
                        Button { settings.airTrafficRules.removeAll { $0.id == rule.id } } label: { Image(systemName: "minus.circle") }
                            .buttonStyle(.borderless)
                    }
                }
                .onMove { settings.airTrafficRules.move(fromOffsets: $0, toOffset: $1) }
            }
            .frame(minHeight: 160)
            Button("Add Rule") {
                if let first = spaces.first { settings.airTrafficRules.append(AirTrafficRule(pattern: "", spaceID: first.id)) }
            }
            Picker("Other links", selection: $settings.airTrafficFallback) {
                Text("Open in Little window").tag(UUID?.none)
                ForEach(spaces) { Text("Open in \($0.icon) \($0.name)").tag(UUID?.some($0.id)) }
            }
        }
        .formStyle(.grouped)
    }
}

struct AppearanceSettingsTab: View {
    @ObservedObject private var settings = BrickSettings.shared

    var body: some View {
        Form {
            Picker("Sidebar position", selection: $settings.sidebarSide) {
                Text("Left").tag(SidebarSide.left)
                Text("Right").tag(SidebarSide.right)
            }
            .pickerStyle(.segmented)
            Text("The window buttons stay at the top left either way.")
                .font(.caption).foregroundStyle(.secondary)
        }
        .formStyle(.grouped)
    }
}
