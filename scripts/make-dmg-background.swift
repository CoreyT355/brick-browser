// Draws the background of Brick.dmg's window: a soft gradient, an arrow from the app icon to the Applications
// shortcut and "Drag Brick to Applications". Writes 1x and 2x PNGs; dmgbuild combines them into one HiDPI background.
// Usage: swift scripts/make-dmg-background.swift <output-dir>
// The layout must match scripts/dmg-settings.py: a 640×400 window, icons centered at (170, 190) and (470, 190).
import AppKit

let width: CGFloat = 640, height: CGFloat = 400
let appCenter = CGPoint(x: 170, y: 190), appsCenter = CGPoint(x: 470, y: 190)  // top-left origin, like Finder

func render(scale: CGFloat) -> Data {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(width * scale), pixelsHigh: Int(height * scale),
                               bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
                               colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    rep.size = NSSize(width: width, height: height)
    NSGraphicsContext.saveGraphicsState()
    let ctx = NSGraphicsContext(bitmapImageRep: rep)!
    NSGraphicsContext.current = ctx
    // Flip so y grows downward, as in Finder's icon positions.
    let flip = NSAffineTransform()
    flip.translateX(by: 0, yBy: height)
    flip.scaleX(by: 1, yBy: -1)
    flip.concat()

    NSGradient(starting: NSColor(calibratedRed: 0.97, green: 0.96, blue: 0.99, alpha: 1),
               ending: NSColor(calibratedRed: 0.90, green: 0.89, blue: 0.95, alpha: 1))!
        .draw(in: NSRect(x: 0, y: 0, width: width, height: height), angle: 90)

    // Arrow between the icons (icons are 128 pt; leave room around them).
    let ink = NSColor(calibratedRed: 0.42, green: 0.38, blue: 0.55, alpha: 0.85)
    ink.setStroke()
    ink.setFill()
    let startX = appCenter.x + 82, endX = appsCenter.x - 82, y = appCenter.y
    let shaft = NSBezierPath()
    shaft.lineWidth = 5
    shaft.lineCapStyle = .round
    let dash: [CGFloat] = [1, 12]
    shaft.setLineDash(dash, count: 2, phase: 0)
    shaft.move(to: CGPoint(x: startX, y: y))
    shaft.line(to: CGPoint(x: endX - 18, y: y))
    shaft.stroke()
    let head = NSBezierPath()
    head.move(to: CGPoint(x: endX, y: y))
    head.line(to: CGPoint(x: endX - 22, y: y - 13))
    head.line(to: CGPoint(x: endX - 22, y: y + 13))
    head.close()
    head.fill()

    // Caption, drawn unflipped so the text isn't upside down.
    NSGraphicsContext.saveGraphicsState()
    let unflip = NSAffineTransform()
    unflip.translateX(by: 0, yBy: height)
    unflip.scaleX(by: 1, yBy: -1)
    unflip.concat()
    let style = NSMutableParagraphStyle()
    style.alignment = .center
    let caption = NSAttributedString(string: "Drag Brick to Applications to install", attributes: [
        .font: NSFont.systemFont(ofSize: 17, weight: .medium),
        .foregroundColor: NSColor(calibratedRed: 0.30, green: 0.27, blue: 0.40, alpha: 1),
        .paragraphStyle: style,
    ])
    caption.draw(in: NSRect(x: 0, y: 58, width: width, height: 26))  // bottom-left origin: 58 pt above the bottom
    NSGraphicsContext.restoreGraphicsState()

    NSGraphicsContext.restoreGraphicsState()
    return rep.representation(using: .png, properties: [:])!
}

let out = CommandLine.arguments.dropFirst().first ?? "."
try FileManager.default.createDirectory(atPath: out, withIntermediateDirectories: true)
try render(scale: 1).write(to: URL(fileURLWithPath: out + "/background.png"))
try render(scale: 2).write(to: URL(fileURLWithPath: out + "/background@2x.png"))
print("wrote \(out)/background.png and background@2x.png")
