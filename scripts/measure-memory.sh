#!/bin/bash
# Memory use of a test copy of Brick as it opens six real sites one by one.
# Usage: scripts/measure-memory.sh [chrome|alloy]
#        BRICK_MEMORY_DETAIL=1 (each process at the last step) or =steps (at every step)
#        BRICK_APP=<path to Brick.app> scripts/measure-memory.sh     another build, e.g. Brick on our own Chromium
# Runs the "memory" smoke scenario (throwaway profile under build/smoke/) and, after each site settles, sums the
# physical footprint (what Activity Monitor's Memory column shows) of the test copy and every process it started
# (found by parent pid, so a Brick you are running yourself isn't counted). Also prints how long the test copy took
# to show its window, the CPU time all its processes used, and the app's size on disk.
set -uo pipefail  # not -e: grep -c and vmmap fail harmlessly while processes come and go
cd "$(dirname "$0")/.."
ENGINE="${1:-chrome}"
APP="${BRICK_APP:-$PWD/build/Brick.app}"
PIDFILE="$(mktemp -t brick-memory)"
started=$(python3 -c 'import time; print(time.time())')
BRICK_APP="$APP" BRICK_SMOKE_PIDFILE="$PIDFILE" scripts/smoke.sh memory "$ENGINE" >/dev/null 2>&1 &
for _ in $(seq 1 50); do [ -s "$PIDFILE" ] && break; sleep 0.1; done
MAIN="$(cat "$PIDFILE")"
sleep 1
LOG=$(ls -t build/smoke/memory-"$ENGINE"-*.log | head -1)

tree() {  # the process and its descendants
  echo "$1"
  local child
  for child in $(pgrep -P "$1"); do tree "$child"; done
}

# Window shown: the scenario logs its first step as soon as Brick's window is up.
until grep -q "memory step 0" "$LOG" 2>/dev/null; do kill -0 "$MAIN" 2>/dev/null || break; sleep 0.1; done
python3 -c "import time; print('startup %.1f s (launch to window)' % (time.time() - $started))"

seen=0
while sleep 1; do
  n=$(grep -c "memory step" "$LOG" 2>/dev/null); [ -z "$n" ] && n=0
  while [ "$seen" -lt "$n" ]; do
    seen=$((seen+1)); step=$(grep "memory step" "$LOG" | sed -n "${seen}p" | sed 's/.*memory step //')
    # One pass: every process's footprint (vmmap in parallel, it is slow), command name and CPU time.
    tmp=$(mktemp -d -t brick-step); jobs_=()
    for p in $(tree "$MAIN"); do
      ( f=$(perl -e 'alarm 20; exec @ARGV' vmmap --summary $p 2>/dev/null | awk '/Physical footprint:/ {v=$3; u=substr(v,length(v)); x=substr(v,1,length(v)-1); if(u=="G") x*=1024; else if(u=="K") x/=1024; print x; exit}')
        [ -n "$f" ] || exit 0
        sec=$(ps -o time= -p "$p" 2>/dev/null | awk -F'[:.]' '{ if (NF==3) print $1*60+$2; else if (NF==4) print $1*3600+$2*60+$3; }')
        name=$(ps -o command= -p "$p" 2>/dev/null | awk '{ if (match($0, /--type=[a-z-]+/)) print substr($0, RSTART+7, RLENGTH-7); else print "browser" }')
        echo "$f ${sec:-0} $name" > "$tmp/$p" ) &
      jobs_+=($!)
    done
    wait "${jobs_[@]}"  # not the test copy's own job
    t=0; c=0; r=0; cpu=0; detail=""
    for f in "$tmp"/*; do
      [ -e "$f" ] || continue
      read -r mb sec name < "$f"
      t=$(echo "$t + $mb" | bc); c=$((c+1)); cpu=$((cpu + sec))
      [ "$name" = renderer ] && r=$((r+1))
      detail="$detail$(printf '\n    %-6s %-12s %6.0f MB %5s s cpu' "$(basename "$f")" "$name" "$mb" "$sec")"
    done
    rm -rf "$tmp"
    printf "step %-14s procs=%-3s renderers=%-3s footprint=%.0f MB\n" "$step" "$c" "$r" "$t"
    [ "${BRICK_MEMORY_DETAIL:-}" = steps ] && echo "$detail" | sed 1d
  done
  if grep -q "\[smoke\] done" "$LOG" 2>/dev/null; then
    # Measured at the last step, while every process was still running.
    echo "cpu ${cpu:-0} s (all processes still running at the last step)"
    [ "${BRICK_MEMORY_DETAIL:-}" = 1 ] && echo "processes at the last step:$detail"
    break
  fi
  kill -0 "$MAIN" 2>/dev/null || break
done
echo "app size $(du -sh "$APP" | cut -f1)"
grep -h "memory blocked" "$LOG" | sed 's/.*memory blocked/blocked/'
wait
rm -f "$PIDFILE"
