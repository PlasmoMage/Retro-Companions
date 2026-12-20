"""ppsspp_patch.py DIR: small changes to PPSSPP and its libretro port (GPL-2.0-or-later) for this app. Idempotent.

1. No shader cache. Pipelines loaded from a cache written by an earlier run are compiled on PPSSPP's compile thread, and
   while the game boots under libretro nothing drives that thread on, so the boot waits for them forever (the second
   start of a game showed only black on the desktop test). With the cache off, shaders are compiled as the game draws.
2. The Android build is a plain Linux arm64 build on the Android sysroot (tools/build_native.sh): PPSSPP's Android
   platform code belongs to its Java app (JNI, its own Vulkan loader and surface, VR), so under libretro ppsspp_config.h
   reports Linux on Android, and its Vulkan code asks that rather than __ANDROID__ (the frontend makes the Vulkan device).
   Checks of __ANDROID__ for the C library stay as they are.
3. The same build takes MemArenaPosix.cpp, which maps the PSP's memory from a shm_open file; Android has no shm_open,
   so on bionic that file is a memfd (memfd_create, Linux 3.17 and later; the Vulkan 1.1 devices the PSP needs have it)."""
import sys
d = sys.argv[1]
EDITS = [
    ('ppsspp_config.h', '#elif defined(__ANDROID__)\n    #define PPSSPP_PLATFORM_ANDROID 1\n',
     '#elif defined(__ANDROID__) && !defined(__LIBRETRO__)   // Retro Companions: native/ppsspp_patch.py\n    #define PPSSPP_PLATFORM_ANDROID 1\n'),
    ('libretro/libretro.cpp', '   g_Config.currentDirectory = retro_base_dir;\n',
     '   g_Config.currentDirectory = retro_base_dir;\n   g_Config.bShaderCache = false;   // Retro Companions: see native/ppsspp_patch.py\n'),
    ('Common/MemArenaPosix.cpp', 'static const std::string tmpfs_location = "/dev/shm";\n',
     '#ifdef __BIONIC__   // Retro Companions: no shm_open on Android, a memfd instead (native/ppsspp_patch.py)\n'
     '#include <sys/syscall.h>\n'
     '#define shm_open(name, flags, mode) ((int)syscall(__NR_memfd_create, "ppsspp_ram", 0))\n'
     '#define shm_unlink(name) 0\n'
     '#endif\n'
     'static const std::string tmpfs_location = "/dev/shm";\n'),]
# 2 (the Vulkan files): every __ANDROID__ check becomes PPSSPP's own platform check
VULKAN = ['Common/GPU/Vulkan/VulkanLoader.h', 'Common/GPU/Vulkan/VulkanLoader.cpp', 'Common/GPU/Vulkan/VulkanContext.cpp']
for f in VULKAN:
    p = d + '/' + f
    s = open(p).read()
    t = s.replace('#ifdef __ANDROID__', '#if PPSSPP_PLATFORM(ANDROID)').replace('defined(__ANDROID__)', 'PPSSPP_PLATFORM(ANDROID)')
    if t != s:
        open(p, 'w').write(t)
for f, old, new in EDITS:
    p = d + '/' + f
    s = open(p).read()
    if new in s:
        continue
    if old not in s:
        sys.exit('ppsspp_patch.py: %s changed; look again' % f)
    open(p, 'w').write(s.replace(old, new, 1))
