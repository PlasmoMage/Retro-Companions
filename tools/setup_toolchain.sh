#!/bin/bash
# Android (API 24, Android 7.0, arm64) sysroot without the NDK, a static libc++, and the patched bsnes, all under $SRC (default ~/src/l2).
# The sysroot part is Jack's tools/setup_toolchain.sh (SMBA-Dual-Screen-Mods, GPL-2.0-or-later).
# Needs: clang lld llvm git cmake ninja python3, and for RGBDS (SameBoy's boot ROMs) bison, pkg-config and libpng-dev.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
SRC=${SRC:-$HOME/src/l2}
SYS=$SRC/sysroot
API=24   # also in build_native.sh (--target), build_apk.sh and AndroidManifest.xml
mkdir -p "$SRC"
[ -d "$SRC/bionic" ] || { git clone -q --depth 1 --filter=blob:none --sparse https://github.com/aosp-mirror/platform_bionic "$SRC/bionic"
  (cd "$SRC/bionic" && git sparse-checkout set --skip-checks libc/include libc/kernel/uapi libc/kernel/android/uapi libc/libc.map.txt libm/libm.map.txt libdl/libdl.map.txt); }
[ -d "$SRC/llvm" ] || { git clone -q --depth 1 --branch llvmorg-18.1.8 --filter=blob:none --sparse https://github.com/llvm/llvm-project "$SRC/llvm"
  (cd "$SRC/llvm" && git sparse-checkout set compiler-rt/lib/builtins libcxx libcxxabi libunwind runtimes cmake llvm/cmake llvm/utils/llvm-lit libc); }
rm -rf "$SYS"; mkdir -p "$SYS/usr/include" "$SYS/usr/lib"
cp -r "$SRC/bionic/libc/include/." "$SYS/usr/include/"
for d in linux asm-generic drm misc mtd rdma scsi sound video xen; do
  [ -d "$SRC/bionic/libc/kernel/uapi/$d" ] && cp -r "$SRC/bionic/libc/kernel/uapi/$d" "$SYS/usr/include/"; done
cp -r "$SRC/bionic/libc/kernel/uapi/asm-arm64/asm" "$SYS/usr/include/asm"
cp -r "$SRC/bionic/libc/kernel/android/uapi/." "$SYS/usr/include/" 2>/dev/null || true
cp -r "$ROOT/tools/include/." "$SYS/usr/include/"
# Khronos's OpenGL ES headers (MIT): Mupen64Plus-Next's libretro glue includes them, though the app never draws with GL
[ -d "$SRC/khr-gl" ] || { git clone -q --depth 1 --filter=blob:none --sparse https://github.com/KhronosGroup/OpenGL-Registry "$SRC/khr-gl"
  (cd "$SRC/khr-gl" && git sparse-checkout set api/GLES3 api/GLES2); }
[ -d "$SRC/khr-egl" ] || { git clone -q --depth 1 --filter=blob:none --sparse https://github.com/KhronosGroup/EGL-Registry "$SRC/khr-egl"
  (cd "$SRC/khr-egl" && git sparse-checkout set api/KHR api/EGL); }
