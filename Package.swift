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

// BRICK_ENGINE=chromium: Brick on our own Chromium build instead of CEF. BrickEngine.h is then implemented inside
// "Chromium Framework" (chrome/browser/brick/brick_engine_mac.mm in the Chromium patch), which Brick links directly.
// BRICK_CHROMIUM_FRAMEWORKS is the folder that holds "Chromium Framework.framework".
let chromiumEngine = ProcessInfo.processInfo.environment["BRICK_ENGINE"] == "chromium"
let chromiumFrameworks = ProcessInfo.processInfo.environment["BRICK_CHROMIUM_FRAMEWORKS"] ?? ""

let package = Package(
    name: "Brick",
    platforms: [.macOS(.v14)],
    products: chromiumEngine
        ? [.executable(name: "Brick", targets: ["Brick"])]
        : [
            .executable(name: "Brick", targets: ["Brick"]),
            .executable(name: "BrickHelper", targets: ["BrickHelper"]),
        ],
    targets: chromiumEngine ? chromiumTargets : cefTargets,
    cxxLanguageStandard: .cxx20
)

var chromiumTargets: [Target] {
    [
        .target(
            name: "BrickEngine",
            path: "Sources/BrickEngine",
            sources: ["chromium_stub.m"],
            linkerSettings: [
                .unsafeFlags(["-F", chromiumFrameworks, "-framework", "Chromium Framework",
                              "-Xlinker", "-rpath", "-Xlinker", "@executable_path/../Frameworks"]),
                .linkedFramework("AppKit"),
            ]
        ),
        .executableTarget(
            name: "Brick",
            dependencies: ["BrickEngine"],
            path: "Sources/Brick",
            swiftSettings: [.define("BRICK_SMOKE", .when(configuration: .debug)), .define("BRICK_CHROMIUM_ENGINE")]
        ),
    ]
}

var cefTargets: [Target] {
    [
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
            exclude: ["chromium_stub.m"],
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
    ]
}
