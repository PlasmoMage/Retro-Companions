/* l2core.c - Lufia II Dual's libretro frontend. After Sacred Stones DS's gbacore.c, which is after Super Mario
 * Advance Dual's by Jack (github.com/Nihilspire/SMBA-Dual-Screen-Mods, GPL-2.0-or-later; credit: "playtester").
 * GPL-3.0-or-later (bsnes is GPL-3.0).
 * The core is a shared library of its own (libcore_snes.so is bsnes), opened with dlopen: each libretro core defines the
 * same retro_* names, so two can't be linked into one library. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdarg.h>
#include <stdbool.h>
#include <ctype.h>
#include <dlfcn.h>
#include "libretro.h"
#include "l2core.h"
#include "l2vk.h"
#ifndef RETRO_HW_FRAME_BUFFER_VALID
#define RETRO_HW_FRAME_BUFFER_VALID ((void *)-1)
#endif
#ifndef RETRO_ENVIRONMENT_SET_DISK_CONTROL_EXT_INTERFACE     /* the build's libretro.h (bsnes's) predates these: as libretro.h has them */
#define RETRO_ENVIRONMENT_GET_DISK_CONTROL_INTERFACE_VERSION 57
#define RETRO_ENVIRONMENT_SET_DISK_CONTROL_EXT_INTERFACE 58
typedef bool (RETRO_CALLCONV *retro_set_initial_image_t)(unsigned index, const char *path);
typedef bool (RETRO_CALLCONV *retro_get_image_path_t)(unsigned index, char *path, size_t len);
typedef bool (RETRO_CALLCONV *retro_get_image_label_t)(unsigned index, char *label, size_t len);
struct retro_disk_control_ext_callback {
  retro_set_eject_state_t set_eject_state; retro_get_eject_state_t get_eject_state;
  retro_get_image_index_t get_image_index; retro_set_image_index_t set_image_index;
  retro_get_num_images_t get_num_images; retro_replace_image_index_t replace_image_index;
  retro_add_image_index_t add_image_index; retro_set_initial_image_t set_initial_image;
  retro_get_image_path_t get_image_path; retro_get_image_label_t get_image_label;
};
#endif

/* The open core's entry points. The macros below keep the rest of this file reading like a plain libretro frontend. */
static struct {
  void *lib;
  void (*set_environment)(retro_environment_t);
  void (*set_video_refresh)(retro_video_refresh_t);
  void (*set_audio_sample)(retro_audio_sample_t);
  void (*set_audio_sample_batch)(retro_audio_sample_batch_t);
  void (*set_input_poll)(retro_input_poll_t);
  void (*set_input_state)(retro_input_state_t);
  void (*init)(void);
  void (*deinit)(void);
  void (*get_system_info)(struct retro_system_info *);
  bool (*load_game)(const struct retro_game_info *);
  void (*unload_game)(void);
  void (*run)(void);
  void *(*get_memory_data)(unsigned);
  size_t (*get_memory_size)(unsigned);
  void (*get_system_av_info)(struct retro_system_av_info *);
  size_t (*serialize_size)(void);
  bool (*serialize)(void *, size_t);
  bool (*unserialize)(const void *, size_t);
  void (*cheat_reset)(void);
  void (*cheat_set)(unsigned, bool, const char *);
  /* added to bsnes by bsnes_patch.py; optional, so other cores can do without them */
  void (*audio_flush)(void);
  void (*write_save)(void);
  void (*apu_divider)(unsigned);
  const char *disc_id;                                         /* PCSX ReARMed's CdromId[10] */
} C;
#define retro_set_environment (*C.set_environment)
#define retro_set_video_refresh (*C.set_video_refresh)
#define retro_set_audio_sample (*C.set_audio_sample)
#define retro_set_audio_sample_batch (*C.set_audio_sample_batch)
#define retro_set_input_poll (*C.set_input_poll)
#define retro_set_input_state (*C.set_input_state)
#define retro_init (*C.init)
#define retro_deinit (*C.deinit)
#define retro_get_system_info (*C.get_system_info)
#define retro_load_game (*C.load_game)
#define retro_unload_game (*C.unload_game)
#define retro_run (*C.run)
#define retro_get_memory_data (*C.get_memory_data)
#define retro_get_memory_size (*C.get_memory_size)
#define retro_get_system_av_info (*C.get_system_av_info)
#define retro_serialize_size (*C.serialize_size)
#define retro_serialize (*C.serialize)
#define retro_unserialize (*C.unserialize)
#define retro_cheat_reset (*C.cheat_reset)
#define retro_cheat_set (*C.cheat_set)
static void l2_audio_flush(void) { if (C.audio_flush) C.audio_flush(); }
static void l2_write_save(void) { if (C.write_save) C.write_save(); }
static void l2_apu_divider(unsigned n) { if (C.apu_divider) C.apu_divider(n); }

