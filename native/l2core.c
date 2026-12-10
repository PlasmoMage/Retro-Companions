/* l2core.c - Lufia II Dual's libretro frontend. After Sacred Stones DS's gbacore.c, which is after Super Mario
 * Advance Dual's by Jack (github.com/Nihilspire/SMBA-Dual-Screen-Mods, GPL-2.0-or-later; credit: "playtester").
 * GPL-3.0-or-later (bsnes is GPL-3.0).
 * The core is a shared library of its own (libcore_snes.so is bsnes), opened with dlopen: each libretro core defines the
 * same retro_* names, so two can't be linked into one library. See docs/PLAN_NES_GBA.md. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdarg.h>
#include <stdbool.h>
#include <ctype.h>
#include <dlfcn.h>
#include "libretro.h"
#include "l2core.h"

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
} C;
#define retro_set_environment (*C.set_environment)
#define retro_set_video_refresh (*C.set_video_refresh)
#define retro_set_audio_sample (*C.set_audio_sample)
#define retro_set_audio_sample_batch (*C.set_audio_sample_batch)
#define retro_set_input_poll (*C.set_input_poll)
#define retro_set_input_state (*C.set_input_state)
#define retro_init (*C.init)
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
void l2_use_core(const char *lib) { snprintf(core_lib, sizeof core_lib, "%s", lib); }
/* Opens core_lib and looks up its entry points. 0 on success. */
static int open_core(void) {
  void *h = dlopen(core_lib, RTLD_NOW | RTLD_LOCAL);
  if (!h) { char b[600]; snprintf(b, sizeof b, "dlopen %s: %s\n", core_lib, dlerror()); l2_log(b); return -1; }
  int miss = 0;
#define SYM(f, name) do { *(void **)&C.f = dlsym(h, name); if (!C.f) { l2_log("core lacks " name "\n"); miss = 1; } } while (0)
  SYM(set_environment, "retro_set_environment"); SYM(set_video_refresh, "retro_set_video_refresh");
  SYM(set_audio_sample, "retro_set_audio_sample"); SYM(set_audio_sample_batch, "retro_set_audio_sample_batch");
  SYM(set_input_poll, "retro_set_input_poll"); SYM(set_input_state, "retro_set_input_state");
  SYM(init, "retro_init"); SYM(load_game, "retro_load_game"); SYM(unload_game, "retro_unload_game"); SYM(run, "retro_run");
  SYM(get_memory_data, "retro_get_memory_data"); SYM(get_memory_size, "retro_get_memory_size");
  SYM(get_system_av_info, "retro_get_system_av_info"); SYM(serialize_size, "retro_serialize_size");
  SYM(serialize, "retro_serialize"); SYM(unserialize, "retro_unserialize");
  SYM(cheat_reset, "retro_cheat_reset"); SYM(cheat_set, "retro_cheat_set");
#undef SYM
  *(void **)&C.audio_flush = dlsym(h, "l2_audio_flush");
  *(void **)&C.write_save = dlsym(h, "l2_write_save");
  *(void **)&C.apu_divider = dlsym(h, "l2_apu_divider");
  if (miss) { dlclose(h); memset(&C, 0, sizeof C); return -2; }
  C.lib = h;
  return 0;
}

static char fe_sysdir[512] = ".", fe_savedir[512] = ".", fe_rom[1024];
static uint16_t fb[L2_MAX_W * L2_MAX_H];
static int fb_w = 256, fb_h = 224, fb_new, fmt = RETRO_PIXEL_FORMAT_0RGB1555;
static int16_t abuf[32768];
static int alen;
static unsigned pad;
static int loaded, inited;
static uint8_t last_save[0x20000]; static size_t last_save_n;
#define NPOKE 192
static struct { uint32_t off; uint8_t v; } poke[NPOKE]; static int npoke;

