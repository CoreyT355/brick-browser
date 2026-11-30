#!/usr/bin/env bash
# Packages a built Brick.app into Brick's installer disk image (used by scripts/release.sh and
# scripts/release-chromium.sh, so both engines ship the same window).
# Usage: scripts/make-dmg.sh <Brick.app> <out.dmg>
#   BRICK_SIGN_IDENTITY   when set (and not "-"), the disk image is signed with it
#   BRICK_NOTARY_PROFILE  when set too, the disk image is notarized and stapled
#   BRICK_DMGBUILD        a dmgbuild to use instead of installing one into build/dmgbuild-venv
#   BRICK_DRY_RUN=1       print the commands instead of running them
# The disk image opens as a styled window: Brick on the left, an arrow, the Applications shortcut on the right
# (layout in scripts/dmg-settings.py, background drawn by scripts/make-dmg-background.swift). dmgbuild writes the
# window settings itself, so no Finder automation is involved.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="${1:?usage: make-dmg.sh <Brick.app> <out.dmg>}"
DMG="${2:?usage: make-dmg.sh <Brick.app> <out.dmg>}"
run() { if [[ "${BRICK_DRY_RUN:-}" == 1 ]]; then echo "  [dry-run] $*"; else "$@"; fi; }

[[ "$(basename "$APP")" == "Brick.app" ]] || { echo "✗ the app must be named Brick.app (got $APP)" >&2; exit 1; }

DMGBUILD="${BRICK_DMGBUILD:-}"
if [[ -z "$DMGBUILD" ]]; then
  VENV="$ROOT/build/dmgbuild-venv"
  if [[ ! -x "$VENV/bin/dmgbuild" ]]; then
    run python3 -m venv "$VENV"
    run "$VENV/bin/pip" install --quiet "dmgbuild==2.0.0"
  fi
  DMGBUILD="$VENV/bin/dmgbuild"
fi

BG="$(mktemp -d)/dmg-background"
run rm -f "$DMG"
run swift "$ROOT/scripts/make-dmg-background.swift" "$BG"
run "$DMGBUILD" -s "$ROOT/scripts/dmg-settings.py" -D app="$APP" -D background="$BG/background.png" \
  -D icon="$ROOT/Resources/Brand/AppIcon.icns" Brick "$DMG"
run rm -rf "$(dirname "$BG")"

IDENTITY="${BRICK_SIGN_IDENTITY:-}"
if [[ -n "$IDENTITY" && "$IDENTITY" != "-" ]]; then
  run codesign --force --timestamp --sign "$IDENTITY" "$DMG"
  if [[ -n "${BRICK_NOTARY_PROFILE:-}" ]]; then
    echo "→ Notarizing the disk image"
    run xcrun notarytool submit "$DMG" --keychain-profile "$BRICK_NOTARY_PROFILE" --wait
    run xcrun stapler staple "$DMG"
  fi
fi
echo "✓ $DMG"
