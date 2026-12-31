# Plan: franchise apps (Mega Man, Castlevania, Zelda, Final Fantasy, Metroid, Kirby)

Goal: one app per franchise, covering its games from the first release to the newest. Each is built from the one app
(Retro Companions, `app/`), with only that franchise's packs and the cores its games need. The all-in-one app stays as
it is (on hold until the franchise apps are done; see Decisions). The old per-series apps are archived.

The prompt for each session is in [PROMPTS_FRANCHISES.md](PROMPTS_FRANCHISES.md). Work goes one session at a time, in
the order at the end of this page.

## Decisions

- **A franchise app is the one app with a smaller list.** Its own `pack.json` (name, app id, icon, version, key) lists
  its packs and systems. The library shows only those systems, and the pack screen only that franchise's packs. Same
  code, same rules for packs (`docs/PLAN_ONE_APP.md`: untrusted packs, cheats, catalog).
- **Only the franchise app is built** (decided 2026-12-20). A franchise session builds and releases only its franchise
  app. The old per-series apps (MM, MMX, MMBN, CV, FF, GS and Zelda GBC Companion) are archived: they get no more builds
  and are not kept in step when a pack changes (the planned final builds of MM 0.6, MMX 1.5 and MMBN 0.4 with an export
  button are dropped). Retro Companions, the all-in-one app, is on hold until the franchise apps are done; no session
  builds it or keeps `app/pack.json` in step until then. Packs it will need are listed under "Retro Companions: waiting
  packs" below; each session adds to that list.
- **Emulation stops at N64 and PSP** (already planned in `docs/PLAN_MORE_SYSTEMS.md`), and since the user asked, the
  GameCube (Dolphin; MT-6 below). Wii and 3DS are left out for now: their cores (Dolphin, Citra or Azahar) are much bigger and harder, and would hold the franchises up. Their
  games get checklist-only companions until then; they can be looked at again once everything else is done. Nothing
  newer is emulated: no PS2, Wii U, Switch, PS3 or later, Xbox, or PC.
  - **Saturn isn't needed** for these six franchises. Their English Saturn releases (Mega Man 8, Mega Man X4) are also on
    PS1, and Symphony of the Night on Saturn was Japan-only. Saturn is left out unless another series needs it later.
  - **PC Engine isn't needed either.** Rondo of Blood came out in English only in Dracula X Chronicles (PSP).
- **Newer games get checklist-only companions.** A pack can declare `"checklist": true` and list games with no ROM.
  The app opens its pages without a game running, for use beside a console or a PC. Ticks are kept per game, as hand-ticked
  packs do now. No memory reading, no emulator.
- **English releases only**, as in the other plans. MMOs (Final Fantasy XI, XIV) and most spin-offs are left out; a
  session may add a spin-off if you ask for it.
- **Sources.** Game facts (names, items, maps) are written by hand from general knowledge. Memory addresses come from our
  own mapping with `tests/probe.c`, or from a map with a usable licence, named in the pack's README. Nothing is copied
  from wikis or other projects without a licence that allows it, and nothing is copied from the ROM into the repo.
- **Names and icons.** "Mega Man Companion", "Zelda Companion" and so on, marked fan-made and unofficial. Icons don't
  use the publishers' logos or character art. You supply the icons (made with ChatGPT, credited as now); until then the
  build uses the one app's icon.

## The apps

