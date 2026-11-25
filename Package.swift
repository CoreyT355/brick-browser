// swift-tools-version:5.10
//
// Brick: a Swift/AppKit browser shell on top of CEF (Chromium Embedded Framework).
//
// Layers:
//   Brick        - Swift app: sidebar tree, spaces, command bar, windows, shield UI
//   BrickEngine  - ObjC++ facade over CEF (our "ADK"); pure-ObjC public header
//   CEFWrapper   - CEF's libcef_dll_wrapper C++ sources, built straight from the
//                  binary distribution in third_party/cef (run scripts/fetch-cef.sh)
//   BrickHelper  - the Chromium sub-process executable (GPU/Renderer/etc.)
//   brick-ubo (Native/) - header-only wrapper that runs uBlock Origin's filtering
//                  engines (Resources/Adblock/ubo-engine.js) in JavaScriptCore
import Foundation
import PackageDescription

let cefInclude = CXXSetting.headerSearchPath("../../third_party/cef")
let uboInclude = CXXSetting.headerSearchPath("../../Native/brick-ubo/include")
let uboLink: [LinkerSetting] = [.linkedFramework("JavaScriptCore")]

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
            cxxSettings: [cefInclude, uboInclude],
            linkerSettings: [.linkedLibrary("c++"), .linkedFramework("AppKit")] + uboLink
        ),
        .executableTarget(
            name: "BrickHelper",
            dependencies: ["CEFWrapper"],
            path: "Sources/BrickHelper",
            cxxSettings: [cefInclude, uboInclude],
            linkerSettings: [.linkedLibrary("c++")] + uboLink
        ),
        .executableTarget(
            name: "Brick",
            dependencies: ["BrickEngine"],
            path: "Sources/Brick",
            // The smoke-test harness (SmokeScenario.swift): debug builds, plus scripts/bundle.sh release-smoke,
            // which passes -DBRICK_SMOKE itself. Never in a shipped release build.
            swiftSettings: [.define("BRICK_SMOKE", .when(configuration: .debug))]
        ),
        // `swift test`: unit tests for Brick's model and logic (no CEF: nothing here starts Chromium).
        .testTarget(
            name: "BrickTests",
            dependencies: ["Brick"],
            path: "Tests/BrickTests",
            resources: [.copy("Fixtures")]
        ),
    ],
    cxxLanguageStandard: .cxx20
)
