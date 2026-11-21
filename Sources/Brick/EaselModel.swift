import Foundation
import CoreGraphics

enum EaselItemKind: Codable, Equatable {
    case text(rtf: Data)
    case image(file: String)
    case link(url: String, title: String)
}

struct EaselItem: Codable, Equatable, Identifiable {
    var id = UUID()
    var kind: EaselItemKind
    var frame: CGRect
    var z: Int
}

/// A freeform canvas: items with frames and a stacking order.
struct EaselDocument: Codable, Equatable {
    var items: [EaselItem] = []

    /// Adds an item on top of the stack and returns its id.
    @discardableResult
    mutating func add(_ kind: EaselItemKind, frame: CGRect) -> UUID {
        let item = EaselItem(kind: kind, frame: frame, z: (items.map(\.z).max() ?? -1) + 1)
        items.append(item)
        return item.id
    }

    /// Swaps stacking order with the next item above; no-op at the top or for an unknown id.
    mutating func bringForward(_ id: UUID) {
        guard let i = items.firstIndex(where: { $0.id == id }),
              let j = items.indices.filter({ items[$0].z > items[i].z }).min(by: { items[$0].z < items[$1].z }) else { return }
        (items[i].z, items[j].z) = (items[j].z, items[i].z)
    }

    /// Swaps stacking order with the next item below; no-op at the bottom or for an unknown id.
    mutating func sendBackward(_ id: UUID) {
        guard let i = items.firstIndex(where: { $0.id == id }),
              let j = items.indices.filter({ items[$0].z < items[i].z }).max(by: { items[$0].z < items[$1].z }) else { return }
        (items[i].z, items[j].z) = (items[j].z, items[i].z)
    }

    /// A copy offset by (20, 20) on top of everything; nil for an unknown id.
    mutating func duplicate(_ id: UUID) -> UUID? {
        guard let original = items.first(where: { $0.id == id }) else { return nil }
        return add(original.kind, frame: original.frame.offsetBy(dx: 20, dy: 20))
    }

    /// The canvas extent: every frame outset by `margin`, always covering (0, 0, 800, 600).
    func contentBounds(margin: CGFloat) -> CGRect {
        var bounds = CGRect(x: 0, y: 0, width: 800, height: 600)
        for item in items { bounds = bounds.union(item.frame.insetBy(dx: -margin, dy: -margin)) }
        return bounds
    }

    /// Items back to front.
    var ordered: [EaselItem] { items.sorted { $0.z < $1.z } }
}

/// A frame resized to `size` keeping its origin; at least 40x40. With `keepAspect` the original ratio is kept,
/// scaled by the larger requested factor.
func resized(_ frame: CGRect, to size: CGSize, keepAspect: Bool) -> CGRect {
    let minSide: CGFloat = 40
    guard keepAspect, frame.width > 0, frame.height > 0 else {
        return CGRect(origin: frame.origin, size: CGSize(width: max(minSide, size.width), height: max(minSide, size.height)))
    }
    let scale = max(size.width / frame.width, size.height / frame.height, minSide / frame.width, minSide / frame.height)
    return CGRect(origin: frame.origin, size: CGSize(width: frame.width * scale, height: frame.height * scale))
}
