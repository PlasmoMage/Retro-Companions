# Kirby

Part of [Retro Companions](../../README.md). Game pack: this folder. It is the pack of **Kirby Companion** (the
franchise app, `franchises/kirby.json`, first in 0.1).

**Kirby Companion 0.1**: [download Kirby-Companion-0.1.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/kirby-companion/Kirby-Companion-0.1.apk) (also in `downloads/kirby-companion/`). Android 7.0 or newer, arm64.

A companion for five Kirby games (USA):

| Game | System | STATUS | CHECKLIST (ticked by hand) |
|---|---|---|---|
| Kirby's Dream Land 3 | SNES | read live: the file's percentage, the 30 Heart Stars stage by stage, the levels open and the bosses beaten | the bosses, the six animal friends |
| Kirby Super Star | SNES | tips | the seven games and two sub-games cleared, the Great Cave Offensive's four areas, the final bosses |
| Kirby's Adventure | NES | tips | the seven levels and the Fountain of Dreams, the eight bosses |
| Kirby's Dream Land | Game Boy | tips | the five stages and bosses, the Extra Game |
| Kirby's Dream Land 2 | Game Boy | tips | the seven levels, the seven Rainbow Drops, the three animal friends, the final battle |

Each game has tips, written by hand.

## Screenshots

<p align="center">
  <img src="docs/screenshots/dream-land-3.png" width="32%" alt="Kirby's Dream Land 3: the Grass Land panel of a 100% file; STATUS with 100 %, 30 of 30 Heart Stars, six levels open and every stage lit">
  <img src="docs/screenshots/dream-land-3-iceberg.png" width="32%" alt="Kirby's Dream Land 3: the Iceberg panel of a 45% file; STATUS with 45 %, no Heart Stars yet and five levels open">
  <img src="docs/screenshots/super-star.png" width="32%" alt="Kirby Super Star: the main menu; the CHECKLIST with Spring Breeze ticked">
</p>
<p align="center">
  <img src="docs/screenshots/adventure.png" width="32%" alt="Kirby's Adventure: Vegetable Valley's hub; the CHECKLIST of levels and bosses">
  <img src="docs/screenshots/dream-land.png" width="32%" alt="Kirby's Dream Land: Green Greens; the CHECKLIST of stages and bosses">
  <img src="docs/screenshots/dream-land-2.png" width="32%" alt="Kirby's Dream Land 2: the level map; the CHECKLIST of levels and Rainbow Drops">
</p>

On a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo), Retro Pixel theme. The game
frames are real frames from the app's emulators (bsnes, FCEUmm, SameBoy) run by `tests/probe.c`, and the pages are this
pack rendered by `tests/pack_preview.js`; Dream Land 3's from the same moment's memory, of a save the user supplied.
Composed by `tests/dual_screenshot.py`, not photographed on a device.

## Memory

[RAM.md](RAM.md) lists every address and how it was checked. All were found with `tests/probe.c`; no map was copied.
Kirby's Dream Land 3 keeps its progress in its SA-1 cartridge's battery RAM: from Kirby Companion 0.1 the app reads
cartridge RAM at 0x20000 in the SNES's address space, as RetroAchievements lays it out (`native/l2core.c`).

## Not done yet

- Kirby Super Star, Kirby's Adventure and Kirby's Dream Land 2 are not read live: no save with progress could be
  found for them, and the probe can't play far enough to make one. RAM.md has what was found so far. Their progress is
  ticked by hand on the CHECKLIST page.
- Kirby's Dream Land 3: which stages are cleared (as opposed to their Heart Stars) is not read.
- Kirby's Dream Land keeps no save, so there is nothing to read between sessions; its run is ticked by hand.

Fan-made and not affiliated with Nintendo or HAL Laboratory. No game files are included: you use your own.
