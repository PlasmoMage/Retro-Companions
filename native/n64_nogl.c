/* n64_nogl.c - stands in for GLideN64 in Mupen64Plus-Next (see native/mupen64plus_patch.py). GLideN64 is GPL-2.0 only,
 * so it is left out of the app; the core runs paraLLEl-RDP (Vulkan) with paraLLEl-RSP. libretro.c and the core's plugin
 * table still name GLideN64's entry points: these are never called while the RDP plugin is "parallel".
 * GPL-3.0-or-later. */
#include <stdbool.h>
#include <stddef.h>
bool threaded_gl_safe_shutdown = true;
void gln64_thr_gl_invoke_command_loop(void) {}
bool glsm_ctl(int state, void *data) { (void)state; (void)data; return false; }
void Config_LoadConfig(void) {}
void gln64ReinitGfxContext(void) {}
void gln64DestroyGfxContext(void) {}
#define NOGL(name) int name(void) { return 0; }
/* m64p_error 1 = M64ERR_NOT_INIT: GLideN64 isn't there */
int gln64PluginGetVersion(void *a, void *b, void *c, void *d, void *e) { (void)a; (void)b; (void)c; (void)d; (void)e; return 1; }
NOGL(gln64ChangeWindow) NOGL(gln64InitiateGFX) NOGL(gln64MoveScreen) NOGL(gln64ProcessDList) NOGL(gln64ProcessRDPList)
NOGL(gln64RomClosed) NOGL(gln64RomOpen) NOGL(gln64ShowCFB) NOGL(gln64UpdateScreen) NOGL(gln64ViStatusChanged)
NOGL(gln64ViWidthChanged) NOGL(gln64ReadScreen2) NOGL(gln64SetRenderingCallback) NOGL(gln64FBRead) NOGL(gln64FBWrite)
NOGL(gln64FBGetFrameBufferInfo)
