# Crash pack: where the games keep things

Offsets are into the PS1's 2 MB of main RAM (offset a = address 0x80000000 + a). Words are 32-bit, little-endian. All
three games keep counters in fixed point: 0x100 is 1.

**Sources:** caioaletroca's Archipelago worlds, both MIT: [C1AP](https://github.com/caioaletroca/C1AP) (at 96a6163;
`crash1/ram.py`, `crash1/data.py`) and [C3AP](https://github.com/caioaletroca/C3AP) (at 6c0c905; `crash3/ram.py`,
`crash3/data.py`). Their clients read and write these addresses while the games run, and mark each one as checked in
an emulator (OK), agreed by GameShark code lists (GS), from a decompilation (DECOMP) or still a guess (VERIFY). The pack
uses only addresses, sizes, bit layouts and the lists of levels; no code is copied, and their files were read as text,
not run. `data.js` was written from them by hand; its totals match the games: 26 gems and 2 keys in Crash Bandicoot;
25 crystals, 45 gems (40 clear, 5 coloured) and 30 relics in Crash 3.

**Checked on the USA discs (pack 0.2):** in an emulator, by setting a value and watching the game show it (the HUD, the
map, the pause screen or a warp room banner), and by showing the pack's pages from that RAM. The "Checked" column says
what was seen; rows without a check are taken from the sources as they stand. `tests/crash_fixture.py` writes test RAM
for all three games.

## Crash Bandicoot (SCUS-94900)

| Offset | Size | What | Source says | Checked |
|---|---|---|---|---|
| 56710 | word | level id loaded (0x19 the map) | OK | 0x19 on the map, 0x09 in N. Sanity Beach |
| 618D0 | word | game state: 0x000 map, 0x100 level, 0x600 title | OK (title VERIFY) | 0x000 on the map, 0x100 in a level |
| 618DC | word | map node last entered | OK | |
| 618EC / 618F0 / 618F4 | word | lives / Aku Aku masks / fruit (synced when a level ends) | OK | lives 4 on a new game |
| 61948 | word | map nodes open (1 on a new game) | OK | 1 on a new game |
| 61984 | word | boxes broken in this level | OK | 2 after breaking two boxes |
| 61988 | 4 bytes | gems: bit = map node (1-30); coloured gems at their level's node (Green 12, Orange 20, Blue 21, Red 24, Purple 25, Yellow 29) | OK | bit 1 puts a gem under N. Sanity Beach on the map; bit 2 does not |
| 619AC | 4 bytes | bit 8 = node 40's gem (Fumbling in the Dark), bit 18 = node 50's (Whole Hog); keys at bits 10 and 20 | gems OK; keys from the map script | |
| 566B4 | word | pointer to the Crash object in a level; its counters at +0x160: fruit, lives (+4), Cortex/Brio/Tawna tokens (+24, +28, +32) | OK | fruit 7 and lives 9 set there show on the HUD |

Level ids, map nodes, box totals, coloured gem paths and bonus rounds: `crash1/data.py` (The Lost City's 26 boxes as
the game counts them; wikis say 31).

## Crash Bandicoot 3: Warped (SCUS-94244)

| Offset | Size | What | Source says | Checked |
|---|---|---|---|---|
| 68EF8 | word | level id << 8 (0x02 the warp room, 0x3C the title) | OK | 0x02 in the warp room; 0x28 from power-on through the new game's intro, which the pack treats like the title |
| 68F3C | word | game state | OK | 0x100 in the warp room |
| 68F58 / 68F5C / 68F60 | word | lives / masks / fruit (synced when a level ends) | OK | lives 4 on a new game |
| 68F64 | 8 bytes | levels finished, bit = level id | OK | |
| 68FB0 | 8 bytes | gems: clear gem at bit = level id (10-39); Bone Yard's second gem bit 1; coloured Red 58, Green 59, Purple 60, Blue 61, Yellow 62 | OK; other second gems' bits not known | the pause screen's percentage counts a set gem bit (red included) |
| 6912C | 6 bytes | crystals, bit = level id | Toad Village OK, the rest follow the same rule (VERIFY) | Toad Village's bit: pause screen 1/25 |
| 69178 | word | powers, bit 0-4: Super Body Slam, Double Jump, Death Tornado Spin, Fruit Bazooka, Crash Dash | GS; bit order VERIFY | bit 0: the pause screen's Powers page shows one power |
| 691B4 / 691BC | 8 bytes each | sapphire / gold relics, bit = level id; both = platinum | OK | one gem and one gold relic set: the pause screen goes from 0% to 2% |

