#!/bin/bash
# Copies the Brick engine sources into Chromium and compiles just those objects; prints only the errors.
set -uo pipefail
# BRICK_OUT picks the output folder: out/Brick (component build, the default) or out/BrickRelease.
OUT="${BRICK_OUT:-out/Brick}"
SRC=/Volumes/BrickChromium/chromium/src
cp /Volumes/BrickChromium/proto/src/chrome/browser/brick/* "$SRC/chrome/browser/brick/"
cp /Volumes/BrickChromium/proto/src/chrome/renderer/brick/* "$SRC/chrome/renderer/brick/"
cp /Volumes/BrickChromium/proto/src/chrome/common/brick/* "$SRC/chrome/common/brick/"
export PATH="/Volumes/BrickChromium/depot_tools:$PATH" DEPOT_TOOLS_UPDATE=0
cd "$SRC" && autoninja -C "$OUT" "$@" 2>&1 | grep -E "error:|note: candidate|finished" | sed 's/\x1b\[[0-9;]*m//g' | head -40
