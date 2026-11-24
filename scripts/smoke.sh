#!/bin/bash
# Runs one scripted smoke scenario against build/Brick.app (build it first with scripts/bundle.sh, a debug build).
# Usage: scripts/smoke.sh <scenario> [chrome|alloy] [data-dir]      (engine defaults to chrome)
# A data-dir (under build/smoke/) is reused as is, so two runs can share data (cookies-set, then cookies-check).
# Always uses a throwaway data directory under build/smoke/ and quits only the copy it launched, so a Brick you
# are running yourself is left alone. Prints the [smoke] and [page] lines; exits 0 when "[smoke] done" was seen.
set -uo pipefail
cd "$(dirname "$0")/.."
SCENARIO="${1:?usage: scripts/smoke.sh <scenario> [chrome|alloy]}"
ENGINE="${2:-chrome}"
STAMP="$(date +%Y%m%d-%H%M%S)"
DIR="${3:-$PWD/build/smoke/$SCENARIO-$ENGINE-$STAMP}"
LOG="$PWD/build/smoke/$SCENARIO-$ENGINE-$STAMP.log"
mkdir -p "$PWD/build/smoke" "$DIR"

ENVS=(BRICK_SMOKE="$SCENARIO" BRICK_SUPPORT_DIR="$DIR" BRICK_PAGE_DEBUG=1)
[ "$ENGINE" = "chrome" ] && ENVS+=(BRICK_CHROME_STYLE=1)
env "${ENVS[@]}" "$PWD/build/Brick.app/Contents/MacOS/Brick" >"$LOG" 2>&1 &
PID=$!

for _ in $(seq 1 120); do
  grep -q "\[smoke\] done" "$LOG" 2>/dev/null && break
  kill -0 "$PID" 2>/dev/null || break
  sleep 1
done
sleep 1
if kill -0 "$PID" 2>/dev/null; then
  kill "$PID" 2>/dev/null || true
  sleep 2
  kill -9 "$PID" 2>/dev/null || true
fi

grep -E "\[smoke\]|\[page\]" "$LOG" || echo "(no smoke lines; see $LOG)"
grep -q "\[smoke\] done" "$LOG"
