# FF Companion (Final Fantasy)

Part of [Retro Companions](../../README.md). Game pack: this folder. It is the pack of **Final Fantasy Companion**
(the franchise app, `franchises/finalfantasy.json`) and of the one app. Final Fantasy Companion also carries the
[Final Fantasy Checklists](../ffcl/README.md) (from 0.9) for the games no emulator here plays.

A companion for twenty-five Final Fantasy games (USA).

**Final Fantasy Companion 0.13**: [download Final-Fantasy-Companion-0.13.apk](https://github.com/PlasmoMage/Retro-Companions/raw/main/downloads/final-fantasy-companion/Final-Fantasy-Companion-0.13.apk) (also in `downloads/final-fantasy-companion/`). Android 7.0 or newer.
The older per-series app, FF Companion 0.3, is retired: it gets no new versions and stays in `downloads/final-fantasy/`
([moving saves](../../downloads/README.md#moving-from-ff-companion-to-final-fantasy-companion)).

## What works now
- **Twenty-five games, one app:** on NES Final Fantasy; on SNES Final Fantasy II, Final Fantasy III and Mystic Quest; on GBA Dawn of Souls (I & II), IV Advance, V Advance, VI Advance and Tactics Advance; on PS1 Final Fantasy VII, VIII and IX (all their discs), Tactics, Origins (I and II), V and VI from Anthology and IV from Chronicles; on DS Final Fantasy III and IV, The 4 Heroes of Light, Tactics A2: Grimoire of the Rift, XII: Revenant Wings, Crystal Chronicles: Echoes of Time and Ring of Fates, and Fables: Chocobo Tales. The app recognises which one you picked: SNES by the cartridge header, NES by a checksum of the file, GBA and DS by the game code, PS1 by the disc's serial. Each game keeps its own saves and save states.
- **Three layouts (pack 1.2), each game in the one that suits it,** drawn in the app's Crystal Menu theme (navy panels in a silver frame, lavender for what is picked, a serif for names):
  - **Party Menu** (II, III, Mystic Quest, IV and VI Advance, VII, VIII, IX, VI Anthology, IV Chronicles, IV DS): a menu down the left on a wide screen. PARTY shows each member with an icon for the job, level, and HP and MP bars, then gil and the roster; the second tab is the game's own word for its magic (ESPERS, SUMMONS, MATERIA, GFS, EIDOLONS, CRYSTALS), and ITEMS its key items and other collections, each as a list beside a card for the one picked (where it is, have it or not yet, a note); JOURNAL is the story: the next destination over a strip of the places before and after, what to get there and the boss, then the optional things to tick, the bosses (tips hidden until you ask) and the tips.
  - **Explorer's Journal** (Final Fantasy, Dawn of Souls, Origins, The 4 Heroes of Light, Echoes of Time, Ring of Fates, Chocobo Tales): parchment, gold and royal blue. ROUTE is the next stop with its strip, the party and the whole path; KEY ITEMS the story items with a card each; NOTES the game's tips, the things not to miss and the bosses.
  - **Job Workbench** (V Advance, Tactics Advance, V Anthology, Tactics, III DS, Tactics A2, Revenant Wings): dark teal and gold. JOBS is a grid of the jobs (gold when found, ringed when someone has it on) beside a card for each member in turn; then the party with bars, and the journal. Games with no job list start on PARTY.
  - Ticks made in earlier versions carry over. The other seven themes draw the same layouts in their own colours.
- **Espers, spells, jobs and abilities from the game (pack 1.3), and the VI bag (pack 1.4):**
  - **Final Fantasy III (SNES), VI Advance and VI Anthology:** ESPERS says who wears the esper picked ("Worn by Celes"), and under the list a card for one character at a time (NEXT MEMBER for the next): the esper worn, how many spells are learned, the spells being learned with a bar and the percent, and the learned spells. VI Advance also lights its four extra espers (Leviathan, Cactuar, Diabolos, Gilgamesh) and counts its 57 spells.
  - **The bag in all three VI games (pack 1.4):** ITEMS ends with a Bag card: every item you carry, with its count, in the game's own order. The names are each game's own: on the SNES they are read from your ROM, on the PS1 from the game's memory (until the game has loaded them, an item shows by number), and on the GBA they are written in the pack as its Item screen shows them.
  - **V Advance and V Anthology:** each job tile on JOBS shows the shown member's job level, or "Mastered" at the job's highest level, and the card adds the level and ABP of the job worn and how many jobs are mastered. The third tab becomes ABILITIES: the two abilities set now, then every ability learned, in commands, magic (with the levels, as "White (Lv 1-6)") and support, in each game's own names.
- **Read live (pack 1.1), all twenty-five games:**
  - **Final Fantasy (NES):** the four characters (name, class, level, HP; dead or stone marked), gil, how many orbs are lit, and the 17 story items lit on PARTY as you get them.
  - **Final Fantasy II (SNES):** the party as it stands (name, job, level, HP and MP), gil, how many kinds of item are in the bag, and which of 17 story items are in it (Sand Ruby, Baron Key, Twin Harp, Earth Crystal, Magma Key, Luca Key, Dark Crystal, Rat Tail, Adamantite, Pink Tail, Pan, Tower Key, Crystal, Carrot, Pass, Whistle, Package).
  - **Final Fantasy III (SNES):** every character met so far (name as you typed it, level, HP and MP; Wedge, Vicks and other guests marked), gil, how many kinds of item are in the bag, and all 27 espers, lit on PARTY as you get them.
  - **Mystic Quest (SNES):** Benjamin and his partner (name, level, life), GP, the 12 key items and the four coins lit on PARTY.
  - **Dawn of Souls (GBA):** in Final Fantasy, the four characters (name, class, level, HP and MP) and gil; in Final Fantasy II, the party (name, HP and MP; the game has no levels) and gil. The page says which of the two is running.
  - **IV Advance (GBA):** the party (name, job, level, HP and MP), gil, kinds of item in the bag and the 17 story items (GBA names).
  - **V Advance (GBA):** the four (name, job, level, HP and MP) and gil; from pack 1.3 job levels, ABP and abilities (above).
  - **VI Advance (GBA):** whoever is in a party (name, level, HP and MP; guests and the other parties marked) and gil; from pack 1.3 the 31 espers, who wears each, and every character's spells.
  - **Tactics Advance (GBA):** the clan's name and level, every unit in the Party screen's order (job, level, HP and MP; the leader by name, the others by number, as the game keeps only the leader's name), clan funds and clan points.
  - **Final Fantasy VII (PS1):** the disc and the place shown in the menu, the party (name, limit level, level, HP and MP), gil; on PARTY, the 16 summon materia and 13 rare materia (Mime, W-Magic, Ultima, the three Master materia ...) owned or equipped by anyone, the 24 Enemy Skills learned on any Enemy Skill materia, every character's Limit Breaks learned, and the chocobos in the stables by name (black and gold marked).
  - **Final Fantasy VIII (PS1):** the party (name, level, HP; Squall's and Rinoa's names as you typed them), gil, how many kinds of card you hold; on PARTY, the 16 GFs, the 56 kinds of magic anyone holds and all 110 Triple Triad cards.
  - **Final Fantasy IX (PS1):** the party (name, level, HP and MP, magic stones) and gil.
  - **Final Fantasy V (Anthology, PS1):** the four (name, job, level, HP and MP; this translation's names: Reina, Bare, Lancer ...) and GP; from pack 1.3 job levels, ABP and abilities.
  - **Final Fantasy Origins (PS1):** as Dawn of Souls: in Final Fantasy the four characters (name, class, level, HP, spell charges per level) and gil; in Final Fantasy II the party (name, HP and MP) and gil.
  - **Final Fantasy Tactics (PS1):** every unit in the roster (name, job, level, Brave and Faith; guests marked), how many there are, and War Funds.
  - **Final Fantasy VI (Anthology, PS1):** as Final Fantasy III on the SNES: every character met, GP, kinds of item and the 27 espers; from pack 1.3, as there, who wears each and the spells.
  - **Final Fantasy IV (Chronicles, PS1):** as Final Fantasy II on the SNES, in this translation's names: the party (name, job, level, HP and MP), gil, kinds of item and the 17 story items.
  - **Final Fantasy III (DS):** the four heroes (name, job, level, HP) and gil.
  - **Crystal Chronicles: Echoes of Time (DS):** the party (name, level, HP, MP) and gil.
  - **Fables: Chocobo Tales (DS):** the player's name, play time as last saved, and how many of the 122 Pop-Up Duel cards you hold.
  - **Final Fantasy IV (DS):** the party as last saved (name, job), with each one's level, HP and MP as they are now, and gil.
  - **The 4 Heroes of Light (DS):** Brandt, Jusqua, Yunita and Aire (name, HP) and gold.
  - **Tactics A2 (DS):** the clan's name, every unit in roster order (level, HP and MP; story characters by name, recruits as Clan member), gil, clan points and the four clan talents.
  - **XII: Revenant Wings (DS):** the clan's name, the leaders who have joined, and gil.
  - **Crystal Chronicles: Ring of Fates (DS):** the party (name, level, HP, SP) and gil.
  - Before a game is loaded the page says so and shows the hand lists.
- Ticked by hand, per game: everything else (summons, ships, dragons, jobs, Totema, crystals, the story path; in Final Fantasy VII the chocobo colours bred, the Gold Saucer, the ultimate weapons and the things to get on each disc before they are gone; in VIII the summons that cannot be junctioned; in IX the eidolons, Chocobo Hot and Cold, Stellazzio coins, side games and abilities; in Tactics the jobs, Zodiac Stones and side places). The lists are written from general knowledge of the games.
- Memory map and how each address was checked: [RAM.md](RAM.md).

## Screenshots
On a two-screen handheld (mock-up), the companion in its 1.2 layouts (Final Fantasy III, VI Advance and VI Anthology: ITEMS scrolled down to the Bag card of pack 1.4; in III and VI Anthology the four items in the bag were set with the probe, VI Advance shows its save's own bag. V Advance and V Anthology: ABILITIES, from pack 1.3). Final Fantasy II and III: the party, gil and items were set with the probe. The
GBA games: IV, V, VI Advance and Tactics Advance from save files, Dawn of Souls from a new game; the NES game and Mystic
Quest from a new game. Final Fantasy VII: a memory card save from disc 3, written into memory on disc 1. Final Fantasy VIII: a memory card save, loaded. Final Fantasy IX: the characters of a memory card save written into a new game. Final Fantasy V (Anthology), IV (Chronicles), Origins and Tactics: memory card saves, loaded. Final Fantasy VI (Anthology): the save would not load, so its characters were written into a new game. The DS games: the user's saves, loaded.

![Final Fantasy](docs/screenshots/final-fantasy.png) ![Final Fantasy II](docs/screenshots/final-fantasy-ii.png)
![Final Fantasy III](docs/screenshots/final-fantasy-iii.png) ![Mystic Quest](docs/screenshots/mystic-quest.png)
![Dawn of Souls](docs/screenshots/dawn-of-souls.png) ![Final Fantasy IV Advance](docs/screenshots/final-fantasy-iv-advance.png)
![Final Fantasy V Advance](docs/screenshots/final-fantasy-v-advance.png) ![Final Fantasy VI Advance](docs/screenshots/final-fantasy-vi-advance.png)
![Final Fantasy Tactics Advance](docs/screenshots/final-fantasy-tactics-advance.png) ![Final Fantasy VII](docs/screenshots/final-fantasy-vii.png)
![Final Fantasy VIII](docs/screenshots/final-fantasy-viii.png) ![Final Fantasy IX](docs/screenshots/final-fantasy-ix.png)
![Final Fantasy V (Anthology)](docs/screenshots/final-fantasy-v-anthology.png) ![Final Fantasy Origins](docs/screenshots/final-fantasy-origins.png)
![Final Fantasy Tactics](docs/screenshots/final-fantasy-tactics.png)
![Final Fantasy VI (Anthology)](docs/screenshots/final-fantasy-vi-anthology.png) ![Final Fantasy IV (Chronicles)](docs/screenshots/final-fantasy-iv-chronicles.png)
![Final Fantasy III (DS)](docs/screenshots/final-fantasy-iii-ds.png) ![Final Fantasy IV (DS)](docs/screenshots/final-fantasy-iv-ds.png) ![Echoes of Time](docs/screenshots/ffcc-echoes-of-time.png)
![Chocobo Tales](docs/screenshots/chocobo-tales.png) ![The 4 Heroes of Light](docs/screenshots/final-fantasy-4-heroes-of-light.png)
![Tactics A2](docs/screenshots/ffta2-grimoire-of-the-rift.png) ![Revenant Wings](docs/screenshots/ffxii-revenant-wings.png)
![Ring of Fates](docs/screenshots/ffcc-ring-of-fates.png)

## Checks
- `tests/pack_preview.js packs/ff N RAM OUT 620 540` for all twenty-five games: no page errors.
- `tests/old_app_compare.js` against FF Companion 0.3: the hand lists render as in the old app; the live part is new.
- Every game: values written with `tests/probe.c` and read in the game's own menus, then the same memory shown on the page (RAM.md).
- Final Fantasy VII, VIII and IX were run from disc 1 only; the other discs are matched by serial but not run. Final Fantasy IX's save would not load in the emulator (RAM.md). Final Fantasy IV (DS) shows who is in the party as of the last save (the live list was not found). The DS games other than Final Fantasy III and IV have no story path written yet (only tips). Echoes of Time and Ring of Fates show no most HP (the game works it out from gear); The 4 Heroes of Light shows no level and Revenant Wings no level or HP (not found, or worked out by the game); Tactics A2 shows no jobs, and recruits without a name in the companion show as Clan member. Revenant Wings' gil was matched to the load screen only (no screen after loading shows it).
- Pack 1.2's layouts: `tests/pack_preview.js` for all twenty-five games in Crystal Menu at 620x540 (the menu down the left) and 403x540 (the bottom bar), and six of them in the other seven themes: no page errors, nothing cut off. `tests/theme_contrast.py` for Crystal Menu and its two moods. The screenshots above show the first page of each game in the new layout, over the same game frames as before.
- Pack 1.3 (espers worn, spells, jobs, abilities): every place written with `tests/probe.c` and read in the game's own Magic, Espers, Job and Ability screens (RAM.md), in Final Fantasy III (SNES, a new game), VI Advance (a save on the world map), VI Anthology (a new game), V Advance and V Anthology (saves with every job mastered); then the same memory on the page: `tests/pack_preview.js` for those five games in all eight themes at 620x540 and 403x540 (80 runs), and all twenty-five games again in Crystal Menu: no page errors, nothing cut off. The screenshots of those five games show the new pages (an esper picked, or ABILITIES).
- Pack 1.4 (the VI bag): in each of the three games, items written into the bag with `tests/probe.c` (Dirk, Bard's Hat, Exp. Egg, X-Potion on the SNES and PS1; Dagger, Assassin's Dagger, Kiku-ichimonji, Potion, Dried Meat on the GBA) and read on the game's Item screen, then on the page; the SNES with and without its ROM (without, items show by number), the PS1 with the name list in either of its two forms; all 255 GBA names read off the Item screen. `tests/pack_preview.js` for the three games in all eight themes at both sizes, and all twenty-five again; the three readers against all-zero, all-`FF` and random memory and the other games' dumps: nothing read.
- Each reader against the other games' memory, and against all-zero, all-`FF` and random memory: nothing read.

## Building
`tools/build_app.sh franchises/finalfantasy.json` (signed with `tools/finalfantasycompanion.keystore`, kept out of git).
The old app: `PACK=ff tools/build_apk.sh` (`tools/ffcompanion.keystore`).
