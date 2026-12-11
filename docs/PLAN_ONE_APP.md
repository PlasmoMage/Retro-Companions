# Plan: one app for every system, with packs you download

Goal: one **Retro Companions** app instead of one APK per series. Pick a game from your ROM folder, play it, and the
companion pack for that game is offered in the app. The plan starts small, with **NES and Sega Genesis**. The other
systems come back one at a time, once the app works.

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

- **The language stays JS**, not GBADuo's Lua. All 7 of our packs are already JS and HTML, and a page can be checked in
  any desktop browser with `preview.json`, so we don't need a separate simulator.
- **Games are matched without a ROM serial where the system has none.**
  - NES has no serial, so packs match on the CRC32 of the ROM with its 16-byte iNES header removed (the No-Intro hash).
  - Genesis has a serial in its header (`GM 00001009-00` at 0x180) and a checksum. Packs match on the serial, and
    optionally the CRC32.
  - GBA keeps its 4-letter code, and DS keeps its game code.
- **The app runs `update()` at `tickHz`** and passes it read-only memory views (`mem.u8/u16/u32`, `rom.u8...`).
  - Writing to game memory is allowed only if the pack declares `writesMemory`, and you agree once per pack.
- **Built-in and downloaded packs:**
  - The app ships with the first packs inside it, so it works offline.
  - Other packs come from `catalog.json` in this repo. Each zip is attached to a GitHub release and checked against its
    sha256 before it is installed.

## The app

| Part | First version |
|---|---|
| Library | You pick a ROM folder once (Storage Access Framework; works on Android 7). Games are listed by system. Box art comes from libretro-thumbnails when online (no API key needed). |
| Emulation | The same libretro host as now (dlopen per core). Save states, fast-forward and RetroAchievements (rcheevos supports NES and Genesis). |
| Saves | Battery saves and states go in a folder you choose, so Syncthing or similar can sync them between devices. |
| Screens | Duo: the page on the bottom screen (Presentation), as now. RP5 and other single screens: swipe from the left edge or press R3, as now. Also tested on an AYN Thor if someone has one. |
| Packs | A pack screen with installed packs, updates and the catalog. When a game starts, the matching pack opens. If there is none, the page says so and links to the template. |
| Settings | Controls, video scale, ROM and save folders. Shaders come later. |

Java package `com.plasmomage.mmxcompanion` stays (the JNI names depend on it). The application id becomes new
(e.g. `com.plasmomage.retrocompanions`), so the app installs next to the old ones.

## Cores for NES and Genesis

| System | Core | Licence | Notes |
|---|---|---|---|
| NES | FCEUmm | GPL-2.0+ | Already in the shared base. |
| Genesis | **clownmdemu** (libretro) | AGPL-3.0 | Portable C, so it should build for arm64. It can be combined with our GPL-3.0 app (GPL-3.0 section 13). Mega Drive and Genesis only, which suits a start. |
| Genesis | BlastEm (libretro) | GPL-3.0 | The best licence fit. Check that it builds and runs fast enough on arm64 before choosing it. |
| Genesis | ~~Genesis Plus GX~~, ~~PicoDrive~~ | non-commercial licences | **Can't be used.** They are the usual picks, but their licences forbid commercial use and aren't GPL-compatible, so they can't ship in a GPL-3.0 app. |

Step one is a quick test of clownmdemu and BlastEm on the RP5: which one builds, keeps full speed and lets us read work
RAM (0xFF0000–0xFFFFFF) through `retro_get_memory_data`. Pick the winner and write it into `licenses/README.md`.

## Order

1. **Genesis core test** (above). It is the only real unknown.
2. **App shell:** library, NES and Genesis playing, saves, states and RetroAchievements. No packs yet.
3. **Pack loader:** the new `pack.json`, `update()` at `tickHz`, the swipe-in and second-screen page.
   - Port **packs/mm** (Mega Man 1–6, live) as the first pack. It already reads memory live, so it proves the loader.
   - Then port the NES part of packs/ff (Final Fantasy).
4. **First Genesis pack.** You pick the games. Good first picks: Sonic 1–3, Phantasy Star II–IV, Shining Force I–II,
   Streets of Rage. Their memory maps are well documented.
5. **Catalog:** `catalog.json`, zips on releases, in-app install and update, and auto-opening pages.
6. **Bring the other systems back:** SNES (bsnes: MMX, FF SNES), GBA (mGBA: MMBN, Castlevania, FF Advance, Golden Sun),
   DS (melonDS), then PS1 when that core is built. Each comes back with its packs ported.
   - At that point the old per-series APKs can stop getting new versions.

## Not in the first version

- Slang shaders, cover scraping from SteamGridDB (needs an API key), and a Wide view. They may come later.
- Running GBADuo's Lua packs. It would mean embedding Lua and rebuilding their `layout.json` renderer. Their packs repo
  also has no licence, so we couldn't ship their packs anyway.
