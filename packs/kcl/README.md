# Kirby Checklists (no ROM)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Kirby Companion, the Kirby franchise
app (first in 0.4). It has no app of its own.

Sticker albums for the Kirby games the app doesn't play, for use beside a console: **Kirby Air Ride** (GameCube),
**Kirby's Epic Yarn** and **Kirby's Return to Dream Land** (Wii), **Kirby: Triple Deluxe** and **Kirby: Planet
Robobot** (3DS), **Kirby and the Rainbow Curse** (Wii U), and **Kirby Star Allies**, **Kirby and the Forgotten Land**
and **Kirby's Return to Dream Land Deluxe** (Switch). They are checklist games (`"system": "checklist"`, see
[docs/TEMPLATE.md](../../docs/TEMPLATE.md#checklist-games-no-rom)): the library lists them under "Checklists, no ROM
needed". Nothing is read live; every sticker is stuck in by hand, and the ticks are kept per game. These systems are
not emulated, and that is not planned.

The pages are the same sticker album as the [kirby](../kirby/README.md) pack's: COLLECTION, WORLDS, MISSING and
COMPLETION. `album.js` and the album's CSS are kept in `packs/kirby` and copied here by `tools/kirby_stickers.py`.

## Screenshots
<p align="center">
  <img src="docs/screenshots/forgotten-land.png" width="45%" alt="Kirby and the Forgotten Land: the COLLECTION page, the seven worlds as sleeves, Natural Plains stuck in">
  <img src="docs/screenshots/forgotten-land-worlds.png" width="45%" alt="Kirby and the Forgotten Land: the WORLDS page, the worlds as postcards along a dotted route">
</p>

The pages as `tests/pack_preview.js` renders them (`PREVIEW_SCALE=2`, 620x540, the Sticker Album theme, the app's
theme). There is no game frame: these games are not emulated.

## What works now
- **Air Ride:** the nine Air Ride courses, the three modes, the two legendary machines.
- **Return to Dream Land** and **Deluxe:** the seven levels, the five Super Abilities, the final battle, the modes after
  the story (with Deluxe's Magolor Epilogue).
- **Triple Deluxe** and **Planet Robobot:** the six levels each, the final battle, the other modes.
- **Star Allies:** the story, the final battle, the other modes and sub-games.
- **Forgotten Land:** the seven worlds, the final battle, Forgo Dreams.
- **Epic Yarn** and **Rainbow Curse:** short for now (the final battle; the three transformations and the two modes),
  with tips.

Every list was written by hand from what I know of the games, and kept to what I'm sure of; nothing was copied from
the games, guides or wikis.

## Not done yet
- Epic Yarn and Rainbow Curse have short lists: their worlds' names are to be checked on the games' own screens first.
- Stage-by-stage lists (each stage's collectibles, such as Forgotten Land's Waddle Dees or Triple Deluxe's Sun Stones)
  are not written: I don't know every stage's name and count for sure.

Fan-made and not affiliated with Nintendo or HAL Laboratory. No game files are included.
