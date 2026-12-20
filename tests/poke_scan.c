/* poke_scan.c - find which bytes of the address space change what the game draws. For each address from FROM to TO:
 * load a save state, write one value there, run a short script, and compare the picture (or a box of it) with the same
 * script run without the write. Prints each address that changed something, with the number of pixels and their box.
 * Used to map the Game Boy Mega Man games (packs/mm/RAM.md): a save state in a stage, then "t:START r60" to open the pause
 * screen, where each weapon, tank and counter is drawn from memory.
 *   usage: poke_scan ROM STATE FROM TO VALUE "SCRIPT" [X0 Y0 X1 Y1]
 *   FROM, TO: hex, TO not included; or FROM "@FILE", a file of hex addresses one per line (TO is then ignored), to scan
 *   only some bytes, e.g. those that hold a value the screen shows. VALUE: a hex byte, or "x" (the byte xor FF), "inc" or "dec" (the byte +1 / -1).
 *   SCRIPT: space-separated steps: rN run N frames; hN:BUTTONS hold buttons N frames; t:BUTTONS tap (4 frames held, 12 not);
 *   buttons as in probe.c (B Y SELECT START UP DOWN LEFT RIGHT A X L R, joined with +).
 * A write can stop a game from drawing at all; give each run a time limit (timeout) and scan in pieces. A write into code can
 * also end the process (the PS1 core's recompiler gives up): with POKE_SCAN_TRACE=1 each address is printed to stderr
 * ("@ADDR") before it is written, so a wrapper can start again after the last one. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include "l2core.h"
#include "use_core.h"
void l2_log(const char *m) { (void)m; }

static const char *NAMES[] = { "B", "Y", "SELECT", "START", "UP", "DOWN", "LEFT", "RIGHT", "A", "X", "L", "R" };
static unsigned buttons(const char *s) {
  unsigned bits = 0; char buf[128]; snprintf(buf, sizeof buf, "%s", s);
  for (char *t = strtok(buf, "+"); t; t = strtok(NULL, "+"))
    for (unsigned i = 0; i < 12; i++) if (!strcmp(t, NAMES[i])) bits |= 1u << i;
  return bits;
}
static void run(int n, unsigned pad) { l2_set_pad(pad); for (int i = 0; i < n; i++) l2_run(); int16_t a[32768]; while (l2_audio(a, 32768) > 0) { } }
static void script(const char *s) {
  char buf[1024], *save; snprintf(buf, sizeof buf, "%s", s);
  for (char *t = strtok_r(buf, " ", &save); t; t = strtok_r(NULL, " ", &save)) {
    if (t[0] == 'r') run(atoi(t + 1), 0);
    else if (t[0] == 'h') { char *c = strchr(t, ':'); run(atoi(t + 1), buttons(c ? c + 1 : "")); }
    else if (t[0] == 't' && t[1] == ':') { run(4, buttons(t + 2)); run(12, 0); }
  }
}
static uint16_t base[1024 * 1024], cur[1024 * 1024];
static int W, H;
static void grab(uint16_t *o) { int f; const uint16_t *fb = l2_frame(&W, &H, &f); if ((size_t)W * H <= sizeof base / 2) memcpy(o, fb, (size_t)W * H * 2); }
int main(int argc, char **argv) {
  if (argc < 7) { fputs("usage: poke_scan ROM STATE FROM TO VALUE \"SCRIPT\" [X0 Y0 X1 Y1]\n", stderr); return 2; }
  use_core(argv[1]);
  if (l2_init("/tmp", "/tmp") || l2_load(argv[1])) { fputs("load failed\n", stderr); return 1; }
  run(60, 0);                  /* some cores (mGBA) report their memory map and state size only after their first frames (Mega Man Zero 2: 60) */
  FILE *f = fopen(argv[2], "rb"); size_t n = l2_state_size(); void *st = malloc(n);
  if (!f || fread(st, 1, n, f) != n) { fputs("bad state\n", stderr); return 1; }
  fclose(f);
  uint32_t from = strtoul(argv[3], 0, 16), to = strtoul(argv[4], 0, 16);
  static uint32_t list[1 << 21]; size_t nl = 0;
  if (argv[3][0] == '@') {
    FILE *lf = fopen(argv[3] + 1, "r"); char ln[64];
    if (!lf) { fputs("bad list\n", stderr); return 1; }
    while (nl < sizeof list / sizeof list[0] && fgets(ln, sizeof ln, lf)) if (ln[0] > ' ') list[nl++] = strtoul(ln, 0, 16);
    fclose(lf); from = 0; to = (uint32_t)nl;
  }
  const char *val = argv[5], *sc = argv[6];
  int x0 = 0, y0 = 0, x1 = 1 << 20, y1 = 1 << 20;
  if (argc >= 11) { x0 = atoi(argv[7]); y0 = atoi(argv[8]); x1 = atoi(argv[9]); y1 = atoi(argv[10]); }
  int trace = getenv("POKE_SCAN_TRACE") != NULL;
  l2_state_load(st, n); script(sc); grab(base);
  for (uint32_t i = from; i < to; i++) {
    uint32_t a = nl ? list[i] : i;
    l2_state_load(st, n);
    uint8_t v, w; l2_read(a, &v, 1);
    w = !strcmp(val, "inc") ? v + 1 : !strcmp(val, "dec") ? v - 1 : !strcmp(val, "x") ? v ^ 0xFF : (uint8_t)strtoul(val, 0, 16);
    if (w == v) continue;
    if (trace) { fprintf(stderr, "@%X\n", a); fflush(stderr); }
    l2_write(a, &w, 1); script(sc); grab(cur);
    int c = 0, bx0 = 1 << 20, by0 = 1 << 20, bx1 = -1, by1 = -1;
    for (int y = y0; y < H && y <= y1; y++)
      for (int x = x0; x < W && x <= x1; x++)
        if (base[y * W + x] != cur[y * W + x]) { c++; if (x < bx0) bx0 = x; if (y < by0) by0 = y; if (x > bx1) bx1 = x; if (y > by1) by1 = y; }
    if (c) printf("%04X %02X->%02X %6d px  [%d,%d]-[%d,%d]\n", a, v, w, c, bx0, by0, bx1, by1);
    fflush(stdout);
  }
  return 0;
}
