#!/bin/bash
# Builds "<pack name> X.Y.apk" (arm64) for one game pack: PACK=mmx tools/build_apk.sh (mmx is the default). The app name,
# application id, version and signing key come from packs/$PACK/pack.json; see docs/TEMPLATE.md. After Jack's tools/build_link_apk.sh (SMBA-Dual-Screen-Mods, GPL-2.0-or-later).
# Needs: aapt zipalign apksigner dalvik-exchange, a JDK (17+), and tools/setup_toolchain.sh run once.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
SRC=${SRC:-$HOME/src/l2}
ANDROID_JAR=${ANDROID_JAR:-$SRC/android-33/android.jar}
eval "$("$ROOT/tools/stage_pack.sh")"                  # PACK_NAME APP_ID VER CODE KEY STAGE SYSTEMS MANIFEST
B=$ROOT/out/apk; rm -rf "$B"; mkdir -p "$B/gen" "$B/classes" "$B/lib/arm64-v8a"
# PSP games: PPSSPP's compat.ini and the app's own dialog font (native/ppge_atlas/README.md), copied to the core's folder at start
case " $SYSTEMS " in *" psp "*) mkdir -p "$STAGE/assets/psp"
  cp "$SRC/ppsspp/assets/compat.ini" "$ROOT/native/ppge_atlas/ppge_atlas.zim" "$ROOT/native/ppge_atlas/ppge_atlas.meta" "$STAGE/assets/psp/";; esac
# GameCube games: the files Dolphin reads from its Sys folder (native/dolphin_patch.py): the per-game settings, its own
# replacement fonts for the console's (Apache-2.0, their licence beside them), the Wii's shared files and its shaders
# (without Shaders/default_pre_post_process.glsl every frame is black), as one zip the app unpacks to the core's folder
# once per version. Not its DSP ROM stand-ins: the app runs the DSP in HLE.
# Wii games run on the same core and use the same folder.
case " $SYSTEMS " in *" gc "*|*" wii "*) mkdir -p "$STAGE/assets/gc"
  python3 - "$SRC/dolphin/Data/Sys" "$STAGE/assets/gc/sys.zip" <<'PY'
import os, sys, zipfile
src, out = sys.argv[1:]
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for top in ('GameSettings', 'GC', 'Wii', 'Shaders'):
        for d, _, fs in sorted(os.walk(os.path.join(src, top))):
            for f in sorted(fs):
                if top == 'GC' and f.startswith('dsp_'): continue
                p = os.path.join(d, f); z.write(p, os.path.relpath(p, src))
PY
  ;; esac
"$ROOT/tools/build_native.sh" android
# the frontend, and the cores of the systems the pack's games run on (an SNES-only pack gets bsnes alone)
LIBS=lib/arm64-v8a/libmmxdual.so
cp "$ROOT/out/android/libmmxdual.so" "$B/lib/arm64-v8a/"
for s in $(for s in $SYSTEMS; do [ "$s" = wii ] && s=gc; echo "$s"; done | sort -u); do   # Wii: Dolphin, libcore_gc.so
  cp "$ROOT/out/android/libcore_$s.so" "$B/lib/arm64-v8a/"; LIBS="$LIBS lib/arm64-v8a/libcore_$s.so"; done
# The Java package stays com.plasmomage.mmxcompanion (the JNI names depend on it); only the installed application id changes.
aapt package -f -m -J "$B/gen" -M "$MANIFEST" -S "$STAGE/res" -A "$STAGE/assets" -I "$ANDROID_JAR" -F "$B/res.apk" \
  --rename-manifest-package "$APP_ID" --version-code "$CODE" --version-name "$VER"
find "$B/gen" "$ROOT/src" -name '*.java' -printf '"%p"\n' > "$B/sources.txt"
javac -nowarn --release 8 -encoding UTF-8 -cp "$ANDROID_JAR" -d "$B/classes" @"$B/sources.txt"
dalvik-exchange --dex --min-sdk-version=24 --output="$B/classes.dex" "$B/classes"
cp "$B/res.apk" "$B/unsigned.apk"
(cd "$B" && aapt add unsigned.apk classes.dex >/dev/null && aapt add -0 so unsigned.apk $LIBS >/dev/null)
zipalign -f -p 16 "$B/unsigned.apk" "$B/aligned.apk"
# Every version must be signed with the same key, or Android won't install it over the last one. The key travels with the private
# source zip and stays out of git (.gitignore). A missing key stops the build; NEW_KEY=1 makes one (first ever build only).
KS=$ROOT/tools/$KEY.keystore
if [ ! -f "$KS" ]; then
  [ -n "$NEW_KEY" ] || { echo "missing $KS: copy it (and .pass) from your private source zip. A new key cannot update an installed app."; exit 1; }
  [ -f "$KS.pass" ] || { head -c 18 /dev/urandom | base64 | tr -d '/+=' > "$KS.pass"; chmod 600 "$KS.pass"; }
  P=$(cat "$KS.pass")
  keytool -genkeypair -keystore "$KS" -storepass "$P" -keypass "$P" -alias "$KEY" \
    -keyalg RSA -keysize 2048 -validity 20000 -dname "CN=$PACK_NAME" >/dev/null 2>&1
fi
[ -f "$KS.pass" ] || { echo "missing $KS.pass"; exit 1; }
OUT="$ROOT/out/$PACK_NAME $VER.apk"
apksigner sign --ks "$KS" --ks-pass "file:$KS.pass" --ks-key-alias "$KEY" --out "$OUT" "$B/aligned.apk"
rm -f "$OUT.idsig"
apksigner verify "$OUT" && ls -la "$OUT"
