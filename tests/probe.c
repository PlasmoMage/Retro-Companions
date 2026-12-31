/* probe.c - drive a game from a script on the desktop, for mapping work RAM. Reads commands from stdin, one per line:
 *   run N [BUTTONS]    run N frames holding buttons, e.g. "run 30 RIGHT+B" (B Y SELECT START UP DOWN LEFT RIGHT A X L R)
 *   tap BUTTONS        hold for 4 frames, release for 12
 *   stick X Y          (N64, PSP) hold the left stick at X Y (-32767 to 32767) until changed; "stick 0 0" lets go
 *   rstick X Y         the same for the right stick (the GameCube's C stick; a Wii game's pointer)
 *   drag X1 Y1 X2 Y2   (NDS) draw on the lower screen from one point to the other over 20 frames
 *   touch X Y          (NDS) touch the lower screen at X Y (0-255, 0-191) for 6 frames, then release for 12
 *   hold X Y / lift    (NDS) put the stylus down at X Y and keep it there (moving it if already down); lift it
 *   shot FILE.ppm      screenshot
 *   ram FILE           dump the system's address space (l2_mem_space bytes: SNES work RAM, NES 64K, GBA IWRAM, EWRAM, VRAM, OAM, I/O)
 *   peek ADDR LEN      print bytes of the address space (hex; SNES 7E0000 = 0, see l2core.h)
 *   speek ADDR LEN     print bytes of the cartridge save RAM (hex)
 *   sram FILE          dump the cartridge save RAM (all of it; on the SNES's SA-1 that is its BW-RAM)
 *   poke ADDR VALUE    write one byte (hex)
 *   save FILE / load FILE    save state
 *   cheat CODES        switch on cheat codes as the app does (Native.setCheats; codes joined with +), "cheat -" for none
 *   disc [N]           (PS1) list the discs and which is in, or swap to disc N (from 0) first
 *   id                 (PS1) print the serial of the disc in
 *   # ...              comment
 * usage: probe <rom> <workdir> < script */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include "l2core.h"
#include "use_core.h"
void l2_log(const char *m) { fputs(m, stderr); }

