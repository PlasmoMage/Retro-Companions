/* zcore.c - Zelda GBC Companion's frontend for the SameBoy core (Game Boy Color). The shape (init, load, run a frame, read
 * memory, states, battery save, cheats) follows MMX Companion's l2core.c, which came from Super Mario Advance Dual by Jack
 * (github.com/Nihilspire/SMBA-Dual-Screen-Mods, GPL-2.0-or-later; credit: "playtester"). GPL-3.0-or-later. SameBoy is MIT. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdarg.h>
#include <stdbool.h>
#include <ctype.h>
#include "Core/gb.h"
#include "zcore.h"

/* SameBoy's own open-source boot ROM (built from BootROMs/cgb_boot.asm by tools/setup_toolchain.sh) */
extern const unsigned char cgb_boot[];
extern const unsigned cgb_boot_length;

static GB_gameboy_t *gb;
static char savedir[512] = ".", rom_path[1024], save_path[1100];
static uint32_t px[ZC_W * ZC_H];                  /* SameBoy writes 0x00RRGGBB here */
static uint16_t fb[ZC_W * ZC_H];
static int fb_new, loaded;
static int16_t abuf[32768];
static int alen;
static unsigned rate = 48000;
static int cc_mode = 1;
#define NPOKE 128
static struct { uint8_t bank; uint16_t addr; uint8_t v; } poke[NPOKE]; static int npoke;
#define NPATCH 64
static struct { uint32_t off; uint8_t old; } patch[NPATCH]; static int npatch;

static void on_log(GB_gameboy_t *g, const char *s, GB_log_attributes_t a) { (void)g; (void)a; (void)s; }
static uint32_t on_rgb(GB_gameboy_t *g, uint8_t r, uint8_t gr, uint8_t b) { (void)g; return (uint32_t)r << 16 | (uint32_t)gr << 8 | b; }
static void on_vblank(GB_gameboy_t *g, GB_vblank_type_t t) {
  (void)g;
  if (t == GB_VBLANK_TYPE_REPEAT || t == GB_VBLANK_TYPE_SKIPPED_FRAME) return;   /* keep the last picture */
  for (int i = 0; i < ZC_W * ZC_H; i++) {
    uint32_t c = px[i];
    fb[i] = (uint16_t)(((c >> 8) & 0xF800) | ((c >> 5) & 0x07E0) | ((c >> 3) & 0x001F));
  }
  fb_new = 1;
}
static void on_sample(GB_gameboy_t *g, GB_sample_t *s) {
  (void)g;
  if (alen + 2 <= (int)(sizeof abuf / 2)) { abuf[alen++] = s->left; abuf[alen++] = s->right; }
}
static void on_boot(GB_gameboy_t *g, GB_boot_rom_t type) { (void)type; GB_load_boot_rom_from_buffer(g, cgb_boot, cgb_boot_length); }

