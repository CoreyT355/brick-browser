#!/usr/bin/env bash
# Builds Brick on our own Chromium build (no CEF) and assembles <chromium out>/Brick.app:
#   Contents/MacOS/Brick                                   Brick's Swift app (the main program)
#   Contents/Frameworks/Chromium Framework.framework       Chromium, with BrickEngine inside (see Package.swift)
# Usage: scripts/bundle-chromium.sh [chromium-out-dir]     (default /Volumes/BrickChromium/chromium/src/out/Brick)
#        BRICK_STRIP=1 scripts/bundle-chromium.sh <out>     a release build without its symbol table (smaller)
#        BRICK_RELEASE=1 scripts/bundle-chromium.sh <out>   for distribution: optimized Swift, the real keychain,
#                                                           stripped (scripts/release-chromium.sh uses this)
# The app is placed inside the Chromium output folder because a component build's framework finds its libraries
# there (its rpath is relative to the framework). Build Chromium first (autoninja -C <out> chrome).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${1:-/Volumes/BrickChromium/chromium/src/out/Brick}"
FRAMEWORKS="$OUT/Chromium.app/Contents/Frameworks"
FRAMEWORK="$FRAMEWORKS/Chromium Framework.framework"
# BRICK_APP_NAME=BrickDev: build <out>/BrickDev.app instead, leaving a Brick.app you are running alone.
APP="$OUT/${BRICK_APP_NAME:-Brick}.app"
[[ -d "$FRAMEWORK" ]] || { echo "No Chromium build at $OUT (build the chrome target first)"; exit 1; }

cd "$ROOT"
CONFIG=debug
[[ -n "${BRICK_RELEASE:-}" ]] && CONFIG=release && BRICK_STRIP=1
echo "→ swift build ($CONFIG, Chromium engine)"
export BRICK_ENGINE=chromium BRICK_CHROMIUM_FRAMEWORKS="$FRAMEWORKS"
SWIFT=(swift build --scratch-path "$ROOT/.build-chromium" -c "$CONFIG")
"${SWIFT[@]}" --product Brick
BIN="$("${SWIFT[@]}" --show-bin-path)"

echo "→ Assembling $APP"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Frameworks" "$APP/Contents/Resources"
cp "$BIN/Brick" "$APP/Contents/MacOS/Brick"
cp "$ROOT/Resources/Info.plist" "$APP/Contents/Info.plist"
BUILD="$(git -C "$ROOT" rev-list --count HEAD 2>/dev/null || echo 1)"
COMMIT="$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo unknown)"
/usr/libexec/PlistBuddy -c "Add :BrickCommit string $COMMIT-chromium" \
  -c "Add :BrickBuildDate string $(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  -c "Set :CFBundleVersion $BUILD" "$APP/Contents/Info.plist"
# Test builds: no keychain prompt on every rebuild (see runMessageLoop in brick_engine_mac.mm). Releases use the
# login keychain, as CEF Brick's do.
if [[ -z "${BRICK_RELEASE:-}" ]]; then
  /usr/libexec/PlistBuddy -c "Add :BrickMockKeychain bool true" "$APP/Contents/Info.plist"
fi
cp "$ROOT/Resources/Brand/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"
mkdir -p "$APP/Contents/Resources/Adblock" "$APP/Contents/Resources/Licenses"
cp "$ROOT/Resources/Adblock/"* "$APP/Contents/Resources/Adblock/"
cp "$ROOT/Resources/Licenses/"* "$APP/Contents/Resources/Licenses/"
# Clone (APFS copy-on-write): instant, and the framework must be a real copy inside Brick.app because Chromium finds
# its framework, helpers and resources from the main executable's path.
cp -cR "$FRAMEWORK" "$APP/Contents/Frameworks/"
# BRICK_STRIP=1: drop the framework's symbol table (about 200 MB in a release build; CEF ships without one). Crash
# logs and `sample` then show addresses instead of function names, so keep it for test builds you debug.
if [[ -n "${BRICK_STRIP:-}" ]]; then
  BINARY="$APP/Contents/Frameworks/Chromium Framework.framework/Versions/Current/Chromium Framework"
  strip -x "$BINARY"
  codesign --force --sign - "$APP/Contents/Frameworks/Chromium Framework.framework" 2>/dev/null
  echo "✓ Stripped Chromium Framework ($(du -sh "$BINARY" | cut -f1))"
fi
codesign --force --sign - "$APP/Contents/MacOS/Brick" 2>/dev/null || true
echo "✓ Built $APP"
echo "  run \"$APP/Contents/MacOS/Brick\" with BRICK_SUPPORT_DIR=<a throwaway folder> to test"
