#!/usr/bin/env bash
# Changelog helpers for releases (CHANGELOG.md).
#   scripts/changelog-release.sh stamp [version]   turn "## Unreleased" into "## Build <build> — <version> — <date>" and
#                                                  start a new empty Unreleased section. The build number is the commit
#                                                  count, so <build> is the count after committing this change: commit
#                                                  CHANGELOG.md on its own right away, then run release.sh.
#                                                  version defaults to CFBundleShortVersionString in Resources/Info.plist.
#   scripts/changelog-release.sh notes <build>      print that build's section (for gh release --notes-file)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG="$ROOT/CHANGELOG.md"
die() { echo "✗ $*" >&2; exit 1; }

section() {  # section <heading-prefix>: the lines after the heading, up to the next "## " heading, trimmed
  awk -v head="$1" '
    index($0, head) == 1 { on = 1; next }
    on && /^## / { exit }
    on { lines[++n] = $0 }
    END {
      s = 1; while (s <= n && lines[s] ~ /^[[:space:]]*$/) s++
      e = n; while (e >= s && lines[e] ~ /^[[:space:]]*$/) e--
      for (i = s; i <= e; i++) print lines[i]
    }' "$LOG"
}

case "${1:-}" in
  stamp)
    VERSION="${2:-$(/usr/libexec/PlistBuddy -c "Print :CFBundleShortVersionString" "$ROOT/Resources/Info.plist")}"
    [[ -z "$(git -C "$ROOT" status --porcelain)" ]] || die "commit your other changes first (the stamp must be the next commit)"
    BUILD=$(( $(git -C "$ROOT" rev-list --count HEAD) + 1 ))
    grep -q "^## Build $BUILD " "$LOG" && die "CHANGELOG.md already has a section for build $BUILD"
    [[ -n "$(section "## Unreleased")" ]] || die "Unreleased is empty: add what changed to CHANGELOG.md first"
    DATE="$(date +%Y-%m-%d)"
    TMP="$(mktemp)"
    awk -v build="$BUILD" -v version="$VERSION" -v date="$DATE" '
      !done && $0 == "## Unreleased" { print; print ""; print "## Build " build " — " version " — " date; done = 1; next }
      { print }' "$LOG" > "$TMP"
    mv "$TMP" "$LOG"
    echo "✓ CHANGELOG.md: Unreleased is now build $BUILD ($VERSION, $DATE)"
    echo "  Next: git commit -m \"Changelog for build $BUILD\" CHANGELOG.md, then scripts/release.sh"
    ;;
  notes)
    BUILD="${2:?build number}"
    NOTES="$(section "## Build $BUILD ")"
    [[ -n "$NOTES" ]] || die "no CHANGELOG.md section for build $BUILD"
    printf '%s\n' "$NOTES"
    ;;
  *)
    die "usage: scripts/changelog-release.sh stamp [version] | notes <build>"
    ;;
esac
