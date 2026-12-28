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

Biometals owned: `021045CF`-`D2`, found by comparing RAM early in the game with a save near the end and writing `FF` to
each of the 2,935 bytes that had gained bits (watching the BIOMETAL row of the pause screen), then each bit alone:

| Bit | Draws on the BIOMETAL row |
|---|---|
| `021045CF` bit 7 | Model X (set at the start; clear once X has joined Model Z) |
| `021045D0` bit 0 | Model ZX |
| `021045D0` and `021045D1` bit 1 | Model HX (either bit) |
| `021045D0` and `021045D1` bit 3 | Model LX |
| `021045D0` and `021045D1` bit 5 | Model FX |
| `021045D0` and `021045D1` bit 7 | Model PX |
| `021045D2` bit 1 | Model OX |

Each of the four bosses' biometals has two bits, one in each byte; the pairs fit the two Pseudoroids of each biometal,
but which bit is which boss was not checked, so the page reads a model as owned when either is set. The end-game save
has all of these. `021045D3`, `021045D7` and `021045DA` uncover parts of the area map on the Mission page (areas
visited); not read.

Earlier searches that found nothing: `0214F000`-`02150800` and `0215F000`-`02162000` (writing `05` and `FF`).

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
`0x20`), and no byte was seen to change how full a tank is drawn.

Forms owned, the A-trans wheel: `0212127E`-`80`, a bit each. Found by writing `00` to each byte of `02121254`-`02121360`
on a finished save (the wheel emptied), then setting one bit at a time with Model ZX's bit, turning into that form and
reading its name off the Profile page (L on the pause screen):

| Byte | Bits |
|---|---|
| `0212127E` | 6 Vent (Model ZX), 7 Aeolus |
| `0212127F` | 0 Atlas, 1 Thetis, 2 Siarnaq, 4 Model A, 5 Buckfire, 6 Rospark, 7 Chronoforce |
| `02121280` | 0 Queenbee, 1 Vulturon, 2 Argoyle, 3 Hedgeshock, 4 Bifrost, 5 Model a |

The finished save has all fifteen (`DF F7 3F`). `0212127E` bit 5 and `0212127F` bit 3 add a second Hu (human) slot that
whites out the screen when chosen; bits 0-4 of `0212127E` draw nothing. These bytes are the save file's own (the save
holds them at file offset `+0x2A`). Earlier search that found nothing: `02169C00`-`0216A400`.

## Where you are (pack 0.4)

| Game | Address | What |
|---|---|---|
| ZX | `0214FC6B` | Area letter, in ASCII lower case (`61` a = Area A ... `78` x = Area X) |
| ZX | `0214FC69` | Top 4 bits: the sub-area number (`20` = A-2, `70` = E-7, `10` = X-1) |
| ZX | `0214FC6A` | The area as a number (A 1 ... G 7, I 9, X 16), not read; with X at 16 the letters before it run A to O, the areas the MAP page draws |
| ZX Advent | `02169DDC` | 1 + the place's index in the Rough Map's name list below (10 Hunter's Camp1, 0 not set); `02169DE0` holds the same |

Found in ZX by taking the Transerver from Area X-1 (where the user's save files are) to its first eight stops and dumping
RAM on arrival: only these bytes followed the area sign the game draws (A-2, B-2, C-2, D-2, E-7, F-5, G-5, I-3, X-1). In
ZX Advent by dumping RAM in Hunter's Camp1, after walking to Hunter's Camp2, and in Mysterious Lab1 (a new game, another
session): the byte read 10, 11 and 1, the place's index in the list plus 1. Writing the bytes does not redraw the game's
own sign or map name (the game sets them as you enter an area), so they were checked by reading only.

Earlier searches for these, by adding 1 to bytes and watching the Mission page marker, found nothing: that marker reads
its area from somewhere else.

Names, read from the ROM by the page (both games write menu text a byte per letter, the letter's code minus `0x20`,
`0xFE` between strings and `0xFD` or `0xFF` after the last):

| Game | Offset | What |
|---|---|---|
| ZX | `0xE02B2E` | 13 Transerver stops, "Area A-2 Forest" ... "Area X-1 Guardian HQ": the page shows the name when the area matches |
| ZX Advent | `0xB897CD` | 65 Rough Map names, "Mysterious Lab1" ... "Ouroboros4" |
