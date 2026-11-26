#!/usr/bin/env bash
# Builds CEF (and Chromium) from source with CEF's automate-git.py and leaves a
# "minimal" binary distribution with the same layout as the prebuilt one that
# scripts/fetch-cef.sh downloads. scripts/install-cef.sh then copies it into
# third_party/cef. See docs/chromium-build.md.
#
#   CEF_ROOT=/Volumes/BrickChromium/cef scripts/build-cef.sh            # checkout + patch + build
#   CEF_ROOT=... scripts/build-cef.sh --no-update                       # rebuild after a patch change
#
# Everything big (Chromium checkout, out/, depot_tools, CIPD/vpython/siso
# caches, temp files) lives under CEF_ROOT, which should be on a large APFS
# volume. Nothing big goes to the internal disk.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CEF_ROOT="${CEF_ROOT:-/Volumes/BrickChromium/cef}"
DEPOT_TOOLS="${DEPOT_TOOLS:-$(dirname "$CEF_ROOT")/depot_tools}"

# The CEF release Brick tracks. Branch = Chromium's branch build number.
# 143 is the newest branch whose Chromium builds with Xcode 26.0's macOS 26.0 SDK (build/config/mac/mac_sdk.gni:
# mac_sdk_official_version); 144 wants 26.1, 145-148 26.2, 149 26.4, 150-156 26.5, 158 27.0. See docs/chromium-build.md.
CEF_BRANCH="${CEF_BRANCH:-7499}"
CEF_COMMIT="${CEF_COMMIT:-dd46a37}"   # 143.0.14+gdd46a37+chromium-143.0.7499.193

[[ -d "$DEPOT_TOOLS" ]] || git clone https://chromium.googlesource.com/chromium/tools/depot_tools.git "$DEPOT_TOOLS"
# One source tree per CEF branch: with --no-chromium-history, automate-git.py only runs gclient sync for a new
# checkout, so switching branches inside one tree (or retrying a failed first sync) silently skips the sync.
CODE="${CEF_CODE_DIR:-$CEF_ROOT/code-$CEF_BRANCH}"
AUTOMATE_PY="$CEF_ROOT/automate-git-$CEF_COMMIT.py"
mkdir -p "$CODE" "$CEF_ROOT/cache" "$CEF_ROOT/tmp"
[[ -f "$AUTOMATE_PY" ]] || curl -fsSL \
  "https://raw.githubusercontent.com/chromiumembedded/cef/$CEF_COMMIT/tools/automate/automate-git.py" \
  -o "$AUTOMATE_PY"

export PATH="$DEPOT_TOOLS:$PATH"
export DEPOT_TOOLS_UPDATE=0
export TMPDIR="$CEF_ROOT/tmp"
export XDG_CACHE_HOME="$CEF_ROOT/cache"
export CIPD_CACHE_DIR="$CEF_ROOT/cache/cipd"
export VPYTHON_VIRTUALENV_ROOT="$CEF_ROOT/cache/vpython"
export GIT_CACHE_PATH="$CEF_ROOT/cache/git"

# Stock official build, like the Spotify-hosted binaries: release only, arm64,
# PGO profiles, no symbols (the minimal distribution ships stripped anyway).
# (Official builds use ThinLTO, where Chromium sizes the number of parallel links from RAM itself.)
export GN_DEFINES="${GN_DEFINES:-is_official_build=true symbol_level=0}"
export CEF_ARCHIVE_FORMAT=tar.bz2

# DEPOT_TOOLS_UPDATE=0 also skips depot_tools' one-time bootstrap (its Python, gn's launcher): do that once here.
[[ -f "$DEPOT_TOOLS/python3_bin_reldir.txt" ]] || (cd "$DEPOT_TOOLS" && ./ensure_bootstrap) || true
command -v git-lfs >/dev/null || { echo "git-lfs is required (brew install git-lfs)"; exit 1; }
# depot_tools' own Python (3.11): older automate-git.py and CEF tools don't run on a newer Homebrew Python.
PY="$DEPOT_TOOLS/$(cat "$DEPOT_TOOLS/python3_bin_reldir.txt")/python3"

ARCH_FLAG=--arm64-build
[[ "$(uname -m)" == x86_64 ]] && ARCH_FLAG=--x64-build

AUTOMATE=("$PY" "$AUTOMATE_PY"
  --download-dir="$CODE"
  --depot-tools-dir="$DEPOT_TOOLS"
  --branch="$CEF_BRANCH"
  --checkout="$CEF_COMMIT"
  --no-chromium-history
  --no-depot-tools-update
  --no-debug-build
  "$ARCH_FLAG"
  --with-pgo-profiles
  --minimal-distrib-only
  --no-distrib-docs
  --no-distrib-archive
  --build-target=cefclient)  # make_distrib copies the framework out of cefclient.app on macOS

SRC="$CODE/chromium/src"
cd "$CEF_ROOT"

# 1. Sync: Chromium + CEF at the pinned commit, CEF's own patches, GN projects.
#    SYNC_FLAGS=--force-update redoes gclient sync (e.g. after an interrupted first sync).
if [[ "${1:-}" != "--no-update" ]]; then
  "${AUTOMATE[@]}" --no-build --no-distrib ${SYNC_FLAGS:-}
else
  shift
fi

# 2. Brick's patches: patches/cef/*.patch apply inside src/cef,
#    patches/chromium/*.patch inside src. Already-applied ones are skipped.
apply_dir() {  # <patch dir> <git repo>
  git -C "$2" update-index -q --refresh || true  # stat data goes stale after a remount; --3way then refuses
  local p
  for p in "$1"/*.patch; do
    [[ -e "$p" ]] || continue
    if git -C "$2" apply --reverse --check "$p" 2>/dev/null; then
      echo "✓ already applied: ${p#$ROOT/}"
    else
      git -C "$2" apply --3way "$p" && echo "→ applied: ${p#$ROOT/}"
    fi
  done
}
apply_dir "$ROOT/patches/cef" "$SRC/cef"
apply_dir "$ROOT/patches/chromium" "$SRC"

# 3. Build libcef, then the minimal binary distribution. We run autoninja ourselves (automate-git.py can't cap
#    jobs) with BUILD_JOBS parallel local steps: 12 on a 12-core, 24 GB Mac ran it out of memory. Quit big apps
#    (VMs, Xcode) first; the build wants ~12-16 GB to itself.
BUILD_JOBS="${BUILD_JOBS:-6}"
OUT="out/Release_GN_$([[ "$ARCH_FLAG" == --arm64-build ]] && echo arm64 || echo x64)"
(cd "$SRC/cef" && "$PY" tools/gclient_hook.py)   # (re)generates the GN projects with GN_DEFINES
(cd "$SRC" && autoninja -j "$BUILD_JOBS" -k "${KEEP_GOING:-1}" -C "$OUT" cefclient)
"${AUTOMATE[@]}" --no-update --no-build --force-distrib "$@"
ls -d "$SRC"/cef/binary_distrib/*_minimal
