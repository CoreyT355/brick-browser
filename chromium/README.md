# Brick on its own Chromium build

Brick's changes to Chromium (currently 159.0.8154.34), for the engine that runs Brick's app on a Chromium build of
its own instead of CEF.

- `src/`: Brick's files added to Chromium (`chrome/browser/brick`, `chrome/renderer/brick`, `chrome/common/brick`).
- `apply-brick.py <chromium/src>`: copies `src/` and Brick's engine header into a plain Chromium checkout and edits
  Chromium's own files. Safe to run again; exits non-zero naming any anchor it couldn't find (after a Chromium update).
- `compile-brick.sh [ninja args] <target>`: copies `src/` in again and builds (`BRICK_OUT=out/BrickRelease` for the
  release build). Prints only errors.
- `iterate.sh [scenario]`: rebuild, re-bundle and run one smoke scenario.

Then `scripts/bundle-chromium.sh <chromium out folder>` makes Brick.app (`BRICK_APP_NAME=BrickDev` for a test copy).
