#!/usr/bin/env bash
# Builds Brick with SwiftPM and assembles build/Brick.app:
#   Contents/MacOS/Brick
#   Contents/Frameworks/Chromium Embedded Framework.framework
#   Contents/Frameworks/Brick Helper{, (GPU), (Renderer), (Plugin), (Alerts)}.app
# Usage: scripts/bundle.sh [debug|release|release-smoke]
#   release-smoke: an optimized release build that also contains the smoke-test harness (BRICK_SMOKE), signed like a
#   real release (hardened runtime and entitlements) with an ad hoc identity, so scripts/smoke.sh can test what ships.
#   It builds in its own SwiftPM folder (.build-smoke), so the harness can never end up in scripts/release.sh's build.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CONFIG="${1:-debug}"
SMOKE=0
SWIFT=(swift build)
if [[ "$CONFIG" == "release-smoke" ]]; then
  CONFIG=release
  SMOKE=1
  SWIFT=(swift build --scratch-path "$ROOT/.build-smoke" -Xswiftc -DBRICK_SMOKE -Xcxx -DBRICK_SMOKE)
fi
CEF="$ROOT/third_party/cef"
APP="$ROOT/build/Brick.app"

[[ -d "$CEF/libcef_dll" ]] || { echo "CEF missing: run scripts/fetch-cef.sh first"; exit 1; }
CEF_CONFIG=Release; [[ -d "$CEF/$CEF_CONFIG" ]] || CEF_CONFIG=Debug
FRAMEWORK="$CEF/$CEF_CONFIG/Chromium Embedded Framework.framework"

cd "$ROOT"
echo "→ uBlock Origin engine bundle"
"$ROOT/scripts/build-ubo.sh"
echo "→ swift build ($CONFIG)"
"${SWIFT[@]}" -c "$CONFIG" --product Brick
"${SWIFT[@]}" -c "$CONFIG" --product BrickHelper
BIN="$("${SWIFT[@]}" -c "$CONFIG" --show-bin-path)"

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
if [[ "$CONFIG" == "debug" || "$SMOKE" == 1 ]]; then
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

"$ROOT/scripts/check-plist.sh"  # privacy purpose strings: a missing one crashes Brick when a page asks

if [[ "$SMOKE" == 1 ]]; then
  # As scripts/release.sh signs (inside-out, hardened runtime, each helper's entitlements), with an ad hoc identity.
  echo "→ Ad-hoc signing with hardened runtime and entitlements (release-smoke)"
  # An ad hoc signature has no Team ID, so library validation would stop the helpers from loading the framework's
  # libcef_sandbox.dylib (a Developer ID signature gives both the same team). The helpers' entitlements get
  # disable-library-validation here only; everything else is exactly what release.sh signs with.
  ENT="$(mktemp -d)"
  cp "$ROOT/Resources/Entitlements/"*.entitlements "$ENT/"
  for E in Helper HelperRenderer; do
    /usr/libexec/PlistBuddy -c "Add :com.apple.security.cs.disable-library-validation bool true" "$ENT/$E.entitlements"
  done
  SIGN=(codesign --force --options runtime --timestamp=none --sign -)
  CEF_FW="$APP/Contents/Frameworks/Chromium Embedded Framework.framework"
  while IFS= read -r LIB; do "${SIGN[@]}" "$LIB"; done < <(find "$CEF_FW" -type f -name "*.dylib" -not -path "*/Versions/Current/*")
  "${SIGN[@]}" "$CEF_FW"
  for HELPER in "$APP/Contents/Frameworks/"Brick\ Helper*.app; do
    case "$HELPER" in
      *"(Renderer)"*) E="HelperRenderer" ;;
      *"(Plugin)"*)   E="HelperPlugin" ;;
      *)              E="Helper" ;;
    esac
    "${SIGN[@]}" --entitlements "$ENT/$E.entitlements" "$HELPER"
  done
  "${SIGN[@]}" --entitlements "$ENT/Brick.entitlements" "$APP"
  codesign --verify --deep --strict "$APP"
  "$ROOT/scripts/check-plist.sh" "$APP"
else
  echo "→ Ad-hoc signing"
  SIGN=(codesign --force --sign - --timestamp=none)
  "${SIGN[@]}" "$APP/Contents/Frameworks/Chromium Embedded Framework.framework"
  for HELPER in "$APP/Contents/Frameworks/"*.app; do "${SIGN[@]}" "$HELPER"; done
  "${SIGN[@]}" "$APP"
fi

echo "✓ Built $APP"
echo "  open \"$APP\"   (or run \"$APP/Contents/MacOS/Brick\" to see logs)"
