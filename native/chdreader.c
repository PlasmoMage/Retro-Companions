/* chdreader.c - a CD reader for rcheevos (RetroAchievements' game hashing) that also reads .chd discs. A .chd is read
 * with libchdr, borrowed from the PS1 core (libcore_psx.so exports chd_open and friends, native/core.map); any other
 * file goes to rcheevos's own reader (.cue/.bin, .iso). Sectors come back as rcheevos's reader gives them: the 2048
 * data bytes of each sector (2352 for audio), numbered from the track's first sector. */
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>
#include "rc_hash.h"
#include "l2core.h"

/* libchdr's API, as in its chd.h (deps/libchdr in PCSX ReARMed); only the header fields used here are spelled out */
typedef struct chd_file chd_file;
typedef struct {
  uint32_t length, version, flags, compression[4], hunkbytes, totalhunks;
  uint64_t logicalbytes, metaoffset, mapoffset;
  /* ... more fields follow in libchdr's chd_header; only these are read */
} chd_header_start;
#define CHD_OPEN_READ 1
#define CHD_TAG(a, b, c, d) (((uint32_t)(a) << 24) | ((uint32_t)(b) << 16) | ((uint32_t)(c) << 8) | (uint32_t)(d))
#define TAG_CHT2 CHD_TAG('C', 'H', 'T', '2')
#define TAG_CHTR CHD_TAG('C', 'H', 'T', 'R')
#define FRAME 2448                                 /* a CD frame in a .chd: 2352 bytes of sector and 96 of subcode */
static int (*p_open)(const char *, int, chd_file *, chd_file **);
static void (*p_close)(chd_file *);
static const void *(*p_header)(chd_file *);
static int (*p_read)(chd_file *, uint32_t, void *);
static int (*p_meta)(chd_file *, uint32_t, uint32_t, void *, uint32_t, uint32_t *, uint32_t *, uint8_t *);
static int have_chdr(void) {
  p_open = l2_core_sym("chd_open"); p_close = l2_core_sym("chd_close"); p_header = l2_core_sym("chd_get_header");
  p_read = l2_core_sym("chd_read"); p_meta = l2_core_sym("chd_get_metadata");
  return p_open && p_close && p_header && p_read && p_meta;
}

static struct rc_hash_cdreader std_reader;          /* rcheevos's own, for every other file */
typedef struct {
  int is_chd;
  void *std;                                         /* rcheevos's handle */
  chd_file *chd;
  uint32_t first_frame, frames, frames_per_hunk, header, data, hunk_no;
  uint8_t *hunk;
} track_t;

/* The track's place in the .chd: tracks follow each other, each padded to a multiple of 4 frames */
static int find_track(track_t *t, uint32_t want) {
  uint32_t start = 0, best = 0; int found = 0;
  for (uint32_t i = 0; i < 99; i++) {
    char m[256] = "", type[32] = "", sub[32] = "", pgtype[32] = "", pgsub[32] = ""; uint32_t len = 0, tag = 0; uint8_t fl = 0;
    int n = 0, frames = 0, pregap = 0, postgap = 0;
    if (p_meta(t->chd, TAG_CHT2, i, m, sizeof m - 1, &len, &tag, &fl) == 0)
      sscanf(m, "TRACK:%d TYPE:%31s SUBTYPE:%31s FRAMES:%d PREGAP:%d PGTYPE:%31s PGSUB:%31s POSTGAP:%d", &n, type, sub, &frames, &pregap, pgtype, pgsub, &postgap);
    else if (p_meta(t->chd, TAG_CHTR, i, m, sizeof m - 1, &len, &tag, &fl) == 0)
      sscanf(m, "TRACK:%d TYPE:%31s SUBTYPE:%31s FRAMES:%d", &n, type, sub, &frames);
    else break;
    if (frames <= 0) break;
    int audio = !strcmp(type, "AUDIO");
    uint32_t hdr = 0, data = audio ? 2352 : 2048;
    if (!strcmp(type, "MODE1_RAW")) hdr = 16;
    else if (!strcmp(type, "MODE2_RAW")) hdr = 24;
    else if (!strcmp(type, "MODE2") || !strcmp(type, "MODE2_FORM_MIX")) hdr = 8;
    else if (!strcmp(type, "MODE2_FORM2")) data = 2324;
    uint32_t skip = pgtype[0] == 'V' ? (uint32_t)pregap : 0;   /* a pregap stored in the file comes before the track's data */
    int pick = want == RC_HASH_CDTRACK_FIRST_DATA ? !audio && !found
             : want == RC_HASH_CDTRACK_LAST ? 1
             : want == RC_HASH_CDTRACK_LARGEST ? (uint32_t)frames > best
             : (uint32_t)n == want;
    if (pick) {
      t->first_frame = start + skip; t->frames = (uint32_t)frames - skip; t->header = hdr; t->data = data;
      best = (uint32_t)frames; found = 1;
    }
    start += ((uint32_t)frames + 3) / 4 * 4;
  }
  return found;
}

