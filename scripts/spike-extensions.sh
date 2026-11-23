#!/bin/bash
# Extensions feasibility spike (see docs/extensions-feasibility.md).
# Usage: scripts/spike-extensions.sh [A|B|C] [url]
#        scripts/spike-extensions.sh V [none|normal]
#   A  Chrome runtime style requested for every browser
#   B  --load-extension=<test extension> (Alloy, the default style)
#   C  like B, and opens chrome://extensions
#   V  Chrome-style CEF Views windows (BRICK_CHROME_SPIKE, docs/chrome-style-feasibility.md) with the test
#      extension, a throwaway cache under build/spike-ext/ and the given Chrome toolbar type. Only the copy it
#      launches is quit; a Brick you are running yourself is left alone.
# Writes the test extension to build/spike-ext/ and launches build/Brick.app with BRICK_EXT_SPIKE set.
# Probe results are logged to build/spike-ext/spike-<approach>.log as "[ext-spike] ..." lines.
# It does not modify anything outside build/.
set -euo pipefail
cd "$(dirname "$0")/.."
APPROACH="${1:-B}"
URL="${2:-https://example.com/}"
EXT="$PWD/build/spike-ext/extension"
mkdir -p "$EXT"

cat > "$EXT/manifest.json" <<'JSON'
{
  "manifest_version": 3,
  "name": "Brick Spike Extension",
  "version": "1.0",
  "description": "Marks pages so the spike can see that content scripts run.",
  "content_scripts": [
    { "matches": ["https://*/*", "http://*/*"], "js": ["content.js"], "run_at": "document_start" }
  ],
  "action": { "default_title": "Brick Spike", "default_popup": "popup.html" }
}
JSON
cat > "$EXT/content.js" <<'JS'
document.documentElement.dataset.brickExt = "1";
JS
cat > "$EXT/popup.html" <<'HTML'
<!doctype html><meta charset="utf-8"><title>Brick Spike Popup</title><body style="width:200px;padding:12px"><h3>Brick Spike</h3><script src="popup.js"></script>
HTML
cat > "$EXT/popup.js" <<'JS'
// Reports which extension APIs exist in this runtime.
const apis = ["runtime", "storage", "tabs", "action", "scripting", "webRequest", "declarativeNetRequest"];
document.title = "api:" + apis.map(a => a + "=" + (typeof (self.chrome && chrome[a]))).join(",");
JS

if [ "$APPROACH" = "V" ]; then
  TOOLBAR="${2:-none}"; [ "$TOOLBAR" = "webstore" ] && TOOLBAR=normal
  LOG="$PWD/build/spike-ext/spike-V.log"
  [ "$TOOLBAR" = "normal" ] && LOG="$PWD/build/spike-ext/spike-V-normal.log"
  [ "${2:-}" = "webstore" ] && LOG="$PWD/build/spike-ext/spike-V-webstore.log"
  CACHE="$PWD/build/spike-ext/cache-V-$TOOLBAR-$(date +%s)"
  # V uses its own copy of the test extension that also requests the permissions whose APIs it checks
  # (Chrome only exposes chrome.storage / scripting / webRequest / declarativeNetRequest when requested).
  PERMS="$PWD/build/spike-ext/extension-perms"
  mkdir -p "$PERMS"
  cp "$EXT/content.js" "$EXT/popup.html" "$PERMS/"
  cat > "$PERMS/sw.js" <<'JS'
// Background service worker: proves a service worker starts by writing a marker to chrome.storage.local.
chrome.runtime.onInstalled.addListener(() => chrome.storage.local.set({ sw: "1" }));
chrome.storage.local.set({ swStarted: String(Date.now()) });
JS
  cat > "$PERMS/popup.js" <<'JS'
