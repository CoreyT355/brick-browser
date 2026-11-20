#!/usr/bin/env bash
# Builds Native/brick-adblock (Rust, release) -> target/release/libbrick_adblock.a
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
command -v cargo >/dev/null || { echo "Rust is required to build Brick: brew install rust"; exit 1; }
cd "$ROOT/Native/brick-adblock"
MACOSX_DEPLOYMENT_TARGET=14.0 cargo build --release --quiet
echo "✓ brick-adblock → Native/brick-adblock/target/release/libbrick_adblock.a"
