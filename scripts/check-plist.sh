#!/bin/bash
# Checks that Brick declares every privacy permission Chromium can ask macOS for. When a page asks for a permission
# whose purpose string is missing, macOS kills the app on the spot (TCC "__TCC_CRASHING_DUE_TO_PRIVACY_VIOLATION__";
# that is how signing in to Google crashed build 107). Also checks the hardened-runtime entitlements without which
# camera, microphone and location access are silently refused.
# Usage: scripts/check-plist.sh [path/to/Brick.app]     (default: Resources/Info.plist and Resources/Entitlements)
# scripts/bundle.sh runs it on every build it makes.
set -uo pipefail
cd "$(dirname "$0")/.."

APP="${1:-}"
if [[ -n "$APP" ]]; then
  PLIST="$APP/Contents/Info.plist"
  ENTITLEMENTS="$(codesign -d --entitlements :- "$APP" 2>/dev/null)"
else
  PLIST="Resources/Info.plist"
  ENTITLEMENTS="$(cat Resources/Entitlements/Brick.entitlements)"
fi
[[ -f "$PLIST" ]] || { echo "✗ no $PLIST" >&2; exit 1; }

# Purpose strings (camera, microphone, Bluetooth for security keys and phone passkeys, location in every form
# CoreLocation may check, passkeys, and the Downloads folder Brick saves into).
REQUIRED=(
  NSCameraUsageDescription
  NSMicrophoneUsageDescription
  NSBluetoothAlwaysUsageDescription
  NSBluetoothPeripheralUsageDescription
  NSLocationUsageDescription
  NSLocationWhenInUseUsageDescription
  NSLocationAlwaysAndWhenInUseUsageDescription
  NSWebBrowserPublicKeyCredentialUsageDescription
  NSDownloadsFolderUsageDescription
)
# Hardened-runtime entitlements for the same devices (Brick.app's own signature).
REQUIRED_ENTITLEMENTS=(
  com.apple.security.device.camera
  com.apple.security.device.audio-input
  com.apple.security.personal-information.location
)

failed=0
for key in "${REQUIRED[@]}"; do
  value="$(/usr/libexec/PlistBuddy -c "Print :$key" "$PLIST" 2>/dev/null)"
  if [[ -z "${value// /}" ]]; then echo "✗ $PLIST: $key is missing or empty"; failed=1; fi
done
for key in "${REQUIRED_ENTITLEMENTS[@]}"; do
  if ! grep -q "<key>$key</key>" <<<"$ENTITLEMENTS"; then
    echo "✗ entitlement $key is missing${APP:+ from the signature of $APP}"; failed=1
  fi
done
# Every *UsageDescription in the plist must say something (an empty one is as bad as a missing one).
while IFS= read -r key; do
  value="$(/usr/libexec/PlistBuddy -c "Print :$key" "$PLIST" 2>/dev/null)"
  [[ -n "${value// /}" ]] || { echo "✗ $PLIST: $key is empty"; failed=1; }
done < <(plutil -convert xml1 -o - "$PLIST" | grep -o '<key>NS[A-Za-z]*UsageDescription</key>' | sed 's/<[^>]*>//g')

if [[ "$failed" = 0 ]]; then echo "✓ privacy permissions declared (${#REQUIRED[@]} purpose strings, ${#REQUIRED_ENTITLEMENTS[@]} entitlements)"; fi
exit "$failed"
