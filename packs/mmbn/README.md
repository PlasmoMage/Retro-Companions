# MMBN Companion (Mega Man Battle Network)

Part of [Retro Companions](../../README.md). Game pack: this folder. Also built into Mega Man Companion 0.15 ([downloads](../../downloads/README.md#mega-man-companion-version-015)), the Mega Man franchise app, with the same pages.
Its own app, MMBN Companion, is retired in favour of Mega Man Companion: [moving saves](../../downloads/README.md#moving-from-mm-mmx-or-mmbn-companion-to-mega-man-companion).

A companion for **every Mega Man Battle Network game on the GBA** (USA): BN1, BN2, BN3 White and Blue, BN4 Red Sun and
Blue Moon, BN5 Team ProtoMan and Team Colonel, BN6 Cybeast Gregar and Falzar.

**Version 0.3**: [download MMBN-Companion-0.3.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/battle-network/MMBN-Companion-0.3.apk) (also in `downloads/battle-network/`). Android 7.0 or newer.
It installs over 0.1 and 0.2 and keeps your saves. Test build: the pages were checked on a computer against each ROM and a new
game's memory, not yet on a handheld.

**New in 0.3** (this APK, and pack 0.3 in the Retro Companions app's pack catalog): BN4 Red Sun and Blue Moon keep reading your folder, library,
HP and Zenny after the game moves its save data in memory (0.2 stopped reading them part-way through play). BN5 and BN6
find their save data the same way.

## Screenshots
<p align="center">
  <img src="docs/screenshots/battle-network-1.png" width="32%" alt="Mega Man Battle Network on the top screen, its FOLDER page on the bottom">
  <img src="docs/screenshots/battle-network-3-white.png" width="32%" alt="Mega Man Battle Network 3 White on the top screen, its GUIDE page (mystery data) on the bottom">
  <img src="docs/screenshots/battle-network-6-cybeast-gregar.png" width="32%" alt="Mega Man Battle Network 6 Cybeast Gregar on the top screen, its FOLDER page on the bottom">
  <br>
  <img src="docs/screenshots/battle-network-3-blue.png" width="32%" alt="Mega Man Battle Network 3 Blue in a story scene on the top screen, its FOLDER page as the Navi Terminal (pack 0.5) on the bottom">
  <img src="docs/screenshots/battle-network-2.png" width="32%" alt="Mega Man Battle Network 2 with MegaMan on the Net on the top screen, its MAP page with KotoSquare1 lit on the bottom">
  <img src="docs/screenshots/battle-network-4-red-sun.png" width="32%" alt="Mega Man Battle Network 4 Red Sun with Lan in his room on the top screen, its MAP page with Lan's Room lit on the bottom">
  <img src="docs/screenshots/battle-network-6-map.png" width="32%" alt="Mega Man Battle Network 6 Cybeast Gregar with MegaMan in Underground2 on the top screen, its MAP page on the bottom: Underground2 lit, leading to Underground1 and ImmortalArea">
  <img src="docs/screenshots/battle-network-1-map.png" width="32%" alt="Mega Man Battle Network with MegaMan in Internet 16 on the top screen, its MAP page with Internet 16 lit on the bottom">
</p>

Battle Network 1, 3 White and 6 Cybeast Gregar on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a
Retroid Pocket Duo). Each is a real frame from the app's emulator core and the companion page read from that same
moment's memory, so both screens agree. They are early in a new game; no progress was set through memory. They are
composed on a computer by `tests/dual_screenshot.py` (pages by `tests/page_preview.js`), not photographed on a device.
Battle Network 3 Blue (pack 0.5, Hunter Console theme) is the same kind of picture made from a finished save: every value
on its page is the save's own, read by `tests/pack_preview.js` with `PREVIEW_SCALE=2` at 620x540.
Battle Network 2 and 4 Red Sun (pack 0.7) show the MAP page from finished saves in the same way: the lit room is where the
save put MegaMan (KotoSquare1, on the Net) and Lan (his room), and the game's own PET said the same at that moment.
Battle Network 6 Cybeast Gregar (MAP, pack 0.8) is from the user's save, with MegaMan in Underground2 (the game's banner
says so too): the page shows where that room leads and which areas Underground joins, read from the ROM's exit tables.
Battle Network (MAP, pack 0.7) is from the user's save, with MegaMan on the four big panels of Internet 16.

## What works now
- One app for all ten games, recognised from the game code; each keeps its own saves and save states.
- **Chip data comes from your ROM**: names, codes, damage, element, MB and library numbers are read from the cartridge you
  load, so the lists match the game exactly and nothing of the game is copied into the app.
- **FOLDER** (live), the Navi Terminal (pack 0.5): HP as a segmented bar, Zenny (and BugFrags from BN3 on), library
  totals, every folder you have as chip rows with an element icon and the code as a badge; tap a chip for its card
  (damage, code, element, MB) and the chip's picture. Which Program Advances that folder can make (BN1, BN2).
- **Chip pictures from your ROM (pack 0.6)**: the card in FOLDER and a tapped chip in LIBRARY show the chip's picture,
  decoded by the page from the cartridge you load (each chip record points at its 4-bit tiles and 16-colour palette; the
  page turns them into a small PNG), in all ten games. No picture is kept in the pack; if one can't be read, the
  element icon shows instead. The screenshots here show that icon, not a picture.
- **LIBRARY** (live): every library chip in the game's order, ticked from the game's own library, with the codes you own
  in bold and how many copies you have. BN3 to BN6 split Standard, Mega and Giga. MISSING ONLY shows what is left.
- **NAVIS**: every Navi with its chips (V2, V3 ...; SP and DS in BN4/BN5, EX and SP in BN6), lit once in your library;
  element and weakness hidden until you ask.
- **MAP** (live, pack 0.7), BN2 to BN6: the game's own areas and rooms, with the place names read from your ROM (the
  names the PET or pause menu shows), split into the real world and the Net. The area you are in comes first with your
  room lit, and the marker moves as you play. Pack 0.8: **the paths**. The room you are in shows where its exits lead
  (LEADS TO), and each area the areas it joins (↔), read from the game's own exit tables in your ROM (the same records
  the game uses when you walk through a door or off a Net path). Jacking in and out is not an exit and is not shown. It
  is still a schematic, not a drawn map. BN1 names no places itself: its MAP page has the Net only, with the names and
  numbers of the maps by Mega Boy on Dr. Cossack's Lab (interordi.com/mega_man_pc, used with the user's go-ahead):
  Internet 1 to 16 (with which Internet areas each one leads to), Oven, School, WaterWorks, Traffic Light, Power Plant
  and WWW Server. Each was matched to the game's own area and room numbers with `tests/probe.c`; no picture or text of
  those maps is in the pack.
- **LOG** (was GUIDE): every Program Advance recipe read from the ROM (BN1, BN2); BN3's mystery data (blue and purple), jobs and
  other one-time rewards, ticked live from your save; tips.
- From the base app: 8 save-state slots, fast-forward, screen filters, RetroAchievements (softcore), button mapping.
- Where it all is in the ROM and in memory: [packs/mmbn/RAM.md](RAM.md).
- Build: `PACK=mmbn tools/build_apk.sh` (signed with `tools/mmbncompanion.keystore`, kept out of git).

## Planned
- Program Advance recipes for BN3 to BN6, Navi Customizer programs, styles and souls, and chip locations.
- MAP: a drawn map from the game's own map data; BN1's paths beyond the Internet; names for BN1's real world and its small
  computers (homepages and the like), which the maps above leave out.
