/* Boots the user's ROM through l2core on the desktop: video, audio, work RAM, save state, battery save.
 * usage: native_test <rom> <workdir>   (.sfc/.smc SNES, .nes NES, .gba GBA, .gb/.gbc Game Boy) */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <assert.h>
#include "l2core.h"
#include "use_core.h"
void l2_log(const char *m) { fputs(m, stderr); }
int main(int argc, char **argv) {
  if (argc < 3) return 2;
  const char *sys = use_core(argv[1]);
  assert(l2_init(argv[2], argv[2]) == 0);
  assert(l2_load(argv[1]) == 0);
  static int16_t a[32768]; long samples = 0; int w = 0, h = 0, fresh;
  for (int i = 0; i < 900; i++) { l2_set_pad(i % 90 < 5 ? 1u << 8 | 1u << 3 : 0); l2_run(); samples += l2_audio(a, 32768) / 2; }
  const uint16_t *fb = l2_frame(&w, &h, &fresh);
  int lit = 0; for (int i = 0; i < w * h; i++) lit += fb[i] != 0;
  uint8_t r[8]; l2_read(0x5a4, r, 8);
  printf("%s: fps %.3f rate %.0f aspect %.3f frame %dx%d lit %d audio/frame %.1f x-lo %d\n", sys, l2_fps(), l2_rate(), l2_aspect(), w, h, lit, samples / 900.0, r[0]);
  fflush(stdout);
  /* picture size per system, and at least 85% of the sound the core's rate promises */
  int gb = !strcmp(sys, "gb"), ew = !strcmp(sys, "gba") ? 240 : gb ? 160 : 256, eh = !strcmp(sys, "gba") ? 160 : gb ? 144 : 224;
  assert(w == ew && h == eh && (lit > 1000 || gb) && samples > 900 * (l2_rate() / l2_fps()) * 0.85);
  size_t n = l2_state_size(); void *st = malloc(n); assert(l2_state_save(st, n));
  uint8_t before[256], after[256]; l2_read(0, before, 256);
  for (int i = 0; i < 120; i++) l2_run();
  assert(l2_state_load(st, n)); l2_read(0, after, 256); assert(!memcmp(before, after, 256));
  int f1 = l2_save_flush(), f2 = l2_save_flush();
  printf("state %zu bytes, save flush %d then %d\n", n, f1, f2);
  l2_unload();
  puts("OK");
  return 0;
}
