# Mega Man Zero (GBA)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Mega Man Companion 0.15 (first in 0.4)
([downloads](../../downloads/README.md#mega-man-companion-version-015)), the Mega Man franchise app. It has no app of its own.

A companion for **Mega Man Zero, Zero 2, Zero 3 and Zero 4** (GBA, USA; Zero 1 is the USA/Europe cartridge). The game
is recognised from the cartridge header. Everything is read live from the game's memory; the pack never writes to it.

## Screenshots
<p align="center">
  <img src="docs/screenshots/mega-man-zero.png" width="24%" alt="Mega Man Zero at the Resistance Base with Ciel asking which mission on the top screen; the STATUS page with the mission she offers and the mission docket on the bottom">
  <img src="docs/screenshots/mega-man-zero-2.png" width="24%" alt="Mega Man Zero 2 at the start of the Temple of Wind mission on the top screen, its STATUS page with Temple of Wind lit on the bottom">
  <img src="docs/screenshots/mega-man-zero-3.png" width="24%" alt="Mega Man Zero 3 in the Twilight Desert on the top screen, its STATUS page with Twilight Desert lit on the bottom">
  <img src="docs/screenshots/mega-man-zero-4.png" width="24%" alt="Mega Man Zero 4 in the Artificial Sun on the top screen, its STATUS page with Artificial Sun lit on the bottom">
  <img src="docs/screenshots/mega-man-zero-4-map.png" width="24%" alt="Mega Man Zero 4 in the Artificial Sun on the top screen, its MAP page on the bottom: a tile per area with Artificial Sun lit">
</p>

Each game on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo). Each is a real frame
from the probe's GBA core (mGBA) and the companion page read from that same moment's memory, so both screens agree. All
four are from real saves, and every value on their pages is the save's own. Mega Man Zero (pack 0.3) is at the base
with Ciel's mission menu open, and the mission she offers on the page is the one on her menu (its life of 64 is the
save's own; the game draws life past 32 in cyan). Zero 2, 3 and 4 (pack 0.4) are in Temple of Wind, Twilight Desert and
Artificial Sun, with that area lit on the STATUS page. They are composed on a computer by `tests/dual_screenshot.py`
(pages by `tests/pack_preview.js` with `PREVIEW_SCALE=2` at 620x540, Hunter Console theme), not photographed on a device.

## What works now
- **STATUS**, the Resistance docket (pack 0.2): life (with max life in Zero 1 and 2) and the rank letter (F to S) in the
  header; lives, E-Crystals and play time; the Sub Tanks with how full each is as segmented bars (Zero 1, 3 and 4).
  Zero 1 (pack 0.3): the mission Zero is on (or that he is between missions, at the base), the missions Ciel offers
  right now, and the docket of all 16 missions with the current one marked. Zero 2 to 4 (pack 0.4): the area Zero is in
  (or that he is at the base or the caravan), with its mission and boss as the trans server's card writes them (Zero 3
  and 4). **The area names are read from your ROM** (the game's own text), so nothing of the game is kept in the pack.
- **MAP** (pack 0.5): a tile for the base (or the caravan) and each area, in the game's mission order, with the area's
  mission and boss in Zero 3 and 4 and the one Zero is in lit (the area list moved here from STATUS). Zero 1: a tile per
  mission of its docket. There are no paths between areas to draw: each is a mission of its own, sent to from the base (the caravan) by
  the Trans Server, and the page says so. Which areas are cleared is not read yet.
- **LOADOUT** (was GEAR): Zero 1 and 2: each weapon you have with its level in stars, as the pause screen draws them. Zero 3 and 4:
  which EX skills you have learned. Zero 1 and 3: every Cyber-elf by name and type, found or not, and the ones used
  up. Zero 4: the Cyber-elf's
  Nurse, Animal and Hacker levels against its maximum. Each game lists what it does not read yet.
- Memory map: [RAM.md](RAM.md), my own mapping with `tests/probe.c`; how each address was checked is written there.

## Not read yet
- Which missions are cleared in Zero 2, 3 and 4 (see [RAM.md](RAM.md#not-mapped-any-game)).
- Mission ranks and scores, and the code name (the byte is known in Zero 1 and 3, the list of names is not).
- Zero 2: Sub Tanks, EX skills and Cyber-elves. Zero 3: chips. Zero 4: chips and parts. Zero 3 and 4: max life.

## Checking
- `node tests/pack_preview.js packs/mmz GAME RAMDUMP OUTDIR` renders both pages from a `tests/probe.c` dump (stage the app
  first with `PACK_DIR=app PACK=app tools/stage_pack.sh`); it fails on page errors, requests off the page's origin and
  text cut off, in every theme (`PREVIEW_THEME`).
- Each page was compared with the game's own pause screen at the same moment, for all four games. Zero 1's mission
  docket was compared with Ciel's menu and the stage loaded, at the base and in mission 3.
- MAP (0.5) lights the same area or mission as STATUS, from the same byte; rendered for all four games in every theme at
  620x540 and 403x540.

Fan-made and unofficial; not affiliated with Capcom or Nintendo. No ROM, art or text from the games is included.
