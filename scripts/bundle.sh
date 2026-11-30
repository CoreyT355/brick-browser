#!/usr/bin/env bash
# Builds Brick's Swift app against Brick's Chromium build and assembles Brick.app:
#   Contents/MacOS/Brick                                   Brick's Swift app (the main program)
#   Contents/Frameworks/Chromium Framework.framework       Chromium, with BrickEngine inside (see Package.swift)
# Usage: scripts/bundle.sh [chromium-out-dir]     (default $BRICK_CHROMIUM_SRC/out/BrickRelease)
#        BRICK_APP_NAME=BrickDev scripts/bundle.sh       build/BrickDev.app instead of build/Brick.app
#        BRICK_STRIP=1 scripts/bundle.sh                 without the framework's symbol table (smaller)
#        BRICK_RELEASE=1 scripts/bundle.sh               for distribution: optimized Swift, the real keychain, stripped,
#                                                        no smoke harness (scripts/release.sh uses this)
# Build Chromium first (chromium/compile-brick.sh chrome). The app goes to build/; a component build's framework only
# finds its libraries inside the Chromium output folder, so with one the app is assembled there instead.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${1:-${BRICK_CHROMIUM_SRC:-/Volumes/BrickChromium/chromium/src}/out/BrickRelease}"
FRAMEWORKS="$OUT/Chromium.app/Contents/Frameworks"
FRAMEWORK="$FRAMEWORKS/Chromium Framework.framework"
[[ -d "$FRAMEWORK" ]] || { echo "No Chromium build at $OUT (build the chrome target first)"; exit 1; }
if grep -Eq '^[[:space:]]*is_component_build[[:space:]]*=[[:space:]]*false' "$OUT/args.gn" 2>/dev/null; then
  DEST="$ROOT/build"
else
  DEST="$OUT"
fi
mkdir -p "$DEST"
APP="$DEST/${BRICK_APP_NAME:-Brick}.app"

cd "$ROOT"
CONFIG=debug
[[ -n "${BRICK_RELEASE:-}" ]] && CONFIG=release && BRICK_STRIP=1
echo "→ swift build ($CONFIG)"
export BRICK_CHROMIUM_FRAMEWORKS="$FRAMEWORKS"
SWIFT=(swift build -c "$CONFIG")
"${SWIFT[@]}" --product Brick
BIN="$("${SWIFT[@]}" --show-bin-path)"

echo "→ Assembling $APP"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Frameworks" "$APP/Contents/Resources"
cp "$BIN/Brick" "$APP/Contents/MacOS/Brick"
cp "$ROOT/Resources/Info.plist" "$APP/Contents/Info.plist"
BUILD="$(git -C "$ROOT" rev-list --count HEAD 2>/dev/null || echo 1)"
COMMIT="$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo unknown)"
[[ -n "$(git -C "$ROOT" status --porcelain --untracked-files=no 2>/dev/null)" ]] && COMMIT="$COMMIT-dirty"
/usr/libexec/PlistBuddy -c "Add :BrickCommit string $COMMIT" \
  -c "Add :BrickBuildDate string $(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  -c "Set :CFBundleVersion $BUILD" "$APP/Contents/Info.plist"
# Test builds: no keychain prompt on every rebuild (see runMessageLoop in brick_engine_mac.mm). Releases use the
# login keychain.
if [[ -z "${BRICK_RELEASE:-}" ]]; then
  /usr/libexec/PlistBuddy -c "Add :BrickMockKeychain bool true" "$APP/Contents/Info.plist"
fi
cp "$ROOT/Resources/Brand/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"
mkdir -p "$APP/Contents/Resources/Adblock" "$APP/Contents/Resources/Licenses"
cp "$ROOT/Resources/Adblock/"* "$APP/Contents/Resources/Adblock/"
cp "$ROOT/Resources/Licenses/"* "$APP/Contents/Resources/Licenses/"
# Chromium's notices for itself and its dependencies (what chrome://credits shows).
CREDITS="$OUT/gen/components/resources/about_credits.html"
# Chromium writes a placeholder unless args.gn has generate_about_credits = true; a release must ship the real one.
if [[ -n "${BRICK_RELEASE:-}" ]] && { [[ ! -f "$CREDITS" ]] || grep -q "sample credits page" "$CREDITS"; }; then
  echo "✗ $CREDITS is Chromium's placeholder: add generate_about_credits = true to $OUT/args.gn and rebuild" >&2
  exit 1
fi
[[ -f "$CREDITS" ]] && cp "$CREDITS" "$APP/Contents/Resources/Licenses/CHROMIUM-CREDITS.html"
# Clone (APFS copy-on-write): instant, and the framework must be a real copy inside Brick.app because Chromium finds
# its framework, helpers and resources from the main executable's path.
cp -cR "$FRAMEWORK" "$APP/Contents/Frameworks/"
# BRICK_STRIP=1: drop the framework's symbol table (about 200 MB in a release build). Crash
# logs and `sample` then show addresses instead of function names, so keep it for test builds you debug.
if [[ -n "${BRICK_STRIP:-}" ]]; then
  BINARY="$APP/Contents/Frameworks/Chromium Framework.framework/Versions/Current/Chromium Framework"
  strip -x "$BINARY"
  codesign --force --sign - "$APP/Contents/Frameworks/Chromium Framework.framework" 2>/dev/null
  echo "✓ Stripped Chromium Framework ($(du -sh "$BINARY" | cut -f1))"
fi
codesign --force --sign - "$APP/Contents/MacOS/Brick" 2>/dev/null || true
"$ROOT/scripts/check-plist.sh"  # purpose strings and entitlements in Resources/ (the release checks the signed app)
echo "✓ Built $APP"
echo "  run \"$APP/Contents/MacOS/Brick\" with BRICK_SUPPORT_DIR=<a throwaway folder> to test"