static char core_lib[512] = "libcore_snes.so";
/* Opens core_lib and looks up its entry points. 0 on success. */
static int open_core(void) {
  void *h = dlopen(core_lib, RTLD_NOW | RTLD_LOCAL);
  if (!h) { char b[600]; snprintf(b, sizeof b, "dlopen %s: %s\n", core_lib, dlerror()); l2_log(b); return -1; }
  int miss = 0;
#define SYM(f, name) do { *(void **)&C.f = dlsym(h, name); if (!C.f) { l2_log("core lacks " name "\n"); miss = 1; } } while (0)
  SYM(set_environment, "retro_set_environment"); SYM(set_video_refresh, "retro_set_video_refresh");
  SYM(set_audio_sample, "retro_set_audio_sample"); SYM(set_audio_sample_batch, "retro_set_audio_sample_batch");
  SYM(set_input_poll, "retro_set_input_poll"); SYM(set_input_state, "retro_set_input_state");
  SYM(init, "retro_init"); SYM(deinit, "retro_deinit"); SYM(get_system_info, "retro_get_system_info"); SYM(load_game, "retro_load_game"); SYM(unload_game, "retro_unload_game"); SYM(run, "retro_run");
  SYM(get_memory_data, "retro_get_memory_data"); SYM(get_memory_size, "retro_get_memory_size");
  SYM(get_system_av_info, "retro_get_system_av_info"); SYM(serialize_size, "retro_serialize_size");
  SYM(serialize, "retro_serialize"); SYM(unserialize, "retro_unserialize");
  SYM(cheat_reset, "retro_cheat_reset"); SYM(cheat_set, "retro_cheat_set");
#undef SYM
  *(void **)&C.audio_flush = dlsym(h, "l2_audio_flush");
  *(void **)&C.write_save = dlsym(h, "l2_write_save");
  C.disc_id = (const char *)dlsym(h, "CdromId");
  *(void **)&C.apu_divider = dlsym(h, "l2_apu_divider");
  if (miss) { dlclose(h); memset(&C, 0, sizeof C); return -2; }
  C.lib = h;
  return 0;
}

/* ---------------------------------------------------------------- systems
 * What differs between systems. Offsets are the app's address space for that system, the same one RetroAchievements
 * uses, so an address found for a game pack is valid in an achievement and the other way round.
 * A region comes from a libretro memory id, or, when id is MAPPED, from the memory map the core reported at addr. */
#define MAPPED 0xFFFFu
struct region { uint32_t off, size; unsigned id; uint64_t addr; };
/* swap16: the core keeps RAM as 16-bit words in the host's byte order (the 68000 is big-endian), so l2_read and l2_write
 * swap each pair of bytes: offset a is the 68000's byte FF0000 + a. RetroAchievements reads the core's own order (ra.c). */
#define NREGION 10
struct sysdesc { const char *name; uint32_t space; struct region r[NREGION]; int swap16; };   /* swap16: the byte order mask (1, or 3 for N64) */
static const struct sysdesc SYSTEMS[] = {
  { "snes", 0x60000, { { 0x00000, 0x20000, RETRO_MEMORY_SYSTEM_RAM, 0 },             /* work RAM, 7E0000 - 7FFFFF */
                       { 0x20000, 0x40000, RETRO_MEMORY_SAVE_RAM, 0 } } },            /* cartridge RAM (an SA-1's BW-RAM), up to 256 KB */
  { "nes",  0x10000, { { 0x0000, 0x0800, RETRO_MEMORY_SYSTEM_RAM, 0 },                  /* the CPU's address space */
                       { 0x6000, 0x2000, RETRO_MEMORY_SAVE_RAM, 0 },                     /* cartridge RAM (battery carts) */
                       /* cartridge RAM without a battery (Metroid keeps Samus's items there): where the core's memory
                        * map puts it, in its 1 KB pieces; on a battery cart these are the same bytes as above */
                       { 0x6000, 0x400, MAPPED, 0x6000 }, { 0x6400, 0x400, MAPPED, 0x6400 },
                       { 0x6800, 0x400, MAPPED, 0x6800 }, { 0x6C00, 0x400, MAPPED, 0x6C00 },
                       { 0x7000, 0x400, MAPPED, 0x7000 }, { 0x7400, 0x400, MAPPED, 0x7400 },
                       { 0x7800, 0x400, MAPPED, 0x7800 }, { 0x7C00, 0x400, MAPPED, 0x7C00 } } },
  { "gba",  0x60800, { { 0x00000, 0x08000, MAPPED, 0x03000000 },                         /* IWRAM */
                       { 0x08000, 0x40000, MAPPED, 0x02000000 },                         /* EWRAM */
                       { 0x48000, 0x18000, MAPPED, 0x06000000 },                         /* video RAM (drawn maps) */
                       { 0x60000, 0x00400, MAPPED, 0x07000000 },                         /* sprite table (OAM) */
                       { 0x60400, 0x00400, MAPPED, 0x04000000 } } },                     /* I/O registers */
  { "nds",  0x400000, { { 0x000000, 0x400000, RETRO_MEMORY_SYSTEM_RAM, 0 } } },          /* main RAM, 02000000 - 023FFFFF */
  { "md",   0x10000, { { 0x0000, 0x10000, RETRO_MEMORY_SYSTEM_RAM, 0 } }, 1 },           /* 68000 work RAM, FF0000 - FFFFFF */
  { "psx",  0x200000, { { 0x000000, 0x200000, RETRO_MEMORY_SYSTEM_RAM, 0 } } },          /* main RAM, 80000000 - 801FFFFF */
  /* Game Boy and Game Boy Color (SameBoy): the CPU's address space, its RAM where the CPU sees it (cartridge RAM bank 0 at
   * A000, work RAM bank 0 at C000 and bank 1 at D000), and the Color's work RAM banks 2 - 7 at 10000 - 15FFF */
  { "gb",   0x16000, { { 0x8000, 0x2000, MAPPED, 0x8000 },                               /* video RAM */
                       { 0xA000, 0x2000, MAPPED, 0xA000 },                               /* cartridge RAM, bank 0 */
                       { 0xC000, 0x1000, MAPPED, 0xC000 },                               /* work RAM, bank 0 */
                       { 0xD000, 0x1000, MAPPED, 0xD000 },                               /* work RAM, bank 1 */
                       { 0xFE00, 0x00A0, MAPPED, 0xFE00 },                               /* sprite RAM */
                       { 0xFF00, 0x0080, MAPPED, 0xFF00 },                               /* I/O ports */
                       { 0xFF80, 0x007F, MAPPED, 0xFF80 },                               /* high RAM */
                       { 0xFFFF, 0x0001, MAPPED, 0xFFFF },                               /* interrupt enable */
                       { 0x10000, 0x6000, MAPPED, 0x10000 } } },                         /* Color: work RAM banks 2 - 7 */
  /* Nintendo 64 (Mupen64Plus-Next): RDRAM, 8 MB with the Expansion Pak (the core always has it), 80000000 - 807FFFFF.
   * The core keeps it as 32-bit words in the host's byte order, so the N64's byte a is at a ^ 3. */
  { "n64",  0x800000, { { 0x000000, 0x800000, RETRO_MEMORY_SYSTEM_RAM, 0 } }, 3 },
  /* PSP (PPSSPP): 32 MB from 08000000, the kernel's 8 MB then the games' RAM from 08800000, as RetroAchievements lays it
   * out; the core's SYSTEM_RAM pointer is that base, and exists only once the game has booted (its first retro_run) */
  { "psp",  0x2000000, { { 0x0000000, 0x2000000, RETRO_MEMORY_SYSTEM_RAM, 0 } } },
  /* GameCube (Dolphin): the 24 MB of main RAM (MEM1), 80000000 - 817FFFFF, in the GameCube's own byte order (big-endian).
   * The core reports it in its memory map once the game has started (its first retro_run) */
  { "gc",   0x1800000, { { 0x0000000, 0x1800000, MAPPED, 0x80000000 } } },
  /* Wii (the same Dolphin core, libcore_gc.so): MEM1's 24 MB (80000000 - 817FFFFF) at 0, then MEM2's 64 MB (90000000 -
   * 93FFFFFF) straight after it, at 1800000, so 90001234 is offset 0x1801234; big-endian, from the core's memory map */
  { "wii",  0x5800000, { { 0x0000000, 0x1800000, MAPPED, 0x80000000 }, { 0x1800000, 0x4000000, MAPPED, 0x90000000 } } },
};
static const struct sysdesc *sys = &SYSTEMS[0];
static int is_snes(void) { return sys == &SYSTEMS[0]; }

