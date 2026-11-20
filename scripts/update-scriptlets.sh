#!/usr/bin/env bash
# Regenerates Resources/Adblock/scriptlets.json from a pinned release (default in fetch-scriptlets.sh).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
"$ROOT/scripts/fetch-scriptlets.sh" "$@"
node "$ROOT/scripts/build-scriptlets.mjs"
