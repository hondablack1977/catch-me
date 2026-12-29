#!/bin/zsh
set -eu
cd "${0:A:h}"
work=${1:?Pass the Electron runtime folder containing darwin.zip and layoutlibs}
base=$(mktemp -d "$work/bundle.XXXXXXXX")
src="../../八关精简_v12/来抓我呀·八关精简版V12.html"
echo "8a7e9c6ddf8cae491b027b6414e5e3f53f9426e964f4203ebe1b0c51c20b6e1c  $src"|shasum -a 256 -c -
echo "4b70082b29acbb746d1a0d4f20290ca7f988f2c07a29a2082b2b3b88bac79b1e  $work/darwin.zip"|shasum -a 256 -c -
ditto -xk "$work/darwin.zip" "$base/runtime"
stage="$base/image"
mkdir -p "$stage" "$base/app.iconset"
app="$stage/来抓我呀！.app"
mv "$base/runtime/Electron.app" "$app"
c="$app/Contents"; r="$c/Resources"; f="$c/Frameworks"
mkdir "$r/app"
cp main.cjs package.json "$r/app/"
cp "$src" "$r/app/game.html"
cp "$base/runtime/LICENSE" "$r/Electron.LICENSE"
cp "$base/runtime/LICENSES.chromium.html" "$r/"
cp ../../八关精简_v12/three-LICENSE.txt "$r/"
mv "$r/default_app.asar" "$base/runtime/"
mv "$c/MacOS/Electron" "$c/MacOS/来抓我呀！"
for n in 16 32 128 256 512;do
 sips -z $n $n 毛豆.png --out "$base/app.iconset/icon_${n}x${n}.png" >/dev/null
 sips -z $((n*2)) $((n*2)) 毛豆.png --out "$base/app.iconset/icon_${n}x${n}@2x.png" >/dev/null
done
iconutil -c icns "$base/app.iconset" -o "$r/electron.icns"
python3 - "$c/Info.plist" <<'PY'
import sys,plistlib
p=sys.argv[1]
with open(p,'rb') as io:d=plistlib.load(io)
for key in list(d):
    if key.endswith('UsageDescription') or key in ('ElectronAsarIntegrity','NSAppTransportSecurity'):del d[key]
d.update(CFBundleName='来抓我呀！',CFBundleDisplayName='来抓我呀！',CFBundleExecutable='来抓我呀！',CFBundleIdentifier='local.catchtherooster.game',CFBundleShortVersionString='12.0.0',CFBundleVersion='12.0.0',LSApplicationCategoryType='public.app-category.games',CFBundleDevelopmentRegion='zh_CN')
with open(p,'wb') as io:plistlib.dump(d,io)
PY
signapp(){ codesign --force --sign - --timestamp=none "$1"; }
for bin in "$f"/*framework/Versions/A/Libraries/*.dylib "$f"/*framework/Versions/A/Helpers/* "$f"/Squirrel.framework/Versions/A/Resources/ShipIt; do signapp "$bin";done
for bundle in "$f"/*.framework "$f"/*.app; do signapp "$bundle"; done
signapp "$app"
codesign --verify --deep --strict --verbose=1 "$app"
ln -s /Applications "$stage/Applications"
PYTHONPATH="$work/layoutlibs" python3 layout.py "$stage"
print -r -- "$base" > "$work/current"
hdiutil create -quiet -volname '来抓我呀！ V12' -format UDZO -fs HFS+ -srcfolder "$stage" "$base/game.dmg"
hdiutil verify -quiet "$base/game.dmg"
cp "$base/game.dmg" "../来抓我呀-V12-Mac-Apple芯片.dmg"
echo Done
