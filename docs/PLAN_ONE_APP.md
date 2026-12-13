# Plan: one app for every system, with packs you download

Goal: one **Retro Companions** app instead of one APK per series. Pick a game from your ROM folder, play it, and the
companion pack for that game is offered in the app. The plan starts small, with **NES first, then Sega Genesis**. The
other systems come back one at a time, once the app works.

**One app, not one per system.**
- The library, saves, pack loader, catalog, cheats and RetroAchievements are the same for every system. Two apps would
  mean building and updating two of each.
- Each system's emulator is already its own library file, loaded only when one of its games starts. Adding Genesis
  later means adding one file to the same app, not making a new one.
- So the first release is the app with NES only, and Genesis is added to it afterwards.

It takes the best of both projects:

- **From Retro-Companions:**
  - more systems than GBA (GBADuo plays GBA, GB and GBC only);
  - the Retroid Pocket 5 swipe-in page and the Duo's second screen;
  - Android 7+;
  - HTML, CSS and JS pages with live memory reading.
- **From GBADuo** (khumam/gba-duo, read for ideas only):
  - a ROM-folder library;
  - packs as zips, downloaded inside the app from a catalog;
  - a save folder you can sync;
  - pages that open on their own;
  - a preview of a pack's pages without a device.

The existing per-series APKs stay up and keep working. Nothing is taken down.

## Status

- **Step 1 (app shell, NES only): built, version 0.1 test build, not yet tested on a handheld.** The app lives in
  `app/` and builds with `tools/build_app.sh`:
  - `LibraryActivity` (the launcher) lists the ROM folder through the Storage Access Framework, fetches box art, and
    starts `LinkActivity` with the picked game copied into the app's storage. `Pack.library` (`"library": true` in
    `app/pack.json`) is how the shared Java code tells the one app from a per-series one.
  - `Folders` copies battery saves and states between the app's storage and the save folder (newer copy wins at game start).
  - `Cheats` keeps typed codes per game; the companion page's ⚙ → CHEATS shows them (only in the one app).
  - `tests/library_preview.js` shows the library and the CHEATS screen in a desktop browser; `tests/probe.c` has a `cheat`
    command for checking codes against a core.

- **Step 2 (pack loader): built, version 0.2 test build, not yet tested on a handheld.**
  - `Packs` finds the pack for the game (downloaded ones in `files/packs/ID` first, then built-in `assets/packs/ID`).
  - `LinkActivity.serve` serves the page from `https://appassets.androidplatform.net`: `/app/` the page, `/pack/` the
    pack's files, and `/ra/` RetroAchievements badges, which the app fetches itself. Every other request gets a 403, no
    link navigates, and each answer carries a CSP allowing only this origin. The file access settings are off.
  - `app/packworker.js` runs the pack in a Web Worker without network or storage functions.
  - `app/packhost.js` hands the worker a copy of memory each tick, cleans the HTML it returns, and passes on clicks,
    settings and allowed writes. It stops a pack that hangs.
  - Writes are checked again in Java: `writesMemory`, the player's yes (asked once), 256 bytes, inside RAM.
  - packs/mm (Mega Man 1-6) and the NES game of packs/ff (Final Fantasy) are built in, unchanged apart from `id` and `tickHz`.
  - The CSP can't stop WebRTC, but WebRTC isn't available in workers, and no pack code runs in the page. "Pages don't get
    the app's internet permission" can't be done per WebView on Android, so it is met by the layers above.

- **Step 3 (cheat files): built, version 0.3 test build, not yet tested on a handheld.**
  - `Cheats.parseCht` reads RetroArch `.cht` files (up to 2000 cheats, files up to 1 MB). Game Genie codes may be
    written with a hyphen (`AAEA-ULPA`). Cheats in RetroArch's own format (`handler = 1`) become raw codes when they
    simply set an 8- or 16-bit value in RAM or cart RAM. Other kinds are listed as not supported, with the reason.
  - When a game starts, `cheats/<ROM name>.cht` in the ROM folder is found by itself (the name is matched without
    regard to case). ⚙ → CHEATS → LOAD A CHEAT FILE picks one from anywhere; that choice then sticks for the game.
  - Each cheat has an on/off switch, kept per game. The file's own `cheatN_enable` sets the switches when a file is first
    loaded for the game (or a file with another name replaces it). REMOVE FILE forgets it, and the ROM-folder file is then not loaded again by itself.
  - The file is copied into the app's settings, so it keeps working if the ROM folder goes away.

