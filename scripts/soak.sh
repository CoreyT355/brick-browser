#!/bin/bash
# Soak test: runs the "soak" smoke scenario (BRICK_SOAK_ROUNDS rounds, default 10, about 35 s each) in a test copy of
# build/Brick.app with a throwaway profile, and after every round records the total memory footprint and the number of
# Brick processes. Fails when the run crashed, hung or failed (scripts/smoke.sh's checks), or when the last round uses
# more than BRICK_SOAK_MAX_GROWTH percent (default 35) more memory, or more than 2 more processes, than round 2 (round 1
# warms caches up). Each round closes everything it opened, so steady growth points at a leak.
# Usage: scripts/soak.sh [chrome|alloy]
set -uo pipefail  # not -e: grep and vmmap fail harmlessly while processes come and go
cd "$(dirname "$0")/.."
ENGINE="${1:-chrome}"
ROUNDS="${BRICK_SOAK_ROUNDS:-10}"
MAX_GROWTH="${BRICK_SOAK_MAX_GROWTH:-35}"
OUT="$(mktemp -t brick-soak)"

BRICK_SOAK_ROUNDS="$ROUNDS" BRICK_SMOKE_TIMEOUT=$((ROUNDS * 70 + 60)) scripts/smoke.sh soak "$ENGINE" >"$OUT" 2>&1 &
SMOKE=$!
sleep 3
LOG=$(ls -t build/smoke/soak-"$ENGINE"-*.log | head -1)

sample() {  # prints "<footprint MB> <processes>" for every process of build/Brick.app
  local total=0 count=0 f
  for p in $(pgrep -f "/build/Brick.app/Contents"); do
    f=$(vmmap --summary "$p" 2>/dev/null | awk '/Physical footprint:/ {v=$3; u=substr(v,length(v)); x=substr(v,1,length(v)-1); if(u=="G") x*=1024; else if(u=="K") x/=1024; print x; exit}')
    [ -n "$f" ] && total=$(echo "$total + $f" | bc) && count=$((count + 1))
  done
  printf "%.0f %d\n" "$total" "$count"
}

seen=0
declare -a MEM PROCS
while kill -0 "$SMOKE" 2>/dev/null; do
  n=$(grep -c "\[smoke\] soak round" "$LOG" 2>/dev/null); [ -z "$n" ] && n=0
  while [ "$seen" -lt "$n" ]; do
    seen=$((seen + 1))
    line=$(grep "\[smoke\] soak round" "$LOG" | sed -n "${seen}p" | sed 's/.*soak round //')
    read -r mem procs <<<"$(sample)"
    [ "$procs" -gt 0 ] || { echo "✗ round $seen: no Brick processes to measure"; exit 1; }
    MEM[$seen]=$mem; PROCS[$seen]=$procs
    printf "round %-28s footprint=%5s MB  processes=%s\n" "$line" "$mem" "$procs"
  done
  sleep 1
done
wait "$SMOKE"; smoke_status=$?

failed=0
if [ "$smoke_status" != 0 ]; then
  echo "✗ the soak scenario failed:"; grep -E "\[smoke\] (FAIL|no )|\[brick-crash\]" "$OUT" | sed 's/^/  /'; tail -3 "$OUT" | sed 's/^/  /'
  failed=1
fi
if [ "$seen" -lt 3 ]; then
  echo "✗ only $seen rounds were measured"; failed=1
else
  # The last rounds averaged (one sample is noisy: Chromium frees memory in bursts) against round 2.
  first=${MEM[2]}
  tail_count=$(( seen - 2 < 3 ? seen - 2 : 3 )); sum=0
  for ((i = seen - tail_count + 1; i <= seen; i++)); do sum=$((sum + MEM[i])); done
  last=$((sum / tail_count))
  growth=$(( (last - first) * 100 / (first > 0 ? first : 1) ))
  echo "memory: round 2 ${first} MB → last $tail_count rounds ${last} MB on average (${growth}%); processes ${PROCS[2]} → ${PROCS[$seen]}"
  if [ "$growth" -gt "$MAX_GROWTH" ]; then echo "✗ memory grew more than ${MAX_GROWTH}% over the run (a leak?)"; failed=1; fi
  if [ "${PROCS[$seen]}" -gt $(( ${PROCS[2]} + 2 )) ]; then echo "✗ processes piled up (closed tabs' renderers not exiting?)"; failed=1; fi
fi
[ "$failed" = 0 ] && echo "✓ soak passed ($seen rounds, $ENGINE)"
rm -f "$OUT"
exit "$failed"
