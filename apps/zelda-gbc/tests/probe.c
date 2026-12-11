/* probe: plays a ROM on the desktop from a script of commands, for working out and checking memory addresses.
 * usage: probe <rom> <workdir> cmd...
 *   run:N               N frames, no buttons
 *   hold:KEYS:N         hold KEYS for N frames, then 2 frames released. KEYS from a b s(start) e(select) u d l r
 *   tap:KEYS[:N]        hold:KEYS:6, N times (default 1), 20 frames apart
 *   save:FILE load:FILE a save state
 *   shot:FILE           the screen as a binary PPM
 *   dump:OFF:LEN        hex of the companion's snapshot (see zcore.h for the layout)
 *   ram:FILE            the whole snapshot to a file
 *   poke:OFF:HEX        write bytes into the snapshot's work RAM
 *   sram:FILE           cartridge RAM to a file */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "zcore.h"
void zc_log(const char *m) { fputs(m, stderr); }
static unsigned keys(const char *s) {
  unsigned b = 0;
  for (; *s && *s != ':'; s++) switch (*s) {
    case 'a': b |= 1u << 8; break; case 'b': b |= 1u; break; case 's': b |= 1u << 3; break; case 'e': b |= 1u << 2; break;
    case 'u': b |= 1u << 4; break; case 'd': b |= 1u << 5; break; case 'l': b |= 1u << 6; break; case 'r': b |= 1u << 7; break;
  }
  return b;
}
static void frames(unsigned pad, int n) { zc_set_pad(pad); for (int i = 0; i < n; i++) { zc_run(); static int16_t a[32768]; zc_audio(a, 32768); } }
int main(int argc, char **argv) {
  if (argc < 3) return 2;
  zc_init(argv[2], argv[2]);
  if (zc_load(argv[1])) { fprintf(stderr, "load failed\n"); return 1; }
  for (int i = 3; i < argc; i++) {
    char *c = argv[i], *arg = strchr(c, ':'); if (arg) arg++;
    if (!strncmp(c, "run:", 4)) frames(0, atoi(arg));
    else if (!strncmp(c, "hold:", 5)) { char *n = strchr(arg, ':'); frames(keys(arg), n ? atoi(n + 1) : 1); frames(0, 2); }
    else if (!strncmp(c, "tap:", 4)) { char *n = strchr(arg, ':'); int k = n ? atoi(n + 1) : 1; while (k--) { frames(keys(arg), 6); frames(0, 20); } }
    else if (!strncmp(c, "save:", 5)) { size_t n = zc_state_size(); void *b = malloc(n); zc_state_save(b, n); FILE *f = fopen(arg, "wb"); fwrite(b, 1, n, f); fclose(f); free(b); }
    else if (!strncmp(c, "load:", 5)) {
      FILE *f = fopen(arg, "rb"); if (!f) { fprintf(stderr, "no %s\n", arg); return 1; }
      fseek(f, 0, SEEK_END); long n = ftell(f); fseek(f, 0, SEEK_SET); void *b = malloc(n);
      if (fread(b, 1, n, f) != (size_t)n || !zc_state_load(b, n)) { fprintf(stderr, "bad state\n"); return 1; }
      fclose(f); free(b);
    }
    else if (!strncmp(c, "shot:", 5)) {
      int w, h, fr; const uint16_t *p = zc_frame(&w, &h, &fr);
      FILE *f = fopen(arg, "wb"); fprintf(f, "P6\n%d %d\n255\n", w, h);
      for (int k = 0; k < w * h; k++) { uint16_t v = p[k]; unsigned char rgb[3] = { (v >> 11) << 3, ((v >> 5) & 63) << 2, (v & 31) << 3 }; fwrite(rgb, 1, 3, f); }
      fclose(f);
    }
    else if (!strncmp(c, "dump:", 5)) {
      unsigned off = (unsigned)strtoul(arg, NULL, 16); char *n = strchr(arg, ':'); int len = n ? (int)strtol(n + 1, NULL, 16) : 16;
      uint8_t b[4096]; if (len > 4096) len = 4096; zc_read(off, b, len);
      for (int k = 0; k < len; k++) printf("%s%02x", k % 16 ? " " : k ? "\n" : "", b[k]);
      printf("\n");
    }
    else if (!strncmp(c, "ram:", 4)) { static uint8_t b[ZC_RAM_SIZE]; zc_read(0, b, sizeof b); FILE *f = fopen(arg, "wb"); fwrite(b, 1, sizeof b, f); fclose(f); }
    else if (!strncmp(c, "sram:", 5)) { static uint8_t b[0x10000]; uint32_t n = zc_read_sram(0, b, sizeof b); FILE *f = fopen(arg, "wb"); fwrite(b, 1, n, f); fclose(f); }
    else if (!strncmp(c, "poke:", 5)) {
      unsigned off = (unsigned)strtoul(arg, NULL, 16); char *h = strchr(arg, ':'); uint8_t b[256]; int n = 0;
      if (h) for (h++; h[0] && h[1] && n < 256; h += 2) { char t[3] = { h[0], h[1], 0 }; b[n++] = (uint8_t)strtoul(t, NULL, 16); }
      zc_write(off, b, n);
    }
    else { fprintf(stderr, "unknown command %s\n", c); return 1; }
  }
  zc_unload();
  return 0;
}