static void *open_chd(const char *path, uint32_t track);
static void *open_track_it(const char *path, uint32_t track, const struct rc_hash_iterator *it) {
  size_t n = strlen(path);
  if (n < 4 || strcasecmp(path + n - 4, ".chd")) {
    void *h = std_reader.open_track_iterator ? std_reader.open_track_iterator(path, track, it) : NULL;
    if (!h) return NULL;
    track_t *t = calloc(1, sizeof *t); if (!t) { std_reader.close_track(h); return NULL; }
    t->std = h; return t;
  }
  return open_chd(path, track);
}
static void *open_track(const char *path, uint32_t track) { return open_track_it(path, track, NULL); }
static void *open_chd(const char *path, uint32_t track) {
  if (track == 0) track = RC_HASH_CDTRACK_LARGEST;   /* as rcheevos's reader: 0 used to mean the largest */
  if (!have_chdr()) return NULL;
  track_t *t = calloc(1, sizeof *t); if (!t) return NULL;
  t->is_chd = 1; t->hunk_no = UINT32_MAX;
  if (p_open(path, CHD_OPEN_READ, NULL, &t->chd) != 0 || !t->chd) { free(t); return NULL; }
  const chd_header_start *h = p_header(t->chd);
  if (!h || h->hunkbytes < FRAME || h->hunkbytes % FRAME || !find_track(t, track) || !(t->hunk = malloc(h->hunkbytes))) {
    p_close(t->chd); free(t->hunk); free(t); return NULL;
  }
  t->frames_per_hunk = h->hunkbytes / FRAME;
  return t;
}
static size_t read_sector(void *handle, uint32_t sector, void *buffer, size_t want) {
  track_t *t = handle; if (!t) return 0;
  if (!t->is_chd) return std_reader.read_sector(t->std, sector, buffer, want);
  uint8_t *out = buffer; size_t got = 0;
  while (want > 0 && sector < t->frames) {
    uint32_t f = t->first_frame + sector, hn = f / t->frames_per_hunk;
    if (hn != t->hunk_no) { if (p_read(t->chd, hn, t->hunk) != 0) break; t->hunk_no = hn; }
    size_t k = want < t->data ? want : t->data;
    memcpy(out, t->hunk + (size_t)(f % t->frames_per_hunk) * FRAME + t->header, k);
    out += k; got += k; want -= k; sector++;
  }
  return got;
}
static void close_track(void *handle) {
  track_t *t = handle; if (!t) return;
  if (t->is_chd) { p_close(t->chd); free(t->hunk); } else std_reader.close_track(t->std);
  free(t);
}
static uint32_t first_track_sector(void *handle) {
  track_t *t = handle; if (!t) return 0;
  return t->is_chd ? 0 : std_reader.first_track_sector(t->std);
}

void l2_install_cdreader(void) {
  rc_hash_get_default_cdreader(&std_reader);
  struct rc_hash_cdreader r; memset(&r, 0, sizeof r);
  r.open_track = open_track; r.open_track_iterator = open_track_it; r.read_sector = read_sector; r.close_track = close_track; r.first_track_sector = first_track_sector;
  rc_hash_init_custom_cdreader(&r);
}
