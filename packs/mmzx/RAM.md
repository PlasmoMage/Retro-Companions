# Mega Man ZX and ZX Advent (DS, USA) RAM map

My own mapping, made for this pack in the desktop harness (`tests/probe.c`, melonDS core) on these ROMs:

| Game | ROM | Code | CRC32 | Size |
|---|---|---|---|---|
| 1 | Mega Man ZX (USA) | `ARZE` | `B4AC7C0B` | 64 MB |
| 2 | Mega Man ZX Advent (USA) | `YZXE` | `6CA425E5` | 64 MB |

Addresses are DS bus addresses in main RAM (`02000000`-`023FFFFF`). In `data.js` they are pack offsets: the pack's memory
space is main RAM from 0, so bus address `A` is `A - 0x02000000` (`0214FBB2` is `0x14FBB2`).

How: play through the opening to the first stage, save a state, dump RAM, then write candidate values and open the pause
screen, which shows the model in use (ZX), lives, E-Crystals, play time and the Sub Tanks. A value counts as found only when
writing it changed what the game draws. Where a whole range was searched (`tests/poke_scan.c`: write one value to every
byte in turn and compare a box of the screen), the range is given. DS states load only after the core has run about 60
frames, so the probe scripts and `tests/poke_scan.c` run 60 frames before loading one.

Play time is a 32-bit frame count (60 a second). Life is 16 at the start, the same as max life.

## Mega Man ZX

| Address | What | Checked |
|---|---|---|
| `0214FBB2` | Life | HUD bar (5 draws five bars) |
| `0214FC6C` | Lives | pause screen (3 shows ×3, 5 ×5) |
| `0214FC70` | E-Crystals, 32 bits | pause screen (123 shows 123 EC) |
| `0214FC74` | Form state: 1 normally; other values block the pause screen | not read |
| `0214FC75` | Model shown on the pause screen: value >> 1 is 0 X, 1 ZX, 2 HX, 3 FX, 4 LX, 5 PX, 6 OX; `0x10` none (Vent or Aile) | pause screen, every value |
| `0214FC76` | Max life | HUD bar grows and shrinks |
| `0214FC78` | Sub Tanks found, a bit each | pause screen (5 draws two, 7 three, 0x0F four) |
| `0214FC79`-`7C` | Fill of each Sub Tank, 0-32 (`0x20` full; larger draws wrongly) | pause screen (full, half, a quarter) |
| `0214FC82`, `83` | Main and sub weapon | pause screen; not read |
| `021602A8` | Play time, 32 bits | pause screen (`0x34BC0` shows 1:00'01) |

`0214F3EC`, `0214F5F0` and `0214F6C4` also count frames but are not the play time the pause screen shows.

Searched without finding the biometals owned: `0214F000`-`02150800` and `0215F000`-`02162000`, writing `05` and `FF` to each
byte and watching the BIOMETAL row of the pause screen.

## Mega Man ZX Advent

| Address | What | Checked |
|---|---|---|
| `02169D1A` | Life | HUD bar |
| `02169DE4` | Lives | pause screen (5 shows ×5, 7 ×7) |
| `02169DE8` | E-Crystals, 32 bits | pause screen (300 shows 300 EC) |
| `02169DEC` | Form state: other values change the HUD and block the pause screen | not read |
| `02169DEE` | Max life | HUD bar shorter |
| `02178F00` | Play time, 32 bits | pause screen (1:00'00) |

Lives, E-Crystals and max life sit where Mega Man ZX keeps them, moved by `0x1A178`; life does not.

Sub Tanks, not read: `02169DF0` looks like Mega Man ZX's bit per tank (0x0F with `02169DF1`-`F4` set draws four, 5 two,
8 one), but the number drawn also changes with `02169DF4` (0x0F draws three when it is 8 or `0x20`, none when `02169DF4`-`F7` are all
`0x20`), and no byte was seen to change how full a tank is drawn. Searched without finding the forms owned:
`02169C00`-`0216A400`, writing `FF` to each byte and watching the Profile list.
