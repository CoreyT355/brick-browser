import Foundation

/// Sidebar title for a note: its first non-empty line, trimmed and shortened.
func noteTitle(from text: String, maxLength: Int = 60) -> String {
    for rawLine in text.split(whereSeparator: \.isNewline) {
        var line = rawLine.trimmingCharacters(in: .whitespaces)
        for marker in ["# ", "- ", "* "] where line.hasPrefix(marker) {
            line = String(line.dropFirst(marker.count)).trimmingCharacters(in: .whitespaces)
            break
        }
        guard !line.isEmpty else { continue }
        return line.count > maxLength ? String(line.prefix(maxLength)) + "…" : line
    }
    return "Untitled Note"
}