static void fe_log(enum retro_log_level l, const char *f, ...) {
  char b[512]; va_list ap; va_start(ap, f); vsnprintf(b, sizeof b, f, ap); va_end(ap);
  if (l >= RETRO_LOG_WARN) l2_log(b);
}
static bool fe_env(unsigned cmd, void *d) {
  switch (cmd) {
  case RETRO_ENVIRONMENT_GET_LOG_INTERFACE: ((struct retro_log_callback *)d)->log = fe_log; return true;
  case RETRO_ENVIRONMENT_GET_SYSTEM_DIRECTORY: *(const char **)d = fe_sysdir; return true;
  case RETRO_ENVIRONMENT_GET_SAVE_DIRECTORY: *(const char **)d = fe_savedir; return true;
  case RETRO_ENVIRONMENT_SET_PIXEL_FORMAT: fmt = *(enum retro_pixel_format *)d; return true;
  case RETRO_ENVIRONMENT_GET_VARIABLE: {
    struct retro_variable *v = d; v->value = NULL;
    if (!strcmp(v->key, "bsnes_ppu_fast")) v->value = "ON";
    else if (!strcmp(v->key, "bsnes_dsp_fast")) v->value = "ON";
    else if (!strcmp(v->key, "bsnes_run_ahead_frames")) v->value = "OFF";
    else if (!strcmp(v->key, "bsnes_coprocessor_prefer_hle")) v->value = "ON";   /* X2 / X3's Cx4 chip without a firmware file */
    return v->value != NULL;
  }
  case RETRO_ENVIRONMENT_GET_VARIABLE_UPDATE: *(bool *)d = false; return true;
  default: return false;
  }
}
static void fe_video(const void *d, unsigned w, unsigned h, size_t pitch) {
  if (!d) return;
  if (w > L2_MAX_W) w = L2_MAX_W;
  if (h > L2_MAX_H) h = L2_MAX_H;
  fb_w = w; fb_h = h;
  for (unsigned y = 0; y < h; y++) {
    const uint16_t *s = (const uint16_t *)((const uint8_t *)d + y * pitch);
    uint16_t *o = fb + y * w;
    if (fmt == RETRO_PIXEL_FORMAT_RGB565) memcpy(o, s, w * 2);
    else for (unsigned x = 0; x < w; x++) { uint16_t v = s[x]; o[x] = (uint16_t)(((v & 0x7FE0) << 1) | ((v >> 4) & 0x20) | (v & 0x1F)); }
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
  if (port || dev != RETRO_DEVICE_JOYPAD || id > 15) return 0;
  return (pad >> id) & 1;
}

int l2_init(const char *sys, const char *save) {
  snprintf(fe_sysdir, sizeof fe_sysdir, "%s", sys); snprintf(fe_savedir, sizeof fe_savedir, "%s", save);
  if (inited) return 0;
  if (!C.lib && open_core()) return -1;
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
static uint8_t *sram(size_t *n) { *n = retro_get_memory_size(RETRO_MEMORY_SAVE_RAM); return retro_get_memory_data(RETRO_MEMORY_SAVE_RAM); }
static void remember_save(void) {
  size_t n; uint8_t *s = sram(&n);
  last_save_n = s && n <= sizeof last_save ? n : 0;
  if (last_save_n) memcpy(last_save, s, n);
}
int l2_load(const char *path) {
  l2_unload();
  snprintf(fe_rom, sizeof fe_rom, "%s", path);            /* need_fullpath: bsnes reads the file itself */
  struct retro_game_info gi = { fe_rom, NULL, 0, NULL };
  FILE *f = fopen(path, "rb"); if (!f) return -1;
  fclose(f);
  loaded = retro_load_game(&gi);
  if (loaded) remember_save();
  alen = 0; fb_new = 0;
  return loaded ? 0 : -3;
}
int l2_save_flush(void) {
  if (!loaded) return 0;
  size_t n; uint8_t *s = sram(&n);
  if (!s || !n || n > sizeof last_save) return 0;
  if (n == last_save_n && !memcmp(last_save, s, n)) return 0;
  l2_write_save();
  remember_save();
  return 1;
}
void l2_unload(void) { if (loaded) retro_unload_game(); loaded = 0; }
void l2_set_pad(unsigned bits) { pad = bits; }
static void apply_pokes(void) {
  uint8_t *w = npoke ? retro_get_memory_data(RETRO_MEMORY_SYSTEM_RAM) : NULL;
  if (w) for (int i = 0; i < npoke; i++) w[poke[i].off] = poke[i].v;
}
static unsigned music_div = 1;
void l2_set_music_divider(unsigned n) { music_div = n >= 1 && n <= 8 ? n : 1; }
/* set before every frame: a loaded save state brings back whatever clock it was saved with */
void l2_run(void) { if (loaded) { l2_apu_divider(music_div); retro_run(); l2_audio_flush(); apply_pokes(); } }
void l2_write(uint32_t off, const uint8_t *in, size_t n) {
  uint8_t *w = loaded ? retro_get_memory_data(RETRO_MEMORY_SYSTEM_RAM) : NULL;
  if (w && off < 0x20000 && n <= 0x20000 - off) memcpy(w + off, in, n);
}
void l2_set_cheats(const char *codes) {
  npoke = 0;
  if (!loaded) return;
  retro_cheat_reset();
  unsigned rom = 0;
  const char *p = codes ? codes : "";
  while (*p) {
    char c[16]; int n = 0;
    while (*p == ' ' || *p == '\n' || *p == '+') p++;
    while (*p && *p != ' ' && *p != '\n' && *p != '+') { if (n < 15) c[n++] = (char)tolower((unsigned char)*p); p++; }
    c[n] = 0;
    if (!n) continue;
    if (n == 8 && strspn(c, "0123456789abcdef") == 8) {
      uint32_t v = (uint32_t)strtoul(c, NULL, 16), addr = v >> 8;
      if (addr >= 0x7E0000 && addr <= 0x7FFFFF) {
        if (npoke < NPOKE) { poke[npoke].off = addr - 0x7E0000; poke[npoke].v = v & 0xFF; npoke++; }
        continue;
      }
    }
    retro_cheat_set(rom++, true, c);
  }
}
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
double l2_fps(void) { struct retro_system_av_info av; if (!loaded) return 0; retro_get_system_av_info(&av); return av.timing.fps; }
double l2_rate(void) { struct retro_system_av_info av; if (!loaded) return 48000; retro_get_system_av_info(&av); return av.timing.sample_rate; }
void l2_read(uint32_t off, uint8_t *out, size_t n) {
  uint8_t *w = loaded ? retro_get_memory_data(RETRO_MEMORY_SYSTEM_RAM) : NULL;
  size_t size = w ? retro_get_memory_size(RETRO_MEMORY_SYSTEM_RAM) : 0;
  memset(out, 0, n);
  if (off < size) memcpy(out, w + off, off + n <= size ? n : size - off);
}
void l2_read_video(uint8_t *out) {
  memset(out, 0, L2_VIDEO_SIZE);
  if (!loaded) return;
  const void *v = retro_get_memory_data(RETRO_MEMORY_VIDEO_RAM), *p = retro_get_memory_data(100);
  if (v) memcpy(out, v, 0x10000);
  if (p) memcpy(out + 0x10000, p, 0x200);
  const void *s = retro_get_memory_data(101);
  if (s) memcpy(out + 0x10200, s, 16);
}
size_t l2_state_size(void) { return loaded ? retro_serialize_size() : 0; }
int l2_state_save(void *buf, size_t n) { return loaded && retro_serialize(buf, n); }
int l2_state_load(const void *buf, size_t n) { return loaded && retro_unserialize(buf, n); }
