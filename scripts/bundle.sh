#!/usr/bin/env bash
# Builds Brick with SwiftPM and assembles build/Brick.app:
#   Contents/MacOS/Brick
#   Contents/Frameworks/Chromium Embedded Framework.framework
#   Contents/Frameworks/Brick Helper{, (GPU), (Renderer), (Plugin), (Alerts)}.app
# Usage: scripts/bundle.sh [debug|release]
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CONFIG="${1:-debug}"
CEF="$ROOT/third_party/cef"
APP="$ROOT/build/Brick.app"

[[ -d "$CEF/libcef_dll" ]] || { echo "CEF missing: run scripts/fetch-cef.sh first"; exit 1; }
CEF_CONFIG=Release; [[ -d "$CEF/$CEF_CONFIG" ]] || CEF_CONFIG=Debug
FRAMEWORK="$CEF/$CEF_CONFIG/Chromium Embedded Framework.framework"

cd "$ROOT"
echo "→ uBlock Origin engine bundle"
"$ROOT/scripts/build-ubo.sh"
echo "→ swift build ($CONFIG)"
swift build -c "$CONFIG" --product Brick
swift build -c "$CONFIG" --product BrickHelper
BIN="$(swift build -c "$CONFIG" --show-bin-path)"

echo "→ Assembling $APP"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Frameworks" "$APP/Contents/Resources"
cp "$BIN/Brick" "$APP/Contents/MacOS/Brick"
cp "$ROOT/Resources/Info.plist" "$APP/Contents/Info.plist"
# Which build this is, for Brick > About Brick: the commit (with "-dirty" when there were uncommitted changes)
# and the build time (UTC, ISO 8601).
COMMIT="$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo unknown)"
if [[ "$COMMIT" != unknown ]] && ! git -C "$ROOT" diff --quiet HEAD -- 2>/dev/null; then COMMIT="$COMMIT-dirty"; fi
# Build number (CFBundleVersion): the number of commits, so every commit gets a higher one, e.g. "Brick 0.1.0 (231)".
BUILD="$(git -C "$ROOT" rev-list --count HEAD 2>/dev/null || echo 1)"
/usr/libexec/PlistBuddy -c "Add :BrickCommit string $COMMIT" \
  -c "Add :BrickBuildDate string $(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  -c "Set :CFBundleVersion $BUILD" "$APP/Contents/Info.plist"
if [[ "$CONFIG" == "debug" ]]; then
  # No keychain prompt on every rebuild (see BKUseMockKeychain in BKEngine.mm). Not for release builds.
  /usr/libexec/PlistBuddy -c "Add :BrickMockKeychain bool true" "$APP/Contents/Info.plist"
fi
cp "$ROOT/Resources/Brand/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"
mkdir -p "$APP/Contents/Resources/Adblock" "$APP/Contents/Resources/Licenses"
cp "$ROOT/Resources/Adblock/ubo-engine.js" "$ROOT/Resources/Adblock/ubo-resources.json" "$APP/Contents/Resources/Adblock/"
cp "$ROOT/Resources/Licenses/"* "$APP/Contents/Resources/Licenses/"
cp "$CEF/CREDITS.html" "$APP/Contents/Resources/Licenses/CEF-CREDITS.html"
cp "$ROOT/third_party/cef/LICENSE.txt" "$APP/Contents/Resources/Licenses/CEF-LICENSE.txt"
ditto "$FRAMEWORK" "$APP/Contents/Frameworks/Chromium Embedded Framework.framework"

for SUFFIX in "" " (GPU)" " (Renderer)" " (Plugin)" " (Alerts)"; do
  NAME="Brick Helper$SUFFIX"
  ID_SUFFIX="$(echo "$SUFFIX" | tr -d ' ()' | tr '[:upper:]' '[:lower:]')"
  BUNDLE_ID="dev.brick.Brick.helper${ID_SUFFIX:+.$ID_SUFFIX}"
  HELPER="$APP/Contents/Frameworks/$NAME.app"
  mkdir -p "$HELPER/Contents/MacOS"
  cp "$BIN/BrickHelper" "$HELPER/Contents/MacOS/$NAME"
  sed -e "s/__NAME__/$NAME/g" -e "s/__ID__/$BUNDLE_ID/g" \
    "$ROOT/Resources/HelperInfo.plist" > "$HELPER/Contents/Info.plist"
done

echo "→ Ad-hoc signing"
SIGN=(codesign --force --sign - --timestamp=none)
"${SIGN[@]}" "$APP/Contents/Frameworks/Chromium Embedded Framework.framework"
for HELPER in "$APP/Contents/Frameworks/"*.app; do "${SIGN[@]}" "$HELPER"; done
"${SIGN[@]}" "$APP"

echo "✓ Built $APP"
echo "  open \"$APP\"   (or run \"$APP/Contents/MacOS/Brick\" to see logs)"
