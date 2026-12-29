/* l2jni.c - JNI bridge for the companion apps (com.plasmomage.mmxcompanion.Native), from Lufia II Dual's. After Super Mario Advance Dual's gbajni.c by Jack
 * (GPL-2.0-or-later). */
#include <jni.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <android/log.h>
#include "l2core.h"

#define J(name) Java_com_plasmomage_mmxcompanion_Native_##name
#define EXPORT __attribute__((visibility("default")))

void l2_log(const char *m) { __android_log_write(ANDROID_LOG_INFO, "MMXCompanion", m); }
static int16_t abuf[16384];
void ra_frame(void);                       /* ra.c */

EXPORT jint J(init)(JNIEnv *e, jclass c, jstring sys, jstring save) {
  const char *a = (*e)->GetStringUTFChars(e, sys, 0), *b = (*e)->GetStringUTFChars(e, save, 0);
  int r = l2_init(a, b);
  (*e)->ReleaseStringUTFChars(e, sys, a); (*e)->ReleaseStringUTFChars(e, save, b);
  return r;
}
EXPORT jint J(load)(JNIEnv *e, jclass c, jstring path) {
  const char *p = (*e)->GetStringUTFChars(e, path, 0); int r = l2_load(p);
  (*e)->ReleaseStringUTFChars(e, path, p); return r;
}
EXPORT void J(unload)(JNIEnv *e, jclass c) { l2_unload(); }
EXPORT void J(closeCore)(JNIEnv *e, jclass c) { l2_close_core(); }
/* Picks the system (and so its core) before init. -1 if the system is unknown. */
EXPORT jint J(useSystemN)(JNIEnv *e, jclass c, jstring sys) {
  const char *p = (*e)->GetStringUTFChars(e, sys, 0); int r = l2_use_system(p);
  (*e)->ReleaseStringUTFChars(e, sys, p); return r;
}
EXPORT jstring J(system)(JNIEnv *e, jclass c) { return (*e)->NewStringUTF(e, l2_system()); }
EXPORT jint J(memSize)(JNIEnv *e, jclass c) { return (jint)l2_mem_space(); }
EXPORT jdouble J(aspect)(JNIEnv *e, jclass c) { return l2_aspect(); }
/* The RAM regions of the address space as (offset, size) pairs. */
EXPORT jintArray J(regions)(JNIEnv *e, jclass c) {
  uint32_t r[32]; int n = l2_regions(r, 16);
  jintArray a = (*e)->NewIntArray(e, 2 * n);
  if (a) (*e)->SetIntArrayRegion(e, a, 0, 2 * n, (const jint *)r);
  return a;
}
/* Copies every RAM region into out at its own offset (out holds the whole address space); the gaps are left alone. */
EXPORT void J(readRegions)(JNIEnv *e, jclass c, jbyteArray out) {
  uint32_t r[32]; int n = l2_regions(r, 16); jsize len = (*e)->GetArrayLength(e, out);
  jbyte *b = (*e)->GetByteArrayElements(e, out, 0); if (!b) return;
  for (int i = 0; i < n; i++) {
    uint32_t off = r[2 * i], sz = r[2 * i + 1];
    if (off >= (uint32_t)len) continue;
    if (sz > (uint32_t)len - off) sz = (uint32_t)len - off;
    l2_read(off, (uint8_t *)b + off, sz);
  }
  (*e)->ReleaseByteArrayElements(e, out, b, 0);
}
EXPORT void J(setPointer)(JNIEnv *e, jclass c, jint x, jint y, jboolean down) { l2_set_pointer(x, y, down); }
EXPORT void J(setAnalog)(JNIEnv *e, jclass c, jint lx, jint ly, jint rx, jint ry) { l2_set_analog(lx, ly, rx, ry); }
EXPORT jdouble J(fps)(JNIEnv *e, jclass c) { return l2_fps(); }
EXPORT jstring J(discId)(JNIEnv *e, jclass c) { return (*e)->NewStringUTF(e, l2_disc_id()); }
EXPORT jint J(discCount)(JNIEnv *e, jclass c) { return l2_disc_count(); }
EXPORT jint J(discIndex)(JNIEnv *e, jclass c) { return l2_disc_index(); }
EXPORT jint J(discSet)(JNIEnv *e, jclass c, jint i) { return l2_disc_set(i); }
EXPORT jstring J(discLabel)(JNIEnv *e, jclass c, jint i) { return (*e)->NewStringUTF(e, l2_disc_label(i)); }
EXPORT jstring J(discPath)(JNIEnv *e, jclass c, jint i) { return (*e)->NewStringUTF(e, l2_disc_path(i)); }
EXPORT jint J(discStart)(JNIEnv *e, jclass c, jint i, jstring path) {
  const char *p = (*e)->GetStringUTFChars(e, path, NULL); int r = l2_disc_start(i, p); (*e)->ReleaseStringUTFChars(e, path, p); return r;
}
EXPORT jdouble J(rate)(JNIEnv *e, jclass c) { return l2_rate(); }
EXPORT jint J(saveFlush)(JNIEnv *e, jclass c) { return l2_save_flush(); }
/* Runs one frame with the given pad bits. Returns (w << 16 | h) when a new RGB565 picture was copied into dst, else 0. */
EXPORT jint J(runFrame)(JNIEnv *e, jclass c, jint pad, jobject dst) {
  l2_set_pad((unsigned)pad);
  l2_run();
  ra_frame();
  int w, h, fresh; const uint16_t *fb = l2_frame(&w, &h, &fresh);
  if (!fresh || !dst) return 0;
  void *d = (*e)->GetDirectBufferAddress(e, dst); jlong cap = (*e)->GetDirectBufferCapacity(e, dst);
  if (!d || cap < (jlong)w * h * 2) return 0;
  memcpy(d, fb, (size_t)w * h * 2);
  return (w << 16) | h;
}
EXPORT jint J(audio)(JNIEnv *e, jclass c, jshortArray out) {
  int max = (*e)->GetArrayLength(e, out); if (max > 16384) max = 16384;
  int n = l2_audio(abuf, max);
  if (n > 0) (*e)->SetShortArrayRegion(e, out, 0, n, abuf);
  return n;
}
/* Copies n bytes of the address space from offset off into out. */
EXPORT void J(read)(JNIEnv *e, jclass c, jint off, jbyteArray out, jint n) {
  if (n > (*e)->GetArrayLength(e, out)) n = (*e)->GetArrayLength(e, out);
  if (n <= 0 || off < 0) return;
  jbyte *b = (*e)->GetByteArrayElements(e, out, 0);
  l2_read((uint32_t)off, (uint8_t *)b, (size_t)n);
  (*e)->ReleaseByteArrayElements(e, out, b, 0);
}
EXPORT void J(readVideo)(JNIEnv *e, jclass c, jbyteArray out) {
  if ((*e)->GetArrayLength(e, out) < L2_VIDEO_SIZE) return;
  jbyte *b = (*e)->GetByteArrayElements(e, out, 0);
  l2_read_video((uint8_t *)b);
  (*e)->ReleaseByteArrayElements(e, out, b, 0);
}
EXPORT jint J(stateSave)(JNIEnv *e, jclass c, jstring path) {
  size_t n = l2_state_size(); if (!n) return -1;
  void *buf = malloc(n); int ok = l2_state_save(buf, n);
  const char *p = (*e)->GetStringUTFChars(e, path, 0);
  FILE *f = ok ? fopen(p, "wb") : NULL; int r = -2;
  if (f) { r = fwrite(buf, 1, n, f) == n ? 0 : -3; fclose(f); }
  (*e)->ReleaseStringUTFChars(e, path, p); free(buf); return r;
}
EXPORT jint J(stateLoad)(JNIEnv *e, jclass c, jstring path) {
  const char *p = (*e)->GetStringUTFChars(e, path, 0);
  FILE *f = fopen(p, "rb"); (*e)->ReleaseStringUTFChars(e, path, p);
  if (!f) return -1;
  fseek(f, 0, SEEK_END); long n = ftell(f); fseek(f, 0, SEEK_SET);
  /* an N64 state is 16 MB (8 MB RDRAM and more), a GameCube one about 160 MB (24 MB of RAM, 16 MB of ARAM, the GPU's) */
  void *buf = n > 0 && n < (384 << 20) ? malloc(n) : NULL; int r = -2;
  if (buf && fread(buf, 1, n, f) == (size_t)n) r = l2_state_load(buf, n) ? 0 : -3;
  fclose(f); free(buf); return r;
}
EXPORT void J(setMusicDivider)(JNIEnv *e, jclass c, jint n) { l2_set_music_divider((unsigned)n); }
EXPORT void J(setWiimote)(JNIEnv *e, jclass c, jint kind) { l2_set_wiimote((int)kind); }
EXPORT void J(write)(JNIEnv *e, jclass c, jint off, jbyteArray data) {
  jbyte b[256]; jsize n = (*e)->GetArrayLength(e, data);
  if (off < 0 || n <= 0 || n > (jsize)sizeof b) return;
  (*e)->GetByteArrayRegion(e, data, 0, n, b); l2_write((uint32_t)off, (const uint8_t *)b, (size_t)n);
}
EXPORT void J(setCheats)(JNIEnv *e, jclass c, jstring codes) {
  const char *p = (*e)->GetStringUTFChars(e, codes, 0); l2_set_cheats(p);
  (*e)->ReleaseStringUTFChars(e, codes, p);
}
