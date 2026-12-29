/* For the desktop test programs: pick the system from the ROM's file extension and the core library from next to this
 * program (out/host/libcore_<system>.so). L2_CORE overrides the library. */
#include <string.h>
#include <strings.h>
#include <unistd.h>
static const char *use_core(const char *rom) {
  const char *x = strrchr(rom, '.'), *s = x && !strcasecmp(x, ".nes") ? "nes" : x && !strcasecmp(x, ".gba") ? "gba" : x && !strcasecmp(x, ".nds") ? "nds" :
                  x && (!strcasecmp(x, ".gb") || !strcasecmp(x, ".gbc")) ? "gb" :
                  x && (!strcasecmp(x, ".z64") || !strcasecmp(x, ".n64") || !strcasecmp(x, ".v64")) ? "n64" :
                  x && (!strcasecmp(x, ".exe") || !strcasecmp(x, ".cue") || !strcasecmp(x, ".chd") || !strcasecmp(x, ".pbp") || !strcasecmp(x, ".iso") || !strcasecmp(x, ".m3u")) ? "psx" :
                  x && (!strcasecmp(x, ".md") || !strcasecmp(x, ".gen") || !strcasecmp(x, ".bin")) ? "md" :
                  x && (!strcasecmp(x, ".rvz") || !strcasecmp(x, ".gcm") || !strcasecmp(x, ".gcz") || !strcasecmp(x, ".ciso") || !strcasecmp(x, ".wia")) ? "gc" :
                  x && !strcasecmp(x, ".wbfs") ? "wii" : "snes";
  if (getenv("L2_SYS")) s = getenv("L2_SYS");             /* another system than the extension says (a PSP or GameCube .iso) */
  l2_use_system(s);
  const char *e = getenv("L2_CORE"); char p[1024]; ssize_t n;
  if (e) { l2_use_core(e); return s; }
  if ((n = readlink("/proc/self/exe", p, sizeof p - 32)) <= 0) return s;
  p[n] = 0; char *d = strrchr(p, '/'); if (!d) return s;
  snprintf(d + 1, sizeof p - (size_t)(d + 1 - p), "libcore_%s.so", strcmp(s, "wii") ? s : "gc"); l2_use_core(p);   /* Dolphin plays Wii games too */
  return s;
}
