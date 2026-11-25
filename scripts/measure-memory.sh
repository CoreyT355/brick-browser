#!/bin/bash
# Memory use of a test copy of Brick as it opens six real sites one by one.
# Usage: scripts/measure-memory.sh [chrome|alloy]
# Runs the "memory" smoke scenario (throwaway profile under build/smoke/) and, after each site settles, sums the
# physical footprint (what Activity Monitor's Memory column shows) of every process of build/Brick.app.
set -uo pipefail  # not -e: grep -c and vmmap fail harmlessly while processes come and go
cd "$(dirname "$0")/.."
ENGINE="${1:-chrome}"
scripts/smoke.sh memory "$ENGINE" >/dev/null 2>&1 &
sleep 3
LOG=$(ls -t build/smoke/memory-"$ENGINE"-*.log | head -1)
seen=0
while sleep 1; do
  n=$(grep -c "memory step" "$LOG" 2>/dev/null); [ -z "$n" ] && n=0
  while [ "$seen" -lt "$n" ]; do
    seen=$((seen+1)); step=$(grep "memory step" "$LOG" | sed -n "${seen}p" | sed 's/.*memory step //')
    t=0; c=0; r=0
    for p in $(pgrep -f "/build/Brick.app/Contents"); do
      f=$(vmmap --summary $p 2>/dev/null | awk '/Physical footprint:/ {v=$3; u=substr(v,length(v)); x=substr(v,1,length(v)-1); if(u=="G") x*=1024; else if(u=="K") x/=1024; print x; exit}')
      [ -n "$f" ] && t=$(echo "$t + $f" | bc) && c=$((c+1))
      ps -o comm= -p $p | grep -q Renderer && r=$((r+1))
    done
    printf "step %-14s procs=%-3s renderers=%-3s footprint=%.0f MB\n" "$step" "$c" "$r" "$t"
  done
  grep -q "\[smoke\] done" "$LOG" 2>/dev/null && break
done
