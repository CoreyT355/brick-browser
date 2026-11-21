import AppKit
import BrickEngine

/// Where captures are written and how they are saved.
enum CaptureStore {
    static var folder: URL {
        let dir = BrickConfig.supportDirectory.appendingPathComponent("Captures", isDirectory: true)
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir
    }

    /// Writes the PNG and puts the image on the general pasteboard. Returns the file, or nil if encoding failed.
    @discardableResult
    static func save(_ image: NSImage) -> URL? {
        guard let tiff = image.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
              let png = rep.representation(using: .png, properties: [:]) else { return nil }
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM-dd 'at' HH.mm.ss"
        var url = folder.appendingPathComponent("Capture \(formatter.string(from: Date())).png")
        var n = 2
        while FileManager.default.fileExists(atPath: url.path) {
            url = folder.appendingPathComponent("Capture \(formatter.string(from: Date())) \(n).png")
            n += 1
        }
        do { try png.write(to: url) } catch { return nil }
        NSPasteboard.general.clearContents()
        NSPasteboard.general.writeObjects([image])
        return url
    }
}

/// Dimmed layer over one pane: drag a rectangle to capture it, click for the viewport, or use the buttons.
final class CaptureOverlayView: NSView {
    /// Called with the selection in this view's coordinates (zero-size for a click), or full page.
    var onFinish: ((CGRect?, Bool) -> Void)?   // (rect, fullPage); rect nil = cancelled
    private var start: NSPoint?
    private var selection: CGRect = .zero
    private let fullPageButton = NSButton(title: "Full Page", target: nil, action: nil)
    private let cancelButton = NSButton(title: "Cancel", target: nil, action: nil)

