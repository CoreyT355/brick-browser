<p align="center">
  <img src="Resources/Brand/brick-icon-1024.png" width="128" alt="Brick's app icon">
</p>

<h1 align="center">Brick</h1>

<p align="center">
  <b>A Mac browser that keeps your tabs in a sidebar, sorted into Spaces.</b><br>
  Native Swift and AppKit on top of Brick's own build of Chromium. Inspired by Arc.
</p>

<p align="center">
  <a href="https://github.com/CoreyT355/brick-browser/releases/latest"><img alt="Download the latest release" src="https://img.shields.io/github/v/release/CoreyT355/brick-browser?include_prereleases&label=download&color=c2410c"></a>
  <img alt="macOS 14 or later on Apple silicon" src="https://img.shields.io/badge/macOS-14%2B%20%C2%B7%20Apple%20silicon-555">
  <img alt="License: GPLv3" src="https://img.shields.io/badge/license-GPLv3-555">
</p>

## What's inside

- 🗂️ **Sidebar and Spaces.** Tabs live down the side, grouped into Spaces, each with its own colour (and its own profile, if you like).
- 📌 **Pinned tabs, folders and a Today list** that archives tabs you haven't touched, so the sidebar stays tidy.
- ⌨️ **Command bar** (⌘T) for opening, searching and jumping between tabs.
- 🪟 **Split view, Peek and a Little Window** for links you open from other apps.
- 🛡️ **Ad blocking built in** (uBlock Origin's engines) and **Safe Browsing** warnings for phishing and malware sites.
- 🧩 **Chrome extensions** from the Chrome Web Store.
- 🔒 **No accounts, analytics or telemetry.** Your data stays on your Mac.
- 📥 **Import** your Arc spaces or bookmarks from Chrome-family browsers.

## Install

1. Download `Brick.dmg` from the [latest release](https://github.com/CoreyT355/brick-browser/releases/latest).
2. Open it and drag Brick to Applications.
3. Launch it. Builds are signed and notarized, so macOS opens them without complaint.

You'll need a Mac with Apple silicon (M1 or later) and macOS 14 Sonoma or later; Intel Macs aren't supported.
Brick is in **beta** until 1.0, so expect rough edges and keep another browser around. Brick > About Brick shows the
version, build and commit you're running, and Brick > Check for Updates… opens the Releases page.

## Differences from Chrome

Brick runs on Chromium, the open-source part of Chrome, so most sites work as they do in Chrome. What's missing:

- **DRM video:** Netflix, Disney+, Spotify's web player and other services that need Widevine won't play. Use Safari
  or Chrome for those.
- **Google account features:** no signing in to the browser, no sync and no built-in translation. Signing in to
  Google's websites (Gmail, YouTube) works as usual.
- **Passwords:** Brick doesn't save passwords, payment cards or addresses; use a password manager's extension (see
  Browser behavior).
- **Safe Browsing, standard level only:** Brick warns about known phishing, malware and unwanted-software sites
  (see Privacy), but has no Enhanced protection, and downloads aren't checked against Google's malware lists.
- **Updates:** Brick doesn't update itself. Brick > Check for Updates… opens the Releases page. Chromium security
  fixes reach Brick only with a new Brick release, so Brick can lag behind Chrome (see [SECURITY.md](SECURITY.md)).
- **Crash reports:** none are sent, to anyone. If Brick crashes, an issue with the steps helps.

## Architecture

Brick is built in layers, much like Arc: a Swift shell, a narrow engine API, and Chromium underneath.

| Layer | Path | Role |
|---|---|---|
| `Brick` | `Sources/Brick` | Swift app: sidebar tree model, Spaces, command bar, windows, menus |
| `BrickEngine` | `Sources/BrickEngine` | The engine API, `include/BrickEngine.h` (pure Objective-C, our "ADK"). It is implemented inside Chromium itself |
| Chromium changes | `chromium/` | Brick's files added to Chromium (`chromium/src`: the engine in `chrome/browser/brick/brick_engine_mac.mm`, page scripts in `chrome/renderer/brick`) and `apply-brick.py`, which patches a Chromium checkout. Brick's Swift app links the resulting `Chromium Framework.framework` |
| `brick-ubo` | `Native/brick-ubo` | Header-only C++ wrapper that runs uBlock Origin's filtering engines in JavaScriptCore |
| `ubo-engine` | `Native/ubo-engine` | Build inputs for `Resources/Adblock/ubo-engine.js`: adapters that let uBlock Origin's engines (GPLv3) run outside an extension |

## Build

Requirements (to build only; people using Brick.app need nothing): Xcode 16+ (Swift 6 toolchain), macOS 14+, `jq`, Node (for the ad blocker engine bundle; without it the committed `Resources/Adblock/ubo-engine.js` is used), and a Chromium checkout.

**Chromium, once (and after each Chromium update).** Building Chromium needs a full checkout for macOS ([depot_tools](https://chromium.googlesource.com/chromium/tools/depot_tools)): well over 100 GB on disk with a release build, and hours for the first build. Pin the checkout to the version in `chromium/README.md` in `.gclient` (`src.git@159.0.8154.34`), `gclient sync`, and create `out/BrickRelease/args.gn`:

```
is_debug = false
is_component_build = false
symbol_level = 0
target_cpu = "arm64"
proprietary_codecs = true
ffmpeg_branding = "Chrome"
dcheck_always_on = false
generate_about_credits = true
google_api_key = "<your key>"
```

`google_api_key` turns on Safe Browsing: create a key in a Google Cloud project with the Safe Browsing API enabled
(free, non-commercial use) and restrict the key to that API. Keep it out of this repository; without it Brick builds and
runs, just without Safe Browsing warnings.

Then apply Brick's changes and build Chromium:

```bash
python3 -I chromium/apply-brick.py <chromium>/src
```

```bash
BRICK_CHROMIUM_SRC=<chromium>/src chromium/compile-brick.sh chrome
```

`apply-brick.py` can run again at any time; it exits non-zero naming any anchor it couldn't find, which is the first thing to fix after a Chromium update. `compile-brick.sh` copies `chromium/src` into the checkout before building, so edit Brick's Chromium files in this repository and rebuild with it. Point the scripts at your checkout with `BRICK_CHROMIUM_SRC=<chromium>/src` (otherwise they assume `/Volumes/BrickChromium/chromium/src`), and put depot_tools on `PATH` or set `BRICK_DEPOT_TOOLS`. `scripts/bundle.sh` and `scripts/release.sh` also take the Chromium output folder as their first argument.

**Brick.** Builds Brick's Swift app against that Chromium and assembles `build/Brick.app` (a debug build with the smoke harness; `BRICK_APP_NAME=BrickDev` names it `build/BrickDev.app` instead):

```bash
scripts/bundle.sh
```

```bash
open build/Brick.app
```

To bump uBlock Origin: `scripts/fetch-ubo.sh <release-tag>`, then rebuild. To see logs, run `build/Brick.app/Contents/MacOS/Brick` directly.

### Unit tests

```bash
swift test
```

Brick's logic and model, without windows and without running Chromium (a few seconds; `Tests/BrickEngineStubs` stands in for the engine classes, which live inside Chromium's framework). Building the tests still links against Chromium Framework, so it needs your Chromium build: `BRICK_CHROMIUM_FRAMEWORKS` names its `Chromium.app/Contents/Frameworks` folder when it isn't in the default place. The tests cover gestures, layout, URL and search handling, history, importers, the sidebar store's tree operations, and `Tests/BrickTests/Fixtures/saved`. Those are State.json, History.json, Boosts.json, Downloads.json and Air Traffic rules as published builds write them. Every build must still read them, or people lose their sidebar, history or boosts on update. Never regenerate them to make a test pass: when a saved format changes, add a new fixture and keep the old ones passing.

### Smoke tests

`scripts/smoke.sh` launches a separate copy of `build/Brick.app` (or the app `BRICK_APP` names) with a throwaway data folder under `build/smoke/` (your real profile is never touched), runs a scripted scenario and prints what it checked. Run every scenario before a release:

```bash
scripts/smoke.sh all
```

Keep the screen unlocked and awake while smoke tests or measurements run: macOS stops drawing windows on a locked screen, so pages get no frames and `swipe` fails.

Single scenarios: `basic`, `focus`, `overlays`, `split`, `peek`, `peek-esc`, `little`, `extensions`, `extension-popup`, `eyedropper`, `collapsed`, `swipe`, `space-swipe`, `memory-saver`, `credentials`, `viewport`, `drag-areas`, `cookies-set` / `cookies-check`, `engine-features`, `auth-dialog`, `background-tabs`, e.g. `scripts/smoke.sh space-swipe`. A scenario passes when it prints `[smoke] done` and leaves no crash behind: smoke.sh also fails a run when a page process died (`[brick-crash]` in the log), when macOS wrote a crash report for the test copy or one of its helpers, or when Brick didn't quit within 15 s. `extension-popup` loads the test extension in `Tests/SmokeExtension` (pinned beforehand) and clicks its button the way the sidebar does: its popup must open. `eyedropper` opens the page EyeDropper API (colour pickers use it) and cancels the system colour sampler a moment later. `engine-features` checks a page dialog and a permission request as Brick's sheets, page capture, a download and DevTools in a window of its own; `auth-dialog` an HTTP sign-in dialog; `background-tabs` that a tab you switched away from stops drawing. `crash-check` crashes a page on purpose, so it must fail; it checks the crash detection itself and isn't part of `all`.

`safe-browsing` (not part of `all`; needs `google_api_key`) waits for the Safe Browsing lists, which Chromium first
downloads 1–5 minutes after launch, then checks that Google's test phishing and malware pages get the warning page:
`BRICK_SMOKE_TIMEOUT=420 scripts/smoke.sh safe-browsing`.

Release builds have no smoke harness, so test the optimized, signed build by hand (launch it, load a few sites, check ad blocking, a private window and the About panel).

`scripts/soak.sh` runs the `soak` scenario: 10 rounds, about 6 minutes, `BRICK_SOAK_ROUNDS` for more. Each round opens four pages, splits and separates two, Peeks, switches spaces, sleeps and reloads a tab, opens and closes a private window, and closes the round's tabs. The script measures memory and processes after each round, and fails on a crash, or on more than 35% memory growth or more than two extra processes since round 2.

`scripts/check-plist.sh [Brick.app]` checks that every privacy purpose string Chromium may need is in Info.plist, along with the camera, microphone and location entitlements. A page asking for a permission without one crashes Brick at once. `bundle.sh` runs it on every build, and `release.sh` on the signed app.

`scripts/measure-memory.sh` runs the `memory` scenario (a test copy opens six real sites one by one) and prints the total memory footprint of Brick's processes after each site, as Activity Monitor counts it.

## Keyboard

| Keys | Action |
|---|---|
| ⌘T / ⌘L | Command bar: new tab / edit current URL |
| ⌘N / ⇧⌘N | New window / new private window |
| ⌘W / ⇧⌘W | Close tab (Today tabs are archived; pinned tabs unload and reset) / close window |
| ⇧⌘T | Reopen closed tab |
| ⌘D | Pin / unpin |
| ⌘S | Toggle sidebar |
| ⌃1…9 / ⌃⌘N | Switch Space / new Space |
| ⌥⌘↑ / ⌥⌘↓, ⌃⇥ / ⌃⇧⇥, ⇧⌘] / ⇧⌘[ | Next / previous tab |
| ⌃⇧= / ⌃⇧- | Add split pane / remove pane |
| ⌘[ ⌘] ⌘R / ⇧⌘R | Back, forward, reload / hard reload |
| ⌘+ ⌘- ⌘0 | Zoom in, out, actual size |
| ⇧⌘C / ⌥⇧⌘C | Copy URL / copy URL as Markdown |
| ⇧⌘2 | Capture (screenshot) |
| ⇧⌘L | Library |
| ⌥⌘I | DevTools |
| ⌘F / ⌘G / ⇧⌘G | Find in page, next, previous |

## Trackpad and sidebar

- **Two-finger swipe over a page:** back / forward, when the page can't scroll further that way.
- **Two-finger swipe over the sidebar:** previous / next Space, whether the sidebar is docked or shown from the edge.
- **Collapsed sidebar (⌘S):** move the pointer to the window's sidebar edge (or just past it) to show the sidebar over the page; it hides again when the pointer leaves. ⌘S while it shows docks it. With the sidebar collapsed, drag the window by any margin around the page.
- **Favorites** (the tiles above a Space's tabs): right-click a tab › Add to Favorites; right-click a favorite › Remove from Favorites.

## Browser behavior

- **Search:** text that isn't an address goes to DuckDuckGo by default; Settings > General > Search engine switches to Google or a custom engine (a URL with `%s` where the search terms go).
- **Split view:** select a tab, ⌘- or ⇧-click a second one, then right-click › Open in Split View (or right-click any tab › Open in Split View with Current Tab). Right-click the split › Separate Tabs (or Tabs › Separate Split) puts them back.
- **Popups:** pages can't open windows or tabs without a user gesture. `target=_blank` and `window.open(url)` open a sidebar tab. `window.open(url, name, "width=…")` opens as a sidebar tab too, with `window.opener` still working, so sign-in flows ("Sign in with …") complete.
- **Permissions:** location, notifications, clipboard, camera, microphone and similar ask with a native sheet. "Remember until I quit Brick" is session-only (Settings > Permissions lists and forgets them). Screen sharing is left to Chrome's own source picker (not yet tested).
- **Passwords:** Brick doesn't store passwords, payment cards or addresses. Chrome's own password saving and autofill are switched off in every profile, and switched straight back off if anything (Chrome's settings page, an extension) turns them on. The `credentials` smoke scenario, part of `smoke.sh all`, checks this. Use a password manager's extension instead (1Password, Bitwarden). Apple's iCloud Passwords can't work: macOS only lets browsers Apple recognises start its helper app (see [docs/testing-apple-passwords.md](docs/testing-apple-passwords.md)).
- **Memory saver:** a tab no window has shown for an hour (Settings > General > Unload background tabs after) closes its page and stays in the sidebar, asleep; clicking it reloads its current page. Tabs playing sound or video, or with text you've typed into a field (until the page navigates), stay loaded.
- **Downloads:** saved to `~/Downloads` without a dialog (names are sanitised; duplicates get ` (1)`, ` (2)`…), and the Dock's Downloads stack bounces.
- **JavaScript dialogs:** `alert`, `confirm`, `prompt` and "leave this page?" use native sheets.
- **Dev keychain:** debug builds set `BrickMockKeychain` so Chromium keeps its cookie key in memory. Without it macOS asks for "Chromium Safe Storage" access after every rebuild (new ad-hoc signature) and the network process blocks until you click Allow. Release builds use the real keychain.

## Ad Blocker

Brick runs **uBlock Origin's own filtering engines** (parser, network, cosmetic and scriptlet engines, GPLv3) rather than a re-implementation, so it follows the same filter syntax and uAssets scriptlets (including YouTube's) as uBlock Origin. They are bundled into `Resources/Adblock/ubo-engine.js` and run in JavaScriptCore.

- **Network blocking:** every subresource request is checked against uBlock's network engine (about 0.02 ms per request) and cancelled on a match, in a proxy in front of each page's loader factory, on a sequence of its own.
- **Cosmetic filtering and scriptlets:** the browser process pushes the engine bundle and a snapshot of the cosmetic and scriptlet rules to each (sandboxed) renderer over a Mojo channel. The renderer restores it in its own JavaScriptCore (interpreter-only, since sandboxed processes can't map JIT memory) and, when a page's JS context is created (before any page script runs), evaluates the page script: scriptlets, site-specific hiding CSS and a class/id surveyor for generic rules.
- **Lists:** EasyList, EasyPrivacy and the uAssets community lists are **downloaded at runtime** from their publishers (nothing is bundled) and refreshed every 4 days. They are compiled once per download into `compiled.dat`. The uAssets lists are marked trusted, as uBlock does.
- **Per-site toggle:** the shield next to the URL pill shows the blocked count and toggles blocking per site or globally.
- **Licenses:** Brick is GPLv3 (`LICENSE`) because it includes uBlock Origin's code. `Resources/Licenses/` (third-party notices and the GPLv3 text) is copied into `Brick.app/Contents/Resources/Licenses` along with Chromium's own credits, `CHROMIUM-CREDITS.html`. This also means Brick is distributed outside the Mac App Store (Developer ID + notarization).
- Debug: run with `BRICK_ADBLOCK_DEBUG=1` to log blocked requests and per-frame page scripts to stderr.
- **Procedural filters and redirects:** `:has-text()`, `:upward()` and similar run through uBlock's own procedural filterer in the page, and `$redirect` filters are answered with uBlock's stub resources (`Resources/Adblock/ubo-resources.json`).
- **Query-parameter stripping:** `$removeparam` filters remove tracking parameters from requests before they are sent, using uBlock's own logic.
- **Not implemented yet:** HTML filtering and response-header filtering. See docs/html-filtering-feasibility.md.

## Extensions

Brick runs Chrome extensions with Chrome's own extension system. Every page is a view in Brick's window (the revealed sidebar, find bar, toasts and Peek are drawn by Brick in a transparent window above it); Chrome's own browser windows stay hidden.

- **Installing:** Extensions > Chrome Web Store opens the store in a tab, and Extensions > Manage Extensions… opens `chrome://extensions` (also in the command bar). Load unpacked extensions from there too.
- **Using them:** as in Arc, up to three pinned extensions appear at the end of the address bar in the sidebar, next to an Extensions button (puzzle piece) that opens `chrome://extensions`. Pin or unpin an extension on its Details page there ("Pin to toolbar"). Clicking an extension opens its popup at the top right of the page. Chrome's own toolbar is never shown. Settings > General > Extensions turns the buttons off (for tabs opened afterwards).
- **Pages extensions open** (welcome pages, `chrome.tabs.create`) become sidebar tabs instead of separate Chrome windows.
- **Profiles and private windows:** extensions are installed per profile (each space with its own profile has its own set) and don't run in private windows.
- **Chrome Web Store:** the store's buttons read "Add to Brick", and its "Switch to Chrome?" prompts are hidden.
- Brick's built-in ad blocker keeps working alongside content-blocking extensions.

## Privacy

Brick has no accounts, analytics, telemetry or crash reporting. Everything is stored locally in
`~/Library/Application Support/Brick/`:

- `State.json` – spaces, tabs, pinned tabs, folders (plain JSON)
- `History.json` – visited URLs, titles, visit counts (plain JSON)
- `Chromium/` – cookies, cache, site storage and extensions, per profile
- `Chromium (earlier engine)/` – only after updating from a build before the switch to Brick's own Chromium: the
  earlier engine's cookies and site data, set aside rather than deleted. Brick doesn't use it; delete it when you like.
- `Adblock/`, `Captures/` – filter lists and screenshots

Network traffic beyond the sites you visit: filter-list downloads from `easylist.to` and
`ublockorigin.github.io` (when the saved lists are older than 4 days, checked at launch and every 6 hours; they see your IP and a `Brick` user agent), and
your search queries go to the chosen search engine. [Google Safe Browsing](https://safebrowsing.google.com) warns
about phishing and malware sites: Brick downloads Google's lists of unsafe-site hash prefixes, and only when a page
matches one does it ask Google for the full hashes (Google sees your IP and that short prefix, not the address).
Chromium's other background services (component updates, domain reliability, pings, phishing-detection uploads,
crash upload, sync, autofill form lookups) are switched off.

Controls: **New Private Window** (⌘⇧N) keeps nothing on disk. **History > Clear Browsing Data…** removes
history, cookies, cache and certificate exceptions in every profile (it does not clear localStorage or
IndexedDB; deleting a profile does). **History > Clear History…** removes history only.

## Disclaimer, credits and licenses

Copyright (C) 2026 Corey Tess. Brick is free software under the GPLv3 ([LICENSE](LICENSE)). It is provided **as is, without warranty
or support**. A browser is a security-sensitive program and Brick's security updates are best-effort;
use it accordingly. It is not affiliated with or endorsed by Google, the Chromium project or The
Browser Company (Arc); those names are used only to describe compatibility.

Built on [Chromium](https://www.chromium.org) (BSD), with Brick's changes in `chromium/`. Ad blocking uses
[uBlock Origin](https://github.com/gorhill/uBlock)'s engines (GPLv3). Full notices ship in the app under
`Contents/Resources/Licenses` (`THIRD_PARTY_NOTICES.md`, `CHROMIUM-CREDITS.html`, `GPLv3.txt`). The GPLv3 requires the complete source to be
available to everyone you give a build to; this repository is that source, including Brick's changes to
Chromium in `chromium/`.

Report security problems as described in [SECURITY.md](SECURITY.md).

## Release

`scripts/release.sh [chromium-out-dir]` builds a release app (`build/Brick.app`, from a release Chromium build: `is_debug=false`, `is_component_build=false`), re-signs it inside-out with the hardened runtime (Chromium's helpers, libraries and tools, then the framework and the app; entitlements in `Resources/Entitlements/`), notarizes and staples it, and writes `build/Brick.dmg` (`scripts/make-dmg.sh`). It refuses a build without Chromium's real credits (`generate_about_credits = true`). The disk image opens as an installer window (Brick, an arrow, the Applications shortcut): [dmgbuild](https://github.com/dmgbuild/dmgbuild) lays it out from `scripts/dmg-settings.py` over a background drawn by `scripts/make-dmg-background.swift`. The first release installs dmgbuild into `build/dmgbuild-venv` (needs Python 3 and network access once).

One-time setup:

1. Install a **Developer ID Application** certificate in your login keychain.
2. Store notarization credentials: `xcrun notarytool store-credentials brick-notary --apple-id <id> --team-id <team>` (it asks for an app-specific password).

Then:

```bash
BRICK_SIGN_IDENTITY="Developer ID Application: Your Name (TEAMID)" BRICK_NOTARY_PROFILE=brick-notary scripts/release.sh
```

`--dry-run` builds the app, then prints the signing and packaging commands without running them. `BRICK_SIGN_IDENTITY=-` signs ad hoc and skips notarization, which is enough to test the packaging. Without `BRICK_NOTARY_PROFILE` it signs but doesn't notarize; notarize the disk image afterwards with `xcrun notarytool submit build/Brick.dmg --keychain-profile brick-notary --wait` and `xcrun stapler staple build/Brick.dmg` (in a terminal that can reach the keychain profile).

## Maintaining Brick

Chromium ships security fixes roughly weekly and a new stable about every 4 weeks, so check at least monthly and promptly after a Chrome security release (https://chromereleases.googleblog.com).

1. Check the current stable version at https://chromiumdash.appspot.com/releases?platform=Mac.

2. Update Chromium: set the new version in `.gclient` (`src.git@<version>`), `gclient sync`, run `chromium/apply-brick.py` and fix any anchor it reports missing (Chromium moved that code), then build with `chromium/compile-brick.sh` and port Brick's files in `chromium/src` to whatever APIs changed. Update the version in `chromium/README.md` and in the patch script's docstring.

3. Test:
   - Run `swift test`.
   - Build with `scripts/bundle.sh`, then run `scripts/smoke.sh all` and `scripts/soak.sh`.

   Then build the release (step 6) and launch that `build/Brick.app` once: load a few sites, and check ad blocking, a private window and the About panel. Quit it afterwards.
4. Bump the user-facing version, `CFBundleShortVersionString` in `Resources/Info.plist` (e.g. 0.1.1), when the release deserves one, and commit it. The build number is automatic: `scripts/bundle.sh` stamps the commit count as `CFBundleVersion`, plus the commit (`-dirty` with uncommitted changes) and build time, all shown in About.
5. Record what changed: add entries under **Unreleased** in [CHANGELOG.md](CHANGELOG.md) as changes land (Added / Changed / Fixed / Removed / Security, written for people using Brick). At release time, with everything else committed, stamp it and commit the changelog on its own; the build number is the commit count, so the stamp predicts it as the next commit:

   ```bash
   scripts/changelog-release.sh stamp
   ```

   ```bash
   git commit -m "Changelog for build N" CHANGELOG.md
   ```

6. Release a signed, notarized DMG, then verify it:

   ```bash
   BRICK_SIGN_IDENTITY="Developer ID Application: Your Name (TEAMID)" BRICK_NOTARY_PROFILE=brick-notary scripts/release.sh
   spctl -a -vv build/Brick.app
   ```

7. Publish on GitHub: push, then create a release tagged with the version and build, attaching the DMG, with the build's changelog section as its notes (GPLv3: the source for each published DMG must stay available, which the tag does):

   ```bash
   P="$PWD/build/Brick.app/Contents/Info.plist"; B=$(defaults read "$P" CFBundleVersion); C=$(defaults read "$P" BrickCommit); V=$(defaults read "$P" CFBundleShortVersionString); CH=$(defaults read "$P" BrickReleaseChannel 2>/dev/null); scripts/changelog-release.sh notes "$B" > build/notes.md && gh release create "v$V-build.$B" build/Brick.dmg --target "$(git rev-parse "$C")" --title "Brick $V${CH:+ $CH} ($B)" --notes-file build/notes.md --latest
   ```

   While `BrickReleaseChannel` in `Resources/Info.plist` is `beta`, the title says beta; empty that key at 1.0. Releases are not marked as GitHub pre-releases: every build is a beta, and GitHub never makes a pre-release "Latest", which would break `…/releases/latest` and the direct download link `…/releases/latest/download/Brick.dmg`. Use the pre-release flag only for a beta channel next to a stable one. The tag is `v<version>-build.<build>` on the commit the DMG was built from (GitHub needs its full hash). Brick > Check for Updates… opens the Releases page (`BrickReleasesURL` in `Resources/Info.plist`).

## Known gaps / next steps

- **Sandbox is on** (Chrome's own sandbox for renderers, GPU and utility processes), which is why renderers get adblock state over Mojo instead of reading files.
- **No release smoke build:** release builds have no smoke harness, so test the optimized, signed build by hand. Screen sharing is untested.
- **Overlay window:** Brick still draws the find bar, toasts, Peek and the revealed sidebar in a transparent child window above the page, as it did when pages were separate windows. With pages now views in Brick's window, they could move into the window itself.
- **Diagnosing trackpad gestures:** `defaults write dev.brick.Brick BrickGestureDebug -bool YES`, relaunch, then `log show --last 5m --predicate 'category == "gesture"'` shows each swipe Brick received and why it was used or ignored. `defaults delete dev.brick.Brick BrickGestureDebug` turns it off.
