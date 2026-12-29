# Metroid

Part of [Retro Companions](../../README.md). Game pack: this folder. It is the pack of **Metroid Companion** (the
franchise app, `franchises/metroid.json`, first in 0.1) and of the one app.

**Metroid Companion 0.6**: [download Metroid-Companion-0.6.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/metroid-companion/Metroid-Companion-0.6.apk) (also in `downloads/metroid-companion/`). Android 7.0 or newer, arm64.

A companion for seven Metroid games (USA), read live from the game as you play:

| Game | System | Read live | Ticked by hand (LOG) |
|---|---|---|---|
| Metroid | NES | energy, energy tanks (full and empty), missiles and capacity, Morph Ball, Bombs, High Jump Boots, Screw Attack, Varia, Long, Ice and Wave Beam | Kraid, Ridley, Mother Brain; the five areas |
| Metroid II: Return of Samus | Game Boy | energy, energy tanks, missiles, Metroids left, the seven items, the beam carried | the bosses and Metroid stages |
| Super Metroid | SNES | energy, energy and reserve tanks, missiles, Super Missiles and Power Bombs with their capacities, all eleven items and five beams (dimmed when switched off on the pause screen) | the ten bosses and mini-bosses |
| Metroid Fusion | GBA | energy, energy tanks, missiles and Power Bombs with their capacities, the five beams, the four missile types, Bombs and Power Bombs, the suits and moves | the twelve bosses, from Arachnus to the Omega Metroid |
| Metroid: Zero Mission | GBA | energy, energy tanks, missiles, Super Missiles and Power Bombs with their capacities, the beams, Bombs, suits and moves (dimmed while an unknown item does not work yet) | the nine bosses |
| Metroid Prime Hunters | DS | energy, energy tanks, missiles and Universal Ammo with capacities, the weapons held, the 24 artifacts by boss portal | bosses, the six rival hunters and the eight Octoliths |
| Metroid Prime Pinball | DS | the score and the balls left after the one in play (from 0.5) | Omega Pirate, Thardus, Meta Ridley; the six tables; the twelve artifacts |

Each game has tips, written by hand.

## Layouts (pack 0.5)
From the user's concept images, in the Visor HUD theme (Metroid Companion's default from 0.6; the other themes stay in
⚙ → THEME):
- **Suit Diagnostics** (Metroid, Metroid II, Super Metroid, Zero Mission, Prime Hunters, Prime Pinball):
  - VITALS: energy in large figures, the tanks as cells (full ones lit) and each ammo with its icon and capacity
    (Pinball: the score and balls).
  - EQUIPMENT: BEAM, SUIT and MOBILITY (Hunters: WEAPONS) beside a suit drawn in CSS whose parts light for the picked
    category, a card for the picked item (what it does, written by hand; online, switched off or not yet), and the
    category's items to pick.
  - PICKUPS: tanks and expansions found, worked out from the capacities the game keeps, against the game's totals
    (Super Metroid: 14 Energy Tanks, 4 Reserve Tanks, 46, 10 and 10 expansions; Zero Mission: 12, 50, 15 and 9 tanks;
    Metroid II: 5; Metroid: the six Samus can hold); Super Metroid's sixteen major items by area, lit from the game;
    Hunters' Octolith portals by area, from its artifacts. The pixel emblem beside an area is a decoration, not the
    game's map. Pinball's tab is TABLES: the tables and artifacts to tick.
  - LOG: the bosses and other lists ticked by hand, and the tips.
- **Sector Command** (Metroid Fusion), with the tabs down the left on wide screens:
  - SECTORS: the Main Deck and the six sectors; tap the one Samus is in (kept), and its card shows the main task.
  - BRIEFING: the bosses in order as the main and next task. A boss is done once ticked or once the ability it leaves
    (written by hand: Arachnus the Morph Ball, Zazabi the Hi-Jump, and so on) is installed, read live.
  - SUIT LOG: the abilities INSTALLED (read live) and UPCOMING, the security level (set by tap until it is mapped),
    and energy, Energy Tanks found (of 20) and ammo.
  - LOG: the boss list and tips.
