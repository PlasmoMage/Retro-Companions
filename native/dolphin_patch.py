"""dolphin_patch.py DIR: small changes to Dolphin's libretro port (GPL-2.0-or-later) for this app. Idempotent.

1. No window surface. The app draws every core offscreen and copies the frame back (native/l2vk.c), so it makes the
   Vulkan device with no surface. Dolphin's libretro port only presents through its own stand-in swapchain, and it makes
   that swapchain only when the frontend gave it a surface: with none it renders headless and never hands a frame over
   (the app showed black). With no surface the port now uses a stand-in handle and answers the four surface queries
   itself (present support, capabilities, formats, present modes); its swapchain was already its own images, so the
   driver never sees the handle. VK_KHR_swapchain is then left off the device, since the instance has no VK_KHR_surface,
   and the port's surface and swapchain functions are handed out even when the driver has none to give.
2. The Android build is a plain Linux arm64 build on the Android sysroot (tools/build_native.sh), as for PPSSPP: Dolphin's
   Android code belongs to its Java app. So the few places that tell Android from Linux by the build's ANDROID macro ask
   the compiler's __ANDROID__ as well: no pthread_setaffinity_np (bionic has none), and the emulated memory is a memfd
   where Linux takes a shm_open file (bionic has no shm_open). cpp-ipc (the Triforce's network link, never used here)
   is left out with DOLPHIN_NO_CPPIPC, as its platform check knows no Android.
3. Wii games stay offline: the emulated console's host-name lookups (gethostbyname, getaddrinfo) fail as they would with
   no connection, so a game that looks for Nintendo's old servers (Metroid Prime 3 does at start) reaches no host;
   and Dolphin's own HTTP requests (its WiiConnect24 service downloads banners and game data in the background) are
   refused before they start.
4. A Wii Remote can be pushed and pulled: with the swing modifier held, the right stick up and down also swing the
   remote forward and back (the port bound only up, down, left and right), as Metroid Prime 3's handles ask."""
import sys

d = sys.argv[1]
MARK = 'Retro Companions: native/dolphin_patch.py'
F = 'Source/Core/DolphinLibretro/Vulkan.cpp'

