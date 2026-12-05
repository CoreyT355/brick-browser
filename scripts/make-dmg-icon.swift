// Draws the volume icon Brick.dmg shows when mounted: a drive in light aluminium with the app icon on its front and a
// violet status light, so the installer disk reads as "Brick's disk" rather than a second copy of the app.
// Writes an .iconset (16–1024 px) for iconutil.
// Usage: swift scripts/make-dmg-icon.swift <Resources/Brand/brick-icon-1024.png> <out.iconset>
//        iconutil -c icns <out.iconset> -o Resources/Brand/DiskIcon.icns
import AppKit

let args = CommandLine.arguments
guard args.count == 3, let appIcon = NSImage(contentsOfFile: args[1]) else {
    FileHandle.standardError.write("usage: make-dmg-icon.swift <brick-icon-1024.png> <out.iconset>\n".data(using: .utf8)!)
    exit(1)
}
let out = URL(fileURLWithPath: args[2])
try? FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)

func rgb(_ hex: UInt32, _ alpha: CGFloat = 1) -> NSColor {
    NSColor(srgbRed: CGFloat((hex >> 16) & 0xFF) / 255, green: CGFloat((hex >> 8) & 0xFF) / 255,
            blue: CGFloat(hex & 0xFF) / 255, alpha: alpha)
}

/// The icon on a 1024-unit canvas (y up), scaled to `pixels`.
func render(pixels: Int) -> Data {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: pixels, pixelsHigh: pixels, bitsPerSample: 8,
                               samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB,
                               bytesPerRow: 0, bitsPerPixel: 0)!
    rep.size = NSSize(width: pixels, height: pixels)
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    NSGraphicsContext.current?.imageInterpolation = .high
    let scale = CGFloat(pixels) / 1024
    let transform = NSAffineTransform()
    transform.scale(by: scale)
    transform.concat()

    // The drive: a wide slab with a soft shadow under it.
    let body = NSRect(x: 112, y: 214, width: 800, height: 560)
    let radius: CGFloat = 92
    NSGraphicsContext.saveGraphicsState()
    let shadow = NSShadow()
    shadow.shadowColor = rgb(0x1B1440, 0.35)
    shadow.shadowBlurRadius = 36
    shadow.shadowOffset = NSSize(width: 0, height: -18)
    shadow.set()
    rgb(0xD9DAE3).setFill()
    NSBezierPath(roundedRect: body, xRadius: radius, yRadius: radius).fill()
    NSGraphicsContext.restoreGraphicsState()

    // Aluminium face: light at the top, cooler at the bottom.
    let face = NSBezierPath(roundedRect: body, xRadius: radius, yRadius: radius)
    NSGradient(colors: [rgb(0xFBFBFD), rgb(0xE9EAF1), rgb(0xCDCEDA)], atLocations: [0, 0.55, 1],
               colorSpace: .sRGB)!.draw(in: face, angle: -90)
    // The base: a darker band along the bottom, like a drive's foot.
    NSGraphicsContext.saveGraphicsState()
    face.addClip()
    let base = NSRect(x: body.minX, y: body.minY, width: body.width, height: 104)
    NSGradient(colors: [rgb(0xA9AABA), rgb(0xBFC0CD)], atLocations: [0, 1], colorSpace: .sRGB)!
        .draw(in: base, angle: 90)
    rgb(0xFFFFFF, 0.55).setFill()
    NSRect(x: body.minX, y: base.maxY, width: body.width, height: 3).fill()
    NSGraphicsContext.restoreGraphicsState()
    // A thin highlight along the top edge and a hairline outline.
    rgb(0xFFFFFF, 0.9).setStroke()
    let rim = NSBezierPath(roundedRect: body.insetBy(dx: 3, dy: 3), xRadius: radius - 3, yRadius: radius - 3)
    rim.lineWidth = 4
    rim.stroke()
    rgb(0x6E6F85, 0.35).setStroke()
    face.lineWidth = 2
    face.stroke()

    // Status light: the brand violet, glowing.
    let led = NSRect(x: body.maxX - 132, y: body.minY + 40, width: 52, height: 22)
    NSGraphicsContext.saveGraphicsState()
    let glow = NSShadow()
    glow.shadowColor = rgb(0x7B5CFF, 0.9)
    glow.shadowBlurRadius = 18
    glow.shadowOffset = .zero
    glow.set()
    NSGradient(colors: [rgb(0x9C85FF), rgb(0x5B43E6)], atLocations: [0, 1], colorSpace: .sRGB)!
        .draw(in: NSBezierPath(roundedRect: led, xRadius: 11, yRadius: 11), angle: -90)
    NSGraphicsContext.restoreGraphicsState()

    // The app icon on the front, above the base. The PNG has transparent margins (its squircle is 824 of 1024).
    let iconSize: CGFloat = 470
    let iconRect = NSRect(x: body.midX - iconSize / 2, y: base.maxY + (body.maxY - base.maxY - iconSize) / 2 - 4,
                          width: iconSize, height: iconSize)
    NSGraphicsContext.saveGraphicsState()
    let lift = NSShadow()
    lift.shadowColor = rgb(0x2E2290, 0.35)
    lift.shadowBlurRadius = 20
    lift.shadowOffset = NSSize(width: 0, height: -8)
    lift.set()
    appIcon.draw(in: iconRect, from: .zero, operation: .sourceOver, fraction: 1)
    NSGraphicsContext.restoreGraphicsState()

    NSGraphicsContext.restoreGraphicsState()
    return rep.representation(using: .png, properties: [:])!
}

for size in [16, 32, 128, 256, 512] {
    try! render(pixels: size).write(to: out.appendingPathComponent("icon_\(size)x\(size).png"))
    try! render(pixels: size * 2).write(to: out.appendingPathComponent("icon_\(size)x\(size)@2x.png"))
}
print("✓ \(out.path)")
