#!/bin/sh
# Stackroost installer for macOS.
#
#   curl -fsSL https://stackroost.dpdns.org/install.sh | sh
#
# Downloads the latest release, checks its code signature, copies Stackroost.app
# to /Applications and opens it. Files fetched by curl carry no quarantine flag,
# so macOS opens the app without the "could not verify" prompt a browser
# download gets.
set -eu

URL="${STACKROOST_DMG_URL:-https://stackroost.dpdns.org/api/download/macos}"
APP=/Applications/Stackroost.app

fail() { printf 'Stackroost: %s\n' "$1" >&2; exit 1; }

[ "$(uname -s)" = Darwin ] || fail "Stackroost runs on macOS only."
[ "$(uname -m)" = arm64 ] || fail "this build needs a Mac with Apple silicon (M1 or later)."

tmp=$(mktemp -d)
mnt="$tmp/mnt"
cleanup() {
  hdiutil detach -quiet "$mnt" 2>/dev/null || true
  rm -rf "$tmp"
}
trap cleanup EXIT INT TERM

echo "Downloading Stackroost..."
curl -fL --progress-bar -o "$tmp/Stackroost.dmg" "$URL" || fail "the download failed. Check your connection and try again."

mkdir "$mnt"
hdiutil attach -quiet -nobrowse -readonly -mountpoint "$mnt" "$tmp/Stackroost.dmg" || fail "could not open the downloaded disk image."
[ -d "$mnt/Stackroost.app" ] || fail "the disk image has no Stackroost.app."
codesign --verify --deep --strict "$mnt/Stackroost.app" 2>/dev/null || fail "the app's signature is invalid; not installing it."

if pgrep -x stackroost >/dev/null 2>&1; then
  echo "Quitting the running Stackroost..."
  osascript -e 'tell application id "com.vss.stackroost" to quit' >/dev/null 2>&1 || true
  sleep 2
fi

SUDO=""
if [ ! -w /Applications ] || { [ -e "$APP" ] && [ ! -w "$APP" ]; }; then
  echo "Your password is needed to write to /Applications."
  SUDO=sudo
fi
$SUDO rm -rf "$APP"
$SUDO ditto "$mnt/Stackroost.app" "$APP"

version=$(plutil -extract CFBundleShortVersionString raw "$APP/Contents/Info.plist" 2>/dev/null || echo "")
echo "Installed Stackroost ${version:+$version }in /Applications."
open "$APP"
