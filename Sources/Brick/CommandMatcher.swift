import Foundation

/// Score how well a typed query matches an action title; nil if it does not match.
/// Case-insensitive, whitespace in the query ignored. Higher is better:
/// prefix (3+) > word start (2+) > scattered characters in order (1+).
func fuzzyScore(query: String, candidate: String) -> Double? {
    let q = Array(query.lowercased().filter { !$0.isWhitespace })
    let cand = Array(candidate.lowercased())
    guard !q.isEmpty, !cand.isEmpty else { return nil }
    let tightness = Double(q.count) / Double(cand.filter { !$0.isWhitespace }.count)

    func matches(at start: Int) -> Bool {
        var qi = 0, ci = start
        while ci < cand.count, qi < q.count {
            if cand[ci].isWhitespace { ci += 1; continue }
            if cand[ci] != q[qi] { return false }
            qi += 1; ci += 1
        }
        return qi == q.count
    }

    if matches(at: 0) { return 3 + tightness }
    for i in 1..<cand.count where cand[i - 1].isWhitespace && !cand[i].isWhitespace && matches(at: i) {
        return 2 + tightness
    }
    var qi = 0
    for c in cand where qi < q.count && c == q[qi] { qi += 1 }
    return qi == q.count ? 1 + tightness : nil
}
