import AppKit

/// Notes/<id>.rtfd on disk.
enum NoteFiles {
    static var folder: URL {
        let dir = BrickConfig.supportDirectory.appendingPathComponent("Notes", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir
    }

    static func url(for id: UUID) -> URL { folder.appendingPathComponent("\(id.uuidString).rtfd") }

    /// Moves a note's file to the Trash (a missing file is fine).
    static func trash(_ id: UUID) {
        let url = url(for: id)
        guard FileManager.default.fileExists(atPath: url.path) else { return }
        try? FileManager.default.trashItem(at: url, resultingItemURL: nil)
    }
}

/// The rich-text editor shown in the web card for a note. Saves 1 s after the last edit, and on teardown.
final class NoteEditorView: NSScrollView, NSTextViewDelegate {
    let noteID: UUID
    let textView = NSTextView()
    var onTextChange: ((String) -> Void)?
    var onOpenLink: ((URL) -> Void)?
    private var saveTimer: Timer?
    private var dirty = false

    init(noteID: UUID, frame: NSRect) {
        self.noteID = noteID
        super.init(frame: frame)
        autoresizingMask = [.width, .height]
        hasVerticalScroller = true
        drawsBackground = true
        backgroundColor = .windowBackgroundColor
        borderType = .noBorder

        textView.minSize = NSSize(width: 0, height: 0)
        textView.maxSize = NSSize(width: CGFloat.greatestFiniteMagnitude, height: CGFloat.greatestFiniteMagnitude)
        textView.isVerticallyResizable = true
        textView.isHorizontallyResizable = false
        textView.autoresizingMask = [.width]
        textView.textContainer?.widthTracksTextView = true
        textView.textContainerInset = NSSize(width: 44, height: 36)
        textView.isRichText = true
        textView.importsGraphics = true
        textView.allowsUndo = true
        textView.usesFindBar = true
        textView.isIncrementalSearchingEnabled = true
        textView.isAutomaticLinkDetectionEnabled = true
        textView.isAutomaticQuoteSubstitutionEnabled = false
        textView.isAutomaticDashSubstitutionEnabled = false
        textView.drawsBackground = false
        textView.font = .systemFont(ofSize: 15)
        textView.typingAttributes = [.font: NSFont.systemFont(ofSize: 15), .foregroundColor: NSColor.textColor]
        textView.delegate = self
        documentView = textView
        load()
    }

    required init?(coder: NSCoder) { fatalError() }

    private func load() {
        let url = NoteFiles.url(for: noteID)
        guard FileManager.default.fileExists(atPath: url.path),
              let text = try? NSAttributedString(url: url, options: [.documentType: NSAttributedString.DocumentType.rtfd],
                                                 documentAttributes: nil) else { return }
        textView.textStorage?.setAttributedString(text)
    }

    /// Writes the note now if it changed.
    func saveNow() {
        saveTimer?.invalidate()
        saveTimer = nil
        guard dirty, let storage = textView.textStorage else { return }
        let range = NSRange(location: 0, length: storage.length)
        do {
            let wrapper = try storage.fileWrapper(from: range, documentAttributes: [.documentType: NSAttributedString.DocumentType.rtfd])
            try wrapper.write(to: NoteFiles.url(for: noteID), options: .atomic, originalContentsURL: nil)
            dirty = false
        } catch {
            NSLog("Brick: could not save note \(noteID): \(error)")
        }
    }

    /// Stops timers; saves first unless the note was deleted.
    func tearDown(save: Bool) {
        if save { saveNow() }
        saveTimer?.invalidate()
        saveTimer = nil
        removeFromSuperview()
    }

    func focus() { window?.makeFirstResponder(textView) }

    func textDidChange(_ notification: Notification) {
        dirty = true
        onTextChange?(textView.string)
        saveTimer?.invalidate()
        saveTimer = Timer.scheduledTimer(withTimeInterval: 1, repeats: false) { [weak self] _ in self?.saveNow() }
    }

    func textView(_ textView: NSTextView, clickedOnLink link: Any, at charIndex: Int) -> Bool {
        let url = (link as? URL) ?? (link as? String).flatMap(URL.init(string:))
        guard let url else { return false }
        onOpenLink?(url)
        return true
    }

    /// Find bar actions: show / next / previous.
    func find(_ action: NSTextFinder.Action) {
        let item = NSMenuItem()
        item.tag = action.rawValue
        textView.performTextFinderAction(item)
    }
}
