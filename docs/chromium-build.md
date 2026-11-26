# Building CEF from source

Date: 2026-11-25. Brick on a CEF compiled from source (macOS 26, Apple Silicon, Xcode 26.0).

The prebuilt CEF from `scripts/fetch-cef.sh` can't be changed, so a few delays in Brick can't be
fixed on our side. One example is the 2 s wait before an extension popup appears. With our own build
we can patch CEF and Chromium. This page covers how to build it, what it costs, which patches we
carry, and which patches are worth doing next.

> **Test build only.** The build is CEF 143 (Chromium 143.0.7499.193), which is older than the
> prebuilt Brick normally ships. It is missing Chromium security fixes since then. Don't use it for
> daily browsing. See [Why CEF 143](#why-cef-143).

## Quick start

```bash
# once per boot: mount the build volume (see "Disk")
hdiutil attach -owners on "/Volumes/Extreme SSD/brick-chromium.sparsebundle"

# first build, or after changing CEF_BRANCH / CEF_COMMIT
scripts/run-cef-build.sh /Volumes/BrickChromium/logs/build.log

# after editing patches only (no git sync)
scripts/run-cef-build.sh /Volumes/BrickChromium/logs/build.log --no-update

# put the result into third_party/cef, then build Brick as usual
scripts/install-cef.sh
scripts/bundle.sh debug
scripts/smoke.sh all chrome

# go back to the prebuilt
scripts/fetch-cef.sh
```

`scripts/run-cef-build.sh` is a thin wrapper around `scripts/build-cef.sh`. It runs the build under `/usr/bin/time`,
keeps the Mac awake with `caffeinate -ims` (the display may still sleep: never use `-d`), and
starts the memory watchdog (see [Memory](#memory)). You can also run `scripts/build-cef.sh` directly.

### Scripts

| Script | What it does |
|---|---|
| `scripts/build-cef.sh [--no-update] [automate flags]` | 1. Sync: depot_tools, CEF and Chromium at the pinned commit, via CEF's `automate-git.py`. 2. Apply `patches/cef/*.patch` in `chromium/src/cef` and `patches/chromium/*.patch` in `chromium/src`. A patch that is already applied is skipped. 3. Build `cefclient` with `autoninja`. 4. Make the minimal binary distribution. |
| `scripts/install-cef.sh [dir]` | Copies the newest `binary_distrib/cef_binary_*_minimal` (or `dir`) into `third_party/cef`. It writes `.cef_version` (`<version>+brick-source`) and `.cef_build` (source path and patch list). |
| `scripts/run-cef-build.sh <log> [args]` | Runs `build-cef.sh` under `time`, `caffeinate -ims` and the watchdog. |
| `scripts/cef-watchdog.sh` | Memory watchdog (see [Memory](#memory)). |
| `scripts/fetch-cef.sh` | Unchanged: restores the prebuilt. |

Settings (environment variables) of `build-cef.sh`: `CEF_ROOT` (default `/Volumes/BrickChromium/cef`),
`CEF_CODE_DIR` (default `$CEF_ROOT/code-$CEF_BRANCH`),
`DEPOT_TOOLS`, `CEF_BRANCH` / `CEF_COMMIT` (the pin), `BUILD_JOBS` (default 6), `GN_DEFINES`
(default `is_official_build=true symbol_level=0`), `KEEP_GOING`.

The build target must be `cefclient`, not `cefsimple`. On macOS `make_distrib.py` copies the
framework out of `cefclient.app`. With only `cefsimple` built, it prints `No Release build files.` and the
distribution has no `Release/` folder.

## Prerequisites

- Xcode 26.0 with the macOS 26.0 SDK (`xcode-select -p` must point at it).
- `git-lfs` (`brew install git-lfs`). Chromium's `third_party/litert` needs it, and the sync fails
  without it. The script checks for it.
- depot_tools is cloned to `/Volumes/BrickChromium/depot_tools`. It must be bootstrapped once
  (`./ensure_bootstrap`, which the script runs); a `luci-auth` error during that step is harmless.
- Run `automate-git.py` with depot_tools' Python 3.11, not Homebrew's. CEF 143's copy imports
  `FancyURLopener`, which newer Pythons removed. The script does this.

## Disk

The internal disk had about 14 GB free, so everything lives on the external SSD. That drive is
exFAT and holds other files, and Chromium needs a case-sensitive-safe, permission-preserving file
system. So the build lives in an **APFS sparse bundle** on the SSD, not on a reformatted drive:

```bash
# created once:
hdiutil create -size 450g -type SPARSEBUNDLE -fs APFS -volname BrickChromium \
  "/Volumes/Extreme SSD/brick-chromium.sparsebundle"
# after each reboot:
hdiutil attach -owners on "/Volumes/Extreme SSD/brick-chromium.sparsebundle"
```

`-owners on` matters: without it, file ownership is ignored and git and the build behave strangely.

Layout on `/Volumes/BrickChromium`:

| Path | What | Size (measured) |
|---|---|---|
| `brick-browser/` | git worktree, branch `chromium-cef-build` | ~1 GB with `.build` |
| `depot_tools/` | depot_tools | 0.9 GB |
| `cef/cache/` | git cache, CIPD and vpython caches (shared by all branches) | 29 GB |
| `cef/code-7499/` | CEF 143 checkout, including build output | 39 GB |
| `cef/code-7499/chromium/src/out/Release_GN_arm64/` | build output | 9.9 GB |
| `cef/code-8127/` | earlier CEF 158 attempt (can be deleted) | 39 GB |
| `logs/` | build logs, `memory.log` | small |
| sparse bundle total on the SSD | | 127 GB (both trees) |

The minimal distribution itself is 309 MB.

There is one checkout per CEF branch (`code-$CEF_BRANCH`). With `--no-chromium-history`, `automate-git.py`
only syncs a new checkout. Pointing an existing one at a new branch leaves stale sub-repos (v8
was missing, so patches failed to apply). Budget about 40 GB per branch, plus the shared 29 GB cache.

## Time (measured)

Times are on this MacBook (Apple Silicon), building to the USB SSD with 6 compile jobs:

| Step | Time |
|---|---|
| First fetch of the git cache (~14 GB) | ~6 min at ~40 MB/s (done once, for the 158 attempt) |
| Sync of CEF 143 with a warm cache, plus CEF's own patches | ~16 min (15:28 to 15:44) |
| GN generation | ~1 min |
| Compile and link, stock (`cefsimple`, ~50,000 steps) | 2 h 29 min (15:44:24 to 18:13:41) |
| Extra for `cefclient` and packaging | 5 min 19 s |
| **Total for a fresh build** | **about 2 h 51 min** |
| Rebuild after the popup patch (one file, framework relink, packaging) | 8 min 52 s and 10 min 22 s |

CPU time for the whole build was about 14 h (`/usr/bin/time` user time).

## Memory

The first attempt ran out of memory and the laptop restarted. Two things used too much:

1. Blink's binding generator starts one Python worker per CPU core
   (`multiprocessing.Pool(cpu_count)`), and siso ran several of these at once: 144 `python3` processes
   used about 24 GB. `patches/chromium/0001-blink-bindings-fewer-workers.patch` caps the pool at 2.
2. siso's default local job count is too high for this machine. `BUILD_JOBS=6` (passed as `autoninja -j`)
   caps it. During the compile, free memory stayed at 78% or more.

Don't set `concurrent_links` in an official build. ThinLTO sizes its link jobs from RAM itself, and
GN asserts if you set it.

`scripts/cef-watchdog.sh` runs alongside the build (`run-cef-build.sh` starts it). It logs
`kern.memorystatus_level` every 5 s to `logs/memory.log`. If free memory stays below 12% for two samples,
it stops only the build's own processes (`siso … Release_GN_arm64` and `build-cef.sh`). Rerun with
`--no-update` to continue where it stopped.

## Why CEF 143

CEF branch numbers are the Chromium build number: 7499 is 143, 8127 is 158. Each Chromium version
requires a specific macOS SDK (`build/config/mac/mac_sdk.gni`, `mac_sdk_official_version`). With Xcode
26.0 installed:

| Chromium | SDK required |
|---|---|
| 143 | 26.0 (builds) |
| 144 | 26.1 |
| 145 to 148 | 26.2 |
| 149 | 26.4 |
| 150 to 156 | 26.5 |
| 158 (Brick's prebuilt) | 27.0 (needs Xcode 27; fails on `isDeviceConfiguredForPasskeys`) |

The decision was to build with the installed Xcode 26 rather than install Xcode 27 or patch 158 down to
an older SDK. So 143 (CEF `143.0.14+gdd46a37`) is the newest that builds. This is a **test build**.
To build what Brick ships, install the Xcode whose SDK `mac_sdk.gni` names, then pin a newer branch.

### Brick changes for CEF 143

Brick is written for 158, and two APIs it uses don't exist in 143. `BKEngine.mm` now guards them with
`CHROME_VERSION_MAJOR` from `include/cef_version.h`. `CEF_API_ADDED` doesn't work here because it is
always true unless `CEF_API_VERSION` is defined.

| API | Added in | On 143 |
|---|---|---|
| `CEF_PERMISSION_TYPE_SENSORS` | 147 | no motion-sensor prompt text; not in the prompted mask |
| `CefRequestContext::ClearHttpCache` | 144 | Clear browsing data leaves the HTTP cache as is |

With the guards, Brick builds against both the source-built 143 and the prebuilt 158 (both checked).

Behavior difference seen in the `extension-popup` scenario: on 143 the extension saw `last=undefined`
where 158 reported the previous URL. Everything else in smoke matched.

## Results

| Build | `smoke.sh all chrome` | `swift test` | extension popup |
|---|---|---|---|
| Prebuilt 158 (baseline) | 17/17 | 39/39 | 2.1 s, 1.95 s; "Timeout of new browser info" |
| Prebuilt 143 | 17/17 | 39/39 | 2.3 s, 2.15 s; 2 timeouts |
| Source 143, stock | 17/17 | 39/39 | 2.2 s, 2.15 s; 2 timeouts (same as prebuilt) |
| Source 143, patched | 17/17 | 39/39 | **0.3 s, 0.20 s; no timeouts** |

## Patches

| Patch | Where | What |
|---|---|---|
| `patches/chromium/0001-blink-bindings-fewer-workers.patch` | `chromium/src` | Caps Blink's binding-generator pool at 2 workers (build memory only, no browser change). |
| `patches/cef/0001-extension-popup-browser-info-timeout.patch` | `chromium/src/cef` | Extension popups no longer wait 2 s. |
| `patches/cef-158/0001-extension-popup-browser-info-timeout.patch` | reference | The same fix for CEF 158 (uses `ENABLE_EXTENSIONS_CORE`; on 158 only `IsExcludedFrameHost` needs the change). Not built. |

### The extension popup patch

When a renderer starts, CEF's `CefBrowserInfoManager::OnGetNewBrowserInfo` waits for the browser that
owns the frame to be created. Chrome's extension popups, side panels and offscreen documents are hosted
by Chrome's `ExtensionHost`, never by a `CefBrowser`. So that browser never arrives, and the renderer
gives up after the 2000 ms timeout ("Timeout of new browser info response"). Then it carries on as an
excluded view anyway.

CEF already posts `CheckExcludedNewBrowserInfoOnUIThread` to answer excluded frames (PDF, print
preview) early. In CEF 143 that check only answers frames that belong to a `CefBrowserInfo`, and
extension frames never do. The 143 patch adds the missing case there: a frame with no `CefBrowserInfo`
whose extension view type is `kExtensionPopup`, `kExtensionSidePanel` or `kOffscreenDocument` gets
the timeout's answer (`CancelNewBrowserInfoResponse`) at once. The renderer ends up in the same state
as after the timeout, minus the 2 s wait. Frames that belong to a `CefBrowser` are not affected.

The first version only added these view types to `IsExcludedFrameHost`. It compiled but changed nothing
on 143, because of the `CefBrowserInfo` condition above. CEF 158 removed that condition from its check
(renamed `CheckNewBrowserInfoOnUIThread`), so the `IsExcludedFrameHost` change is the whole fix
there. That is the shape of the 158 reference patch. It was checked against the 158 source but not
built, because 158 needs the macOS 27 SDK.

## Rebuilding for a new CEF release

CEF security releases land on the same branch (a new commit) or on a new branch with each Chromium
version.

1. Find the release on the CEF builds page or `git ls-remote https://github.com/chromiumembedded/cef`.
   Note the branch (for example `7499`) and the short commit.
2. Check the SDK: open `build/config/mac/mac_sdk.gni` at that Chromium version. If
   `mac_sdk_official_version` is newer than the installed Xcode's SDK, install the matching Xcode
   first.
3. Sync into a **new folder**. With `--no-chromium-history`, `automate-git.py` doesn't re-sync an
   existing checkout, even on the same branch, because the Chromium version changes with each CEF
   release. **New branch:** `CEF_BRANCH=<n> CEF_COMMIT=<commit>` gives a new `code-<n>`. **Same branch,
   new commit:** also set `CEF_CODE_DIR=/Volumes/BrickChromium/cef/code-<n>-<commit>`. Each folder is
   about 40 GB. The 29 GB cache is shared, so a sync takes about 16 minutes, and the compile is a full
   2.5 hours. Delete the old folder when the new build passes.
4. If a patch no longer applies, the script stops at `git apply --3way`. (Before applying, it refreshes git's index, because remounting the volume leaves
   stale stat data that makes `--3way` fail with `does not match index`.) Fix the conflict in the
   checkout, regenerate the patch with `git diff > patches/…`, and rerun with `--no-update`.
   Check the API names the patch uses: for example, 158 renamed `ENABLE_EXTENSIONS` to
   `ENABLE_EXTENSIONS_CORE`.
5. Update the pins in `scripts/build-cef.sh` and the SDK table above. Then run `install-cef.sh`,
   `bundle.sh debug`, `smoke.sh all chrome` and `swift test`, and fill in the results table.
6. Look for new Brick API guards: build Brick and look for compile errors around
   `CHROME_VERSION_MAJOR`.

## Next patches

These are estimates for someone who knows the code, not measurements.

### 1. Extension action buttons without Chrome's hidden toolbar

**Problem.** In Chrome style, extension action buttons and their popups belong to Chrome's toolbar
(`ExtensionsToolbarContainer` in `BrowserView`). Brick hides that toolbar (`CEF_CTT_NONE`) because it
draws its own chrome. Without the toolbar, Chrome has nowhere to anchor a popup, so the action can't be
shown or opened from Brick's UI the way Chrome does it.

**Approach.** Add a small CEF API that lists actions for a browser and returns each one's icon, title,
badge and enabled state, with a change notification. Add a call that runs an action, anchored to a
rect Brick passes in. On the Chromium side this goes through `ExtensionActionManager` / `ToolbarActionsModel`
and `ExtensionActionViewController`. The popup would use `ExtensionPopup::ShowPopup` with an anchor
that doesn't need the toolbar view. That means either a views anchor at Brick's rect, or a small invisible
anchor widget.

**Effort.** About 1 to 2 weeks: 3 to 5 days for the CEF API and translator regeneration
(`tools/translator.sh`), 2 to 4 days for the anchor and popup lifetime (focus, closing on outside click,
resize), and 2 to 3 days for the Brick UI and tests. Each CEF rebase costs about half a day, because the
API touches generated C bindings.

**Cheaper first step.** Brick can already open `chrome-extension://<id>/popup.html` in its own panel
(see [chrome-style-feasibility.md](chrome-style-feasibility.md)). That works for many extensions, but not
for ones that check `chrome.action` popup context or use `openPopup`. The popup patch above makes that
panel open without the 2 s wait.

### 2. Chrome-style browsers as NSViews instead of child windows

**Problem.** A Chrome-style CEF browser lives in its own `NSWindow` (window B), placed as a child window
over Brick's window. That causes focus and first-responder hand-off problems, full screen and Spaces
oddities, no rounded page corners, and no NSView layering for split panes, Peek or overlays.

**Approach.** Chrome style builds a views `Widget` with its own `NativeWidgetMac` and `NSWindow`.
The patch would let CEF host the browser's root `views::View` in an `NSView` that Brick supplies. That
needs a `NativeWidgetMac` variant (or child-widget mode) that attaches the `BridgedContentView` to a
parent `NSView`. Chromium's remote-cocoa split (`NativeWidgetNSWindowBridge` running in the browser
process) assumes it owns a window, and it touches focus, IME, drag and drop, fullscreen, tooltips and
accessibility.

**Effort.** About 4 to 8 weeks, and it is the riskier of the two. It touches `ui/views/cocoa`,
`components/remote_cocoa` and CEF's `ChromeBrowserView` and `CefWindowImpl` paths. A rebase onto each new
Chromium is likely to conflict, at about 1 to 2 days each. Prototype first: get one Chrome-style browser
drawing and taking keyboard input inside a plain `NSView` (about 1 week). Then decide.
