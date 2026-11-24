// Draws the background of Brick.dmg's window in the app icon's colors: a violet gradient with a faint brick wall, a frosted-glass card under each icon, an arrow from the app icon to the Applications
// shortcut and "Drag Brick to Applications". Writes 1x and 2x PNGs; dmgbuild combines them into one HiDPI background.
// Usage: swift scripts/make-dmg-background.swift <output-dir>
// The layout must match scripts/dmg-settings.py: a 640×400 window, icons centered at (170, 166) and (470, 166).
import AppKit

let width: CGFloat = 640, height: CGFloat = 400
// The cards (184 pt, from 84 pt above the icon center) and the caption (26 pt, 26 pt below the cards) form one
// 236 pt block, centered vertically: it starts 82 pt from the top, so the icons are centered at y = 166.
let appCenter = CGPoint(x: 170, y: 166), appsCenter = CGPoint(x: 470, y: 166)  // top-left origin, like Finder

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

    // Brand: the app icon's violet gradient (#8A6CFF → #5B43E6 → #2E2290), kept mid-violet where Finder draws the
    // icon labels so they read in both appearances (black in Light Mode, white in Dark Mode).
    func rgb(_ hex: UInt32, _ alpha: CGFloat = 1) -> NSColor {
        NSColor(srgbRed: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255,
                blue: CGFloat(hex & 0xFF) / 255, alpha: alpha)
    }
    let bounds = NSRect(x: 0, y: 0, width: width, height: height)
    NSGradient(colors: [rgb(0x9C82FF), rgb(0x7A5FF5), rgb(0x5B43E6), rgb(0x3F2FB8)],
               atLocations: [0, 0.4, 0.75, 1], colorSpace: .sRGB)!
        .draw(in: bounds, angle: -32)  // top-left light to bottom-right deep, as in the icon (flipped context)
    // Faint brick-wall texture, as on the icon.
    rgb(0xFFFFFF, 0.07).setStroke()
    let course: CGFloat = 44, brick: CGFloat = 110
    var row = 0
    var y: CGFloat = 22
    while y < height {
        let line = NSBezierPath()
        line.lineWidth = 2
        line.move(to: CGPoint(x: 0, y: y)); line.line(to: CGPoint(x: width, y: y))
        line.stroke()
        var x: CGFloat = row % 2 == 0 ? 40 : 95
        while x < width {
            let joint = NSBezierPath()
            joint.lineWidth = 2
            joint.move(to: CGPoint(x: x, y: y)); joint.line(to: CGPoint(x: x, y: min(y + course, height)))
            joint.stroke()
            x += brick
        }
        y += course; row += 1
    }

    // A frosted-glass card under each icon and its label, so the violet app icon doesn't sink into the background.
    for center in [appCenter, appsCenter] {
        let card = NSBezierPath(roundedRect: NSRect(x: center.x - 92, y: center.y - 84, width: 184, height: 184),
                                xRadius: 36, yRadius: 36)
        NSGraphicsContext.saveGraphicsState()
        let lift = NSShadow()
        lift.shadowColor = rgb(0x140C4A, 0.30)
        lift.shadowBlurRadius = 24
        lift.shadowOffset = NSSize(width: 0, height: -8)
        lift.set()
        rgb(0xFFFFFF, 0.14).setFill()
        card.fill()
        NSGraphicsContext.restoreGraphicsState()
        NSGradient(starting: rgb(0xFFFFFF, 0.22), ending: rgb(0xFFFFFF, 0.04))!.draw(in: card, angle: 90)  // lighter at the top
        rgb(0xFFFFFF, 0.45).setStroke()
        card.lineWidth = 1.5
        card.stroke()
    }

    // Arrow between the icons (icons are 128 pt; leave room around them), in the brick's orange.
    let startX = appCenter.x + 82, endX = appsCenter.x - 82, arrowY = appCenter.y
    NSGraphicsContext.saveGraphicsState()
    let shadow = NSShadow()
    shadow.shadowColor = rgb(0x140C4A, 0.35)
    shadow.shadowBlurRadius = 6
    shadow.shadowOffset = NSSize(width: 0, height: -2)
    shadow.set()
    let ink = rgb(0xF7865F)
    ink.setStroke()
    ink.setFill()
    let shaft = NSBezierPath()
    shaft.lineWidth = 6
    shaft.lineCapStyle = .round
    let dash: [CGFloat] = [1, 13]
    shaft.setLineDash(dash, count: 2, phase: 0)
    shaft.move(to: CGPoint(x: startX, y: arrowY))
    shaft.line(to: CGPoint(x: endX - 20, y: arrowY))
    shaft.stroke()
    let head = NSBezierPath()
    head.lineJoinStyle = .round
    head.lineWidth = 4
    head.move(to: CGPoint(x: endX, y: arrowY))
    head.line(to: CGPoint(x: endX - 24, y: arrowY - 15))
    head.line(to: CGPoint(x: endX - 24, y: arrowY + 15))
    head.close()
    head.fill()
    head.stroke()
    NSGraphicsContext.restoreGraphicsState()

    // Caption, drawn unflipped so the text isn't upside down.
    NSGraphicsContext.saveGraphicsState()
    let unflip = NSAffineTransform()
    unflip.translateX(by: 0, yBy: height)
    unflip.scaleX(by: 1, yBy: -1)
    unflip.concat()
    let style = NSMutableParagraphStyle()
    style.alignment = .center
    let captionShadow = NSShadow()
    captionShadow.shadowColor = NSColor(srgbRed: 0.08, green: 0.05, blue: 0.29, alpha: 0.45)
    captionShadow.shadowBlurRadius = 4
    captionShadow.shadowOffset = NSSize(width: 0, height: -1)
    let caption = NSAttributedString(string: "Drag Brick to Applications to install", attributes: [
        .font: NSFont.systemFont(ofSize: 17, weight: .semibold),
        .foregroundColor: NSColor.white,
        .shadow: captionShadow,
        .paragraphStyle: style,
    ])
    // 26 pt below the cards, in bottom-left coordinates: the cards end at appCenter.y + 100.
    caption.draw(in: NSRect(x: 0, y: height - (appCenter.y + 100 + 26 + 26), width: width, height: 26))
    NSGraphicsContext.restoreGraphicsState()

    NSGraphicsContext.restoreGraphicsState()
    return rep.representation(using: .png, properties: [:])!
}

let out = CommandLine.arguments.dropFirst().first ?? "."
try FileManager.default.createDirectory(atPath: out, withIntermediateDirectories: true)
try render(scale: 1).write(to: URL(fileURLWithPath: out + "/background.png"))
try render(scale: 2).write(to: URL(fileURLWithPath: out + "/background@2x.png"))
print("wrote \(out)/background.png and background@2x.png")
