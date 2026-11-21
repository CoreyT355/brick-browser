#!/bin/bash
# Extensions feasibility spike (see docs/extensions-feasibility.md).
# Usage: scripts/spike-extensions.sh [A|B|C] [url]
#   A  Chrome runtime style requested for every browser
#   B  --load-extension=<test extension> (Alloy, the default style)
#   C  like B, and opens chrome://extensions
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
