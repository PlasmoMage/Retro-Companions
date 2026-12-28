# Mega Man Legends (PS1) and Mega Man 64 (N64)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Mega Man Companion 0.12 (first in 0.7; Mega Man 64 from 0.9)
([downloads](../../downloads/README.md#mega-man-companion-version-012)), the Mega Man franchise app. It has no app of its own.

A companion for **Mega Man Legends**, **Mega Man Legends 2** and **The Misadventures of Tron Bonne** (PS1, USA), and
**Mega Man 64** (N64, USA), the N64 version of the first Legends. The game is recognised from the disc's serial, or the
cartridge's game code and header title. Everything is read live from the game's memory; the pack never writes to it.

## Screenshots
<p align="center">
  <img src="docs/screenshots/mega-man-legends.png" width="40%" alt="Mega Man Legends' START menu with life, 200 zenny and play time on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/mega-man-legends-2.png" width="40%" alt="Mega Man Legends 2's STATUS screen with 1,200 zenny and 0:00:43 on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/mega-man-64.png" width="40%" alt="Mega Man 64's START menu with life 32 of 80, 1,230 zenny and 00:03 on the top screen, its STATUS page on the bottom">
</p>

Each game on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo). Each picture is a real
frame from the probe's PS1 core (Beetle PSX, shown at 4:3) and the page read from that same moment's memory, so the page
and the game's own menu agree. In Legends, life, zenny and play time are the game's own, after the first Reaverbots of
the tutorial. In Legends 2, zenny (1,200) and life (56) were set through memory for the picture, at the addresses the
page reads ([RAM.md](RAM.md)); max life and play time are the game's own. In Mega Man 64 (from the probe's N64 core,
Mupen64Plus-Next with paraLLEl-RDP, shown at 4:3), life (32 of 80, after the first Reaverbots' hits) and play time are the
game's own, and zenny (1,230) was set through memory. They are composed on a computer by
`tests/dual_screenshot.py` (pages by `tests/pack_preview.js` with `PREVIEW_SCALE=2` at 620x540), not photographed on a device.

## What works now
- Pack 0.3: STATUS opens with the Stage Board strip (as the Classic pack) and draws life as a segmented bar.
- **STATUS**, Legends, Legends 2 and Mega Man 64: life against max life, zenny and play time (hours, minutes and seconds; the
  Legends menu shows hours and minutes).
- **The Misadventures of Tron Bonne**: the disc is recognised and the page names the game, but nothing is read yet.
- Memory map: [RAM.md](RAM.md), my own mapping with `tests/probe.c`; how each address was checked is written there.

## Not read yet
- Legends, Legends 2 and Mega Man 64: buster parts, special weapons, items, the Digger's License.
- Tron Bonne: Gustaff's life, the Servbots and their levels, zenny and play time. The searches made are in
  [RAM.md](RAM.md); none found the life gauge's value, and no screen seen in the first mission showed zenny or play
  time to check them against.

## Checking
- `node tests/pack_preview.js packs/mml GAME RAMDUMP OUTDIR` renders the page from a `tests/probe.c` dump (stage the app
  first with `PACK_DIR=app PACK=app tools/stage_pack.sh`); it fails on page errors, requests off the page's origin and
  text cut off, in every theme (`PREVIEW_THEME`).
- The page was compared with each game's own menu at the same moment: Legends' START menu (200 zenny, 00:01 played,
  life 10 of 80 after four hits) and Legends 2's STATUS screen (0:00:43 played; 1,200 zenny and life 56 set through
  memory), and Mega Man 64's START menu (00:03 played, life 32 of 80 after the first hits, 1,230 zenny set through memory).
  The page showed the same.

Fan-made and unofficial; not affiliated with Capcom, Sony or Nintendo. No disc image, ROM, art or text from the games is included.
