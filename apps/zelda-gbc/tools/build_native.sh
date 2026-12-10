#!/bin/bash
# build_native.sh android|host : SameBoy's core + the app's glue. android: out/android/libzeldagbc.so. host: the desktop tools
# in out/host (tests/native_test, tests/probe) for checking the core and the games' memory against your own ROMs.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
SRC=${SRC:-$HOME/src/zgbc}
SB=$SRC/sameboy
T=${1:-android}; O=$ROOT/out/$T; mkdir -p "$O/sb"
if [ "$T" = android ]; then
  SYS=$SRC/sysroot; CC="clang --target=aarch64-linux-android23 --sysroot=$SYS"; OPT="-O2 -fPIC -fvisibility=hidden"
else
  CC=clang; OPT="-O2 -g"
fi
SBFLAGS="-std=gnu11 -D_GNU_SOURCE -D_USE_MATH_DEFINES -DGB_INTERNAL -DGB_VERSION=\"1.0.5\" -DGB_COPYRIGHT_YEAR=\"2025\"
  -DGB_DISABLE_TIMEKEEPING -DGB_DISABLE_REWIND -DGB_DISABLE_DEBUGGER -DGB_DISABLE_CHEATS -I$SB -w"
SBOBJS=
for f in gb sgb apu memory mbc timing display camera sm83_cpu joypad save_state random rumble; do
  o="$O/sb/$f.o"; SBOBJS="$SBOBJS $o"
  [ "$o" -nt "$SB/Core/$f.c" ] || $CC $OPT $SBFLAGS -c "$SB/Core/$f.c" -o "$o" &
done
wait
$CC $OPT -c "$SRC/cgb_boot.c" -o "$O/cgb_boot.o"
$CC $OPT -std=gnu11 -Wall -I"$SB" -I"$ROOT/native" -c "$ROOT/native/zcore.c" -o "$O/zcore.o"
if [ "$T" = android ]; then
  $CC $OPT -Wall -c "$ROOT/native/zjni.c" -o "$O/zjni.o"
  # RetroAchievements: rcheevos and the glue that feeds it from the core
  RC=$ROOT/native/rcheevos; mkdir -p "$O/rc"; RCOBJS=
  for f in "$ROOT/native/ra.c" $RC/src/api/rc_api_{common,info,runtime,user}.c \
           $RC/src/client/rc_client{,_async,_do_frame,_external,_game,_info,_load,_server,_user,_raintegration}.c \
           $RC/src/hash/{rc_hash,rc_hash_rom,rc_hash_disc,rc_hash_zip,rc_hash_encrypted,rc_cdreader,aes}.c \
           $RC/src/runtime/rc_{alloc,condition,condset,consoleinfo,format,lboard,memref,operand,richpresence,runtime,runtime_progress,trigger,typed_value,value}.c \
           $RC/src/util/{md5,rc_compat,rc_util,rc_version}.c; do
    [ -f "$f" ] || continue
    o="$O/rc/$(basename "${f%.c}").o"; RCOBJS="$RCOBJS $o"
    $CC $OPT -w -DRC_CLIENT_SUPPORTS_HASH -DRC_NO_THREADS -DRC_HASH_NO_DISC -DRC_HASH_NO_ENCRYPTED \
      -I"$RC/include" -I"$RC/src" -I"$ROOT/native" -c "$f" -o "$o" &
  done
  wait
  $CC -shared -nostdlib -fuse-ld=lld -Wl,--no-undefined -Wl,--version-script="$ROOT/native/jni.map" \
    -Wl,-soname,libzeldagbc.so -Wl,-z,max-page-size=16384 -Wl,-s "$O/zcore.o" "$O/zjni.o" "$O/cgb_boot.o" $RCOBJS $SBOBJS \
    -L"$SYS/usr/lib" -lbuiltins -llog -lm -ldl -lc -o "$O/libzeldagbc.so"
else
  for t in native_test probe; do
    $CC $OPT -Wall -I"$ROOT/native" -c "$ROOT/tests/$t.c" -o "$O/$t.o"
    $CC "$O/$t.o" "$O/zcore.o" "$O/cgb_boot.o" $SBOBJS -lm -o "$O/$t"
  done
fi
echo "native ($T) ok"
