# Retro Companions

Second-screen companion apps for retro games on Android handhelds with one screen (Retroid Pocket 5) or two
(Retroid Pocket Duo). Each app runs the game in a built-in emulator; the companion page (inventory, maps, help, live
tracking read from the game's memory) sits on the second screen, or slides in over the game on a single screen.
Nothing from the games ships: you pick your own ROM. Each companion installs as its own app.

## Companions

| # | Companion | System | Status |
|---|---|---|---|
| 1 | [Mega Man X](#1-mega-man-x-snes) | SNES | **Version 1.2: [download the APK](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-x/MMX-Companion-1.2.apk)** |
| 2 | [The Legend of Zelda](#2-the-legend-of-zelda-gbc) | GBC | **Version 0.1: [download the APK](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/zelda/Zelda-GBC-Companion-0.1.apk)** |
| 3 | [Golden Sun](#3-golden-sun-gbands) | GBA / NDS | Planned |
| 4 | [Mega Man Battle Network](#4-mega-man-battle-network-gba) | GBA | Planned |
| 5 | [Kirby](#5-kirby-nesgbgbcgba) | NES / GB / GBC / GBA | Planned |
| 6 | [Final Fantasy](#6-final-fantasy-snes) | NES / SNES / GBA | Planned |

Finished apps are in `downloads/`, one folder per companion. To install: download the `.apk` on the device and open it (allow installs from that
app if Android asks). A new version installs over the old one and keeps your ROM, saves and save states.

The shared base here runs SNES games (bsnes). Final Fantasy (II, III and Mystic Quest) fits it as a new game pack. The Legend of Zelda (GBC)
is its own app built on SameBoy, in [TLOZ-GBC](https://github.com/PlasmoMage/TLOZ-GBC). The GB, GBA, NDS and NES companions each need their
system's emulator added first.

---

### 1. Mega Man X (SNES)

A companion for **Mega Man X, X2 and X3** (SNES, USA). Game pack: `packs/mmx`.

**Version 1.2**: [download MMX-Companion-1.2.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-x/MMX-Companion-1.2.apk) (also in `downloads/mega-man-x/`). Tested on a Retroid
Pocket Duo: game, settings and the companion on the lower screen work (0.3).

#### What works now
- One app for all three games. The game is recognised from the cartridge header (USA releases; X1 revision 0 or 1).
  Each game keeps its own save states.
- X2 and X3's Cx4 chip runs on bsnes's built-in substitute (HLE), so no firmware file is needed.
- Bottom bar: **INVENTORY** (Heart Tanks, Sub Tanks, armor, weapons, extras), **MAP** (stage select with what each stage holds),
  **HELP** (boss weaknesses, hidden until you ask, plus tips), and settings.
- **Mega Man X reads the game live**: life and max life, lives, Heart Tanks, Sub Tanks, armor, each weapon with its energy,
  the Hadouken, and the boss's life during boss fights. MAP ticks off each Heart Tank, Sub Tank and capsule in its stage
  as you collect it (locations read from the game's own stage data).
  The current stage shows in the top bar and on MAP. Stages count as beaten once you have their weapon (the game itself
  keeps no other record). Memory map: `docs/RAM_X1.md`.
- **Mega Man X2 reads the game live** the same way, plus Giga Crush, the Shoryuken, and the X-Hunters: how many are
  beaten (Zero's parts) and which stage each one is waiting in (also marked on MAP). Memory map: `docs/RAM_X2.md`.
- **Mega Man X3 reads the game live** too, plus Hyper Charge, the four ride armor modules, the enhancement chips and
  the gold armor. MAP lists each stage's Heart Tank, Sub Tank, capsule and ride armor module. Memory map: `docs/RAM_X3.md`.
- X3's story is read too: Bit and Byte (met, got away or destroyed, and in which stage), Vile, whether Zero can still
  be called in, and the beam saber.
- On one screen (Retroid Pocket 5) the game fills the screen and the companion page slides in over it: swipe right from
  the left edge (a faint tab marks the spot) or press R3. Swipe it back, tap the game or press R3 again to hide it.
  The start screen opens it by itself. Settings also offer GAME BIGGER, EVEN or PAGE BIGGER to keep the page always in
  view beside the game instead; the page switches to a compact style when its pane is small.
- From the base app: 8 save-state slots, fast-forward with music at normal speed, screen filters, RetroAchievements (softcore),
  button mapping, a memory viewer and RAM snapshot/diff under DEBUG.

#### Shared base and template
The app is a shared shell (emulator, screens, states, settings, achievements) plus a game pack. Mega Man X is `packs/mmx`;
`packs/example` is a small pack to copy. `docs/TEMPLATE.md` explains how to make a companion for another SNES game and
build it as its own app (`PACK=name tools/build_apk.sh`).

#### Planned
- Drawn stage maps with your position and item locations.
- Password tool, missable tracker (X-Hunters, Zero's parts, Vile, Bit and Byte), tap-to-switch weapons, practice/speedrun mode.

### 2. The Legend of Zelda (GBC)

A companion for **Link's Awakening DX, Oracle of Ages and Oracle of Seasons** (Game Boy Color, USA). Source:
[PlasmoMage/TLOZ-GBC](https://github.com/PlasmoMage/TLOZ-GBC). The game runs in a built-in SameBoy emulator.

**Version 0.1**: [download Zelda-GBC-Companion-0.1.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/zelda/Zelda-GBC-Companion-0.1.apk) (also in `downloads/zelda/`). First test build: checked in
the emulator on a computer, not yet on a handheld.

#### What works now
- One app for all three games, recognised from the cartridge header; each keeps its own battery save and save states.
- STATUS: hearts, rupees, B and A, items with levels and ammo, key items, ocarina songs or harp tunes or the rod's seasons,
  seeds, and the eight instruments or essences, all read live from the game's memory.
- DUNGEONS: map, compass, boss key (or nightmare key and stone beak) and small keys for every dungeon, and where you are.
- QUESTS: pieces of heart, the trading sequence, seashells, golden leaves and photos (Link's Awakening DX); all 64 rings,
  gasha seeds, ore chunks and golden beasts (Oracles); tips.
- From the base: 8 save-state slots per game, fast-forward, colour correction, filters, RetroAchievements (softcore),
  Game Genie and GameShark codes, button mapping.

### 3. Golden Sun (GBA/NDS)
Planned (its own project session).

### 4. Mega Man Battle Network (GBA)
Planned.

### 5. Kirby (NES/GB/GBC/GBA)
Planned.

### 6. Final Fantasy (NES/SNES/GBA)
Planned: Final Fantasy I, Final Fantasy II, Final Fantasy III, Mystic Quest (USA, Rev 1), Final Fantasy I & II Dawn of Souls, Final Fantasy IV Advance, Final Fantasy V Advance, Final Fantasy VI Advance & Final Fantasy Tactics Advance.

---

## Build
```
tools/setup_toolchain.sh                     # once: sysroot, C++ runtime, patched bsnes (no NDK needed)
tools/build_apk.sh                           # builds packs/mmx; PACK=name for another pack (NEW_KEY=1 for a new pack's first build)
```
Needs clang, lld, llvm, cmake, ninja, python3, a JDK, and `aapt zipalign apksigner dalvik-exchange` (Debian/Ubuntu packages).
The signing key `tools/mmxcompanion.keystore` (+ `.pass`) is git-ignored. Keep it safe: later versions only install over
earlier ones when signed with the same key. Bump `version` in `packs/mmx/pack.json` for each release.

**Never commit ROMs, saves or save states.** `.gitignore` blocks the usual file types.

## Credits and licence
The companions are adapted from **Lufia II Dual** by Zu Reviews ([Lufia2Screens](https://github.com/ZuReviews/Lufia2Screens), GPL-3.0),
whose credits follow. Fan-made, not affiliated with Capcom or Nintendo.

Licensed **GPL-3.0-or-later** (see `LICENSE`), because bsnes is GPLv3.
The app shell (ROM picker, WebView page, emulator thread, audio, second-screen window, build scripts) is adapted from
[SMBA-Dual-Screen-Mods](https://github.com/Nihilspire/SMBA-Dual-Screen-Mods) by Jack (Nihilspire), GPL-2.0-or-later, used with his
permission. **Playtester: Jack.**
Emulation is **bsnes** (GPLv3, github.com/libretro/bsnes). Also LLVM libc++, libc++abi, libunwind and compiler-rt builtins
(Apache-2.0 with LLVM exception). **rcheevos** (MIT, RetroAchievements; licence in `native/rcheevos/LICENSE`).
Fonts: Pixelify Sans, Lora and Belleza (SIL OFL 1.1), and a digits-only subset of Roboto (Apache-2.0).
The launcher icon is still Lufia II Dual's for now.