int zc_init(const char *sys, const char *save) {
  (void)sys;
  snprintf(savedir, sizeof savedir, "%s", save);
  return 0;
}
static void setup(void) {
  GB_set_log_callback(gb, on_log);
  GB_set_boot_rom_load_callback(gb, on_boot);
  GB_set_pixels_output(gb, px);
  GB_set_rgb_encode_callback(gb, on_rgb);
  GB_set_vblank_callback(gb, on_vblank);
  GB_set_sample_rate(gb, rate);
  GB_apu_set_sample_callback(gb, on_sample);
  GB_set_highpass_filter_mode(gb, GB_HIGHPASS_ACCURATE);
  GB_set_rtc_mode(gb, GB_RTC_MODE_SYNC_TO_HOST);
  zc_set_color_correction(cc_mode);
}
int zc_load(const char *path) {
  zc_unload();
  FILE *f = fopen(path, "rb"); if (!f) return -1;
  fclose(f);
  if (!gb) { gb = GB_alloc(); if (!gb) return -2; }
  GB_init(gb, GB_MODEL_CGB_E);
  setup();
  if (GB_load_rom(gb, path)) { GB_free(gb); return -3; }
  snprintf(rom_path, sizeof rom_path, "%s", path);
  const char *base = strrchr(path, '/'); base = base ? base + 1 : path;
  char name[512]; snprintf(name, sizeof name, "%s", base);
  char *dot = strrchr(name, '.'); if (dot) *dot = 0;
  snprintf(save_path, sizeof save_path, "%s/%s.sav", savedir, name);
  GB_load_battery(gb, save_path);                     /* no file yet is fine */
  GB_clear_battery_dirty(gb);
  GB_reset(gb);
  loaded = 1; alen = 0; fb_new = 0; npoke = 0; npatch = 0;
  return 0;
}
int zc_save_flush(void) {
  if (!loaded || !GB_get_battery_dirty(gb)) return 0;
  GB_clear_battery_dirty(gb);
  return GB_save_battery(gb, save_path) == 0;
}
void zc_unload(void) {
  if (!loaded) return;
  zc_save_flush();
  GB_free(gb);
  loaded = 0;
}
void zc_set_color_correction(int m) {
  static const GB_color_correction_mode_t modes[] = { GB_COLOR_CORRECTION_DISABLED, GB_COLOR_CORRECTION_MODERN_BALANCED,
    GB_COLOR_CORRECTION_MODERN_BOOST_CONTRAST, GB_COLOR_CORRECTION_REDUCE_CONTRAST };
  cc_mode = m >= 0 && m <= 3 ? m : 1;
  if (gb && GB_is_inited(gb)) GB_set_color_correction_mode(gb, modes[cc_mode]);
}
void zc_set_pad(unsigned b) {
  if (!loaded) return;
  /* libretro joypad bits -> SameBoy keys; the d-pad never presses two opposite ways at once */
  bool l = b >> 6 & 1, r = b >> 7 & 1, u = b >> 4 & 1, d = b >> 5 & 1;
  if (l && r) l = r = false;
  if (u && d) u = d = false;
  GB_set_key_state(gb, GB_KEY_RIGHT, r); GB_set_key_state(gb, GB_KEY_LEFT, l);
  GB_set_key_state(gb, GB_KEY_UP, u); GB_set_key_state(gb, GB_KEY_DOWN, d);
  GB_set_key_state(gb, GB_KEY_A, b >> 8 & 1); GB_set_key_state(gb, GB_KEY_B, b & 1);
  GB_set_key_state(gb, GB_KEY_SELECT, b >> 2 & 1); GB_set_key_state(gb, GB_KEY_START, b >> 3 & 1);
}
static uint8_t *wram(size_t *n) { uint16_t bank; return GB_get_direct_access(gb, GB_DIRECT_ACCESS_RAM, n, &bank); }
static void apply_pokes(void) {
  if (!npoke) return;
  size_t n; uint8_t *w = wram(&n);
  for (int i = 0; i < npoke; i++) {
    uint16_t a = poke[i].addr;
    if (a >= 0xC000 && a < 0xD000) w[a - 0xC000] = poke[i].v;
    else if (a >= 0xD000 && a < 0xE000) {
      unsigned bank = poke[i].bank & 7; if (!bank) bank = 1;
      if (bank * 0x1000u + 0x1000 <= n) w[bank * 0x1000 + (a - 0xD000)] = poke[i].v;
    } else if (a >= 0xFF80 && a < 0xFFFF) GB_write_memory(gb, a, poke[i].v);
  }
}
void zc_run(void) { if (loaded) { GB_run_frame(gb); apply_pokes(); } }
const uint16_t *zc_frame(int *w, int *h, int *fresh) { *w = ZC_W; *h = ZC_H; *fresh = fb_new; fb_new = 0; return fb; }
int zc_audio(int16_t *out, int max) {
  int n = alen < max ? alen : max; memcpy(out, abuf, n * 2); memmove(abuf, abuf + n, (alen - n) * 2); alen -= n; return n;
}
double zc_fps(void) { return loaded ? GB_get_usual_frame_rate(gb) : 59.7275; }
double zc_rate(void) { return rate; }

void zc_read(uint32_t off, uint8_t *out, size_t n) {
  memset(out, 0, n);
  if (!loaded) return;
  size_t wn, hn, in; uint16_t bank;
  uint8_t *w = wram(&wn), *h = GB_get_direct_access(gb, GB_DIRECT_ACCESS_HRAM, &hn, &bank),
          *io = GB_get_direct_access(gb, GB_DIRECT_ACCESS_IO, &in, &bank);
  for (size_t i = 0; i < n; i++) {
    uint32_t a = off + (uint32_t)i;
    if (a < 0x8000) out[i] = a < wn ? w[a] : 0;
    else if (a < 0x8080) out[i] = a - 0x8000 < hn ? h[a - 0x8000] : 0;
    else if (a < ZC_RAM_SIZE) out[i] = a - 0x8080 < in ? io[a - 0x8080] : 0;
  }
}
void zc_write(uint32_t off, const uint8_t *in, size_t n) {
  if (!loaded) return;
  size_t wn, hn; uint16_t bank;
  uint8_t *w = wram(&wn), *h = GB_get_direct_access(gb, GB_DIRECT_ACCESS_HRAM, &hn, &bank);
  for (size_t i = 0; i < n; i++) {
    uint32_t a = off + (uint32_t)i;
    if (a < 0x8000 && a < wn) w[a] = in[i];
    else if (a >= 0x8000 && a < 0x8080 && a - 0x8000 < hn) h[a - 0x8000] = in[i];
  }
}
void zc_read_video(uint8_t *out) {
  memset(out, 0, ZC_VIDEO_SIZE);
  if (!loaded) return;
  size_t n; uint16_t bank; const uint8_t *p;
  if ((p = GB_get_direct_access(gb, GB_DIRECT_ACCESS_VRAM, &n, &bank))) memcpy(out, p, n < 0x4000 ? n : 0x4000);
  if ((p = GB_get_direct_access(gb, GB_DIRECT_ACCESS_BGP, &n, &bank))) memcpy(out + 0x4000, p, n < 0x40 ? n : 0x40);
  if ((p = GB_get_direct_access(gb, GB_DIRECT_ACCESS_OBP, &n, &bank))) memcpy(out + 0x4040, p, n < 0x40 ? n : 0x40);
  if ((p = GB_get_direct_access(gb, GB_DIRECT_ACCESS_OAM, &n, &bank))) memcpy(out + 0x4080, p, n < 0xA0 ? n : 0xA0);
}
uint32_t zc_read_sram(uint32_t off, uint8_t *out, uint32_t n) {
  if (!loaded) return 0;
  size_t size; uint16_t bank; uint8_t *s = GB_get_direct_access(gb, GB_DIRECT_ACCESS_CART_RAM, &size, &bank);
  if (!s || off >= size) return 0;
  if (n > size - off) n = (uint32_t)(size - off);
  memcpy(out, s + off, n);
  return n;
}
uint32_t zc_read_ra(uint32_t a, uint8_t *out, uint32_t n) {
  if (!loaded) return 0;
  if (a < 0x10000) {
    if (n > 0x10000 - a) n = 0x10000 - a;
    for (uint32_t i = 0; i < n; i++) out[i] = GB_safe_read_memory(gb, (uint16_t)(a + i));
    return n;
  }
  if (a < 0x16000) {
    if (n > 0x16000 - a) n = 0x16000 - a;
    zc_read(a - 0x10000 + 0x2000, out, n);             /* banks 2 - 7 */
    return n;
  }
  return 0;
}

