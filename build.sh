#!/bin/bash
# Çentik'i derler: build/Centik.app (Apple Silicon + Intel)
set -e
cd "$(dirname "$0")"
APP=build/Centik.app
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" build/obj

for ARCH in arm64 x86_64; do
  swiftc -O -swift-version 5 -target $ARCH-apple-macos14.0 Sources/*.swift \
    -o build/obj/Centik-$ARCH -framework IOKit -framework ServiceManagement
done
lipo -create build/obj/Centik-arm64 build/obj/Centik-x86_64 -output "$APP/Contents/MacOS/Centik"

cp Info.plist "$APP/Contents/"
cp Resources/AppIcon.icns "$APP/Contents/Resources/"

# İmza: DEVELOPER_ID verilirse onunla (notarize için), yoksa yerel (ad-hoc)
if [ -n "$DEVELOPER_ID" ]; then
  codesign --force --options runtime --timestamp --sign "$DEVELOPER_ID" "$APP"
else
  codesign --force --sign - "$APP" >/dev/null 2>&1
fi
echo "Hazır: $APP"