/* The memory map a core reports (RETRO_ENVIRONMENT_SET_MEMORY_MAPS), copied, for MAPPED regions. */
#define NMAP 64
static struct retro_memory_descriptor maps[NMAP]; static unsigned nmaps;
static uint8_t *region_ptr(const struct region *r, uint32_t *len) {
  *len = 0;
  if (r->id == MAPPED) {
    for (unsigned i = 0; i < nmaps; i++) {
      const struct retro_memory_descriptor *m = &maps[i];
      if (m->ptr && r->addr >= m->start && r->addr < m->start + m->len) {
        uint64_t in = r->addr - m->start;
        *len = (uint32_t)(m->len - in < r->size ? m->len - in : r->size);
        return (uint8_t *)m->ptr + m->offset + in;
      }
    }
    return NULL;
  }
  uint8_t *p = retro_get_memory_data(r->id);
  size_t n = p ? retro_get_memory_size(r->id) : 0;
  *len = (uint32_t)(n < r->size ? n : r->size);
  return p;
}

/* Picks the system (and so the core, libcore_<name>.so, unless l2_use_core names another file). 0, or -1 if unknown.
 * Switching to another system closes the open core first. */
static void close_core(void);
int l2_use_system(const char *name) {
  const struct sysdesc *s = NULL;
  for (unsigned i = 0; i < sizeof SYSTEMS / sizeof *SYSTEMS; i++) if (!strcmp(SYSTEMS[i].name, name)) s = &SYSTEMS[i];
  if (!s) return -1;
  if (s != sys) close_core();
  sys = s;
  if (!C.lib) snprintf(core_lib, sizeof core_lib, "libcore_%s.so", strcmp(s->name, "wii") ? s->name : "gc");   /* Dolphin plays both */
  return 0;
}
/* Another file for the core than libcore_<system>.so (the desktop tests give a full path). Call after l2_use_system. */
void l2_use_core(const char *lib) {
  if (C.lib && strcmp(core_lib, lib)) close_core();
  snprintf(core_lib, sizeof core_lib, "%s", lib);
}
const char *l2_system(void) { return sys->name; }
uint32_t l2_mem_space(void) { return sys->space; }
int l2_regions(uint32_t *out, int max) {
  int n = 0;
  for (unsigned i = 0; i < NREGION && sys->r[i].size && n < max; i++, n++) { out[2 * n] = sys->r[i].off; out[2 * n + 1] = sys->r[i].size; }
  return n;
}

/* ---------------------------------------------------------------- the frontend */
static char fe_sysdir[512] = ".", fe_savedir[512] = ".", fe_rom[1024], fe_srm[1200];
static uint16_t fb[L2_MAX_W * L2_MAX_H], swfb[L2_MAX_W * L2_MAX_H];
static int fb_w = 256, fb_h = 224, fb_new, fmt = RETRO_PIXEL_FORMAT_0RGB1555;
static int16_t abuf[32768];
static int alen;
static unsigned pad, wiimote = 3 << 8 | RETRO_DEVICE_JOYPAD;
static int ptr_x, ptr_y, ptr_down;                           /* the touch screen, libretro's -0x7FFF .. 0x7FFF */
static int stick[2][2];                                      /* left and right stick, x and y, the same range */
static int loaded, inited;
static uint8_t *rom_data;                                    /* the ROM, for cores that take it from memory; kept while loaded */
static uint8_t last_save[0x20000]; static size_t last_save_n;
#define NPOKE 192
static struct { uint32_t off; uint8_t v; } poke[NPOKE]; static int npoke;
static void run_ds_cheats(void);
/* Disc control (PS1): the core's disc list. The EXT struct starts with the same seven calls; its labels are kept apart. */
static struct retro_disk_control_callback dk; static int dk_on;
static retro_get_image_label_t dk_label; static retro_get_image_path_t dk_path; static retro_set_initial_image_t dk_initial;
#define NDSCHEAT 32
static char ds_cheat[NDSCHEAT][1200]; static int nds_cheats;

