#!/bin/sh
# Builds claudenite-itch.zip: upload it to itch.io as an HTML game.
set -e
cd "$(dirname "$0")/.."
node tools/check.js
rm -f claudenite-itch.zip
zip -qr claudenite-itch.zip index.html thumb.jpg css font img js video rally audio
echo "claudenite-itch.zip ready"
