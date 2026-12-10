/* zjni.c - JNI bridge for Zelda GBC Companion (com.plasmomage.zeldagbc.Native), after MMX Companion and Lufia II Dual. After Super Mario Advance Dual's gbajni.c by Jack
 * (GPL-2.0-or-later). */
#include <jni.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <android/log.h>
#include "zcore.h"

#define J(name) Java_com_plasmomage_zeldagbc_Native_##name
#define EXPORT __attribute__((visibility("default")))

void zc_log(const char *m) { __android_log_write(ANDROID_LOG_INFO, "ZeldaGBC", m); }
static int16_t abuf[16384];
void ra_frame(void);                       /* ra.c */

EXPORT jint J(init)(JNIEnv *e, jclass c, jstring sys, jstring save) {
  const char *a = (*e)->GetStringUTFChars(e, sys, 0), *b = (*e)->GetStringUTFChars(e, save, 0);
  int r = zc_init(a, b);
  (*e)->ReleaseStringUTFChars(e, sys, a); (*e)->ReleaseStringUTFChars(e, save, b);
  return r;
}
EXPORT jint J(load)(JNIEnv *e, jclass c, jstring path) {
  const char *p = (*e)->GetStringUTFChars(e, path, 0); int r = zc_load(p);
  (*e)->ReleaseStringUTFChars(e, path, p); return r;
}
EXPORT void J(unload)(JNIEnv *e, jclass c) { zc_unload(); }
EXPORT jdouble J(fps)(JNIEnv *e, jclass c) { return zc_fps(); }
EXPORT jdouble J(rate)(JNIEnv *e, jclass c) { return zc_rate(); }
EXPORT jint J(saveFlush)(JNIEnv *e, jclass c) { return zc_save_flush(); }
/* Runs one frame with the given pad bits. Returns (w << 16 | h) when a new RGB565 picture was copied into dst, else 0. */
EXPORT jint J(runFrame)(JNIEnv *e, jclass c, jint pad, jobject dst) {
  zc_set_pad((unsigned)pad);
  zc_run();
  ra_frame();
  int w, h, fresh; const uint16_t *fb = zc_frame(&w, &h, &fresh);
  if (!fresh || !dst) return 0;
  void *d = (*e)->GetDirectBufferAddress(e, dst); jlong cap = (*e)->GetDirectBufferCapacity(e, dst);
  if (!d || cap < (jlong)w * h * 2) return 0;
  memcpy(d, fb, (size_t)w * h * 2);
  return (w << 16) | h;
}
EXPORT jint J(audio)(JNIEnv *e, jclass c, jshortArray out) {
  int max = (*e)->GetArrayLength(e, out); if (max > 16384) max = 16384;
  int n = zc_audio(abuf, max);
  if (n > 0) (*e)->SetShortArrayRegion(e, out, 0, n, abuf);
  return n;
}
/* Copies n bytes of work RAM from offset off into out. */
EXPORT void J(read)(JNIEnv *e, jclass c, jint off, jbyteArray out, jint n) {
  if (n > (*e)->GetArrayLength(e, out)) n = (*e)->GetArrayLength(e, out);
  if (n <= 0 || off < 0) return;
  jbyte *b = (*e)->GetByteArrayElements(e, out, 0);
  zc_read((uint32_t)off, (uint8_t *)b, (size_t)n);
  (*e)->ReleaseByteArrayElements(e, out, b, 0);
}
EXPORT void J(readVideo)(JNIEnv *e, jclass c, jbyteArray out) {
  if ((*e)->GetArrayLength(e, out) < ZC_VIDEO_SIZE) return;
  jbyte *b = (*e)->GetByteArrayElements(e, out, 0);
  zc_read_video((uint8_t *)b);
  (*e)->ReleaseByteArrayElements(e, out, b, 0);
}
EXPORT jint J(stateSave)(JNIEnv *e, jclass c, jstring path) {
  size_t n = zc_state_size(); if (!n) return -1;
  void *buf = malloc(n); int ok = zc_state_save(buf, n);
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
  void *buf = n > 0 && n < (8 << 20) ? malloc(n) : NULL; int r = -2;
  if (buf && fread(buf, 1, n, f) == (size_t)n) r = zc_state_load(buf, n) ? 0 : -3;
  fclose(f); free(buf); return r;
}
EXPORT void J(setColorCorrection)(JNIEnv *e, jclass c, jint m) { zc_set_color_correction(m); }
EXPORT void J(write)(JNIEnv *e, jclass c, jint off, jbyteArray data) {
  jbyte b[256]; jsize n = (*e)->GetArrayLength(e, data);
  if (off < 0 || n <= 0 || n > (jsize)sizeof b) return;
  (*e)->GetByteArrayRegion(e, data, 0, n, b); zc_write((uint32_t)off, (const uint8_t *)b, (size_t)n);
}
EXPORT void J(setCheats)(JNIEnv *e, jclass c, jstring codes) {
  const char *p = (*e)->GetStringUTFChars(e, codes, 0); zc_set_cheats(p);
  (*e)->ReleaseStringUTFChars(e, codes, p);
}
