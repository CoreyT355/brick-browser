#!/bin/bash
# Runs scripted smoke scenarios against build/Brick.app (build it first with scripts/bundle.sh, a debug build), or the
# app BRICK_APP names (for example Brick on our own Chromium build, <chromium out>/Brick.app).
# Usage: scripts/smoke.sh <scenario> [chrome|alloy] [data-dir]      (engine defaults to chrome)
#        scripts/smoke.sh all [chrome|alloy]                        every scenario in turn; fails if any fails
# Chrome style is Brick's default engine, so "chrome" leaves the engine setting alone; "alloy" forces the classic
# engine with BRICK_CHROME_STYLE=0. A data-dir (under build/smoke/) is reused as is, so two runs can share data
# (cookies-set, then cookies-check).
# Always uses a throwaway data directory under build/smoke/ and quits only the copy it launched, so a Brick you
# are running yourself is left alone. Prints the [smoke] and [page] lines; exits 0 when "[smoke] done" was seen.
set -uo pipefail
cd "$(dirname "$0")/.."
APP="${BRICK_APP:-$PWD/build/Brick.app}"

run_scenario() {  # scenario engine [data-dir]
  local scenario="$1" engine="$2"
  local stamp dir log
  stamp="$(date +%Y%m%d-%H%M%S)"
  dir="${3:-$PWD/build/smoke/$scenario-$engine-$stamp}"
  log="$PWD/build/smoke/$scenario-$engine-$stamp.log"
  mkdir -p "$PWD/build/smoke" "$dir"

  local envs=(BRICK_SMOKE="$scenario" BRICK_SUPPORT_DIR="$dir" BRICK_PAGE_DEBUG=1 BRICK_SMOKE_FRONT="${BRICK_SMOKE_FRONT:-}")
  [ "$engine" = "alloy" ] && envs+=(BRICK_CHROME_STYLE=0)
  if [ "$scenario" = "extension-popup" ]; then
    # The test extension (its fixed key gives it this ID), loaded unpacked and pinned to Chrome's toolbar beforehand.
    envs+=(BRICK_TEST_EXTENSION="$PWD/Tests/SmokeExtension")
    mkdir -p "$dir/Chromium/Default"
    [ -f "$dir/Chromium/Default/Preferences" ] ||
      echo '{"extensions":{"pinned_extensions":["lnpilleohjicgekfbeblhcdopfljmnhe"]}}' >"$dir/Chromium/Default/Preferences"
  fi
  local started
  started="$(date +%s)"
  env "${envs[@]}" "$APP/Contents/MacOS/Brick" >"$log" 2>&1 &
  local pid=$!
  [ -n "${BRICK_SMOKE_PIDFILE:-}" ] && echo "$pid" >"$BRICK_SMOKE_PIDFILE"
  # BRICK_SMOKE_FRONT=1: bring the test copy to the front (by its pid, so a Brick you are running is left alone).
  if [ "${BRICK_SMOKE_FRONT:-}" = "1" ]; then
    ( sleep 3; osascript -e "tell application \"System Events\" to set frontmost of (first process whose unix id is $pid) to true" >/dev/null 2>&1 ) &
  fi

  local limit="${BRICK_SMOKE_TIMEOUT:-120}"
  for _ in $(seq 1 "$limit"); do
    grep -q "\[smoke\] done" "$log" 2>/dev/null && break
    kill -0 "$pid" 2>/dev/null || break
    sleep 1
  done
  # After "done" the scenario quits Brick normally (NSApp.terminate): that path must finish too.
  local hung=0
  for _ in $(seq 1 15); do kill -0 "$pid" 2>/dev/null || break; sleep 1; done
  if kill -0 "$pid" 2>/dev/null; then
    hung=1
    kill "$pid" 2>/dev/null || true
    sleep 2
    kill -9 "$pid" 2>/dev/null || true
  fi
  wait "$pid" 2>/dev/null
  local status=$?

  grep -E "\[smoke\]|\[page\]|\[brick-crash\]" "$log" || echo "(no smoke lines; see $log)"
  local ok=0
  grep -q "\[smoke\] done" "$log" || ok=1
  check_crashes "$pid" "$started" "$log" || ok=1
  if [ "$hung" = 1 ]; then
    echo "[smoke] FAIL: Brick did not quit within 15 s (killed)"; ok=1
  elif [ "$status" -ge 128 ]; then
    echo "[smoke] FAIL: Brick ended with signal $((status - 128))"; ok=1
  fi
  return "$ok"
}

