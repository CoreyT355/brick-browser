Historical: superseded by the Chrome-style migration (handoffs 46–52).

# Chrome extensions in Brick: feasibility spike

Date: 2026-11-21. Brick on CEF 158 (macOS, Alloy runtime, windowed browsers embedded with `SetAsChild`).
Reproduce with `scripts/spike-extensions.sh [A|B|C] [url]` (writes the test extension to `build/spike-ext/` and logs `[ext-spike]` lines to `build/spike-ext/spike-<approach>.log`). All engine changes are gated on `BRICK_EXT_SPIKE` and do nothing when it is unset.

## Context

CEF 158 has no `CefRequestContext::LoadExtension` or other public extension API (removed once Chrome-bootstrap became the only runtime). Brick embeds each tab with `CefWindowInfo::SetAsChild`, which CEF documents as forcing Alloy style (`cef_window_info_t`: "Alloy style will always be used if windowless_rendering_enabled is true or if parent_view is provided"). The question was whether any path still gets a Chrome extension running inside Brick tabs.

The test extension (written by the script) is Manifest V3 with a `document_start` content script that sets `document.documentElement.dataset.brickExt = "1"`, and an action popup page (`popup.html` + `popup.js`, which reports which `chrome.*` APIs exist). A probe six seconds after each browser is created evaluates `{href, title, ext}` through DevTools `Runtime.evaluate` and logs it.

## Approach A

Chrome runtime style: set `info.runtime_style = CEF_RUNTIME_STYLE_CHROME` before `CreateBrowserSync` (only with `BRICK_EXT_SPIKE=A`).

Steps: `scripts/spike-extensions.sh A`.

Result: ignored. Embedding works exactly as before, but `browser->GetHost()->GetRuntimeStyle()` still reports Alloy.

Evidence:
```
[ext-spike] browser 1 runtime style = 2 (0 default, 1 chrome, 2 alloy)
[ext-spike] browser 2 runtime style = 2 (0 default, 1 chrome, 2 alloy)
```
Chrome style would need CEF's Views framework (a Chrome-style Window hosting a BrowserView) instead of an NSView child. That would replace Brick's whole page-area embedding (rounded clipping, split panes, overlays), so it is not a spike-sized change and is out of scope.

## Approach B

`--load-extension=<unpacked dir>` appended in `OnBeforeCommandLineProcessing` (browser process only), staying on Alloy style.

Steps: `scripts/spike-extensions.sh B` (sets `BRICK_EXT_PATH` to `build/spike-ext/extension`).

Result: works for content scripts. Without the switch the probe reports `ext: null`; with it, every page reports `ext: "1"`.

Evidence:
```
approach A: {"href":"https://example.com/","title":"Example Domain","ext":null}
approach B: {"href":"https://example.com/","title":"Example Domain","ext":"1"}
approach B: {"href":"https://github.com/", ... ,"ext":"1"}
```
The action popup is not shown by any browser chrome (Alloy has no toolbar), but its page loads as an ordinary page. The unpacked-extension id is the first 32 hex digits of SHA-256 of the canonical path mapped 0-9a-f to a-p (`ojjmiagkpopfcdaoiifomkddlngbmnbk` for the test extension). Opening `chrome-extension://<id>/popup.html` in a tab renders it:
```
{"href":"chrome-extension://ojjmiagkpopfcdaoiifomkddlngbmnbk/popup.html","title":"Brick Spike Popup", ...}
```
Which extension APIs exist in the extension page (`popup.js`):
```
runtime=object, tabs=object, action=object,
storage=undefined, scripting=undefined, webRequest=undefined, declarativeNetRequest=undefined
```
The switch applies per launch only; Brick would have to rebuild the `--load-extension=a,b,c` list from its own records on every start.

## Approach C

Open `chrome://extensions` in a Brick tab and load an unpacked folder there.

Steps: `scripts/spike-extensions.sh C` (opens `chrome://extensions`).

Result: does not exist in Alloy style. The tab stays on `about:blank`, so there is nothing to load from and no persistence to test.

Evidence:
```
[ext-spike] probe ok=1 value={"href":"about:blank","title":"","ext":null}
```

## Approach D

Fallback, not implemented: a WebExtension subset in Brick itself. Brick already injects page scripts per site from the helper process (Boosts, `InjectBoosts` at `OnContextCreated`). A subset would add: manifest parsing and match-pattern matching; `run_at` handling; content scripts (main world only, since V8 isolated worlds are not exposed); a small `chrome.storage.local/sync` backed by a JSON file; `chrome.runtime.sendMessage` between content script and popup through the existing process-message channel; the action popup in a small window; and an Extensions settings tab to install from an unpacked folder. No background service workers, `webRequest`, `declarativeNetRequest`, `scripting` or `tabs` API surface beyond a tiny shim. Estimate: roughly two phases for content-script-plus-popup extensions (userscript-style, simple tools); full compatibility with popular extensions (password managers, Dark Reader, uBlock-class blockers) is out of reach this way.

## Compatibility checks

| Check | Approach B result |
| --- | --- |
| Content script runs | Yes, on every page, at `document_start` |
| Toolbar action popup | No toolbar; popup page loads as a normal tab (`chrome-extension://<id>/popup.html`), so Brick would host it itself |
| `chrome.storage` / `scripting` / `webRequest` / `declarativeNetRequest` | Missing |
| `chrome.runtime` / `tabs` / `action` | Present (not exercised further) |
| Background service worker | Not tested |
| Ad blocker still blocks | Not measured in this spike; blocking runs in Brick's own helper hooks and nothing here touches them |
| Process count / memory | Unchanged for one test extension: 5 helper processes both ways, about 1.12 GB resident in total both ways, sampled 10 s after launch |
| Persists across relaunch | Only because the script passes the switch every launch |
| Production behaviour with `BRICK_EXT_SPIKE` unset | Unchanged (the new engine lines are all inside `getenv("BRICK_EXT_SPIKE")` blocks) |

## Recommendation

Follow-up: Chrome-style runtime via CEF Views was spiked separately; see docs/chrome-style-feasibility.md.

**No-go** for general Chrome extension support on CEF 158 with Brick's current embedding.

- Real extensions depend on `chrome.storage`, `scripting`, `webRequest` and `declarativeNetRequest`, which are missing in the Alloy runtime that `SetAsChild` forces; there is no toolbar or extension management UI either, and Chrome style would mean replacing the page embedding with CEF Views.
- `--load-extension` does run content scripts, so simple content-script-only extensions work as a stopgap. That is not worth product UI: extension ids, update and removal would all be Brick's problem for a narrow class of extensions.
- If extension-like features matter, take the subset route (Approach D, about two phases for content scripts, storage, messaging and a popup window) and treat it as a separate product decision; Boosts already cover per-site CSS/JS. No Extensions menu was added, and nothing else in the app changed.
