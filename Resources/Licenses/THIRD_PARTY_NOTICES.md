# Third-party notices

Brick includes or downloads the following third-party software and data.

## Chromium Embedded Framework (CEF) and Chromium
- Bundled: `Contents/Frameworks/Chromium Embedded Framework.framework`
- License: BSD 3-Clause (CEF); Chromium and its dependencies under their own licenses. See `CEF-CREDITS.html` in this folder.
- Source: https://bitbucket.org/chromiumembedded/cef and https://chromium.googlesource.com/chromium/src

## adblock-rust
- Bundled: compiled into Brick and its helper processes (unmodified).
- Copyright Brave Software, Inc. License: Mozilla Public License 2.0. https://mozilla.org/MPL/2.0/
- Source: https://github.com/brave/adblock-rust

## Scriptlet library
- Bundled: `Contents/Resources/Adblock/scriptlets.json`. This is the scriptlet functions from the
  `src/js/resources/` directory of the release tagged in `scriptlets-SOURCE.txt`. They are
  repackaged unmodified into adblock-rust's resource format by `scripts/build-scriptlets.mjs`.
- Copyright (C) Raymond Hill and contributors. License: GNU General Public License v3.0 or later.
  The full text is in `scriptlets-LICENSE.txt` in this folder.
- Complete corresponding source: see `scriptlets-SOURCE.txt`.

## Filter lists (downloaded at runtime, not bundled)
- EasyList and EasyPrivacy, https://easylist.to (GPLv3 / CC BY-SA 3.0)
- uAssets community lists, https://github.com/uBlockOrigin/uAssets (GPLv3)
- Brave adblock resources, https://github.com/brave/adblock-resources (MPL-2.0)
