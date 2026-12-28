# Mega Man ZX (DS)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Mega Man Companion 0.14 (first in 0.5)
([downloads](../../downloads/README.md#mega-man-companion-version-014)), the Mega Man franchise app. It has no app of its own.

A companion for **Mega Man ZX** and **Mega Man ZX Advent** (DS, USA). The game is recognised from the cartridge header.
Everything is read live from the game's memory; the pack never writes to it.

## Screenshots
<p align="center">
  <img src="docs/screenshots/mega-man-zx.png" width="40%" alt="Mega Man ZX's pause screen on the top screen with the BIOMETAL page open over it, five of seven biometals owned; the game's lower screen below">
  <img src="docs/screenshots/mega-man-zx-advent.png" width="40%" alt="Mega Man ZX Advent's A-trans wheel on the top screen with the BIOMETAL page open over it, all fifteen forms owned; the game's map below">
  <img src="docs/screenshots/mega-man-zx-area.png" width="40%" alt="Mega Man ZX in Area E-7's Transerver room with the STATUS page open over it: Area E-7, Power Plant">
  <img src="docs/screenshots/mega-man-zx-advent-map.png" width="40%" alt="Mega Man ZX Advent in Hunter's Camp1 with the MAP page open over it, Hunter's Camp lit with Camp 1 marked; the game's Rough Map below">
  <img src="docs/screenshots/mega-man-zx-advent-area.png" width="40%" alt="Mega Man ZX Advent in Hunter's Camp1 with the STATUS page open over it; the game's Rough Map below says Hunter's Camp1 too">
</p>

Each game on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo). On two screens the app
keeps both DS screens for the game, the upper one on top and the lower one below, and the companion page opens as a drawer
over the top screen. Each picture is a real frame from the probe's DS core (melonDS) and the page read from that same
moment's memory, so the page and the pause screen agree. Pack 0.3: in Mega Man ZX the biometals owned (ZX, HX, LX, FX)
and the one in use were set through memory at the addresses the page reads ([RAM.md](RAM.md)), the rest is the game's
own; Mega Man ZX Advent is a finished save, every value its own. Pack 0.4 (STATUS, Hunter Console theme, 620x540): the
user's saves, ZX after taking the Transerver to Area E-7 and ZX Advent where the save starts (Hunter's Camp1, as the
game's Rough Map says below). They are
composed on a computer by `tests/dual_screenshot.py` (pages by `tests/pack_preview.js` with `PREVIEW_SCALE=2` at 403x540),
not photographed on a device.

## What works now
- **BIOMETAL** (pack 0.2): life and lives in the header; Mega Man ZX lists the seven biometals with the one in use lit
  (Model X, ZX, HX, FX, LX, PX, OX, or none), a two-part emblem drawn in CSS, and what that form fights with (written by
  hand). Pack 0.3: the biometals you own, with the rest marked not yet. ZX Advent lists the fifteen A-trans forms
  (Model A, the Mega Men and Pseudoroids, Vent and Model a) as the game names them, owned or not yet.
- **STATUS**, the hunter log: life as a segmented bar, E-Crystals and play time; in Mega Man ZX each Sub Tank you have
  with how full it is. Pack 0.4: where you are. Mega Man ZX gives the area as the game numbers it (Area A-2, Area X-1 ...),
  with its name where the Transerver names it (Forest, Guardian HQ ...); ZX Advent gives the place as its Rough Map names
  it (Hunter's Camp1, Oil Field3 ...). **The names are read from your ROM**, so no game text is kept in the pack.
- **MAP** (pack 0.4): Mega Man ZX has a tile for each area, A to O and X, named as the Transerver names it (Forest, Power
  Plant, Guardian HQ ...; areas it does not stop in show their letter), with the Transerver's stop in each; your area is
  lit with the sub-area you are in. ZX Advent lists every place on its Rough Map, grouped into its areas (Train 1 to 4,
  Hunter's Camp 1 to 4 ...), with your room lit. It is a schematic: which sub-areas each ZX area has, and the paths
  between places, are not drawn yet.
- Memory map: [RAM.md](RAM.md), my own mapping with `tests/probe.c`; how each address was checked is written there.

## Not read yet
- The paths between areas, ZX's sub-areas, and which areas are cleared, in both games.
- Mega Man ZX: biometal levels, the chosen hero (Vent or Aile), missions and secret disks.
- Mega Man ZX Advent: Sub Tanks (the bytes found do not follow one clear rule, see [RAM.md](RAM.md)), the form in use, the chosen hero (Grey or Ashe), missions and medals.

## Checking
- `node tests/pack_preview.js packs/mmzx GAME RAMDUMP OUTDIR` renders the page from a `tests/probe.c` dump (stage the app
  first with `PACK_DIR=app PACK=app tools/stage_pack.sh`); it fails on page errors, requests off the page's origin and
  text cut off, in every theme (`PREVIEW_THEME`).
- The page was compared with each game's own pause screen at the same moment, with values set through memory: ZX showed
  Model ZX, ×3, 123 EC, 0:04'44 and three Sub Tanks (full, half, a quarter); ZX Advent ×5, 300 EC and 0:02'22. The page
  showed the same.
- Owned models (0.3): ZX early in the game (Model X only) and a save near the end (all seven); ZX Advent on a finished
  file (all fifteen) and with bits cleared, against the A-trans wheel.
- Where you are (0.4): ZX at Area X-1 (where all three of the user's save files are, as the game's load screen says) and
  after taking the Transerver to each of its first eight stops (A-2, B-2, C-2, D-2, E-7, F-5, G-5, I-3), each matching the
  area sign in the game; ZX Advent at Hunter's Camp1, after walking to Hunter's Camp2, and in Mysterious Lab1 at the start
  of a new game, each matching the Rough Map.

Fan-made and unofficial; not affiliated with Capcom or Nintendo. No ROM, art or text from the games is included.
