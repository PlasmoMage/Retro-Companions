# Plan: more PS1 games, and PSP, Nintendo 64 and Dreamcast

Goal: companion packs for the series below, in the one app (Retro Companions). The PS1 ones run on the core the app
already has (0.8); PSP, Nintendo 64 and Dreamcast each need a new core, and all three need 3D rendering in the app first.

**Status:** Spyro, Crash (all three games) and Digimon World 1, 2 and 3 and Digimon Digital Card Battle on PS1 are done; Resident Evil
(`docs/PLAN_PS1_DS.md`) has Resident Evil 2 (Leon's disc), mapped on the disc, with the rest to follow the same way; most of the PS1 series below wait for a checked, licensed memory map (see "Sources
for the PS1 series"). Numbers continue the list in the main README.

## The list

Only games released in English are listed. Japan-only games, and Hey You, Pikachu! (it needs the N64's voice
recognition unit, which emulators don't support), were left out on the owner's decision; so were Wizardry (PS1) and
Elminage (PSP), whose games on those systems were Japan-only, and Romancing SaGa 3.

### PS1 (core ready)

| # | Series | Games | Kind |
|---|---|---|---|
| 12 | King's Field | King's Field (1995; King's Field II in Japan), King's Field II (1996; King's Field III in Japan) | First-person dungeon crawler |
| 13 | Arc the Lad | Arc the Lad, II and III, in the Arc the Lad Collection (2002) | Tactical RPG |
| 14 | Persona | Revelations: Persona (1996), Persona 2: Eternal Punishment (2000) | Dungeon crawler / JRPG |
| 15 | Tales | Tales of Destiny (1997), Tales of Destiny II (2001; Tales of Eternia in Japan) | Action JRPG |
| 16 | SaGa | SaGa Frontier (1998), SaGa Frontier 2 (2000) | Non-linear JRPG |
| 17 | Digimon World | Digimon World, Digimon World 2, Digimon World 3, Digimon Digital Card Battle | Monster raising / dungeon RPG |

### Sources for the PS1 series

A pack is built only from a memory map with a usable licence, and only for the English release. What was found
(December 2026):

- **Digimon World:** ArsonAssassin's DWAP, the Archipelago client (MIT): partner stats, Bits, the bag, prosperity,
  recruits, chests, cards. Built: `packs/digimon`. **Digimon World 2:** no source found, so it was mapped on the
  user's own disc (found and checked in the emulator; `packs/digimon/RAM.md`): the Digi-Beetle, the team, items, parts
  and the floor; story progress and the Server still to find. **Digimon World 3** and **Digital Card Battle:** ReGame
  Labs' matching decompilations dw3_decomp and dcb_decomp (MIT) lay out the save of the USA discs; built, and the main
  values checked on the user's discs.
- **King's Field:** AnatoliySolomichev's kings_field_2_re (MIT) maps King's Field II (SLUS-00255): level, experience,
  HP, MP, gold, the map number and the inventory counts. It has no item or area names by number (it reads them from
  the disc), so a pack would only repeat the game's own status screen; waiting for names. Nothing for King's Field (1995).
- **Persona:** the two public-domain (CC0) decompilations of Revelations: Persona (lunavyqo/persona-decomp at 4394b42,
  smileMatvey27/persona-decomp at d2f3cc6) have no addresses yet: the first lists 2,546 functions and 3,031 data
  symbols, none matched and all named only by address; the second has only a README. The other licensed Persona
  projects found (a WTFPL text-format write-up, an MIT recompilation kit for Persona 2: Eternal Punishment) name no
  game memory either. Waiting; worth checking the decompilations again later.
- **Tales:** an MIT document of Tales of Destiny covers the Japanese disc only.
- **Arc the Lad, SaGa:** nothing found.

### PSP (new core)

| # | Series | Games | Kind |
|---|---|---|---|
| 18 | Final Fantasy | Final Fantasy (Anniversary Edition), Final Fantasy II, Final Fantasy III, Final Fantasy IV: The Complete Collection, Crisis Core: Final Fantasy VII, Final Fantasy Tactics: The War of the Lions, Dissidia and Dissidia 012 | JRPG / tactical / action |
| 19 | Persona | Shin Megami Tensei: Persona, Persona 2: Innocent Sin, Persona 3 Portable | Dungeon crawler / JRPG |
| 20 | Ys | Ys: The Ark of Napishtim, Ys: The Oath in Felghana, Ys I & II Chronicles, Ys Seven | Action RPG |
| 21 | The Legend of Heroes | Gagharv trilogy: A Tear of Vermillion, Prophecy of the Moonlight Witch, Song of the Ocean; Trails in the Sky FC and SC | Turn-based JRPG |
| 22 | Monster Hunter | Monster Hunter Freedom, Freedom 2, Freedom Unite | Action hunting RPG |
| 23 | Class of Heroes | Class of Heroes, Class of Heroes 2 (its English release to be confirmed when the pack is made) | First-person grid dungeon crawler |
| 24 | Star Ocean | Star Ocean: First Departure, Star Ocean: Second Evolution | Action JRPG |

### Nintendo 64 (new core)

| # | Series | Games | Kind |
|---|---|---|---|
| 25 | Super Mario and spin-offs | Super Mario 64, Mario Kart 64, Mario Party 1–3, Mario Golf, Mario Tennis, Paper Mario | Platformer, party, sports, RPG |
| 26 | Pokémon | Pokémon Stadium, Pokémon Stadium 2, Pokémon Snap, Pokémon Puzzle League. See note 1 | Various |
| 27 | Star Wars | Shadows of the Empire, Rogue Squadron, Episode I: Racer, Battle for Naboo | Action |
| 28 | Turok | Dinosaur Hunter, Seeds of Evil, Rage Wars, Shadow of Oblivion | First-person shooter |
| 29 | Bomberman | Bomberman 64, Bomberman Hero, Bomberman 64: The Second Attack! | Action |
| 30 | Cruis'n | Cruis'n USA, Cruis'n World, Cruis'n Exotica | Racing |
| 31 | Quest 64 | Quest 64 (1998) | Turn-based RPG |
| 32 | Aidyn Chronicles | Aidyn Chronicles: The First Mage (2001) | Western turn-based RPG |
| 33 | Ogre Battle 64 | Ogre Battle 64: Person of Lordly Caliber (2000) | Tactical RPG |
| 34 | Gauntlet Legends | Gauntlet Legends (1999) | Arcade dungeon crawler |

### Dreamcast (new core)

| # | Series | Games | Kind |
|---|---|---|---|
| 35 | Time Stalkers | Time Stalkers (2000) | Roguelike dungeon crawler |
| 36 | Elemental Gimmick Gear | E.G.G. (2000) | Action RPG |
| 37 | Seventh Cross: Evolution | Seventh Cross: Evolution (1999) | Creature-evolution RPG |
| 38 | D2 | D2 (2000, four discs) | Survival horror action RPG |

### Notes on the list

1. **Pokémon Stadium** 1 and 2 read Game Boy games through the Transfer Pak; that works in the emulator only if the core
   is given the Game Boy ROM and save, which is a separate piece of work.
2. **Multi-disc games** (Arc the Lad, Tales of Destiny II, Resident Evil 2, D2 and others) need disc swapping first
   (done on PS1 in step 8; Dreamcast's Flycast takes the same .m3u lists).

## What each new system needs

| | PSP | Nintendo 64 | Dreamcast |
|---|---|---|---|
| Core (libretro) | PPSSPP | Mupen64Plus-Next | Flycast |
| Licence (to confirm at the core test) | GPL-2.0-or-later | GPL-2.0 (core and GLideN64; check "or later") | GPL-2.0 (check "or later") |
| Rendering | 3D (OpenGL ES) | 3D (OpenGL ES) | 3D (OpenGL ES) |
| BIOS | none | none | optional: Flycast's HLE BIOS runs most games; a real BIOS file can be picked |
| Files | .iso, .cso, .chd | .z64, .n64, .v64 | .chd, .gdi, .cdi |
| Game identity | the game ID in PARAM.SFO (e.g. ULUS-10041) | the 4-character game code in the ROM header | the product number in IP.BIN (e.g. T-xxxxx, MK-51xxx) |
| Memory for packs | 32 MB (24 MB for the game) | 4 or 8 MB (Expansion Pak), 32-bit words byte-swapped | 16 MB |

- **Licences:** the app is GPL-3.0-or-later, so a core must be GPL-2.0-or-later or GPL-3.0-compatible. A GPL-2.0-only
  core could not be shipped in the app. Each core test checks this file by file before anything else.
- **3D rendering:** the app's cores so far draw into a picture the app copies to the screen. These three draw with
  OpenGL ES themselves, so the app must give them a GL context (libretro's hardware rendering) on the game view and the
  Duo's two screens. This is one step for all three systems.
- **Memory:** packs already read big memory by pages (DS, PS1), so 16–32 MB works the same way.
- **Size and speed:** each core adds several MB to the APK. The Retroid Pocket 5 and Duo run all three systems well.

## Order (proposed)

8. **PS1, the rest:** disc swapping (.m3u playlists and a swap button; done), a BIOS file you pick (optional; done), and
   RetroAchievements for .chd (done). Then the Resident Evil and Crash Bandicoot packs (Crash 1, 2 and 3 done,
   Crash 2 mapped on its disc; Resident Evil 2's Leon disc done, mapped on the disc; Claire's disc, RE1 and RE3 next), then the PS1 series above (the four Digimon games done;
   the rest wait for sources, below).
9. **3D rendering in the app** (OpenGL ES for cores that need it), tested with one core.
10. **Nintendo 64:** core test (licence, speed, memory), add the core, first pack.
11. **PSP:** the same.
12. **Dreamcast:** the same.

The packs within each system follow your choice; good first picks are games with well-known memory maps
(RetroAchievements sets, randomizers, speedrun tools).
