#!/bin/bash
# Rebuild Chromium (incremental), re-bundle Brick, run one smoke scenario. Usage: iterate.sh [scenario] [timeout-s]
set -uo pipefail
S="${1:-basic}"; T="${2:-90}"
/Volumes/BrickChromium/proto/compile-brick.sh chrome || exit 1
/Volumes/BrickChromium/brick-native/scripts/bundle-chromium.sh 2>&1 | grep -E "error:|✓" | head -5
d=/Volumes/BrickChromium/proto/support-$S-$(date +%H%M%S); mkdir -p $d
cd /Volumes/BrickChromium/chromium/src/out/Brick
BRICK_SMOKE=$S BRICK_SUPPORT_DIR=$d BRICK_PAGE_DEBUG=1 ./Brick.app/Contents/MacOS/Brick > $d.log 2>&1 &
pid=$!
[ "${FRONT:-}" = 1 ] && ( sleep 3; osascript -e "tell application \"System Events\" to set frontmost of (first process whose unix id is $pid) to true" >/dev/null 2>&1 ) &
for i in $(seq 1 $T); do grep -q "\[smoke\] done" $d.log && break; kill -0 $pid 2>/dev/null || break; sleep 1; done
sleep 3; kill -0 $pid 2>/dev/null && { echo "(still running after done/timeout: pid $pid, killing)"; kill $pid; sleep 2; kill -9 $pid 2>/dev/null; }
echo "log=$d.log"
grep -E "\[smoke\]|FATAL|Check failed|DCHECK" $d.log | head -20
grep -m1 -A25 "FATAL" $d.log | grep -E "^[0-9]+ +lib|^[0-9]+ +Brick" | head -18 | cut -c1-170
