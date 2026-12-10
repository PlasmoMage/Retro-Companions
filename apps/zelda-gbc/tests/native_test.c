/* Boots the user's ROM through zcore on the desktop: video, audio, work RAM, save state, battery save.
 * usage: native_test <rom> <workdir> */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <assert.h>
#include "zcore.h"
void zc_log(const char *m) { fputs(m, stderr); }
int main(int argc, char **argv) {
  if (argc < 3) return 2;
  zc_init(argv[2], argv[2]);
  assert(zc_load(argv[1]) == 0);
  static int16_t a[32768]; long samples = 0; int w = 0, h = 0, fresh, frames = 0;
  for (int i = 0; i < 900; i++) { zc_set_pad(i % 90 < 5 ? 1u << 3 : 0); zc_run(); samples += zc_audio(a, 32768) / 2; }
  const uint16_t *fb = zc_frame(&w, &h, &fresh);
  int lit = 0; for (int i = 0; i < w * h; i++) lit += fb[i] != 0 && fb[i] != 0xFFFF;
  (void)frames;
  printf("fps %.3f rate %.0f frame %dx%d lit %d audio/frame %.1f\n", zc_fps(), zc_rate(), w, h, lit, samples / 900.0);
  fflush(stdout);
  assert(w == 160 && h == 144 && lit > 1000 && samples > 900 * 700);
  size_t n = zc_state_size(); void *st = malloc(n); assert(zc_state_save(st, n));
  uint8_t before[0x8000], after[0x8000]; zc_read(0, before, sizeof before);
  for (int i = 0; i < 120; i++) zc_run();
  assert(zc_state_load(st, n)); zc_read(0, after, sizeof after); assert(!memcmp(before, after, sizeof before));
  int f1 = zc_save_flush(), f2 = zc_save_flush();
  printf("state %zu bytes, save flush %d then %d\n", n, f1, f2);
  zc_unload();
  puts("OK");
  return 0;
}
