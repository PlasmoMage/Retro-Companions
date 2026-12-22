# Castlevania Checklists (no ROM)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Castlevania Companion, the Castlevania
franchise app (first in 0.1). It has no app of its own.

Checklists for the Castlevania games the app doesn't play, for use beside a console or a PC: **Lament of Innocence**,
**Curse of Darkness**, **Lords of Shadow** and **Lords of Shadow 2**, **Harmony of Despair**, the two Wii games,
**Castlevania Judgment** and **The Adventure ReBirth**, and the 3DS game, **Lords of Shadow: Mirror of Fate**. They are
checklist games (`"system": "checklist"`, see [docs/TEMPLATE.md](../../docs/TEMPLATE.md#checklist-games-no-rom)): the
library lists them under "Checklists, no ROM needed", and opening one shows its LIST page with no game running.
Nothing is read live; ticks are kept per game. The Wii and 3DS games stay checklists until those systems are emulated,
which is not planned for now.

## Screenshots
<p align="center">
  <img src="docs/screenshots/lament-of-innocence.png" width="45%" alt="Lament of Innocence's LIST page: its seven areas, one ticked, its bosses and the end">
  <img src="docs/screenshots/judgment.png" width="45%" alt="Castlevania Judgment's LIST page: the fifteen fighters to clear the story with">
</p>

The page as `tests/pack_preview.js` renders it (`PREVIEW_SCALE=2`, 620x540, Gothic Classic, the app's theme), with one
tick tapped in Lament of Innocence. There is no game frame: these games are not emulated.

## What works now
- **LIST**: Lament of Innocence: its seven areas, nine bosses, the story and Joachim Mode. Curse of Darkness: the six
  Innocent Devil types, Isaac, the story and Trevor Mode. Judgment: the fifteen fighters, to clear the story with
  each. The Adventure ReBirth: its six stages and Dracula. Lords of Shadow: the three Lords of Shadow, Satan and the
  two downloadable chapters. Harmony of Despair: its six chapters and five starting characters. Mirror of Fate: the
  prologue, its three acts and Dracula. Lords of Shadow 2: the story and its downloadable chapter.

## Not written yet
- Curse of Darkness's areas and bosses, Lords of Shadow 2's chapters and bosses, Harmony of Despair's downloadable
  chapters and characters, and the bosses of Lords of Shadow, Mirror of Fate and The Adventure ReBirth. The names here
  are written by hand from general knowledge of the games; nothing is copied from the games or from wikis.

## Checking
- `node tests/pack_preview.js packs/cvcl GAME - OUTDIR 620 540` renders each game's page (`-`: no RAM, as a checklist
  game runs); all eight games pass in all five themes (`PREVIEW_THEME`): no page errors, nothing cut off, no requests
  off the page. `--tap=list:.ticks>*:nth-child(2)` checked that a tap ticks an entry and the count follows.

Fan-made and unofficial; not affiliated with Konami. No game files are included.
