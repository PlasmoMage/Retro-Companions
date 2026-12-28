# Mega Man Star Force (DS)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Mega Man Companion 0.14 (first in 0.5)
([downloads](../../downloads/README.md#mega-man-companion-version-014)), the Mega Man franchise app. It has no app of its own.

A companion for **Mega Man Star Force** (**Pegasus**, **Leo**, **Dragon**), **Mega Man Star Force 2** (**Zerker x Ninja**,
**Zerker x Saurian**) and **Mega Man Star Force 3** (**Black Ace**, **Red Joker**), all DS, USA. The game is recognised from
the cartridge header. Everything is read live from the game's memory; the pack never writes to it.

## Screenshots
<p align="center">
  <img src="docs/screenshots/mega-man-star-force-pegasus.png" width="32%" alt="Star Force Pegasus: the Transer's PERSONAL screen on top with the STATUS page open over it; the Transer menu below">
  <img src="docs/screenshots/mega-man-star-force-leo.png" width="32%" alt="Star Force Leo: the PERSONAL screen on top with the STATUS page open over it; the Transer menu below">
  <img src="docs/screenshots/mega-man-star-force-dragon.png" width="32%" alt="Star Force Dragon: the SAVE screen with play time on top with the STATUS page open over it; the Transer menu below">
</p>
<p align="center">
  <img src="docs/screenshots/mega-man-star-force-2.png" width="32%" alt="Star Force 2 Zerker x Saurian: the STATUS page open over the top screen; the menu with HP 45/100 below">
  <img src="docs/screenshots/mega-man-star-force-3.png" width="32%" alt="Star Force 3 Black Ace: the Save screen with play time on top with the STATUS page open over it">
</p>

Each version on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo). On two screens the
app keeps both DS screens for the game, the upper one on top and the lower one below, and the companion page opens as a
drawer over the top screen. Each picture is a real frame from the probe's DS core (melonDS) and the page read from that
same moment's memory, so the page and the game agree. HP, max HP, level and (Leo, Star Force 3) play time were set through
memory for the pictures, at the addresses the page reads ([RAM.md](RAM.md)). They are composed on a computer by
`tests/dual_screenshot.py` (pages by `tests/pack_preview.js` with `PREVIEW_SCALE=2` at 403x540), not photographed on a device.

## What works now
- Pack 0.3: STATUS opens with the Navi Terminal header (as the Battle Network pack) and draws HP as a segmented bar.
- **STATUS**, Star Force: HP against max HP, level and play time, and which version is running. The three versions keep
  these values at the same addresses.
- **STATUS**, Star Force 2: HP (as the menu's HP box shows it) and play time; both versions share the addresses.
- **STATUS**, Star Force 3: play time (Red Joker keeps it 0x20 bytes after Black Ace).
- Memory map: [RAM.md](RAM.md), my own mapping with `tests/probe.c`; how each address was checked is written there.

## Not read yet
- Zenny, in all three games: no byte that changes it was found (see [RAM.md](RAM.md)); it may be kept encoded.
- Star Force 2: max HP (not stored plainly; probably worked out from HP Memory). Star Force 3: HP and max HP, the Mega
  and Giga card counts. HP in Star Force 3 is only shown in battle, which the test games had not reached.
- Battle Cards and the folder, Brothers, the Library, Link Power.

## Checking
- `node tests/pack_preview.js packs/mmsf GAME RAMDUMP OUTDIR` renders the page from a `tests/probe.c` dump (stage the app
  first with `PACK_DIR=app PACK=app tools/stage_pack.sh`); it fails on page errors, requests off the page's origin and
  text cut off, in every theme (`PREVIEW_THEME`).
- The page was compared with the game's PERSONAL and SAVE screens at the same moment, in all three versions, with values
  set through memory: Pegasus 75/120 LV 3, Leo 55/110 LV 4, Dragon 90/130 and 00:05 played; Star Force 2 Ninja 0:42
  played and HP 75, Saurian 1:00 played and HP 45/100; Star Force 3 Black Ace 0:37 and Red Joker 1:00 played. The page
  showed the same.

Fan-made and unofficial; not affiliated with Capcom or Nintendo. No ROM, art or text from the games is included.