static int hexv(char c) { return c >= '0' && c <= '9' ? c - '0' : c >= 'a' && c <= 'f' ? c - 'a' + 10 : -1; }
static void unpatch(void) {
  size_t size; uint16_t bank; uint8_t *rom = loaded ? GB_get_direct_access(gb, GB_DIRECT_ACCESS_ROM, &size, &bank) : NULL;
  if (rom) for (int i = npatch - 1; i >= 0; i--) if (patch[i].off < size) rom[patch[i].off] = patch[i].old;
  npatch = 0;
}
void zc_set_cheats(const char *codes) {
  npoke = 0;
  unpatch();
  if (!loaded) return;
  size_t size; uint16_t bank; uint8_t *rom = GB_get_direct_access(gb, GB_DIRECT_ACCESS_ROM, &size, &bank);
  const char *p = codes ? codes : "";
  while (*p) {
    char c[16]; int n = 0;
    while (*p == ' ' || *p == '\n' || *p == '+') p++;
    while (*p && *p != ' ' && *p != '\n' && *p != '+') { if (*p != '-' && n < 15) c[n++] = (char)tolower((unsigned char)*p); p++; }
    c[n] = 0;
    if (!n || strspn(c, "0123456789abcdef") != (size_t)n) continue;
    if (n == 8) {                                        /* GameShark 01 VV LL HH */
      if (npoke < NPOKE) {
        poke[npoke].bank = (uint8_t)(hexv(c[0]) << 4 | hexv(c[1]));
        poke[npoke].v = (uint8_t)(hexv(c[2]) << 4 | hexv(c[3]));
        poke[npoke].addr = (uint16_t)((hexv(c[6]) << 12) | (hexv(c[7]) << 8) | (hexv(c[4]) << 4) | hexv(c[5]));
        npoke++;
      }
    } else if ((n == 6 || n == 9) && rom) {               /* Game Genie: VV, address (top digit xor F), optional compare */
      uint8_t v = (uint8_t)(hexv(c[0]) << 4 | hexv(c[1]));
      uint16_t addr = (uint16_t)(((hexv(c[5]) ^ 0xF) << 12) | (hexv(c[2]) << 8) | (hexv(c[3]) << 4) | hexv(c[4]));
      int cmp = -1;
      if (n == 9) { int x = hexv(c[6]) << 4 | hexv(c[8]); x = ((x >> 2) | (x << 6)) & 0xFF; cmp = x ^ 0xBA; }
      if (addr >= 0x8000) continue;
      if (addr < 0x4000) {
        if ((cmp < 0 || rom[addr] == cmp) && npatch < NPATCH) { patch[npatch].off = addr; patch[npatch].old = rom[addr]; npatch++; rom[addr] = v; }
        continue;
      }
      for (uint32_t base = 0x4000; base < size && npatch < NPATCH; base += 0x4000) {   /* every switchable bank */
        uint32_t o = base + (addr - 0x4000u);
        if (cmp >= 0 && rom[o] != cmp) continue;
        patch[npatch].off = o; patch[npatch].old = rom[o]; npatch++;
        rom[o] = v;
      }
    }
  }
}

size_t zc_state_size(void) { return loaded ? GB_get_save_state_size(gb) : 0; }
int zc_state_save(void *buf, size_t n) {
  if (!loaded || n < GB_get_save_state_size(gb)) return 0;
  GB_save_state_to_buffer(gb, buf);
  return 1;
}
int zc_state_load(const void *buf, size_t n) {
  if (!loaded) return 0;
  return GB_load_state_from_buffer(gb, buf, n) == 0;
}
