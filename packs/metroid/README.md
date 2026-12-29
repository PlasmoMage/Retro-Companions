# Metroid

Part of [Retro Companions](../../README.md). Game pack: this folder. It is the pack of **Metroid Companion** (the
franchise app, `franchises/metroid.json`, first in 0.1) and of the one app.

**Metroid Companion 0.10**: [download Metroid-Companion-0.10.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/metroid-companion/Metroid-Companion-0.10.apk) (also in `downloads/metroid-companion/`). Android 7.0 or newer, arm64.

A companion for ten Metroid games (USA), read live from the game as you play:

| Game | System | Read live | Ticked by hand (LOG) |
|---|---|---|---|
| Metroid | NES | energy, energy tanks (full and empty), missiles and capacity, Morph Ball, Bombs, High Jump Boots, Screw Attack, Varia, Long, Ice and Wave Beam | Kraid, Ridley, Mother Brain; the five areas |
| Metroid II: Return of Samus | Game Boy | energy, energy tanks, missiles, Metroids left, the seven items, the beam carried | the bosses and Metroid stages |
| Super Metroid | SNES | energy, energy and reserve tanks, missiles, Super Missiles and Power Bombs with their capacities, all eleven items and five beams (dimmed when switched off on the pause screen) | the ten bosses and mini-bosses |
| Metroid Fusion | GBA | energy, energy tanks, missiles and Power Bombs with their capacities, the five beams, the four missile types, Bombs and Power Bombs, the suits and moves | the twelve bosses, from Arachnus to the Omega Metroid |
| Metroid: Zero Mission | GBA | energy, energy tanks, missiles, Super Missiles and Power Bombs with their capacities, the beams, Bombs, suits and moves (dimmed while an unknown item does not work yet) | the nine bosses |
| Metroid Prime Hunters | DS | energy, energy tanks, missiles and Universal Ammo with capacities, the weapons held, the 24 artifacts by boss portal | bosses, the six rival hunters and the eight Octoliths |
| Metroid Prime Pinball | DS | the score and the balls left after the one in play (from 0.5) | Omega Pirate, Thardus, Meta Ridley; the six tables; the twelve artifacts |
| Metroid Prime | GameCube (disc revision 2) | energy, energy tanks, missiles and Power Bombs with their capacities, the beams, visors, suits, Morph Ball upgrades, Space Jump Boots and Grapple Beam (from pack 0.6) | the nine bosses and the twelve Chozo Artifacts |
| Metroid Prime 2: Echoes | GameCube | energy, energy tanks, missiles, Dark and Light Ammo and Power Bombs with their capacities, the beams, missile upgrades, Charge Combos, visors, suits, Morph Ball upgrades, Space Jump Boots, Gravity Boost, Grapple Beam, Screw Attack, the Energy Transfer Module, the nine Sky Temple Keys, the nine Dark Temple Keys and the Items percentage (from pack 0.8) | the seventeen bosses and the energy restored to the Great Temple |
| Metroid Prime 3: Corruption | Wii | energy, energy tanks, missiles and ship missiles with their capacities, Energy Cells, the beams, missile upgrades, visors, Morph Ball upgrades, Space Jump Boots, Screw Attack, Grapple Lasso, Swing and Voltage, Hypermode upgrades and the gunship's (from pack 0.7) | the nine bosses and the three Leviathan Seeds |

Each game has tips, written by hand.

## Layouts (pack 0.5)
From the user's concept images, in the Visor HUD theme (Metroid Companion's default from 0.6; the other themes stay in
⚙ → THEME):
- **Suit Diagnostics** (Metroid, Metroid II, Super Metroid, Zero Mission, Prime Hunters, Prime Pinball, Metroid Prime, Prime 2, Prime 3):
  - VITALS: energy in large figures, the tanks as cells (full ones lit) and each ammo with its icon and capacity
    (Pinball: the score and balls).
  - EQUIPMENT: BEAM, SUIT and MOBILITY (Hunters: WEAPONS) beside a suit drawn in CSS whose parts light for the picked
    category, a card for the picked item (what it does, written by hand; online, switched off or not yet), and the
    category's items to pick. Metroid Prime adds VISOR. From pack 0.8 the figure is an original armoured explorer drawn
    in CSS shapes (helmet and visor, shoulder plates, arm cannon, boots) on a hologram ring, not a game's art; its parts
    light for the picked category.
  - PICKUPS: tanks and expansions found, worked out from the capacities the game keeps, against the game's totals
    (Super Metroid: 14 Energy Tanks, 4 Reserve Tanks, 46, 10 and 10 expansions; Zero Mission: 12, 50, 15 and 9 tanks;
    Metroid II: 5; Prime 2: 14 Energy Tanks, 49 missile expansions, 9 Sky Temple Keys, 3 keys for each dark temple and
    the Items percentage; Metroid: 8 Energy Tanks and 21 Missile Tanks, counted from the list of what Samus has taken, which the
    game keeps for its password); Super Metroid's sixteen major items by area, lit from the game;
    Hunters' Octolith portals by area, from its artifacts. The pixel emblem beside an area is a decoration, not the
    game's map. Pinball's tab is TABLES: the tables and artifacts to tick.
  - LOG: the bosses and other lists ticked by hand, and the tips.