- **Step 4 (catalog): built, version 0.4 test build, not yet tested on a handheld; the release is drafted, not published.**
  - `catalog.json` (repo root, read from `main`) lists each pack with its version, games (by CRC32), zip URL, size and
    sha256, and the oldest app version that may install it. `tools/catalog.sh TAG ID...` builds the zips
    (`out/packs/pack-ID-VERSION.zip`, the same bytes every time) and writes their entries.
  - After 0.8, new pack versions go to one standing release, `packs`, so a pack update needs no app release; zips are
    only added to it, never replaced. The zips from the 0.6 and 0.7 releases moved there unchanged; Spyro 0.1 stays on
    the 0.8 release until its next version.
  - `Catalog` reads the catalog over HTTPS (at most 256 KB) and drops any entry whose zip isn't under this repo's
    releases. A zip (at most 8 MB) must have the catalog's size and sha256 before it is opened. It is unpacked into a
    new folder: every name must be a plain path inside the pack (no `..`, no absolute paths, no backslashes, no
    duplicates), with at most 400 files, 8 MB a file and 24 MB in all; its `pack.json` must give the catalog's id and
    version. Only then does it replace `files/packs/ID`.
  - Library → SETTINGS → PACKS lists built-in, downloaded and catalog packs with INSTALL, UPDATE and REMOVE, and each
    pack's write permission. The catalog is read once a day when the library opens (can be switched off) or with LOOK
    FOR PACKS NOW. The library says when an update is waiting.
  - A downloaded pack plays instead of the built-in one with the same id, unless the app has a newer one built in.
  - A game with no pack whose game is in the catalog offers INSTALL on its GAME page; once installed the pack opens
    there by itself. Packs still open by themselves when a game starts.
  - The first catalog has mm and ff at the versions built in. 0.4 was not released in the end: the first release is
    0.6 (below), and the catalog now points at `retro-companions-v0.6`.

- **Step 5 (Genesis core): clownmdemu chosen and added, version 0.5 test build, not yet tested on a handheld.**
  - The test (on this build machine, a 4-core 2.1 GHz x86-64; the RP5 run is still to be done):
    - clownmdemu (Clownacy/clownmdemu-libretro at `a4e557c`, unmodified) builds from one `unity.c` in about 16 s.
      The arm64 core is 820 KB. On a hand-made test ROM it ran at 670–1070 frames a second on one core, 11–18 times
      full speed. Work RAM, the picture, pokes, cheats and save states all checked out.
    - BlastEm's libretro build has no arm64 code generator, so on the RP5 it would use its generated interpreter: a
      56 MB C file for the 68000 alone. With link-time optimisation the build did not finish in 25 minutes; without it,
      it took 11 minutes on 4 cores, and the library is 34 MB and also carries BlastEm's networking code. Built that
      way it passed the same tests but ran the test ROM at 561 frames a second against clownmdemu's 978 on the same
      run (9.4 and 16.3 times full speed).
    - Both keep work RAM in `retro_get_memory_data(RETRO_MEMORY_SYSTEM_RAM)` as 64 KB of 16-bit words in the host's byte
      order, so on the RP5 (little-endian) each pair of bytes is swapped.
  - The app turns this round: in a pack, offset `a` of Genesis memory is the byte at `0xFF0000 + a`, as the 68000 sees
    it, and `mem.u16`/`mem.u32` read big-endian. Typed pokes and RAM cheats use the same order. RetroAchievements reads
    the core's raw layout (as Genesis Plus GX does in RetroArch), so its address for the same byte is `a ^ 1`; `ra.c`
    does this, and maps cart RAM to `0x10000`.
  - Fixes in the frontend that clownmdemu needed: `retro_get_system_av_info` is called after `retro_load_game` (the
    core sets up its video there), and the core gets a 0RGB1555 frame buffer of ours
    (`GET_CURRENT_SOFTWARE_FRAMEBUFFER`) because it draws its first lines in that format.
  - The core mixes sound at about 224 kHz, which Android's `AudioTrack` refuses. `AudioOut` now averages groups of 4
    samples and plays at 48 kHz.
  - Games are `.md`, `.gen` and `.bin` (a `.bin` with a `.cue` beside it is a CD image and is skipped). A ROM must have
    `SEGA` at 0x100; interleaved `.smd` dumps must be converted first. Packs match Genesis games by the serial in the
    header (0x180) or by CRC32 of the whole file.
  - Cheats: Game Genie (`ABCD-EFGH`) and Action Replay (`FF0010:09` writes a byte, `FF0010:0009` a word). `.cht`
    files are still NES-only.
  - Buttons: RetroPad Y/B/A are Genesis A/B/C, X is Y, L1 is X, R1 is Z, SELECT is MODE. The "label" button swap is
    off on Genesis.
  - No Genesis pack yet: that is step 6.