Tick keys are as before, so earlier ticks carry over.

## Screenshots
<p align="center">
  <img src="docs/screenshots/metroid.png" width="32%" alt="Metroid: Samus in Brinstar on the top screen; VITALS below with energy 57 of 99, two of four tanks full and 23 of 30 missiles">
  <img src="docs/screenshots/metroid-ii.png" width="32%" alt="Metroid II: Samus on SR388 late in the game; EQUIPMENT with BEAM picked, the suit diagram and the beams">
  <img src="docs/screenshots/super-metroid.png" width="32%" alt="Super Metroid: Samus on Ceres Station; EQUIPMENT with SUIT picked: the suit parts lit in red, the Varia Suit card (online) and the Gravity Suit switched off">
</p>
<p align="center">
  <img src="docs/screenshots/metroid-fusion.png" width="32%" alt="Metroid Fusion: Samus on the Main Deck; SECTORS with the Main Deck picked in the hub of six sectors and the main task">
  <img src="docs/screenshots/zero-mission.png" width="32%" alt="Zero Mission: Samus in Brinstar; PICKUPS with Energy Tanks 3 of 12, Missile Tanks 8 of 50, Super Missile Tanks 5 of 15 and Power Bomb Tanks 2 of 9">
  <img src="docs/screenshots/prime-hunters.png" width="32%" alt="Metroid Prime Hunters: the EQUIPMENT drawer open over the upper screen: WEAPONS, the suit diagram, the Power Beam card and the weapons held; the lower screen below">
</p>
<p align="center">
  <img src="docs/screenshots/prime-pinball.png" width="32%" alt="Metroid Prime Pinball: the VITALS drawer open over the upper screen of Tallon Overworld: score 53,650 and two balls left">
</p>

On a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo), Visor HUD theme (from pack 0.5). The game frames are
real frames from the app's emulators (FCEUmm, SameBoy, bsnes, mGBA, melonDS) run by `tests/probe.c`, and the pages
are this pack rendered by `tests/pack_preview.js` from the same moment's memory. In each a new game had values poked in
first (energy, tanks, ammo, items), so there is something to show; Super Metroid's page has SUIT tapped (Pinball's was played with no poke); the status bars in the frames show the same numbers.
Composed by `tests/dual_screenshot.py` (NES, Game Boy, SNES) and `tests/dual_screenshot_gba_ds.py` (GBA, DS), not
photographed on a device. A DS game keeps both of its screens on a two-screen handheld, so its page is the drawer open
over the upper screen (page at 403x540).

## Memory

[RAM.md](RAM.md) lists every address and how it was checked. All were found with `tests/probe.c`; no map was copied.
Metroid keeps Samus's items in the cartridge's work RAM, which has no battery: from Metroid Companion 0.1 the app reads
that RAM from the NES core's memory map (`native/l2core.c`).

Pinball's table, boss and artifact names were checked against Mikaa's Metroid Prime Pinball FAQ (v0.95, GameFAQs), a
guide the user supplied; the lists and tips are written by hand, and no text was copied.

## Not done yet

- Metroid Prime Hunters: the Octoliths are ticked by hand (their bytes did not change the pause screen when poked),
  and the bosses and Hunters too. Checked on Rev 1 only.
- Metroid Prime Pinball: the artifacts, tables and bosses are ticked by hand. No artifact was won in testing (the
  probe can't play the flippers well enough), so where the game counts them was not found. The ball count is in a block
  the game makes when a table starts; RAM.md says how the page checks it is there.
- Fusion's current sector, security level and mission progress are not read yet (planned): the sector and level
  are set by tap, the mission follows the boss ticks and the abilities installed.
- Per-area pickups (which expansion in which room) are not read; the counts are totals.
- Bosses are ticked by hand in all seven games. Metroid II's Varia Suit and Ice Beam values are known by elimination,
  not seen on screen (see RAM.md).
- The games no emulator here plays have checklists in [mtcl](../mtcl/README.md) (from Metroid Companion 0.3).

Fan-made and not affiliated with Nintendo. No game files are included: you use your own.
