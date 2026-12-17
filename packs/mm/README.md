# Mega Man Companion (NES)

Part of [Retro Companions](../../README.md). Game pack: this folder. In the one app this pack is built in. Also built into Mega Man Companion 0.1 ([downloads](../../downloads/README.md#mega-man-companion-version-01)), the Mega Man franchise app, with the same pages.

A companion for **Mega Man 1, 2, 3, 4, 5 and 6** (NES, USA).

**Version 0.3**: [download MM-Companion-0.3.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-nes/MM-Companion-0.3.apk) (also in `downloads/mega-man-nes/`). Android 7.0 or newer.
Test build: checked in the emulator on a computer, not yet on a handheld.

## Screenshots
<p align="center">
  <img src="docs/screenshots/mega-man.png" width="32%" alt="Mega Man in Cut Man's stage on the top screen, its INVENTORY page on the bottom">
  <img src="docs/screenshots/mega-man-2.png" width="32%" alt="Mega Man 2 in Air Man's stage on the top screen, its MAP page (stage select) on the bottom">
  <img src="docs/screenshots/mega-man-3.png" width="32%" alt="Mega Man 3 in Snake Man's stage on the top screen, its INVENTORY page on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/mega-man-4.png" width="32%" alt="Mega Man 4 in Dive Man's stage on the top screen, its MAP page (stage select) on the bottom">
  <img src="docs/screenshots/mega-man-5.png" width="32%" alt="Mega Man 5 in Gravity Man's stage on the top screen, its INVENTORY page on the bottom">
  <img src="docs/screenshots/mega-man-6.png" width="32%" alt="Mega Man 6 in Wind Man's stage on the top screen, its INVENTORY page on the bottom">
</p>

Mega Man 1 to 6 on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo). Each is a real
frame from the app's emulator core (FCEUmm) and the companion page read from that same moment's memory, so both screens
agree. Each game is a few seconds into a stage picked from the stage select of a new game. The Robot Masters already
beaten (with their weapons and items) and the tanks were set through memory for the pictures, at the addresses the page
reads ([RAM.md](RAM.md)); life and lives are the game's own. They are composed on a computer by `tests/dual_screenshot.py`
(pages by `tests/page_preview.js`), not photographed on a device.

## What works now
- **Six games, one app.** The app recognises which one you picked by a checksum of the file (USA releases; Mega Man 4
  is the Rev 1 dump). Each game keeps its own save states.
- Bottom bar, laid out like Mega Man X's: **INVENTORY**, **MAP** (stage select), **HELP** (boss weaknesses, hidden until
  you ask, plus tips).
- **Every game reads the game live:** life, lives, E-tanks (and Mega Man 5's M-tanks), each weapon with its energy, and
  the helpers (Mega Man 2's Items 1-3, Rush Coil, Marine and Jet, Mega Man 4's Wire and Balloon, Mega Man 5's Super
  Arrow and Beat, Mega Man 6's Power and Jet adaptors, Beat and Energy Balancer). The current stage shows in the top bar and on MAP.
- MAP ticks off each Robot Master as you beat them (read from the weapons you own, as the games themselves do) and says
  what else each boss gives (Mega Man 2's items, the Rush adaptors).
- Mega Man 3: the Doc Robot stages and how many are done. Mega Man 5: the eight M-E-G-A-M-A-N-V plates. Mega Man 6: the four B-E-A-T plates.
- Boss life during boss fights in Mega Man 1, 2, 3 and 4.
- Memory map, with how each address was found: [packs/mm/RAM.md](RAM.md).
- From the base app: 8 save-state slots, fast-forward, screen filters, RetroAchievements (softcore), button mapping.
- Build: `PACK=mm tools/build_apk.sh` (signed with `tools/mmnescompanion.keystore`, kept out of git).

## Planned
- Boss life in Mega Man 5 and 6; where Mega Man 4's Wire and Balloon, Mega Man 5's plates and Mega Man 6's Energy Balancer are found.
