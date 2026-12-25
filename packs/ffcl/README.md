# Final Fantasy Checklists (no ROM)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Final Fantasy Companion, the Final
Fantasy franchise app (first in 0.9). It has no app of its own.

Checklists for the Final Fantasy games the app doesn't play, for use beside a console or a PC: **Crystal Chronicles**
(GameCube), **The Crystal Bearers** (Wii), **X**, **X-2** and **XII** (PS2, and their remasters), **XIII**, **XIII-2**
and **Lightning Returns**, **Type-0 HD**, **XV**, **VII Remake**, **XVI** and **VII Rebirth**. They are checklist games
(`"system": "checklist"`, see [docs/TEMPLATE.md](../../docs/TEMPLATE.md#checklist-games-no-rom)): the library lists them
under "Checklists, no ROM needed", and opening one shows its LIST page with no game running. Nothing is read live; ticks
are kept per game. The GameCube and Wii games stay checklists until those systems are emulated, which is not planned for
now. MMOs (XI, XIV) are left out, as the plan says.

## Screenshots
<p align="center">
  <img src="docs/screenshots/final-fantasy-x.png" width="45%" alt="Final Fantasy X's LIST page: the story place by place, one ticked, the aeons and the celestial weapons">
  <img src="docs/screenshots/final-fantasy-vii-rebirth.png" width="45%" alt="Final Fantasy VII Rebirth's LIST page: its fourteen chapters, one ticked, and the regions">
</p>

The page as `tests/pack_preview.js` renders it (`PREVIEW_SCALE=2`, 620x540, Grimoire, the app's theme), with one tick
tapped. There is no game frame: these games are not emulated.

## What works now
- **LIST**: Crystal Chronicles: its thirteen dungeons and the end at Mount Vellenge. The Crystal Bearers: the people
  Layle meets. X: the story place by place, the eight aeons and the seven celestial weapons. X-2: the five chapters,
  the fourteen dresspheres and 100%. XII: the thirteen espers and the twelve jobs of The Zodiac Age. XIII: the thirteen
  chapters and the six eidolons. XIII-2: its places and Caius. Lightning Returns: the four areas and the end. Type-0 HD:
  the eight chapters and the fourteen members of Class Zero. XV: the fifteen chapters, the astrals and the four
  episodes. VII Remake: the eighteen chapters, hard mode and INTERmission. XVI: the eikons Clive gains and the two
  downloadable stories. VII Rebirth: the fourteen chapters and the regions.

## Not written yet
- Bosses and the long collections (hunts, side quests, Cie'th Stone missions, fragments, Royal Arms, summons in the
  remakes, Queen's Blood, artifacts), The Crystal Bearers' chapters and XVI's story. The names here are written by hand
  from general knowledge of the games; nothing is copied from the games or from wikis.

## Checking
- `node tests/pack_preview.js packs/ffcl GAME - OUTDIR 620 540` renders each game's page (`-`: no RAM, as a checklist
  game runs); all thirteen games pass: no page errors, nothing cut off, no requests off the page.
  `--tap=list:.ticks>*:nth-child(2)` checked that a tap ticks an entry and the count follows.

Fan-made and unofficial; not affiliated with Square Enix. No game files are included.
