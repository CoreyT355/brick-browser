#!/usr/bin/env bash
# Installs a CEF we built ourselves (scripts/build-cef.sh) into third_party/cef, in place of the prebuilt one that
# scripts/fetch-cef.sh downloads. Same layout either way, so bundle.sh, Package.swift and smoke.sh don't change.
#   scripts/install-cef.sh                       # newest minimal distribution under CEF_ROOT
#   scripts/install-cef.sh <path/to/cef_binary_..._minimal>
# scripts/fetch-cef.sh puts the prebuilt one back (it reinstalls when the version stamp differs).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CEF_ROOT="${CEF_ROOT:-/Volumes/BrickChromium/cef}"
DEST="$ROOT/third_party/cef"
SRC_DIR="${1:-}"
if [[ -z "$SRC_DIR" ]]; then
  SRC_DIR="$(ls -dt "$CEF_ROOT"/code-*/chromium/src/cef/binary_distrib/cef_binary_*_minimal 2>/dev/null | head -1 || true)"
fi
[[ -d "$SRC_DIR/libcef_dll" && -d "$SRC_DIR/Release" ]] || { echo "no CEF minimal distribution at '$SRC_DIR'"; exit 1; }

# "cef_binary_158.0.3+g8c29be2+chromium-158.0.8127.18_macosarm64_minimal" -> the version fetch-cef.sh records.
NAME="$(basename "$SRC_DIR")"
VERSION="${NAME#cef_binary_}"; VERSION="${VERSION%_macos*}"
# Which Brick patches went in (empty for a stock build), so a stock and a patched build never look the same.
PATCHES="$(cd "$ROOT/patches" 2>/dev/null && ls cef/*.patch chromium/*.patch 2>/dev/null | tr '\n' ' ' || true)"

echo "→ Installing $NAME"
rm -rf "$DEST.new"
ditto "$SRC_DIR" "$DEST.new"
mkdir -p "$DEST.new/libcef_dll/brick_public"  # SwiftPM needs a (here empty) public headers dir
echo "$VERSION+brick-source" > "$DEST.new/.cef_version"
printf 'source: %s\npatches: %s\n' "$SRC_DIR" "${PATCHES:-none}" > "$DEST.new/.cef_build"
rm -rf "$DEST" && mv "$DEST.new" "$DEST"
echo "✓ CEF $VERSION (built from source; patches: ${PATCHES:-none}) → third_party/cef"