static void fe_log(enum retro_log_level l, const char *f, ...) {
  char b[512]; va_list ap; va_start(ap, f); vsnprintf(b, sizeof b, f, ap); va_end(ap);
  if (l >= RETRO_LOG_WARN) l2_log(b);
}
/* Core options the app sets; everything else keeps the core's default. */
static const char *OPTIONS[][2] = {
  { "bsnes_ppu_fast", "ON" }, { "bsnes_dsp_fast", "ON" }, { "bsnes_run_ahead_frames", "OFF" },
  { "bsnes_coprocessor_prefer_hle", "ON" },                  /* X2 / X3's Cx4 chip without a firmware file */
  /* FCEUmm: 256x224 at 4:3 (8 lines of overscan off the top and bottom, as a TV showed it), sound at 48 kHz */
  { "fceumm_aspect", "4:3" }, { "fceumm_overscan", "disabled" }, { "fceumm_overscan_v_top", "8" },
  { "fceumm_overscan_v_bottom", "8" }, { "fceumm_overscan_h_left", "0" }, { "fceumm_overscan_h_right", "0" },
  { "fceumm_sndrate_hint", "48KHz" },
  /* melonDS: both screens in one 256x384 picture, top above bottom (the app splits it), touch from the pointer, no BIOS
   * files (its built-in substitutes boot the game directly), the JIT without its fast-memory trick (mmap tricks Android
   * may refuse), and the 2D/3D renderer on its own thread */
  { "melonds_screen_layout", "Top/Bottom" }, { "melonds_screen_gap", "0" }, { "melonds_touch_mode", "Touch" },
  { "melonds_console_mode", "DS" }, { "melonds_boot_directly", "enabled" }, { "melonds_use_fw_settings", "disabled" },
  { "melonds_language", "English" }, { "melonds_jit_enable", "enabled" }, { "melonds_jit_fast_memory", "disabled" },
  { "melonds_threaded_renderer", "enabled" }, { "melonds_audio_interpolation", "None" }, { "melonds_mic_input", "Blow Noise" },
  /* SameBoy: a Game Boy game on a Game Boy, a Color game on a Color (no Super Game Boy border); the cartridge clock follows
   * the phone's */
  { "sameboy_model", "Auto" }, { "sameboy_rtc", "sync to system clock" },
  /* Mupen64Plus-Next: paraLLEl-RDP (Vulkan) with paraLLEl-RSP, the only renderer the app carries (GLideN64 is GPL-2.0
   * only); the N64's own resolution, the recompiler, a Controller Pak in port 1, and the core's own defaults for the
   * control stick (its sensitivity is 0, a dead stick, when the frontend gives none) */
  { "mupen64plus-rdp-plugin", "parallel" }, { "mupen64plus-rsp-plugin", "parallel" }, { "mupen64plus-cpucore", "dynamic_recompiler" },
  { "mupen64plus-parallel-rdp-upscaling", "1x" }, { "mupen64plus-parallel-rdp-synchronous", "True" },
  { "mupen64plus-pak1", "memory" }, { "mupen64plus-astick-deadzone", "15" }, { "mupen64plus-astick-sensitivity", "100" },
  /* PPSSPP: Vulkan (the frontend draws only that), the PSP's own resolution, English, no network; the stick as is */
  { "ppsspp_backend", "vulkan" }, { "ppsspp_internal_resolution", "480x272" }, { "ppsspp_language", "English" },
  { "ppsspp_enable_wlan", "disabled" }, { "ppsspp_enable_upnp", "disabled" }, { "ppsspp_analog_deadzone", "0.15" },
  { "ppsspp_analog_sensitivity", "1.00" }, { "ppsspp_button_preference", "Cross" },
  /* Dolphin: Vulkan (the frontend draws only that; native/dolphin_patch.py lets it draw with no window surface), English,
   * the DSP in high-level emulation (no DSP ROM files), the CPU and GPU on threads of their own, no on-screen messages */
  { "dolphin_renderer", "Hardware" }, { "dolphin_language", "1" }, { "dolphin_dsp_hle", "enabled" },
  { "dolphin_main_cpu_thread", "enabled" }, { "dolphin_osd_enabled", "disabled" }, { "dolphin_widescreen_hack", "disabled" },
  /* a Wii Remote: the right stick points it; held with L3, the stick swings it instead (up and down also push it forward
   * and pull it back, native/dolphin_patch.py), as Metroid Prime 3's handles and lasso ask */
  { "dolphin_swing_modifier", "L3" },
  /* clownmdemu: an American console (NTSC, overseas). Without the region option it runs as a Japanese one, and a
   * region-locked USA game (Castlevania: Bloodlines) waits on its logo forever */
  { "clownmdemu_overseas_region", "elsewhere" }, { "clownmdemu_tv_standard", "ntsc" },
  /* PCSX ReARMed: a memory card in slot 1, kept by the app as the game's save (RETRO_MEMORY_SAVE_RAM), none in slot 2.
   * Without the option the core puts no card in at all ("There is no MEMORY CARD in slot 1") */
  { "pcsx_rearmed_memcard1", "libretro" }, { "pcsx_rearmed_memcard2", "none" },
};
static bool fe_env(unsigned cmd, void *d) {
  switch (cmd) {
  case RETRO_ENVIRONMENT_GET_LOG_INTERFACE: ((struct retro_log_callback *)d)->log = fe_log; return true;
  case RETRO_ENVIRONMENT_GET_SYSTEM_DIRECTORY: *(const char **)d = fe_sysdir; return true;
  case RETRO_ENVIRONMENT_GET_SAVE_DIRECTORY: *(const char **)d = fe_savedir; return true;
  case RETRO_ENVIRONMENT_SET_PIXEL_FORMAT: {
    enum retro_pixel_format f = *(enum retro_pixel_format *)d;
    if (f != RETRO_PIXEL_FORMAT_0RGB1555 && f != RETRO_PIXEL_FORMAT_RGB565 && f != RETRO_PIXEL_FORMAT_XRGB8888) return false;
    fmt = f; return true;
  }
  case RETRO_ENVIRONMENT_GET_VARIABLE: {
    struct retro_variable *v = d; v->value = NULL;
    for (unsigned i = 0; i < sizeof OPTIONS / sizeof *OPTIONS; i++) if (!strcmp(v->key, OPTIONS[i][0])) v->value = OPTIONS[i][1];
#ifdef L2_TEST_OPTIONS                                         /* desktop tests: L2_OPT="key=value;key=value" overrides */
    { const char *e = getenv("L2_OPT"); static char buf[256]; size_t k = strlen(v->key);
      for (const char *p = e; p && *p; p = strchr(p, ';') ? strchr(p, ';') + 1 : NULL)
        if (!strncmp(p, v->key, k) && p[k] == '=') { snprintf(buf, sizeof buf, "%.*s", (int)strcspn(p + k + 1, ";"), p + k + 1); v->value = buf; } }
#endif
    return v->value != NULL;
  }
  case RETRO_ENVIRONMENT_GET_VARIABLE_UPDATE: *(bool *)d = false; return true;
  /* the sound rate the frontend plays at: SameBoy otherwise makes half its clock rate (about 1 MHz) */
  case 81 | RETRO_ENVIRONMENT_EXPERIMENTAL: *(unsigned *)d = 48000; return true;   /* GET_TARGET_SAMPLE_RATE */
  case RETRO_ENVIRONMENT_GET_CURRENT_SOFTWARE_FRAMEBUFFER: {
    /* Genesis only (clownmdemu): it draws straight into this 0RGB1555 buffer. Otherwise it would turn the colours it was
     * given before its first frame in one format and draw them in another (a wrong palette until the game changes it). */
    struct retro_framebuffer *f = d;
    if (sys->swap16 != 1 || f->width > L2_MAX_W || f->height > L2_MAX_H) return false;
    f->data = swfb; f->pitch = f->width * 2; f->format = RETRO_PIXEL_FORMAT_0RGB1555; f->memory_flags = 0;
    return true;
  }
  case RETRO_ENVIRONMENT_SET_MEMORY_MAPS: {
    const struct retro_memory_map *m = d;
    nmaps = m->num_descriptors < NMAP ? m->num_descriptors : NMAP;
    memcpy(maps, m->descriptors, nmaps * sizeof *maps);
    return true;
  }
  case RETRO_ENVIRONMENT_GET_DISK_CONTROL_INTERFACE_VERSION: *(unsigned *)d = 1; return true;
  case RETRO_ENVIRONMENT_SET_DISK_CONTROL_EXT_INTERFACE: {
    const struct retro_disk_control_ext_callback *x = d;
    memcpy(&dk, x, sizeof dk); dk_label = x->get_image_label; dk_path = x->get_image_path; dk_initial = x->set_initial_image; dk_on = 1;
    return true;
  }
  case RETRO_ENVIRONMENT_SET_DISK_CONTROL_INTERFACE: memcpy(&dk, d, sizeof dk); dk_label = NULL; dk_path = NULL; dk_initial = NULL; dk_on = 1; return true;
  default: return l2vk_env(cmd, d) != 0;               /* hardware rendering (Vulkan): l2vk.c */
  }
}
static void fe_video(const void *d, unsigned w, unsigned h, size_t pitch) {
  if (!d) return;
  if (w > L2_MAX_W) w = L2_MAX_W;
  if (h > L2_MAX_H) h = L2_MAX_H;
  if (d == RETRO_HW_FRAME_BUFFER_VALID) {                   /* drawn on the GPU: copied back into fb */
    if (!l2vk_read(w, h, fb, w)) { fb_w = w; fb_h = h; fb_new = 1; }
    return;
  }
  fb_w = w; fb_h = h;
  for (unsigned y = 0; y < h; y++) {
    const uint8_t *row = (const uint8_t *)d + y * pitch;
    uint16_t *o = fb + y * w;
    int f = d == (const void *)swfb ? RETRO_PIXEL_FORMAT_0RGB1555 : fmt;    /* a frame drawn in our own buffer */
    if (f == RETRO_PIXEL_FORMAT_RGB565) memcpy(o, row, w * 2);
    else if (f == RETRO_PIXEL_FORMAT_XRGB8888) {
      const uint32_t *s = (const uint32_t *)row;
      for (unsigned x = 0; x < w; x++) { uint32_t v = s[x]; o[x] = (uint16_t)(((v >> 8) & 0xF800) | ((v >> 5) & 0x07E0) | ((v >> 3) & 0x1F)); }
    } else {
      const uint16_t *s = (const uint16_t *)row;
      for (unsigned x = 0; x < w; x++) { uint16_t v = s[x]; o[x] = (uint16_t)(((v & 0x7FE0) << 1) | ((v >> 4) & 0x20) | (v & 0x1F)); }
    }
  }
  fb_new = 1;
}
static size_t fe_audio_batch(const int16_t *d, size_t frames) {
  int max = (int)(sizeof abuf / 2), n = (int)frames * 2;
  if (alen + n > max) n = max - alen;
  if (n > 0) { memcpy(abuf + alen, d, n * 2); alen += n; }
  return frames;
}
static void fe_audio(int16_t l, int16_t r) { int16_t s[2] = {l, r}; fe_audio_batch(s, 1); }
static void fe_poll(void) {}
static int16_t fe_input(unsigned port, unsigned dev, unsigned idx, unsigned id) {
  if (port) return 0;
  if (dev == RETRO_DEVICE_POINTER && !idx)
    return id == RETRO_DEVICE_ID_POINTER_X ? ptr_x : id == RETRO_DEVICE_ID_POINTER_Y ? ptr_y : id == RETRO_DEVICE_ID_POINTER_PRESSED ? ptr_down : 0;
  if (dev == RETRO_DEVICE_ANALOG) return idx <= 1 && id <= 1 ? (int16_t)stick[idx][id] : 0;
  if (dev != RETRO_DEVICE_JOYPAD || id > 15) return 0;
  return (pad >> id) & 1;
}

