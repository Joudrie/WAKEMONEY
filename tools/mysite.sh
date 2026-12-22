#!/bin/sh
# Packs docs/sean and the demo into one folder and a zip, ready to upload to a web host.
# Use: tools/mysite.sh /some/empty/folder
set -e
mkdir -p "${1:?give a folder}/site"; O="$(cd "$1" && pwd)"; cd "$(dirname "$0")/.."
cp -r docs/sean/. "$O/site/"; mkdir -p "$O/site/demo"; cp -r docs/demo/. "$O/site/demo/"; rm -f "$O/site/demo/video.mp4" "$O/site/demo/CREDITS.md"
sed -i 's#\.\./demo/#demo/#g; /name="robots"/d' "$O/site/index.html" "$O/site/privacy.html"
(cd "$O/site" && zip -qr ../sean-website.zip .); du -h "$O/sean-website.zip" | cut -f1
