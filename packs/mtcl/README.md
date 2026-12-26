# Metroid Checklists (no ROM)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Metroid Companion, the Metroid franchise
app (first in 0.3). It has no app of its own.

Checklists for the Metroid games the app doesn't play, for use beside a console: **Metroid Prime** and **Metroid Prime
2: Echoes** (GameCube), **Metroid Prime 3: Corruption** and **Metroid: Other M** (Wii), **Metroid Prime: Federation
Force** and **Metroid: Samus Returns** (3DS), and **Metroid Dread**, **Metroid Prime Remastered** and **Metroid Prime 4:
Beyond** (Switch). They are checklist games (`"system": "checklist"`, see
[docs/TEMPLATE.md](../../docs/TEMPLATE.md#checklist-games-no-rom)): the library lists them under "Checklists, no ROM
needed", and opening one shows its LIST page with no game running. Nothing is read live; ticks are kept per game. The
GameCube, Wii and 3DS games stay checklists until those systems are emulated, which is not planned for now.

## Screenshots
<p align="center">
  <img src="docs/screenshots/metroid-prime.png" width="45%" alt="Metroid Prime's LIST page: the seven areas, one ticked, the seven bosses, the twelve Chozo Artifacts and the beams">
  <img src="docs/screenshots/metroid-dread.png" width="45%" alt="Metroid Dread's LIST page: the nine areas of ZDR, the seven bosses and the seven E.M.M.I.">
</p>

The page as `tests/pack_preview.js` renders it (`PREVIEW_SCALE=2`, 620x540, Arcade Neon, the app's theme), with one tick
tapped in Metroid Prime. There is no game frame: these games are not emulated.

## What works now
- **LIST**: Metroid Prime and Prime Remastered: the seven areas, seven bosses, twelve Chozo Artifacts, the beams and
  missile combos, visors, suits and Morph Ball upgrades. Prime 2: Echoes: the six areas, the three regions whose
  energy is restored, four bosses, the nine Sky Temple Keys, beams, visors, suits and moves. Prime 3: Corruption: the
  places visited, eight bosses and the three Leviathan Seeds. Other M: the Bottle Ship's sectors, the authorized
  equipment and four bosses. Federation Force: the three planets. Samus Returns: the surface and eight areas, the four
  Aeion abilities and four bosses. Dread: the nine areas of ZDR, seven bosses and the seven E.M.M.I. Prime 4: Beyond:
  the ending only.

## Not written yet
- Energy Tanks, expansions and scans in every game; Prime 2's guardians; Prime 3's items; Other M's other bosses;
  Federation Force's missions; the Metroids of each area in Samus Returns; Dread's items; everything but the ending of
  Prime 4: Beyond. The names here are written by hand from general knowledge of the games; nothing is copied from the
  games or from wikis.

## Checking
- `node tests/pack_preview.js packs/mtcl GAME - OUTDIR 620 540` renders each game's page (`-`: no RAM, as a checklist
  game runs); all nine games pass: no page errors, nothing cut off, no requests off the page.
  `--tap=list:.ticks>*:nth-child(2)` checked that a tap ticks an entry and the count follows.

Fan-made and unofficial; not affiliated with Nintendo. No game files are included.
