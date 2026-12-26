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