# Fails (and prints them) when this run left crash traces: "[brick-crash]" lines in the log (a page process died),
# or macOS crash reports from the test copy's process or one of its helpers (GPU, renderers, network...). Reports
# are matched by pid / parent pid, so crashes of a Brick you are running yourself are not counted.
check_crashes() {  # pid started-epoch log
  local pid="$1" started="$2" log="$3" found=0
  if grep -q "\[brick-crash\]" "$log"; then
    echo "[smoke] FAIL: a page process died during the run"; found=1
  fi
  sleep 2  # ReportCrash writes the report a moment after the process dies
  local reports="$HOME/Library/Logs/DiagnosticReports"
  [ -d "$reports" ] || return "$found"
  while IFS= read -r -d '' report; do
    [ "$(stat -f %m "$report")" -ge "$started" ] || continue
    # Line 2 onwards of an .ips file is JSON with "pid", "parentPid", "procName" and the crashed thread.
    if summary="$(python3 -I - "$report" "$pid" <<'EOF'
import json, sys
path, pid = sys.argv[1], int(sys.argv[2])
try:
    body = json.loads(open(path, encoding="utf-8", errors="replace").read().split("\n", 1)[1])
except Exception:
    sys.exit(1)
if pid not in (body.get("pid"), body.get("parentPid")):
    sys.exit(1)
exc = body.get("exception", {})
frames, images = [], body.get("usedImages", [])
for thread in body.get("threads", []):
    if thread.get("triggered"):
        for f in thread.get("frames", [])[:6]:
            frames.append(f.get("symbol", "?"))
print(f'{body.get("procName", "?")} {exc.get("type", "")} {exc.get("signal", "")}: ' + " < ".join(frames))
EOF
)"; then
      echo "[smoke] FAIL: crash report $(basename "$report")"
      echo "        $summary"
      found=1
    fi
  done < <(find "$reports" -maxdepth 1 \( -name 'Brick*.ips' -o -name 'Brick*.crash' -o -name 'Chromium*.ips' \) -print0 2>/dev/null)
  return "$found"
}

# Switches Chrome's password saving and address / card autofill back on in every profile's Preferences file under
# a Chromium data folder, as a person would in chrome://settings. Fails when there are fewer than two profiles.
reenable_credentials() {  # chromium-dir
  python3 -I - "$1" <<'PY'
import glob, json, sys
files = glob.glob(sys.argv[1] + "/*/Preferences")
for f in files:
    p = json.load(open(f))
    p["credentials_enable_service"] = True
    p["credentials_enable_autosignin"] = True
    p.setdefault("autofill", {}).update(profile_enabled=True, credit_card_enabled=True)
    json.dump(p, open(f, "w"))
print(f"switched credential storage back on in {len(files)} profiles")
sys.exit(0 if len(files) >= 2 else 1)
PY
}

SCENARIO="${1:?usage: scripts/smoke.sh <scenario|all> [chrome|alloy] [data-dir]}"
ENGINE="${2:-chrome}"

if [ "$SCENARIO" = "all" ]; then
  failed=0
  for s in basic focus overlays split peek peek-esc little extensions extension-popup collapsed swipe space-swipe memory-saver viewport drag-areas; do
    echo "== $s ($ENGINE)"
    run_scenario "$s" "$ENGINE" >/tmp/smoke-all.out 2>&1 || { failed=1; echo "FAIL $s"; cat /tmp/smoke-all.out; }
  done
  shared="$PWD/build/smoke/all-$ENGINE-$(date +%Y%m%d-%H%M%S)"
  echo "== cookies ($ENGINE)"
  run_scenario cookies-set "$ENGINE" "$shared" >/tmp/smoke-all.out 2>&1 || { failed=1; echo "FAIL cookies-set"; cat /tmp/smoke-all.out; }
  run_scenario cookies-check "$ENGINE" "$shared" >/tmp/smoke-all.out 2>&1 || { failed=1; echo "FAIL cookies-check"; cat /tmp/smoke-all.out; }
  grep -q "default cookie=1 named cookie=1" /tmp/smoke-all.out || { failed=1; echo "FAIL cookies persisted"; }
  # Brick stores no passwords, cards or addresses (BKProfile bk_applyBrickPreferences). The credentials scenario
  # reads the live preferences in the default, a named and a private profile; then they are switched back on in
  # every profile's Preferences file (what chrome://settings would save) and a second launch must turn them off again.
  if [ "$ENGINE" = "chrome" ]; then
    echo "== credentials ($ENGINE)"
    creds="$PWD/build/smoke/credentials-$ENGINE-$(date +%Y%m%d-%H%M%S)"
    run_scenario credentials "$ENGINE" "$creds" >/tmp/smoke-all.out 2>&1 || { failed=1; echo "FAIL credentials (fresh profiles)"; cat /tmp/smoke-all.out; }
    reenable_credentials "$creds/Chromium" || { failed=1; echo "FAIL could not switch credential storage back on"; }
    run_scenario credentials "$ENGINE" "$creds" >/tmp/smoke-all.out 2>&1 || { failed=1; echo "FAIL credentials (after switching them back on)"; cat /tmp/smoke-all.out; }
  fi
  [ "$failed" = 0 ] && echo "all scenarios passed ($ENGINE)"
  exit "$failed"
fi

run_scenario "$SCENARIO" "$ENGINE" "${3:-}"
