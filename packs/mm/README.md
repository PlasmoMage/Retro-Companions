# Mega Man Companion (NES, Game Boy, SNES, GBA, PS1 and PSP)

Part of [Retro Companions](../../README.md). Game pack: this folder. In the one app this pack is built in. Also built into Mega Man Companion 0.14 ([downloads](../../downloads/README.md#mega-man-companion-version-014)), the Mega Man franchise app, with the same pages.
Its own app, MM Companion (NES), is retired in favour of Mega Man Companion: [moving saves](../../downloads/README.md#moving-from-mm-mmx-or-mmbn-companion-to-mega-man-companion).

A companion for **Mega Man 1, 2, 3, 4, 5 and 6** (NES, USA) and, from pack 0.4, **Mega Man I, II, III, IV and V**
(Game Boy, USA), and from pack 0.5 **Mega Man 7** (SNES, USA) and **Mega Man & Bass** (GBA, USA), and from pack 0.6 **Mega Man 8** (PS1, USA),
and from pack 0.7 **Mega Man Powered Up** (PSP, USA).
The Game Boy, SNES, GBA, PS1 and PSP games play in the one app and in Mega Man Companion (the PSP from 0.10), not in the NES app below.

**NES app, version 0.3**: [download MM-Companion-0.3.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-nes/MM-Companion-0.3.apk) (also in `downloads/mega-man-nes/`). Android 7.0 or newer.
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

<p align="center">
  <img src="docs/screenshots/mega-man-gb-1.png" width="32%" alt="Mega Man: Dr. Wily's Revenge in Cut Man's stage on the top screen, its INVENTORY page on the bottom">
  <img src="docs/screenshots/mega-man-gb-2.png" width="32%" alt="Mega Man II in its first stage on the top screen, its MAP page on the bottom">
  <img src="docs/screenshots/mega-man-gb-3.png" width="32%" alt="Mega Man III in Spark Man's stage on the top screen, its INVENTORY page on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/mega-man-gb-4.png" width="32%" alt="Mega Man IV in its opening stage on the top screen, its INVENTORY page on the bottom">
  <img src="docs/screenshots/mega-man-gb-5.png" width="32%" alt="Mega Man V in its opening stage on the top screen, its INVENTORY page on the bottom">
</p>

The Game Boy games the same way: real frames from the one app's Game Boy core (SameBoy), a second into a stage of a new
game, and the page (one app, Modern Slate) read from that moment's memory. Weapons, tanks and P-chips were set through
memory for the pictures at the addresses the page reads; life and lives are the game's own.

<p align="center">
  <img src="docs/screenshots/mega-man-7.png" width="32%" alt="Mega Man 7 in its opening stage on the top screen, its INVENTORY page on the bottom">
  <img src="docs/screenshots/mega-man-and-bass.png" width="32%" alt="Mega Man & Bass, playing as Bass, in the first stage on the top screen, its INVENTORY page on the bottom">
  <img src="docs/screenshots/mega-man-8.png" width="32%" alt="Mega Man 8 in the intro stage on the top screen, its INVENTORY page on the bottom">
</p>

Mega Man 7 (bsnes), Mega Man & Bass (mGBA, playing as Bass) and Mega Man 8 (Beetle PSX, shown at 4:3) the same way: weapons, tanks and bolts set through memory
at the addresses the page reads; life, lives and the character are the game's own.

<p align="center">
  <img src="docs/screenshots/mega-man-powered-up.png" width="32%" alt="Mega Man Powered Up in the opening level on the top screen, its INVENTORY page on the bottom">
</p>

Mega Man Powered Up from the probe's PSP core (PPSSPP, at the PSP's 480x272), in the opening level after two hits;
life and lives are the game's own.

## What works now
- **The Stage Board (pack 0.8, Mega Man Companion 0.12):** three pages in place of INVENTORY, MAP and HELP. **STAGES** is
  the stage select as a board of tiles, each with its weapon's icon, the ones beaten ticked and the one you are in marked;
  tap one for what it gives and its weakness (hidden until you tap TAP TO REVEAL). **WEAPONS** has the buster and each
  weapon with a segmented energy bar, the helpers, the tanks, life and the counts. **NOTES** has the tapped stage's
  items to tick, 1-ups and tips. The icons are simple shapes drawn in CSS (fire, ice, leaf, gear ...), no game art. The
  screenshots above were taken before 0.8 and show the earlier pages; the values are the same.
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
- **The Game Boy games (pack 0.4, one app and Mega Man Companion):** life, lives, each weapon with its energy, the
  helpers and the weapons from the Mega Man Killers (Mirror Buster, Sakugarne, Screw Crusher, Ballade Cracker), Rush,
  Beat and Tango, and the Carry and Spark Chaser. E-tanks in II, IV and V; W-tanks, SP, EB, P-chips and the B-E-A-T
  letters (IV) or the four gems (V) from the second pause page. MAP ticks off both sets of four bosses. Recognised by the
  cartridge header and its checksum (USA releases).
- **Mega Man 7 (pack 0.5, SNES):** life, lives, the eight weapons with their energy, Rush Coil, Jet and Search, the
  Super Adaptor, Proto Shield and Beat, E-, W- and S-tanks, EX, PU and EB, bolts and the R-U-S-H letters. MAP ticks off
  both sets of four Robot Masters.
- **Mega Man & Bass (pack 0.5, GBA):** which character you play, life, lives, the eight weapons with their energy, Rush
  Search, Beat and Eddie (Mega Man) or Treble Boost (Bass), and bolts. MAP ticks off the eight Robot Masters.
- **Mega Man 8 (pack 0.6, PS1):** life, lives, the eight weapons with their energy, the Mega Ball and bolts. MAP ticks
  off the eight Robot Masters. Recognised by the disc's serial (SLUS-00453).
- **Mega Man Powered Up (pack 0.7, PSP):** life and lives are read from the game. The eight bosses (with Oil Man and Time
  Man) are ticked by hand on INVENTORY and MAP, and weaknesses are left out: neither was found in memory yet.
  Recognised by the disc's serial (ULUS-10091) in an .iso or .cso.
- Memory map, with how each address was found: [packs/mm/RAM.md](RAM.md).
- From the base app: 8 save-state slots, fast-forward, screen filters, RetroAchievements (softcore), button mapping.
- Build: `PACK=mm tools/build_apk.sh` (signed with `tools/mmnescompanion.keystore`, kept out of git).

## Planned
- The Game Boy games: the current stage, boss life, weaknesses, Mega Man V's MH, CL and PG items.
- Mega Man 7 and Mega Man & Bass: the current stage, boss life, weaknesses; Mega Man & Bass's CDs (the count isn't
  stored where it could be found yet, see RAM.md) and the parts bought from Auto.
- Mega Man 8: the current stage, boss life, the parts bought from Dr. Light and Rush's adaptors (see RAM.md).
- Boss life in Mega Man 5 and 6; where Mega Man 4's Wire and Balloon, Mega Man 5's plates and Mega Man 6's Energy Balancer are found.
