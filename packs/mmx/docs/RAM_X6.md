# Mega Man X6 (PS1, USA, Rev 1) RAM map

Disc: Mega Man X6 (USA) (Rev 1), serial SLUS-01395, in the probe's PS1 core. Main RAM from 80000000 is read at offset
0. Our own mapping with `tests/probe.c` and `tests/poke_scan.c`.

How: the code that sets up the player at a stage start (8003BD24) puts the player at `970A0` and reads the progress
block at `CCED0` (the character at +38, max life by character at +5B). `poke_scan` over the block and the player with
the pause screen open found the rest, each then written by hand and compared with the pause screen.

| Offset | What | Checked |
|---|---|---|
| `970FC` | Life (in the player object) | pause bar |
| `CCF08` | Character: 00 X, 01 Zero | code only: it picks the max life and is copied to the player; Zero was not unlocked in testing |
| `CCF09` | Lives | pause screen |
| `CCF2B`, `CCF2C` | Max life, X and Zero (32 at the start) | pause bar |
| `CCF3C` | Heart Tanks, one bit each | pause count (FF shows 08, 1F shows 05) |
| `CCF3B` | Tanks: 10 and 20 the Sub Tanks, 40 the Weapon Tank, 80 the EX Tank | pause screen |
| `97169` | Bosses beaten, one bit each (in the player) | pause weapon list |
| bits 01-80 | Commander Yammark, Blizzard Wolfang, Blaze Heatnix, Metal Shark Player, Ground Scaravich, Rainy Turtloid, Shield Sheldon, Infinity Mijinion | Yammar Option, Ice Burst, Magma Blade, Metal Anchor, Ground Dash, Meteor Rain, Guard Shell, Ray Arrow |
| `97148` | Weapon energy, halfwords: the buster, then one per bit; 0x120 (288) full | pause bars |
| `CCFA2`-`CCFA3` | Nightmare Souls (the four-digit counter) | pause screen: 0107 shows 263 |
| `CCEDC` | Non-zero once the rescue counters are shown on the pause screen | pause screen |
| `9718C`-`9718F` | The four equipped part slots | pause screen (part ids, not named) |

Not found: the number of Reploids rescued (the three-digit counter did not follow any byte within 0x800 of the block;
it is likely counted from per-stage flags), which parts are owned, Sub Tank fills, the block's copy of the bosses
beaten, the current stage, Zero's technique names.
