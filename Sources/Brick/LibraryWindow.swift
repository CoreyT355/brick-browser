import AppKit
import SwiftUI

enum LibrarySection: String, CaseIterable, Identifiable {
    case downloads = "Downloads", archive = "Archive", captures = "Captures"
    var id: String { rawValue }
    var icon: String {
        switch self {
        case .downloads: "arrow.down.circle"
        case .archive: "archivebox"
        case .captures: "camera.viewfinder"
        }
    }
}

/// Library: downloads, archived tabs and captures in one searchable window.
final class LibraryWindowController: NSWindowController {
    private static var shared: LibraryWindowController?
    private let model = LibraryModel()

    static func show(store: BrowserStore, section: LibrarySection, session: @escaping () -> WindowSession?) {
        let controller = shared ?? LibraryWindowController(store: store, session: session)
        shared = controller
        controller.model.section = section
        controller.showWindow(nil)
        controller.window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    private init(store: BrowserStore, session: @escaping () -> WindowSession?) {
        let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 760, height: 560),
                              styleMask: [.titled, .closable, .resizable, .miniaturizable], backing: .buffered, defer: false)
        window.title = "Library"
        window.isReleasedWhenClosed = false
        super.init(window: window)
        window.contentView = NSHostingView(rootView: LibraryView(model: model, store: store, session: session))
        window.setFrameAutosaveName("BrickLibrary")
        if !window.setFrameUsingName("BrickLibrary") { window.center() }
    }

    required init?(coder: NSCoder) { fatalError() }
}

final class LibraryModel: ObservableObject {
    @Published var section: LibrarySection = .downloads
    @Published var query = ""
}

struct LibraryView: View {
    @ObservedObject var model: LibraryModel
    @ObservedObject var store: BrowserStore
    let session: () -> WindowSession?

    var body: some View {
        NavigationSplitView {
            List(LibrarySection.allCases, selection: Binding(get: { model.section }, set: { model.section = $0 ?? .downloads })) { section in
                Label(section.rawValue, systemImage: section.icon).tag(section)
            }
            .navigationSplitViewColumnWidth(min: 150, ideal: 170, max: 220)
        } detail: {
            VStack(spacing: 0) {
                TextField("Search \(model.section.rawValue)", text: $model.query)
                    .textFieldStyle(.roundedBorder).padding(10)
                Divider()
                switch model.section {
                case .downloads: DownloadsList(query: model.query)
                case .archive: ArchiveList(store: store, session: session, query: model.query)
                case .captures: CapturesList(query: model.query)
                }
            }
        }
    }
}

private func matches(_ query: String, _ fields: String...) -> Bool {
    let q = query.trimmingCharacters(in: .whitespaces)
    return q.isEmpty || fields.contains { $0.localizedCaseInsensitiveContains(q) }
}

private struct DayList<T: Identifiable, Row: View>: View {
    let items: [T]
    let date: (T) -> Date
    let empty: String
    @ViewBuilder let row: (T) -> Row

    var body: some View {
        if items.isEmpty {
            Text(empty).foregroundStyle(.secondary).frame(maxWidth: .infinity, maxHeight: .infinity)
        } else {
            List {
                ForEach(dayGroups(items, date: date, now: Date(), calendar: .current), id: \.title) { group in
                    Section(group.title) {
                        ForEach(group.items) { row($0) }
                    }
                }
            }
        }
    }
}

struct DownloadsList: View {
    let query: String
    @ObservedObject private var downloads = DownloadStore.shared

    var body: some View {
        DayList(items: downloads.records.filter { matches(query, $0.fileName, $0.url) },
                date: \.startTime, empty: "No downloads") { record in
            DownloadRow(record: record)
        }
    }
}

struct DownloadRow: View {
    let record: DownloadRecord
    @ObservedObject private var downloads = DownloadStore.shared

    private var exists: Bool { FileManager.default.fileExists(atPath: record.fullPath) }

