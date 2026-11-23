#!/usr/bin/env bash
# Reports whether a newer stable CEF build than the installed one (third_party/cef/.cef_version) is
# available. Read-only: never downloads a distribution or changes the repo.
# Exit codes: 0 up to date, 10 newer stable available, 1 error.
# BRICK_CEF_INDEX=<file> reads the build index from a file instead of the network (for tests).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CDN="https://cef-builds.spotifycdn.com"
VERSION_FILE="$ROOT/third_party/cef/.cef_version"

case "$(uname -m)" in
  arm64) PLATFORM=macosarm64 ;;
  x86_64) PLATFORM=macosx64 ;;
  *) echo "unsupported arch $(uname -m)" >&2; exit 1 ;;
esac

command -v jq >/dev/null || { echo "jq is required (brew install jq)" >&2; exit 1; }
[[ -f "$VERSION_FILE" ]] || { echo "no CEF installed (run scripts/fetch-cef.sh)" >&2; exit 1; }
INSTALLED="$(cat "$VERSION_FILE")"

if [[ -n "${BRICK_CEF_INDEX:-}" ]]; then
  INDEX="$(cat "$BRICK_CEF_INDEX")" || { echo "cannot read $BRICK_CEF_INDEX" >&2; exit 1; }
else
  INDEX="$(curl -fsSL "$CDN/index.json")" || { echo "cannot fetch $CDN/index.json" >&2; exit 1; }
fi

LATEST="$(jq -r --arg p "$PLATFORM" '[.[$p].versions[] | select(.channel == "stable")][0].cef_version // empty' <<<"$INDEX" 2>/dev/null)" \
  || { echo "unreadable CEF index" >&2; exit 1; }
[[ -n "$LATEST" ]] || { echo "no stable CEF build for $PLATFORM" >&2; exit 1; }

if [[ "$LATEST" == "$INSTALLED" ]]; then
  echo "✓ CEF $INSTALLED is the latest stable"
  exit 0
fi
echo "installed: $INSTALLED"
echo "latest stable: $LATEST"
echo "update: scripts/fetch-cef.sh   (then follow README > Maintaining Brick)"
exit 10
