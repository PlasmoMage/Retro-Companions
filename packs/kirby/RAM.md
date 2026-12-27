# Kirby pack: memory map

Every address was found by me with `tests/probe.c` on the USA ROMs. Offsets are the app's (`native/l2core.c`): for the
SNES, work RAM from 0 (7E0000 = 0) and cartridge RAM from 0x20000. On Kirby's Dream Land 3's SA-1 cartridge the
cartridge RAM is the SA-1's BW-RAM (32 KB): the battery save, which the game also uses as working memory. From Kirby
Companion 0.1 the SNES core reports that RAM to the app (`native/bsnes_patch.py`), and the probe can dump it
(`sram FILE`).

## Kirby's Dream Land 3 (SNES, USA)

Checked on a save with file 1 at Level 6, 100 % and file 2 at Level 5, 45 %, and on a new game in file 3.

| Offset | What | How it was checked |
|---|---|---|
| 22E2E | the game's mode: 6 on the title, the attract demo and the file screens | read every second through boot, 80 s of demo and the file screens: always 6; other values on the level map, the level panels and in stages. The rest of BW-RAM keeps the last file played while it is 6, so the page waits |
| 253A7 + 7 × (level − 1) + (stage − 1) | that stage's Heart Star, 1 = got (levels 1–5, stages 1–6) | 1 in all 30 for file 1, 0 for file 2. Poked 1 into Grass Land stages 1, 3 and 5 of file 2: the level panel then showed icons above exactly those three stages |
| 253CB (16 bits) | the highest level open | 6 for file 1, 5 for file 2, 1 for a new game; file 2's Iceberg panel is open with King Dedede's door |
| 253D9 (16 bits) | the file's percentage | 100, 45 and 0, as the file screen shows |

Bosses are shown as beaten when the next level is open. Which stages are cleared was not found: in both files every
stage is open, so there was nothing to compare.

## Kirby: Nightmare in Dream Land (GBA, USA)

`AGB KIRBY DX`, code `A7KE`, CRC32 `20EF3F64`. Offsets are the app's: IWRAM from 0 (03000000 = 0), EWRAM from 0x8000
(02000000 = 0x8000). Found with the user's save (a SharkPort file holding a 64 KB flash save: file 1 at 100 % in both
games, files 2 and 3 empty) and with a new game in file 2, in which I cleared stage 1-1 with the probe.

The battery save keeps each file's record of 0x74 bytes twice (file 1 at 200 and 300, file 2 at 400 and 500, file 3
at 600 and 700), each ending in a check value: the sum of its 28 little-endian words plus 0x97538642 (it fits all
three records the save holds). The game keeps the records in EWRAM, one per 0x100 bytes from 16600 (0200E600), and
writes the open file's record each time Kirby is back in a hub.

