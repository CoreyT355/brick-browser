import AppKit

/// Easels/<id>/easel.json plus the images beside it.
enum EaselFiles {
    static func folder(_ id: UUID) -> URL {
        let dir = BrickConfig.supportDirectory.appendingPathComponent("Easels/\(id.uuidString)", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir
    }

    static func load(_ id: UUID) -> EaselDocument {
        let url = folder(id).appendingPathComponent("easel.json")
        guard let data = try? Data(contentsOf: url), let doc = try? JSONDecoder().decode(EaselDocument.self, from: data) else {
            return EaselDocument()
        }
        return doc
    }

    static func save(_ doc: EaselDocument, id: UUID) {
        guard let data = try? JSONEncoder().encode(doc) else { return }
        try? data.write(to: folder(id).appendingPathComponent("easel.json"), options: .atomic)
    }

    /// Writes an image into the easel's folder as <itemID>.png and returns the file name.
    static func writeImage(_ image: NSImage, easel: UUID, itemID: UUID) -> String? {
        guard let tiff = image.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
              let png = rep.representation(using: .png, properties: [:]) else { return nil }
        let name = "\(itemID.uuidString).png"
        do { try png.write(to: folder(easel).appendingPathComponent(name)) } catch { return nil }
        return name
    }

    static func trash(_ id: UUID) {
        let url = BrickConfig.supportDirectory.appendingPathComponent("Easels/\(id.uuidString)", isDirectory: true)
        guard FileManager.default.fileExists(atPath: url.path) else { return }
        try? FileManager.default.trashItem(at: url, resultingItemURL: nil)
    }

    /// Adds an image to an easel that may not be open (the Capture toast's "Add to Easel").
    static func append(_ image: NSImage, to easel: UUID) {
        if let open = EaselView.open[easel]?.value { open.addImage(image, at: nil); return }
        var doc = load(easel)
        let id = UUID()
        guard let file = writeImage(image, easel: easel, itemID: id) else { return }
        let frame = EaselView.defaultImageFrame(for: image, at: CGPoint(x: 60 + 20 * doc.items.count, y: 60 + 20 * doc.items.count))
        var item = EaselItem(kind: .image(file: file), frame: frame, z: 0)
        item.id = id
        item.z = (doc.items.map(\.z).max() ?? -1) + 1
        doc.items.append(item)
        save(doc, id: easel)
    }
}

private final class WeakBox<T: AnyObject> { weak var value: T?; init(_ v: T) { value = v } }

/// The canvas shown in the web card for an easel.
final class EaselView: NSScrollView {
    fileprivate static var open: [UUID: WeakBox<EaselView>] = [:]

    let easelID: UUID
    var onOpenLink: ((URL) -> Void)?
    fileprivate(set) var doc: EaselDocument
    fileprivate var selection: UUID?
    private let canvas = EaselCanvas()
    private var saveTimer: Timer?
    private var dirty = false

