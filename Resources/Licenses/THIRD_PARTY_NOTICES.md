# Third-party notices

Brick includes or downloads the following third-party software and data.

## Chromium Embedded Framework (CEF) and Chromium
- Bundled: `Contents/Frameworks/Chromium Embedded Framework.framework`
- License: BSD 3-Clause (CEF); Chromium and its dependencies under their own licenses. See `CEF-LICENSE.txt` (CEF) and `CEF-CREDITS.html` (Chromium and dependencies) in this folder.
- Source: https://bitbucket.org/chromiumembedded/cef and https://chromium.googlesource.com/chromium/src

## uBlock Origin (filtering engines and scriptlets)
- Bundled: `Contents/Resources/Adblock/ubo-engine.js`. This is uBlock Origin's filter parser, network,
  cosmetic and scriptlet engines, bundled with small adapter files for Brick (`Native/ubo-engine`) by
  `scripts/build-ubo-engine.mjs`. The uBlock source files themselves are unmodified. It also embeds the
  Public Suffix List (https://publicsuffix.org, MPL-2.0) and `punycode.js` (MIT).
- Copyright (C) Raymond Hill and contributors. License: GNU General Public License v3.0 or later.
  The full text is in `GPLv3.txt` in this folder.
- Complete corresponding source: https://github.com/gorhill/uBlock/tree/1.76.6 (fetched by
  `scripts/fetch-ubo.sh`). Brick itself is released under the same license; see `LICENSE`.

## Filter lists (downloaded at runtime, not bundled)
- EasyList and EasyPrivacy, https://easylist.to (GPLv3 / CC BY-SA 3.0)
- uAssets community lists, https://github.com/uBlockOrigin/uAssets (GPLv3)
