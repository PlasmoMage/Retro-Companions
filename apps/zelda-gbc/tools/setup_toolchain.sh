#!/bin/bash
# Android (API 23, arm64) sysroot without the NDK, compiler-rt builtins, SameBoy (pinned) and its open-source boot ROM,
# all under $SRC (default ~/src/zgbc). The sysroot part is Jack's tools/setup_toolchain.sh (SMBA-Dual-Screen-Mods, GPL-2.0-or-later).
# Needs: clang lld llvm git make bison pkg-config libpng-dev python3. Everything native here is C, so no C++ runtime is built.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
SRC=${SRC:-$HOME/src/zgbc}
SYS=$SRC/sysroot
API=23
SAMEBOY_COMMIT=ea667ad79aa28409f034b1fd6da7304e1844750d     # SameBoy 1.0.5+ (MIT)
RGBDS_TAG=v0.9.4                                          # assembler for the boot ROM (MIT)
mkdir -p "$SRC"
[ -d "$SRC/bionic" ] || { git clone -q --depth 1 --filter=blob:none --sparse https://github.com/aosp-mirror/platform_bionic "$SRC/bionic"
  (cd "$SRC/bionic" && git sparse-checkout set --skip-checks libc/include libc/kernel/uapi libc/kernel/android/uapi libc/libc.map.txt libm/libm.map.txt libdl/libdl.map.txt); }
[ -d "$SRC/llvm" ] || { git clone -q --depth 1 --branch llvmorg-18.1.8 --filter=blob:none --sparse https://github.com/llvm/llvm-project "$SRC/llvm"
  (cd "$SRC/llvm" && git sparse-checkout set compiler-rt/lib/builtins); }
rm -rf "$SYS"; mkdir -p "$SYS/usr/include" "$SYS/usr/lib"
cp -r "$SRC/bionic/libc/include/." "$SYS/usr/include/"
for d in linux asm-generic drm misc mtd rdma scsi sound video xen; do
  [ -d "$SRC/bionic/libc/kernel/uapi/$d" ] && cp -r "$SRC/bionic/libc/kernel/uapi/$d" "$SYS/usr/include/"; done
cp -r "$SRC/bionic/libc/kernel/uapi/asm-arm64/asm" "$SYS/usr/include/asm"
cp -r "$SRC/bionic/libc/kernel/android/uapi/." "$SYS/usr/include/" 2>/dev/null || true
cp -r "$ROOT/tools/include/." "$SYS/usr/include/"
CC="clang --target=aarch64-linux-android$API --sysroot=$SYS"
python3 "$ROOT/tools/mkstubs.py" "$SYS/usr/lib" "$SRC/bionic" "$ROOT/tools/stubs" $API
echo 'void dl_iterate_phdr(void){}' >> "$SYS/usr/lib/libdl.stub.c"    # mkstubs.py skips it (tagged introduced-arm)
for f in "$SYS"/usr/lib/*.stub.c; do n=$(basename "$f" .stub.c)
  $CC -w -shared -nostdlib -fuse-ld=lld -Wl,-soname,$n.so -o "$SYS/usr/lib/$n.so" "$f"; rm "$f"; done
B=$SRC/llvm/compiler-rt/lib/builtins; O=$SRC/builtins; rm -rf "$O"; mkdir -p "$O"
for f in "$B"/*.c "$B"/aarch64/*.c; do
  $CC -O2 -fPIC -I"$B" -c "$f" -o "$O/$(basename "$f" .c).o" 2>/dev/null || true; done
llvm-ar rcs "$SYS/usr/lib/libbuiltins.a" "$O"/*.o
if [ ! -d "$SRC/sameboy" ]; then
  git clone -q https://github.com/LIJI32/SameBoy "$SRC/sameboy" && git -C "$SRC/sameboy" checkout -q $SAMEBOY_COMMIT
fi
if [ ! -f "$SRC/sameboy/build/bin/BootROMs/cgb_boot.bin" ]; then
  [ -x "$SRC/rgbds/rgbasm" ] || { rm -rf "$SRC/rgbds"; git clone -q --depth 1 --branch $RGBDS_TAG https://github.com/gbdev/rgbds "$SRC/rgbds"; make -C "$SRC/rgbds" -j"$(nproc)" >/dev/null 2>&1; }
  make -C "$SRC/sameboy" build/bin/BootROMs/cgb_boot.bin RGBDS="$SRC/rgbds/" >/dev/null
fi
python3 "$ROOT/tools/bin2c.py" "$SRC/sameboy/build/bin/BootROMs/cgb_boot.bin" cgb_boot "$SRC/cgb_boot.c"
[ -f "$SRC/android-33/android.jar" ] || { git clone -q --depth 1 --filter=blob:none --sparse https://github.com/Sable/android-platforms "$SRC/android-platforms"
  (cd "$SRC/android-platforms" && git sparse-checkout set android-33); mkdir -p "$SRC/android-33"; cp "$SRC/android-platforms/android-33/android.jar" "$SRC/android-33/"; }
echo "toolchain ready in $SRC"
