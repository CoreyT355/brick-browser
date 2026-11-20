# Brick

A Mac browser in the spirit of Arc: vertical sidebar, Spaces, pinned tabs with a
Today list that auto-archives, a command bar, and a little window for links from
other apps. It's built as a native Swift/AppKit shell over **CEF** (Chromium
Embedded Framework).

The architecture follows the Arc teardown in [docs/arc-teardown.md](docs/arc-teardown.md):

| Layer | Path | Role |
|---|---|---|
| `Brick` | `Sources/Brick` | Swift app: sidebar tree model, Spaces, command bar, windows, menus |
| `BrickEngine` | `Sources/BrickEngine` | ObjC++ facade over CEF (our "ADK"). `include/BrickEngine.h` is the whole engine API |
| `CEFWrapper` | `third_party/cef/libcef_dll` | CEF's C++ wrapper, compiled by SwiftPM (no CMake needed) |
| `BrickHelper` | `Sources/BrickHelper` | Chromium sub-process executable, copied into 5 helper apps; renderers also run cosmetic filtering |
| `brick-adblock` | `Native/brick-adblock` | Rust static lib: C API over Brave's adblock-rust (MPL-2.0) |

## Build

Requirements (to build only; people using Brick.app need nothing): Xcode 16+ (Swift 6 toolchain), macOS 14+, `jq`, Rust (`brew install rust`).

```bash
scripts/fetch-cef.sh
```

```bash
scripts/bundle.sh
```

To bump the bundled scriptlets (needs Node): `scripts/update-scriptlets.sh [release-tag]`.

```bash
open build/Brick.app
```

`fetch-cef.sh` downloads the latest stable CEF *minimal* distribution for your
architecture from `cef-builds.spotifycdn.com` (roughly 150–250 MB), checks its
SHA-1 and unpacks it to `third_party/cef`. Pass a `cef_version` to pin a build.

To see logs, run `build/Brick.app/Contents/MacOS/Brick` directly.

## Keyboard

| Keys | Action |
|---|---|
| ⌘T / ⌘L | Command bar: new tab / edit current URL |
| ⌘W | Close tab (Today tabs are archived; pinned tabs unload and reset) |
| ⌘D | Pin / unpin |
| ⌘S | Toggle sidebar |
| ⌃1…9 | Switch Space |
| ⌥⌘↑ / ⌥⌘↓ | Previous / next tab |
| ⌘[ ⌘] ⌘R | Back, forward, reload |
| ⇧⌘C | Copy URL |
| ⌥⌘I | DevTools |
| ⌘F / ⌘G / ⇧⌘G | Find in page, next, previous |

## Browser behavior

- **Popups:** pages can't open windows or tabs without a user gesture. `target=_blank` and `window.open(url)` open a sidebar tab. `window.open(url, name, "width=…")` opens a real popup window so `window.opener` works (OAuth / "Sign in with …").
- **Permissions:** location, notifications, clipboard, camera, microphone and similar ask with a native sheet. "Remember until I quit Brick" is session-only (there is no settings UI to undo a stored choice yet). Screen sharing is refused.
- **Downloads:** saved to `~/Downloads` without a dialog (names are sanitised; duplicates get ` (2)`), and the Dock's Downloads stack bounces.
- **JavaScript dialogs:** `alert`, `confirm`, `prompt` and "leave this page?" use native sheets.
- **Dev keychain:** debug builds set `BrickMockKeychain` so Chromium keeps its cookie key in memory. Without it macOS asks for "Chromium Safe Storage" access after every rebuild (new ad-hoc signature) and the network process blocks until you click Allow. Release builds use the real keychain.

## Ad Blocker

- **Network blocking:** every subresource request is checked on CEF's IO thread (`OnBeforeResourceLoad`) and cancelled on a match.
- **Cosmetic filtering:** the browser process pushes the compiled engine to each (sandboxed) renderer over IPC, and when a page's JS context is created (before any page script runs), injects site-specific hiding CSS and resolves generic class/id rules as elements appear.
- **Lists:** EasyList, EasyPrivacy and the uAssets community lists are **downloaded at runtime** from their publishers (nothing is bundled) and refreshed every 4 days. The uAssets lists are marked trusted, as uBlock-style blockers do.
- **Per-site toggle:** the shield next to the URL pill shows the blocked count and toggles blocking per site or globally.
- **Scriptlets (`##+js(...)`)** handle YouTube ads and anti-adblock walls. The scriptlet library (GPLv3, © Raymond Hill and contributors) is **bundled** as `Resources/Adblock/scriptlets.json`, converted verbatim from a pinned upstream release by `scripts/update-scriptlets.sh`. At runtime it's merged with Brave's extra resources into `resources.json`. Trusted-only scriptlets run only for the uAssets lists.
- **Licenses:** `Resources/Licenses/` (third-party notices, the GPLv3 text, and a pointer to the exact scriptlet source) is copied into `Brick.app/Contents/Resources/Licenses` along with CEF's `CREDITS.html`.
- Debug: `cargo run --release --example probe -- <url> [class…]` (in `Native/brick-adblock`) queries the saved engine.

## Brand

`Resources/Brand/`: `brick-icon.svg` (source of truth) → `AppIcon.icns` and `brick-icon-1024.png`; `favicon.svg`, `favicon.ico` (16/32/48) and `favicon-32.png` for Brick's own pages or website.

## State

- `~/Library/Application Support/Brick/State.json` holds the sidebar tree, Spaces, favorites and archive.
- `~/Library/Application Support/Brick/Chromium/` holds the Chromium profile (cookies, cache, storage).
- `~/Library/Application Support/Brick/Adblock/` holds downloaded lists, the compiled `engine.dat`, `resources.json` and `disabled-hosts.txt` (the browser process reads these and pushes the state to renderers, which can't read disk).

## Known gaps / next steps

- **Sandbox is on** (renderers, GPU and utility helpers initialise it via `CefScopedSandboxContext`), which is why renderers get adblock state over IPC instead of reading files. A release build still needs Developer ID signing and notarization.
- **Release builds need `rustup`, not Homebrew's Rust.** Homebrew's prebuilt Rust standard library targets macOS 26 (the linker warns about it), so a Brew-built Brick may not launch on macOS 14/15. rustup's std targets macOS 11.
- **Stored permission choices** can't be reviewed or reset yet (see Permissions above).
- **Chrome extensions:** CEF's Chrome runtime can load extensions, but there is no UI for them yet.
- **Split view:** the model supports adding it as another `SidebarItem.Kind`; the UI isn't built.
- **History and omnibox suggestions:** the command bar only searches open and pinned tabs.
- **Signing:** builds are ad-hoc signed. Distribution needs a Developer ID, hardened runtime and notarization.
