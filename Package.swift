// swift-tools-version:5.10
//
// Brick: a Swift/AppKit browser shell on top of CEF (Chromium Embedded Framework).
//
// Layers (mirrors the architecture in docs/arc-teardown.md):
//   Brick        - Swift app: sidebar tree, spaces, command bar, windows, shield UI
//   BrickEngine  - ObjC++ facade over CEF (our "ADK"); pure-ObjC public header
//   CEFWrapper   - CEF's libcef_dll_wrapper C++ sources, built straight from the
//                  binary distribution in third_party/cef (run scripts/fetch-cef.sh)
//   BrickHelper  - the Chromium sub-process executable (GPU/Renderer/etc.)
//   brick-adblock (Native/) - Rust static lib over Brave's adblock-rust, built by
//                  scripts/build-rust.sh and linked into BrickEngine + BrickHelper
import Foundation
import PackageDescription

let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().path
let cefInclude = CXXSetting.headerSearchPath("../../third_party/cef")
let adblockInclude = CXXSetting.headerSearchPath("../../Native/brick-adblock/include")
let adblockLink: [LinkerSetting] = [
    .unsafeFlags(["-L\(root)/Native/brick-adblock/target/release"]),
    .linkedLibrary("brick_adblock"),
]

let package = Package(
    name: "Brick",
    platforms: [.macOS(.v14)],
    products: [
        .executable(name: "Brick", targets: ["Brick"]),
        .executable(name: "BrickHelper", targets: ["BrickHelper"]),
    ],
    targets: [
        .target(
            name: "CEFWrapper",
            path: "third_party/cef/libcef_dll",
            // Empty dir created by fetch-cef.sh: the wrapper exposes no module.
            publicHeadersPath: "brick_public",
            cSettings: [.headerSearchPath("..")],
            cxxSettings: [
                .headerSearchPath(".."),
                .define("WRAPPING_CEF_SHARED"),
                .unsafeFlags(["-w"]),
            ]
        ),
        .target(
            name: "BrickEngine",
            dependencies: ["CEFWrapper"],
            path: "Sources/BrickEngine",
            cxxSettings: [cefInclude, adblockInclude],
            linkerSettings: [.linkedLibrary("c++"), .linkedFramework("AppKit")] + adblockLink
        ),
        .executableTarget(
            name: "BrickHelper",
            dependencies: ["CEFWrapper"],
            path: "Sources/BrickHelper",
            cxxSettings: [cefInclude, adblockInclude],
            linkerSettings: [.linkedLibrary("c++")] + adblockLink
        ),
        .executableTarget(
            name: "Brick",
            dependencies: ["BrickEngine"],
            path: "Sources/Brick"
        ),
    ],
    cxxLanguageStandard: .cxx20
)