    init(easelID: UUID, frame: NSRect) {
        self.easelID = easelID
        doc = EaselFiles.load(easelID)
        super.init(frame: frame)
        autoresizingMask = [.width, .height]
        hasVerticalScroller = true
        hasHorizontalScroller = true
        drawsBackground = true
        backgroundColor = .windowBackgroundColor
        borderType = .noBorder
        canvas.owner = self
        documentView = canvas
        EaselView.open[easelID] = WeakBox(self)
        NotificationCenter.default.addObserver(self, selector: #selector(viewResized), name: NSView.frameDidChangeNotification, object: self)
        postsFrameChangedNotifications = true
        rebuild()
    }

    required init?(coder: NSCoder) { fatalError() }

    @objc private func viewResized() { updateCanvasSize() }

    static func defaultImageFrame(for image: NSImage, at origin: CGPoint) -> CGRect {
        let size = image.size
        let scale = min(1, 360 / max(size.width, 1))
        return CGRect(x: origin.x, y: origin.y, width: max(40, size.width * scale), height: max(40, size.height * scale))
    }

    // MARK: Persistence

    func saveNow() {
        saveTimer?.invalidate()
        saveTimer = nil
        guard dirty else { return }
        EaselFiles.save(doc, id: easelID)
        dirty = false
    }

    func tearDown(save: Bool) {
        if save { saveNow() }
        saveTimer?.invalidate()
        saveTimer = nil
        EaselView.open[easelID] = nil
        removeFromSuperview()
    }

    private func changed() {
        dirty = true
        saveTimer?.invalidate()
        saveTimer = Timer.scheduledTimer(withTimeInterval: 1, repeats: false) { [weak self] _ in self?.saveNow() }
    }

    // MARK: Model changes (all undoable as whole-document snapshots)

    /// Applies `body` to the document, registering an undo that restores the previous snapshot.
    func mutate(_ name: String, _ body: (inout EaselDocument) -> Void) {
        let before = doc
        body(&doc)
        guard doc != before else { return }
        registerUndo(before, name)
        changed()
        rebuild()
    }

    fileprivate func registerUndo(_ snapshot: EaselDocument, _ name: String) {
        guard let um = window?.undoManager else { return }
        let current = doc
        um.registerUndo(withTarget: self) { target in
            target.restore(snapshot, redo: current, name)
        }
        um.setActionName(name)
    }

    private func restore(_ snapshot: EaselDocument, redo: EaselDocument, _ name: String) {
        let current = doc
        doc = snapshot
        if let selected = selection, !doc.items.contains(where: { $0.id == selected }) { selection = nil }
        window?.undoManager?.registerUndo(withTarget: self) { target in target.restore(redo, redo: current, name) }
        window?.undoManager?.setActionName(name)
        changed()
        rebuild()
    }

    // MARK: Views

    func rebuild() {
        let wanted = doc.ordered
        var existing = Dictionary(uniqueKeysWithValues: canvas.itemViews.map { ($0.item.id, $0) })
        var views: [EaselItemView] = []
        for item in wanted {
            if let view = existing.removeValue(forKey: item.id) {
                view.update(item)
                views.append(view)
            } else {
                views.append(EaselItemView(item: item, easelID: easelID, owner: self))
            }
        }
        for stale in existing.values { stale.removeFromSuperview() }
        canvas.itemViews = views
        for view in views { canvas.addSubview(view, positioned: .above, relativeTo: nil) }
        for view in views { view.isSelectedItem = view.item.id == selection }
        updateCanvasSize()
    }

    func updateCanvasSize() {
        let bounds = doc.contentBounds(margin: 400)
        let size = NSSize(width: max(bounds.maxX, contentSize.width), height: max(bounds.maxY, contentSize.height))
        if canvas.frame.size != size { canvas.setFrameSize(size) }
        canvas.needsDisplay = true
    }

    func select(_ id: UUID?) {
        selection = id
        for view in canvas.itemViews { view.isSelectedItem = view.item.id == id }
    }

    /// Updates one item's frame without registering undo (a drag in progress).
    fileprivate func setFrame(_ frame: CGRect, for id: UUID) {
        guard let i = doc.items.firstIndex(where: { $0.id == id }) else { return }
        doc.items[i].frame = frame
        canvas.itemViews.first { $0.item.id == id }?.update(doc.items[i])
        updateCanvasSize()
    }

    /// Ends a drag: registers one undo for the whole gesture.
    fileprivate func commitGesture(from before: EaselDocument, _ name: String) {
        guard doc != before else { return }
        registerUndo(before, name)
        changed()
    }

    var visibleCenter: CGPoint {
        let v = contentView.documentVisibleRect
        return CGPoint(x: v.midX, y: v.midY)
    }

    // MARK: Adding content

    @discardableResult
    func addText(at point: CGPoint) -> UUID {
        let rtf = Self.rtf(for: NSAttributedString(string: "", attributes: Self.textAttributes))
        var id = UUID()
        mutate("Add Text") { id = $0.add(.text(rtf: rtf), frame: CGRect(x: max(0, point.x), y: max(0, point.y), width: 220, height: 80)) }
        select(id)
        return id
    }

    func addImage(_ image: NSImage, at point: CGPoint?) {
        let itemID = UUID()
        guard let file = EaselFiles.writeImage(image, easel: easelID, itemID: itemID) else { return }
        let base = Self.defaultImageFrame(for: image, at: .zero)
        let center = point ?? visibleCenter
        let frame = CGRect(x: max(0, center.x - (point == nil ? base.width / 2 : 0)),
                           y: max(0, center.y - (point == nil ? base.height / 2 : 0)), width: base.width, height: base.height)
        mutate("Add Image") {
            var item = EaselItem(kind: .image(file: file), frame: frame, z: ($0.items.map(\.z).max() ?? -1) + 1)
            item.id = itemID
            $0.items.append(item)
        }
        select(itemID)
    }

    func addLink(_ url: URL, at point: CGPoint?) {
        let center = point ?? visibleCenter
        let title = url.host ?? url.absoluteString
        var id = UUID()
        mutate("Add Link") {
            id = $0.add(.link(url: url.absoluteString, title: title),
                        frame: CGRect(x: max(0, center.x - (point == nil ? 120 : 0)), y: max(0, center.y - (point == nil ? 30 : 0)), width: 240, height: 60))
        }
        select(id)
    }

    /// Adds whatever the pasteboard holds: an image, a URL, or text.
    @discardableResult
    func addFromPasteboard(_ pb: NSPasteboard, at point: CGPoint?) -> Bool {
        if let image = (pb.readObjects(forClasses: [NSImage.self]) as? [NSImage])?.first {
            addImage(image, at: point)
            return true
        }
        if let url = (pb.readObjects(forClasses: [NSURL.self], options: nil) as? [URL])?.first {
            if url.isFileURL, let image = NSImage(contentsOf: url) { addImage(image, at: point) }
            else if !url.isFileURL { addLink(url, at: point) }
            else { return false }
            return true
        }
        if let text = pb.string(forType: .string)?.trimmingCharacters(in: .whitespacesAndNewlines), !text.isEmpty {
            if let url = URL(string: text), let scheme = url.scheme, scheme == "http" || scheme == "https" {
                addLink(url, at: point)
            } else {
                let center = point ?? visibleCenter
                let rtf = Self.rtf(for: NSAttributedString(string: text, attributes: Self.textAttributes))
                var id = UUID()
                mutate("Add Text") { id = $0.add(.text(rtf: rtf), frame: CGRect(x: max(0, center.x), y: max(0, center.y), width: 260, height: 100)) }
                select(id)
            }
            return true
        }
        return false
    }

    static let textAttributes: [NSAttributedString.Key: Any] = [.font: NSFont.systemFont(ofSize: 15), .foregroundColor: NSColor.textColor]

    static func rtf(for string: NSAttributedString) -> Data {
        (try? string.data(from: NSRange(location: 0, length: string.length), documentAttributes: [.documentType: NSAttributedString.DocumentType.rtf])) ?? Data()
    }

    // MARK: Commands on the selection

    func deleteSelection() {
        guard let id = selection else { return }
        selection = nil
        mutate("Delete") { $0.items.removeAll { $0.id == id } }
    }

    func duplicateSelection() {
        guard let id = selection else { return }
        var copy: UUID?
        mutate("Duplicate") { copy = $0.duplicate(id) }
        // A duplicated image shares its file; give it its own so deleting one never breaks the other.
        if let copy, let item = doc.items.first(where: { $0.id == copy }), case .image(let file) = item.kind {
            let source = EaselFiles.folder(easelID).appendingPathComponent(file)
            let name = "\(copy.uuidString).png"
            try? FileManager.default.copyItem(at: source, to: EaselFiles.folder(easelID).appendingPathComponent(name))
            if let i = doc.items.firstIndex(where: { $0.id == copy }) { doc.items[i].kind = .image(file: name) }
            rebuild()
        }
        select(copy)
    }

    func bringForward() { guard let id = selection else { return }; mutate("Bring Forward") { $0.bringForward(id) } }
    func sendBackward() { guard let id = selection else { return }; mutate("Send Backward") { $0.sendBackward(id) } }

    func openLink(_ urlString: String) {
        if let url = URL(string: urlString) { onOpenLink?(url) }
    }

    /// Text edits write straight into the document (the text view keeps its own undo).
    fileprivate func updateText(_ id: UUID, rtf: Data) {
        guard let i = doc.items.firstIndex(where: { $0.id == id }) else { return }
        doc.items[i].kind = .text(rtf: rtf)
        changed()
    }

    @objc func paste(_ sender: Any?) { addFromPasteboard(.general, at: nil) }
}

/// The scrolling document view: dot grid, empty-space clicks, key commands, drops.
final class EaselCanvas: NSView {
    weak var owner: EaselView?
    var itemViews: [EaselItemView] = []

