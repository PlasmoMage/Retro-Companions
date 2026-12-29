/* android_atexit.c - atexit() for a shared library built for Android without the NDK's startup objects.
 *
 * On Android, atexit() is not in libc: each library gets its own copy from crtbegin_so.o, which registers the function
 * with __cxa_atexit against that library's __dso_handle (so it runs when the library is unloaded). The cross build in
 * tools/build_native.sh links without those startup objects, so Dolphin (libcore_gc.so), which calls atexit(), gets this
 * copy instead; lld defines __dso_handle. Hidden, like the original, so it is not exported. */
extern void *__dso_handle;
int __cxa_atexit(void (*func)(void *), void *arg, void *dso);
__attribute__((visibility("hidden"))) int atexit(void (*func)(void)) {
  return __cxa_atexit((void (*)(void *))func, 0, &__dso_handle);
}
