# Crash pack: where the games keep things

Offsets are into the PS1's 2 MB of main RAM (offset a = address 0x80000000 + a). Words are 32-bit, little-endian. Both
games keep counters in fixed point: 0x100 is 1.

**Sources:** caioaletroca's Archipelago worlds, both MIT: [C1AP](https://github.com/caioaletroca/C1AP) (at 96a6163;
`crash1/ram.py`, `crash1/data.py`) and [C3AP](https://github.com/caioaletroca/C3AP) (at 6c0c905; `crash3/ram.py`,
`crash3/data.py`). Their clients read and write these addresses while the games run, and mark each one as checked in
an emulator (OK), agreed by GameShark code lists (GS), from a decompilation (DECOMP) or still a guess (VERIFY). The pack
uses only addresses, sizes, bit layouts and the lists of levels; no code is copied, and their files were read as text,
not run. `data.js` was written from them by hand; its totals match the games: 26 gems and 2 keys in Crash Bandicoot;
25 crystals, 45 gems (40 clear, 5 coloured) and 30 relics in Crash 3.

**Not yet checked against the real games:** `tests/crash_fixture.py` writes RAM laid out as below, and
`tests/pack_preview.js` shows the pages from it, so the pack reads what is written here; whether the games agree still
needs a run on the device (see "Checking on a device").

## Crash Bandicoot (SCUS-94900)

| Offset | Size | What | Source says |
|---|---|---|---|
| 56710 | word | level id loaded (0x19 the map) | OK |
| 618D0 | word | game state: 0x000 map, 0x100 level, 0x600 title | OK (title VERIFY) |
| 618DC | word | map node last entered | OK |
| 618EC / 618F0 / 618F4 | word | lives / Aku Aku masks / fruit (synced when a level ends) | OK |
| 61948 | word | map nodes open (1 on a new game) | OK |
| 61984 | word | boxes broken in this level | OK |
| 61988 | 4 bytes | gems: bit = map node (1-30); coloured gems at their level's node (Green 12, Orange 20, Blue 21, Red 24, Purple 25, Yellow 29) | OK |
| 619AC | 4 bytes | bit 8 = node 40's gem (Fumbling in the Dark), bit 18 = node 50's (Whole Hog); keys at bits 10 and 20 | gems OK; keys from the map script |
| 566B4 | word | pointer to the Crash object in a level; its counters at +0x160: fruit, lives (+4), Cortex/Brio/Tawna tokens (+24, +28, +32) | OK |

Level ids, map nodes, box totals, coloured gem paths and bonus rounds: `crash1/data.py` (The Lost City's 26 boxes as
the game counts them; wikis say 31).

## Crash Bandicoot 3: Warped (SCUS-94244)

| Offset | Size | What | Source says |
|---|---|---|---|
| 68EF8 | word | level id << 8 (0x02 the warp room, 0x3C the title) | OK |
| 68F3C | word | game state | OK |
| 68F58 / 68F5C / 68F60 | word | lives / masks / fruit (synced when a level ends) | OK |
| 68F64 | 8 bytes | levels finished, bit = level id | OK |
| 68FB0 | 8 bytes | gems: clear gem at bit = level id (10-39); Bone Yard's second gem bit 1; coloured Red 58, Green 59, Purple 60, Blue 61, Yellow 62 | OK; other second gems' bits not known |
| 6912C | 6 bytes | crystals, bit = level id | Toad Village OK, the rest follow the same rule (VERIFY) |
| 69178 | word | powers, bit 0-4: Super Body Slam, Double Jump, Death Tornado Spin, Fruit Bazooka, Crash Dash | GS; bit order VERIFY |
| 691B4 / 691BC | 8 bytes each | sapphire / gold relics, bit = level id; both = platinum | OK |

Level ids, warp rooms, gem paths, coloured gems and secret levels: `crash3/data.py`.

## Crash Bandicoot 2 and Resident Evil

Not in the pack yet. Crash 2's GPL-3.0 decompilation names where the game's global variables start (0x8006CB70) but not
which of them holds gems, crystals or lives, and no checked, licensed map was found; guessing would show wrong numbers.
The same goes for the PS1 Resident Evil games.

## Checking on a device

Play a level with the pack's HERE page open and compare it with the game: in Crash Bandicoot the box counter and lives
at the end of a level, the gems on the map; in Crash 3 the warp room's crystal, gem and relic counts on the pause
screen. A "These numbers don't look right" note means the disc is another release.
