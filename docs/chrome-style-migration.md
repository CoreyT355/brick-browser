# Chrome-style migration: data and profiles (handoff 51 findings)

Measured with `scripts/smoke.sh cookies-set|cookies-check <alloy|chrome> <data-dir>` on throwaway data under
`build/smoke/` (never the real Brick data). Each run sets or reads a persistent cookie on example.com in the default
profile and in a named profile.

## Where the default profile's data lives

- Both engines keep it in `<support>/Chromium/Default/` (Cookies, Local Storage, History, ...). A cookie set by the
  Alloy engine is present when the same data is opened by the Chrome-style engine, and the other way round.
  **No on-disk migration is needed for the default profile.**
- Clear Browsing Data empties the default profile in Chrome style (`after clear default cookie=0`).
- A private window (empty cache path) wrote no file whose path contains its ephemeral profile id (`private wrote to
  disk=0`) in Chrome style.

## Named profiles: not persisted today, in either engine

`<support>/Chromium/Profiles/<uuid>/` stays **empty** after a session in the Alloy engine as well as in Chrome style,
even after flushing the cookie store. The cookie is visible while Brick runs, then gone on the next launch
(`named cookie=0`, Alloy to Alloy too). Every launch logs:

    ERROR:cef/libcef/browser/chrome/chrome_browser_context.cc:116] Cannot create profile at path .../Profiles/<uuid>

CEF 158 backs custom request contexts with Chrome profiles, and Chrome's profile manager only accepts a profile
directory that is a *direct child* of the root cache path (the framework contains the check
`user_data_dir_ == profile_path.DirName()`). `Profiles/<uuid>` is two levels down, so the profile is refused and the
context silently falls back to in-memory storage: browsers still open and show pages, nothing reaches disk.

This also reinterprets the Chrome-style spike's "needs a `Profiles/` folder" result: the spike windows opened only
because the refused profile fell back to memory; `profile-C` and `Profile 2` (direct children) are the layouts Chrome
accepts, and `CreateBrowserView` returned null for them because the profile initialises asynchronously.

Tried (all on throwaway data): `<root>/<uuid>`, `<root>/Profile <uuid>`, `<root>/Profile-<lowercase uuid>`: no
"Cannot create profile" error, but `CreateBrowserSync` then returns a null browser (the app crashes in `-[BKTab
activate]`) because the context is not initialised yet. Lowercase ids under `Profiles/` still fail.

## Fix (applied)

- Named profiles now live in `<root>/Profile-<id>`, a direct child of the root cache path, which Chrome accepts.
- A named profile is created asynchronously, so `BKProfile` creates its request context with a handler and a `BKTab`
  only creates its browser after `OnRequestContextInitialized` (`bk_whenReady:`). Both engines go through this path.
- Verified both ways on throwaway data: a cookie set in the default and in a named profile by one engine is present
  when the other engine opens the same data, `Profile-<id>/Cookies` exists, there is no "Cannot create profile" error,
  and a private window writes nothing under its own profile.
- Existing installs: named profiles never wrote anything to disk before, so there is nothing to migrate; an old empty
  `Profiles/` directory is left alone. Permission rows still recognise the old path form.

## Decision

- Default profile: **no migration** (shared `Default/` directory, both directions verified).
- Named profiles: **no migration needed** (nothing was ever persisted); layout changed to `<root>/Profile-<id>`.
