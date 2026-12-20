# Mega Man Legends 1 and 2, The Misadventures of Tron Bonne (PS1, USA) and Mega Man 64 (N64, USA) RAM map

My own mapping, made for this pack in the desktop harness (`tests/probe.c`, Beetle PSX core) on these discs:

| Game | Disc | Serial | Track 1 CRC32 | Track 1 size |
|---|---|---|---|---|
| Mega Man Legends | Mega Man Legends (USA) | `SLUS-00603` | `1F55BD97` | 487,205,040 bytes |
| Mega Man Legends 2 | Mega Man Legends 2 (USA) | `SLUS-01140` | `A2421CF4` | 615,675,984 bytes |
| The Misadventures of Tron Bonne | Misadventures of Tron Bonne, The (USA) | `SLUS-00896` | `385BCF84` | 324,615,984 bytes |

Addresses are PS1 bus addresses in main RAM (`80000000`-`801FFFFF`). In `data.js` they are pack offsets: the pack's memory
space is main RAM from 0, so bus address `A` is `A - 0x80000000` (`800C1B1C` is `0x0C1B1C`).

A value counts as found only when writing it changed what the game draws. Where a range was searched with
`tests/poke_scan.c` (write one value to every byte in turn and compare a box of the screen), the range is given.

## Mega Man Legends

How: from a fresh boot, through the opening until Mega Man stands in the first ruins corridor; save a state. The START
menu shows LIFE (a gauge), ZENNY and TIME (hh:mm). Play on through the tutorial: the first Reaverbots hit Mega Man four
times, and the one he beats leaves 200 zenny. RAM was dumped every 30 frames through that.

| Address | What | Checked |
|---|---|---|
| `800B521E` | Life, 16 bits | 80 at the start; 60, 40, 20, 0 after each hit in the dumps. Writing 40 halves the gauge on the HUD and in the START menu |
| `800B5260` | Max life, 16 bits | 80; writing 96 lengthens the gauge (HUD and START menu) |
| `800C1B2C` | Zenny, 32 bits, in tens | 0, then 20 once the menu showed 200; writing 123 shows 1230 |
| `800C1B1C` | Play time, 32 bits, 30 a second | writing 108000 shows 01:00 |

`800B5262` follows life a moment later (a copy for the gauge). `800B5338` changes the ZENNY box when written right after a
state loads, but it is 0 while the menu shows 200: a work value, not zenny. Other counters that run with the game
(`80091F40`, `80097830`, `80098668`, `80098960`, `80098970`) are not the play time the menu shows. poke_scan with zenny in
view: `800C0000`-`800D0000` and `800B0000`-`800C0000` (writing 5), `80080000`-`800A0000` (writing 0, from 200 zenny).
No 32-bit word anywhere in RAM held 200: the game keeps zenny in tens.

## Mega Man Legends 2

How: from a fresh boot, through the opening until the mission on the burning Flutter starts; save a state. SELECT opens
STATUS: zenny (7 digits), play time (h:mm:ss) and the life gauge. Walking into the fire was dumped every 15 frames.

| Address | What | Checked |
|---|---|---|
| `8008C120` | Life, 16 bits | 80 at the start, 72 and 64 after two burns. Writing 40 empties half the STATUS gauge; writing 20 lowers the HUD's |
| `8008C122` | Max life, 16 bits | 80; writing 160 (life too) fills the STATUS gauge to its top |
| `8009C820` | Zenny, 32 bits | writing 123 shows 0000123 Z |
| `8009C818` | Play time, 32 bits, 60 a second | writing 216000 shows 1:00:01 (`8009C81C` holds the same count) |

`800E0BE8` follows life too (a copy). poke_scan with zenny in view, `8009C000`-`8009E000` (writing 5), found nothing:
zenny was found by writing 5 to all of `8009C820`-`8009C83B` at once (the box showed 84215045, too many digits) and then
each word on its own.

## The Misadventures of Tron Bonne

How: from a fresh boot, through the opening until the first mission (the canyon) starts with the HUD showing; save a
state. The HUD shows a face, the Servbots and a life gauge. No screen seen during the mission showed zenny or
play time (START and SELECT opened none).

Not found yet. poke_scan writing 1 with the gauge in view, `80080000`-`800C0000`, only hit code (the whole screen
changes); it was stopped at its time limit. A second search (a script, not in the repository) wrote 1 to groups of
16-bit values (10 to 3000, steady over 60 frames) in `80090000`-`801F0000`, kept the groups that changed the gauge's box
while the Servbot icons stayed the same, and halved them down to single values; groups of 16 or fewer that broke the
picture or the game were set aside. Its hits were `8009A424` and `8009A426`, which move the HUD (a layout table),
and `800DD500`, `800EACD8`, `800EACDE`, `800EAD2E` and `801780B6`, which change the scenery behind the gauge. None
changed the gauge itself. The gauge may be redrawn only when Gustaff takes a hit, which the test game had not reached
(no enemy in the opening canyon), so a search by damage, as for the Legends games, is the next step. The two counters
that run at 30 a second (`8009BAD8`, `800C85C0`) were not checked against a screen, so the page does not show them.

## Mega Man 64

My own mapping on the N64, in the same harness with the Mupen64Plus-Next core (paraLLEl-RDP drawn with Vulkan, on the
lavapipe software driver), on this cartridge:

| Game | ROM | Game code | Header title | CRC32 | Size |
|---|---|---|---|---|---|
| Mega Man 64 | Mega Man 64 (USA).z64 | `NM6E` | `Mega Man 64` | `1BFC71F0` | 33,554,432 bytes |

Addresses are N64 addresses in RDRAM (`80000000`-`807FFFFF`); in `data.js` they are pack offsets from 0
(`801BC3F4` is `0x1BC3F4`). The pack's memory space is RDRAM in the N64's own byte order, so numbers are big-endian.

How: from a fresh boot, through the opening until Mega Man stands in the first ruins corridor; save a state. As in
Legends, the START menu shows LIFE (a gauge), ZENNY and TIME (hh:mm). Life and max life were found by looking for the
Legends layout (two 16-bit 80s, 0x42 apart); the play time by dumping RAM three times 600 frames apart and writing to
each 32-bit word that counted 300 each time; zenny is 16 bytes after the play time, as in Legends.

| Address | What | How it was checked |
|---|---|---|
| `80204A1E` | Life, 16 bits | 80 at the start; 72, 64, 56, then 32 as the first Reaverbots hit Mega Man. Writing 40 halves the START menu's gauge |
| `80204A60` | Max life, 16 bits | 80; writing 160 (life too) doubles the gauge to ten segments |
| `801BC404` | Zenny, 32 bits, in tens | writing 123 shows 1230 |
| `801BC3F4` | Play time, 32 bits, 30 a second | writing 108000 shows 01:00 |

`80204A62` holds the same 80 as max life. Counters that also count 30 a second but are not the play time (writing
108000 changed nothing): `800A6C90`, `800A6C94`, `8016281C`, `801D8D20`, `801BC17C`; `800CF134` is the N64 system
library's frame count. No Reaverbot was beaten in the test, so zenny was checked only by writing it.
