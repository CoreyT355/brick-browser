#!/usr/bin/env bash
# Fetches the scriptlet library source (GPLv3) from a pinned uBlock Origin
# release into third_party/scriptlets. Build-time only; the converter
# (scripts/build-scriptlets.mjs) turns it into Resources/Adblock/scriptlets.json.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TAG="${1:-1.76.6}"
DEST="$ROOT/third_party/scriptlets"
WORK="$ROOT/third_party/.download-scriptlets"

if [[ -f "$DEST/.tag" && "$(cat "$DEST/.tag")" == "$TAG" ]]; then
  echo "✓ scriptlet source $TAG already present"; exit 0
fi

rm -rf "$WORK" && mkdir -p "$WORK"
echo "→ Downloading scriptlet source (release $TAG)"
curl -fsSL "https://codeload.github.com/gorhill/uBlock/tar.gz/refs/tags/$TAG" -o "$WORK/src.tar.gz"
tar -xzf "$WORK/src.tar.gz" -C "$WORK"
SRC="$(find "$WORK" -maxdepth 1 -mindepth 1 -type d | head -1)"

rm -rf "$DEST" && mkdir -p "$DEST"
cp -R "$SRC/src/js" "$DEST/js"  # resources/ imports a few sibling modules
cp "$SRC/LICENSE.txt" "$DEST/LICENSE.txt"
echo "$TAG" > "$DEST/.tag"
rm -rf "$WORK"
echo "✓ scriptlet source $TAG → third_party/scriptlets"