- **Step 6 (first Genesis pack): Shining Force I and II, built into version 0.6 (test build, not yet tested on a
  handheld or against the real games).**
  - `packs/sf` (id `sf`, version 0.1) plays Shining Force (serial `GM MK-1312 -00`) and Shining Force II
    (`GM MK-1315 -00`), USA. It reads memory only (`writesMemory` false), twice a second.
  - FORCE: everyone who has joined, with class, level, HP, MP and status effects; tap for ATT/DEF/AGI/MOV, EXP, items
    (equipped, broken) and magic with levels. A filter shows only the battle party. The top card has the chapter
    (SF1) or play time (SF2) and gold. ITEMS: gold, what each member holds, SF2's caravan, and the Deals stock.
  - Addresses come from the Shining Force Central disassemblies, as facts only (SF2DISASM is CC BY-NC 4.0, SF1DISASM
    has no licence). Names of items, classes and spells are read from the player's ROM, from the USA ROM's tables;
    another revision gets numbers and a note instead of wrong names. Details: `packs/sf/RAM.md`.
  - There was no ROM to test with: `tests/sf_fixture.py` writes RAM and a stand-in ROM from the documented layout, and
    `tests/pack_preview.js` (now with `--rom` and `--tap`) shows both games' pages from them. The check on real games is
    listed in `packs/sf/RAM.md`.
  - Released with the app as `retro-companions-v0.6`, the first Retro Companions release: the APK and the ff, mm and
    sf pack zips are on it, and `catalog.json` lists all three there (`tools/catalog.sh retro-companions-v0.6 ff mm sf`).
  - The app's own icon (0.6 on) is an AI-generated image supplied by the project owner (`app/res/`).

- **Step 7 (SNES, GBA, DS back): built into version 0.7 (test build, checked on a computer, not yet on a handheld).
  PS1 waits for its core.**
  - The library lists `.sfc`/`.smc` (SNES), `.gba` and `.nds` too, with box art from the matching libretro-thumbnails
    folders. A SNES copier header (a file 512 bytes past a whole KB) is dropped as the ROM is copied. The copy in
    `files/play` is kept with a note of where it came from (place, size, time), so the same game is not copied again:
    DS ROMs can be 512 MB. Big copies show a percentage.
  - What the app knows about a ROM is `Rom.Facts`: the CRC32 (NES without the iNES header, SNES without a copier
    header), the Genesis serial, the GBA/DS game code, and the header titles (SNES: the LoROM and HiROM places, the one
    whose checksum adds up first, each with its region byte). `Packs.plays` uses the same rules as the per-series
    apps: SNES by `header` and, if given, `region`; GBA and DS by `code` and, if given, `header`; NES by `crc32`;
    Genesis by `serial`; `crc32` matches on any system. `catalog.json` and `tools/catalog.sh` carry these fields too.
    The 0.6 app reads the new catalog and simply skips systems it doesn't have.
  - Cheats: SNES Game Genie (`DD32-6DAD`) and Pro Action Replay (`7E0DCF0F`, or `7E0DCF:0F`); GBA GameShark, Action
    Replay and CodeBreaker; DS Action Replay. mGBA and melonDS need a code's lines together, so on those systems
    `l2_set_cheats` hands each cheat over whole. melonDS's libretro port runs a code only when it is set, so the
    frontend sets the DS cheats again after every frame. A DS cheat may have at most 64 lines (melonDS keeps 128 words
    without checking). Checked on the desktop with hand-made GBA and DS test ROMs.
  - Pack host: DS main RAM is 4 MB, too much to copy every tick. The worker notes the 4 KB pages a pack reads and the
    next tick copies only those (`Native.memPagesB64`; at most 256 pages); the whole of it is copied once at the start.
    A page read for the first time shows a tick late. A pack with `"rom": "all"` gets the whole ROM, up to 32 MB, in
    1 MB parts (`Native.romPartB64`); others still get the first 4 MB.
  - Ported, with `id`, `about`, `tickHz` and `writesMemory` (all false) added to their `pack.json`: mmx (Mega Man X1-X3),
    mmbn (all ten Battle Network games; `"rom": "all"`, since chip names are read from as far as 7 MB in), ff (now all
    nine games), castlevania (three GBA, three DS) and gs (two GBA, one DS). Their code is unchanged apart from mmbn
    reading the ROM through `SHELL.rom`. Each runs in the worker without errors in `tests/pack_preview.js`, which now
    knows every system's memory size, the DS page copies and `"rom": "all"`.
  - The per-series APKs still build from the same folders, but get no new versions from here on.
  - For the release `retro-companions-v0.7`: the APK, and the zips of mmx, mmbn, castlevania and gs
    (`tools/catalog.sh retro-companions-v0.7 mmx mmbn castlevania gs`, needing app 0.7). ff, mm and sf stay at their
    `retro-companions-v0.6` zips, so the 0.6 app keeps them.

