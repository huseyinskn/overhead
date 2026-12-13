#!/bin/bash
# İndirilebilir sürüm üretir: build/Overhead.dmg
#
# İmzasız (varsayılan):   ./release.sh
# İmzalı + notarize:      DEVELOPER_ID="Developer ID Application: Ad Soyad (TAKIMID)" \
#                         NOTARY_PROFILE=overhead ./release.sh
#   (profil bir kez:  xcrun notarytool store-credentials overhead --apple-id ... --team-id ...)
set -e
cd "$(dirname "$0")"
./build.sh

DMG=build/Overhead.dmg
STAGE=build/dmg
rm -rf "$STAGE" "$DMG"
mkdir -p "$STAGE"
cp -R build/Overhead.app "$STAGE/"
ln -s /Applications "$STAGE/Applications"
hdiutil create -volname "Overhead" -srcfolder "$STAGE" -ov -format UDZO "$DMG" >/dev/null
rm -rf "$STAGE"

if [ -n "$DEVELOPER_ID" ]; then
  codesign --force --timestamp --sign "$DEVELOPER_ID" "$DMG"
fi
if [ -n "$NOTARY_PROFILE" ]; then
  xcrun notarytool submit "$DMG" --keychain-profile "$NOTARY_PROFILE" --wait
  xcrun stapler staple "$DMG"
fi

shasum -a 256 "$DMG"
echo "Sürüm hazır: $DMG ($(du -h "$DMG" | cut -f1))"