Level ids, warp rooms, gem paths, coloured gems and secret levels: `crash3/data.py`.

## Crash Bandicoot 2: Cortex Strikes Back (SCUS-94154)

Mapped on the USA disc for this pack. The GPL-3.0 [crash2-decomp](https://github.com/Gabriel-TwoBits/crash2-decomp) (at d7da30d) notes (`config/symbol_addrs.txt`)
give where the global variables start (0x8006CB70, "slot n" below is 0x6CB70 + 4n), the player object's pointer and
`g_LevelRequest` (0x5F3F0: setting a level id there loads that level). Which slot holds what was found by watching the
game; nothing here is copied from the decomp's code. The level ids are the disc's level files (`S0/S00000xx.NSF`):
each was loaded through `g_LevelRequest` and named from its own pause screen ("Turtle Woods, Level 1").

| Offset | Size | What | Checked |
|---|---|---|---|
| 6CB70 | word | level id << 8 (slot 0; 0x02 the warp room, also during the new game's intro) | 0x1E00 in Turtle Woods, the id of each level loaded |
| 6CBC0 | word | level played last << 8 (slot 20): back in the warp room, Crash stands at its portal | set to Crash Crush, the warp room opens in room 2 at its portal |
| 6CBD0 | word | lives (slot 24), live in a level | 4 on a new game; 9 set there shows on the HUD (triangle) |
| 6CBD8 | word | Wumpa fruit (slot 26), live in a level | 7 set there shows on the HUD |
| 6CC68 | word | boxes broken in this level (slot 62) | 1 after one box, as the HUD shows |
| 6CC28 | 8 bytes | gems: clear gem at bit = level id; coloured Red 58, Green 59, Purple 60, Blue 61, Yellow 62; second gems at bits not known yet | each of the 64 bits adds one to the pause screen's gem count; bits 0x1E and 0x0E fill Turtle Woods' and Snow Go's clear gem on their banners; bits 58-62 show as the five colours; 58 and 61 fill the red and blue icons on Snow Go's and Turtle Woods' banners |
| 6CDA4 | 8 bytes | crystals, bit = level id | Turtle Woods' bit: pause screen 1/25, and Cortex's first-crystal speech; Snow Go's fills its banner's crystal |

Level ids: Turtle Woods 1E, Snow Go 0E, Hang Eight 19, The Pits 1F, Crash Dash 18, Snow Biz 11, Air Crash 20, Bear It
1D, Crash Crush 1B, The Eel Deal 23, Plant Food 21, Sewer or Later 0A, Bear Down 22, Road to Ruin 16, Un-Bearable 17,
Hangin' Out 0D, Diggin' It 15, Cold Hard Crash 13, Ruination 0F, Bee-Having 24, Piston It Away 10, Rock It 12, Night
Fight 0C, Pack Attack 1A, Spaced Out 26, Totally Bear 25, Totally Fly 27; bosses Ripper Roo 06, Komodo Bros 08, Tiny
Tiger 03 (the pause screen's small font makes it read "Taz Tiger"), N. Gin 09, N. Cortex 07. 03-0F are on the disc under
`S0`, 10-1F under `S1`, 20-29 under `S2`; 02 is the warp room, 28 and 29 are cutscenes, 3B and 3C the intro and the
title; 1C loads nothing playable.

Coloured gems, from the warp room banners with every gem bit set: blue in Turtle Woods, red in Snow Go, green in The Eel
Deal, yellow in Plant Food, purple in Bee-Having. Totally Bear and Totally Fly, with "level played last" set to them,
put Crash at Un-Bearable's and Hangin' Out's portals: the levels with their secret exits. Not mapped yet: Aku Aku masks
(setting slot 25 shows no mask), which bits hold the ten second gems, and the boxes in each level.

## Resident Evil

Not in the pack: no checked, licensed map of the PS1 Resident Evil games was found.

## Checking on a device

Play a level with the pack's HERE page open and compare it with the game: in Crash Bandicoot the box counter and lives
at the end of a level, the gems on the map; in Crash 2 the HUD (triangle) and the pause screen's crystal and gem counts; in Crash 3 the warp room's crystal, gem and
relic counts on the pause screen. A "These numbers don't look right" note means the disc is another release.
