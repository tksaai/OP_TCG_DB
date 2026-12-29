#!/usr/bin/env bash
set -euo pipefail

app=${1:?Pass the path to the Release-iphoneos app}
output=${2:?Pass the destination IPA path}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
test -s "$app/Info.plist"
test -s "$app/public/index.html"
test -s "$app/public/cards.json"
test -d "$app/public/CardsWebP/OP01"
test -x "$app/App"
test ! -f "$app/embedded.mobileprovision"
test ! -d "$app/_CodeSignature"
python3 - "$app/Info.plist" <<'PY'
import plistlib, sys
with open(sys.argv[1], 'rb') as file:
    info = plistlib.load(file)
if info.get('DTPlatformName') != 'iphoneos' or info.get('CFBundleExecutable') != 'App':
    sys.exit('Expected an iPhone device build of App')
PY

mkdir "$work/Payload"
cp -R "$app" "$work/Payload/App.app"
(
    cd "$work"
    COPYFILE_DISABLE=1 zip -qry -1 unsigned.ipa Payload
    unzip -tq unsigned.ipa
)
mv "$work/unsigned.ipa" "$output"
