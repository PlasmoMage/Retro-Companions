# Zelda Checklists (no ROM)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Zelda Companion, the Zelda franchise app
(first in 0.1). It has no app of its own.

Checklists for the Zelda games the app doesn't play, for use beside a console: **The Wind Waker**, **Four Swords
Adventures** and **Twilight Princess** (GameCube), **Skyward Sword** (Wii), **Ocarina of Time 3D**, **A Link Between
Worlds**, **Majora's Mask 3D** and **Tri Force Heroes** (3DS), and **Breath of the Wild**, **Link's Awakening** (2019),
**Tears of the Kingdom** and **Echoes of Wisdom** (Switch). They are checklist games (`"system": "checklist"`, see
[docs/TEMPLATE.md](../../docs/TEMPLATE.md#checklist-games-no-rom)): the library lists them under "Checklists, no ROM
needed", and opening one shows its QUESTS page (LIST before pack 0.2) with no game running. Nothing is read live; ticks are kept per game. The
GameCube, Wii and 3DS games stay checklists until those systems are emulated, which is not planned for now.

## Screenshots
<p align="center">
  <img src="docs/screenshots/twilight-princess.png" width="45%" alt="Twilight Princess's QUESTS page: the Dungeons, Hidden Skills and Twilight sections on the left, the nine dungeons with the first ticked on the right">
  <img src="docs/screenshots/breath-of-the-wild.png" width="45%" alt="Breath of the Wild's QUESTS page: its four sections on the left, the story's steps on the right">
</p>

The page as `tests/pack_preview.js` renders it (`PREVIEW_SCALE=2`, 620x540, Adventurer's Slate, the app's theme), with one tick
tapped in Twilight Princess. There is no game frame: these games are not emulated.

## What works now
- **QUESTS** (pack 0.2, the Adventurer's Slate layout): each game's sections down the left with their counts, the
  picked one's ticks beside it as check boxes (below on a narrow page); tick keys unchanged, so earlier ticks stay.
  The Wind Waker: its seven dungeons, the three pearls, the eight Triforce Shards and the end. Four Swords
  Adventures: its eight levels and Ganon. Twilight Princess: the nine dungeons with their bosses, the seven Hidden
  Skills and the three provinces freed from twilight. Skyward Sword: the seven dungeons, the three Sacred Flames, the
  four Silent Realms, Demise and Hero Mode. Ocarina of Time 3D: the three Spiritual Stones and six Medallions with their
  dungeons and bosses, the twelve songs, Ganon and Master Quest. A Link Between Worlds: the four Hyrule and seven
  Lorule dungeons with their bosses, Yuga Ganon and Hero Mode. Majora's Mask 3D: the four temples, the transformation
  masks, the ten songs and Majora. Tri Force Heroes: its eight areas, Lady Maud and the Den of Trials. Breath of the
  Wild: the story, the four Divine Beasts, Calamity Ganon and the two downloadable packs. Link's Awakening (2019): the
  eight instruments with their dungeons, the extras and the end. Tears of the Kingdom: the story, the five regional
  temples with their bosses and sages, and Ganondorf. Echoes of Wisdom: its six dungeons and the end.

## Not written yet
- Four Swords Adventures' and Tri Force Heroes' stage names, the bosses of Echoes of Wisdom, and the long collections
  (shrines, Korok seeds, Maiamai, masks beyond the transformation ones, Gold Skulltulas, Poe souls). The names here are
  written by hand from general knowledge of the games; nothing is copied from the games or from wikis.

## Checking
- `node tests/pack_preview.js packs/zcl GAME - OUTDIR 620 540` renders each game's page (`-`: no RAM, as a checklist
  game runs); all twelve games pass: no page errors, nothing cut off, no requests off the page.
  `--tap=list:.ticks>*:nth-child(2)` checked that a tap ticks an entry and the count follows.

Fan-made and unofficial; not affiliated with Nintendo. No game files are included.