| App | App id (new) | Packs it starts with | Retires |
|---|---|---|---|
| Mega Man Companion | `com.plasmomage.megamancompanion` | mm, mmx, mmbn | MM Companion (NES), MMX Companion, MMBN Companion |
| Castlevania Companion | `com.plasmomage.castlevaniacompanion` | castlevania | CV Companion |
| Zelda Companion | `com.plasmomage.zeldacompanion` | zelda (moved from `apps/zelda-gbc`) | Zelda GBC Companion |
| Final Fantasy Companion | `com.plasmomage.finalfantasycompanion` | ff | FF Companion |
| Metroid Companion | `com.plasmomage.metroidcompanion` | new | — |
| Kirby Companion | `com.plasmomage.kirbycompanion` | new | — |
| Golden Sun Companion | `com.plasmomage.goldensuncompanion` | new (added at the owner's request, not in the first plan) | GS Companion |

GS Companion retires into the all-in-one app, which already has the Golden Sun pack.

New app ids are used, so a franchise app installs next to the old app. Android can't turn one app into another with a
different id, so retiring an app means: the franchise app is checked on your device, saves and states can be carried
over (each retirement session checks where the old app keeps them and writes the steps, or adds an import), the old
app's README row says "Retired, use ...", and its last download and release stay up for anyone who wants them.

**Golden Sun Companion (added).** Not in the first plan: the owner built a Golden Sun Companion 0.4 test app of their
own and asked for the best of it and of GoldenSun-DualScreenCompanion (MIT) on the one app's shell. Done in 0.5: the gs
pack with FIELD MAP (area drawn from the game's map tables, GBA), PARTY, DJINN and BATTLE pages, Bestiary and Help in the
⚙ menu, a new theme, Weyard Atlas (also offered in every app built from now on), and the GBA memory layout
widened with video RAM, the sprite table and the I/O registers (all apps). The catalog keeps gs 0.1 until a Retro
Companions release has that layout. 0.6: the area's name (GBA), found through the game's debug warp menu at the owner's suggestion. Not done: Dark
Dawn's text, enemies, area drawing; 3DS features and anything that drives input.

## Retro Companions: waiting packs

On hold since Retro Companions 0.9 (packs as in that build). When it is picked up again, each of these goes into
`app/pack.json` (or the pack catalog) and gets checked there. Sessions add a line for every new pack or pack version.

| Pack | In Retro Companions 0.9 | Now | What is new |
|---|---|---|---|
| mm | 0.3 | 0.7 | Mega Man I-V (GB), 7 (SNES), Mega Man & Bass (GBA), 8 (PS1), Powered Up (PSP) |
| mmx | 1.4 | 1.7 | X4-X6 (PS1), Maverick Hunter X (PSP; progress read live from 1.7) |
| mmbn | 0.3 | 0.4 | save carry-over from MMBN Companion |
| mmz | — | 0.1 | new: Mega Man Zero 1-4 (GBA) |
| mmzx | — | 0.1 | new: Mega Man ZX, ZX Advent (DS) |
| mmsf | — | 0.2 | new: Star Force 1-3, every version (DS) |
| mml | — | 0.2 | new: Legends 1-2, Tron Bonne (PS1), Mega Man 64 (N64) |
| mmcl | — | 0.1 | new: checklists for Mega Man 9-11, X7, X8, Command Mission, Network Transmission |
| castlevania | 0.6 | 0.6 | NES trio, Super Castlevania IV, Dracula X (SNES), Bloodlines (Genesis), Game Boy trio, Symphony of the Night and Chronicles (PS1) |
| cvcl | — | 0.1 | new: checklists for Lament of Innocence, Curse of Darkness, Lords of Shadow 1-2, Harmony of Despair, Judgment, ReBirth, Mirror of Fate |
| zelda | 0.4 | 0.7 | The Legend of Zelda, Zelda II (NES), A Link to the Past (SNES and GBA), The Minish Cap (GBA), Link's Awakening (GB), Phantom Hourglass, Spirit Tracks (DS) |
| zcl | — | 0.2 | new: checklists for twelve Zelda games (GameCube, Wii, 3DS, Switch) |
| ff | 0.3 | 1.1 | twenty-five games, all read live (PS1 VII, VIII, IX, Tactics, Origins, Anthology's V and VI, Chronicles' IV; DS III, IV, Echoes of Time, Chocobo Tales, 4 Heroes of Light, Tactics A2, Revenant Wings, Ring of Fates added): party, gil; story items, espers, key items, coins, the clan, materia, Enemy Skills, Limit Breaks, chocobos, GFs, magic, cards, Tactics units, jobs and War Funds, clans and talents where kept |
| ffcl | — | 0.1 | new: checklists for Crystal Chronicles, The Crystal Bearers, X, X-2, XII, XIII, XIII-2, Lightning Returns, Type-0 HD, XV, VII Remake, XVI, VII Rebirth |
| metroid | — | 0.4 | new: Metroid (NES), Metroid II (GB), Super Metroid (SNES), Fusion and Zero Mission (GBA), Prime Hunters (DS) read live; 0.3: Metroid II items, Hunters weapons, Universal Ammo and artifacts; 0.4: Metroid Prime Pinball (DS) score and balls |
| kirby | — | 0.4 | new: Kirby's Dream Land 3 (SNES) read live (percentage, Heart Stars, levels open); Kirby Super Star (SNES), Kirby's Adventure (NES), Kirby's Dream Land 1-2 (GB) ticked by hand; 0.2: Nightmare in Dream Land (GBA) read live (percentages, stages cleared in both games), The Amazing Mirror (GBA) by hand; 0.3: Kirby 64 (N64) read live (percentage, Crystal Shards stage by stage), the four DS games by hand; 0.4: every page a sticker album (ALBUM, WORLDS, MISSING, PROGRESS; album.js shared with kcl) |
| kcl | — | 0.1 | new: sticker-album checklists for Kirby Air Ride (GC), Epic Yarn, Return to Dream Land (Wii), Triple Deluxe, Planet Robobot (3DS), Rainbow Curse (Wii U), Star Allies, Forgotten Land, Return to Dream Land Deluxe (Switch) |
| mtcl | — | 0.2 | new: checklists for Metroid Prime, Prime 2, Prime 3, Other M, Federation Force, Samus Returns, Dread, Prime Remastered, Prime 4: Beyond; 0.2: lists filled in from the user's guides |

Also waiting in the app itself: the NES region list's 6000-7FFF from the core's memory map (from Metroid Companion
0.1; cart RAM without a battery). The N64 and PSP cores (steps 9-11) are in the code and `app/pack.json` lists both
systems, but no Retro Companions build has them yet. Nor the PS1 memory card (`pcsx_rearmed_memcard1`) and the Genesis fixes
(American console, palette after a state load) from Castlevania Companion 0.1. Nor the SNES address space of 0x60000 with cartridge RAM (an SA-1's BW-RAM) at 0x20000 (`native/bsnes_patch.py`, from Kirby Companion 0.1; the kirby pack needs it).

## The games

Status: **done** (a pack exists), **now** (its system is in the app; Game Boy and Game Boy Color since F2), **N64**, **PSP**
(wait for that core), **checklist** (not emulated: GameCube, Wii and 3DS for now, and everything newer).

### Mega Man

| Games | System | Status |
|---|---|---|
| Mega Man 1-6 | NES | done (live) |
| Mega Man X, X2, X3 | SNES | done (live) |
| Battle Network 1-6 (both versions of 3-6) | GBA | done (live) |
| Mega Man 7 | SNES | done (live) |
| Mega Man & Bass | GBA | done (live) |
| Mega Man I-V (Game Boy) | GB | done (live) |
| Mega Man 8; X4, X5, X6 | PS1 | done (live) |
| Mega Man Legends, Legends 2, The Misadventures of Tron Bonne | PS1 | done (live; Tron Bonne recognised, nothing read yet) |
| Mega Man Zero 1-4 | GBA | done (live) |
| Mega Man ZX, ZX Advent | DS | done (live) |
| Star Force 1-3 (all versions) | DS | done (live) |
| Mega Man 64 | N64 | done (live) |
| Mega Man Powered Up, Maverick Hunter X | PSP | done (live: life and lives; bosses and items ticked by hand) |
| Mega Man X: Command Mission, Battle Network: Network Transmission | GC | checklist (for now): done (mmcl) |
| Mega Man 9, 10, 11; X7, X8 | — | checklist: done (mmcl) |

### Castlevania

| Games | System | Status |
|---|---|---|
| Circle of the Moon, Harmony of Dissonance, Aria of Sorrow | GBA | done (live) |
| Dawn of Sorrow, Portrait of Ruin, Order of Ecclesia | DS | done (live) |
| Castlevania, II: Simon's Quest, III: Dracula's Curse | NES | done (live; not yet: Simon's Quest life, III sub-stage) |
| Super Castlevania IV, Dracula X | SNES | done (live) |
| Bloodlines | Genesis | done (live; not yet: weapon level) |
| The Castlevania Adventure, II: Belmont's Revenge, Legends | GB | done (live; Belmont's Revenge and Legends: hearts and time only so far) |
| Symphony of the Night, Chronicles | PS1 | done (live; SotN map %, area and inverted castle from 0.3; not yet: the drawn map, familiars' levels, Chronicles sub-weapon) |
| Castlevania (64), Legacy of Darkness | N64 | N64 |
| Dracula X Chronicles (Rondo of Blood, Symphony of the Night) | PSP | PSP |
| Judgment, The Adventure ReBirth | Wii | checklist: done (cvcl) |
| Lords of Shadow: Mirror of Fate | 3DS | checklist: done (cvcl) |
| Lament of Innocence, Curse of Darkness, Lords of Shadow 1-2, Harmony of Despair | — | checklist: done (cvcl) |

### The Legend of Zelda

| Games | System | Status |
|---|---|---|
| Link's Awakening DX, Oracle of Seasons, Oracle of Ages | GBC | done (live: `packs/zelda`; Zelda GBC Companion retired in Z-4) |
| The Legend of Zelda, Zelda II | NES | done (Z-1, live) |
| A Link to the Past | SNES | done (Z-1, live) |
| Link's Awakening (Game Boy) | GB | done (Z-2, live) |
| A Link to the Past & Four Swords | GBA | done (Z-2, live; the dungeon you are in is not read) |
| The Minish Cap | GBA | done (Z-2, live: Kinstones, figurines, shells; maps, compasses and keys not read) |
| Phantom Hourglass, Spirit Tracks | DS | done (Z-3, live; three Phantom Hourglass temples not ticked) |
| Ocarina of Time, Majora's Mask | N64 | N64 |
| The Wind Waker, Four Swords Adventures, Twilight Princess | GC | checklist: done (zcl) |
| Skyward Sword | Wii | checklist: done (zcl) |
| Ocarina of Time 3D, Majora's Mask 3D, A Link Between Worlds, Tri Force Heroes | 3DS | checklist: done (zcl) |
| Breath of the Wild, Tears of the Kingdom, Link's Awakening (2019), Echoes of Wisdom | — | checklist: done (zcl) |

### Final Fantasy

| Games | System | Status |
|---|---|---|
| Final Fantasy | NES | done (FF-2, live: party, gil, story items, orbs) |
| Final Fantasy II (IV), III (VI) | SNES | done (FF-1, live: party, gil, story items, espers) |
| Mystic Quest | SNES | done (FF-2, live: party, GP, key items, coins) |
| Dawn of Souls, IV, V and VI Advance, Tactics Advance | GBA | done (FF-2, live: party, gil; IV's story items; Tactics' clan) |
| VII | PS1 | done (FF-3, live: party, gil, materia, Enemy Skills, Limit Breaks, chocobos; checked on disc 1 only) |
| VIII, IX | PS1 | done (FF-4, live: VIII party, gil, GFs, magic, cards; IX party, gil; checked on disc 1 only) |
| Tactics; Anthology (V, VI), Origins (I, II), Chronicles (IV) | PS1 | done (FF-5, live: V and VI party, GP; Origins I and II party, gil; IV party, gil, story items; Tactics roster, jobs, War Funds) |
| III (DS), Crystal Chronicles: Echoes of Time, Fables: Chocobo Tales | DS | done (FF-6, live: III party, jobs, gil; Echoes of Time party, gil; Chocobo Tales name, play time, cards) |
| The 4 Heroes of Light, Tactics A2, Revenant Wings, Crystal Chronicles: Ring of Fates | DS | done (FF-6, Final Fantasy Companion 0.7, live: 4 Heroes names, HP, gold; Tactics A2 clan, units, gil, CP, talents; Revenant Wings clan, leaders, gil; Ring of Fates party, gil) |
| IV (DS remake) | DS | done (FF-6, Final Fantasy Companion 0.8, live: party as last saved with live level, HP and MP; gil) |
| I, II, IV Complete Collection, Tactics: War of the Lions, Crisis Core, Dissidia, Dissidia 012 | PSP | PSP (`docs/PLAN_MORE_SYSTEMS.md`, #18) |
| Crystal Chronicles | GC | checklist (for now): done (ffcl) |
| Crystal Chronicles: The Crystal Bearers | Wii | checklist (for now): done (ffcl) |
| X, X-2, XII, XIII, XIII-2, Lightning Returns, XV, XVI, VII Remake, VII Rebirth, Type-0 HD | — | checklist: done (ffcl) |

### Metroid

| Games | System | Status |
|---|---|---|
| Metroid | NES | now |
| Metroid II: Return of Samus | GB | now |
| Super Metroid | SNES | now |
| Metroid Fusion, Zero Mission | GBA | now |
| Metroid Prime Hunters | DS | now |
| Metroid Prime Pinball (extra, the user's request) | DS | now: score and balls live, artifacts by hand |
| Metroid Prime, Prime 2: Echoes | GC | live: done (metroid pack 0.6 and 0.8); checklists stay in mtcl |
| Metroid Prime 3: Corruption, Other M | Wii | Prime 3 live (metroid 0.7, GC-5); Other M plays, checklist (mtcl) |
| Samus Returns, Federation Force | 3DS | checklist (for now): done (mtcl) |
| Dread, Prime Remastered, Prime 4: Beyond | — | checklist: done (mtcl) |

### Kirby

| Games | System | Status |
|---|---|---|
| Kirby's Dream Land, Dream Land 2 | GB | done (by hand; Dream Land 2 waits for a full save) |
| Kirby's Adventure | NES | done (by hand; waits for a save) |
| Kirby Super Star, Kirby's Dream Land 3 | SNES | done (Dream Land 3 live; Super Star by hand, waits for a save with progress) |
| Nightmare in Dream Land, The Amazing Mirror | GBA | done (Nightmare live; Amazing Mirror by hand, waits for a save) |
| Canvas Curse, Squeak Squad, Super Star Ultra, Mass Attack | DS | done (by hand; wait for saves) |
| Kirby 64: The Crystal Shards | N64 | done (live: percentage, Crystal Shards per stage, level reached) |
| Kirby Air Ride | GC | checklist (kcl, from Kirby Companion 0.4) |
| Kirby's Epic Yarn, Return to Dream Land | Wii | checklist (kcl; Epic Yarn short, to fill in from the user's files) |
| Triple Deluxe, Planet Robobot | 3DS | checklist (kcl) |
| Rainbow Curse, Star Allies, Forgotten Land, Return to Dream Land Deluxe | Wii U, Switch | checklist (kcl; Rainbow Curse short) |

## Order

Each line is one session; its prompt has the same label in `PROMPTS_FRANCHISES.md`.

**Groundwork**

1. **F1: franchise builds and checklist-only packs.** Also retires GS Companion into the all-in-one app.
2. **F2: Game Boy and Game Boy Color in the one app**, and the Zelda GBC pages move into `packs/zelda`.

**Franchises, one at a time** (each first session makes the app and its first release; the old apps retire at the end)

3. **MM-1** Mega Man app · **MM-2** MM7, Mega Man & Bass, Game Boy I-V · **MM-3** PS1: MM8, X4-X6 ·
   **MM-4** Zero 1-4 · **MM-5** DS: ZX, ZX Advent, Star Force 1-3 · **MM-6** Legends 1-2, Tron Bonne ·
   **MM-7** checklists (including the GameCube games), then retire MM, MMX and MMBN Companion (MM-1 to MM-7 done: Mega Man Companion 0.8; the old apps' final builds wait for their signing keys)
4. **CV-1** Castlevania app, NES trio · **CV-2** Super IV, Dracula X, Bloodlines · **CV-3** Game Boy trio, Symphony of
   the Night, Chronicles · **CV-4** checklists (including the Wii and 3DS games), then retire CV Companion (CV-1 to CV-4 done: Castlevania Companion 0.1, PR #16; CV Companion's final build waits for its signing key; the six GBA/DS games not re-checked with ROMs). CV-UI (the user's concept images): Castlevania Companion 0.2, PR #45, castlevania pack 0.6: Armoury Cabinet (SotN, HoD, CotM, classics), Hunter's Fieldbook (OoE, DoS, AoS, PoR) and Castle Cross-section (SotN) layouts as Gothic Classic moods; SotN hand-item and armour counts read live (9798A, 97A33); the app offers Modern Slate and Gothic Classic only. Not done: SotN map percentage, current area and inverted castle (map bitmap rows and stage byte not worked out); OoE bestiary enemies and an in-game check of quest states (no OoE ROM at hand). CV-2b (the user's SotN card and OoE ROM and save): Castlevania Companion 0.3, PR #46, pack 0.7: SotN map percentage (rooms / 942), area (974A0) and inverted castle; OoE Enemies guide (121 bits at 02100344), quest bits fixed (1 done, 4 ready, 2 taken) and the in-play state fixed (1, not 2). Not done: SotN drawn map and familiars' levels; OoE recorded drops. CV-MAP (the user asked for a live map tab): Castlevania Companion 0.4, PR #47, pack 0.8: SotN MAP (CASTLE tab renamed, sub-tabs Map/Explore/Waypoints/Coverage; explored cells from 06BA04, 2 bits a cell, 64-cell rows, castle rows from 28, inverted from 99; Alucard's cell at 9791C/97920) and OoE MAP (bits at 02100144 numbered per area in reading order; ooemap.js holds the 1355 cell positions in 18 areas, measured from the game's map pages with binary bit patterns; follows the area where a room was last marked, as Shanoa's position was not found); shell: pages with menu: true open from the gear menu, HELP moved there. Next (when the user sends saves near 100%): maps for AoS, DoS, PoR, HoD, CotM. CV-MAP2 (the user's saves and ROMs): Castlevania Companion 0.5, PR #48, pack 0.9: MAP for HoD (both castles, words at 020000C0/02000200, odd A, even B), CotM (bits at 02025440, 64-cell rows) and AoS (even words as HoD); gbamap.js lists each map's cells from the 100% saves; the room last lit is marked (positions not found). Not done: PoR (bits at 02111794 found, revealed map pages draw every room so cell places are unknown) and DoS (the save given is refused by the game; a new game stalls in the opening fight in the probe); tab labels clip in the 403 px drawer in Sticker/Hunter/Crystal/Visor with five tabs (OoE too). CV-MAP3 (the user asked for PoR's map control and sent a new DoS .dss): Castlevania Companion 0.6, PR #49, pack 0.10: PoR MAP (pormap.js, 1842 cells in 10 areas from 02111794, numbered in reading order); the game builds map pages on file load and its save slots carry check values (0xE000), so each bit pattern was poked, saved at a statue by the game and reloaded. DoS: the new save is refused like the first (a save the USA game wrote in the core loads), so its map waits for a USA save
5. **Z-1** Zelda app, NES pair, A Link to the Past · **Z-2** Link's Awakening (GB), the GBA pair · **Z-3** DS pair ·
   **Z-4** checklists (including the GameCube, Wii and 3DS games), then retire Zelda GBC Companion. Done: Z-1 and Z-4 (Zelda Companion 0.1), Z-2 and Z-3 (Zelda Companion 0.2, PR #17; The Minish Cap in 0.3, PR #19). ZU (the user's concept image): Zelda Companion 0.4, PR #49: Adventurer's Slate theme (default), zelda pack 0.7 with GEAR / ATLAS / QUESTS pages, zcl 0.2 in the QUESTS look; readers unchanged; the shell now uses short tab labels with five or more tabs up to 480 px
6. **FF-1** Final Fantasy app; live reading for the SNES games · **FF-2** live reading for the NES and GBA games ·
   **FF-3** VII · **FF-4** VIII, IX · **FF-5** Tactics, Anthology, Origins, Chronicles · **FF-6** the DS games ·
   **FF-7** checklists (including the GameCube and Wii games), then retire FF Companion. Done: FF-1 (Final Fantasy Companion 0.1; Final Fantasy II and III live), FF-2 (Final Fantasy Companion 0.2, PR #20; the NES game, Mystic Quest and the five GBA games live), FF-3 (Final Fantasy Companion 0.3, PR #22; Final Fantasy VII live; discs 2 and 3 not run), FF-4 (Final Fantasy Companion 0.4; VIII and IX live; other discs not run, IX's save does not load in the emulator), FF-5 (Final Fantasy Companion 0.5: PR #23, then PR #24 with Anthology's VI, Chronicles' IV and Tactics jobs and War Funds; VI's espers not checked on screen); FF-6 in part (Final Fantasy Companion 0.6, PR #25: III (DS), Echoes of Time, Chocobo Tales live; then Final Fantasy Companion 0.7 in the same PR: 4 Heroes of Light, Tactics A2, Revenant Wings, Ring of Fates live; then Final Fantasy Companion 0.8, PR #26: IV (DS) live. FF-6 done); FF-7 (Final Fantasy Companion 0.9, PR #26: ffcl checklists for thirteen games; FF Companion retired with no new version, saves movable with root only). Final Fantasy done
7. **MT-1** Metroid app: Metroid, Metroid II, Super Metroid · **MT-2** Fusion, Zero Mission, Prime Hunters ·
   **MT-3** checklists (including the GameCube, Wii and 3DS games). Done: MT-1 (Metroid Companion 0.1, PR #27; Metroid II's items ticked by hand until a later save settles D045's bits), MT-2 (Metroid Companion 0.2, PR #27: Fusion and Zero Mission live; Prime Hunters energy, tanks and missiles live, weapons and Octoliths by hand). MT-3 (Metroid Companion 0.3, PR #27: mtcl checklists for nine games; some lists short, noted in the pack). Metroid done. MT-4 (user's saves): Metroid Companion 0.4, PR #28: Metroid II items and beam, Hunters weapons, Universal Ammo and artifacts read live; Hunters Octoliths still by hand; GameFAQs guides refuse automated reads, so the short mtcl lists wait for guide text supplied as files; the Federation Force link was a wiki (not used); the second Hunters ROM was the Korean release (not used). Metroid Prime Pinball (DS) ROM supplied but not in the plan. MT-5 (the user's guides and request): Metroid Companion 0.5, PR #28: Prime Pinball read live (score and balls; artifacts, tables and bosses by hand, its artifact count not found), mtcl 0.2 with Prime 2/3/4, Samus Returns and Dread lists checked against the user's GameFAQs guides; Federation Force and the missile expansions one by one still not listed. MT-6 (the user's concept images): Metroid Companion 0.6, PR #42: Visor HUD theme (default), Suit Diagnostics, Sector Command (Fusion) and Exploration Atlas (mtcl) layouts, pickups counted live, a LOG tab. Fusion's sector and security level then read live with the user's save, and NES Metroid's Energy and Missile Tanks from the password's pickup list (the user's passwords). Still to do: Metroid II's missile tanks (needs an unedited save). GameCube (the user asked, for the Prime games): Dolphin added as its own step. GC-1 done: Dolphin's libretro port draws through the app's Vulkan frontend (native/dolphin_patch.py gives it a stand-in surface; checked on the desktop with a test program, as no disc was at hand). GC-2 done: libcore_gc.so built for Android arm64 by tools/build_native.sh. GC-3 done: system "gc" (discs .iso/.gcm/.rvz/.gcz/.ciso, packs match the game ID and revision, 24 MB of main RAM, big-endian, sticks and triggers, RetroAchievements), Metroid Companion 0.7 (PR #42; 0.6 was folded into it). GC-4 done: Metroid Prime (USA, disc revision 2) read live in the metroid pack (0.6), Metroid Companion 0.8 (PR #43): energy, tanks, missiles, Power Bombs and the items from a pointer at 8045BAC0, the slots told apart on the pause screen's Inventory; Dolphin's pad bound after load and GameCube states (about 160 MB) loading are fixed. Beam combos, location and Prime 2: Echoes not read yet. GC-5 done (the user asked): Wii, Metroid Companion 0.9 (PR #44): system "wii" (.wbfs/.iso/.rvz/.wia, MEM1 + MEM2, a Wii Remote per game: nunchuk, sideways, upright; L3 + right stick swings it; Dolphin kept offline), and Metroid Prime 3 read live in the metroid pack (0.7) from a pointer at 805C7D80 (energy, tanks, missiles, ship missiles, Energy Cells, items; later slots named from the game's own item list, not yet seen on the pause screen). Other M plays (sideways) but is not read: no energy value moved its counter; it keeps its mtcl checklist. GameCube memory cards stay inside the app for now. GC-6 done (the user asked): Metroid Companion 0.10 (PR #44): Prime 2: Echoes (G2ME01) read live in the metroid pack (0.8) from a pointer at 803DCBEC (energy, tanks, missiles, Dark/Light Ammo, Power Bombs, items, Sky and Dark Temple Keys, Items percentage; every slot read off the pause screen's Inventory); EQUIPMENT's stick figure replaced by an original armoured-explorer hologram (not the game's character art); franchise apps offer only Modern Slate and their own theme (Themes.offered; done in code, Metroid rebuilt; FF, Kirby, Mega Man, Zelda and Castlevania pick it up at their next build)
8. **K-1** Kirby app: Adventure, Dream Land 1-2, Super Star, Dream Land 3 · **K-2** GBA and DS games ·
   **K-3** checklists (including the GameCube, Wii and 3DS games). Done: K-1 (Kirby Companion 0.1, PR #29: Dream Land 3 read live from its SA-1 BW-RAM, with the user's save; Super Star, Adventure and Dream Land 1-2 ticked by hand. No saves with progress for Adventure and Super Star; the Dream Land 2 save supplied is 228 bytes short and could not be cross-checked; Dream Land has no save. The user's .sps file is a Nightmare in Dream Land save, for K-2; a Kirby 64 save came without its ROM). K-2 in part (Kirby Companion 0.2, PR #29): Nightmare in Dream Land read live with the user's save (percentages, every stage's clear in the Normal and Extra games; bosses and modes by hand), The Amazing Mirror by hand (ROM without a save). Done: K-2 (Kirby Companion 0.3, PR #29): the four DS games by hand (ROMs without saves; their files start locked, so the probe could not map them), and Kirby 64 (N64) read live with the user's save (the percentage, the Crystal Shards stage by stage and the level reached; bosses and sub-games by hand). Done: K-3 (Kirby Companion 0.4): the kcl checklists for the nine GameCube, Wii, Wii U, 3DS and Switch games, and, from the user's concept art, a sixth theme, Sticker Album (the Kirby app's default; also offered in every app built from now on), with every Kirby page made a sticker album (ALBUM, WORLDS, MISSING, PROGRESS). The user's other concept, an Ability Workshop page, is not built yet. Air Ride, Epic Yarn and Return to Dream Land were run in Dolphin (libretro core built from source, only for checking names): Air Ride's and Top Ride's courses and the Checklist confirmed; the Wii games only as far as a new file reaches. Switch and 3DS games are not run: the user sent console keys, which this project doesn't use.

**Newer cores** (then each franchise gets a session for its games on that system)

9. **3D rendering, N64, PSP**: steps 9-11 of `docs/PLAN_MORE_SYSTEMS.md`. This is where emulation stops. (Done in
   Mega Man Companion 0.9 and 0.10, with Mega Man 64, Maverick Hunter X and Powered Up; the other franchises' N64 and
   PSP games are next, each in its franchise's session.)
10. **N64 and PSP games, one franchise per session** (added 2026-12-28, after K-3; the six franchises' own sessions are
    done): **CV-5** Castlevania (64) and Legacy of Darkness (N64), Dracula X Chronicles (PSP: Rondo of Blood and
    Symphony of the Night) · **Z-5** Ocarina of Time and Majora's Mask (N64) · **FF-8** the PSP games: I, II, IV
    Complete Collection, Tactics: War of the Lions, Crisis Core, Dissidia, Dissidia 012. Each needs the user's ROMs (and
    saves where they have them); each adds N64 or PSP to its franchise app's systems.
    **MM-UI** (added 2026-12-28, from the user's Mega Man concept images; before CV-5): a Mega Man look. Done in Mega
    Man Companion 0.12 (PR #32): the Hunter Console theme (the app's default, replacing Arcade Neon) and pages per
    series: Classic's Stage Board, X's STATUS/ARMOR/ROUTE, Zero's Resistance docket, ZX's BIOMETAL, Battle Network's Navi
    Terminal. Next, the new mapping one game at a time: Battle Network chip pictures decoded from the user's ROM at run
    time (element icon until then), Zero's current mission (then a MISSION list and MAP), ZX's models owned and current
    area (then MISSION and MAP). The user has sent the GBA and DS ROMs and saves for these. Classic and X screenshots
    still show the old pages (their ROMs weren't in the session). Progress: chip pictures in 0.13 (PR #33); Zero 1's
    current mission and Ciel's offered missions, ZX's biometals owned and ZX Advent's A-trans forms owned in 0.14
    (PR #34). Still open: the current mission in Zero 2-4 (Zero 2 partly mapped; Zero 3's save is at the start, Zero
    4's is Japanese) and the current area in ZX and ZX Advent (searched, not found); then the MISSION and MAP pages.
    The user then sent new saves for Zero 3, Zero 4, ZX and ZX Advent and asked for a map, above all for Battle Network.
    Their choice: a schematic map now and a map drawn from the ROM's own map data later; Battle Network first, then Zero
    and ZX. Done in 0.15 (PR #35): a MAP page for BN2-BN6 with the game's own areas and rooms, place names read from the
    ROM, the current room lit (mmbn pack 0.7). The user allowed two BN1 map sites (Dr. Cossack's Lab / Mega Boy's maps,
    and the Steam guide reposting them): BN1's Net areas are named from them, matched to the area/room bytes with the
    probe (real world still unnamed). Zero 2-4's current area is on the STATUS page with names from the ROM (mmz 0.4),
    also in 0.15. Not found: which Zero 2-4 missions are cleared. ZX/ZXA current area (mmzx 0.4, PR #36, both merged), then
    MAP pages for Zero 1-4 (mmz 0.5) and ZX/ZXA (mmzx 0.4) in 0.16 (PR #37), schematic tiles in the game's order. Then the
    paths: BN2-BN6 read every room's exits from the game's own exit tables (mmbn 0.8, same PR); Zero has none (each area
    is a mission from the base). Next: ZX/ZXA paths (Rough Map link data not found yet), cleared areas, ROM-drawn maps.
    **FF-UI** (added 2026-12-28, from the user's three Final Fantasy concept images: a VI-style Party Menu, a I-style
    Explorer's Journal, a V-style Job Workbench). The user's choices: all three as per-game palettes; the tabs as a menu
    down the left on wide screens (a shell change any pack can ask for: setGame's tabs, rail and mood, docs/TEMPLATE.md);
    NOTES shows tips rather than a notes box. Done in Final Fantasy Companion 0.10 (ff pack 1.2, PR #38): the Crystal Menu theme
    (the app's default, with journal and workbench moods) and the three layouts from the data already read. Phase 2
    done in Final Fantasy Companion 0.11 (ff pack 1.3, PR #39): VI's esper worn by whom and spell learning % (SNES III,
    VI Advance, VI Anthology), V's job levels, ABP and abilities set and learned (V Advance, V Anthology). The VI
    item bag with names and counts followed in 0.12 (ff pack 1.4, same PR): SNES names from the ROM, PS1 names from
    memory, GBA names by hand from its Item screen. Phase 2 is done.
11. **Then:** Retro Companions, the all-in-one app, comes off hold (see Decisions): its waiting packs, and the Sticker
    Album, Hunter Console and Crystal Menu themes from Kirby Companion 0.4, Mega Man Companion 0.12 and Final Fantasy
    Companion 0.10.

The order within a franchise can change if a game's memory map is hard to find; the session says so and moves on.