int l2_init(const char *sysd, const char *save) {
  snprintf(fe_sysdir, sizeof fe_sysdir, "%s", sysd); snprintf(fe_savedir, sizeof fe_savedir, "%s", save);
  if (inited) return 0;
  if (!C.lib && open_core()) return -1;
  fmt = RETRO_PIXEL_FORMAT_0RGB1555; nmaps = 0;
  retro_set_environment(fe_env);
  retro_set_video_refresh(fe_video);
  retro_set_audio_sample(fe_audio);
  retro_set_audio_sample_batch(fe_audio_batch);
  retro_set_input_poll(fe_poll);
  retro_set_input_state(fe_input);
  retro_init();
  inited = 1;
  return 0;
}
static void close_core(void) {
  l2_unload();
  if (inited) retro_deinit();
  if (C.lib) dlclose(C.lib);
  memset(&C, 0, sizeof C);
  inited = 0; nmaps = 0; dk_on = 0; dk_label = NULL; dk_path = NULL; dk_initial = NULL;
}
/* Closes the core, so the next l2_init starts it afresh (the PS1 core looks for BIOS files only when it starts). */
void l2_close_core(void) { close_core(); }
void *l2_core_sym(const char *name) { return C.lib ? dlsym(C.lib, name) : NULL; }
static uint8_t *sram(size_t *n) { *n = retro_get_memory_size(RETRO_MEMORY_SAVE_RAM); return retro_get_memory_data(RETRO_MEMORY_SAVE_RAM); }
static void remember_save(void) {
  size_t n; uint8_t *s = sram(&n);
  last_save_n = s && n <= sizeof last_save ? n : 0;
  if (last_save_n) memcpy(last_save, s, n);
}
/* Cores other than bsnes leave the battery save to the frontend: <savedir>/<rom name without extension>.srm, as bsnes names it. */
static void srm_path(const char *rom) {
  const char *b = strrchr(rom, '/'); b = b ? b + 1 : rom;
  const char *dot = strrchr(b, '.'); int n = dot ? (int)(dot - b) : (int)strlen(b);
  snprintf(fe_srm, sizeof fe_srm, "%s/%.*s.srm", fe_savedir, n, b);
}
/* A cartridge clock (Game Boy MBC3 and others; RETRO_MEMORY_RTC) goes beside it in <rom name>.rtc, written with the save.
 * SameBoy keeps the clock's last real time in it, so a clock read back from an older file still catches up to now. */
