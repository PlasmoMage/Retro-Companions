# Castlevania Companion

Part of [Retro Companions](../../README.md). Game pack: this folder.

A companion for six Castlevania games (USA): **Harmony of Dissonance, Circle of the Moon and Aria of Sorrow** (GBA) and
**Dawn of Sorrow, Portrait of Ruin and Order of Ecclesia** (DS).
It is the first companion that plays DS games.

**Version 0.3**: [download CV-Companion-0.3.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/castlevania/CV-Companion-0.3.apk) (also in `downloads/castlevania/`). Android 7.0 or newer.
Test build: checked in the emulator on a computer, not yet on a handheld.

## Screenshots
<p align="center">
  <img src="docs/screenshots/harmony-of-dissonance.png" width="32%" alt="Harmony of Dissonance on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/circle-of-the-moon.png" width="32%" alt="Circle of the Moon on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/aria-of-sorrow.png" width="32%" alt="Aria of Sorrow on the top screen, its COLLECT page (souls) on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/dawn-of-sorrow.png" width="32%" alt="Dawn of Sorrow: the DS upper screen with the STATUS page open over it on the top screen, the DS lower screen on the bottom">
  <img src="docs/screenshots/portrait-of-ruin.png" width="32%" alt="Portrait of Ruin: the DS upper screen with the STATUS page open over it on the top screen, the DS lower screen on the bottom">
  <img src="docs/screenshots/order-of-ecclesia.png" width="32%" alt="Order of Ecclesia: the DS upper screen with the STATUS page open over it on the top screen, the DS lower screen on the bottom">
</p>

All six games on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo). Each is a real
frame from the app's emulator core, and the companion page is read from that same moment's memory, so both agree (HP,
hearts, the souls Soma wears). The GBA games (top row) show the game above and the page below. A DS game keeps both
displays for its own two screens, so on the DS games (bottom row) the page is the drawer, shown open from the left edge
over the DS upper screen. All are early in a new game; no progress was set through memory. They are composed on a
computer by `tests/dual_screenshot.py` (pages by `tests/page_preview.js`), not photographed on a device.

In the one app (Retro Companions 0.9 on) the page follows the player's theme; pack 0.4 gives the tabs icons (a star,
a chest, a book and a question mark). `tests/fixture.py` makes test memory for Aria of Sorrow, set by hand (no ROM or
save), for trying the page in every theme: `tests/theme_matrix.sh` in the repository root.

## What works now
- **Six games, one app.** GBA games are recognised by the game code, DS games by the game code at 0x0C of the cartridge header.
  Each game keeps its own saves and save states.
- **DS screens:** on a phone with two displays (Retroid Pocket Duo), the top screen is on the main display and the lower screen,
  with touch, on the second display. The companion page then slides in from the left edge. On one display, the two screens sit
  one above the other or side by side (⚙ → DS screens; AUTO picks the bigger fit). Touch the lower screen to tap or drag (Magic
  Seals, menus).
- **STATUS** (live): level, HP, MP, hearts (each with its maximum), EXP, gold, play time, the area (Portrait of Ruin, Order of Ecclesia) and the souls you wear
  (Dawn of Sorrow); every boss, ticked as it falls.
- **COLLECT** (live): souls by colour (Aria of Sorrow, Dawn of Sorrow) with counts, Portrait of Ruin's sub-weapons, skills, spells, Dual
  Crushes and relics, Order of Ecclesia's glyphs and relics, Harmony of Dissonance's relics, spell books and whip upgrades, Circle of
  the Moon's DSS cards.
- **EXTRAS** (live): quests (Portrait of Ruin, Order of Ecclesia), the villagers of Wygol, Harmony of Dissonance's furniture,
  Circle of the Moon's magic items and max ups, the souls still to find (Aria and Dawn of Sorrow). **HELP**: tips, including each
  game's better ending.
- Names come from each game's own text; the memory map, with what was checked in play: [packs/castlevania/RAM.md](RAM.md).
- From the base app: 8 save-state slots, fast-forward, screen filters, RetroAchievements (softcore, DS included), button mapping.
- Build: `PACK=castlevania tools/build_apk.sh` (signed with `tools/cvcompanion.keystore`, kept out of git).

## Planned
- Map completion; the NES games (Castlevania, Simon's Quest, Dracula's Curse); boss HP during fights.
