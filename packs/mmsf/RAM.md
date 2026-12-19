# Mega Man Star Force (DS, USA) RAM map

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
