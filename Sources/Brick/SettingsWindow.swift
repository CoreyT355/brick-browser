import AppKit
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
        let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 520, height: 360),
                              styleMask: [.titled, .closable, .miniaturizable], backing: .buffered, defer: false)
        window.title = "Settings"
        window.isReleasedWhenClosed = false
        window.contentView = NSHostingView(rootView: SettingsView(store: store))
        window.center()
        window.setFrameAutosaveName("BrickSettingsWindow")
        super.init(window: window)
    }

    required init?(coder: NSCoder) { fatalError() }
}

struct SettingsView: View {
    @ObservedObject var store: BrowserStore
    @ObservedObject private var settings = BrickSettings.shared

    var body: some View {
        // The extension point: later phases add a tab here (Profiles, Air Traffic Control, Sync, Appearance…).
        TabView {
            general.tabItem { Label("General", systemImage: "gearshape") }
            AdblockSettingsTab(store: store).tabItem { Label("Ad Blocker", systemImage: "shield.lefthalf.filled") }
            AppearanceSettingsTab().tabItem { Label("Appearance", systemImage: "sidebar.right") }
            ProfilesSettingsTab(store: store).tabItem { Label("Profiles", systemImage: "person.2") }
            SyncSettingsTab().tabItem { Label("Sync", systemImage: "arrow.triangle.2.circlepath") }
            AirTrafficSettingsTab(store: store).tabItem { Label("Air Traffic Control", systemImage: "airplane") }
            BoostsSettingsTab(store: store).tabItem { Label("Boosts", systemImage: "paintbrush.pointed") }
        }
        .frame(width: 520, height: 360)
    }

    private var general: some View {
        Form {
            Picker("Search engine", selection: $settings.searchEngine) {
                ForEach(SearchEngine.allCases, id: \.self) { Text($0.displayName).tag($0) }
            }
            Picker("Archive Today tabs after", selection: $settings.archiveAfterHours) {
                ForEach(BrickSettings.archiveChoices, id: \.self) { Text(Self.label(forHours: $0)).tag($0) }
            }
            Text("Tabs in Today that you haven't touched for this long move to the archive.")
                .font(.caption).foregroundStyle(.secondary)
            Toggle("Automatic Picture in Picture", isOn: $settings.autoPictureInPicture)
            Text("Video that is playing pops out when you switch to another tab, and returns when you come back.")
                .font(.caption).foregroundStyle(.secondary)
        }
        .formStyle(.grouped)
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

/// Every boost: toggle, edit, delete. New boosts start from a tab's context menu ("Boost This Site…").
struct BoostsSettingsTab: View {
    let store: BrowserStore
    @ObservedObject private var boosts = BoostStore.shared

    var body: some View {
        Form {
            if boosts.boosts.isEmpty {
                Text("No boosts yet. Right-click a tab and choose “Boost This Site…”.").foregroundStyle(.secondary)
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

/// Sync through a folder the user picks (iCloud Drive, Dropbox…).
struct SyncSettingsTab: View {
    @ObservedObject private var settings = BrickSettings.shared
    @ObservedObject private var sync = SyncService.shared

    var body: some View {
        Form {
            Text("Spaces, favorites, pinned tabs and folders, notes and easels sync through a folder you choose. Today tabs stay on this Mac.")
                .font(.caption).foregroundStyle(.secondary)
            if let folder = settings.syncFolder {
                LabeledContent("Sync folder", value: folder)
                if let last = sync.lastSync {
                    LabeledContent("Last sync", value: last.formatted(date: .abbreviated, time: .standard))
                }
                if let error = sync.lastError {
                    Text(error).foregroundStyle(.red).font(.caption)
                }
                HStack {
                    Button("Sync Now") { sync.syncNow() }
                    Button("Choose…", action: choose)
                    Button("Stop Syncing", role: .destructive) { settings.syncFolder = nil }
                }
            } else {
                Button("Choose Sync Folder…", action: choose)
            }
        }
        .formStyle(.grouped)
    }

    private func choose() {
        let panel = NSOpenPanel()
        panel.canChooseDirectories = true
        panel.canChooseFiles = false
        panel.canCreateDirectories = true
        panel.prompt = "Choose"
        if panel.runModal() == .OK, let url = panel.url { settings.syncFolder = url.path }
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
