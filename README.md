# MMX Companion

A second-screen companion for **Mega Man X, X2 and X3** (SNES, USA), for Android handhelds with one screen
(Retroid Pocket 5) or two (Retroid Pocket Duo). The game runs in a built-in SNES emulator (bsnes); the companion page
sits on the second screen, or beside the game on a single screen. Nothing from the games ships: you pick your own ROM.

**Version 0.1, early test build.** Not yet tried on a device.

## What works now
- One app for all three games. The game is recognised from the cartridge header (USA releases; X1 revision 0 or 1).
  Each game keeps its own save states.
- X2 and X3's Cx4 chip runs on bsnes's built-in substitute (HLE), so no firmware file is needed.
- Bottom bar: **INVENTORY** (Heart Tanks, Sub Tanks, armor, weapons, extras), **MAP** (stage select with what each stage holds),
  **HELP** (boss weaknesses, hidden until you ask, plus tips), and settings.
- Checklists are tap-to-tick for now and are kept for each game. They will fill in by themselves once the games' memory is mapped.
- From the base app: 8 save-state slots, fast-forward with music at normal speed, screen filters, RetroAchievements (softcore),
  button mapping, a memory viewer and RAM snapshot/diff under DEBUG.

## Planned
- Live reading of the game's memory: items, weapon energy, boss HP, current stage.
- Drawn stage maps with your position and item locations.
- Password tool, missable tracker (X-Hunters, Zero's parts, Vile, Bit and Byte), tap-to-switch weapons, practice/speedrun mode.
- Later: split the shared shell from the game layer so it can be reused as a template for other games.

## Build
```
tools/setup_toolchain.sh                     # once: sysroot, C++ runtime, patched bsnes (no NDK needed)
tools/build_native.sh android
NEW_KEY=1 tools/build_apk.sh                 # NEW_KEY=1 only for the very first build: it creates the signing key
```
Needs clang, lld, llvm, cmake, ninja, python3, a JDK, and `aapt zipalign apksigner dalvik-exchange` (Debian/Ubuntu packages).
The signing key `tools/mmxcompanion.keystore` (+ `.pass`) is git-ignored. Keep it safe: later versions only install over
earlier ones when signed with the same key. Bump `VERSION` in `LinkActivity.java` for each release.

**Never commit ROMs, saves or save states.** `.gitignore` blocks the usual file types.

## Credits and licence
MMX Companion is adapted from **Lufia II Dual** by Zu Reviews ([Lufia2Screens](https://github.com/ZuReviews/Lufia2Screens), GPL-3.0),
whose credits follow. Fan-made, not affiliated with Capcom or Nintendo.

Licensed **GPL-3.0-or-later** (see `LICENSE`), because bsnes is GPLv3.
The app shell (ROM picker, WebView page, emulator thread, audio, second-screen window, build scripts) is adapted from
[SMBA-Dual-Screen-Mods](https://github.com/Nihilspire/SMBA-Dual-Screen-Mods) by Jack (Nihilspire), GPL-2.0-or-later, used with his
permission. **Playtester: Jack.**
Emulation is **bsnes** (GPLv3, github.com/libretro/bsnes). Also LLVM libc++, libc++abi, libunwind and compiler-rt builtins
(Apache-2.0 with LLVM exception). **rcheevos** (MIT, RetroAchievements; licence in `native/rcheevos/LICENSE`).
Fonts: Pixelify Sans, Lora and Belleza (SIL OFL 1.1), and a digits-only subset of Roboto (Apache-2.0).
The launcher icon is still Lufia II Dual's for now.
