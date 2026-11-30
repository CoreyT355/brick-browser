// swift-tools-version:5.10
//
// Brick: a Swift/AppKit browser shell on Brick's own Chromium build.
//
// Layers:
//   Brick        - Swift app: sidebar tree, spaces, command bar, windows, shield UI
//   BrickEngine  - the engine API (include/BrickEngine.h, pure Objective-C). It is implemented inside
//                  "Chromium Framework" (chromium/src/chrome/browser/brick/brick_engine_mac.mm), which Brick links.
//   brick-ubo (Native/) - header-only wrapper that runs uBlock Origin's filtering engines
//                  (Resources/Adblock/ubo-engine.js) in JavaScriptCore; built into Chromium by chromium/apply-brick.py
//
// BRICK_CHROMIUM_FRAMEWORKS is the folder that holds "Chromium Framework.framework" (scripts/bundle.sh sets it);
// the default is the release build in Brick's usual Chromium checkout.
import Foundation
import PackageDescription

let chromiumFrameworks = ProcessInfo.processInfo.environment["BRICK_CHROMIUM_FRAMEWORKS"]
    ?? "/Volumes/BrickChromium/chromium/src/out/BrickRelease/Chromium.app/Contents/Frameworks"

let package = Package(
    name: "Brick",
    platforms: [.macOS(.v14)],
    products: [.executable(name: "Brick", targets: ["Brick"])],
    targets: [
        .target(
            name: "BrickEngine",
            path: "Sources/BrickEngine",
            sources: ["engine_stub.m"],
            linkerSettings: [
                // Weak, so the unit tests load without Chromium (Brick.app always has it; main.swift checks).
                .unsafeFlags(["-F", chromiumFrameworks, "-Xlinker", "-weak_framework", "-Xlinker", "Chromium Framework",
                              "-Xlinker", "-rpath", "-Xlinker", "@executable_path/../Frameworks"]),
                .linkedFramework("AppKit"),
            ]
        ),
        .executableTarget(
            name: "Brick",
            dependencies: ["BrickEngine"],
            path: "Sources/Brick",
            // The smoke-test harness (SmokeScenario.swift): debug builds only, never in a shipped release build.
            swiftSettings: [.define("BRICK_SMOKE", .when(configuration: .debug))]
        ),
        // Inert stand-ins for the engine classes, for the unit tests only: the real ones are inside Chromium Framework,
        // which a test bundle can't load.
        .target(
            name: "BrickEngineStubs",
            dependencies: ["BrickEngine"],
            path: "Tests/BrickEngineStubs"
        ),
        // `swift test`: unit tests for Brick's model and logic (nothing here touches Chromium).
        .testTarget(
            name: "BrickTests",
            dependencies: ["Brick", "BrickEngineStubs"],
            path: "Tests/BrickTests",
            resources: [.copy("Fixtures")]
        ),
    ],
    cxxLanguageStandard: .cxx20
)
