# Brick on its own Chromium build

Brick's changes to Chromium (currently 159.0.8154.34). Brick's Swift app runs on this Chromium build: the engine
(`BrickEngine.h`) is implemented inside Chromium's framework.

- `src/`: Brick's files added to Chromium (`chrome/browser/brick`, `chrome/renderer/brick`, `chrome/common/brick`).
- `apply-brick.py <chromium/src>`: copies `src/` and Brick's engine header into a plain Chromium checkout and edits
  Chromium's own files. Safe to run again; exits non-zero naming any anchor it couldn't find (after a Chromium update).
- `compile-brick.sh [ninja args] <target>`: copies `src/` in again and builds (`BRICK_CHROMIUM_SRC` names the
  checkout, `BRICK_OUT` the output folder, default `out/BrickRelease`). Prints only errors.

Then `scripts/bundle.sh [chromium out folder]` makes `build/Brick.app` (`BRICK_APP_NAME=BrickDev` for `build/BrickDev.app`), and `scripts/smoke.sh` tests it.
