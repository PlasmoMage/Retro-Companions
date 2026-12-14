# Zelda GBC (pack)

Part of [Retro Companions](../../README.md). Game pack: this folder. In the one app (from 0.9) this pack is built in,
and the Zelda Companion franchise app (`franchises/zelda.json`) starts with it.

A companion for the three **Legend of Zelda** games on the Game Boy Color: **Link's Awakening DX**, **Oracle of Ages**
and **Oracle of Seasons**. It is the Zelda GBC Companion's page ([`apps/zelda-gbc`](../../apps/zelda-gbc/README.md))
moved into a pack, reading the same things live; the game runs on the one app's Game Boy core (SameBoy, the same
emulator the Zelda GBC Companion uses). The Zelda GBC Companion stays as it is until it is retired (plan step Z-4).

**Version 0.3** (the pack; the Zelda GBC Companion app was 0.2). Test build: the pages are checked on a computer, not yet
run with the games on a handheld (see [Checked](#checked)).

## Screenshots
<p align="center">
  <img src="docs/screenshots/links-awakening-dx.png" width="32%" alt="Link's Awakening DX on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/oracle-of-ages.png" width="32%" alt="Oracle of Ages on the top screen, its DUNGEONS page on the bottom">
  <img src="docs/screenshots/oracle-of-seasons.png" width="32%" alt="Oracle of Seasons on the top screen, its STATUS page on the bottom">
</p>

On a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo). The game frames are the Zelda
GBC Companion's (real frames from SameBoy, taken from its screenshots in `apps/zelda-gbc/docs/screenshots`). The pages
are this pack in the one app's page, run by `tests/pack_preview.js` from test memory made by `tests/fixture.py`, which
sets the save to what each frame shows (hearts, rupees, buttons, place). They are composed on a computer by
`tests/dual_screenshot.py`, not photographed on a device.

## Games
Matched by the cartridge header: the title and the four-letter game code (`docs/TEMPLATE.md`). Other languages keep
their data at other addresses, so the pages would read the wrong bytes: they are not matched, and play without a pack.

| Game | ROM | Header title, game code | Live page |
|---|---|---|---|
| Link's Awakening DX | USA/Europe, any revision (built against Rev 2) | `ZELDA`, `AZLE` | yes |
| Oracle of Ages | USA | `ZELDA NAYRU`, `AZ8E` | yes |
| Oracle of Seasons | USA | `ZELDA DIN`, `AZ7E` | yes |

## What the pages show
Bottom bar: **STATUS**, **DUNGEONS**, **QUESTS**. Everything is read from the game's memory while you play; the place
you are in shows in the top bar.

- **Link's Awakening DX**: hearts, rupees, what is on B and A, every item with its level and ammo, the five key items,
  ocarina songs, the eight instruments; per dungeon (and the Color Dungeon) the map, compass, stone beak, nightmare key,
  small keys and whether it is won; pieces of heart, Secret Seashells (and the L-2 sword), golden leaves, the photo album
  (all 12), the trading sequence, and who is following you. Memory map: [RAM_LA.md](RAM_LA.md).
- **Oracle of Ages / Seasons**: hearts, rupees, B and A, items with levels (sword, shield, bracelet or glove, switch hook,
  slingshot, boomerang, feather or cape), seeds and satchel size, harp tunes (Ages) or the rod's seasons (Seasons),
  key items you are carrying, the eight essences; per dungeon map, compass, boss key and small keys (Mermaid's Cave adds
  its present and past halves); pieces of heart, all 64 rings and the ring box, gasha seeds, ore chunks and golden
  beasts (Seasons), the trading sequence, deaths. Memory map: [RAM_ORACLES.md](RAM_ORACLES.md).

From the one app: save states, fast-forward, screen filters, RetroAchievements, Game Genie and GameShark codes, button
mapping. Colours are SameBoy's own correction for the Game Boy Color screen (its default); the Zelda GBC Companion's
choice of four colour modes is not in the one app.

## Files
- `pack.json`: the three games and the pack's settings. `data.js`: what each game keeps in memory and how it is read
  (moved from `apps/zelda-gbc/assets/games.js`; same addresses and names). `game.js`: the three pages. `style.css`:
  hearts, pills, dungeon cards.
- `data.js` keeps the Zelda GBC Companion's own offsets (work RAM bank n at n * 0x1000, high RAM at 0x8000) and turns
  each into the one app's Game Boy offset in `at()`: bank 0 at C000, bank 1 at D000, banks 2-7 at 10000, high RAM at
  FF80. That layout was checked with a test cartridge in the one app's core (`tools/build_native.sh host`, then
  `out/host/probe`).
- `tests/fixture.py` makes the test memory; `tests/dual_screenshot.py` the screenshots.

## Checked
- `node tests/pack_preview.js packs/zelda N FILE.ram OUT 620 540` for each game (1, 2, 3), with the memory from
  `python3 packs/zelda/tests/fixture.py OUT`: every page renders with no errors, no request leaves the page and nothing in
  the pack's HTML runs as script.
- Not run against the games in this app: no Zelda ROM was at hand. The addresses are unchanged from the Zelda GBC
  Companion, where they were checked in play; the change of layout between the two apps was checked with a test cartridge.

## Sources
- Addresses from the community disassemblies [LADX-Disassembly](https://github.com/zladx/LADX-Disassembly) and
  [oracles-disasm](https://github.com/Stewmath/oracles-disasm), which rebuild these ROMs byte for byte, checked against
  the running games when the Zelda GBC Companion was made. Neither states a licence: only facts are used (addresses and
  bit layouts), no code or text is copied, as for the Shining Force pack.
- Names, tips and the dungeon tables written by hand. Nothing from the games ships: you use your own ROMs.

Fan-made and not affiliated with Nintendo. GPL-3.0-or-later.
