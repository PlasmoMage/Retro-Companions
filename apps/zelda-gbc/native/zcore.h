#pragma once
#include <stdint.h>
#include <stddef.h>
/* zcore.c - a small frontend around the statically linked SameBoy core (Game Boy Color). Shared by the Android JNI layer
 * (zjni.c) and the desktop tools (tests/). */
#define ZC_W 160
#define ZC_H 144
void zc_log(const char *msg);                      /* provided by the frontend */
int zc_init(const char *sysdir, const char *savedir);
int zc_load(const char *path);                     /* the battery save is <savedir>/<rom name>.sav */
void zc_unload(void);
void zc_set_pad(unsigned bits);                    /* RETRO_DEVICE_ID_JOYPAD_* bits: B 0, SELECT 2, START 3, UP 4 .. RIGHT 7, A 8 */
void zc_run(void);
const uint16_t *zc_frame(int *w, int *h, int *fresh);   /* RGB565 */
int zc_audio(int16_t *out, int max);               /* interleaved stereo samples */
double zc_fps(void);
double zc_rate(void);
void zc_set_color_correction(int mode);            /* 0 off, 1 natural (modern balanced), 2 boosted, 3 like the real screen (reduce contrast) */
/* The snapshot the companion reads: work RAM, all eight banks (bank n at n * 0x1000, so C000-CFFF is 0 and D000-DFFF of
 * bank n is n * 0x1000), then high RAM (FF80-FFFE at 0x8000) and the I/O registers (FF00-FF7F at 0x8080). */
#define ZC_RAM_SIZE 0x8100
void zc_read(uint32_t off, uint8_t *out, size_t n);
void zc_write(uint32_t off, const uint8_t *in, size_t n);   /* same layout, once (cheat actions) */
/* Video RAM (both banks, 0 - 3FFF), background palettes (4000, 64 bytes), object palettes (4040), OAM (4080, 160 bytes). */
#define ZC_VIDEO_SIZE 0x4120
void zc_read_video(uint8_t *out);
uint32_t zc_read_sram(uint32_t off, uint8_t *out, uint32_t n);
/* RetroAchievements' Game Boy Color map: the CPU's address space (0000 - FFFF, D000 being the selected bank), then work RAM
 * banks 2 - 7 at 10000 - 15FFF. */
uint32_t zc_read_ra(uint32_t addr, uint8_t *out, uint32_t n);
/* Cheat codes in use, replacing any before, separated by spaces: GameShark (01VVLLHH: write VV to HHLL in RAM bank 01 after every
 * frame) or Game Genie (ABC-DEF or ABC-DEF-GHI: a ROM patch). "" turns everything off. */
void zc_set_cheats(const char *codes);
int zc_save_flush(void);                           /* 1 written, 0 unchanged */
size_t zc_state_size(void);
int zc_state_save(void *buf, size_t n);
int zc_state_load(const void *buf, size_t n);
