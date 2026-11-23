# Chrome-style runtime in Brick: feasibility spike

Date: 2026-11-23. Brick on CEF 158 (macOS, Apple Silicon). Follow-up to [extensions-feasibility.md](extensions-feasibility.md).
Reproduce with `scripts/spike-extensions.sh V [none|normal]` (log: `build/spike-ext/spike-V.log` /
`spike-V-normal.log`). Everything is gated on `BRICK_CHROME_SPIKE`; a normal launch is unchanged.

## Question

Real Chrome extensions need CEF's Chrome-style runtime, which Brick can't get while it embeds pages with
`SetAsChild` (that forces Alloy). Can Brick keep its native AppKit sidebar and chrome while the page area
runs in a Chrome-style `CefBrowserView` hosted by a CEF Views window?

## Method

`Sources/BrickEngine/BKChromeSpike.mm` opens two Chrome-style CEF Views windows (both
`GetBrowserRuntimeStyle` / `GetWindowRuntimeStyle` = Chrome) at https://example.com/:

- **Window A:** a normal CEF window. A 250 pt AppKit view (stand-in for Brick's sidebar) is added inside it,
  CEF's own view is moved right to make room, then the window is widened by 100 pt.
- **Window B:** a *frameless* CEF window attached with `addChildWindow:` to a plain AppKit host window that
  owns the 250 pt sidebar. On host resize or move the child is re-placed over the host's page area. The
  host is then widened by 100 pt and moved by 40 pt.

The test extension is loaded with `--load-extension`, as in the earlier spike. Approach V uses a copy that
also requests `storage`, `scripting`, `webRequest`, `declarativeNetRequest`, `tabs` and `<all_urls>`, because
Chrome only exposes those APIs to extensions that request them. In window A the spike probes the page,
triggers a popup, a download and a geolocation prompt with a user gesture, opens `chrome://extensions`,
then opens the extension's popup page and reads which `chrome.*` APIs exist. Two trials ran, with Chrome's
toolbar off (`CEF_CTT_NONE`) and on (`CEF_CTT_NORMAL`), each in a throwaway cache directory, one copy of
Brick at a time.

## Evidence

**1. Does Chrome style run?** Yes, in both windows and both trials.
```
[ext-spike] A chrome-style runtime style = 1 (0 default, 1 chrome, 2 alloy)
[ext-spike] B chrome-style runtime style = 1 (0 default, 1 chrome, 2 alloy)
```

**2. Can Brick's native sidebar live beside the page?** Yes, but only as window B (child window).
Window A's sidebar stays attached, but CEF's view keeps its moved origin and grows by the full resize, so it
overflows the window's right edge by 250 pt. Brick would be fighting Views' own layout:
```
[ext-spike] A window handle class=BridgedContentView window=CefNSWindow contentView=BridgedContentView
[ext-spike] A sidebar-inside before: sidebar={{0, 0}, {250, 608}} cef={{250, 0}, {1000, 608}} attached=1
[ext-spike] A sidebar-inside after resize +100: sidebar={{0, 0}, {250, 608}} cef={{250, 0}, {1100, 608}} attached=1
```
Window B stays parented and exactly aligned with the host's page area through resize and move:
```
[ext-spike] B child-window before: host={{160, 120}, {1000, 672}} child={{410, 120}, {750, 640}} parent-ok=1
[ext-spike] B child-window after resize+move: host={{200, 120}, {1100, 672}} child={{450, 120}, {850, 640}} parent-ok=1 aligned=1
```

**3. Does an unpacked extension load and run?** Yes: the content script marks the page, and the Chrome
extensions page exists (it didn't in Alloy).
```
[ext-spike] A probe ok=1 value={"href":"https://example.com/","title":"Example Domain","ext":"1"}
[ext-spike] A chrome-extensions ok=1 value={"href":"chrome://extensions/","title":"Extensions","manager":true}
```

**4. Chrome's toolbar.** With `CEF_CTT_NORMAL` the toolbar exists; with `CEF_CTT_NONE` it doesn't:
```
[ext-spike] A chrome toolbar present=1 bounds=0,0 588x46      (toolbar normal)
[ext-spike] A chrome toolbar present=0 bounds=0,0 0x0         (toolbar none)
```
Whether the extension's action button and the Extensions menu render in it was **not observed**: the
screenshot tool only sees the first running Brick process, which was the maintainer's own copy, so no image
of the spike window was taken.

**5. Extension APIs.** All present in Chrome style when requested:
```
[ext-spike] A extension-popup ok=1 value={"href":"chrome-extension://fniffbjfmdgdopnaggjdcnkcdcageiih/popup.html","title":"api:runtime=object,storage=object,tabs=object,action=object,scripting=object,webRequest=object,declarativeNetRequest=object"}
```
With the original test extension, which requests no permissions, the same probe reported
`storage=undefined, scripting=undefined, webRequest=undefined, declarativeNetRequest=undefined` in Chrome
style too. That means the API row in the earlier Alloy spike was measuring the manifest, not the runtime,
and does not by itself show those APIs are missing in Alloy.

**6. Do Brick's hooks still fire?** Yes, every one tried: request interception (where the ad blocker runs),
popups, downloads, permission prompts, and DevTools method calls (used by Capture and these probes).
```
[ext-spike] A chrome-style handlers fired: request OnBeforeResourceLoad (https://example.com/)
[ext-spike] A chrome-style handlers fired: lifespan OnBeforePopup (https://example.org/ (gesture))
[ext-spike] A chrome-style handlers fired: download CanDownload (data:text/plain,brick)
[ext-spike] A chrome-style handlers fired: permission OnShowPermissionPrompt (https://example.com/)
[ext-spike] A chrome-style handlers silent: (none)
```

**Not tested:** installing from the Chrome Web Store, MV3 background service workers, real extensions
(Bitwarden, Dark Reader, 1Password), extension popups opened from a toolbar button, uBlock's engine running
inside the Chrome-style request handler, per-Space profiles as request contexts in Chrome style, keyboard
focus and first-responder hand-off between the host window and the child window, rounded page corners,
full screen, Mission Control and Spaces behavior of a child window, split panes and Peek, memory and
performance.

## Verdict

Verdict: Go-with-limits

Chrome style runs inside a Brick-shaped window, and with it unpacked extensions, `chrome://extensions` and the
full extension APIs. Every Brick hook tried still fires, so the ad blocker, popups, downloads and permissions
can keep their logic. The limit is the embedding: the page area must become a frameless Chrome-style
window attached as a child of Brick's AppKit window, because a native view inside a CEF Views window doesn't
lay out with it. Extension UI (action buttons and popups) comes from Chrome's toolbar strip, or Brick must
host popup pages itself. Several important behaviors (Web Store installs, service workers, focus handling,
real-world extensions) are still unverified and should be proven before committing to the migration.

## Migration estimate

- **Engine facade (`BKEngine.mm`, `BrickEngine.h`):** a `BKTab` backed by `CefBrowserView` in a frameless
  `CefWindow` instead of `SetAsChild`. It keeps the same delegate surface, so the Swift side mostly calls the
  same methods. The existing handler logic (ad blocker, stubs, permissions, downloads, DevTools capture)
  carries over.
- **Window layout (`MainWindowController` / `RootView`):** replace the web-card subview with a child-window
  "page surface" positioned to the card's frame on every layout, resize, move, collapse and sidebar-side
  change. It also needs to handle ordering, focus, key-window state and full screen.
- **Split view, Peek, Little Window, Capture overlay:** each places page views today, and would place child
  windows instead. Overlays drawn above the page (find bar, capture overlay, split drop zones) need their
  own overlay windows above the child.
- **Extensions UI:** decide between Chrome's toolbar strip (simplest) or a Brick toolbar button that opens
  `chrome-extension://<id>/popup.html` in a small panel. Add an Extensions entry that opens
  `chrome://extensions`, and confirm Web Store installs.
- **Rough size:** 5 to 8 phases. 1) a second spike for the unverified items above, especially real
  extensions, focus and the Web Store; 2) the engine facade; 3) main window layout; 4) split, Peek and
  Little Window; 5) overlays; 6) extensions UI; 7) migration of profiles and data; 8) cleanup and docs.

## Next steps

1. Run a follow-up spike on the unverified items. Load Bitwarden and Dark Reader unpacked, try a Web Store
   install, check that typing and shortcuts reach the child window, and check full screen and Spaces.
2. If that holds, plan the migration as handoffs, starting with the engine facade behind the existing
   `BKTab` API.