    override var isFlipped: Bool { true }
    override var acceptsFirstResponder: Bool { true }

    override init(frame: NSRect) {
        super.init(frame: frame)
        registerForDraggedTypes([.fileURL, .URL, .tiff, .png, .string])
    }
    required init?(coder: NSCoder) { fatalError() }

    override func draw(_ dirtyRect: NSRect) {
        NSColor.secondaryLabelColor.withAlphaComponent(0.25).setFill()
        let step: CGFloat = 24
        var y = (dirtyRect.minY / step).rounded(.down) * step
        while y < dirtyRect.maxY {
            var x = (dirtyRect.minX / step).rounded(.down) * step
            while x < dirtyRect.maxX {
                NSRect(x: x, y: y, width: 1.5, height: 1.5).fill()
                x += step
            }
            y += step
        }
    }

    override func mouseDown(with event: NSEvent) {
        window?.makeFirstResponder(self)
        owner?.select(nil)
        if event.clickCount == 2 {
            let point = convert(event.locationInWindow, from: nil)
            if let id = owner?.addText(at: point) {
                DispatchQueue.main.async { [weak self] in self?.itemViews.first { $0.item.id == id }?.beginEditing() }
            }
        }
    }

    override func keyDown(with event: NSEvent) {
        switch event.keyCode {
        case 51, 117: owner?.deleteSelection()
        default: super.keyDown(with: event)
        }
    }

