#!/usr/bin/env bash
# Downloads the latest *stable* CEF "minimal" binary distribution for this Mac
# from the official CEF builds CDN, verifies its SHA-1, and unpacks it to
# third_party/cef. Pass a version string to pin one, e.g.:
#   scripts/fetch-cef.sh "142.0.10+g29548e2+chromium-142.0.7444.135"
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CDN="https://cef-builds.spotifycdn.com"
DEST="$ROOT/third_party/cef"
WORK="$ROOT/third_party/.download"
PIN="${1:-}"

case "$(uname -m)" in
  arm64) PLATFORM=macosarm64 ;;
  x86_64) PLATFORM=macosx64 ;;
  *) echo "unsupported arch $(uname -m)"; exit 1 ;;
esac

command -v jq >/dev/null || { echo "jq is required (brew install jq)"; exit 1; }
mkdir -p "$WORK"

echo "→ Reading $CDN/index.json"
curl -fsSL "$CDN/index.json" -o "$WORK/index.json"

if [[ -n "$PIN" ]]; then
  FILTER='.[$p].versions[] | select(.cef_version == $pin)'
else
  FILTER='[.[$p].versions[] | select(.channel == "stable")][0]'
fi
ENTRY="$(jq -c --arg p "$PLATFORM" --arg pin "$PIN" "$FILTER" "$WORK/index.json")"
[[ -n "$ENTRY" && "$ENTRY" != "null" ]] || { echo "no matching CEF build for $PLATFORM"; exit 1; }

VERSION="$(jq -r '.cef_version' <<<"$ENTRY")"
FILE="$(jq -r '.files[] | select(.type == "minimal") | .name' <<<"$ENTRY")"
SHA1="$(jq -r '.files[] | select(.type == "minimal") | .sha1' <<<"$ENTRY")"
SIZE="$(jq -r '.files[] | select(.type == "minimal") | .size' <<<"$ENTRY")"

if [[ -f "$DEST/.cef_version" && "$(cat "$DEST/.cef_version")" == "$VERSION" ]]; then
  echo "✓ CEF $VERSION already present"; exit 0
fi

echo "→ CEF $VERSION ($PLATFORM, $((SIZE / 1024 / 1024)) MB)"
curl -fL --progress-bar "$CDN/$FILE" -o "$WORK/$FILE"

echo "→ Verifying SHA-1"
echo "$SHA1  $WORK/$FILE" | shasum -a 1 -c -

echo "→ Extracting"
rm -rf "$WORK/extract" && mkdir -p "$WORK/extract"
tar -xjf "$WORK/$FILE" -C "$WORK/extract"
rm -rf "$DEST"
mv "$WORK/extract/${FILE%.tar.bz2}" "$DEST"
mkdir -p "$DEST/libcef_dll/brick_public"  # SwiftPM needs a (here empty) public headers dir
echo "$VERSION" > "$DEST/.cef_version"
rm -rf "$WORK"

echo "✓ CEF $VERSION → third_party/cef"
