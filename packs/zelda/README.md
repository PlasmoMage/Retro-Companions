# Zelda (pack)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Zelda Companion, the Zelda franchise app
(`franchises/zelda.json`, first in 0.1), with the [Zelda Checklists](../zcl/README.md) for the games no emulator here
plays; also built into the one app (from 0.9, the three Game Boy Color games).

A companion for **The Legend of Zelda** and **Zelda II: The Adventure of Link** (NES), **A Link to the Past** (SNES), and
**Link's Awakening DX**, **Oracle of Ages** and **Oracle of Seasons** (Game Boy Color), all read live. The Game Boy Color
pages are the Zelda GBC Companion's ([`apps/zelda-gbc`](../../apps/zelda-gbc/README.md), now retired) moved into a pack.

**Version 0.4.** Test build: checked on a computer with the games running in the app's own emulators (`tests/probe.c`),
not yet on a handheld (see [Checked](#checked)).

## Screenshots
<p align="center">
  <img src="docs/screenshots/the-legend-of-zelda.png" width="32%" alt="The Legend of Zelda in Level 3 on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/zelda-ii.png" width="32%" alt="Zelda II in the North Palace on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/a-link-to-the-past.png" width="32%" alt="A Link to the Past outside Link's house on the top screen, its DUNGEONS page on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/links-awakening-dx.png" width="32%" alt="Link's Awakening DX in Marin and Tarin's house on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/oracle-of-ages.png" width="32%" alt="Oracle of Ages on the top screen, its DUNGEONS page on the bottom">
  <img src="docs/screenshots/oracle-of-seasons.png" width="32%" alt="Oracle of Seasons in Holodrum on the top screen, its STATUS page on the bottom">
</p>

On a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo), Arcane Grimoire theme. The game
frames are real frames from the app's emulators (FCEUmm, bsnes, SameBoy) run by `tests/probe.c`, and the pages are this
pack rendered by `tests/pack_preview.js` from the same moment's memory. For The Legend of Zelda and A Link to the Past
some items and progress were poked into a new file first, so there is something to show; Zelda II, Link's Awakening DX
and Oracle of Seasons are new files as they are (Seasons with 150 rupees poked in). Oracle of Ages is still the Zelda
GBC Companion's picture (from test memory): no Ages ROM was at hand. Composed by `tests/dual_screenshot.py`, not
photographed on a device.

## Games
NES games are matched by the CRC32 of the ROM without its header, the SNES game by its header title and region, the
Game Boy Color games by their header title and game code (`docs/TEMPLATE.md`). Other languages keep their data at other
addresses, so the pages would read the wrong bytes: they are not matched, and play without a pack.

| Game | ROM | Matched by | Live page |
|---|---|---|---|
| The Legend of Zelda | NES, USA (PRG0 and PRG1) | CRC32 `3FE272FB`, `EAF7ED72` | yes |
| Zelda II: The Adventure of Link | NES, USA | CRC32 `BA322865` | yes |
| A Link to the Past | SNES, USA | `THE LEGEND OF ZELDA`, region 1 | yes |
| Link's Awakening DX | USA/Europe, any revision (built against Rev 2) | `ZELDA`, `AZLE` | yes |
| Oracle of Ages | USA | `ZELDA NAYRU`, `AZ8E` | yes |
| Oracle of Seasons | USA | `ZELDA DIN`, `AZ7E` | yes |

## What the pages show
Bottom bar: **STATUS**, **DUNGEONS**, **QUESTS**. Everything is read from the game's memory while you play; the place
you are in shows in the top bar.

- **The Legend of Zelda**: hearts (in halves) and containers, rupees, keys, bombs and their limit, every item with its
  level (sword, arrows, boomerang, candle, potion or letter, ring), the eight Triforce pieces; per level the map and
  compass; the level you are in. Memory map: [RAM_CLASSIC.md](RAM_CLASSIC.md).
- **Zelda II**: life and magic bars, experience and the next level, attack, magic and life levels, the eight items, the
  eight spells, crystals placed, heart and magic containers, keys. Which palaces hold their crystal is not read (the
  count is).
- **A Link to the Past**: hearts, rupees, magic and the half or quarter magic upgrade, every item (bow and silver arrows,
  boomerangs, mushroom or powder, shovel or flute, mirror, gloves), sword, shield and mail, the four bottles and what is in
  them, pendants and crystals, heart pieces; per dungeon the map, compass, big key and small keys; Light or Dark World,
  or the dungeon you are in. The three pendant dungeons are ticked; crystals are counted (which dungeon gave each is not
  read).
- **Link's Awakening DX**: hearts, rupees, what is on B and A, every item with its level and ammo, the five key items,
  ocarina songs, the eight instruments; per dungeon (and the Color Dungeon) the map, compass, stone beak, nightmare key,
  small keys and whether it is won; pieces of heart, Secret Seashells (and the L-2 sword), golden leaves, the photo album
  (all 12), the trading sequence, and who is following you. Memory map: [RAM_LA.md](RAM_LA.md).
- **Oracle of Ages / Seasons**: hearts, rupees, B and A, items with levels (sword, shield, bracelet or glove, switch hook,
  slingshot, boomerang, feather or cape), seeds and satchel size, harp tunes (Ages) or the rod's seasons (Seasons),
  key items you are carrying, the eight essences; per dungeon map, compass, boss key and small keys (Mermaid's Cave adds
  its present and past halves); pieces of heart, all 64 rings and the ring box, gasha seeds, ore chunks and golden
  beasts (Seasons), the trading sequence, deaths. Memory map: [RAM_ORACLES.md](RAM_ORACLES.md).

From the app: save states, fast-forward, screen filters, RetroAchievements, Game Genie and GameShark codes, button
mapping.

## Files
- `pack.json`: the games and the pack's settings. `data.js`: what each Game Boy Color game keeps in memory and how it is
  read (moved from `apps/zelda-gbc/assets/games.js`; same addresses and names). `classic.js`: the NES and SNES games.
  `game.js`: the three pages. `style.css`:
  hearts, pills, dungeon cards.
- `data.js` keeps the Zelda GBC Companion's own offsets (work RAM bank n at n * 0x1000, high RAM at 0x8000) and turns
  each into the one app's Game Boy offset in `at()`: bank 0 at C000, bank 1 at D000, banks 2-7 at 10000, high RAM at
  FF80. That layout was checked with a test cartridge in the one app's core (`tools/build_native.sh host`, then
  `out/host/probe`).
