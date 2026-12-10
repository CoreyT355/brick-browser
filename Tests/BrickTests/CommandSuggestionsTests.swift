import XCTest
@testable import Brick

final class InlineCompletionTests: XCTestCase {
    private let history = [
        "https://www.youtube.com/watch?v=abc",
        "https://github.com/CoreyT355/brick-browser/pulls",
        "https://dropout.tv/dimension-20",
    ]

    func testTypedStartOfAHostCompletesToTheHost() throws {
        let c = try XCTUnwrap(InlineCompletion.complete("you", urls: history))
        XCTAssertEqual(c.display, "youtube.com")
        XCTAssertEqual(c.url, "https://www.youtube.com/")
        // The typed case is kept, so the field doesn't change under the cursor.
        XCTAssertEqual(InlineCompletion.complete("YOU", urls: history)?.display, "YOUtube.com")
    }

    func testTypingPastTheHostCompletesTheWholeAddress() throws {
        let c = try XCTUnwrap(InlineCompletion.complete("github.com/coreyt355/b", urls: history))
        XCTAssertEqual(c.display, "github.com/coreyt355/brick-browser/pulls")
        XCTAssertEqual(c.url, "https://github.com/CoreyT355/brick-browser/pulls")
    }

    func testFirstMatchWinsInTheGivenOrder() {
        XCTAssertEqual(InlineCompletion.complete("d", urls: ["https://docs.swift.org/", "https://dropout.tv/"])?.display,
                       "docs.swift.org")
    }

    func testSearchesSchemesAndMisses() {
        XCTAssertNil(InlineCompletion.complete("you tube", urls: history))
        XCTAssertNil(InlineCompletion.complete("https://you", urls: history))
        XCTAssertNil(InlineCompletion.complete("netflix", urls: history))
        XCTAssertNil(InlineCompletion.complete("", urls: history))
        XCTAssertNil(InlineCompletion.complete("ab", urls: ["about:blank", "file:///abc"]))
    }

    func testShortDisplayURL() {
        XCTAssertEqual("https://www.youtube.com/".shortDisplayURL, "youtube.com")
        XCTAssertEqual("https://github.com/a/b/".shortDisplayURL, "github.com/a/b/")
        XCTAssertEqual("http://localhost:3000/".shortDisplayURL, "localhost:3000")
    }

    func testWwwIsKeptWhenTyped() {
        XCTAssertEqual(InlineCompletion.complete("www.yo", urls: history)?.display, "www.youtube.com")
    }
}

final class SearchSuggestionsTests: XCTestCase {
    func testParsesOpenSearchAndDropsTheQueryAndDuplicates() {
        let data = Data(#"["brick", ["brick", "brick browser", "Brick Browser", "brick oven"]]"#.utf8)
        XCTAssertEqual(SearchSuggestions.parse(data, query: "Brick "), ["brick browser", "brick oven"])
        XCTAssertEqual(SearchSuggestions.parse(Data("nope".utf8), query: "x"), [])
        XCTAssertEqual(SearchSuggestions.parse(Data(#"{"a":1}"#.utf8), query: "x"), [])
    }

    func testEndpoints() {
        XCTAssertEqual(SearchSuggestions.endpoint(for: "a&b", engine: .duckDuckGo)?.absoluteString,
                       "https://duckduckgo.com/ac/?q=a%26b&type=list")
        XCTAssertEqual(SearchSuggestions.endpoint(for: "cats", engine: .google)?.absoluteString,
                       "https://suggestqueries.google.com/complete/search?client=firefox&q=cats")
        XCTAssertNil(SearchSuggestions.endpoint(for: "cats", engine: .custom))
    }
}
