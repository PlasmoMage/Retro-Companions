#!/bin/bash
# build_native.sh android|host : one library per emulator core (each built in a copy of its checkout from
# tools/setup_toolchain.sh) + the app's glue. l2core.c opens the core a game needs with dlopen.
#   libcore_snes.so  bsnes (patched by native/bsnes_patch.py)
#   libcore_nes.so   FCEUmm
#   libcore_gba.so   mGBA (its libretro target, without optional libraries; the GB core stays in, as its glue needs it)
#   libcore_nds.so   melonDS (software renderer, ARM64 JIT on the device; no OpenGL)
#   libcore_md.so    clownmdemu (Genesis / Mega Drive; all its C files come in through its unity.c; native/clownmdemu_patch.py)
#   libcore_psx.so   PCSX ReARMed (PlayStation; the ARM64 recompiler and NEON renderer on the device, lightrec on the desktop)
#   libcore_gb.so    SameBoy (Game Boy and Game Boy Color; its libretro port, with its cheat engine: native/sameboy_patch.py)
#   libcore_n64.so   Mupen64Plus-Next (Nintendo 64) with paraLLEl-RDP (Vulkan) and paraLLEl-RSP, without GLideN64
#                    (native/mupen64plus_patch.py, native/n64_nogl.c)
#   libcore_psp.so   PPSSPP (PSP), drawn with Vulkan (native/ppsspp_patch.py, native/ppsspp_x11)
#   libcore_gc.so    Dolphin (GameCube), its libretro port, drawn with Vulkan (native/dolphin_patch.py)
#   libmmxdual.so    the frontend: l2core, l2vk (Vulkan for the N64 and PSP cores), the JNI layer, RetroAchievements (android only)
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
SRC=${SRC:-$HOME/src/l2}
T=${1:-android}; O=$ROOT/out/$T; mkdir -p "$O"
for c in bsnes fceumm melonds pcsx_rearmed; do [ -d "$O/$c" ] || cp -r "$SRC/$c" "$O/$c"; done
J=$(nproc)
if [ "$T" = android ]; then
  SYS=$SRC/sysroot; C=$SRC/cxx; X="--target=aarch64-linux-android24 --sysroot=$SYS"
  CC="clang $X"; CXX="clang++ $X -nostdinc++ -isystem $C/include/c++/v1"
else
  CC=clang; CXX=clang++
fi
# Links a core library from its objects. Only the libretro API leaves it (native/core.map). $3 = cxx for a C++ core.
core_link() {
  if [ "$T" = android ]; then
    local cxxlibs=; [ "$3" = cxx ] && cxxlibs="$C/lib/libc++.a $C/lib/libc++abi.a $C/lib/libunwind.a"
    # --undefined-version: core.map names bsnes's extras, which other cores don't have
    $CC -shared -nostdlib -fuse-ld=lld -Wl,--no-dependent-libraries -Wl,--no-undefined -Wl,--undefined-version -Wl,--version-script="$ROOT/native/core.map" \
      -Wl,-soname,libcore_$1.so -Wl,-z,max-page-size=16384 -Wl,-s $2 $cxxlibs -L"$SYS/usr/lib" -lbuiltins -llog -lm -ldl -lc -o "$O/libcore_$1.so"
  else
    $CXX -shared -Wl,--version-script="$ROOT/native/core.map" -Wl,--no-undefined -Wl,-soname,libcore_$1.so $2 -lpthread -ldl -lm -o "$O/libcore_$1.so"
  fi
}
# build each core's objects only (LD=true skips its own link); the links are ours
make -C "$O/bsnes" -j"$J" platform=unix IS_X86=0 CC="$CC" CXX="$CXX" TARGET=core.so LD=true >/dev/null 2>"$O/core.log" || { tail -30 "$O/core.log"; exit 1; }
core_link snes "$(find "$O/bsnes" -name '*.o')" cxx
# FCEUmm in 16-bit colour (RGB565), without HD packs
make -C "$O/fceumm" -f Makefile.libretro -j"$J" platform=unix CC="$CC" LD=true WANT_32BPP=0 HAVE_HDPACK=0 >/dev/null 2>"$O/fceumm.log" || { tail -30 "$O/fceumm.log"; exit 1; }
core_link nes "$(find "$O/fceumm" -name '*.o')"
# mGBA builds with CMake, out of its source tree, as a static library linked whole into the core library
CM="-DCMAKE_BUILD_TYPE=Release -DCMAKE_POSITION_INDEPENDENT_CODE=ON -DBUILD_LIBRETRO=ON -DLIBRETRO_STATIC=ON -DSKIP_LIBRARY=ON
 -DBUILD_SHARED=OFF -DBUILD_STATIC=OFF -DBUILD_QT=OFF -DBUILD_SDL=OFF -DBUILD_GL=OFF -DBUILD_GLES2=OFF -DBUILD_GLES3=OFF
 -DDISABLE_DEPS=ON -DENABLE_SCRIPTING=OFF -DENABLE_DEBUGGERS=OFF -DENABLE_GDB_STUB=OFF -DUSE_DISCORD_RPC=OFF -DBUILD_LTO=OFF"
