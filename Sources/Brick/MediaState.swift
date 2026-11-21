import Foundation

/// Per-tab media activity, aggregated over the tab's frames (CEF has no tab-level "audible" callback).
/// Web Audio API sound is not detected: only HTML media elements report.
struct MediaState: Equatable {
    private var frames: [String: (audible: Bool, video: Bool)] = [:]

    var isAudible: Bool { frames.values.contains { $0.audible } }
    var isPlayingVideo: Bool { frames.values.contains { $0.video } }

    mutating func update(frame: String, audible: Bool, playingVideo: Bool) {
        if audible || playingVideo { frames[frame] = (audible, playingVideo) } else { frames[frame] = nil }
    }

    mutating func removeFrame(_ frame: String) { frames[frame] = nil }

    /// Clears everything (main-frame navigation).
    mutating func reset() { frames = [:] }

    static func == (a: MediaState, b: MediaState) -> Bool {
        a.frames.count == b.frames.count && a.frames.allSatisfy { k, v in
            b.frames[k].map { $0.audible == v.audible && $0.video == v.video } ?? false
        }
    }
}
