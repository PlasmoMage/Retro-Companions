# FF Companion (Final Fantasy)

Part of [Retro Companions](../../README.md). Game pack: this folder. It is the pack of **Final Fantasy Companion**
(the franchise app, `franchises/finalfantasy.json`) and of the one app.

A companion for nine Final Fantasy games (USA).

**Final Fantasy Companion 0.1**: [download Final-Fantasy-Companion-0.1.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/final-fantasy-companion/Final-Fantasy-Companion-0.1.apk) (also in `downloads/final-fantasy-companion/`). Android 7.0 or newer.
The older per-series app, FF Companion 0.3, is still in `downloads/final-fantasy/`; it gets no new versions.

## What works now
- **Nine games, one app:** on NES Final Fantasy; on SNES Final Fantasy II, Final Fantasy III and Mystic Quest; on GBA Dawn of Souls (I & II), IV Advance, V Advance, VI Advance and Tactics Advance. The app recognises which one you picked: SNES by the cartridge header, NES by a checksum of the file, GBA by the game code. Each game keeps its own saves and save states.
- Bottom bar, laid out like Mega Man X's: PARTY (who has joined, plus each game's collections: summons, espers, jobs, key items, crystals), MAP (the story path place by place, with what to get and the boss; the next place shows in the top bar), HELP (boss tips hidden until you ask, things not to miss, tips).
- **Read live (pack 0.4):**
  - **Final Fantasy II (SNES):** the party as it stands (name, job, level, HP and MP), gil, how many kinds of item are in the bag, and which of 17 story items are in it (Sand Ruby, Baron Key, Twin Harp, Earth Crystal, Magma Key, Luca Key, Dark Crystal, Rat Tail, Adamantite, Pink Tail, Pan, Tower Key, Crystal, Carrot, Pass, Whistle, Package).
  - **Final Fantasy III (SNES):** every character met so far (name as you typed it, level, HP and MP; Wedge, Vicks and other guests marked), gil, how many kinds of item are in the bag, and all 27 espers, lit on PARTY as you get them.
  - Before a game is loaded the page says so and shows the hand lists.
- Ticked by hand, per game: everything else (the summons, ships, dragons, the story path, and all of the other seven games). The lists are written from general knowledge of the games.
- Memory map and how each address was checked: [RAM.md](RAM.md).

## Screenshots
Final Fantasy II and III on a two-screen handheld (mock-up; the party, gil and items were set with the probe):

![Final Fantasy II](docs/screenshots/final-fantasy-ii.png) ![Final Fantasy III](docs/screenshots/final-fantasy-iii.png)

## Checks
- `tests/pack_preview.js packs/ff N RAM OUT 620 540` for all nine games: no page errors.
- `tests/old_app_compare.js` against FF Companion 0.3: games 3-9 render the same as the old app; games 1 and 2 add the live part.
- Final Fantasy II and III: values written with `tests/probe.c` and read in the game's own menus, then the same memory shown on the page (RAM.md).

## Building
`tools/build_app.sh franchises/finalfantasy.json` (signed with `tools/finalfantasycompanion.keystore`, kept out of git).
The old app: `PACK=ff tools/build_apk.sh` (`tools/ffcompanion.keystore`).