cp -r "$SRC/khr-gl/api/GLES3" "$SRC/khr-gl/api/GLES2" "$SRC/khr-egl/api/KHR" "$SRC/khr-egl/api/EGL" "$SYS/usr/include/"
CC="clang --target=aarch64-linux-android$API --sysroot=$SYS"
python3 "$ROOT/tools/mkstubs.py" "$SYS/usr/lib" "$SRC/bionic" "$ROOT/tools/stubs" $API
echo 'void dl_iterate_phdr(void){}' >> "$SYS/usr/lib/libdl.stub.c"    # mkstubs.py skips it (tagged introduced-arm)
for f in "$SYS"/usr/lib/*.stub.c; do n=$(basename "$f" .stub.c)
  $CC -w -shared -nostdlib -fuse-ld=lld -Wl,-soname,$n.so -o "$SYS/usr/lib/$n.so" "$f"; rm "$f"; done
B=$SRC/llvm/compiler-rt/lib/builtins; O=$SRC/builtins; rm -rf "$O"; mkdir -p "$O"
for f in "$B"/*.c "$B"/aarch64/*.c; do
  $CC -O2 -fPIC -I"$B" -c "$f" -o "$O/$(basename "$f" .c).o" 2>/dev/null || true; done
llvm-ar rcs "$SYS/usr/lib/libbuiltins.a" "$O"/*.o
cmake -G Ninja -S "$SRC/llvm/runtimes" -B "$SRC/cxx" -DLLVM_ENABLE_RUNTIMES="libcxx;libcxxabi;libunwind" -DCMAKE_BUILD_TYPE=Release \
  -DCMAKE_SYSTEM_NAME=Linux -DCMAKE_SYSTEM_PROCESSOR=aarch64 -DANDROID=1 -DCMAKE_C_COMPILER=clang -DCMAKE_CXX_COMPILER=clang++ \
  -DCMAKE_C_COMPILER_TARGET=aarch64-linux-android$API -DCMAKE_CXX_COMPILER_TARGET=aarch64-linux-android$API \
  -DCMAKE_ASM_COMPILER_TARGET=aarch64-linux-android$API -DCMAKE_SYSROOT="$SYS" -DCMAKE_TRY_COMPILE_TARGET_TYPE=STATIC_LIBRARY \
  -DCMAKE_POSITION_INDEPENDENT_CODE=ON -DLIBCXX_ENABLE_SHARED=OFF -DLIBCXXABI_ENABLE_SHARED=OFF -DLIBUNWIND_ENABLE_SHARED=OFF \
  -DLIBCXXABI_USE_LLVM_UNWINDER=ON -DLIBCXX_INCLUDE_BENCHMARKS=OFF -DLIBCXX_INCLUDE_TESTS=OFF -DLIBCXXABI_INCLUDE_TESTS=OFF \
  -DLIBCXX_ENABLE_ABI_LINKER_SCRIPT=OFF -DLIBCXX_CXX_ABI=libcxxabi >/dev/null
ninja -C "$SRC/cxx" cxx cxxabi unwind >/dev/null
if [ ! -d "$SRC/bsnes" ]; then
  git clone -q https://github.com/libretro/bsnes "$SRC/bsnes" && git -C "$SRC/bsnes" checkout -q 63ee22f7af8f5d1ada295c2c98fd7bf261fa62a7
  python3 "$ROOT/native/bsnes_patch.py" "$SRC/bsnes"
fi
# NES core: FCEUmm (GPL-2.0, its files "or any later version")
[ -d "$SRC/fceumm" ] || { git clone -q https://github.com/libretro/libretro-fceumm "$SRC/fceumm" && git -C "$SRC/fceumm" checkout -q fb919fb6fa881aaa6279b765d480220579e5c606; }
# GBA core: mGBA (MPL-2.0), libretro's copy
[ -d "$SRC/mgba" ] || { git clone -q https://github.com/libretro/mgba "$SRC/mgba" && git -C "$SRC/mgba" checkout -q 0756cfb071bf1031b60777cfa02efa360a015c32; }
# DS core: melonDS (GPL-3.0), libretro's copy
[ -d "$SRC/melonds" ] || { git clone -q https://github.com/libretro/melonDS "$SRC/melonds" && git -C "$SRC/melonds" checkout -q 4081e8358e66f1ea11879560be6b813dfeaab75a
  python3 "$ROOT/native/melonds_patch.py" "$SRC/melonds"; }
# Genesis core: clownmdemu (AGPL-3.0; its CD and helper libraries ISC, libchdr BSD-3), the libretro port with its submodules
[ -d "$SRC/clownmdemu" ] || { git clone -q https://github.com/Clownacy/clownmdemu-libretro "$SRC/clownmdemu" && git -C "$SRC/clownmdemu" checkout -q a4e557c73258e890fd94542d88c6249d8d98ed75
  git -C "$SRC/clownmdemu" submodule -q update --init --recursive; }
# Game Boy / Game Boy Color core: SameBoy (MIT), its own libretro port, the commit apps/zelda-gbc uses. Its boot ROMs are
# its own (assembled from its source with RGBDS, MIT), not Nintendo's.
[ -d "$SRC/sameboy" ] || { git clone -q https://github.com/LIJI32/SameBoy "$SRC/sameboy" && git -C "$SRC/sameboy" checkout -q ea667ad79aa28409f034b1fd6da7304e1844750d
  python3 "$ROOT/native/sameboy_patch.py" "$SRC/sameboy"; }
# Nintendo 64 core: Mupen64Plus-Next (GPL-2.0-or-later), libretro's. The app builds it with paraLLEl-RDP (MIT) and
# paraLLEl-RSP (MIT, its GNU lightning JIT LGPL-3.0) only: GLideN64 is GPL-2.0 only and angrylion's renderer is under the
# MAME licence, so both stay out (native/mupen64plus_patch.py).
[ -d "$SRC/mupen64plus" ] || { git clone -q https://github.com/libretro/mupen64plus-libretro-nx "$SRC/mupen64plus" && git -C "$SRC/mupen64plus" checkout -q 8623e490a8773fcb6c10f424cebbdb0ac44e88ea; }
# PSP core: PPSSPP (GPL-2.0-or-later) with its libretro port and submodules. Its ppge_atlas and flash0 fonts are not shipped
# (licences/README.md); the app ships its own dialog font atlas (native/ppge_atlas). Its GLES/EGL imports link against the
# stubs made from tools/stubs above; the core draws with Vulkan.
[ -d "$SRC/ppsspp" ] || { git clone -q https://github.com/hrydgard/ppsspp "$SRC/ppsspp" && git -C "$SRC/ppsspp" checkout -q 3a2a3fbba791f14f2f3cb5adeebf75db4bc0a472
  git -C "$SRC/ppsspp" submodule update -q --init --recursive; }
# Dolphin (GameCube; GPL-2.0-or-later), its libretro port: tools/build_native.sh builds it with CMake from a copy, patched by
# native/dolphin_patch.py. Its submodules hold the libraries it bundles (some, as Qt and the FFmpeg binaries, go unused).
[ -d "$SRC/dolphin" ] || { git clone -q https://github.com/libretro/dolphin "$SRC/dolphin" && git -C "$SRC/dolphin" checkout -q d53ba41be239378f32b449d3afb28ce0bd1baf8b
  git -C "$SRC/dolphin" submodule update -q --init --recursive; }
if [ ! -f "$SRC/sameboy/build/bin/BootROMs/sgb2_boot.bin" ]; then
  [ -x "$SRC/rgbds/rgbasm" ] || { rm -rf "$SRC/rgbds"; git clone -q --depth 1 --branch v0.9.4 https://github.com/gbdev/rgbds "$SRC/rgbds"; make -C "$SRC/rgbds" -j"$(nproc)" >/dev/null 2>&1; }
  make -C "$SRC/sameboy" bootroms RGBDS="$SRC/rgbds/" >/dev/null
fi
[ -f "$SRC/android-33/android.jar" ] || { git clone -q --depth 1 --filter=blob:none --sparse https://github.com/Sable/android-platforms "$SRC/android-platforms"
  (cd "$SRC/android-platforms" && git sparse-checkout set android-33); mkdir -p "$SRC/android-33"; cp "$SRC/android-platforms/android-33/android.jar" "$SRC/android-33/"; }
echo "toolchain ready in $SRC"
# PS1 core: PCSX ReARMed (GPL-2.0-or-later; its lightrec and GNU lightning LGPL, libchdr BSD-3, zstd and miniz BSD/MIT).
# Its own BIOS substitute (HLE) boots games; a player's BIOS file in the system folder is used if there is one.
[ -d "$SRC/pcsx_rearmed" ] || { git clone -q https://github.com/libretro/pcsx_rearmed "$SRC/pcsx_rearmed" && git -C "$SRC/pcsx_rearmed" checkout -q 739260736b4d6ab22921ffd2391762476199c434; }
