# Plan: PS1 and Nintendo DS in the shared base

Goal: the shared base can also play PlayStation 1 and Nintendo DS games, so these companions can be built:

| # | Companion | Games | Needs |
|---|---|---|---|
| 7 | Castlevania | NES: Castlevania, Simon's Quest, Dracula's Curse. GBA: Circle of the Moon, Harmony of Dissonance, Aria of Sorrow. DS: Dawn of Sorrow, Portrait of Ruin, Order of Ecclesia | NES and GBA: ready now. DS: the DS core |
| 8 | Spyro the Dragon | Spyro the Dragon, Ripto's Rage!, Year of the Dragon | PS1 core |
| 9 | Resident Evil | Resident Evil, Resident Evil 2, Resident Evil 3: Nemesis, Resident Evil Survivor | PS1 core |
| 10 | Crash Bandicoot | Crash Bandicoot, Cortex Strikes Back, Warped | PS1 core |

**Status:** the DS core is built and in use (Castlevania Companion 0.1, the DS games of packs/castlevania); the PS1 core is
built and in the one app (Retro Companions 0.8; see below), with the Spyro pack (`packs/spyro`) as its first and the Crash pack (`packs/crash`: Crash 1 and 3) next.
Crash 2 and the Resident Evil games wait for a memory map that is both checked and under a licence the project can
use: Crash 2's GPL-3.0 decompilation gives where its globals start but not which slot is which, and the Resident Evil
research found (MeganGrass's RE2 projects, a BizHawk RE3 tool) has no licence. `docs/PLAN_NES_GBA.md` shows how the NES and GBA cores were added. Follow the
same pattern: one shared library per core, opened with dlopen, and each app carries only the cores its pack's games need.

## Order

1. **PS1 core, proven with Spyro.** A PS1 game draws one picture, so the screen handling works as it does for SNES:
   the page goes on the second screen, or slides in on one screen. Spyro is quick to map and has a lot to track.
2. **Crash and Resident Evil** on the PS1 core.
3. **Castlevania, NES and GBA games first** (no new core), as packs/castlevania.
4. **DS core, proven with the Castlevania DS games** (mostly buttons, little touch), then add them to the same pack.

## PS1 core

- **Emulator:** PCSX ReARMed (libretro/pcsx_rearmed, GPL-2.0). It is built for ARM handhelds, is fast on the Retroid
  Pocket 5 and Duo, and has a built-in BIOS substitute (HLE). Fallback if it misbehaves: SwanStation (GPL-3.0).
- **BIOS:** optional. HLE runs most games, and a real BIOS file (e.g. SCPH-1001, the player's own) can be picked in
  settings for games that need it. Never ship one.
- **Disc images:** these are large. Accept .chd (compressed), .cue/.bin and .pbp; copy or reference the files instead
  of the 8 MB-capped ROM import.
- **Multi-disc games:** none of the four planned PS1 companions have them, but Resident Evil 2 ships on two discs
  (Leon and Claire). Add a disc-swap button and an .m3u playlist.
- **Identifying games:** by the disc's serial (e.g. SCUS-94228), read from SYSTEM.CNF on the disc. The `games` entries
  in pack.json get a `serial` field, as GBA games have a game code.
- **Memory:** 2 MB main RAM at 80000000. Many values sit behind pointers, so packs need a `ptr` step (read a 32-bit
  address, then add an offset) in the shell's memory helpers.
- **RetroAchievements:** RC_CONSOLE_PLAYSTATION. RA has sets with memory notes for all of these games, which is a good
  starting point for mapping.
- **Picture:** the resolution changes with each game and screen (256 to 640 wide, sometimes interlaced). The view keeps
  4:3.

### As built (0.8)

PCSX ReARMed at the commit `tools/setup_toolchain.sh` pins, unmodified, linked as `libcore_psx.so` (on arm64: its own
dynarec and the NEON GPU; 1.6 MB). `psx` in `native/l2core.c` (2 MB main RAM; the disc serial comes from the core's
`CdromId`, exported by `native/core.map`), `Sys.PSX`, L2/R2 in `LinkActivity`. The library lists .chd, .cue and
.pbp; a .cue's tracks are copied along with it (a .bin next to a .cue is not listed as a Genesis game). The game
starts before the pack is chosen, since the serial is only known once the core has read the disc. GameShark codes
(XXXXXXXX YYYY) go to the core whole. Tested on a computer with a hand-made disc (SYSTEM.CNF and a small program) as
.iso, .cue/.bin and .chd: boot, serial, save states (4.4 MB), cheats and memory reads.

Multi-disc games (step 8): the frontend takes the core's disc control interface (`l2_disc_count`, `l2_disc_set`:
open the lid, change the disc, close it). The library lists an `.m3u` (plain file names in the same folder) as one
game and hides the discs it lists; loose `Game (Disc 1)`, `Game (Disc 2)` files become one game too, with an `.m3u`
the app writes (`LibraryActivity.discSets`). All discs, and each `.cue`'s tracks, are copied before play, up to
1 GB per disc. The memory card is named after the set, so every disc shares it. Settings shows a DISC row; the disc in
is remembered (`<states>/disc`) and the game starts on it next time (`set_initial_image`); a save state brings back
its own disc. Tested on a computer with two hand-made discs in an `.m3u` (`tests/probe.c`, `disc` and `id`): the
count, labels, swap both ways, and starting on disc 2 (its serial read).

BIOS (step 8): the library's settings take a BIOS file the user picks (`Bios.java`). It is checked as the core
checks it (512 KB; the first instruction, or "PS compatible" at 0x12C) and kept as `files/bios/bios-us.bin`, `-eu` or
`-jp` by the region letter that ends its version string (0x7FF52). `files/bios` is the PS1 core's system folder, and
the core's own "auto" BIOS option uses the file of the game's region, or HLE if there is none. The core reads that
folder only when it starts, so after a change the app closes it (`l2_close_core`) before the next PS1 game. Tested on
a computer with a stand-in 512 KB BIOS that writes a mark into RAM: without it HLE runs; with it the mark appears;
a file added while the core is open is used once the core is closed and opened again. `.gitignore` keeps BIOS files
out of git.

RetroAchievements for .chd (step 8): rcheevos's own CD reader reads .cue/.bin and .iso; `native/chdreader.c` adds
.chd, read with the libchdr built into the PS1 core (exported by `native/core.map`: chd_open, chd_read,
chd_get_header, chd_get_metadata, chd_close). It finds the track from the CHT2 metadata (tracks padded to 4 frames;
a pregap stored in the file skipped) and gives the 2048 data bytes of each sector, as rcheevos's reader does. An .m3u
is hashed from its first disc. Tested on a computer: one disc as .cue/.bin, .iso, .chd from each, and an .m3u of two
.chd discs all give the same hash; the second disc its own. Not hashed: .pbp (rcheevos has no PS1 reader for it, so
achievements need the disc as .chd, .cue/.bin or .iso).

Still to do: a `ptr` helper for packs.

## DS core (done)

Built as described below, ahead of the PS1 core. What it took, as built: melonDS at the commit `tools/setup_toolchain.sh`
pins, with `native/melonds_patch.py` (bionic's strerror_r; a fuller made-up firmware, without which Order of Ecclesia
stops after its intro); `nds` in `native/l2core.c` (4 MB main RAM, core options: Top/Bottom layout, touch from the
pointer, direct boot, JIT on); `Sys.NDS`, `Rom.isNds`, and the DS screen modes in `GameView.java` (the second view on the
Duo's lower display takes touch). The probe's `touch X Y` and `drag X1 Y1 X2 Y2` drive the lower screen on a computer.


- **Emulator:** melonDS (libretro/melonDS, GPL-3.0), with the built-in BIOS/firmware substitute. Real BIOS files are
  optional, as with PS1.
- **Screens:** a DS game uses both screens itself, so the companion never gets a screen of its own.
  - **Retroid Pocket Duo:** top screen, then bottom screen with touch input mapped to the game.
  - **One screen:** both pictures side by side or stacked, with a choice of layout.
  - **Companion:** in both cases, the slide-in page from the left edge (already in the shell).
- **Touch:** the Duo's lower touchscreen goes to the game's touchscreen. On one screen, touches on the lower picture go
  to the game, and the left-edge swipe still opens the page.
- **Identifying games:** by the 4-letter game code in the ROM header (offset 0x0C), as for GBA.
- **Memory:** 4 MB main RAM at 02000000, with pointers as for PS1.
- **RetroAchievements:** RC_CONSOLE_NINTENDO_DS.
- **ROM size:** up to 512 MB. Lift the import cap, as for PS1.

## Not planned

3DS (heavy emulation, no RetroAchievements support), and the PS1 games with little to track (Tekken, Syphon Filter).
The DS Etrian Odyssey games would fit the DS core if wanted later.