## What a pack is

A pack is a zip, with `pack.json` at its root:

```
my-pack/
  pack.json          id, name, version, system, games (by hash or header code), tickHz, writesMemory
  page.html          the companion page (or reuse the shared page and give only data.js + style.css)
  style.css
  game.js            update(mem, rom) → the values to show; may return { page: "..." } to switch page
  data.js            names, addresses, item lists
  preview.json       sample values for the browser preview (left out of the zip)
  res/               icons and pictures (no ROM data)
```

- **The language stays JS**, not GBADuo's Lua. Lua's real advantage is that it starts with no network or file access;
  the rules under "Downloaded packs are untrusted" below give our JS packs the same limits. All 7 of our packs are already JS and HTML, and a page can be checked in
  any desktop browser with `preview.json`, so we don't need a separate simulator.
- **Games are matched without a ROM serial where the system has none.**
  - NES has no serial, so packs match on the CRC32 of the ROM with its 16-byte iNES header removed (the No-Intro hash).
  - Genesis has a serial in its header (`GM 00001009-00` at 0x180) and a checksum. Packs match on the serial, and
    optionally the CRC32.
  - SNES matches on the header title and region; GBA keeps its 4-letter code, and DS keeps its game code (each with the
    header title if the pack gives one).
- **The app runs `update()` at `tickHz`** and passes it read-only memory views (`mem.u8/u16/u32`, `rom.u8...`).
  - Writing to game memory is allowed only if the pack declares `writesMemory`, and you agree once per pack.
- **Built-in and downloaded packs:**
  - The app ships with the first packs inside it, so it works offline.
  - Other packs come from `catalog.json` in this repo. Each zip is attached to a GitHub release and checked against its
    sha256 before it is installed.

### Downloaded packs are untrusted

A pack from the catalog may come from anyone, so the app limits what it can do:

- **No network.** The pack's page can't load or send anything outside its own zip.
  - Pages are served from a local address that only maps to the pack's files.
  - Every other request is refused, and a Content-Security-Policy says the same.
  - Pages don't get the app's internet permission.
- **Read-only memory.** Once per tick, the app hands `update()` a copy of the game's memory (one handover, not one
  call per byte). The page never holds the emulator's own memory.
- **Writing to the game** is possible only through one call, and only if `pack.json` declares `writesMemory`:
  - you agree once per pack, and the pack screen shows that it can write;
  - each write is limited in size and to the system's RAM.
- **A small bridge.** The page gets only what a companion needs: memory, the ROM header, its own saved settings,
  switching pages and writes as above. It gets no file paths, no settings of other packs and no RetroAchievements login.
- **Checked downloads.**
  - Each zip must match the sha256 in the catalog before it is installed.
  - It is unpacked only into the pack's own folder (no `..` paths, no links).
  - Size limits apply.
- **Built-in packs** follow the same rules, so a pack behaves the same whether it shipped with the app or was
  downloaded.

## The app

| Part | First version |
|---|---|
| Library | You pick a ROM folder once (Storage Access Framework; works on Android 7). Games are listed by system. Box art comes from libretro-thumbnails when online (no API key needed). |
| Emulation | The same libretro host as now (dlopen per core). Save states, fast-forward and RetroAchievements (rcheevos supports NES and Genesis). |
| Saves | Battery saves and states go in a folder you choose, so Syncthing or similar can sync them between devices. |
| Screens | Duo: the page on the bottom screen (Presentation), as now. RP5 and other single screens: swipe from the left edge or press R3, as now. Also tested on an AYN Thor if someone has one. |
| Packs | A pack screen with installed packs, updates and the catalog. When a game starts, the matching pack opens. If there is none, the page says so and links to the template. |
| Cheats | Type codes, or load a cheat file (below). |
| Settings | Controls, video scale, ROM and save folders. Shaders come later. |

Java package `com.plasmomage.mmxcompanion` stays (the JNI names depend on it). The application id becomes new
(e.g. `com.plasmomage.retrocompanions`), so the app installs next to the old ones.

## Cheats

The shared base already has cheat codes: `Native.setCheats` hands them to the core (`retro_cheat_set`), and once a cheat
is used, achievements stay off until the game is started again, including from a save state made while cheating. The
one-app version adds **cheat files**:

