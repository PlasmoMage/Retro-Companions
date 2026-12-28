# Kirby

Part of [Retro Companions](../../README.md). Game pack: this folder. It is the pack of **Kirby Companion** (the
franchise app, `franchises/kirby.json`, first in 0.1).

**Kirby Companion 0.4**: [download Kirby-Companion-0.4.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/kirby-companion/Kirby-Companion-0.4.apk) (also in `downloads/kirby-companion/`). Android 7.0 or newer, arm64.

A companion for twelve Kirby games (USA). Kirby Companion also has the [kcl](../kcl/README.md) pack: albums ticked by
hand for nine Kirby games the app doesn't play (GameCube, Wii, Wii U, 3DS, Switch).

| Game | System | Read live | Ticked by hand |
|---|---|---|---|
| Kirby's Dream Land 3 | SNES | read live: the file's percentage, the 30 Heart Stars stage by stage, the levels open and the bosses beaten | the bosses, the six animal friends |
| Kirby: Nightmare in Dream Land | GBA | read live (from 0.2): the open file's percentage, the stages cleared level by level in the Normal game and in the Extra game, the Extra game's percentage | the bosses, the Extra game, the sub-games (with Boss Endurance and Meta Knightmare) |
| Kirby 64: The Crystal Shards | N64 | read live (from 0.3): the open file's percentage, the Crystal Shards stage by stage in each level, the level reached | the bosses, the three sub-games |
| Kirby & The Amazing Mirror | GBA | tips (from 0.2) | the nine areas, the eight mirror shards, the final battles, the sub-games |
| Kirby Super Star | SNES | tips | the seven games and two sub-games cleared, the Great Cave Offensive's four areas, the final bosses |
| Kirby's Adventure | NES | tips | the seven levels and the Fountain of Dreams, the eight bosses |
| Kirby's Dream Land | Game Boy | tips | the five stages and bosses, the Extra Game |
| Kirby's Dream Land 2 | Game Boy | tips | the seven levels, the seven Rainbow Drops, the three animal friends, the final battle |
| Kirby: Canvas Curse | DS | tips (from 0.3) | the story, the two Rainbow Run modes |
| Kirby: Squeak Squad | DS | tips (from 0.3) | the eight levels, the final battle |
| Kirby Super Star Ultra | DS | tips (from 0.3) | the eleven games cleared, the three sub-games |
| Kirby Mass Attack | DS | tips (from 0.3) | the five levels, the final battle |

Each game has tips, written by hand.

## The sticker album (from 0.4)

From 0.4 every game's page is a sticker album, in four tabs (`album.js`, shared with the kcl pack):

- **ALBUM**: the game's sets (Heart Stars, Crystal Shards, levels, bosses, friends...) as tabs, each a page of sticker
  slots. Tap a slot to see it big on the right-hand page, with how many of the set you have. What is read live is
  stuck in from the save; the rest you stick in (or peel off) yourself.
- **WORLDS**: the game's levels as postcards along a dotted route, with how many stages are cleared; tap one for its
  stages, a stage for its postcard and the notebook of what there is to do there.
- **MISSING**: the silhouettes of every sticker you don't have yet, set by set, with hints where one is written.
- **PROGRESS**: a ring with the game's own percentage where it is read live (else the album's), each set's meter, and
  the tips.

The stickers are drawn from plain shapes (`tools/kirby_stickers.py` writes them into `style.css` as small SVGs): stars,
hearts, shards, crowns, flags and so on, no character art. The album suits the app's Sticker Album theme (the default
from 0.4), and every other theme can show it too.

## Screenshots

<p align="center">
  <img src="docs/screenshots/dream-land-3.png" width="32%" alt="Kirby's Dream Land 3: the Grass Land panel of a 100% file; ALBUM with the Heart Stars set, 30 of 30 stuck in">
  <img src="docs/screenshots/dream-land-3-iceberg.png" width="32%" alt="Kirby's Dream Land 3: the Iceberg panel of a 45% file; WORLDS with the six levels as postcards and Iceberg picked">
  <img src="docs/screenshots/super-star.png" width="32%" alt="Kirby Super Star: the main menu; ALBUM with Spring Breeze stuck in by hand">