static const char *NAMES[] = { "B", "Y", "SELECT", "START", "UP", "DOWN", "LEFT", "RIGHT", "A", "X", "L", "R", "L2", "R2", "L3", "R3" };
static unsigned buttons(const char *s) {
  unsigned bits = 0; char buf[128]; snprintf(buf, sizeof buf, "%s", s ? s : "");
  for (char *t = strtok(buf, "+"); t; t = strtok(NULL, "+"))
    for (unsigned i = 0; i < 16; i++) if (!strcmp(t, NAMES[i])) bits |= 1u << i;
  return bits;
}
static long frames;
static void run(int n, unsigned pad) { l2_set_pad(pad); for (int i = 0; i < n; i++) { l2_run(); frames++; } int16_t a[32768]; while (l2_audio(a, 32768) > 0) { } }
static void shot(const char *path) {
  int w, h, fresh; const uint16_t *fb = l2_frame(&w, &h, &fresh);
  FILE *f = fopen(path, "wb"); if (!f) return;
  fprintf(f, "P6\n%d %d\n255\n", w, h);
  for (int i = 0; i < w * h; i++) { uint16_t v = fb[i]; uint8_t p[3] = { (uint8_t)((v >> 11) << 3), (uint8_t)(((v >> 5) & 63) << 2), (uint8_t)((v & 31) << 3) }; fwrite(p, 1, 3, f); }
  fclose(f);
}
int main(int argc, char **argv) {
  if (argc < 3) { fputs("usage: probe <rom> <workdir> < script\n", stderr); return 2; }
  use_core(argv[1]);
  l2_init(argv[2], argv[2]);
  if (getenv("L2_DISC")) l2_disc_start(atoi(getenv("L2_DISC")), getenv("L2_DISC_PATH"));   /* start on another disc */
  if (getenv("L2_WIIMOTE")) l2_set_wiimote(atoi(getenv("L2_WIIMOTE")));   /* a Wii game's controller: 0 upright, 1 Nunchuk, 2 sideways */
  if (l2_load(argv[1])) { fputs("load failed\n", stderr); return 1; }
  char line[512]; int lx = 0, ly = 0, rx = 0, ry = 0;
  while (fgets(line, sizeof line, stdin)) {
    char cmd[32] = "", a[256] = "", b[256] = "";
    if (sscanf(line, "%31s %255s %255s", cmd, a, b) < 1 || cmd[0] == '#') continue;
    if (!strcmp(cmd, "run")) run(atoi(a), buttons(b));
    else if (!strcmp(cmd, "tap")) { run(4, buttons(a)); run(12, 0); }
    else if (!strcmp(cmd, "stick")) { lx = atoi(a); ly = atoi(b); l2_set_analog(lx, ly, rx, ry); }
    else if (!strcmp(cmd, "rstick")) { rx = atoi(a); ry = atoi(b); l2_set_analog(lx, ly, rx, ry); }   /* a Wii game's pointer */
    else if (!strcmp(cmd, "touch")) {         /* the picture is 256x384, top screen above the bottom one */
      int x = atoi(a), y = atoi(b) + 192;
      l2_set_pointer((x * 2 + 1) * 0x10000 / 512 - 0x8000, (y * 2 + 1) * 0x10000 / 768 - 0x8000, 1);
      run(6, 0); l2_set_pointer(0, 0, 0); run(12, 0);
    }
    else if (!strcmp(cmd, "hold")) {
      int x = atoi(a), y = atoi(b) + 192;
      l2_set_pointer((x * 2 + 1) * 0x10000 / 512 - 0x8000, (y * 2 + 1) * 0x10000 / 768 - 0x8000, 1);
    }
    else if (!strcmp(cmd, "lift")) l2_set_pointer(0, 0, 0);
    else if (!strcmp(cmd, "drag")) {
      int x1, y1, x2, y2;
      if (sscanf(line, "%*s %d %d %d %d", &x1, &y1, &x2, &y2) == 4) {
        for (int i = 0; i <= 20; i++) {
          int x = x1 + (x2 - x1) * i / 20, y = y1 + (y2 - y1) * i / 20 + 192;
          l2_set_pointer((x * 2 + 1) * 0x10000 / 512 - 0x8000, (y * 2 + 1) * 0x10000 / 768 - 0x8000, 1); run(1, 0);
        }
        l2_set_pointer(0, 0, 0); run(12, 0);
      }
    }
    else if (!strcmp(cmd, "shot")) shot(a);
    else if (!strcmp(cmd, "ram")) { uint32_t n = l2_mem_space(); uint8_t *r = malloc(n); l2_read(0, r, n); FILE *f = fopen(a, "wb"); if (f) { fwrite(r, 1, n, f); fclose(f); } free(r); }
    else if (!strcmp(cmd, "sram")) {
      uint8_t *r = malloc(1 << 20); uint32_t got = l2_read_sram(0, r, 1 << 20); FILE *f = fopen(a, "wb");
      if (f) { fwrite(r, 1, got, f); fclose(f); } printf("sram: %u bytes\n", got); free(r);
    }
    else if (!strcmp(cmd, "speek")) {
      uint32_t at = (uint32_t)strtoul(a, NULL, 16); int n = atoi(b); if (n <= 0 || n > 4096) n = 16;
      uint8_t r[4096]; uint32_t got = l2_read_sram(at, r, (uint32_t)n);
      printf("S%05X:", at); for (uint32_t i = 0; i < got; i++) printf(" %02X", r[i]); printf("\n");
    }
    else if (!strcmp(cmd, "peek")) {
      uint32_t at = (uint32_t)strtoul(a, NULL, 16); int n = atoi(b); if (n <= 0 || n > 4096) n = 16;
      uint8_t r[4096]; l2_read(at, r, n);
      printf("%05X:", at); for (int i = 0; i < n; i++) printf(" %02X", r[i]); printf("\n");
    }
    else if (!strcmp(cmd, "disc")) {
      if (a[0]) printf("swap %d: %d\n", atoi(a), l2_disc_set(atoi(a)));
      int n = l2_disc_count(); printf("discs %d, in %d:", n, l2_disc_index());
      for (int i = 0; i < n; i++) printf(" [%s %s]", l2_disc_label(i), l2_disc_path(i)); printf("\n");
    }
    else if (!strcmp(cmd, "id")) printf("id %s\n", l2_disc_id());
    else if (!strcmp(cmd, "cheat")) l2_set_cheats(strcmp(a, "-") ? a : "");
    else if (!strcmp(cmd, "poke")) { uint8_t v = (uint8_t)strtoul(b, NULL, 16); l2_write((uint32_t)strtoul(a, NULL, 16), &v, 1); }
    else if (!strcmp(cmd, "save")) {
      size_t n = l2_state_size(); void *s = malloc(n);
      if (l2_state_save(s, n)) { FILE *f = fopen(a, "wb"); if (f) { fwrite(s, 1, n, f); fclose(f); } }
      free(s);
    }
    else if (!strcmp(cmd, "load")) {
      FILE *f = fopen(a, "rb"); if (!f) { fprintf(stderr, "no %s\n", a); continue; }
      fseek(f, 0, SEEK_END); size_t n = (size_t)ftell(f); fseek(f, 0, SEEK_SET);   /* the file's size, as the app does: */
      void *s = malloc(n); size_t got = fread(s, 1, n, f); fclose(f);                 /* Dolphin's state size varies */
      if (got != n || !l2_state_load(s, n)) fprintf(stderr, "load %s failed\n", a);
      free(s);
    }
    else fprintf(stderr, "unknown: %s", line);
    fflush(stdout);
  }
  printf("frames %ld\n", frames);
  l2_unload();
  return 0;
}
