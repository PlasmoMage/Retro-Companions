# Zelda (pack)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Zelda Companion, the Zelda franchise app
(`franchises/zelda.json`, first in 0.1), with the [Zelda Checklists](../zcl/README.md) for the games no emulator here
plays; also built into the one app (from 0.9, the three Game Boy Color games).

A companion for **The Legend of Zelda** and **Zelda II: The Adventure of Link** (NES), **A Link to the Past** (SNES and
GBA), **The Minish Cap** (GBA), **Link's Awakening** (Game Boy) and **Link's Awakening DX**, **Oracle of Ages** and **Oracle of Seasons** (Game Boy
Color), **Phantom Hourglass** and **Spirit Tracks** (DS), all read live. The Game Boy Color
pages are the Zelda GBC Companion's ([`apps/zelda-gbc`](../../apps/zelda-gbc/README.md), now retired) moved into a pack.

**Version 0.5.** Test build: checked on a computer with the games running in the app's own emulators (`tests/probe.c`),
not yet on a handheld (see [Checked](#checked)).

## Screenshots
<p align="center">
  <img src="docs/screenshots/the-legend-of-zelda.png" width="32%" alt="The Legend of Zelda in Level 3 on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/zelda-ii.png" width="32%" alt="Zelda II in the North Palace on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/a-link-to-the-past.png" width="32%" alt="A Link to the Past outside Link's house on the top screen, its DUNGEONS page on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/links-awakening-dx.png" width="32%" alt="Link's Awakening DX in Marin and Tarin's house on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/oracle-of-ages.png" width="32%" alt="Oracle of Ages in Labrynna on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/oracle-of-seasons.png" width="32%" alt="Oracle of Seasons in Holodrum on the top screen, its STATUS page on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/links-awakening.png" width="32%" alt="Link's Awakening on the original Game Boy in Marin and Tarin's house on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/a-link-to-the-past-gba.png" width="32%" alt="A Link to the Past on the GBA in Link's house on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/the-minish-cap.png" width="32%" alt="The Minish Cap outside Hyrule Castle on the top screen, its QUESTS page with figurines, shells and Kinstones on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/phantom-hourglass.png" width="32%" alt="Phantom Hourglass: the sea chart on the top screen with the STATUS page open over it; Link in Zauz's house below">
  <img src="docs/screenshots/spirit-tracks.png" width="32%" alt="Spirit Tracks: the Tower of Spirits on the top screen with the STATUS page open over it; Link on the floor below">
</p>

On a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo), Arcane Grimoire theme. The game
frames are real frames from the app's emulators (FCEUmm, bsnes, SameBoy, mGBA) run by `tests/probe.c`, and the pages are this
pack rendered by `tests/pack_preview.js` from the same moment's memory. For The Legend of Zelda, A Link to the Past (both)
and Link's Awakening (both) some items and progress were poked into a new file first, so there is something to show;
Zelda II and the two Oracles are new files as they are (Seasons with 150 rupees poked in, Ages with 75). Composed by `tests/dual_screenshot.py`, not
photographed on a device. The DS games keep both of their screens on a two-screen handheld, so their page is the
drawer open over the top screen (`packs/mmzx/tests/dual_screenshot.py`, page at 403x540); both are files from HTW's
save sets loaded in the app's DS emulator (melonDS), nothing poked.

## Games
NES games are matched by the CRC32 of the ROM without its header, the SNES game by its header title and region, the
Game Boy and Game Boy Color games by their header title and game code (the Game Boy Link's Awakening by its title and
the Color flag being off), the GBA and DS games by their game code (`docs/TEMPLATE.md`). Other languages keep their data at other
addresses, so the pages would read the wrong bytes: they are not matched, and play without a pack.

| Game | ROM | Matched by | Live page |
|---|---|---|---|
| The Legend of Zelda | NES, USA (PRG0 and PRG1) | CRC32 `3FE272FB`, `EAF7ED72` | yes |
| Zelda II: The Adventure of Link | NES, USA | CRC32 `BA322865` | yes |
| A Link to the Past | SNES, USA | `THE LEGEND OF ZELDA`, region 1 | yes |
| Link's Awakening DX | USA/Europe, any revision (built against Rev 2) | `ZELDA`, `AZLE` | yes |
| Oracle of Ages | USA | `ZELDA NAYRU`, `AZ8E` | yes |
| Oracle of Seasons | USA | `ZELDA DIN`, `AZ7E` | yes |
| Link's Awakening | Game Boy, USA/Europe (built against v1.2) | `ZELDA`, not a Color game | yes |
| A Link to the Past & Four Swords | GBA, USA | `AZLE` | yes (A Link to the Past; Four Swords has no page) |
| The Minish Cap | GBA, USA | `BZME` | yes |
| Phantom Hourglass | DS, USA | `AZEE` | yes |
| Spirit Tracks | DS, USA (Rev 1; built against it) | `BKIE` | yes |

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
- **A Link to the Past (GBA)**: the same as on the SNES, from the same save block; the place is Light or Dark World or
  indoors, not which dungeon (the GBA's dungeon number was not mapped). Four Swords, the multiplayer game on the same
  cartridge, has no page.
- **Link's Awakening** (Game Boy): the Link's Awakening DX page without what DX added (the Color Dungeon, the tunics,
  the photo album); the original keeps the same memory at the same addresses.
- **The Minish Cap**: hearts and Pieces of Heart, rupees, every item with its upgrade (the sword by level, Remote
  Bombs, Light Arrow, Magical Boomerang, Mirror Shield), bombs and arrows, bottles, the Grip Ring, Power Bracelets,
  Flippers, Tiger Scrolls, Tingle Trophy and Carlov Medal, the four Elements (which tick their dungeons; the Ocarina of
  Wind ticks the Fortress of Winds), the figurines (of 136), the Mysterious Shells, and the Kinstone pieces in the bag
  by colour. Not read: maps, compasses and keys, which fusions are done, what is in the bottles. Memory map:
  [RAM_CLASSIC.md](RAM_CLASSIC.md).
- **Phantom Hourglass**: hearts, rupees, every item (bombs, arrows and bombchus with their bag sizes), the Phantom
  Hourglass and its time, the Ghost Key, the three Spirits and their levels, Spirit Gems, the four sea charts, the eight
  treasures and all 72 ship parts (with how many of each). Temples: Fire, Wind and Courage are ticked by their Spirit,
  the Ghost Ship by the Ghost Key; the Goron, Ice and Mutoh temples are listed but not ticked (their flags were not
  found). The place is not read. Memory map: [RAM_DS.md](RAM_DS.md).
- **Spirit Tracks**: hearts, rupees, every item (bow and bombs with their counts and sizes), the Lokomo Sword and the
  Swordsman's Scrolls, the four rail maps, the five temples (ticked when their boss is beaten), the sixteen treasures with
  how many of each, and all 32 train parts by set. The place, songs, stamps and rabbits are not read. Memory map:
  [RAM_DS.md](RAM_DS.md).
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
  read (moved from `apps/zelda-gbc/assets/games.js`; same addresses and names). `classic.js`: the NES, SNES and GBA games. `ds.js`: the DS games. `minish.js`: The Minish Cap.
  `game.js`: the three pages. `style.css`:
  hearts, pills, dungeon cards.
- `data.js` keeps the Zelda GBC Companion's own offsets (work RAM bank n at n * 0x1000, high RAM at 0x8000) and turns
  each into the one app's Game Boy offset in `at()`: bank 0 at C000, bank 1 at D000, banks 2-7 at 10000, high RAM at
  FF80. That layout was checked with a test cartridge in the one app's core (`tools/build_native.sh host`, then
  `out/host/probe`).
- `tests/fixture.py` makes the test memory; `tests/dual_screenshot.py` the screenshots.

## Checked
- `node tests/pack_preview.js packs/zelda N FILE.ram OUT 620 540` for each game (1-11): every page renders with no
  errors, no request leaves the page and nothing in the pack's HTML runs as script. Games 1-3 also with the memory from
  `python3 packs/zelda/tests/fixture.py OUT`.
- Against the games, in the app's own emulators (`tests/probe.c`, USA ROMs): The Legend of Zelda, Zelda II and A Link
  to the Past were mapped there (how each address was checked is in [RAM_CLASSIC.md](RAM_CLASSIC.md)), and their pages
  were rendered from that memory with items poked in, matching the item screens and status bars. Link's Awakening DX
  (a new file, then a shield, Roc's Feather, rupees and hearts poked in) and Oracle of Seasons (a new file, 150 rupees)
  show the same hearts, rupees, B and A items and place as the game; so does Oracle of Ages (a new file, 75 rupees poked
  in). Link's Awakening on the Game Boy (v1.2): a new file with a shield and Roc's Feather (the status bar shows them on B
  and A) and dungeon 1's map, compass and instrument poked in at the DX addresses; rupees and hearts poked in read the
  same on the page (the status bar redraws them only later). A Link to
  the Past on the GBA: see [RAM_CLASSIC.md](RAM_CLASSIC.md). Phantom Hourglass and Spirit Tracks: files from HTW's save
  sets (Phantom Hourglass 08, 16, 20 and 24; Spirit Tracks 14-1, 18-1, 21-1 and 22-2) loaded in the app's DS emulator;
  the pages show the same hearts, rupees, items, ammo, Spirits and gems, treasures and parts as the game's own Collection
  screens, and each address was poked to see the game change ([RAM_DS.md](RAM_DS.md)). On the title screen both pages
  wait for a file. The Minish Cap: a save from just before the last dungeon loaded in the app's GBA emulator; hearts,
  rupees, Pieces of Heart, shells, items, Elements and Kinstone counts were poked and the page matched the Items, Quest
  Status and Kinstone Pieces screens; on the title and file screens the page waits for a file.

## Sources
- The NES, SNES, GBA and DS addresses are this pack's own mapping with `tests/probe.c` (RAM_CLASSIC.md, RAM_DS.md).
- Game Boy Color addresses from the community disassemblies [LADX-Disassembly](https://github.com/zladx/LADX-Disassembly) and
  [oracles-disasm](https://github.com/Stewmath/oracles-disasm), which rebuild these ROMs byte for byte, checked against
  the running games when the Zelda GBC Companion was made. Neither states a licence: only facts are used (addresses and
  bit layouts), no code or text is copied, as for the Shining Force pack.
- Names, tips and the dungeon tables written by hand. Nothing from the games ships: you use your own ROMs.

Fan-made and not affiliated with Nintendo. GPL-3.0-or-later.