CMF=
if [ "$T" = android ]; then
  # no Android toolchain file: a Linux aarch64 target on the sysroot. Link probes can't run, so mGBA uses its fixed function list
  CM="$CM -DCMAKE_SYSTEM_NAME=Linux -DCMAKE_SYSTEM_PROCESSOR=aarch64 -DCMAKE_TRY_COMPILE_TARGET_TYPE=STATIC_LIBRARY"; CMF=$X
fi
[ -f "$O/mgba/build.ninja" ] || cmake -S "$SRC/mgba" -B "$O/mgba" -G Ninja $CM -DCMAKE_C_COMPILER=clang -DCMAKE_C_FLAGS="$CMF" >"$O/mgba.log" 2>&1 || { tail -30 "$O/mgba.log"; exit 1; }
ninja -C "$O/mgba" mgba_libretro >>"$O/mgba.log" 2>&1 || { tail -30 "$O/mgba.log"; exit 1; }
core_link gba "-Wl,--whole-archive $O/mgba/mgba_libretro.a -Wl,--no-whole-archive"
# melonDS: software renderer on its own thread; the JIT on arm64 (x86-64 on the desktop). No OpenGL, no network.
if [ "$T" = android ]; then MA="ARCH=arm64"; else MA="ARCH=x86_64 DISABLE_OPENGL=1"; fi
make -C "$O/melonds" -j"$J" platform=unix $MA HAVE_WIFI=0 CC="$CC" CXX="$CXX" LD=true GIT_VERSION=" 4081e83" >/dev/null 2>"$O/melonds.log" || { tail -30 "$O/melonds.log"; exit 1; }
core_link nds "$(find "$O/melonds" -name '*.o')" cxx
# clownmdemu: one translation unit, built from a copy of the checkout patched by native/clownmdemu_patch.py (the palette
# after a save state is loaded)
CM=$O/clownmdemu-src
if [ ! -f "$CM/.patched" ] || [ "$ROOT/native/clownmdemu_patch.py" -nt "$CM/.patched" ]; then
  rm -rf "$CM"; cp -r "$SRC/clownmdemu" "$CM"; python3 "$ROOT/native/clownmdemu_patch.py" "$CM" || exit 1; touch "$CM/.patched"; rm -f "$O/clownmdemu.o"
fi
if [ ! -f "$O/clownmdemu.o" ]; then
  $CC -O2 -fPIC -w -I"$CM/libretro-common/include" -c "$CM/unity.c" -o "$O/clownmdemu.o"
fi
core_link md "$O/clownmdemu.o"
# PCSX ReARMed: its own makefile picks the recompiler from the target (ari64 on arm64); no physical CD drives. Its own
# link step fails for Android (it asks for -lpthread and -lgcc) and isn't used: the objects are linked as the others.
PX=(platform=unix HAVE_PHYSICAL_CDROM=0 "CC=$CC" "CXX=$CXX")
[ "$T" = android ] && PX+=(LIGHTREC_CUSTOM_MAP=0 "CC_NOWRAP=$CC")
make -C "$O/pcsx_rearmed" -f Makefile.libretro -j"$J" "${PX[@]}" >"$O/pcsx.log" 2>&1 || true
[ -n "$(find "$O/pcsx_rearmed/obj" -name libretro.o)" ] || { tail -30 "$O/pcsx.log"; exit 1; }
core_link psx "-Wl,--gc-sections $(find "$O/pcsx_rearmed/obj" -name '*.o' | sort)"
# SameBoy: its own boot ROMs become C arrays (as its libretro makefile does); built from the checkout, objects in $O/sameboy.
# Its makefile's flags, without GB_DISABLE_CHEATS, so Core/cheats.c is in (cheat search stays out with the debugger).
SB=$SRC/sameboy; mkdir -p "$O/sameboy"; GBOBJS=
for b in dmg mgb cgb0 cgb agb sgb sgb2; do
  python3 - "$SB/build/bin/BootROMs/${b}_boot.bin" ${b}_boot "$O/sameboy/${b}_boot.c" <<'PY'
