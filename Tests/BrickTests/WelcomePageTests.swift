import XCTest
@testable import Brick

final class WelcomePageTests: XCTestCase {
    private let page = URL(fileURLWithPath: "/tmp/brick-support/Welcome.html")

    func testButtonsMapToActions() {
        XCTAssertEqual(WelcomePage.action(in: page.absoluteString + "#brick-import", page: page), .importData)
        XCTAssertEqual(WelcomePage.action(in: page.absoluteString + "#brick-settings", page: page), .settings)
    }

    func testOtherAddressesAskForNothing() {
        XCTAssertNil(WelcomePage.action(in: page.absoluteString, page: page))
        XCTAssertNil(WelcomePage.action(in: page.absoluteString + "#top", page: page))
        XCTAssertNil(WelcomePage.action(in: "https://example.com/Welcome.html#brick-import", page: page))
        XCTAssertNil(WelcomePage.action(in: "file:///tmp/other/Welcome.html#brick-import", page: page))
    }

    func testRecognisesThePageWithOrWithoutAFragment() {
        XCTAssertTrue(WelcomePage.isWelcome(page.absoluteString, page: page))
        XCTAssertTrue(WelcomePage.isWelcome(page.absoluteString + "#brick-import", page: page))
        XCTAssertFalse(WelcomePage.isWelcome("https://www.google.com/", page: page))
    }

    func testEveryActionHasAButton() {
        for action in WelcomePage.Action.allCases {
            XCTAssertTrue(WelcomePage.html.contains("href=\"#\(action.rawValue)\""), action.rawValue)
        }
    }

    func testANewBrickOpensOnTheWelcomeTab() throws {
        let state = BrickState.initial(welcomeURL: page.absoluteString)
        let space = try XCTUnwrap(state.spaces.first)
        XCTAssertEqual(space.today.count, 1)
        XCTAssertEqual(space.today.first?.tabData?.url, page.absoluteString)
        XCTAssertEqual(space.today.first?.title, WelcomePage.title)
        XCTAssertEqual(space.selectedItemID, space.today.first?.id)
        XCTAssertFalse(space.pinned.isEmpty, "a pinned example shows the other section")
    }

    func testInstallWritesThePage() throws {
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: dir) }
        let file = dir.appendingPathComponent("Welcome.html")
        WelcomePage.install(at: file)
        XCTAssertEqual(try String(contentsOf: file, encoding: .utf8), WelcomePage.html)
    }
}