- `tests/fixture.py` makes the test memory; `tests/dual_screenshot.py` the screenshots.

## Checked
- `node tests/pack_preview.js packs/zelda N FILE.ram OUT 620 540` for each game (1-6): every page renders with no
  errors, no request leaves the page and nothing in the pack's HTML runs as script. Games 1-3 also with the memory from
  `python3 packs/zelda/tests/fixture.py OUT`.
- Against the games, in the app's own emulators (`tests/probe.c`, USA ROMs): The Legend of Zelda, Zelda II and A Link
  to the Past were mapped there (how each address was checked is in [RAM_CLASSIC.md](RAM_CLASSIC.md)), and their pages
  were rendered from that memory with items poked in, matching the item screens and status bars. Link's Awakening DX
  (a new file, then a shield, Roc's Feather, rupees and hearts poked in) and Oracle of Seasons (a new file, 150 rupees)
  show the same hearts, rupees, B and A items and place as the game. Oracle of Ages was not run: no ROM was at hand.

## Sources
- The NES and SNES addresses are this pack's own mapping with `tests/probe.c` (RAM_CLASSIC.md).
- Game Boy Color addresses from the community disassemblies [LADX-Disassembly](https://github.com/zladx/LADX-Disassembly) and
  [oracles-disasm](https://github.com/Stewmath/oracles-disasm), which rebuild these ROMs byte for byte, checked against
  the running games when the Zelda GBC Companion was made. Neither states a licence: only facts are used (addresses and
  bit layouts), no code or text is copied, as for the Shining Force pack.
- Names, tips and the dungeon tables written by hand. Nothing from the games ships: you use your own ROMs.

Fan-made and not affiliated with Nintendo. GPL-3.0-or-later.