EDITS = [
    # the three surface queries join the functions the port wraps
    ('  LIBRETRO_VK_WARP_FUNC(vkGetPhysicalDeviceSurfaceCapabilitiesKHR);                                \\\n',
     '  LIBRETRO_VK_WARP_FUNC(vkGetPhysicalDeviceSurfaceCapabilitiesKHR);                                \\\n'
     '  LIBRETRO_VK_WARP_FUNC(vkGetPhysicalDeviceSurfaceSupportKHR);                                     \\\n'
     '  LIBRETRO_VK_WARP_FUNC(vkGetPhysicalDeviceSurfaceFormatsKHR);                                     \\\n'
     '  LIBRETRO_VK_WARP_FUNC(vkGetPhysicalDeviceSurfacePresentModesKHR);                                \\\n'),
    # the stand-in surface
    ('static retro_hw_render_interface_vulkan* vulkan;\n',
     'static retro_hw_render_interface_vulkan* vulkan;\n'
     '// ' + MARK + ': a frontend that draws offscreen gives no surface; this handle stands in for one\n'
     'static bool offscreen_surface = false;\n'
     'static VkSurfaceKHR OffscreenSurface() { return (VkSurfaceKHR)(uintptr_t)0x4C32u; }\n'),
    # no swapchain extension on a device with no surface
    ('  // Side flag for VMA or other paths\n',
     '  if (offscreen_surface)   // ' + MARK + '\n'
     '    filtered_exts.erase(std::remove_if(filtered_exts.begin(), filtered_exts.end(), [](const char* n) {\n'
     '      return n && !std::strcmp(n, VK_KHR_SWAPCHAIN_EXTENSION_NAME); }), filtered_exts.end());\n\n'
     '  // Side flag for VMA or other paths\n'),
    # capabilities of the stand-in surface
    ('  VkResult res =\n      vkGetPhysicalDeviceSurfaceCapabilitiesKHR_org(physicalDevice, surface, pSurfaceCapabilities);\n',
     '  VkResult res = VK_SUCCESS;\n'
     '  if (offscreen_surface && surface == OffscreenSurface())   // ' + MARK + '\n'
     '  {\n'
     '    *pSurfaceCapabilities = {};\n'
     '    pSurfaceCapabilities->minImageCount = 1;\n'
     '    pSurfaceCapabilities->maxImageCount = 8;\n'
     '    pSurfaceCapabilities->maxImageArrayLayers = 1;\n'
     '    pSurfaceCapabilities->supportedTransforms = VK_SURFACE_TRANSFORM_IDENTITY_BIT_KHR;\n'
     '    pSurfaceCapabilities->currentTransform = VK_SURFACE_TRANSFORM_IDENTITY_BIT_KHR;\n'
     '    pSurfaceCapabilities->supportedCompositeAlpha = VK_COMPOSITE_ALPHA_OPAQUE_BIT_KHR;\n'
     '    pSurfaceCapabilities->supportedUsageFlags =\n'
     '        VK_IMAGE_USAGE_COLOR_ATTACHMENT_BIT | VK_IMAGE_USAGE_TRANSFER_SRC_BIT |\n'
     '        VK_IMAGE_USAGE_TRANSFER_DST_BIT | VK_IMAGE_USAGE_SAMPLED_BIT;\n'
     '  }\n'
     '  else\n'
     '    res = vkGetPhysicalDeviceSurfaceCapabilitiesKHR_org(physicalDevice, surface, pSurfaceCapabilities);\n'),
    # the other three queries
    ('static bool MemoryTypeFromProperties(uint32_t typeBits, VkFlags requirements_mask,\n',
     '// ' + MARK + ': what the stand-in surface supports\n'
     'static VKAPI_ATTR VkResult VKAPI_CALL\n'
     'vkGetPhysicalDeviceSurfaceSupportKHR(VkPhysicalDevice physicalDevice, uint32_t queueFamilyIndex,\n'
     '                                     VkSurfaceKHR surface, VkBool32* pSupported)\n'
     '{\n'
     '  if (offscreen_surface && surface == OffscreenSurface())\n'
     '  {\n'
     '    *pSupported = VK_TRUE;\n'
     '    return VK_SUCCESS;\n'
     '  }\n'
     '  return vkGetPhysicalDeviceSurfaceSupportKHR_org(physicalDevice, queueFamilyIndex, surface, pSupported);\n'
     '}\n\n'
     'static VKAPI_ATTR VkResult VKAPI_CALL\n'
     'vkGetPhysicalDeviceSurfaceFormatsKHR(VkPhysicalDevice physicalDevice, VkSurfaceKHR surface,\n'
     '                                     uint32_t* pCount, VkSurfaceFormatKHR* pFormats)\n'
     '{\n'
     '  if (offscreen_surface && surface == OffscreenSurface())\n'
     '  {\n'
     '    if (pFormats && *pCount >= 1)\n'
     '      pFormats[0] = {VK_FORMAT_R8G8B8A8_UNORM, VK_COLOR_SPACE_SRGB_NONLINEAR_KHR};\n'
     '    *pCount = 1;\n'
     '    return VK_SUCCESS;\n'
     '  }\n'
     '  return vkGetPhysicalDeviceSurfaceFormatsKHR_org(physicalDevice, surface, pCount, pFormats);\n'
     '}\n\n'
     'static VKAPI_ATTR VkResult VKAPI_CALL\n'
     'vkGetPhysicalDeviceSurfacePresentModesKHR(VkPhysicalDevice physicalDevice, VkSurfaceKHR surface,\n'
     '                                          uint32_t* pCount, VkPresentModeKHR* pModes)\n'
     '{\n'
     '  if (offscreen_surface && surface == OffscreenSurface())\n'
     '  {\n'
     '    if (pModes && *pCount >= 1)\n'
     '      pModes[0] = VK_PRESENT_MODE_FIFO_KHR;\n'
     '    *pCount = 1;\n'
     '    return VK_SUCCESS;\n'
     '  }\n'
     '  return vkGetPhysicalDeviceSurfacePresentModesKHR_org(physicalDevice, surface, pCount, pModes);\n'
     '}\n\n'
     'static bool MemoryTypeFromProperties(uint32_t typeBits, VkFlags requirements_mask,\n'),
    # hand out the wrapped functions even when the driver has none (no surface or swapchain extension)
    ('  PFN_vkVoidFunction fptr = vkGetInstanceProcAddr_org(instance, pName);\n  if (!fptr)\n    return fptr;\n',
     '  PFN_vkVoidFunction fptr = vkGetInstanceProcAddr_org(instance, pName);\n'
     '  if (!fptr && !offscreen_surface)   // ' + MARK + '\n    return fptr;\n'),
    ('  PFN_vkVoidFunction fptr = vkGetDeviceProcAddr_org(device, pName);\n  if (!fptr)\n    return fptr;\n',
     '  PFN_vkVoidFunction fptr = vkGetDeviceProcAddr_org(device, pName);\n'
     '  if (!fptr && !offscreen_surface)   // ' + MARK + '\n    return fptr;\n'),
    ('  assert(surface);\n\n  initInfo.instance = instance;\n',
     '  offscreen_surface = !surface;   // ' + MARK + '\n'
     '  if (offscreen_surface)\n    surface = OffscreenSurface();\n\n  initInfo.instance = instance;\n'),
]