</p>
<p align="center">
  <img src="docs/screenshots/nightmare.png" width="32%" alt="Kirby: Nightmare in Dream Land: Vegetable Valley's hub after clearing stage 1-1 in a new file; WORLDS with Vegetable Valley's stage 1 cleared">
  <img src="docs/screenshots/nightmare-100.png" width="32%" alt="Kirby: Nightmare in Dream Land: Orange Ocean's hub in a 100% file; PROGRESS with the game's own 100% and every set's meter">
  <img src="docs/screenshots/amazing-mirror.png" width="32%" alt="Kirby & The Amazing Mirror: the four Kirbys at the start; MISSING with the silhouettes and Moonlight Mansion picked">
</p>
<p align="center">
  <img src="docs/screenshots/adventure.png" width="32%" alt="Kirby's Adventure: Vegetable Valley's hub; WORLDS with Vegetable Valley ticked in its notebook">
  <img src="docs/screenshots/dream-land.png" width="32%" alt="Kirby's Dream Land: Green Greens; PROGRESS with the album's ring">
  <img src="docs/screenshots/dream-land-2.png" width="32%" alt="Kirby's Dream Land 2: the level map; MISSING with hints shown">
</p>
<p align="center">
  <img src="docs/screenshots/kirby-64.png" width="32%" alt="Kirby 64: The Crystal Shards: Pop Star's title card in a 100% file; ALBUM with the Crystal Shards set, 22 of 22 stages complete, Pop Star 2 picked">
</p>

On a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo), Sticker Album theme. The game
frames are real frames from the app's emulators (bsnes, FCEUmm, SameBoy, mGBA, Mupen64Plus-Next) run by `tests/probe.c`, and the pages are this
pack rendered by `tests/pack_preview.js`; Dream Land 3's, Nightmare in Dream Land's and Kirby 64's from the same moment's memory, of saves the user supplied (and, for stage 1-1, of a new file played with the probe).
Composed by `tests/dual_screenshot.py`, not photographed on a device. On two screens a DS game takes both of them, so
the DS games have no screenshot here: their page shows on a one-screen phone, under the game.

## Memory

[RAM.md](RAM.md) lists every address and how it was checked. All were found with `tests/probe.c`; no map was copied.
Kirby's Dream Land 3 keeps its progress in its SA-1 cartridge's battery RAM: from Kirby Companion 0.1 the app reads
cartridge RAM at 0x20000 in the SNES's address space, as RetroAchievements lays it out (`native/l2core.c`).

## Not done yet

- Kirby Super Star, Kirby's Adventure and Kirby's Dream Land 2 are not read live: no save with progress could be
  found for them, and the probe can't play far enough to make one. RAM.md has what was found so far. Their progress is
  stuck in by hand in the album.
- Kirby & The Amazing Mirror is not read live: no save was available.
- The four DS games are not read live: no saves were available, and their files start locked, so the probe can't reach
  far enough to map them. Their lists were written by hand from what the games show and are kept short.
- Kirby 64: which bosses are beaten and the friends' and sub-games' records are not read (the save's other bytes are
  not mapped yet), nor the Crystal Shards of Dark Star's stages.
- Nightmare in Dream Land: the bosses, big switches and the modes opened are not read; which of each level's stage entries is the boss's door is not known, so the page just numbers them.
- Kirby's Dream Land 3: which stages are cleared (as opposed to their Heart Stars) is not read.
- Kirby's Dream Land keeps no save, so there is nothing to read between sessions; its run is ticked by hand.

Fan-made and not affiliated with Nintendo or HAL Laboratory. No game files are included: you use your own.