    var body: some View {
        HStack(spacing: 10) {
            Image(nsImage: NSWorkspace.shared.icon(forFile: record.fullPath)).resizable().frame(width: 32, height: 32)
            VStack(alignment: .leading, spacing: 2) {
                Text(record.fileName).lineLimit(1)
                if record.isInProgress {
                    if record.percent >= 0 { ProgressView(value: Double(record.percent), total: 100) } else { ProgressView().controlSize(.small) }
                    Text(ByteCountFormatter.string(fromByteCount: record.receivedBytes, countStyle: .file)
                         + (record.totalBytes > 0 ? " of " + ByteCountFormatter.string(fromByteCount: record.totalBytes, countStyle: .file) : ""))
                        .font(.caption).foregroundStyle(.secondary)
                } else if record.isCanceled {
                    Text("Canceled").font(.caption).foregroundStyle(.secondary)
                } else if !exists {
                    Text("File moved or deleted").font(.caption).foregroundStyle(.secondary)
                } else {
                    Text(ByteCountFormatter.string(fromByteCount: max(record.receivedBytes, 0), countStyle: .file))
                        .font(.caption).foregroundStyle(.secondary)
                }
            }
            Spacer()
            if record.isInProgress {
                Button("Cancel") { downloads.cancel(record) }
            } else if exists && record.isComplete {
                Button("Reveal") { NSWorkspace.shared.activateFileViewerSelecting([URL(fileURLWithPath: record.fullPath)]) }
                Button("Open") { NSWorkspace.shared.open(URL(fileURLWithPath: record.fullPath)) }
            }
            if !record.isInProgress {
                Button { downloads.remove(record) } label: { Image(systemName: "xmark") }
                    .help("Remove from list")
            }
        }
        .buttonStyle(.borderless)
    }
}

struct ArchiveList: View {
    @ObservedObject var store: BrowserStore
    let session: () -> WindowSession?
    let query: String

    var body: some View {
        DayList(items: store.state.archive.filter { matches(query, $0.title, $0.url) },
                date: \.archivedAt, empty: "No archived tabs. Tabs from Today are archived after 12 hours.") { tab in
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text(tab.title).lineLimit(1)
                    Text("\(tab.url.displayHost) · \(store.state.spaces.first { $0.id == tab.spaceID }?.name ?? "Space") · "
                         + tab.archivedAt.formatted(date: .omitted, time: .shortened))
                        .font(.caption).foregroundStyle(.secondary)
                }
                Spacer()
                Button("Restore") { session()?.restore(tab) }
                Button { store.state.archive.removeAll { $0.id == tab.id } } label: { Image(systemName: "trash") }
                    .help("Delete")
            }
            .buttonStyle(.borderless)
        }
    }
}

struct CapturesList: View {
    let query: String
    @State private var files: [URL] = []

    var body: some View {
        let shown = files.filter { matches(query, $0.lastPathComponent) }
        Group {
            if shown.isEmpty {
                Text("No captures yet. Press ⌘⇧2 on a page.").foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else {
                ScrollView {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 180), spacing: 12)], spacing: 12) {
                        ForEach(shown, id: \.self) { url in
                            VStack(spacing: 4) {
                                if let image = NSImage(contentsOf: url) {
                                    Image(nsImage: image).resizable().scaledToFit().frame(height: 110)
                                }
                                Text(url.deletingPathExtension().lastPathComponent).font(.caption).lineLimit(1)
                                HStack {
                                    Button("Copy") {
                                        if let image = NSImage(contentsOf: url) {
                                            NSPasteboard.general.clearContents()
                                            NSPasteboard.general.writeObjects([image])
                                        }
                                    }
                                    Button("Reveal") { NSWorkspace.shared.activateFileViewerSelecting([url]) }
                                    Button { try? FileManager.default.trashItem(at: url, resultingItemURL: nil); reload() } label: { Image(systemName: "trash") }
                                }
                                .buttonStyle(.borderless).font(.caption)
                            }
                            .padding(8)
                            .background(RoundedRectangle(cornerRadius: 8).fill(.quaternary))
                        }
                    }
                    .padding(12)
                }
            }
        }
        .onAppear(perform: reload)
    }

    private func reload() {
        let urls = (try? FileManager.default.contentsOfDirectory(at: CaptureStore.folder, includingPropertiesForKeys: [.creationDateKey])) ?? []
        files = urls.filter { $0.pathExtension == "png" }.sorted {
            let a = (try? $0.resourceValues(forKeys: [.creationDateKey]).creationDate) ?? .distantPast
            let b = (try? $1.resourceValues(forKeys: [.creationDateKey]).creationDate) ?? .distantPast
            return a > b
        }
    }
}
