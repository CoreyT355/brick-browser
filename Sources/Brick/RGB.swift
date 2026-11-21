import Foundation

/// A colour as 0...1 channels.
struct RGB: Codable, Hashable {
    var r: Double, g: Double, b: Double
}

extension RGB {
    /// Parses "#RRGGBB" (the "#" is optional, any case). Anything else is nil.
    init?(hex: String) {
        var text = hex
        if text.hasPrefix("#") { text.removeFirst() }
        guard text.count == 6, text.allSatisfy(\.isASCII), let value = UInt32(text, radix: 16) else { return nil }
        self.init(r: Double((value >> 16) & 0xFF) / 255,
                  g: Double((value >> 8) & 0xFF) / 255,
                  b: Double(value & 0xFF) / 255)
    }

    /// "#RRGGBB", uppercase, each channel rounded to the nearest byte.
    var hex: String {
        func byte(_ c: Double) -> Int { Int((min(1, max(0, c)) * 255).rounded()) }
        return String(format: "#%02X%02X%02X", byte(r), byte(g), byte(b))
    }
}
