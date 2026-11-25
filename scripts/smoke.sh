#!/bin/bash
# Runs scripted smoke scenarios against build/Brick.app (build it first with scripts/bundle.sh, a debug build).
# Usage: scripts/smoke.sh <scenario> [chrome|alloy] [data-dir]      (engine defaults to chrome)
#        scripts/smoke.sh all [chrome|alloy]                        every scenario in turn; fails if any fails
# Chrome style is Brick's default engine, so "chrome" leaves the engine setting alone; "alloy" forces the classic
# engine with BRICK_CHROME_STYLE=0. A data-dir (under build/smoke/) is reused as is, so two runs can share data
# (cookies-set, then cookies-check).
# Always uses a throwaway data directory under build/smoke/ and quits only the copy it launched, so a Brick you
# are running yourself is left alone. Prints the [smoke] and [page] lines; exits 0 when "[smoke] done" was seen.
set -uo pipefail
cd "$(dirname "$0")/.."

run_scenario() {  # scenario engine [data-dir]
  local scenario="$1" engine="$2"
  local stamp dir log
  stamp="$(date +%Y%m%d-%H%M%S)"
  dir="${3:-$PWD/build/smoke/$scenario-$engine-$stamp}"
  log="$PWD/build/smoke/$scenario-$engine-$stamp.log"
  mkdir -p "$PWD/build/smoke" "$dir"

  local envs=(BRICK_SMOKE="$scenario" BRICK_SUPPORT_DIR="$dir" BRICK_PAGE_DEBUG=1)
  [ "$engine" = "alloy" ] && envs+=(BRICK_CHROME_STYLE=0)
  env "${envs[@]}" "$PWD/build/Brick.app/Contents/MacOS/Brick" >"$log" 2>&1 &
  local pid=$!

  for _ in $(seq 1 120); do
    grep -q "\[smoke\] done" "$log" 2>/dev/null && break
    kill -0 "$pid" 2>/dev/null || break
    sleep 1
  done
  sleep 1
  if kill -0 "$pid" 2>/dev/null; then
    kill "$pid" 2>/dev/null || true
    sleep 2
    kill -9 "$pid" 2>/dev/null || true
  fi

  grep -E "\[smoke\]|\[page\]" "$log" || echo "(no smoke lines; see $log)"
  grep -q "\[smoke\] done" "$log"
}

SCENARIO="${1:?usage: scripts/smoke.sh <scenario|all> [chrome|alloy] [data-dir]}"
ENGINE="${2:-chrome}"

if [ "$SCENARIO" = "all" ]; then
  failed=0
  for s in basic focus overlays split peek peek-esc little extensions collapsed swipe space-swipe memory-saver; do
    echo "== $s ($ENGINE)"
    run_scenario "$s" "$ENGINE" >/tmp/smoke-all.out 2>&1 || { failed=1; echo "FAIL $s"; cat /tmp/smoke-all.out; }
  done
  shared="$PWD/build/smoke/all-$ENGINE-$(date +%Y%m%d-%H%M%S)"
  echo "== cookies ($ENGINE)"
  run_scenario cookies-set "$ENGINE" "$shared" >/tmp/smoke-all.out 2>&1 || { failed=1; echo "FAIL cookies-set"; cat /tmp/smoke-all.out; }
  run_scenario cookies-check "$ENGINE" "$shared" >/tmp/smoke-all.out 2>&1 || { failed=1; echo "FAIL cookies-check"; cat /tmp/smoke-all.out; }
  grep -q "default cookie=1 named cookie=1" /tmp/smoke-all.out || { failed=1; echo "FAIL cookies persisted"; }
  [ "$failed" = 0 ] && echo "all scenarios passed ($ENGINE)"
  exit "$failed"
fi

run_scenario "$SCENARIO" "$ENGINE" "${3:-}"
