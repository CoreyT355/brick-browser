#!/usr/bin/env bash
# Fetches uBlock Origin's source (GPLv3) from a pinned release into third_party/ubo.
# Build-time only: scripts/build-ubo-engine.mjs bundles its filtering engines
# (parser, network, cosmetic, scriptlet) into Resources/Adblock/ubo-engine.js.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TAG="${1:-1.76.6}"
DEST="$ROOT/third_party/ubo"
WORK="$ROOT/third_party/.download-ubo"

if [[ -f "$DEST/.tag" && "$(cat "$DEST/.tag")" == "$TAG" && -d "$DEST/web_accessible_resources" ]]; then
  echo "✓ uBlock Origin source $TAG already present"; exit 0
fi

rm -rf "$WORK" && mkdir -p "$WORK"
echo "→ Downloading uBlock Origin $TAG"
curl -fsSL "https://codeload.github.com/gorhill/uBlock/tar.gz/refs/tags/$TAG" -o "$WORK/src.tar.gz"
tar -xzf "$WORK/src.tar.gz" -C "$WORK"
SRC="$(find "$WORK" -maxdepth 1 -mindepth 1 -type d | head -1)"

rm -rf "$DEST" && mkdir -p "$DEST"
cp -R "$SRC/src/js" "$DEST/js"
cp -R "$SRC/src/lib" "$DEST/lib"
cp -R "$SRC/src/web_accessible_resources" "$DEST/web_accessible_resources"
cp "$SRC/LICENSE.txt" "$DEST/LICENSE.txt"
mkdir -p "$DEST/assets"
curl -fsSL "https://publicsuffix.org/list/public_suffix_list.dat" -o "$DEST/assets/public_suffix_list.dat"
cp "$SRC/assets/assets.json" "$DEST/assets/"
echo "$TAG" > "$DEST/.tag"
rm -rf "$WORK"
echo "✓ uBlock Origin $TAG → third_party/ubo"