import sys
d = open(sys.argv[1], 'rb').read(); n = sys.argv[2]
rows = ',\n  '.join(', '.join('0x%02x' % x for x in d[i:i + 16]) for i in range(0, len(d), 16))
open(sys.argv[3], 'w').write('const unsigned char %s[] = {\n  %s\n};\nconst unsigned %s_length = sizeof(%s);\n' % (n, rows, n, n))
PY
done
for f in "$SB"/Core/{gb,sgb,apu,memory,mbc,timing,display,camera,sm83_cpu,joypad,save_state,random,rumble,cheats}.c \
         "$SB/libretro/libretro.c" "$O"/sameboy/*_boot.c; do
  o="$O/sameboy/$(basename "${f%.c}").o"; GBOBJS="$GBOBJS $o"
  [ -f "$o" ] && [ "$o" -nt "$f" ] && continue
  $CC -O2 -fPIC -w -std=gnu11 -D_GNU_SOURCE -D__LIBRETRO__ -DGB_INTERNAL -DGB_VERSION='"1.0.5"' -DGB_COPYRIGHT_YEAR='"2026"' \
    -DGB_DISABLE_TIMEKEEPING -DGB_DISABLE_REWIND -DGB_DISABLE_DEBUGGER -I"$SB" -I"$SB/libretro" -c "$f" -o "$o"
done
core_link gb "$GBOBJS"
# Mupen64Plus-Next: its own makefile builds the objects into a static archive (a copy of the checkout, patched to leave
# GLideN64 out), linked whole into the core library as the others. The recompiler is the N64's (new_dynarec) for arm64.
M64=$O/mupen64plus
if [ ! -f "$M64/.patched" ]; then rm -rf "$M64"; cp -r "$SRC/mupen64plus" "$M64"; python3 "$ROOT/native/mupen64plus_patch.py" "$M64"; cp "$ROOT/native/n64_nogl.c" "$M64/n64_nogl.c"; touch "$M64/.patched"; fi
cmp -s "$ROOT/native/n64_nogl.c" "$M64/n64_nogl.c" || cp "$ROOT/native/n64_nogl.c" "$M64/n64_nogl.c"
MX=(platform=unix HAVE_PARALLEL_RDP=1 HAVE_PARALLEL_RSP=1 GL_LIB= N64_NOGL=n64_nogl.c STATIC_LINKING=1 AR=llvm-ar "CC=$CC" "CXX=$CXX" "CC_AS=$CC")
[ "$T" = android ] && MX+=(ARCH=aarch64 WITH_DYNAREC=aarch64 FORCE_GLES3=1)
make -C "$M64" -j"$J" "${MX[@]}" >"$O/m64.log" 2>&1 || { grep -E "error" "$O/m64.log" | head -20; tail -10 "$O/m64.log"; exit 1; }
core_link n64 "-Wl,--whole-archive $M64/mupen64plus_next_libretro.so -Wl,--no-whole-archive" cxx   # an ar archive, despite its name
# PPSSPP (PSP): its libretro makefile builds the objects in a copy of the checkout (its files and its submodules' files,
# patched by native/ppsspp_patch.py). Android is a Linux arm64 build on the sysroot (PPSSPP's own Android code is its Java
# app's: the patch keeps it out), a stand-in X11 header for its Vulkan code, FFmpeg from its own sources (LGPL parts only).
# The objects are linked as the other cores; the GL ES and EGL functions its GL code names come from the system libraries.
PP=$O/ppsspp
if [ ! -f "$PP/.patched" ]; then
  rm -rf "$PP"; mkdir -p "$PP"
  (cd "$SRC/ppsspp" && git ls-files -z --recurse-submodules | tar cf - --null -T -) | tar xf - -C "$PP"
  python3 "$ROOT/native/ppsspp_patch.py" "$PP"; touch "$PP/.patched"
fi
if [ "$T" = android ]; then
  PPX=(platform=arm64_gles "CC=$CC -I$ROOT/native/ppsspp_x11" "CXX=$CXX -I$ROOT/native/ppsspp_x11" AR=llvm-ar LD=true)
  make -C "$PP/libretro" -j"$J" "${PPX[@]}" >"$O/ppsspp.log" 2>&1 || { grep -E " error" "$O/ppsspp.log" | head -20; exit 1; }
  # the link line the makefile would run (LD=true, so the library is never made and the line is printed again)
  PPOBJS=$(make -C "$PP/libretro" -n "${PPX[@]}" | grep -o '[^ ]*\.[oa]\b' | sed "s#^\.\./#$PP/#" | sort -u)
  core_link psp "-Wl,--gc-sections $PPOBJS -lGLESv2 -lEGL" cxx
else
  make -C "$PP/libretro" -j"$J" platform=unix "CC=$CC" "CXX=$CXX" >"$O/ppsspp.log" 2>&1 || { grep -E " error" "$O/ppsspp.log" | head -20; exit 1; }
  cp "$PP/libretro/ppsspp_libretro.so" "$O/libcore_psp.so"
fi
# Dolphin (GameCube): its libretro port's CMake build, from a copy of the checkout (its files and its submodules' files)
# patched by native/dolphin_patch.py; Vulkan only, none of its desktop parts. Android is a Linux arm64 build on the sysroot,
# as for PPSSPP: CMake's test programs and the library link with lld against the sysroot's libraries and the static libc++
# (bionic has its pthreads in libc and no pthread_cancel, so FindThreads is told), and the library is linked as the other
# cores are (no undefined symbols, 16 KB pages, stripped).
DL=$O/dolphin
if [ ! -f "$DL/.patched" ] || [ "$ROOT/native/dolphin_patch.py" -nt "$DL/.patched" ]; then
  rm -rf "$DL" "$O/dolphin-build"; mkdir -p "$DL"
  (cd "$SRC/dolphin" && if [ -d .git ]; then git ls-files -z --recurse-submodules | tar cf - --null -T -; else tar cf - .; fi) | tar xf - -C "$DL"
  python3 "$ROOT/native/dolphin_patch.py" "$DL"; touch "$DL/.patched"
fi
DM=(-G Ninja -DCMAKE_BUILD_TYPE=Release -DCMAKE_POSITION_INDEPENDENT_CODE=ON -DLIBRETRO=ON -DDOLPHIN_NO_CPPIPC=ON
  -DENABLE_QT=OFF -DENABLE_NOGUI=OFF -DENABLE_X11=OFF -DENABLE_EGL=OFF -DENABLE_CLI_TOOL=OFF -DENABLE_TESTS=OFF -DENABLE_VULKAN=ON
  -DUSE_UPNP=OFF -DENABLE_CUBEB=OFF -DENABLE_LLVM=OFF -DUSE_DISCORD_PRESENCE=OFF -DUSE_MGBA=OFF -DENABLE_AUTOUPDATE=OFF
  -DUSE_RETRO_ACHIEVEMENTS=OFF -DENABLE_ANALYTICS=OFF -DENCODE_FRAMEDUMPS=OFF -DENABLE_SDL=OFF -DENABLE_HWDB=OFF -DENABLE_EVDEV=OFF
  -DENABLE_BLUEZ=OFF -DENABLE_ALSA=OFF -DENABLE_PULSEAUDIO=OFF -DENABLE_LTO=OFF -DENABLE_GENERIC=OFF)
if [ "$T" != android ]; then   # the desktop's GCC: clang 18 with GCC 13's C++ library has no std::expected, which Dolphin uses
  DM+=(-DCMAKE_C_COMPILER=gcc -DCMAKE_CXX_COMPILER=g++)
else
  DM+=(-DCMAKE_C_COMPILER=clang -DCMAKE_CXX_COMPILER=clang++)
fi
if [ "$T" = android ]; then
  clang $X -O2 -c "$ROOT/native/android_atexit.c" -o "$O/android_atexit.o"   # what crtbegin_so.o would give (see the file)
  DLIBS="-L$SYS/usr/lib -lbuiltins -llog -lm -ldl -lc"
  DM+=(-DDOLPHIN_BIONIC=ON -DCMAKE_SYSTEM_NAME=Linux -DCMAKE_SYSTEM_PROCESSOR=aarch64 "-DCMAKE_C_FLAGS=$X" "-DCMAKE_CXX_FLAGS=$X -nostdinc++ -isystem $C/include/c++/v1"
    "-DCMAKE_EXE_LINKER_FLAGS=-fuse-ld=lld -nostdlib"
    "-DCMAKE_SHARED_LINKER_FLAGS=-fuse-ld=lld -nostdlib -Wl,--no-dependent-libraries -Wl,--no-undefined -Wl,-z,max-page-size=16384 -Wl,-s -Wl,-soname,libcore_gc.so"
    "-DCMAKE_C_STANDARD_LIBRARIES=$DLIBS" "-DCMAKE_CXX_STANDARD_LIBRARIES=$O/android_atexit.o $C/lib/libc++.a $C/lib/libc++abi.a $C/lib/libunwind.a $DLIBS"
    "-DCMAKE_TRY_COMPILE_PLATFORM_VARIABLES=CMAKE_C_STANDARD_LIBRARIES;CMAKE_CXX_STANDARD_LIBRARIES" -DCMAKE_HAVE_LIBC_PTHREAD=1
    -DCMAKE_FIND_ROOT_PATH="$SYS" -DCMAKE_FIND_ROOT_PATH_MODE_PROGRAM=NEVER -DCMAKE_FIND_ROOT_PATH_MODE_LIBRARY=ONLY
    -DCMAKE_FIND_ROOT_PATH_MODE_INCLUDE=ONLY -DCMAKE_FIND_ROOT_PATH_MODE_PACKAGE=ONLY)
fi
[ -f "$O/dolphin-build/build.ninja" ] || cmake -S "$DL" -B "$O/dolphin-build" "${DM[@]}" >"$O/dolphin.log" 2>&1 || { tail -30 "$O/dolphin.log"; exit 1; }
ninja -C "$O/dolphin-build" dolphin_libretro >>"$O/dolphin.log" 2>&1 || { grep -E "error|FAILED" "$O/dolphin.log" | head -20; exit 1; }
cp "$O/dolphin-build/dolphin_libretro.so" "$O/libcore_gc.so"
H=$(dirname "$(find "$O/bsnes/bsnes" -name libretro.h | head -1)")
# l2vk.c takes libretro_vulkan.h (and the newer libretro.h beside it) from libretro-common, and the Vulkan headers from paraLLEl-RDP
VKI="-I$SRC/mupen64plus/libretro-common/include -I$SRC/mupen64plus/mupen64plus-video-paraLLEl/parallel-rdp/vulkan-headers/include"
if [ "$T" = android ]; then
  for f in l2core l2jni; do $CC -O2 -fPIC -fvisibility=hidden -Wall -I"$H" -c "$ROOT/native/$f.c" -o "$O/$f.o"; done
  $CC -O2 -fPIC -fvisibility=hidden -Wall $VKI -c "$ROOT/native/l2vk.c" -o "$O/l2vk.o"
  # RetroAchievements: rcheevos and the glue that feeds it from the core
  RC=$ROOT/native/rcheevos; mkdir -p "$O/rc"; RCOBJS=
  for f in "$ROOT/native/ra.c" "$ROOT/native/chdreader.c" $RC/src/api/rc_api_{common,info,runtime,user}.c \
           $RC/src/client/rc_client{,_async,_do_frame,_external,_game,_info,_load,_server,_user,_raintegration}.c \
           $RC/src/hash/{rc_hash,rc_hash_rom,rc_hash_disc,rc_hash_zip,rc_hash_encrypted,rc_cdreader,aes}.c \
           $RC/src/runtime/rc_{alloc,condition,condset,consoleinfo,format,lboard,memref,operand,richpresence,runtime,runtime_progress,trigger,typed_value,value}.c \
           $RC/src/util/{md5,rc_compat,rc_util,rc_version}.c; do
    [ -f "$f" ] || continue
    o="$O/rc/$(basename "${f%.c}").o"; RCOBJS="$RCOBJS $o"
    $CC -O2 -fPIC -fvisibility=hidden -w -DRC_CLIENT_SUPPORTS_HASH -DRC_NO_THREADS -DRC_HASH_NO_ENCRYPTED \
      -I"$RC/include" -I"$RC/src" -I"$ROOT/native" -c "$f" -o "$o"
  done
  $CC -shared -nostdlib -fuse-ld=lld -Wl,--no-dependent-libraries -Wl,--no-undefined -Wl,--version-script="$ROOT/native/jni.map" \
    -Wl,-soname,libmmxdual.so -Wl,-z,max-page-size=16384 -Wl,-s "$O/l2core.o" "$O/l2vk.o" "$O/l2jni.o" $RCOBJS \
    -L"$SYS/usr/lib" -lbuiltins -llog -lm -ldl -lc -o "$O/libmmxdual.so"
else
  $CC -O2 -g -Wall -DL2_TEST_OPTIONS -I"$H" -I"$ROOT/native" -c "$ROOT/native/l2core.c" -o "$O/l2core.o"
  $CC -O2 -g -Wall $VKI -c "$ROOT/native/l2vk.c" -o "$O/l2vk.o"
  for t in native_test probe poke_scan; do
    $CC -O2 -g -Wall -I"$ROOT/native" -I"$ROOT/tests" -c "$ROOT/tests/$t.c" -o "$O/$t.o"
    $CC "$O/$t.o" "$O/l2core.o" "$O/l2vk.o" -ldl -lm -lpthread -o "$O/$t"
  done
fi
echo "native ($T) ok"