    override init(frame: NSRect) {
        super.init(frame: frame)
        autoresizingMask = [.width, .height]
        for (button, action) in [(fullPageButton, #selector(fullPage)), (cancelButton, #selector(cancel))] {
            button.target = self
            button.action = action
            button.bezelStyle = .rounded
            button.controlSize = .large
            addSubview(button)
        }
        cancelButton.keyEquivalent = "\u{1b}"
    }
    required init?(coder: NSCoder) { fatalError() }

    override var acceptsFirstResponder: Bool { true }
    override func resetCursorRects() { addCursorRect(bounds, cursor: .crosshair) }

    override func layout() {
        super.layout()
        let gap: CGFloat = 8
        let total = fullPageButton.fittingSize.width + cancelButton.fittingSize.width + gap
        var x = (bounds.width - total) / 2
        let y = isFlipped ? 12 : bounds.height - fullPageButton.fittingSize.height - 12
        for b in [fullPageButton, cancelButton] {
            b.frame = NSRect(origin: NSPoint(x: x, y: y), size: b.fittingSize)
            x += b.frame.width + gap
        }
    }

    @objc private func fullPage() { onFinish?(nil, true) }
    @objc private func cancel() { onFinish?(nil, false) }

    override func keyDown(with event: NSEvent) {
        if event.keyCode == 53 { cancel() } else { super.keyDown(with: event) }
    }

    override func mouseDown(with event: NSEvent) {
        start = convert(event.locationInWindow, from: nil)
        selection = .zero
        needsDisplay = true
    }

    override func mouseDragged(with event: NSEvent) {
        guard let start else { return }
        let p = convert(event.locationInWindow, from: nil)
        selection = CGRect(x: start.x, y: start.y, width: p.x - start.x, height: p.y - start.y).standardized.intersection(bounds)
        needsDisplay = true
    }

    override func mouseUp(with event: NSEvent) {
        guard start != nil else { return }
        start = nil
        // Under 4 pt counts as a click: capture the visible viewport.
        let rect = selection.width < 4 || selection.height < 4 ? CGRect.zero : selection
        onFinish?(rect, false)
    }

    override func draw(_ dirtyRect: NSRect) {
        let dim = NSBezierPath(rect: bounds)
        if !selection.isEmpty { dim.append(NSBezierPath(rect: selection)); dim.windingRule = .evenOdd }
        NSColor.black.withAlphaComponent(0.35).setFill()
        dim.fill()
        guard !selection.isEmpty else { return }
        NSColor.white.setStroke()
        let border = NSBezierPath(rect: selection)
        border.lineWidth = 1
        border.stroke()
        let label = "\(Int(selection.width)) × \(Int(selection.height))" as NSString
        let attrs: [NSAttributedString.Key: Any] = [.font: NSFont.monospacedDigitSystemFont(ofSize: 11, weight: .medium),
                                                    .foregroundColor: NSColor.white]
        let size = label.size(withAttributes: attrs)
        let tag = NSRect(x: selection.minX, y: selection.maxY + 4, width: size.width + 10, height: size.height + 4)
        NSColor.black.withAlphaComponent(0.7).setFill()
        NSBezierPath(roundedRect: tag, xRadius: 4, yRadius: 4).fill()
        label.draw(at: NSPoint(x: tag.minX + 5, y: tag.minY + 2), withAttributes: attrs)
    }
}

/// A small "Copied capture" bar with a Show in Library button; removes itself after 3 seconds.
final class CaptureToast: NSVisualEffectView {
    static func show(in host: NSView, easels: [(title: String, id: UUID)] = [], addToEasel: ((UUID) -> Void)? = nil,
                     showLibrary: @escaping () -> Void) {
        let toast = CaptureToast()
        toast.material = .hudWindow
        toast.state = .active
        toast.wantsLayer = true
        toast.layer?.cornerRadius = 10
        let label = NSTextField(labelWithString: "Copied capture")
        let button = NSButton(title: "Show in Library", target: nil, action: nil)
        button.bezelStyle = .inline
        let action = ToastAction(showLibrary) { [weak toast] in toast?.removeFromSuperview() }
        button.target = action
        button.action = #selector(ToastAction.fire)
        objc_setAssociatedObject(toast, "action", action, .OBJC_ASSOCIATION_RETAIN)
        label.frame.origin = NSPoint(x: 14, y: 10)
        button.sizeToFit()
        button.frame.origin = NSPoint(x: label.frame.maxX + 12, y: 8)
        var right = button.frame.maxX
        toast.addSubview(label)
        toast.addSubview(button)
        if let addToEasel, !easels.isEmpty {
            let easelButton = NSButton(title: "Add to Easel…", target: nil, action: nil)
            easelButton.bezelStyle = .inline
            let menuAction = EaselMenuAction(easels: easels, add: addToEasel)
            easelButton.target = menuAction
            easelButton.action = #selector(EaselMenuAction.show(_:))
            objc_setAssociatedObject(toast, "easelAction", menuAction, .OBJC_ASSOCIATION_RETAIN)
            easelButton.sizeToFit()
            easelButton.frame.origin = NSPoint(x: right + 8, y: 8)
            toast.addSubview(easelButton)
            right = easelButton.frame.maxX
        }
        toast.frame = NSRect(x: 0, y: 0, width: right + 12, height: 36)
        toast.frame.origin = NSPoint(x: (host.bounds.width - toast.frame.width) / 2, y: 16)
        toast.autoresizingMask = [.minXMargin, .maxXMargin]
        host.addSubview(toast, positioned: .above, relativeTo: nil)
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak toast] in toast?.removeFromSuperview() }
    }

    private final class EaselMenuAction: NSObject {
        let easels: [(title: String, id: UUID)]
        let add: (UUID) -> Void
        init(easels: [(title: String, id: UUID)], add: @escaping (UUID) -> Void) { self.easels = easels; self.add = add }
        @objc func show(_ sender: NSButton) {
            let menu = NSMenu()
            for easel in easels {
                let item = NSMenuItem(title: easel.title, action: #selector(pick(_:)), keyEquivalent: "")
                item.target = self
                item.representedObject = easel.id
                menu.addItem(item)
            }
            menu.popUp(positioning: nil, at: NSPoint(x: 0, y: sender.bounds.height), in: sender)
        }
        @objc func pick(_ item: NSMenuItem) { if let id = item.representedObject as? UUID { add(id) } }
    }

    private final class ToastAction: NSObject {
        let open: () -> Void, dismiss: () -> Void
        init(_ open: @escaping () -> Void, _ dismiss: @escaping () -> Void) { self.open = open; self.dismiss = dismiss }
        @objc func fire() { open(); dismiss() }
    }
}
