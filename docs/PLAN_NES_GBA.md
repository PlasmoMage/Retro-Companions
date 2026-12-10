# Plan: NES and GBA in the shared base

Goal: a pack can list NES and GBA games next to SNES ones, and the app plays them with the same shell (two screens or
the slide-in page, save states, fast-forward, filters, button mapping, RetroAchievements, DEBUG). First user: the ff
pack (Final Fantasy on NES; Dawn of Souls, IV, V, VI Advance and Tactics Advance on GBA). Golden Sun (packs/gs) needs
the GBA half too.

**Status:** steps 1-8 are done on branch `nes-gba-cores` and checked on a desktop. What is left is the device test of
step 7 (each game on the Retroid Pocket Duo and 5) and the MMX regression on a device. The sections below are the plan
as it was agreed; `docs/TEMPLATE.md` describes the result.

## Where things stood

- `native/l2core.c` is a small libretro frontend with **bsnes linked statically**: it calls `retro_*` directly, plus
  four functions `native/bsnes_patch.py` adds to bsnes (`l2_memory`, `l2_write_save`, `l2_audio_flush`, `l2_apu_divider`).
- Everything else assumes SNES:

| Place | SNES-only assumption |
|---|---|
| `l2core.c` | 0RGB1555/RGB565 only; work RAM is 128K at 7E0000; cheats turn 7E/7F codes into RAM pokes; battery save written by bsnes itself |
| `l2jni.c`, `Native.java` | `read` covers 0-1FFFF; `readVideo` is the SNES VRAM/palette layout |
| `ra.c` | `RC_CONSOLE_SUPER_NINTENDO`; RA memory map is WRAM then SRAM |
| `Rom.java`, `Pack.java` | SNES header at 7FC0/FFC0 only; `games` has `header` and `region` |
| `LinkActivity.java` | ROM import **stops at 8 MB** (DoS and FFTA are 16 MB); drops 512-byte copier headers; files are `f1.sfc`; button labels and settings say SNES |
| `Emu.java` | RAM snapshot is 0x20000; state thumbnails are scaled to 256x224 |
| `GameView.java` | the picture is always 4:3 |
| `assets/shell.js`, `index.html` | DEBUG says "SNAPSHOT 128K", "7E0000 = 0"; "MATCH SNES POSITIONS" |
| `tools/*.sh` | only bsnes is fetched and built; one .so |

## Cores

| System | Core | Licence | Why |
|---|---|---|---|
| NES | **FCEUmm** (libretro/libretro-fceumm) | GPL-2.0-or-later (confirm when pinning) | C, small and fast, very wide mapper support (FF1 is MMC1), libretro-native, exposes system RAM and cartridge RAM |
| GBA | **mGBA** (libretro build) | MPL-2.0, which may be combined into a GPL-3.0 app (keep its files under MPL and its licence text) | accurate, runs without a BIOS file, handles every save type, fast enough for both Retroid devices |

Alternatives kept in mind: Nestopia UE or Mesen (NES), gpSP (GBA; faster, less accurate, wants a BIOS). Pin each
core to a commit in `tools/setup_toolchain.sh`, as bsnes is.

## Design

### 1. One frontend, cores as their own libraries

