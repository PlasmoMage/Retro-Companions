# Castlevania pack

Part of [Retro Companions](../../README.md). Game pack: this folder.

Seventeen Castlevania games (USA), read live: **Castlevania, Simon's Quest and Dracula's Curse** (NES), **Super
Castlevania IV and Dracula X** (SNES), **Bloodlines** (Genesis), **The Castlevania Adventure, Belmont's Revenge and
Legends** (Game Boy), **Symphony of the Night and Chronicles** (PS1), **Harmony of Dissonance, Circle of the Moon and Aria
of Sorrow** (GBA) and **Dawn of Sorrow, Portrait of Ruin and Order of Ecclesia** (DS).

**In Castlevania Companion** with the [Castlevania Checklists](../cvcl/README.md) for the games no emulator here plays:
[download Castlevania-Companion-0.6.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/castlevania-companion/Castlevania-Companion-0.6.apk)
(also in `downloads/castlevania-companion/`). Android 7.0 or newer, arm64. Test build: checked on a computer, not yet on
a handheld.

**CV Companion is retired**: Castlevania Companion plays everything it did. Its last published version stays at
[CV-Companion-0.3.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/castlevania/CV-Companion-0.3.apk);
to take its saves across, see [moving saves](../../downloads/README.md#moving-from-cv-companion-to-castlevania-companion).

## Screenshots
<p align="center">
  <img src="docs/screenshots/harmony-of-dissonance.png" width="32%" alt="Harmony of Dissonance on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/circle-of-the-moon.png" width="32%" alt="Circle of the Moon on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/aria-of-sorrow.png" width="32%" alt="Aria of Sorrow on the top screen, its COLLECT page (souls) on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/dawn-of-sorrow.png" width="32%" alt="Dawn of Sorrow: the DS upper screen with the STATUS page open over it on the top screen, the DS lower screen on the bottom">
  <img src="docs/screenshots/portrait-of-ruin.png" width="32%" alt="Portrait of Ruin: the DS upper screen with the STATUS page open over it on the top screen, the DS lower screen on the bottom">
  <img src="docs/screenshots/order-of-ecclesia.png" width="32%" alt="Order of Ecclesia: the DS upper screen with the Hunter's Fieldbook (HUNTER page) open over it on the top screen, the DS lower screen on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/symphony-of-the-night.png" width="24%" alt="Symphony of the Night on the top screen, the Armoury Cabinet (LOADOUT page) on the bottom">
  <img src="docs/screenshots/symphony-of-the-night-castle.png" width="24%" alt="Symphony of the Night on the top screen, the Castle Cross-section (CASTLE page) on the bottom">
  <img src="docs/screenshots/chronicles.png" width="24%" alt="Castlevania Chronicles on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/bloodlines.png" width="24%" alt="Castlevania: Bloodlines on the top screen, its STATUS page on the bottom">
  <img src="docs/screenshots/legends.png" width="24%" alt="Castlevania Legends on the top screen, its STATUS page on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/order-of-ecclesia-map.png" width="32%" alt="Order of Ecclesia: the MAP drawer showing Dracula's Castle over the DS upper screen, the game's own map of the castle on the DS lower screen">
  <img src="docs/screenshots/symphony-of-the-night-map.png" width="32%" alt="Symphony of the Night on the top screen, the MAP page drawing the explored inverted castle on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/harmony-of-dissonance-map.png" width="32%" alt="Harmony of Dissonance: the game's own Castle B map on the top screen, the MAP page drawing Castle B on the bottom">
  <img src="docs/screenshots/circle-of-the-moon-map.png" width="32%" alt="Circle of the Moon: the game's own map on the top screen, the MAP page drawing the explored castle on the bottom">
  <img src="docs/screenshots/aria-of-sorrow-map.png" width="32%" alt="Aria of Sorrow on the top screen, the Fieldbook's MAP page drawing the explored castle on the bottom">
</p>
<p align="center">
  <img src="docs/screenshots/portrait-of-ruin-map.png" width="32%" alt="Portrait of Ruin: the MAP drawer showing Dracula's Castle over the DS upper screen, the game's own map of the castle on the DS lower screen">
</p>

The games on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo). Each is a real
frame from the app's emulator core, and the companion page is read from that same moment's memory, so both agree (HP,
hearts, the souls Soma wears). The GBA games (top row) show the game above and the page below. A DS game keeps both
displays for its own two screens, so on the DS games (bottom row) the page is the drawer, shown open from the left edge
over the DS upper screen. All are early in a new game, except these. The first Symphony of the Night shot (pack 0.6) is
from a state where relics, hand items and gold were poked in through memory (twelve relics, potions, an orange, Bwaka
knives, 2500 gold, level 14) to show the Armoury Cabinet filled in. The second (CASTLE, COVERAGE; pack 0.7) is from the
user's own 200.6% memory card, in the inverted castle, and the Order of Ecclesia shot (pack 0.7) from the user's own
cleared save (level 1, in the last area) with its BESTIARY page; neither was changed through memory. The MAP shots
(pack 0.8) are from the same card and save: Order of Ecclesia on its pause map, so the drawer's Dracula's Castle can be
set against the game's own map of it below, and Symphony of the Night in the inverted Black Marble Gallery, where the
glowing cell is Alucard. The GBA MAP shots (pack 0.9) are from the user's own files, unchanged: Harmony of Dissonance
(108.1%) and Circle of the Moon (100%) on their own map screens, so the page can be set against them, and Aria of Sorrow
(100%) in play, since its map screen does not draw in the app's GBA core on the computer. The Portrait of Ruin MAP shot (pack 0.10) is
from the user's own save (1000.0%), unchanged, on its pause map, as for Order of Ecclesia. The Legends shot has hearts poked to 9 and two picked up, and Bloodlines (from a state
with 12 gems) is as played; nothing else was set through memory. The last row uses the Gothic Classic theme, Castlevania
Companion's default. They are composed on a
computer by `tests/dual_screenshot.py` (pages by `tests/page_preview.js`), not photographed on a device.

