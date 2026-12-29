# Metroid Checklists (no ROM)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Metroid Companion, the Metroid franchise
app (first in 0.3). It has no app of its own.

Checklists for the Metroid games the app doesn't play, for use beside a console: **Metroid Prime** and **Metroid Prime
2: Echoes** (GameCube), **Metroid Prime 3: Corruption** and **Metroid: Other M** (Wii), **Metroid Prime: Federation
Force** and **Metroid: Samus Returns** (3DS), and **Metroid Dread**, **Metroid Prime Remastered** and **Metroid Prime 4:
Beyond** (Switch). They are checklist games (`"system": "checklist"`, see
[docs/TEMPLATE.md](../../docs/TEMPLATE.md#checklist-games-no-rom)): the library lists them under "Checklists, no ROM
needed", and opening one shows its pages with no game running. Nothing is read live; ticks are kept per game. Since
Metroid Companion 0.7 the app plays GameCube discs (Dolphin), so Prime and Prime 2 can be played in it, beside their
checklists here. From Metroid Companion 0.8 Metroid Prime (USA, disc revision 2) is read live by the
[metroid](../metroid/README.md) pack when its disc is opened; Prime 2's reading waits for its memory to be mapped. The Wii and 3DS games stay
checklists until those systems are emulated.

## Screenshots
<p align="center">
  <img src="docs/screenshots/metroid-prime.png" width="45%" alt="Metroid Prime's ARTIFACTS page: the twelve marks in a grid, the second picked, 0 of 12 recovered and the Artifact of Strength card">
  <img src="docs/screenshots/metroid-dread.png" width="45%" alt="Metroid Dread's ATLAS page: the nine areas of ZDR as a route, Burenia picked, not yet reached">
</p>

The page as `tests/pack_preview.js` renders it (`PREVIEW_SCALE=2`, 620x540, Visor HUD, the app's theme), with the second
artifact tapped in Metroid Prime and Burenia in Dread. There is no game frame: these games are not emulated.

## Layout (pack 0.3): the Exploration Atlas
From the user's concept image, in the Visor HUD theme's atlas mood (rounded windows, amber picks), with the tabs down
the left on wide screens. The tick keys are as before, so earlier ticks carry over.
- **ATLAS**: the game's areas as a route of nodes in the order listed; tap one for its card and tick it reached.
- **SCANS** (Prime, Prime 2, Prime 3, Prime Remastered): your own count of logged scans per logbook category (+1 with
  RECORD NEXT SCAN, or one fewer). The totals are not given: the game shows them on its logbook screen.
- **ARTIFACTS**, **KEYS** (Echoes' Sky Temple Keys, Prime 4's Master Teleporter Keys), **CELLS** (Corruption's Energy
  Cells) or **E.M.M.I.** (Dread): the set as a grid of marks, with a card for the picked one and MARK ACQUIRED. The marks
  are plain shapes drawn for the page, not the games' symbols. Other M, Federation Force and Samus Returns have no tab.
- **LOG**: every other list by category, with its count, MARK NEXT and the list to tick.

## What works now
- **LIST**: Metroid Prime and Prime Remastered: the seven areas, seven bosses, twelve Chozo Artifacts, the beams and
  missile combos, visors, suits and Morph Ball upgrades. Prime 2: Echoes: the six areas, the three regions whose
  energy is restored, all seventeen bosses and guardians in the order met, the nine temple keys, the nine Sky Temple
  Keys, beams and missiles, visors, suits and moves, the 14 Energy Tanks, 4 Beam Ammo and 8 Power Bomb Expansions.
  Prime 3: Corruption: the places visited, nine bosses (to Aurora Unit 313) and six mini-bosses, the three Leviathan
  Seeds, the suit and ship upgrades, 14 Energy Tanks, 8 Ship Missile Expansions and 9 Energy Cells. Other M: the
  Bottle Ship's sectors, the authorized equipment and four bosses. Federation Force: the three planets. Samus Returns:
  the surface and eight areas, the seventeen items, the four Aeion abilities, four bosses, 10 Energy Tanks, 15 Aeion
  Tanks and 15 Power Bomb Tanks. Dread: the nine areas of ZDR, seven bosses, the six E.M.M.I. units by name, the seven
  Chozo soldier and robot fights, twenty-two items, 8 Energy Tanks, 16 Energy Parts, 11 Missile+ Tanks and 13 Power
  Bomb Tanks. Prime 4: Beyond: the seven regions of Viewros, five Master Teleporter Keys, seven bosses and five
  mini-bosses, the psychic powers and suits, Morph Ball upgrades, weapons, other upgrades, 14 Energy Tanks and the
  ending.

## Checked against
The lists were written by hand; names and counts were checked against these GameFAQs guides, supplied by the user as
text files. No text was copied from them.
- Metroid Prime 2: Echoes: Banjo2553's FAQ (bosses, items, keys and expansion counts).
- Metroid Prime 3: Corruption: NeoChozo's walkthrough, v2.1.1 (bosses, the Toolkit, item counts).
- Metroid Prime 4: Beyond: NeoChozo's walkthrough, v1.2.2 (regions, bosses, items, keys).
- Metroid: Samus Returns: GuideWriter1984's guide, v1.00 (areas, items, Aeion abilities, tank counts).
- Metroid Dread: NeoChozo's 100% speedrun guide, v2.0 (bosses, E.M.M.I., items, tank counts).
Federation Force was not checked: the guide link given was a wiki, which this project doesn't use.

## Not written yet
- The Missile Expansions and Missile Tanks one by one in each game (the note under each list gives the count where the
  guide does), the scans, Other M's other bosses, Federation Force's missions and the Metroids of each area in Samus
  Returns. Metroid Prime and Other M are still written from general knowledge of the games; nothing is copied from the
  games or from wikis.

## Checking
- Pack 0.3: all nine games, every tab, at 620x540 and 403x540 in Visor HUD, and Prime and Dread in the other eight
  themes: no page errors, nothing cut off.
- `node tests/pack_preview.js packs/mtcl GAME - OUTDIR 620 540` renders each game's page (`-`: no RAM, as a checklist
  game runs); all nine games pass (again with 0.2's lists): no page errors, nothing cut off, no requests off the page.
  `--tap=list:.ticks>*:nth-child(2)` checked that a tap ticks an entry and the count follows.

Fan-made and unofficial; not affiliated with Nintendo. No game files are included.
