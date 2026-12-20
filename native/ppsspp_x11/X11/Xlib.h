/* Retro Companions: the libretro makefile of PPSSPP builds its Vulkan code with VK_USE_PLATFORM_XLIB_KHR on every unix
 * target. The Android build has no X11; these are only the type names Khronos's vulkan_xlib.h declares functions with.
 * Nothing calls them on Android (the frontend gives the core its Vulkan device). GPL-3.0-or-later. */
#ifndef RC_STUB_XLIB_H
#define RC_STUB_XLIB_H
typedef struct _XDisplay Display;
typedef unsigned long Window;
typedef unsigned long VisualID;
#endif
