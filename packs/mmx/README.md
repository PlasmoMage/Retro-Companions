# Mega Man X Companion

Part of [Retro Companions](../../README.md). Game pack: this folder; build with `PACK=mmx tools/build_apk.sh`. Also built into Mega Man Companion 0.13 ([downloads](../../downloads/README.md#mega-man-companion-version-013)), the Mega Man franchise app, with the same pages.
Its own app, MMX Companion, is retired in favour of Mega Man Companion: [moving saves](../../downloads/README.md#moving-from-mm-mmx-or-mmbn-companion-to-mega-man-companion).

A companion for **Mega Man X, X2 and X3** (SNES, USA), from pack 1.5 **Mega Man X4, X5 and X6** (PS1, USA) and, from
pack 1.6, **Mega Man Maverick Hunter X** (PSP, USA). The PS1 games play in Mega Man Companion (0.3 on) and the PSP game
in Mega Man Companion 0.10 on, not in the SNES app below (which stays at 1.4).

**Version 1.4**: [download MMX-Companion-1.4.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-x/MMX-Companion-1.4.apk) (also in `downloads/mega-man-x/`). Android 7.0 or newer;
installs over 1.2 and 1.3 and keeps your ROM, saves and save states. 1.4 has the new app icon. Since 1.3 it runs on the new shared
base (the one that also plays NES and GBA); for Android 6.0, [1.2](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/mega-man-x/MMX-Companion-1.2.apk) stays available.

## Screenshots
<p align="center">
  <img src="docs/screenshots/mega-man-x.png" width="32%" alt="Mega Man X in Storm Eagle's stage on the top screen, its INVENTORY page on the bottom">
  <img src="docs/screenshots/mega-man-x2.png" width="32%" alt="Mega Man X2 in Morph Moth's stage on the top screen, its MAP page (stage select) on the bottom">
  <img src="docs/screenshots/mega-man-x3.png" width="32%" alt="Mega Man X3 in Neon Tiger's stage on the top screen, its INVENTORY page on the bottom">
</p>

Mega Man X, X2 and X3 on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo). Each is a
real frame from the app's emulator core (bsnes) and the companion page read from that same moment's memory, so both
screens agree. Each game is a few seconds into a stage picked from the stage select. The four bosses already beaten (with
their weapons), the Heart Tanks, Sub Tanks and armor from their stages, and in X3 the meeting with Bit, were set through
memory for the pictures, at the addresses the page reads ([RAM_X1](../../docs/RAM_X1.md), [RAM_X2](../../docs/RAM_X2.md), [RAM_X3](../../docs/RAM_X3.md));
a game over then brought each game to its stage select with that progress. Life and lives are the game's own. They are
composed on a computer by `tests/dual_screenshot.py` (pages by `tests/page_preview.js`), not photographed on a device.

<p align="center">
  <img src="docs/screenshots/mega-man-x4.png" width="32%" alt="Mega Man X4 in Sky Lagoon on the top screen, its INVENTORY page on the bottom">
  <img src="docs/screenshots/mega-man-x5.png" width="32%" alt="Mega Man X5 in the opening stage on the top screen, its INVENTORY page on the bottom">
  <img src="docs/screenshots/mega-man-x6.png" width="32%" alt="Mega Man X6 in the opening stage on the top screen, its INVENTORY page on the bottom">
</p>

X4, X5 and X6 the same way, from the probe's PS1 core (Beetle PSX, shown at 4:3), in each game's opening stage as X.
Weapons, tanks, Heart Tanks (and X4's armor) were set through memory at the addresses the page reads; life and lives
are the game's own.

<p align="center">
  <img src="docs/screenshots/maverick-hunter-x.png" width="32%" alt="Mega Man Maverick Hunter X in Armored Armadillo's stage on the top screen, its INVENTORY page on the bottom">
</p>

Maverick Hunter X from the probe's PSP core (PPSSPP, at the PSP's 480x272), on a real save made on a PSP (Chill Penguin
beaten, one Sub Tank), in Armored Armadillo's stage after a few Shotgun Ice shots; everything on the page is the game's own.

## What works now
- **The Hunter Console (pack 1.8, Mega Man Companion 0.12):** three pages in place of INVENTORY, MAP and HELP.
  **STATUS** has life as a ring, lives, the X-Buster, each weapon with a segmented energy bar, the Sub Tanks with their
  fill and the Heart Tanks out of 8. **ARMOR** draws the four armor parts as plates (head, arms, body, legs) lit as you
  find them; tap one for the stage it is in. **ROUTE** lists the Mavericks with their weapon icons, ticks off the items
  in the tapped stage and keeps each weakness hidden until you tap TAP TO REVEAL. The armor is drawn as plain shapes in
  CSS, not traced from the game. The screenshots above were taken before 1.8 and show the earlier pages.
- **Maverick Hunter X (pack 1.7, PSP):** life, max life, lives, the Mavericks beaten, each weapon with its energy, how
  many Heart Tanks, the Sub Tanks with their fill, the four armor parts and the Hadouken are read from the game (1.6
  read only life and lives). MAP has the remake's stage names and its item places (the armor capsules moved from the
  SNES game's stages), written by hand from Tim's guide on Mega Man Network (http://megaman.retrofaction.com); HELP
  has its tips on the Hadouken, Zero's Buster and which stages change others. Recognised by the disc's serial (ULUS-10068) in an .iso or .cso. Memory map: [RAM_MHX](docs/RAM_MHX.md).
- **X4, X5, X6 (pack 1.5, PS1):** whether you play X or Zero, life, lives, Heart Tanks, Sub Tanks (with their fill in
  X4 and X5), the Weapon and EX Tanks, each boss's weapon with its energy (or, as Zero, the technique he learned; named
  by boss in X6), X4's armor parts, the Fourth Armor in X5, X6's Nightmare Souls. MAP ticks off the eight bosses.
  Recognised by the disc's serial. Memory maps: [RAM_X4](docs/RAM_X4.md), [RAM_X5](docs/RAM_X5.md), [RAM_X6](docs/RAM_X6.md).
  Not yet: weaknesses and stage names for X5 and X6 (not written up rather than guessed), rescued Reploids and their
  parts (X5, X6), X5's Falcon and Gaea armor, the current stage and boss life on PS1.
- One app for all three games. The game is recognised from the cartridge header (USA releases; X1 revision 0 or 1).
  Each game keeps its own save states.
- X2 and X3's Cx4 chip runs on bsnes's built-in substitute (HLE), so no firmware file is needed.
- Bottom bar: **INVENTORY** (Heart Tanks, Sub Tanks, armor, weapons, extras), **MAP** (stage select with what each stage holds),
  **HELP** (boss weaknesses, hidden until you ask, plus tips), and settings.
- **Mega Man X reads the game live**: life and max life, lives, Heart Tanks, Sub Tanks, armor, each weapon with its energy,
  the Hadouken, and the boss's life during boss fights. MAP ticks off each Heart Tank, Sub Tank and capsule in its stage
  as you collect it (locations read from the game's own stage data).
  The current stage shows in the top bar and on MAP. Stages count as beaten once you have their weapon (the game itself
  keeps no other record). Memory map: `docs/RAM_X1.md`.
- **Mega Man X2 reads the game live** the same way, plus Giga Crush, the Shoryuken, and the X-Hunters: how many are
  beaten (Zero's parts) and which stage each one is waiting in (also marked on MAP). Memory map: `docs/RAM_X2.md`.
- **Mega Man X3 reads the game live** too, plus Hyper Charge, the four ride armor modules, the enhancement chips and
  the gold armor. MAP lists each stage's Heart Tank, Sub Tank, capsule and ride armor module. Memory map: `docs/RAM_X3.md`.
- X3's story is read too: Bit and Byte (met, got away or destroyed, and in which stage), Vile, whether Zero can still
  be called in, and the beam saber.
- On one screen (Retroid Pocket 5) the game fills the screen and the companion page slides in over it: swipe right from
  the left edge (a faint tab marks the spot) or press R3. Swipe it back, tap the game or press R3 again to hide it.
  The start screen opens it by itself. Settings also offer GAME BIGGER, EVEN or PAGE BIGGER to keep the page always in
  view beside the game instead; the page switches to a compact style when its pane is small.
- From the base app: 8 save-state slots, fast-forward with music at normal speed, screen filters, RetroAchievements (softcore),
  button mapping, a memory viewer and RAM snapshot/diff under DEBUG.

## Shared base and template
The app is a shared shell (emulator, screens, states, settings, achievements) plus a game pack. Mega Man X is `packs/mmx`;
`packs/example` is a small pack to copy. `docs/TEMPLATE.md` explains how to make a companion for another SNES, NES or GBA game and
build it as its own app (`PACK=name tools/build_apk.sh`).

## Planned
- Drawn stage maps with your position and item locations.
- Password tool, missable tracker (X-Hunters, Zero's parts, Vile, Bit and Byte), tap-to-switch weapons, practice/speedrun mode.