    override func performKeyEquivalent(with event: NSEvent) -> Bool {
        guard window?.firstResponder === self || window?.firstResponder is EaselItemView,
              event.modifierFlags.intersection([.command, .shift, .option, .control]) == .command,
              let key = event.charactersIgnoringModifiers else { return super.performKeyEquivalent(with: event) }
        switch key {
        case "d": owner?.duplicateSelection(); return true
        case "]": owner?.bringForward(); return true
        case "[": owner?.sendBackward(); return true
        default: return super.performKeyEquivalent(with: event)
        }
    }

    @objc func paste(_ sender: Any?) { owner?.paste(sender) }

    override func draggingEntered(_ sender: NSDraggingInfo) -> NSDragOperation { .copy }

    override func performDragOperation(_ sender: NSDraggingInfo) -> Bool {
        let point = convert(sender.draggingLocation, from: nil)
        return owner?.addFromPasteboard(sender.draggingPasteboard, at: point) ?? false
    }
}

/// One item on the canvas: moves by dragging, resizes by its corner handle.
final class EaselItemView: NSView, NSTextViewDelegate {
    private(set) var item: EaselItem
    private let easelID: UUID
    private unowned let owner: EaselView
    private var content: NSView?
    private var textView: NSTextView?
    private let handle = NSView()
    private var dragStart: NSPoint?
    private var frameAtStart: CGRect = .zero
    private var docAtStart: EaselDocument?
    private var moved = false
    private var resizing = false

    var isSelectedItem = false {
        didSet {
            handle.isHidden = !isSelectedItem
            layer?.borderColor = NSColor.controlAccentColor.cgColor
            layer?.borderWidth = isSelectedItem ? 1.5 : 0
        }
    }

    override var isFlipped: Bool { true }
    override var acceptsFirstResponder: Bool { true }

    init(item: EaselItem, easelID: UUID, owner: EaselView) {
        self.item = item
        self.easelID = easelID
        self.owner = owner
        super.init(frame: item.frame)
        wantsLayer = true
        layer?.cornerRadius = 6
        layer?.masksToBounds = false
        handle.wantsLayer = true
        handle.layer?.backgroundColor = NSColor.controlAccentColor.cgColor
        handle.layer?.cornerRadius = 4
        handle.isHidden = true
        addSubview(handle)
        buildContent()
        update(item)
    }

    required init?(coder: NSCoder) { fatalError() }

    private func buildContent() {
        content?.removeFromSuperview()
        textView = nil
        switch item.kind {
        case .text(let rtf):
            let tv = NSTextView()
            tv.isRichText = true
            tv.drawsBackground = true
            tv.backgroundColor = NSColor.textBackgroundColor
            tv.isEditable = false
            tv.isSelectable = false
            tv.textContainerInset = NSSize(width: 8, height: 6)
            tv.delegate = self
            if let text = try? NSAttributedString(data: rtf, options: [.documentType: NSAttributedString.DocumentType.rtf], documentAttributes: nil) {
                tv.textStorage?.setAttributedString(text)
            }
            tv.typingAttributes = EaselView.textAttributes
            textView = tv
            content = tv
        case .image(let file):
            let view = NSImageView(image: NSImage(contentsOf: EaselFiles.folder(easelID).appendingPathComponent(file)) ?? NSImage())
            view.imageScaling = .scaleAxesIndependently
            content = view
        case .link(let url, let title):
            let card = LinkCardView(title: title, url: url)
            content = card
        }
        if let content { addSubview(content, positioned: .below, relativeTo: handle) }
        needsLayout = true
    }

