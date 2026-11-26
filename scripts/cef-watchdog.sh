#!/bin/bash
# Stops the CEF build (only the processes it started) if free memory stays under 12%.
# Started by scripts/run-cef-build.sh; logs to $LOG_DIR/memory.log.
LOG_DIR="${LOG_DIR:-/Volumes/BrickChromium/logs}"
low=0
while pgrep -f "build-cef.sh" >/dev/null; do
  lvl=$(sysctl -n kern.memorystatus_level)
  echo "$(date +%T) free=${lvl}%" >> "$LOG_DIR/memory.log"
  if [ "$lvl" -lt 12 ]; then low=$((low+1)); else low=0; fi
  if [ "$low" -ge 2 ]; then
    echo "$(date +%T) WATCHDOG: free memory ${lvl}% -> stopping build" | tee -a "$LOG_DIR/memory.log"
    pkill -INT -f "siso.*Release_GN_"; sleep 5; pkill -f "build-cef.sh"; pkill -f "siso.*Release_GN_"
    exit 1
  fi
  sleep 5
done