static void rtc_path(char *out, size_t n) {
  int k = (int)strlen(fe_srm); if (k > 4) k -= 4;
  snprintf(out, n, "%.*s.rtc", k, fe_srm);
}
static void read_file_into(const char *path, uint8_t *s, size_t n) {
  FILE *f = s && n ? fopen(path, "rb") : NULL;
  if (!f) return;
  size_t got = fread(s, 1, n, f); (void)got;
  fclose(f);
}
static int write_file_from(const char *path, const uint8_t *s, size_t n) {
  if (!s || !n) return 0;
  char tmp[1300]; snprintf(tmp, sizeof tmp, "%s.tmp", path);
  FILE *f = fopen(tmp, "wb"); if (!f) return 0;
  int ok = fwrite(s, 1, n, f) == n; ok = !fclose(f) && ok;
  return ok && !rename(tmp, path);
}
static void read_srm(void) {
  size_t n; uint8_t *s = sram(&n);
  read_file_into(fe_srm, s, n);
  char rtc[1210]; rtc_path(rtc, sizeof rtc);
  read_file_into(rtc, retro_get_memory_data(RETRO_MEMORY_RTC), retro_get_memory_size(RETRO_MEMORY_RTC));
}
static int write_srm(void) {
  size_t n; uint8_t *s = sram(&n);
  if (!write_file_from(fe_srm, s, n)) return 0;
  char rtc[1210]; rtc_path(rtc, sizeof rtc);
  write_file_from(rtc, retro_get_memory_data(RETRO_MEMORY_RTC), retro_get_memory_size(RETRO_MEMORY_RTC));
  return 1;
}
static uint8_t *read_file(const char *path, size_t *n) {
  FILE *f = fopen(path, "rb"); if (!f) return NULL;
  fseek(f, 0, SEEK_END); long len = ftell(f); fseek(f, 0, SEEK_SET);
  uint8_t *d = len > 0 && len <= (512 << 20) ? malloc((size_t)len) : NULL;
  if (d && fread(d, 1, (size_t)len, f) != (size_t)len) { free(d); d = NULL; }
  fclose(f); *n = d ? (size_t)len : 0;
  return d;
}
int l2_load(const char *path) {
  l2_unload();
  if (!inited) return -2;
  snprintf(fe_rom, sizeof fe_rom, "%s", path);
  struct retro_game_info gi = { fe_rom, NULL, 0, NULL };
  struct retro_system_info si; memset(&si, 0, sizeof si); retro_get_system_info(&si);
  if (si.need_fullpath) { FILE *f = fopen(path, "rb"); if (!f) return -1; fclose(f); }   /* bsnes reads the file itself */
  else { size_t n; if (!(rom_data = read_file(path, &n))) return -1; gi.data = rom_data; gi.size = n; }
  loaded = retro_load_game(&gi);
  if (!loaded) { l2vk_stop(); free(rom_data); rom_data = NULL; return -3; }
  if (l2vk_asked() && l2vk_start()) {                        /* the core draws with Vulkan and this device has none */
    retro_unload_game(); loaded = 0; l2vk_stop(); free(rom_data); rom_data = NULL; return -4;
  }
  { struct retro_system_av_info av; retro_get_system_av_info(&av); }   /* as RetroArch does: some cores pick their pixel format here */
  if (!strcmp(sys->name, "gc") || !strcmp(sys->name, "wii")) {   /* as RetroArch does after loading: Dolphin binds its pad
                                                                  * (a Wii game: its Wii Remote, l2_set_wiimote) only when told */
    void (*port_device)(unsigned, unsigned) = (void (*)(unsigned, unsigned))dlsym(C.lib, "retro_set_controller_port_device");
    if (port_device) port_device(0, strcmp(sys->name, "wii") ? RETRO_DEVICE_JOYPAD : wiimote);
  }
  srm_path(path);
  if (!C.write_save) read_srm();
  remember_save();
  alen = 0; fb_new = 0;
  return 0;
}
int l2_save_flush(void) {
  if (!loaded) return 0;
  size_t n; uint8_t *s = sram(&n);
  if (!s || !n || n > sizeof last_save) return 0;
  if (n == last_save_n && !memcmp(last_save, s, n)) return 0;
  if (C.write_save) l2_write_save(); else if (!write_srm()) return 0;
  remember_save();
  return 1;
}
void l2_unload(void) { if (loaded) { l2vk_destroy_context(); retro_unload_game(); l2vk_stop(); } loaded = 0; npoke = 0; nds_cheats = 0; free(rom_data); rom_data = NULL; }
void l2_set_pad(unsigned bits) { pad = bits; }
/* A Wii game's controller, before l2_load: 0 a Wii Remote held upright, 1 with a Nunchuk (the default), 2 held sideways
 * (Dolphin's libretro device ids: RETRO_DEVICE_JOYPAD with the subclass 0, 3 or 2) */