    func update(_ new: EaselItem) {
        item = new
        if frame != new.frame { frame = new.frame }
        needsLayout = true
    }

    override func layout() {
        super.layout()
        content?.frame = bounds
        handle.frame = NSRect(x: bounds.width - 12, y: bounds.height - 12, width: 12, height: 12)
    }

    func beginEditing() {
        guard let tv = textView else { return }
        owner.select(item.id)
        tv.isEditable = true
        tv.isSelectable = true
        window?.makeFirstResponder(tv)
    }

    func textDidChange(_ notification: Notification) {
        guard let tv = textView, let storage = tv.textStorage else { return }
        owner.updateText(item.id, rtf: EaselView.rtf(for: storage))
    }

    func textDidEndEditing(_ notification: Notification) {
        textView?.isEditable = false
        textView?.isSelectable = false
    }

    override func hitTest(_ point: NSPoint) -> NSView? {
        let local = convert(point, from: superview)
        guard bounds.contains(local) else { return nil }
        if let tv = textView, tv.isEditable { return handle.frame.contains(local) ? self : tv }
        return self
    }

    // MARK: Mouse

    override func mouseDown(with event: NSEvent) {
        window?.makeFirstResponder(superview)  // the canvas: ends text editing, receives keys
        owner.select(item.id)
        let local = convert(event.locationInWindow, from: nil)
        if event.clickCount == 2, textView != nil { beginEditing(); return }
        dragStart = superview?.convert(event.locationInWindow, from: nil)
        frameAtStart = item.frame
        docAtStart = owner.doc
        moved = false
        resizing = !handle.isHidden && handle.frame.insetBy(dx: -4, dy: -4).contains(local)
    }

    override func mouseDragged(with event: NSEvent) {
        guard let start = dragStart, let point = superview?.convert(event.locationInWindow, from: nil) else { return }
        let dx = point.x - start.x, dy = point.y - start.y
        if abs(dx) + abs(dy) > 2 { moved = true }
        guard moved else { return }
        if resizing {
            let size = CGSize(width: frameAtStart.width + dx, height: frameAtStart.height + dy)
            let keep = event.modifierFlags.contains(.shift)
            owner.setFrame(resized(frameAtStart, to: size, keepAspect: keep), for: item.id)
        } else {
            owner.setFrame(frameAtStart.offsetBy(dx: max(-frameAtStart.minX, dx), dy: max(-frameAtStart.minY, dy)), for: item.id)
        }
    }

    override func mouseUp(with event: NSEvent) {
        defer { dragStart = nil; docAtStart = nil }
        if moved, let before = docAtStart {
            owner.commitGesture(from: before, resizing ? "Resize" : "Move")
        } else if !moved, case .link(let url, _) = item.kind, event.clickCount == 1 {
            owner.openLink(url)
        }
    }

    override func keyDown(with event: NSEvent) {
        if event.keyCode == 51 || event.keyCode == 117 { owner.deleteSelection() } else { super.keyDown(with: event) }
    }
}

/// A link card: title over host.
private final class LinkCardView: NSView {
    init(title: String, url: String) {
        super.init(frame: .zero)
        wantsLayer = true
        layer?.backgroundColor = NSColor.controlBackgroundColor.cgColor
        layer?.cornerRadius = 8
        layer?.borderWidth = 1
        layer?.borderColor = NSColor.separatorColor.cgColor
        let titleField = NSTextField(labelWithString: title)
        titleField.font = .systemFont(ofSize: 14, weight: .semibold)
        titleField.lineBreakMode = .byTruncatingTail
        let hostField = NSTextField(labelWithString: url)
        hostField.font = .systemFont(ofSize: 11)
        hostField.textColor = .secondaryLabelColor
        hostField.lineBreakMode = .byTruncatingMiddle
        let stack = NSStackView(views: [titleField, hostField])
        stack.orientation = .vertical
        stack.alignment = .leading
        stack.spacing = 2
        stack.translatesAutoresizingMaskIntoConstraints = false
        addSubview(stack)
        NSLayoutConstraint.activate([
            stack.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 12),
            stack.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -12),
            stack.centerYAnchor.constraint(equalTo: centerYAnchor),
        ])
    }
    required init?(coder: NSCoder) { fatalError() }
}