// Reports which extension APIs exist in this runtime, and whether the service worker wrote its marker.
const apis = ["runtime", "storage", "tabs", "action", "scripting", "webRequest", "declarativeNetRequest"];
const base = "api:" + apis.map(a => a + "=" + (typeof (self.chrome && chrome[a]))).join(",");
document.title = base;
if (self.chrome && chrome.storage) chrome.storage.local.get(["sw", "swStarted"], v => { document.title = base + ",sw=" + (v.sw || null) + ",swStarted=" + (v.swStarted ? "yes" : "no"); });
JS
  cat > "$PERMS/manifest.json" <<'JSON'
{
  "manifest_version": 3,
  "name": "Brick Spike Extension (permissions)",
  "version": "1.0",
  "description": "Marks pages so the spike can see that content scripts run, and requests the APIs it probes.",
  "permissions": ["storage", "scripting", "webRequest", "declarativeNetRequest", "tabs"],
  "host_permissions": ["<all_urls>"],
  "background": { "service_worker": "sw.js" },
  "content_scripts": [
    { "matches": ["https://*/*", "http://*/*"], "js": ["content.js"], "run_at": "document_start" }
  ],
  "action": { "default_title": "Brick Spike", "default_popup": "popup.html" }
}
JSON
  EXT="$PERMS"
  mkdir -p "$CACHE"
  # Unpacked extension id: SHA-256 of the path, first 32 hex digits mapped 0-9a-f -> a-p.
  EXT_ID="$(printf '%s' "$EXT" | shasum -a 256 | cut -c1-32 | tr '0-9a-f' 'a-p')"
  # Real extensions (unpacked folders) the user supplied are loaded next to the test extension.
  LOADPATH="$EXT${BRICK_SPIKE_EXTENSIONS:+,$BRICK_SPIKE_EXTENSIONS}"
  TRIAL=all; [ "${2:-}" = "webstore" ] && { TRIAL=webstore; TOOLBAR=normal; }
  BRICK_CHROME_SPIKE=1 BRICK_CHROME_TOOLBAR="$TOOLBAR" BRICK_CHROME_CACHE="$CACHE" BRICK_EXT_ID="$EXT_ID" \
    BRICK_CHROME_TRIAL="$TRIAL" BRICK_SPIKE_EXTENSIONS="${BRICK_SPIKE_EXTENSIONS:-}" \
    BRICK_EXT_SPIKE=V BRICK_EXT_PATH="$LOADPATH" \
    "$PWD/build/Brick.app/Contents/MacOS/Brick" >"$LOG" 2>&1 &
  PID=$!
  echo "spike pid $PID"
  [ "$TRIAL" = "webstore" ] && echo "Try one install in the spike window, then close it (waiting up to 120 s)."
  LIMIT=70; [ "$TRIAL" = "webstore" ] && LIMIT=120
  for _ in $(seq 1 "$LIMIT"); do
    grep -q "\[ext-spike\] done" "$LOG" 2>/dev/null && break
    kill -0 "$PID" 2>/dev/null || break
    sleep 1
  done
  # BRICK_SPIKE_HOLD=<seconds> keeps the spike windows open after the scripted steps, to look at them by eye.
  if [ -n "${BRICK_SPIKE_HOLD:-}" ] && kill -0 "$PID" 2>/dev/null; then
    echo "holding the spike windows open for ${BRICK_SPIKE_HOLD} s (close them to end sooner)"
    for _ in $(seq 1 "$BRICK_SPIKE_HOLD"); do kill -0 "$PID" 2>/dev/null || break; sleep 1; done
  fi
  kill "$PID" 2>/dev/null || true
  sleep 2
  kill -9 "$PID" 2>/dev/null || true
  echo "approach V (toolbar $TOOLBAR), extension id $EXT_ID:"
  grep "ext-spike" "$LOG" || echo "(no spike log lines)"
  exit 0
fi

LOG="$PWD/build/spike-ext/spike-$APPROACH.log"
: > "$LOG"
pkill -x Brick 2>/dev/null || true
sleep 1
export BRICK_EXT_SPIKE="$APPROACH"
export BRICK_EXT_PATH="$EXT"
if [ "$APPROACH" = "A" ]; then unset BRICK_EXT_PATH; fi
"$PWD/build/Brick.app/Contents/MacOS/Brick" >"$LOG" 2>&1 &
sleep 5
if [ "$APPROACH" = "C" ]; then URL="chrome://extensions"; fi
open -a "$PWD/build/Brick.app" "$URL" || true
sleep 12
pkill -x Brick 2>/dev/null || true
echo "approach $APPROACH on $URL:"
grep "ext-spike" "$LOG" || echo "(no spike log lines)"
