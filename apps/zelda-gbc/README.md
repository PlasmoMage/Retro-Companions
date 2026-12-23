# Zelda GBC Companion

Part of [Retro Companions](../../README.md). Build from this folder: `apps/zelda-gbc/tools/build_apk.sh`.

A second-screen companion for the three **Legend of Zelda** games on the Game Boy Color, for Android handhelds with one
screen (Retroid Pocket 5) or two (Retroid Pocket Duo, AYN Thor). The game runs in a built-in
Game Boy Color emulator (SameBoy); the companion page sits on the second screen, or beside the game on a single screen.
Nothing from the games ships: you pick your own ROMs.

**Retired: use [Zelda Companion](../../downloads/README.md#zelda-companion-version-01)**, which plays these three games and more
([moving saves](../../downloads/README.md#moving-from-zelda-gbc-companion-to-zelda-companion)). Version 0.2 is the last; it
keeps working as it is.

## Download
**[Download Zelda-GBC-Companion-0.2.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/zelda/Zelda-GBC-Companion-0.2.apk)** (Android 6.0 or newer, arm64). Download it on the device and open it (allow installs from that app if Android asks).
A new version installs over the old one and keeps your ROMs, saves and save states. Release notes and the file's
checksum are in [`downloads/README.md`](../../downloads/README.md).

## Screenshots
<p align="center">
  <img src="docs/screenshots/links-awakening-dx.png" width="32%" alt="Link's Awakening DX on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/oracle-of-ages.png" width="32%" alt="Oracle of Ages on the top screen, its DUNGEONS page on the bottom">
  <img src="docs/screenshots/oracle-of-seasons.png" width="32%" alt="Oracle of Seasons on the top screen, its STATUS page on the bottom">
</p>

Link's Awakening DX, Oracle of Ages and Oracle of Seasons on a two-screen handheld (top 1920x1080, bottom 1240x1080, as
on a Retroid Pocket Duo). Each is a real frame from the app's emulator and the companion page read from that same moment's
memory, so both screens agree. The save progress was set through memory for the pictures. They are composed on a computer
by `tests/dual_screenshot.py`, not photographed on a device.

## Games
The game is recognised from the cartridge header. Each game keeps its own battery save and save states, and the
settings page switches between the games you have added.

| Game | ROM | Live page |
|---|---|---|
| Link's Awakening DX | USA/Europe, any revision (built against Rev 2) | yes |
| Oracle of Ages | USA | yes |
| Oracle of Seasons | USA | yes |

## What the page shows
Bottom bar: **STATUS**, **DUNGEONS**, **QUESTS** and settings. Everything is read from the game's memory while you play.

- **Link's Awakening DX**: hearts, rupees, what is on B and A, every item with its level and ammo, the five key items,
  ocarina songs, the eight instruments; per dungeon (and the Color Dungeon) the map, compass, stone beak, nightmare key,
  small keys and whether it is won; pieces of heart, Secret Seashells (and the L-2 sword), golden leaves, the photo album
  (all 12), the trading sequence, and who is following you. Memory map: `docs/RAM_LA.md`.
- **Oracle of Ages / Seasons**: hearts, rupees, B and A, items with levels (sword, shield, bracelet or glove, switch hook,
  slingshot, boomerang, feather or cape), seeds and satchel size, harp tunes (Ages) or the rod's seasons (Seasons),
  key items you are carrying, the eight essences; per dungeon map, compass, boss key and small keys (Mermaid's Cave adds
  its present and past halves); pieces of heart, all 64 rings and the ring box, gasha seeds, ore chunks and golden
  beasts (Seasons), the trading sequence, deaths. Memory map: `docs/RAM_ORACLES.md`.

From the base app: 8 save-state slots per game, fast-forward, screen filters, Game Boy Color colour correction,
RetroAchievements (softcore), Game Genie and GameShark codes, button mapping, and a memory viewer and RAM
snapshot/diff under DEBUG.

## Build
```
tools/setup_toolchain.sh                     # once: sysroot stubs, SameBoy at a pinned commit, RGBDS for its boot ROM
tools/build_native.sh android
NEW_KEY=1 tools/build_apk.sh                 # NEW_KEY=1 only for the very first build: it creates the signing key
```
Needs clang, lld, llvm, python3, a JDK, git, make and bison (for RGBDS), and `aapt zipalign apksigner dalvik-exchange`
(Debian/Ubuntu packages). `tools/build_native.sh host` builds `out/host/native_test` and `out/host/probe` (a scripted
runner used to check memory addresses: see `tests/probe.c`). `tests/page_preview.js` renders the page from a RAM dump.

The signing key `tools/zeldagbc.keystore` (+ `.pass`) is git-ignored. Keep it safe: later versions only install over
earlier ones when signed with the same key. Bump `VERSION` in `LinkActivity.java` for each release.
To publish a release, copy the APK from `apps/zelda-gbc/out/` to the repository's `downloads/zelda/` and update `downloads/README.md` and the
download link above.

**Never commit ROMs, saves or save states.** `.gitignore` blocks the usual file types.

## Credits and licence
Fan-made, not affiliated with Nintendo. Licensed **GPL-3.0-or-later** (see `LICENSE`).

- Adapted from **MMX Companion**, itself adapted from **Lufia II Dual** by Zu Reviews
  ([Lufia2Screens](https://github.com/ZuReviews/Lufia2Screens), GPL-3.0).
- The app shell (ROM picker, WebView page, emulator thread, audio, second-screen window, build scripts) comes from
  [SMBA-Dual-Screen-Mods](https://github.com/Nihilspire/SMBA-Dual-Screen-Mods) by Jack (Nihilspire), GPL-2.0-or-later,
  used with his permission. **Playtester: Jack.**
- Emulation is **SameBoy** by Lior Halphon (MIT, [github.com/LIJI32/SameBoy](https://github.com/LIJI32/SameBoy); licence in
  `docs/licenses/SameBoy.txt`), including its open-source Game Boy Color boot ROM, assembled with RGBDS.
- **rcheevos** (MIT, RetroAchievements; licence in `native/rcheevos/LICENSE`). Compiler-rt builtins (Apache-2.0 with LLVM exception).
- Memory addresses come from the community disassemblies [LADX-Disassembly](https://github.com/zladx/LADX-Disassembly)
  and [oracles-disasm](https://github.com/Stewmath/oracles-disasm), checked against the running games.
- Fonts: Pixelify Sans, Lora and Belleza (SIL OFL 1.1), and a digits-only subset of Roboto (Apache-2.0).
- Launcher icon supplied by PlasmoMage (full-size image in `docs/icon.png`).
