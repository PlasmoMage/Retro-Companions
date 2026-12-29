#pragma once
#include <stdint.h>
#include <stddef.h>
/* l2core.c - minimal libretro frontend. Each system's core is its own library (libcore_snes.so is bsnes, libcore_nes.so
 * FCEUmm), opened with dlopen. Shared by the Android JNI layer (l2jni.c) and the desktop tests (tests/). */
#define L2_MAX_W 640
#define L2_MAX_H 480
void l2_log(const char *msg);                     /* provided by the frontend */
int l2_use_system(const char *name);              /* "snes" (default), "nes", "gba", "nds"; before l2_init. Another system closes the open core */
void l2_use_core(const char *lib);               /* a core file other than libcore_<system>.so; after l2_use_system */
const char *l2_system(void);
uint32_t l2_mem_space(void);                      /* size of the system's address space for l2_read (0x60000 for SNES: work RAM, then cartridge RAM from 0x20000) */
int l2_regions(uint32_t *out, int max);           /* the RAM in that space: (offset, size) pairs into out; returns the count */
double l2_aspect(void);                           /* the picture's display aspect, from the core */
int l2_init(const char *sysdir, const char *savedir);   /* sysdir: the PS1 core looks there for BIOS files */
void l2_close_core(void);
void *l2_core_sym(const char *name);
void l2_install_cdreader(void);                     /* chdreader.c: rcheevos's CD reader, plus .chd */               /* a function the open core exports (native/core.map), or NULL */                          /* the next l2_init starts the core afresh (a BIOS file was added) */
int l2_load(const char *path);                    /* the battery save is <savedir>/<rom name>.srm */
void l2_unload(void);
void l2_set_pad(unsigned bits);                   /* RETRO_DEVICE_ID_JOYPAD_* bits */
void l2_set_wiimote(int kind);                     /* a Wii game's controller, before l2_load: 0 upright, 1 with a Nunchuk, 2 sideways */
void l2_set_pointer(int x, int y, int down);      /* touch, as RETRO_DEVICE_POINTER: x and y from -0x7FFF to 0x7FFF */
void l2_set_analog(int lx, int ly, int rx, int ry); /* the sticks, as RETRO_DEVICE_ANALOG: -0x7FFF to 0x7FFF (N64, PSP) */
void l2_run(void);
void l2_set_music_divider(unsigned n);            /* sound chips run n times slower (for music during n-times fast-forward) */
void l2_write(uint32_t off, const uint8_t *in, size_t n);   /* the system's address space (as l2_read), once (cheat actions) */
const uint16_t *l2_frame(int *w, int *h, int *fresh);   /* RGB565 */
int l2_audio(int16_t *out, int max);              /* interleaved stereo samples */
double l2_fps(void);
const char *l2_disc_id(void);           /* PS1: the disc's serial ("SCUS94228"); "" otherwise */
int l2_disc_count(void);                 /* discs in the loaded set (PS1 .m3u or multi-disc .pbp); 0 for none */
int l2_disc_index(void);                 /* the disc in now, from 0; -1 for none */
int l2_disc_set(int i);                  /* swap to disc i: 0 done, below 0 refused */
const char *l2_disc_label(int i);        /* the core's name for disc i, or "" */
const char *l2_disc_path(int i);         /* disc i's file, or "" */
int l2_disc_start(int i, const char *path);   /* before l2_load: start on disc i if the list's disc i is still path */
double l2_rate(void);
/* The system's address space, laid out as RetroAchievements does it; bytes outside its RAM read as 0.
 * SNES: work RAM 0 - 1FFFF (7E0000 - 7FFFFF). NES: the CPU's 0000 - 07FF RAM and 6000 - 7FFF cartridge RAM.
 * GBA: IWRAM 00000 - 07FFF, EWRAM 08000 - 47FFF. NDS: main RAM 000000 - 3FFFFF (02000000 - 023FFFFF).
 * GB/GBC: the CPU's 0000 - FFFF (video RAM, cartridge RAM bank 0, work RAM banks 0 and 1, sprite RAM, I/O, high RAM),
 * and the Color's work RAM banks 2 - 7 at 10000 - 15FFF. */
void l2_read(uint32_t off, uint8_t *out, size_t n);
/* video RAM (0 - FFFF) followed by the palette (10000 - 101FF) and 16 bytes of screen settings (10200), for the map */
#define L2_VIDEO_SIZE 0x10210
void l2_read_video(uint8_t *out);
/* cartridge save RAM from off; returns the bytes copied */
uint32_t l2_read_sram(uint32_t off, uint8_t *out, uint32_t n);
/* Cheat codes in use, replacing any before: Action Replay (8 hex digits) or Game Genie (XXXX-XXXX), separated by spaces.
 * Work-RAM codes (7E/7F) are written after every frame; the rest patch the ROM held in memory. "" turns everything off. */
void l2_set_cheats(const char *codes);
int l2_save_flush(void);                          /* 1 written, 0 unchanged */
size_t l2_state_size(void);
int l2_state_save(void *buf, size_t n);
int l2_state_load(const void *buf, size_t n);
