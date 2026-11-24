Historical: superseded by the Chrome-style migration (handoffs 46–52).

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

## Follow-up spike (2026-11-23)

Method: `scripts/spike-extensions.sh V none` (log `build/spike-ext/spike-V.log`). The spike now also runs a
background service worker, compiles a one-line ad-block list into Brick's own engine, opens a third window on a
separate request context, and exercises focus, full screen, corner rounding and memory. Items that need a
person (the toolbar button, a Web Store install, real extensions) are listed under "Still open" below.

**Background service worker: works.** The test extension's service worker wrote its marker to
`chrome.storage.local`, and the popup page read it back:
```
[ext-spike] A extension-popup ok=1 value={"href":"chrome-extension://fniffbjfmdgdopnaggjdcnkcdcageiih/popup.html","title":"api:runtime=object,storage=object,tabs=object,action=object,scripting=object,webRequest=object,declarativeNetRequest=object,sw=1,swStarted=yes"}
```
The extensions manager also listed the extension as `ENABLED` with 0 errors:
```
[ext-spike] A chrome-extensions ok=1 value={"href":"chrome://extensions/","title":"Extensions","manager":true,"items":[{"name":"Brick Spike Extension (permissions)","state":"ENABLED","errors":0}]}
```

**Ad blocker inside Chrome style: works.** Brick's own engine (through `BKSpikeShouldBlock`, the same
`BKShouldBlock` that tabs use) was fed the rule `||example.com/blocked.js^`; the spike's request handler
cancelled the request:
```
[ext-spike] adblock list compiled ok=1
[ext-spike] A adblock blocked https://example.com/blocked.js
```

**Profiles: a separate profile works, but extensions do not follow it.** A browser on its own request
context starts only when its cache directory sits under a `Profiles/` folder, which is the layout Brick already
uses (`<root>/Profiles/<id>`). Two other directory names under the root made `CreateBrowserView` return null,
and the cause was not investigated:
```
[ext-spike] C context for 'profile-C': created=1
[ext-spike] C CreateBrowserView failed
[ext-spike] C context for 'Profile 2': created=1
[ext-spike] C CreateBrowserView failed
[ext-spike] C window created with profile dir 'Profiles/spike-c'
[ext-spike] C profile-probe ok=1 value={"href":"https://example.com/","ext":null}
```
`ext: null` in that window means `--load-extension` applies only to the default profile: each Brick profile
would need its own set of installed extensions, as in Chrome.

**Keyboard focus: the page window steals key and main status from the host.** With the host key, it is also
main; making the child key makes the child main and the host not main (`hostIsMain=0`), so Brick's own window
would draw as inactive while the page has focus. A synthesized Cmd+L (via `-[NSApp sendEvent:]`, not a real
keyboard event, so this is weaker evidence) went to the child window:
```
[ext-spike] B focus host key: keyWindow=NSWindow mainWindow=NSWindow hostIsMain=1
[ext-spike] B focus child key: keyWindow=CefNSWindow mainWindow=CefNSWindow hostIsMain=0 childIsKey=1
[ext-spike] B keyDown seen: keyCode=37 window=CefNSWindow keyWindow=CefNSWindow
```
Fixing the inactive-title-bar look and routing Brick's own shortcuts needs work (for example key-event
forwarding or overriding `canBecomeMainWindow`, which cannot be done by subclassing `CefNSWindow`).

**Full screen: works.** The child stayed parented, visible and aligned to the page area on entering and leaving
full screen:
```
[ext-spike] B fullscreen entered=1 host={{0, 0}, {1512, 949}} child={{250, 0}, {1262, 949}} parent-ok=1 childVisible=1 aligned=1
[ext-spike] B fullscreen exited=1 host={{200, 120}, {1100, 672}} child={{450, 120}, {850, 640}} parent-ok=1 childVisible=1 aligned=1
```
Child windows in full-screen Spaces and Mission Control were not examined beyond this.

