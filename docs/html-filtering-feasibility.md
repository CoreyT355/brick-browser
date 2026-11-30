# HTML filtering feasibility

> Written when Brick ran on CEF. Brick now runs on its own Chromium build, where a response-body filter would sit
> in the loader factory proxy (`chromium/src/chrome/browser/brick/brick_adblock_mac.mm`); the findings about
> running uBlock's HTML filtering engine still apply.

## Question

uBlock Origin's HTML filters (`example.com##^script:has-text(adtracker)`) remove elements from a page's HTML
before the browser parses it. Can Brick run them, with uBlock's own engine, through CEF's response-body filter?

## Method

A time-boxed spike, as for [extensions](extensions-feasibility.md). I read how uBlock applies HTML filters
(`third_party/ubo/js/html-filtering.js`, `traffic.js`), probed the shipped engine bundle
(`Resources/Adblock/ubo-engine.js`) in a Node `vm` context, which is the same kind of bare JavaScript
context JavaScriptCore gives the browser process, and checked CEF's filter API. No engine code was added.

## Evidence

- **No DOM in the engine's JavaScript context (measured).** In the bundle's context `DOMParser`, `document`,
  `XPathResult` and `XMLSerializer` are all `undefined`. JavaScriptCore has none of them either.
- **uBlock needs a DOM.** Its own implementation (`traffic.js`) parses the response with `DOMParser`, calls
  `htmlFilteringEngine.apply(doc, ...)`, and serializes the result. `apply` relies on `querySelectorAll`
  (including `:has` and the procedural operators), `textContent`, and, for `:xpath()`, `doc.evaluate` with
  `XPathResult`. A pure-JavaScript DOM could cover the first two but not XPath.
- **HTML filters are not even compiled today (measured).** With `canFilterResponseBody: false` in
  `Native/ubo-engine/entry.js`, compiling `example.com##^script:has-text(adtracker)` produces an 8-byte
  result with no `HTML_FILTERS` section, so they are silently dropped. Turning the option on is trivial but
  pointless without a DOM.
- **Cost of adding a DOM.** The bundle is 886,586 bytes and the same file is loaded by every renderer. A
  pure-JavaScript DOM (a new, unvetted third-party dependency) would add to that unless a second,
  browser-process-only bundle and engine instance were built. Every page that matches a filter would also
  be parsed and re-serialized in JavaScript, which can change markup (entities, whitespace, quirks) in ways
  a page may not survive.
- **The native half is feasible.** CEF's `GetResourceResponseFilter` / `CefResponseFilter` can buffer a
  document, hand it to JavaScript and emit the result.
- **Not measured:** latency, memory and correctness on real pages, because no DOM implementation was
  bundled; adding an unvetted dependency just to benchmark it was not worth the risk.

## Verdict

Verdict: No-go

Brick cannot run uBlock's HTML filters without a DOM that JavaScriptCore does not provide, and supplying one
means a new third-party dependency, a second bundle, full-page re-serialization and no XPath support, for a
filter class that few lists rely on. The cost and breakage risk outweigh the benefit today; cosmetic
filtering, scriptlets, `$removeparam` and network blocking already cover most of what users notice.

## Next steps

- Revisit if a small, vetted DOM that supports `querySelectorAll` and serialization appears, or if CEF gains a
  way to run a script over a document before parsing.
- If revisited: build a browser-only engine bundle, gate on `BRICK_HTML_FILTERING`, cap buffered size, pass
  the original bytes through on any error, and measure latency on a 200 KB page first.
- Related: response-header filters (`##^responseheader()`) are also dropped at compile time today, and
  CEF's `OnResourceResponse` cannot modify the response (its header says the response object is read-only
  there), so that feature needs a different mechanism, such as serving the request through a custom
  `CefResourceHandler`. See handoffs/42-adblock-response-headers.md.