void l2_set_wiimote(int kind) { wiimote = kind == 0 ? RETRO_DEVICE_JOYPAD : kind == 2 ? (2 << 8 | RETRO_DEVICE_JOYPAD) : (3 << 8 | RETRO_DEVICE_JOYPAD); }
void l2_set_pointer(int x, int y, int down) { ptr_x = x; ptr_y = y; ptr_down = !!down; }
static int clamp7fff(int v) { return v < -0x7FFF ? -0x7FFF : v > 0x7FFF ? 0x7FFF : v; }
void l2_set_analog(int lx, int ly, int rx, int ry) { stick[0][0] = clamp7fff(lx); stick[0][1] = clamp7fff(ly); stick[1][0] = clamp7fff(rx); stick[1][1] = clamp7fff(ry); }
static void apply_pokes(void) {
  uint8_t *w = npoke ? retro_get_memory_data(RETRO_MEMORY_SYSTEM_RAM) : NULL;
  if (w) for (int i = 0; i < npoke; i++) w[poke[i].off] = poke[i].v;
}
static unsigned music_div = 1;
void l2_set_music_divider(unsigned n) { music_div = n >= 1 && n <= 8 ? n : 1; }
/* set before every frame: a loaded save state brings back whatever clock it was saved with */
void l2_run(void) { if (loaded) { l2_apu_divider(music_div); retro_run(); l2_audio_flush(); apply_pokes(); run_ds_cheats(); } }
/* Copies between buf and the system's address space [off, off + n): out-of-region bytes read as 0 and are not written. */
static void mem_io(uint32_t off, uint8_t *buf, size_t n, int write) {
  if (!write) memset(buf, 0, n);
  if (!loaded) return;
  for (unsigned i = 0; i < NREGION && sys->r[i].size; i++) {
    const struct region *r = &sys->r[i];
    uint32_t len; uint8_t *p = region_ptr(r, &len);
    if (!p) continue;
    uint64_t a = off > r->off ? off : r->off, b = (uint64_t)off + n < (uint64_t)r->off + len ? (uint64_t)off + n : (uint64_t)r->off + len;
    if (a >= b) continue;
    if (sys->swap16) {                                        /* the 68000's byte x is at x ^ 1 in a little-endian core (N64: x ^ 3) */
      if (sys->swap16 == 3 && !write && !((a - r->off) & 3) && !((b - r->off) & 3)) {   /* N64 reads: whole words, swapped */
        for (uint64_t x = a; x < b; x += 4) {
          uint32_t v; memcpy(&v, p + (x - r->off), 4); v = __builtin_bswap32(v); memcpy(buf + (x - off), &v, 4);
        }
        continue;
      }
      for (uint64_t x = a; x < b; x++) {
        uint32_t i = (uint32_t)((x - r->off) ^ (uint32_t)sys->swap16);
        if (i >= len) continue;
        if (write) p[i] = buf[x - off]; else buf[x - off] = p[i];
      }
      continue;
    }
    if (write) memcpy(p + (a - r->off), buf + (a - off), (size_t)(b - a));
    else memcpy(buf + (a - off), p + (a - r->off), (size_t)(b - a));
  }
}
void l2_read(uint32_t off, uint8_t *out, size_t n) { mem_io(off, out, n, 0); }
void l2_write(uint32_t off, const uint8_t *in, size_t n) { mem_io(off, (uint8_t *)in, n, 1); }
/* Cheats, space or newline separated; the parts of one cheat are joined with +. SNES, NES and Genesis cores take one part
 * at a time. mGBA, melonDS and PCSX ReARMed read a whole cheat (code lines of two words), so it goes to them in one piece; melonDS's
 * libretro port only runs a code when it is set, so the DS ones are set again after every frame (l2_run), as its own
 * frontend does. melonDS copies 128 bytes of the text and keeps at most 128 words: Cheats.java keeps codes inside that. */