**Rounded corners: the layer property holds, the visual result is unchecked.** A 10 pt radius with
`masksToBounds` on the child's content view layer survived a navigation (`cornerRadius after navigation=10.0
masks=1`). Whether CEF's rendered content is actually clipped to it was not inspected by eye.

**Memory: not comparable.** `processes=11 rss=1140 MB` with three Chrome-style browsers open (windows A, B and
C); the earlier Alloy figure (about 1.12 GB, 5 helper processes) was for one tab, so the two numbers say
nothing about each other. A fair comparison needs the same page count in each runtime.

**Toolbar button and Extensions menu: shown.** Observed by the maintainer during
`BRICK_SPIKE_HOLD=60 scripts/spike-extensions.sh V normal` (toolbar type `CEF_CTT_NORMAL`): the test extension's
button and the puzzle-piece Extensions menu both appear in Chrome's toolbar in the spike window (log:
`build/spike-ext/spike-V-normal.log`; the toolbar view reported `present=1 bounds=0,0 588x46`). So Chrome's own
toolbar can host extension UI, at the cost of showing Chrome's toolbar inside Brick's page area, or Brick must
build its own button and popup host.

**Chrome Web Store install: works.** Observed by the maintainer during `scripts/spike-extensions.sh V webstore`
(Chrome-style window with the toolbar on, own throwaway profile): one extension, chosen by them, installed from
the Web Store with "Add to Chrome" and no error. The spike did not record which extension it was, whether
its UI and background behavior worked afterwards, or what happens on a second launch. Browsing the store only
needed the request handler to let the traffic through (the spike's handler logged `request OnBeforeResourceLoad`
for `chromewebstore.google.com`).

**A real extension, loaded unpacked: loads and its service worker runs.** The extension installed in the Web
Store trial was Color Picker - Eyedropper Tool 1.0.9 (Manifest V3; `storage` and `activeTab`; a content script on
`https://*/*`, a background service worker and a popup). Copied out of the spike's throwaway profile and passed
through `BRICK_SPIKE_EXTENSIONS`, it appears next to the test extension in `chrome://extensions` with the same
id the Web Store gave it, enabled, zero errors, and a running service worker:
```
[ext-spike] real extension real-colorpicker: name=__MSG_name__ version=1.0.9 manifest_version=3
[ext-spike] A chrome-extensions ok=1 value={"href":"chrome://extensions/", ... ,"items":[{"name":"Brick Spike Extension (permissions)","id":"fniffbjfmdgdopnaggjdcnkcdcageiih","state":"ENABLED","errors":0,"views":["EXTENSION_SERVICE_WORKER_BACKGROUND"]},{"name":"Color Picker - Eyedropper Tool","id":"phillbeieoddghchonmfebjhclflpoaj","state":"ENABLED","errors":0,"views":["EXTENSION_SERVICE_WORKER_BACKGROUND"]}]}
```
Not observed: the extension's popup, its eyedropper working on a page, and its content script's effect. So this
shows a real Web Store extension is accepted and its worker runs, not that its features work end to end.

### Still open

- **Other real extensions (Bitwarden, Dark Reader, uBlock Origin Lite):** only one real extension was tested
  (below); a password manager or a blocker may stress more of the platform, such as native messaging, DNR rules
  and cross-origin requests, and was **not tested**.
- Why `profile-C` and `Profile 2` make `CreateBrowserView` fail, and a real (hardware) keyboard check of
  shortcut routing.

Verdict is unchanged. The new evidence strengthens the case (service workers, the ad blocker and full screen
all work) and adds three costs to the migration estimate: per-profile extension installs, the host window
losing main status when the page has focus, and the `Profiles/` directory requirement for profile windows.

## Extensions toolbar choice

Handoff 50 shows Chrome's toolbar strip in Chrome style so extension buttons and the Extensions menu are reachable.
`CEF_CTT_NORMAL` is the default because it is the variant the maintainer observed in the spike (extension button and
puzzle-piece menu both present, above). Brick hides every toolbar button CEF allows hiding and every page-action icon
(`IsChromeToolbarButtonVisible` / `IsChromePageActionIconVisible` return false) and the Chrome app-menu items for
commands Brick owns. The extensions container is not a hideable button, so it stays.

`CEF_CTT_LOCATION` has not been compared by eye yet: launch Brick with `BRICK_CHROME_STYLE=1 BRICK_CHROME_TOOLBAR=location`
(throwaway `BRICK_SUPPORT_DIR`) and a test extension to see whether it shows the extension button with less other UI.
If it does, make it the default in `BKEngine.mm` (`bk_activateChromeStyle`).