| Offset | What | How it was checked |
|---|---|---|
| 0FBD | 1 on the boot logos, the title, the story and every menu; 0 in play | read through 3000 frames of title and story, the file, game and mode screens (always 1), and through a stage, its goal game, the pause screen and the hub (always 0) |
| 23E8 | the file being played, 0 - 2 | 0, 1 and 2 after opening files 1, 2 and 3; 0 before a file is chosen (another byte, 13074, follows the file screen's cursor) |
| 16600 + 0x100 × (file − 1) | that file's record, filled with 99 until the file is started | file 1's record is byte for byte the save's; file 2's appears when it is started |
| record + 12 (16 bits) | the Normal game's percentage | 100 in file 1; 1 after clearing stage 1-1 in a new file. In a test save, 0x32 here showed 50 % on the game screen |
| record + 14 (16 bits) | the Extra game's percentage | 100 in file 1; in the test save, 0x10 showed 16 % on the file screen's second line |
| record + 28 + 7 × (level − 1) + (stage − 1) | that stage: low four bits 2 = cleared in the Normal game, high four bits 2 = cleared in the Extra game | 22 for every stage of file 1; after clearing stage 1-1 of a new file it became 02, the hub showed a flag on door 1 and door 2 opened. Levels 1 - 7 have 4, 5, 6, 6, 6, 6 and 6 of them in file 1 (the rest of each row stays 0) |

Also changed by the stage 1-1 clear: record + 0C (1 to 2) and + 1C (0 to 1); not used. Big switches, sub-game
records and the modes opened were not found.

## Kirby 64: The Crystal Shards (N64, USA)

Code NK4E, header "Kirby64". Offsets are in RDRAM (80000000 = 0). Mapped with the user's save (file 1 at 100%),
test saves made from it, and new files 2 and 3 started with the probe: RAM dumps of the story, the title, the attract
demo (three moments), the file screen (two saves), the level page, the tutorial at the start of a new file, and
Whispy Woods' fight and its pause screen, with the probe's peek in between.

The game reads its 512-byte EEPROM into RAM twice, at 0EC9F8 and 0ECBB0; both copies were identical in every dump.

| Offset | Meaning | Checked |
|---|---|---|
| 492CF | 0 on the boot screens, the story, the title, the attract demo and the file screen; 1 or more once a file is open (3 on pause) | 0 in all nine story, title, demo and file-screen dumps; 1 on the level page, in the tutorial and through Whispy Woods' fight (six peeks), 3 on its pause screen |
| 0EC9FF | the file open, 0 - 2 (EEPROM + 7) | 0 with file 1, 1 with file 2, 2 with file 3 open (one of ten bytes so in those dumps; this one sits in the EEPROM copy) |
| 0ECA08 + 0x58 * file | the file's record (EEPROM + 10) | below |

The record, 0x58 bytes (EEPROM 0x10, 0x68, 0xC0):

| + | Meaning | Checked |
|---|---|---|
| 03 | highest level reached, 1 - 6 | 6 on file 1, matching "Level 6" on the file screen; 1 on a new file |
| 10 | the percentage the file screen shows | 0x64 on file 1, 0 on a new file; the game works it out again from the shards as it loads (a test save with 7 shards fewer showed 97 % and wrote 0x61 into RAM, 0ECA18) |
| 1E - 33 | 0xAA on file 1, not mapped (zeroing the first 11 left 100 %) | |
| 34 - 3A | 01 on file 1, not mapped (zeroing them showed 99 %) | |
| 3C + 4 * (level - 1) + (stage - 1) | that stage's Crystal Shards, one bit each; levels 1 and 6 use three bytes, the others four | file 1 all 07; a test save with Pop Star's three at 07 03 01 showed 97 %, all zero 34 % |
| 54 | check value: the sum of the 21 big-endian words before it, plus 0x97538642 | true of all three records; the game took test saves made this way |

## Kirby & The Amazing Mirror (GBA, USA)

`AGB KIRBY AM`, code `B8KE`, CRC32 `9F2A3048`. No save was available, and a new file opens only the first rooms and
leaves the sub-games locked, so nothing is read live yet.

## Not mapped

- Kirby Super Star (SNES): the battery RAM keeps three file records of 0x4F bytes at BW-RAM 1F04, 1F53 and 1FA2, and
  the open file's copy at 1ADE (high scores are in it: filling it with FF made Spring Breeze's high score read
  9999990). No save with progress was available, and filling the copy changed neither the menu nor the file
  percentage, so sub-game progress and the Great Cave Offensive's treasures are not mapped.
- Kirby's Adventure (NES): 0599 is the lives counter (poked 7: the status bar shows 07). The game uses its cartridge
  RAM as working memory, and without a save the stages cleared could not be found.
- Kirby's Dream Land 2 (Game Boy): the save supplied (7,964 bytes, 228 short of 8 KB) loads as file 1 at 100 %.
  Work RAM DB62 - DB6C reads 07 07 07 0F 1F 3F 7F 00 7F 01 3F there and 0 in a new game, which looks like stage
  bitmasks, and DB7D reads 7F (seven bits: perhaps the Rainbow Drops); none of this could be checked against the game
  without a second save.
- Kirby's Dream Land (Game Boy) keeps no save.
