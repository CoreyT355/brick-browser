#!/usr/bin/env bash
# Rebuilds Resources/Adblock/ubo-engine.js from uBlock Origin's source (GPLv3).
# Needs Node (build time only). Without Node, the committed bundle is used as is.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if ! command -v node >/dev/null; then
  [[ -f "$ROOT/Resources/Adblock/ubo-engine.js" ]] || { echo "Node is required to build the ad blocker engine"; exit 1; }
  echo "• Node not found; using the committed ubo-engine.js"; exit 0
fi
"$ROOT/scripts/fetch-ubo.sh"
[[ -d "$ROOT/Native/ubo-engine/node_modules/esbuild" ]] || (cd "$ROOT/Native/ubo-engine" && npm install --silent --no-audit --no-fund)
node "$ROOT/scripts/build-ubo-engine.mjs"
echo "✓ ubo-engine.js"