- **Format.** RetroArch's `.cht` files:
  - `cheats = N`, then `cheat0_desc`, `cheat0_code` and `cheat0_enable` for each cheat.
  - Codes joined with `+` are one cheat.
  - Files in this format are easy to find, and you can write your own.
- **Loading a file.** You pick one with the system file picker, or put it in `<ROM folder>/cheats/` with the same name
  as the ROM (`Mega Man 2 (USA).cht`), where it is found by itself.
- **The cheat page.** Each cheat in the file is listed by its description with an on/off switch. Your switches are
  remembered per game, and you can still type a code by hand.
- **What the NES core reads** (FCEUmm): Game Genie codes (6 or 8 letters) and raw `AAAA:VV` / `AAAA?CC:VV` codes.
  - Lines it can't read are shown as "not supported" instead of failing.
  - Genesis codes are handled the same way once that core is added.
- **No cheat files in the repo or the app.** They are often copied from other sites without a licence.
- **Two effects to know:**
  - Achievements stay off once a cheat is used, as now.
  - A cheat can change what a pack shows, e.g. lives stuck at 9.

## Cores for NES and Genesis

| System | Core | Licence | Notes |
|---|---|---|---|
| NES | FCEUmm | GPL-2.0+ | Already in the shared base. |
| Genesis | **clownmdemu** (libretro) | AGPL-3.0 | Portable C, so it should build for arm64. It can be combined with our GPL-3.0 app (GPL-3.0 section 13). Mega Drive and Genesis only, which suits a start. |
| Genesis | BlastEm (libretro) | GPL-3.0 | The best licence fit. Check that it builds and runs fast enough on arm64 before choosing it. |
| Genesis | ~~Genesis Plus GX~~, ~~PicoDrive~~ | non-commercial licences | **Can't be used.** They are the usual picks, but their licences forbid commercial use and aren't GPL-compatible, so they can't ship in a GPL-3.0 app. |

Before Genesis is added, test clownmdemu and BlastEm on the RP5: which one builds, keeps full speed and lets us read work
RAM (0xFF0000–0xFFFFFF) through `retro_get_memory_data`. Pick the winner and write it into `licenses/README.md`.

**Result (step 5): clownmdemu.** It builds in seconds, is small, is fast without a code generator and exposes work RAM.
See the step 5 status above.

## Order

**NES first:**

1. **App shell, NES only:** library, playing, saves, save states, RetroAchievements, typed cheat codes.
2. **Pack loader:** the new `pack.json`, `update()` at `tickHz`, the swipe-in and second-screen page, and the
   untrusted-pack rules.
   - Port **packs/mm** (Mega Man 1–6, live) as the first pack. It already reads memory live, so it proves the loader.
   - Then port the NES part of packs/ff (Final Fantasy).
3. **Cheat files:** `.cht` loading and the cheat page.
4. **Catalog:** `catalog.json`, zips on releases, in-app install and update, and auto-opening pages.
   - Release this as the first version of the app.

**Then Genesis:**

5. **Genesis core test** (above), then add the core to the app.
6. **First Genesis pack.** You pick the games. Good first picks: Sonic 1–3, Phantasy Star II–IV, Shining Force I–II,
   Streets of Rage. Their memory maps are well documented.

**Then the rest:**

7. **Bring the other systems back:** SNES (bsnes: MMX, FF SNES), GBA (mGBA: MMBN, Castlevania, FF Advance, Golden Sun),
   DS (melonDS), then PS1 when that core is built. Each comes back with its packs ported.
   - At that point the old per-series APKs can stop getting new versions. (Done in 0.7, apart from PS1.)
   - PS1 (0.8): PCSX ReARMed with its HLE BIOS; .chd, .cue/.bin and .pbp discs, copied into the app before play; games
     matched by the serial the core reads from SYSTEM.CNF; 2 MB of main RAM for packs; GameShark cheats. Step 8
     added multi-disc games, an optional BIOS file and RetroAchievements for .chd (not .pbp). The first PS1 pack is Spyro (all three games); then Crash (all three; Crash 2 mapped on its disc; Resident Evil waits for a
     checked, licensed memory map).

**After step 7:** more PS1 series, and PSP, Nintendo 64 and Dreamcast: [PLAN_MORE_SYSTEMS.md](PLAN_MORE_SYSTEMS.md)
(steps 8–12).

## Not in the first version

- Slang shaders, cover scraping from SteamGridDB (needs an API key), and a Wide view. They may come later.
- Running GBADuo's Lua packs. It would mean embedding Lua and rebuilding their `layout.json` renderer. Their packs repo
  also has no licence, so we couldn't ship their packs anyway.
