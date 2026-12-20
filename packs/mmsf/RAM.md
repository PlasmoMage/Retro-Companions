# Mega Man Star Force 1-3 (DS, USA) RAM map

My own mapping, made for this pack in the desktop harness (`tests/probe.c`, melonDS core) on these ROMs:

| Version | ROM | Code | CRC32 | Size |
|---|---|---|---|---|
| Pegasus | Mega Man Star Force: Pegasus (USA) | `A6AE` | `259E37A9` | 32 MB |
| Leo | Mega Man Star Force: Leo (USA) | `A6BE` | `E00F1598` | 32 MB |
| Dragon | Mega Man Star Force: Dragon (USA) | `A6CE` | `26EC600D` | 32 MB |

Addresses are DS bus addresses in main RAM (`02000000`-`023FFFFF`). In `data.js` they are pack offsets: the pack's memory
space is main RAM from 0, so bus address `A` is `A - 0x02000000` (`0213112C` is `0x13112C`).

How: play through the opening until Geo is outside in Echo Ridge, the same steps in each version, save a state, dump RAM,
then write candidate values and open the Transer (X): its PERSONAL screen shows HP, max HP and LV, its SAVE screen play
time, and the bar at the bottom HP and zenny. A value counts as found only when writing it changed what the game draws.
Where a whole range was searched (`tests/poke_scan.c`: write one value to every byte in turn and compare a box of the
screen), the range is given. DS states load only after the core has run about 60 frames.

| Address | What | Checked |
|---|---|---|
| `0213112C` | HP, 16 bits | PERSONAL screen and Transer bar, all three versions (the shown number counts down to it) |
| `0213112E` | Max HP, 16 bits | PERSONAL screen, all three versions |
| `02131149` | Level | PERSONAL screen LV, all three versions |
| `021362F4` | Play time, 32 bits, frames | SAVE screen (`0x34BC0` shows 01:00) |

`02131130` also held 100 at the start; writing it changed nothing seen. Geo's name is kept near `02131110`. Other counters
that run with the game (`0212E428`, `02145FA4`, `02145FC0`, `02146000`) are not the play time the SAVE screen shows.

Zenny, not found: the Transer bar and the SAVE screen's Credits show it. Writing `05` to each byte of `02130C00`-`02131800`
and `02135800`-`02137000` changed neither, and no aligned 32-bit word in `020C0000`-`023F0000` held a plain zenny value.
The bytes from `02131154` look encoded and may hold it.

## Star Force 2 and 3

| Version | ROM | Code | CRC32 | Size |
|---|---|---|---|---|
| SF2 Zerker x Ninja | Mega Man Star Force 2: Zerker x Ninja (USA) | `YRVE` | `47AA32D1` | 32 MB |
| SF2 Zerker x Saurian | Mega Man Star Force 2: Zerker x Saurian (USA) | `YRWE` | `1E6C4B77` | 32 MB |
| SF3 Black Ace | Mega Man Star Force 3: Black Ace (USA) | `CRBE` | `76B76DC6` | 32 MB |
| SF3 Red Joker | Mega Man Star Force 3: Red Joker (USA) | `CRRE` | `8714A7F5` | 32 MB |

How: play through each opening the same way in both versions until Geo can walk (Star Force 2: Echo Ridge; Star Force 3:
the classroom), save a state, then write values and open the menu (Star Force 2: X; Star Force 3: the touch-screen Menu
button). Star Force 2's menu shows HP and zenny at the bottom, its Save screen play time; Star Force 3's menu shows zenny,
its MEGA MAN screen MAX HP, and its Save screen play time.

Plain writes did not find Star Force 2's HP: the places holding 100 next to 100 (`0200F36A`, `0200F370`, `020BC400`, `020DF848`,
`020DFEFC`, `021059E8`-`F8`, `021978B8`) changed nothing. `02122604` changes the max HP shown only until the menu is
opened again: it is the menu's own copy, rebuilt each time. So a bit-flip search was used (a script, not in the repository): flip bit 0 of every byte in a block,
open the screen, and keep only blocks where the number changed but the rest of the screen did not; split those blocks
down to single bytes. It covered `020C0000`-`02300000` (and `02004000`-`020C0000` for max HP). Besides font tiles and
palettes, it found only Star Force 2's HP.

| Address | What | Checked |
|---|---|---|
| `0211D61E` | Star Force 2 HP, 16 bits (both versions) | menu HP box: 55 shows 55, 150 shows 150 (Ninja), 45 shows 45/100 (Saurian) |
| `021137C8` | Star Force 2 play time, 32 bits, frames (both versions) | Save screen: `0x34BC0` shows 001:00 |
| `02100288` | Star Force 3 Black Ace play time, 32 bits | Save screen: 001:00 and 000:37 |
| `021002A8` | Star Force 3 Red Joker play time, 32 bits | Save screen: 001:00 (`02100288` changed nothing in Red Joker) |

Not found: Star Force 2 max HP (no byte in either range changed it); Star Force 3 MAX HP and the Mega and Giga counts on
the MEGA MAN screen (the same search found no byte for them, and the four 100s at `02100134`-`3A` changed nothing);
Star Force 2 zenny (searched the same way on the Save screen's Credits line). Star Force 3's current HP is shown only in
battle, so no candidate could be checked.
