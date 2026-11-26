#!/bin/bash
# Runs scripts/build-cef.sh under /usr/bin/time, keeps the Mac awake (caffeinate -ims: the
# display may still sleep) and starts the memory watchdog.
# Usage: scripts/run-cef-build.sh <log file> [build-cef.sh args, e.g. --no-update]
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
log="${1:?usage: run-cef-build.sh <log file> [build-cef.sh args]}"; shift
export LOG_DIR="${LOG_DIR:-$(dirname "$log")}"
date +%s > "$log.start"
( /usr/bin/time "$ROOT/scripts/build-cef.sh" "$@"; echo "exit=$?" ) > "$log" 2>&1 &
pid=$!
caffeinate -ims -w $pid &
sleep 3; "$ROOT/scripts/cef-watchdog.sh" &
wait $pid
tail -1 "$log"