static int whole_cheats(void) { return !strcmp(sys->name, "gba") || !strcmp(sys->name, "nds") || !strcmp(sys->name, "psx"); }
void l2_set_cheats(const char *codes) {
  npoke = 0; nds_cheats = 0;
  if (!loaded) return;
  retro_cheat_reset();
  unsigned rom = 0;
  int whole = whole_cheats(), ds = !strcmp(sys->name, "nds");
  const char *p = codes ? codes : "";
  while (*p) {
    char c[1200]; int n = 0, max = whole ? (int)sizeof c - 1 : 15;
    while (*p == ' ' || *p == '\n' || (!whole && *p == '+')) p++;
    while (*p && *p != ' ' && *p != '\n' && (whole || *p != '+')) {
      if (n < max) c[n++] = whole ? *p : (char)tolower((unsigned char)*p);
      p++;
    }
    memset(c + n, 0, sizeof c - n);
    if (!n) continue;
    if (is_snes() && n == 8 && strspn(c, "0123456789abcdef") == 8) {          /* SNES work-RAM codes become pokes */
      uint32_t v = (uint32_t)strtoul(c, NULL, 16), addr = v >> 8;
      if (addr >= 0x7E0000 && addr <= 0x7FFFFF) {
        if (npoke < NPOKE) { poke[npoke].off = addr - 0x7E0000; poke[npoke].v = v & 0xFF; npoke++; }
        continue;
      }
    }
    if (ds) { if (nds_cheats < NDSCHEAT) memcpy(ds_cheat[nds_cheats++], c, sizeof c); continue; }
    retro_cheat_set(rom++, true, c);
  }
}
static void run_ds_cheats(void) { for (int i = 0; i < nds_cheats; i++) retro_cheat_set((unsigned)i, true, ds_cheat[i]); }
uint32_t l2_read_sram(uint32_t off, uint8_t *out, uint32_t n) {
  if (!loaded) return 0;
  size_t size; uint8_t *s = sram(&size);
  if (!s || off >= size) return 0;
  if (n > size - off) n = (uint32_t)(size - off);
  memcpy(out, s + off, n);
  return n;
}
const uint16_t *l2_frame(int *w, int *h, int *fresh) { *w = fb_w; *h = fb_h; *fresh = fb_new; fb_new = 0; return fb; }
int l2_audio(int16_t *out, int max) {
  int n = alen < max ? alen : max; memcpy(out, abuf, n * 2); memmove(abuf, abuf + n, (alen - n) * 2); alen -= n; return n;
}
/* The loaded disc's serial as the PS1 core read it from SYSTEM.CNF ("SCUS94228"), or "" for any other system. */
const char *l2_disc_id(void) {
  static char id[16];
  id[0] = 0;
  if (loaded && C.disc_id) { memcpy(id, C.disc_id, 9); id[9] = 0; for (int i = 0; id[i]; i++) if (id[i] < 0x20 || id[i] > 0x7E) id[i] = 0; }
  return id;
}
/* Discs (PS1 .m3u lists and multi-disc .pbp files): how many, which is in, and a swap (open the lid, change, close). */
int l2_disc_count(void) { return loaded && dk_on && dk.get_num_images ? (int)dk.get_num_images() : 0; }
int l2_disc_index(void) { return loaded && dk_on && dk.get_image_index ? (int)dk.get_image_index() : -1; }
int l2_disc_set(int i) {
  if (i < 0 || i >= l2_disc_count() || !dk.set_eject_state || !dk.set_image_index) return -1;
  if (i == l2_disc_index()) return 0;
  if (!dk.set_eject_state(true)) return -2;
  int ok = dk.set_image_index((unsigned)i);
  dk.set_eject_state(false);
  return ok ? 0 : -3;
}
const char *l2_disc_label(int i) {
  static char b[128]; b[0] = 0;
  if (i >= 0 && i < l2_disc_count() && dk_label && dk_label((unsigned)i, b, sizeof b)) b[sizeof b - 1] = 0; else b[0] = 0;
  return b;
}
const char *l2_disc_path(int i) {
  static char b[1024]; b[0] = 0;
  if (!(i >= 0 && i < l2_disc_count() && dk_path && dk_path((unsigned)i, b, sizeof b))) b[0] = 0;
  b[sizeof b - 1] = 0; return b;
}
int l2_disc_start(int i, const char *path) { return dk_on && dk_initial && path && *path && dk_initial((unsigned)i, path) ? 0 : -1; }
double l2_fps(void) { struct retro_system_av_info av; if (!loaded) return 0; retro_get_system_av_info(&av); return av.timing.fps; }
double l2_rate(void) { struct retro_system_av_info av; if (!loaded) return 48000; retro_get_system_av_info(&av); return av.timing.sample_rate; }
double l2_aspect(void) {
  struct retro_system_av_info av; if (!loaded) return 4.0 / 3;
  retro_get_system_av_info(&av);
  return av.geometry.aspect_ratio > 0 ? av.geometry.aspect_ratio : (double)av.geometry.base_width / av.geometry.base_height;
}
void l2_read_video(uint8_t *out) {                           /* the SNES map's VRAM, palette and screen settings; zeros elsewhere */
  memset(out, 0, L2_VIDEO_SIZE);
  if (!loaded || !is_snes()) return;
  const void *v = retro_get_memory_data(RETRO_MEMORY_VIDEO_RAM), *p = retro_get_memory_data(100);
  if (v) memcpy(out, v, 0x10000);
  if (p) memcpy(out + 0x10000, p, 0x200);
  const void *s = retro_get_memory_data(101);
  if (s) memcpy(out + 0x10200, s, 16);
}
size_t l2_state_size(void) { return loaded ? retro_serialize_size() : 0; }
int l2_state_save(void *buf, size_t n) { return loaded && retro_serialize(buf, n); }
int l2_state_load(const void *buf, size_t n) { return loaded && retro_unserialize(buf, n); }
