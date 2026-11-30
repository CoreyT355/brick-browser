#!/bin/bash
# Copies Brick's Chromium sources (chromium/src next to this script) into a Chromium checkout and builds there;
# prints only the errors.
# Usage: chromium/compile-brick.sh [ninja args] <target>       e.g. chromium/compile-brick.sh chrome
#   BRICK_CHROMIUM_SRC  the checkout's src folder (default /Volumes/BrickChromium/chromium/src)
#   BRICK_OUT           output folder inside it (default out/BrickRelease)
#   BRICK_DEPOT_TOOLS   depot_tools folder to put on PATH (otherwise autoninja must already be on PATH)
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="${BRICK_CHROMIUM_SRC:-/Volumes/BrickChromium/chromium/src}"
OUT="${BRICK_OUT:-out/BrickRelease}"
[[ -d "$SRC/chrome" ]] || { echo "✗ no Chromium checkout at $SRC (set BRICK_CHROMIUM_SRC)" >&2; exit 1; }

for d in browser renderer common; do
  mkdir -p "$SRC/chrome/$d/brick"
  cp "$HERE/src/chrome/$d/brick/"* "$SRC/chrome/$d/brick/"
done

DEPOT="${BRICK_DEPOT_TOOLS:-}"
[[ -z "$DEPOT" && -d /Volumes/BrickChromium/depot_tools ]] && DEPOT=/Volumes/BrickChromium/depot_tools
[[ -n "$DEPOT" ]] && export PATH="$DEPOT:$PATH"
export DEPOT_TOOLS_UPDATE=0
command -v autoninja >/dev/null || { echo "✗ autoninja not found: put depot_tools on PATH or set BRICK_DEPOT_TOOLS" >&2; exit 1; }

cd "$SRC" && autoninja -C "$OUT" "$@" 2>&1 | grep -E "error:|note: candidate|finished" | sed 's/\x1b\[[0-9;]*m//g' | head -40