- **Sector Command** (Metroid Fusion), with the tabs down the left on wide screens:
  - SECTORS: the Main Deck and the six sectors, the one Samus is in read live (tap another to read about it); its card
    shows the main task.
  - BRIEFING: the bosses in order as the main and next task. A boss is done once ticked or once the ability it leaves
    (written by hand: Arachnus the Morph Ball, Zazabi the Hi-Jump, and so on) is installed, read live.
  - SUIT LOG: the abilities INSTALLED and UPCOMING and the security level, all read live,
    and energy, Energy Tanks found (of 20) and ammo.
  - LOG: the boss list and tips.
Tick keys are as before, so earlier ticks carry over.

## Screenshots
<p align="center">
  <img src="docs/screenshots/metroid.png" width="32%" alt="Metroid: Samus in Tourian after the user\'s Tourian password; PICKUPS with 7 of 8 Energy Tanks and 20 of 21 Missile Tanks found">
  <img src="docs/screenshots/metroid-ii.png" width="32%" alt="Metroid II: Samus on SR388 late in the game; EQUIPMENT with BEAM picked, the suit diagram and the beams">
  <img src="docs/screenshots/super-metroid.png" width="32%" alt="Super Metroid: Samus on Ceres Station; EQUIPMENT with SUIT picked: the suit parts lit in red, the Varia Suit card (online) and the Gravity Suit switched off">
</p>
<p align="center">
  <img src="docs/screenshots/metroid-fusion.png" width="32%" alt="Metroid Fusion: Samus in Sector 6 (the user\'s save); SECTORS with Sector 6 lit as read from the game and the main task, Wide Core-X">
  <img src="docs/screenshots/zero-mission.png" width="32%" alt="Zero Mission: Samus in Brinstar; PICKUPS with Energy Tanks 3 of 12, Missile Tanks 8 of 50, Super Missile Tanks 5 of 15 and Power Bomb Tanks 2 of 9">
  <img src="docs/screenshots/prime-hunters.png" width="32%" alt="Metroid Prime Hunters: the EQUIPMENT drawer open over the upper screen: WEAPONS, the suit diagram, the Power Beam card and the weapons held; the lower screen below">
</p>
<p align="center">
  <img src="docs/screenshots/prime-pinball.png" width="32%" alt="Metroid Prime Pinball: the VITALS drawer open over the upper screen of Tallon Overworld: score 53,650 and two balls left">
  <img src="docs/screenshots/metroid-prime.png" width="32%" alt="Metroid Prime: Samus on the Frigate Orpheon's landing pad in a new game; VITALS with 99 energy and 15 of 15 missiles, as the visor shows">
  <img src="docs/screenshots/metroid-prime-3.png" width="32%" alt="Metroid Prime 3: Corruption: the gunship's cockpit at the start of a new game; VITALS with 99 energy and no Energy Cells yet, as the visor shows">
</p>
<p align="center">
  <img src="docs/screenshots/metroid-prime-2.png" width="32%" alt="Metroid Prime 2: Echoes: Samus in the Temple Grounds with Dark and Light Beam ammo, missiles 37 of 45 and three of four tanks full (values set through memory to check the reading); PICKUPS with the Temple Keys and the Items percentage">
</p>

On a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo), Visor HUD theme (from pack 0.5). The game frames are
real frames from the app's emulators (FCEUmm, SameBoy, bsnes, mGBA, melonDS, Dolphin) run by `tests/probe.c`, and the pages
are this pack rendered by `tests/pack_preview.js` from the same moment's memory. Metroid's is the user's Tourian password, Fusion's the user's save, Prime's a new game on the Frigate Orpheon and Prime 3's the cockpit at the start of a new game, played with no poke; in the others a new game had values poked in
first (energy, tanks, ammo, items), so there is something to show; Super Metroid's page has SUIT tapped (Pinball's was played with no poke); the status bars in the frames show the same numbers.
Composed by `tests/dual_screenshot.py` (NES, Game Boy, SNES; GameCube and Wii at 4:3) and `tests/dual_screenshot_gba_ds.py` (GBA, DS), not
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
- Fusion's mission follows the abilities installed (and the boss ticks), not a story flag of the game's own.
- Metroid II's missile tanks are not counted: its missile capacity is not mapped yet (the only save was edited).
- Per-area pickups (which expansion in which room) are not read; the counts are totals.
- Metroid Prime: the beam combos (Super Missile, Wavebuster, Ice Spreader, Flamethrower) are not read: the pause screen
  lists them under one entry, so their slots could not be told apart. The Chozo Artifacts are ticked by hand (the Log
  Book did not open in testing to check their slots). Where Samus is (world and room) is not read. Checked on disc
  revision 2 only; Prime 2: Echoes plays but is not read live yet.
- Metroid Prime 3: only the energy and a new game's items were checked on screen; the other item slots are named
  from the game's own list of item types (RAM.md), not from the pause screen, which does not open in the opening.
  The PED Suit, Hazard Shield and Hypermode itself are not shown; corruption and where Samus is are not read.
- Metroid: Other M plays (held sideways) but is not read live: no energy value was found (RAM.md). It keeps its
  checklist in mtcl.
- Bosses are ticked by hand in all nine games. Metroid II's Varia Suit and Ice Beam values are known by elimination,
  not seen on screen (see RAM.md).
- The games no emulator here plays have checklists in [mtcl](../mtcl/README.md) (from Metroid Companion 0.3).

Fan-made and not affiliated with Nintendo. No game files are included: you use your own.
