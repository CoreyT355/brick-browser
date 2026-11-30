#!/usr/bin/env bash
# Builds, signs, notarizes and packages Brick on our own Chromium build (no CEF) as build/chromium/Brick.dmg, in the
# same installer window as the CEF release (scripts/make-dmg.sh).
# Usage: scripts/release-chromium.sh [chromium-out-dir] [--dry-run]   (default /Volumes/BrickChromium/chromium/src/out/BrickRelease)
#   BRICK_SIGN_IDENTITY   Developer ID Application identity, or "-" for an ad hoc signature (no notarization)
#   BRICK_NOTARY_PROFILE  notarytool keychain profile; without it the app and disk image are signed but not notarized
#   BRICK_DMGBUILD        see scripts/make-dmg.sh
# The Chromium output folder must be a release build (is_debug=false, is_component_build=false): build it first with
#   chromium/compile-brick.sh chrome   (BRICK_OUT=out/BrickRelease)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT=/Volumes/BrickChromium/chromium/src/out/BrickRelease
DRY=0
for arg in "$@"; do
  if [[ "$arg" == "--dry-run" ]]; then DRY=1; else OUT="$arg"; fi
done
DEST="$ROOT/build/chromium"
APP="$DEST/Brick.app"
DMG="$DEST/Brick.dmg"
ENT="$ROOT/Resources/Entitlements"

die() { echo "✗ $*" >&2; exit 1; }
run() { if [[ $DRY -eq 1 ]]; then echo "  [dry-run] $*"; else "$@"; fi; }

IDENTITY="${BRICK_SIGN_IDENTITY:-}"
[[ -n "$IDENTITY" ]] || die "BRICK_SIGN_IDENTITY is not set (a Developer ID Application identity, or \"-\" for ad hoc)"
ARGS="$OUT/args.gn"
[[ -f "$ARGS" ]] || die "no Chromium build at $OUT"
grep -Eq '^[[:space:]]*is_debug[[:space:]]*=[[:space:]]*false' "$ARGS" || die "$OUT is not a release build (is_debug=false)"
grep -Eq '^[[:space:]]*is_component_build[[:space:]]*=[[:space:]]*false' "$ARGS" ||
  die "$OUT is a component build: its framework can't leave the output folder"

echo "→ Building (release)"
# Assembled under another name, so a Brick.app you are running from the output folder is left alone.
BRICK_RELEASE=1 BRICK_APP_NAME=BrickDist "$ROOT/scripts/bundle-chromium.sh" "$OUT"
rm -rf "$APP"
mkdir -p "$DEST"
ditto "$OUT/BrickDist.app" "$APP"
rm -rf "$OUT/BrickDist.app"

TS=(--timestamp); [[ "$IDENTITY" == "-" ]] && TS=(--timestamp=none)
SIGN=(codesign --force --options runtime "${TS[@]}" --sign "$IDENTITY")

echo "→ Signing (inside-out, hardened runtime)"
FW="$APP/Contents/Frameworks/Chromium Framework.framework"
VERSION="$FW/Versions/Current"
HELPERS="$VERSION/Helpers"
# Libraries and tools inside the framework first (anything Mach-O outside the helper apps).
while IFS= read -r FILE; do
  if file -b "$FILE" | grep -q "Mach-O"; then run "${SIGN[@]}" "$FILE"; fi
done < <(find "$(cd "$VERSION" && pwd -P)" -type f -not -path "*/Helpers/*.app/*" \( -name "*.dylib" -o -perm -u+x \) \
           -not -name "Chromium Framework")
for HELPER in "$HELPERS/"*.app; do
  case "$HELPER" in
    *"Renderer)"*) E="HelperRenderer" ;;   # (Renderer), (Aperitif Renderer)
    *"(Plugin)"*)  E="HelperPlugin" ;;
    *)             E="Helper" ;;           # plain, GPU, Alerts and their Aperitif variants
  esac
  run "${SIGN[@]}" --entitlements "$ENT/$E.entitlements" "$HELPER"
done
run "${SIGN[@]}" "$FW"
run "${SIGN[@]}" --entitlements "$ENT/Brick.entitlements" "$APP"
run codesign --verify --deep --strict "$APP"
run "$ROOT/scripts/check-plist.sh" "$APP"

if [[ "$IDENTITY" != "-" && -n "${BRICK_NOTARY_PROFILE:-}" ]]; then
  echo "→ Notarizing the app"
  ZIP="$DEST/Brick.zip"
  run ditto -c -k --keepParent "$APP" "$ZIP"
  run xcrun notarytool submit "$ZIP" --keychain-profile "$BRICK_NOTARY_PROFILE" --wait
  run xcrun stapler staple "$APP"
  run rm -f "$ZIP"
elif [[ "$IDENTITY" != "-" ]]; then
  echo "! BRICK_NOTARY_PROFILE is not set: signed but not notarized (Gatekeeper will refuse it on other Macs)"
fi

echo "→ Packaging $DMG"
BRICK_DRY_RUN=$DRY "$ROOT/scripts/make-dmg.sh" "$APP" "$DMG"