Two cores linked into one .so would clash: each defines `retro_run`, `retro_load_game` and the rest, and their
internals (zlib, crc32, globals) collide too. So each core becomes its own shared library, built with hidden
visibility and only `retro_*` (plus bsnes's `l2_*` additions) exported:

```
libmmxdual.so      frontend (l2core, l2jni, ra.c, rcheevos), no core inside
libcore_snes.so    bsnes + bsnes_patch.py
libcore_nes.so     FCEUmm
libcore_gba.so     mGBA
```

`l2core.c` gets a core table filled by `dlopen("libcore_<sys>.so")` and `dlsym` of the ~20 `retro_*` entry points.
The bsnes extras are looked up the same way and are optional: a core without `l2_apu_divider` simply has no
"music at normal speed during fast-forward" (it mutes as now). On the desktop, `probe`/`native_test` dlopen the same
libraries from `out/host/`.

Only one core is open at a time; switching system closes the old core (`retro_deinit`, `dlclose`) before opening the next.

### 2. A system descriptor

`l2_load(path, system)` picks the core and a descriptor:

| | SNES | NES | GBA |
|---|---|---|---|
| ROM to core | path (bsnes reads it) | data in memory | data in memory (follow `need_fullpath` from `retro_get_system_info`) |
| Picture | 256x224, 4:3 | 256x240 (8 px overscan cropped top and bottom), 4:3 | 240x160, 3:2 |
| Pixel format | 0RGB1555/RGB565 | RGB565 | RGB565 or XRGB8888 (convert 8888 to 565 in `fe_video`) |
| Battery save | bsnes writes it | frontend writes `SAVE_RAM` to `<rom>.srm` and reads it back after load | same |
| fps | 60.10 | 60.10 | 59.73 |

### 3. Memory: one address space per system, the same as RetroAchievements uses

Packs, the DEBUG page and achievements all read "offsets". Each system's offsets follow rcheevos's console map, so
an address found for a pack is also valid in an RA achievement and the other way round:

| System | Offsets | Size the app snapshots |
|---|---|---|
| SNES | 0x00000 work RAM (7E0000), 0x20000 cartridge RAM (unchanged) | 0x20000 |
| NES | the CPU's address space: 0x0000-0x07FF RAM, 0x6000-0x7FFF cartridge RAM (FF1 keeps the party here) | 0x10000 (RAM and cartridge RAM filled in; the rest zero) |
| GBA | 0x00000-0x07FFF IWRAM, 0x08000-0x47FFF EWRAM | 0x48000 |

The descriptor holds a **region table** (offset, size, where the core keeps it) rather than one block per system,
so a later system adds rows, not code. Room is left for the Nintendo DS (Golden Sun: Dark Dawn, packs/gs): its main
RAM is 4 MB at 0x02000000, and its picture is two 256x192 screens (one 256x384 frame from the core fits the
frontend's 512x480 buffer). NDS itself is not part of this plan; melonDS (GPL-3.0) would be the likely core.

`l2_read`/`l2_write` and `ra_read` go through the region table. Cores expose these regions with
`RETRO_ENVIRONMENT_SET_MEMORY_MAPS` (mGBA, FCEUmm) or `retro_get_memory_data`; the frontend accepts both.
The JS bridge gains `Native.system()` and `Native.memSize()`; `SHELL.mem` keeps its signature and DEBUG labels its
snapshot from the size.

Cheats: the SNES RAM-poke path stays SNES-only; NES and GBA codes go to `retro_cheat_set` as they are.
`readVideo` (the drawn-map idea) stays SNES-only for now and returns zeros elsewhere.

### 4. Recognising ROMs and storing them

`pack.json` `games` entries get `system` (default `snes`, so mmx needs no change):

```jsonc
{ "id": 4, "system": "nes", "crc32": "CEBD2A31", "name": "Final Fantasy (NES, USA)" }        // CRC32 of the file without its 16-byte iNES header
{ "id": 6, "system": "gba", "code": "BZ4E", "header": "FF4ADVANCE", "name": "..." }            // game code at 0xAC; title at 0xA0
```

The ff pack's `later` entries already use this shape; they move into `games` once the cores work.

- `Rom.identify` tries each system's check: SNES header (as now), iNES magic + CRC32, GBA code at 0xAC.
- The import streams the file to `rom.tmp` instead of holding it all in memory, with no 8 MB cap (32 MB max). The
  512-byte copier-header strip applies only to SNES. The iNES header is kept (the core needs it).
- Files are named by system: `f4.nes`, `f6.gba`, `x1.sfc`. Existing installs keep their `.sfc` names, so updates
  don't lose ROMs, saves or states.

### 5. Screen, buttons, sound

- `GameView` takes the aspect from `retro_get_system_av_info` (3:2 for GBA) instead of 4:3; filters keep working
  (their 2x check already allows width 240).
- State thumbnails keep the frame's own size.
- Buttons: libretro's pad ids are the same for every system, so the pad bits pass straight through. NES has A, B,
  Select, Start; GBA adds L and R. "Match labels / match positions" applies to A/B (by position: the lower face
  button is B). The setting reads "MATCH <SYSTEM> POSITIONS".
- Audio already follows the core's rate (`Native.rate()`), so 32768 or 48000 Hz needs no change.

### 6. RetroAchievements

`ra.c` takes the console id from the system (`RC_CONSOLE_NINTENDO`, `RC_CONSOLE_GAMEBOY_ADVANCE`) and reads through
the same descriptor. rcheevos already knows how to hash NES (header skipped) and GBA ROMs.

### 7. Build

- `setup_toolchain.sh` also fetches FCEUmm and mGBA at pinned commits.
- `build_native.sh` builds each core as its own .so (their libretro makefiles, or mGBA's CMake with
  `BUILD_LIBRETRO`), then the frontend.
- `build_apk.sh` reads the systems in `pack.json` and packs only the cores that pack needs, so the MMX app stays
  SNES-only and the same size.

## Steps

Each step ends with something testable. Steps 2-4 are desktop only; 5 onward touch the Android app.

1. **Build machine.** Get the Linux toolchain working (see the open question below). Build MMX 1.2 as it is and run
   `native_test` on a Mega Man X ROM. This is the baseline nothing may break.
2. **Split bsnes out.** `libcore_snes.so` + a dlopen'd core table in `l2core.c`, nothing else changed.
   `native_test` and `probe` pass on MMX; the MMX APK still plays and keeps saves and states on a device.
3. **System descriptor and NES.** FCEUmm builds; `probe` boots FF1, takes a screenshot, `peek`s 0x6100 (party data),
   saves and loads a state, writes the battery save.
4. **GBA.** mGBA builds; `probe` boots FF IV Advance and Dawn of Souls (16 MB), same checks, plus an EWRAM `peek`.
5. **Java side.** `Pack.java`/`Rom.java` systems, streaming import, file names, `GameView` aspect, buttons, DEBUG
   size, `Native.system()`. MMX regression on a device.
6. **RetroAchievements** for NES and GBA: log in, a game loads and its achievement list shows.
7. **ff pack 0.2.** Move `later` into `games`; build; play each of the nine games on the Retroid Pocket Duo (two
   screens) and 5 (slide-in page): boot, save in game, quit, reload, a save state, fast-forward.
8. **Docs.** `docs/TEMPLATE.md` (the `system` field, offsets per system, the Limits section), README, credits and
   licences (FCEUmm, mGBA's MPL-2.0 text).

## Risks

- **dlopen on Android**: app libraries are found by name in the app's namespace (API 24+), which is now the app's minimum
  (raised for melonDS DS). Loading the core through `System.loadLibrary` first stays as a belt-and-braces measure.
- **mGBA build size and speed**: about 3-4 MB more in the APK; speed is not a concern on either Retroid.
- **Licences**: confirm FCEUmm's "or later" wording when pinning. MPL-2.0 needs mGBA's source to stay available to
  anyone who gets the APK, the same duty GPL already puts on the repo.
- **Save compatibility**: moving bsnes into its own library must not change the state format. Step 2 checks that
  states made with 1.2 still load.
- **Music during fast-forward** stays a bsnes-only feature at first.

## Requests from the DS plan

From docs/PLAN_DS.md (branch `ds-plan`), for Golden Sun: Dark Dawn. Status as of step 3 (`34e46d4` on `nes-gba-cores`):

| # | Request | Status |
|---|---|---|
| 1 | Region table with gaps; the snapshot joins the regions instead of reading 0..size | Done (step 5): `Native.regions()` lists them and `Native.readRegions` fills the snapshot region by region; gaps stay zero. The snapshot is still one array of the whole space, which a 4 MB DS space can afford |
| 2 | Core options per system | Options are one key/value table in `l2core.c` (`OPTIONS`), keyed by each core's own prefix, so systems can't clash. Moving them into the system descriptor is a small change, done when the DS core arrives |
| 3 | `RETRO_DEVICE_POINTER` in `fe_input`, `Native.setPointer` | Done (step 5) in the frontend and JNI; mapping touches on the screen to it comes with the DS work |
| 4 | Import cap per system, header-first identification, progress | Done (step 5): streamed to a file, cap per system (`Sys.maxRom`, 32 MB overall for now; DS raises it), stops early when the start of the file is no game of the pack, progress on the cover page |
| 5 | `ra.c` hashes from the path, without a full-file buffer | Done (step 6): rcheevos hashes from the path with its stdio reader; GBA (and so DS-sized files) in pieces, NES and SNES buffered by rcheevos as RA defines their hash |
| 6 | `GameView` draws through a list of (source rect, destination) pairs | Not yet: step 5 only made the aspect come from the core. The rect list is left for the DS work, which is the first to need it |
| 7 | Fast-forward cap per system; thumbnails at the frame's own size | Done (step 5): `Sys.maxFast` (8 for all three) and thumbnails at the frame's size |
| 8 | A core may write its own battery save | Done: the frontend writes `.srm` only when the core lacks `l2_write_save` (bsnes has it). A descriptor flag can replace the lookup if a core needs it |
| 9 | minSdk 24 for melonDS DS | Decided by the user: done with step 4 (manifest, dex, native target, sysroot all at API 24) |

## Open questions

1. **Where to build.** This PC has no Linux build tools, and WSL Ubuntu has only git and python3. Either install the
   packages in WSL (needs your password for `sudo apt install clang lld llvm cmake ninja-build openjdk-17-jdk-headless
   aapt zipalign apksigner dalvik-exchange`), or use the machine MMX 1.2 was built on.
2. **Cores**: FCEUmm and mGBA, unless you prefer others.
3. **One app or several**: the plan keeps the ff pack as one app for all three systems, as asked.
