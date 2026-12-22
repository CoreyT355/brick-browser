# Changelog

What changed in each published build of Brick. Brick is in **beta** until 1.0. Builds are numbered by commit count and released on
[GitHub](https://github.com/CoreyT355/brick-browser/releases) as `v<version>-build.<build>`; Brick › About Brick
shows the version, build and commit you're running.

Add entries under **Unreleased** as changes land. At release time, `scripts/changelog-release.sh` turns
Unreleased into the new build's section, and the GitHub release takes its notes from that section
(see "Maintaining Brick" in the README).

Sections: **Added**, **Changed**, **Fixed**, **Removed**, **Security**.

## Unreleased

## Build 175 — 0.2.9 — 2026-12-22

### Fixed
- Typing in the ⌘T / ⌘L bar no longer lags when you have a lot of history (an Arc or Chrome import, say). History
  is searched about ten times faster and away from your typing, once per key instead of three or four times.

## Build 172 — 0.2.8 — 2026-12-14

### Added
- A new Brick opens on a Welcome tab that explains what works differently: pinned and Today tabs, ⌘T, spaces,
  favorites, split view, Peek and the Archive. Its buttons open Import and Settings. It sits in Today, so it is
  archived like any other tab.

### Changed
- Each space's sidebar labels its two sections, "Pinned" and "Today". Hover over a label to see what it means,
  including how long Today tabs stay before they're archived.

### Fixed
- Right-clicking (or two-finger tapping) on a web page shows the menu again: Open Link in New Tab, Copy Link
  Address, Copy, Inspect and the rest. It had stopped appearing on every page.

## Build 168 — 0.2.7 — 2026-12-10

### Added
- Videos pick up where you left off. When a page with a video of a minute or more opens again (after quitting
  Brick, a crash, a reload or a sleeping tab waking up), the video jumps back to a few seconds before where you
  stopped (for a tab reopened at launch, once you press play). It works on any site, YouTube and Dropout included.
  Finished videos start over, and links to a set time (YouTube's `t=`) still win. Turn it off in Settings › General › "Resume videos where you left off".

### Changed
- The new tab bar (⌘T, and ⌘L to edit the address) works like Arc's. Before you type it lists your recent tabs.
  Typing the start of a site you've visited completes it in place ("yo" → youtube.com), so Return goes straight
  there; keep typing to replace it, or press Delete to search for what you typed. Search suggestions from your search
  engine appear as you type (DuckDuckGo or Google, sent without cookies; turn them off in Settings › General). Rows
  show site icons and follow the pointer, and the bar grows and shrinks with its results.
- Editing a space opens a window centered over the browser instead of a small popover, with a live preview of how
  the space will look, a larger emoji grid, an "Any emoji" field, and named colour swatches. Cancel (or Escape)
  puts everything back.

### Fixed
- Custom colours and emoji picked from the macOS colour and Emoji & Symbols panels now apply to the space. Before,
  the editor closed as soon as one of those panels opened, so the pick was lost.

## Build 164 — 0.2.6 — 2026-12-07

### Added
- Importing from Arc now brings each space's icon and colours, pinned split views, and Arc's browsing history (an
  option in the Import window, on by default). Arc's files are only read, never changed.
- A new Import window: pick a browser from cards with its own icon, preview Arc spaces with their colours and a
  live count of what will come in, and see a summary of everything added when it's done.
- The installer disk image has its own icon: a drive with Brick on the front.
- The sidebar can be resized: drag its inner edge (200–420 points wide). Double-click the edge to go back to the
  standard width. Every window uses the same width, and Brick remembers it.

### Fixed
- With many spaces, the sidebar no longer gets cut off at both edges. The space buttons at the bottom now scroll
  sideways when they don't all fit.

## Build 158 — 0.2.5 — 2026-12-03

### Fixed
- Swiping with two fingers to go back or forward now changes the page as soon as you lift your fingers. Before, it
  waited until the scrolling had coasted to a stop, which could take a second or more.
- Dragging the window's edges or corners now always resizes the window. Before, a drag just inside an edge could
  move the window instead, even though the resize pointer was showing.

## Build 154 — 0.2.4 — 2026-12-03

### Fixed
- Full-screen video (double-clicking a YouTube video, or a player's full-screen button) now fills the screen in
  Brick. Before, it opened a bare Chrome window. Press Esc to leave full screen.
- With the sidebar collapsed, the sidebar that slides out now hides again when you move the pointer away. Before,
  it could stay open, for example after an extension was added or after dragging a tab.
- With the sidebar collapsed, the close and minimize buttons on the sidebar that slides out now work again.

## Build 150 — 0.2.3 — 2026-12-01

### Fixed
- With the sidebar collapsed, the close and minimize buttons on the sidebar that slides out now work. Before,
  clicking them only made the Mac beep.

## Build 146 — 0.2.2 — 2026-12-01

### Fixed
- After you install an extension, the confirmation that it was added now appears over the page at a normal size.
  Before, it showed up tiny and partly off the left edge of the screen.

## Build 141 — 0.2.1 — 2026-11-30

### Security
- Google Safe Browsing: Brick warns before opening known phishing and malware sites, the way Chrome does. It
  downloads Google's lists of unsafe-site hash prefixes and only asks Google about a page when it matches one
  (Google sees your IP and a short hash prefix, never the address).

## Build 137 — 0.2.0 — 2026-11-29

### Added
- Memory saver: a tab you haven't looked at for an hour unloads its page and stays in the sidebar, asleep, until you
  click it. Tabs playing sound or video, or with text you've typed, stay loaded. Settings > General > Unload
  background tabs after (30 minutes to 4 hours, or never).
- Continuity Camera: sites can use an iPhone as a camera.
- More of the window moves it: every margin around the page (top, sides and bottom) with the sidebar shown, and
  the blank part of the space name row (it still opens Edit Space on a double-click). The outer edges still resize.

### Changed
- Brick now runs on its own build of Chromium (159) instead of the Chromium Embedded Framework. Pages, extensions
  and Brick's own windows work as before, with about a third less CPU use.
- **You'll need to sign in to sites again and reinstall extensions:** logins, cookies, site data and extensions
  from earlier builds aren't carried over. Your sidebar, spaces, history, boosts and downloads list are kept. The
  earlier data is set aside, not deleted, in `~/Library/Application Support/Brick/Chromium (earlier engine)`;
  delete that folder once you no longer need it.
- Popups a site opens with `window.open` (sign-in windows, for example) open as sidebar tabs; signing in still
  works.
- macOS explains why Brick asks for access to the Downloads folder, and declares location access the way newer
  macOS versions check it.
- About 75 MB less memory: Chrome's hidden address bar no longer keeps its suggestion popup loaded in a page process
  of its own.
- Brick is labelled beta until 1.0: About Brick reads "Brick 0.1.0 beta (build)", and releases are titled
  "Brick 0.1.0 beta (build)".

- Clicking an extension in the sidebar finds Chrome's matching button by name anywhere in Chrome's hidden toolbar,
  and waits longer for it to appear. When an extension's popup doesn't open, Brick says why in the system log
  (Console, subsystem dev.brick.Brick, category extensions).

### Fixed
- The empty part of the sidebar's top row (between the sidebar button and back/forward/reload) didn't move the window.
- Collapsing or showing the sidebar while Brick's window was covered or the display was asleep could leave the
  animation unfinished, so the sidebar didn't appear from the screen edge until the window was seen again.

### Removed
- The classic engine (Settings > General > Engine): there is only one engine now, and it supports extensions.

### Security
- Brick no longer offers to save passwords, payment cards or addresses: Chrome's built-in password manager and
  autofill are off in every profile, and stay off if Chrome's settings page or an extension switches them on. Use
  a password manager's extension (1Password, Bitwarden). Apple's iCloud Passwords extension can't work in Brick:
  macOS lets only browsers Apple recognises start its helper app.

## Build 112 — 0.1.0 — 2026-11-24

### Added
- Right-click menu for a space on empty sidebar space, on the space's name and on its icon in the sidebar footer:
  New Tab, New Folder, Clear Today, Edit Space…, New Space and Delete Space….

### Changed
- Delete Space now asks for confirmation before it closes and removes the space's tabs and folders.
- Installer window in Brick's colors: violet gradient with a faint brick wall, the icons on frosted-glass cards,
  centered.

### Fixed
- The New Folder button that appears over a space's name no longer shifts the sidebar down.

## Build 107 — 0.1.0 — 2026-11-24

First published build.

### Added
- Arc-style browser on CEF (Chrome style): sidebar with Spaces, favorites, pinned tabs and folders, a Today list
  that auto-archives, command bar, split view, Peek and the little window for links from other apps.
- Built-in ad blocking with uBlock Origin's engines.
- Chrome extensions: up to three pinned extensions in the sidebar's address bar, with an Extensions button, and
  "Add to Brick" on the Chrome Web Store.
- Two-finger swipe: back / forward over pages; previous / next Space over the sidebar, docked or shown from the
  edge.
- Search with DuckDuckGo by default, or Google or a custom engine.
- About Brick shows the build number and commit; Check for Updates opens the Releases page.
- Installer window with a drag-to-Applications arrow.

### Fixed
- Crash when signing in to Google (missing Bluetooth / passkey usage descriptions).
- Crash when a window closed while a page was being attached to it.
- Pages counted as hidden behind Brick's own overlay window, which stopped the page swipe.
- The space swipe on a sidebar docked from the hover panel.