# 2
FILES = {
    'Source/Core/Common/Thread.cpp': [
        ('    !(defined ANDROID)\n', '    !(defined ANDROID) && !defined(__ANDROID__)   // ' + MARK + '\n')],
    'Source/Core/Common/MemArenaUnix.cpp': [
        ('#include <unistd.h>\n',
         '#include <unistd.h>\n'
         '#ifdef __BIONIC__   // ' + MARK + ': no shm_open on Android, a memfd instead\n'
         '#include <sys/syscall.h>\n'
         '#define shm_open(name, flags, mode) ((int)syscall(__NR_memfd_create, "dolphin_ram", 0))\n'
         '#define shm_unlink(name) 0\n'
         '#endif\n')],
    'CMakeLists.txt': [
        ('if(WIN32 OR LINUX OR CMAKE_SYSTEM_NAME STREQUAL "FreeBSD" OR CMAKE_SYSTEM_NAME STREQUAL "QNX")\n',
         'if(NOT DOLPHIN_NO_CPPIPC AND (WIN32 OR LINUX OR CMAKE_SYSTEM_NAME STREQUAL "FreeBSD" OR CMAKE_SYSTEM_NAME STREQUAL "QNX"))   # ' + MARK + '\n')],
    'Source/Core/Common/CMakeLists.txt': [   # Android's libc holds librt's functions; there is no librt to link
        ('if(CMAKE_SYSTEM_NAME STREQUAL "Linux")\n  target_link_libraries(common PUBLIC dl rt)',
         'if(CMAKE_SYSTEM_NAME STREQUAL "Linux" AND NOT DOLPHIN_BIONIC)   # ' + MARK + '\n  target_link_libraries(common PUBLIC dl rt)')],
    'Source/Core/DolphinLibretro/CMakeLists.txt': [   # the app names the library itself (-soname libcore_gc.so)
        ('set_target_properties(dolphin_libretro PROPERTIES PREFIX "")\n',
         'set_target_properties(dolphin_libretro PROPERTIES PREFIX "")\n'
         'if(DOLPHIN_BIONIC)   # ' + MARK + '\n  set_target_properties(dolphin_libretro PROPERTIES NO_SONAME ON)\nendif()\n')],
    # The Android code in these two is for Dolphin's own Android app (its Java side, its JNI headers); built for Android
    # without that app (no ANDROID macro), they take the code of other systems.
    'Source/Core/DolphinLibretro/Host.cpp': [
        ('#ifdef __ANDROID__\n#include "Core/HW/WiimoteReal/IOAndroid.h"',
         '#ifdef ANDROID   // ' + MARK + '\n#include "Core/HW/WiimoteReal/IOAndroid.h"'),
        ('#ifdef __ANDROID__\n\nnamespace GCAdapter', '#ifdef ANDROID\n\nnamespace GCAdapter')],
    # 4: a Wii Remote's push and pull. The port swings the remote up, down, left and right with the right stick while
    # the swing modifier is held, but never forward or back, which Metroid Prime 3 asks for (pushing a handle, pulling
    # the lasso): with the stick up the remote now also swings forward, with it down, back.
    'Source/Core/DolphinLibretro/Input.cpp': [
        ('          wmSwing->SetControlExpression(3, wrap(swingModifier, "`" + devAnalog + ":X1+`"));  // Right\n',
         '          wmSwing->SetControlExpression(3, wrap(swingModifier, "`" + devAnalog + ":X1+`"));  // Right\n'
         '          wmSwing->SetControlExpression(4, wrap(swingModifier, "`" + devAnalog + ":Y1-`"));  // Forward: ' + MARK + '\n'
         '          wmSwing->SetControlExpression(5, wrap(swingModifier, "`" + devAnalog + ":Y1+`"));  // Backward\n'),
        ('          wmSwing->SetControlExpression(3, "");\n        }',
         '          wmSwing->SetControlExpression(3, "");\n          wmSwing->SetControlExpression(4, "");\n'
         '          wmSwing->SetControlExpression(5, "");\n        }')],
    # 3, continued: Dolphin's own HTTP requests (the emulated Wii's WiiConnect24 downloads: channel banners, game
    # data from Nintendo's old servers) are refused before they start.
    'Source/Core/Common/HttpRequest.cpp': [
        ('                                               std::span<Multiform> multiform)\n{\n  m_response_headers.clear();',
         '                                               std::span<Multiform> multiform)\n{\n'
         '  return {};   // ' + MARK + ': Dolphin\'s own requests (WiiConnect24) never go out\n  m_response_headers.clear();')],
    'Source/Core/Core/IOS/Network/IP/Top.cpp': [
        ('#ifdef __ANDROID__\n#include "jni/AndroidCommon/AndroidCommon.h"',
         '#ifdef ANDROID   // ' + MARK + '\n#include "jni/AndroidCommon/AndroidCommon.h"'),
        ('#elif defined(__ANDROID__)\n  const u32 addr = GetNetworkIpAddress();',
         '#elif defined(ANDROID)\n  const u32 addr = GetNetworkIpAddress();'),
        # 3: a Wii game in the app stays offline. The console's servers are gone, and the app reaches no host but its own
        # catalog: the emulated Wii's name lookups fail, as with no connection, so a game never reaches the network.
        ('  hostent* remoteHost = gethostbyname(hostname.c_str());\n\n  if (remoteHost == nullptr ||',
         '  hostent* remoteHost = nullptr;   // ' + MARK + ': no lookups, the game stays offline\n\n  if (remoteHost == nullptr ||'),
        ('  hostent* remoteHost = gethostbyname(hostname.c_str());\n\n  INFO_LOG_FMT',
         '  hostent* remoteHost = nullptr;   // ' + MARK + ': no lookups, the game stays offline\n\n  INFO_LOG_FMT'),
        ('  int ret = getaddrinfo(pNodeName, pServiceName, hints_valid ? &hints : nullptr, &result);',
         '  int ret = EAI_FAIL;   // ' + MARK + ': no lookups, the game stays offline'),
        ('#elif (defined(__linux__) && !defined(ANDROID)) || defined(__APPLE__)',          # bionic has no _res: the
         '#elif (defined(__linux__) && !defined(__ANDROID__)) || defined(__APPLE__)')],   # default DNS server is used
}
FILES[F] = EDITS

for f, edits in FILES.items():
    p = d + '/' + f
    s = open(p).read()
    if MARK in s:
        continue
    for old, new in edits:
        if s.count(old) != 1:
            sys.exit('dolphin_patch.py: %s: expected one match for %r' % (f, old[:70]))
        s = s.replace(old, new)
    if f == F and '#include <algorithm>' not in s:
        s = '#include <algorithm>   // ' + MARK + '\n' + s
    open(p, 'w').write(s)
