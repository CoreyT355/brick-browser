#!/usr/bin/env bash
# Builds, signs, notarizes and packages Brick for distribution outside the Mac App Store.
# Usage: scripts/release.sh [--dry-run]
#   BRICK_SIGN_IDENTITY   Developer ID Application identity, or "-" for an ad hoc signature (no notarization)
#   BRICK_NOTARY_PROFILE  notarytool keychain profile (see README "Release"); required for a real identity
# --dry-run prints every signing / notarization / packaging command instead of running it.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$ROOT/build/Brick.app"
DMG="$ROOT/build/Brick.dmg"
ENT="$ROOT/Resources/Entitlements"
DRY=0
[[ "${1:-}" == "--dry-run" ]] && DRY=1

die() { echo "✗ $*" >&2; exit 1; }
run() { if [[ $DRY -eq 1 ]]; then echo "  [dry-run] $*"; else "$@"; fi; }

IDENTITY="${BRICK_SIGN_IDENTITY:-}"
[[ -n "$IDENTITY" ]] || die "BRICK_SIGN_IDENTITY is not set (a Developer ID Application identity, or \"-\" for ad hoc)"
ADHOC=0; [[ "$IDENTITY" == "-" ]] && ADHOC=1
if [[ $ADHOC -eq 0 ]]; then
  [[ -n "${BRICK_NOTARY_PROFILE:-}" ]] || die "BRICK_NOTARY_PROFILE is not set (run: xcrun notarytool store-credentials)"
fi

echo "→ Building (release)"
"$ROOT/scripts/bundle.sh" release

TS=(--timestamp); [[ $ADHOC -eq 1 ]] && TS=(--timestamp=none)
SIGN=(codesign --force --options runtime "${TS[@]}" --sign "$IDENTITY")

echo "→ Signing (inside-out, hardened runtime)"
CEF="$APP/Contents/Frameworks/Chromium Embedded Framework.framework"
# Nested libraries are not re-signed by signing the framework bundle; sign them first.
while IFS= read -r LIB; do run "${SIGN[@]}" "$LIB"; done < <(find "$CEF" -type f -name "*.dylib" -not -path "*/Versions/Current/*")
run "${SIGN[@]}" "$CEF"
for HELPER in "$APP/Contents/Frameworks/"Brick\ Helper*.app; do
  case "$HELPER" in
    *"(Renderer)"*) E="HelperRenderer" ;;
    *"(Plugin)"*)   E="HelperPlugin" ;;
    *)              E="Helper" ;;   # plain, (GPU), (Alerts)
  esac
  run "${SIGN[@]}" --entitlements "$ENT/$E.entitlements" "$HELPER"
done
run "${SIGN[@]}" --entitlements "$ENT/Brick.entitlements" "$APP"
run codesign --verify --deep --strict "$APP"
run "$ROOT/scripts/check-plist.sh" "$APP"  # purpose strings and the signed entitlements

notarize() {  # notarize <file>
  run xcrun notarytool submit "$1" --keychain-profile "${BRICK_NOTARY_PROFILE:-}" --wait
}

if [[ $ADHOC -eq 0 ]]; then
  echo "→ Notarizing the app"
  ZIP="$ROOT/build/Brick.zip"
  run ditto -c -k --keepParent "$APP" "$ZIP"
  notarize "$ZIP"
  run xcrun stapler staple "$APP"
  run rm -f "$ZIP"
fi

echo "→ Packaging $DMG"
# The disk image opens as a styled window: Brick on the left, an arrow, the Applications shortcut on the right
# (layout in scripts/dmg-settings.py, background drawn by scripts/make-dmg-background.swift). dmgbuild writes the
# window settings itself, so no Finder automation is involved. It is installed into build/dmgbuild-venv on first use.
VENV="$ROOT/build/dmgbuild-venv"
if [[ ! -x "$VENV/bin/dmgbuild" ]]; then
  run python3 -m venv "$VENV"
  run "$VENV/bin/pip" install --quiet "dmgbuild==2.0.0"
fi
BG="$ROOT/build/dmg-background"
run rm -rf "$DMG" "$BG"
run swift "$ROOT/scripts/make-dmg-background.swift" "$BG"
run "$VENV/bin/dmgbuild" -s "$ROOT/scripts/dmg-settings.py" -D app="$APP" -D background="$BG/background.png" \
  -D icon="$ROOT/Resources/Brand/AppIcon.icns" Brick "$DMG"
run rm -rf "$BG"
if [[ $ADHOC -eq 0 ]]; then
  run codesign --force --timestamp --sign "$IDENTITY" "$DMG"
  echo "→ Notarizing the disk image"
  notarize "$DMG"
  run xcrun stapler staple "$DMG"
fi

echo "✓ $DMG"
