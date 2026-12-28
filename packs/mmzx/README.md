# Mega Man ZX (DS)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Mega Man Companion 0.13 (first in 0.5)
([downloads](../../downloads/README.md#mega-man-companion-version-013)), the Mega Man franchise app. It has no app of its own.

A companion for **Mega Man ZX** and **Mega Man ZX Advent** (DS, USA). The game is recognised from the cartridge header.
Everything is read live from the game's memory; the pack never writes to it.

## Screenshots
<p align="center">
  <img src="docs/screenshots/mega-man-zx.png" width="40%" alt="Mega Man ZX's pause screen on the top screen with the STATUS page open over it; the game's lower screen below">
  <img src="docs/screenshots/mega-man-zx-advent.png" width="40%" alt="Mega Man ZX Advent's pause screen on the top screen with the STATUS page open over it; the game's map below">
</p>

Each game on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo). On two screens the app
keeps both DS screens for the game, the upper one on top and the lower one below, and the companion page opens as a drawer
over the top screen. Each picture is a real frame from the probe's DS core (melonDS) and the page read from that same
moment's memory, so the page and the pause screen agree. Life, lives, E-Crystals, Sub Tanks and the biometal were set
through memory for the pictures, at the addresses the page reads ([RAM.md](RAM.md)); play time is the game's own. They are
composed on a computer by `tests/dual_screenshot.py` (pages by `tests/pack_preview.js` with `PREVIEW_SCALE=2` at 403x540),
not photographed on a device.

## What works now
- **BIOMETAL** (pack 0.2): life and lives in the header; Mega Man ZX lists the seven biometals with the one in use lit
  (Model X, ZX, HX, FX, LX, PX, OX, or none), a two-part emblem drawn in CSS, and what that form fights with (written by
  hand). ZX Advent shows Model A.
- **STATUS**, the hunter log: life as a segmented bar, E-Crystals and play time; in Mega Man ZX each Sub Tank you have
  with how full it is. The screenshots above were taken before 0.2 and show the earlier STATUS page.
- Memory map: [RAM.md](RAM.md), my own mapping with `tests/probe.c`; how each address was checked is written there.

## Not read yet
- Mega Man ZX: which biometals you own and their levels, the chosen hero (Vent or Aile), missions and secret disks.
- Mega Man ZX Advent: Sub Tanks (the bytes found do not follow one clear rule, see [RAM.md](RAM.md)), the form in use and
  the forms you own, the chosen hero (Grey or Ashe), missions and medals.

## Checking
- `node tests/pack_preview.js packs/mmzx GAME RAMDUMP OUTDIR` renders the page from a `tests/probe.c` dump (stage the app
  first with `PACK_DIR=app PACK=app tools/stage_pack.sh`); it fails on page errors, requests off the page's origin and
  text cut off, in every theme (`PREVIEW_THEME`).
- The page was compared with each game's own pause screen at the same moment, with values set through memory: ZX showed
  Model ZX, ×3, 123 EC, 0:04'44 and three Sub Tanks (full, half, a quarter); ZX Advent ×5, 300 EC and 0:02'22. The page
  showed the same.

Fan-made and unofficial; not affiliated with Capcom or Nintendo. No ROM, art or text from the games is included.