In the one app (Retro Companions 0.9 on) the page follows the player's theme; pack 0.4 gives the tabs icons (a star,
a chest, a book and a question mark). `tests/fixture.py` makes test memory, set by hand (no ROM or save), for Aria of
Sorrow, Harmony of Dissonance, Circle of the Moon, the three DS games and Simon's Quest, for trying the layouts in every
theme: `tests/theme_matrix.sh` in the repository root.

### Three layouts (pack 0.6)
In Gothic Classic each game gets one of three looks; in Modern Slate the same pages keep the plain colours.
- **Armoury Cabinet** (Symphony of the Night, Harmony of Dissonance, Circle of the Moon and the classic games): a vitals
  strip (level, HP, MP, hearts, gold), then walnut-and-brass drawers. LOADOUT: the equipment as plaques with small CSS
  shapes (blade, shield, helm, mail, cloak, ring), attributes and familiars. RELICS: every relic as a card with a
  one-line note written by hand, grouped into powers, familiar cards and Dracula's remains. SUPPLIES (Symphony of the
  Night): the remedies, hand items and armour carried, with their counts read from the game's inventory.
- **Hunter's Fieldbook** (Order of Ecclesia, Dawn of Sorrow, Aria of Sorrow, Portrait of Ruin): a parchment notebook with
  a ribbon. HUNTER: field notes (area, time, EXP) and progress; GLYPHS / SOULS / SKILLS: each entry stamped ABSORBED or
  NOT YET; BESTIARY: the bosses recorded (Order of Ecclesia, pack 0.7: also all 121 entries of the game's Enemies
  guide, with the guide's percentage); QUESTS (Ecclesia, Portrait) or MISSING: villagers rescued, quests and their
  state, or what is still to find.
- **Castle Cross-section** (Symphony of the Night, CASTLE): a drafting-blue drawing of the castle's towers. Each tower is a
  waypoint (blue doors, grates, high ledges, wide gaps, deep water, the ferryman, switches, the inverted castle, Dracula),
  and it lights up when the relics that open it are held. EXPLORE shows the forms you can take and the ways through;
  WAYPOINTS lists each with a hand-written note; COVERAGE shows the castle percentage the file screen shows (pack 0.7)
  and whether Alucard is in the inverted castle; EXPLORE names the area he is in.

### MAP (pack 0.8)
- **Symphony of the Night:** the CASTLE tab is now MAP, with four parts: Map, Explore, Waypoints and Coverage. Map draws
  every room Alucard has explored, cell by cell, from the game's own map memory, with a glowing cell where he is now. It
  fills in as he goes, as the pause map does. Two buttons switch between the castle and the inverted castle (drawn upside
  down, as the game draws it); the one he is in is shown by itself, with the area's name and its rooms out of 942.
- **Order of Ecclesia** (Fieldbook): a new MAP tab. Each of the 18 areas (Dracula's Castle, Ecclesia, Training Hall ...
  Monastery) is drawn from the game's map memory: a room entered is filled in, a room only on the map is an outline, as
  on the game's map pages. The area's count and percentage match its map page. ‹ › step through the areas; a list
  below shows every area's percentage. The map follows Shanoa: the area where a room was last marked is shown, and that
  room glows.
- Only rooms the game has marked are drawn: the layouts are not in the pack (Order of Ecclesia's cell positions are, as
  numbers measured from the game's map screen, so that its bits can be placed; nothing unexplored is drawn from them).
- **HELP** has moved into the ⚙ menu (a button at its top), so the bar has room for MAP on the DS drawer.

### MAP for the GBA games (pack 0.9)
- **Harmony of Dissonance** and **Circle of the Moon** (Armoury Cabinet): the CASTLE tab is now MAP; **Aria of Sorrow**
  (Fieldbook) gets a MAP tab. Each draws the rooms explored, cell by cell, from the game's own map memory, and fills in
  as the hero goes, as the pause map does. The room last entered glows (the hero's position itself is not read).
- Harmony of Dissonance keeps a map for each castle: two buttons switch between Castle A and Castle B, each with its
  rooms and the percentage its map page shows (both together are the A+B page's: 108.1% when all is explored). A room
  newly entered brings its castle up.
- The count and percentage match the games' map screens (Circle of the Moon 862 rooms, Aria of Sorrow 845, Harmony of
  Dissonance 674 to each castle's 100%). Only explored rooms are drawn; which cells are rooms is in `gbamap.js`, taken
  from the map memory of 100% files (see [RAM.md](RAM.md)).

### MAP for Portrait of Ruin (pack 0.10)
- A new MAP tab in the Hunter's Fieldbook, as for Order of Ecclesia: each of the ten areas (Dracula's Castle, City of
  Haze, 13th Street, Sandy Grave, Forgotten City, Nation of Fools, Burnt Paradise, Forest of Doom, Dark Academy, Nest
  of Evil) drawn from the game's map memory, a room entered filled in and a room only on the map as an outline. ‹ ›
  step through the areas; a list shows every area's percentage; the map follows the area where a room was last
  marked, and that room glows.
- Where each cell is (`pormap.js`, 1842 cells) was measured with the probe. The game builds its map pages when a file
  loads, so bits changed in play do not show until then: each test pattern was saved at a save statue and the file
  loaded again (see [RAM.md](RAM.md)).

## What works now
- **Seventeen games, one pack.** NES games are recognised by the ROM's CRC, SNES games by the header, Genesis and PS1 games by
  the serial, Game Boy games by the header title and checksum, GBA and DS games by the game code. Each game keeps its own saves
  and save states.
- **The classic games** (NES, SNES, Genesis, Game Boy, Chronicles): STATUS shows life, hearts, lives, time, the whip and
  sub-weapon, the stage or block, Dracula's Curse's partner, Simon's Quest's day and night and level, Bloodlines' hero;
  COLLECT and EXTRAS show Dracula's remains and Simon's items, or the blocks reached. What each game reads is in
  [RAM.md](RAM.md); some games have less (Belmont's Revenge: hearts and time; Legends: hearts and time).
- **Symphony of the Night:** level, HP, MP, hearts, STR, CON, INT, LCK with the bonuses from equipment, EXP, gold, the seven
  equipment slots by name, the rooms seen (the menu's ROOMS count) and, from pack 0.7, the map percentage the file screen
  shows (rooms / 942, so 200.6% with both castles), the area Alucard is in and whether it is the inverted castle, every relic and the familiars (the five card relics),
  and (pack 0.6) the count of every hand item and every piece of armour carried, as the Equip menu shows them.
- **DS screens:** on a phone with two displays (Retroid Pocket Duo), the top screen is on the main display and the lower screen,
  with touch, on the second display. The companion page then slides in from the left edge. On one display, the two screens sit
  one above the other or side by side (⚙ → DS screens; AUTO picks the bigger fit). Touch the lower screen to tap or drag (Magic
  Seals, menus).
- **The GBA and DS games:** STATUS (live): level, HP, MP, hearts (each with its maximum), EXP, gold, play time, the area
  (Portrait of Ruin, Order of Ecclesia) and the souls you wear (Dawn of Sorrow); every boss, ticked as it falls. COLLECT
  (live): souls by colour with counts, Portrait of Ruin's sub-weapons, skills, spells, Dual Crushes and relics, Order of
  Ecclesia's glyphs and relics, Harmony of Dissonance's relics, spell books and whip upgrades, Circle of the Moon's DSS cards.
  EXTRAS (live): quests, the villagers of Wygol, Harmony of Dissonance's furniture, Circle of the Moon's magic items and max
  ups, the souls still to find. **HELP**: tips, including each game's better ending.
- The memory map, with what was checked in play: [RAM.md](RAM.md). The classic games and Symphony of the Night were mapped
  here with `tests/probe.c`; their names are written by hand as each game's own screens show them.
- From the base app: 8 save-state slots, fast-forward, screen filters, RetroAchievements (softcore), button mapping. PS1
  games now get a memory card in slot 1, so they can save in the game itself.
- Build: `tools/build_app.sh franchises/castlevania.json` (Castlevania Companion, `tools/castlevaniacompanion.keystore`).
  The retired CV Companion's final version, with EXPORT SAVES: `PACK=castlevania tools/build_apk.sh`
  (`tools/cvcompanion.keystore`); both keys are kept out of git.

## Not mapped yet
- Symphony of the Night: the familiars' levels. The area names come from the
  game's file screen for every value; walking from one area to another was seen only for the prologue, the castle
  entrance and the inverted Black Marble Gallery (see [RAM.md](RAM.md)). Three inverted areas are spelt "Reverce" on the
  game's file screen; the page writes "Reverse".
- Order of Ecclesia: the drops recorded in the Enemies guide (its second column of marks), and where Shanoa is on the
  map (the MAP page marks the room last entered instead).
- The live map for Dawn of Sorrow. Both Dawn of Sorrow saves given are refused by the USA game in the app's DS core
  ("Save data is corrupted"), while a save the game itself wrote there loads; a new game stops in the opening fight in
  the probe. A save made with the USA game would let its map bits be found.
- Where the hero is on the GBA maps (the MAP page marks the room last entered instead).
- Simon's Quest: life. Dracula's Curse: the sub-stage. Super Castlevania IV: the shot multiplier. Bloodlines: the
  weapon's power level. Belmont's Revenge: life and the stage. Legends: life, lives, the soul weapon and the stage. The
  Castlevania Adventure: the score. Chronicles: the sub-weapon and Arrange Mode.
