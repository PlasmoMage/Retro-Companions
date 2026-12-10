#!/bin/bash
# Builds "Zelda GBC Companion X.Y.apk" (arm64). After Jack's tools/build_link_apk.sh (SMBA-Dual-Screen-Mods, GPL-2.0-or-later).
# Needs: aapt zipalign apksigner dalvik-exchange, a JDK (17+), and tools/setup_toolchain.sh run once.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
SRC=${SRC:-$HOME/src/zgbc}
ANDROID_JAR=${ANDROID_JAR:-$SRC/android-33/android.jar}
VER=$(grep -o 'VERSION = "[^"]*"' "$ROOT/src/com/plasmomage/zeldagbc/LinkActivity.java" | cut -d'"' -f2)
CODE=$(echo "$VER" | awk -F. '{print $1*1000+$2}')
sed -i "s/android:versionName=\"[^\"]*\"/android:versionName=\"$VER\"/; s/android:versionCode=\"[^\"]*\"/android:versionCode=\"$CODE\"/" "$ROOT/AndroidManifest.xml"
B=$ROOT/out/apk; rm -rf "$B"; mkdir -p "$B/gen" "$B/classes" "$B/lib/arm64-v8a"
"$ROOT/tools/build_native.sh" android
cp "$ROOT/out/android/libzeldagbc.so" "$B/lib/arm64-v8a/"
aapt package -f -m -J "$B/gen" -M "$ROOT/AndroidManifest.xml" -S "$ROOT/res" -A "$ROOT/assets" -I "$ANDROID_JAR" -F "$B/res.apk"
find "$B/gen" "$ROOT/src" -name '*.java' -printf '"%p"\n' > "$B/sources.txt"
javac -nowarn --release 8 -encoding UTF-8 -cp "$ANDROID_JAR" -d "$B/classes" @"$B/sources.txt"
dalvik-exchange --dex --min-sdk-version=23 --output="$B/classes.dex" "$B/classes"
cp "$B/res.apk" "$B/unsigned.apk"
(cd "$B" && aapt add unsigned.apk classes.dex >/dev/null && aapt add -0 so unsigned.apk lib/arm64-v8a/libzeldagbc.so >/dev/null)
zipalign -f -p 16 "$B/unsigned.apk" "$B/aligned.apk"
# Every version must be signed with the same key, or Android won't install it over the last one. The key travels with the private
# source zip and stays out of git (.gitignore). A missing key stops the build; NEW_KEY=1 makes one (first ever build only).
KS=$ROOT/tools/zeldagbc.keystore
if [ ! -f "$KS" ]; then
  [ -n "$NEW_KEY" ] || { echo "missing $KS: copy it (and .pass) from your private source zip. A new key cannot update an installed app."; exit 1; }
  [ -f "$KS.pass" ] || { head -c 18 /dev/urandom | base64 | tr -d '/+=' > "$KS.pass"; chmod 600 "$KS.pass"; }
  P=$(cat "$KS.pass")
  keytool -genkeypair -keystore "$KS" -storepass "$P" -keypass "$P" -alias zeldagbc \
    -keyalg RSA -keysize 2048 -validity 20000 -dname "CN=Zelda GBC Companion" >/dev/null 2>&1
fi
[ -f "$KS.pass" ] || { echo "missing $KS.pass"; exit 1; }
OUT="$ROOT/out/Zelda GBC Companion $VER.apk"
apksigner sign --ks "$KS" --ks-pass "file:$KS.pass" --ks-key-alias zeldagbc --out "$OUT" "$B/aligned.apk"
rm -f "$OUT.idsig"
apksigner verify "$OUT" && ls -la "$OUT"
