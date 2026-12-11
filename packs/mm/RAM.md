# Mega Man 1-6 (NES, USA) RAM map

Offsets are the NES CPU's address space (RAM 0000-07FF), the same as RetroAchievements uses. Everything here was checked
in the desktop harness (`tests/probe.c`, FCEUmm) on these ROMs (CRC32 of the file without its 16-byte header):

| Game | ROM | CRC32 | Mapper |
|---|---|---|---|
| 1 | Mega Man (USA) | `6EE4BB0A` | UxROM |
| 2 | Mega Man 2 (USA) | `0FCFC04D` | MMC1 |
| 3 | Mega Man 3 (USA) | `603AAA57` | MMC3 |
| 4 | Mega Man 4 (USA) (Rev 1) | `18A2E74F` | MMC3 |
| 5 | Mega Man 5 (USA) | `3EDCF7E8` | MMC3 |
| 6 | Mega Man 6 (USA) | `988798A8` | MMC3 |

How: start a stage, dump RAM, then write candidate values and open the pause screen (each game draws its weapons with
their energy and the tank and lives counters, so a write shows up at once). Owned-weapon bits were written one at a
time. Where the game's own code sets a value (boss kills, item pickups), the code is quoted with its CPU address; that is
where stage numbers and which boss gives what come from. "Screen" = seen on the pause screen or HUD; "code" = read in
the ROM's code.

Energy is 0-28 (0x1C = full) in Mega Man 1-5 and 0-27 (0x1B = full) in Mega Man 6; writing 0x1C to a Mega Man 6
weapon blanks the screen. Mega Man 3, 4 and 5 keep "owned" in bit 7 of each energy byte (0x9C = owned
and full). Mega Man 1 and 2 keep owned weapons in separate bit fields.

## Mega Man (1)

| Offset | What | Checked |
|---|---|---|
| `6A` | Mega Man's life | screen (HUD bar) and code (`LDA $6A`, HUD at D3AD) |
| `6B`-`71` | Energy: Cutter, Ice Slasher, Hyper Bomb, Fire Storm, Thunder Beam, Super Arm, Magnet Beam | screen |
| `5F` | Current weapon (0 = Mega Buster; the HUD draws `6A+X`) | code |
| `5D` | Weapons owned: 02 Bomb, 04 Elec, 08 Guts, 10 Ice, 20 Cut, 40 Fire, 80 Magnet Beam | screen (each bit) and code |
| `A6` | Lives (the number the pause screen shows) | screen; code (1-up: `LDX $A6 / CPX #99 / INC $A6`) |
| `31` | Stage: 0 Cut, 1 Ice, 2 Bomb, 3 Fire, 4 Elec, 5 Guts, 6-9 Wily's fortress | code; 0 seen in Cut Man's stage |
| `3E` | Boss bar on (nonzero) | code |
| `06C1` | Boss life (0-28) | code (HUD draws it while `3E` is set) |

Code: C11B `LDX $31 / CPX #6 / BCS / LDA $5D / ORA $C148,X / STA $5D` on a boss kill; the table at C148 is
`20 10 02 40 04 08` (Cut, Ice, Bomb, Fire, Elec, Guts). From stage 6 the same code does `INC $31` (next fortress stage).
The Magnet Beam pickup does `LDA #$80 / ORA $5D / STA $5D` (C873).

## Mega Man 2

| Offset | What | Checked |
|---|---|---|
| `06C0` | Mega Man's life | screen |
| `9C`-`A6` | Energy: Atomic Fire (Heat), Air Shooter, Leaf Shield, Bubble Lead, Quick Boomerang, Time Stopper (Flash), Metal Blade, Crash Bomber, Item-1, Item-2, Item-3 | screen |
| `9A` | Weapons owned (= bosses beaten): 01 Heat, 02 Air, 04 Wood, 08 Bubble, 10 Quick, 20 Flash, 40 Metal, 80 Crash | screen (each bit) and code |
| `9B` | Items: 01 Item-1, 02 Item-2, 04 Item-3 | screen (each bit) and code |
| `A7` | E-tanks | screen |
| `A8` | Lives, counting the one in play: the pause screen shows `A8` - 1 | screen (7 shows 06) |
| `2A` | Stage: 0 Heat, 1 Air, 2 Wood, 3 Bubble, 4 Quick, 5 Flash, 6 Metal, 7 Crash, 8-13 Wily's castle | code; 1 seen in Air Man's stage |
| `B1` | Boss bar on (nonzero) | code |
| `06C1` | Boss life (0-28) | code (HUD at CF8B draws it while `B1` is set; bosses compare it with 0x1C) |

Code: C23C `LDX $2A / CPX #8 / BCS / LDA $C279,X / ORA $9A / STA $9A / LDA $C281,X / ORA $9B / STA $9B`. C279 =
`01 02 04 08 10 20 40 80`, C281 = `01 02 00 00 00 04 00 00`: Item-1 from Heat Man, Item-2 from Air Man, Item-3 from
Flash Man. When `9A` reaches FF the game sets stage 8. Pause screen: page 2 (Flash, Metal, Crash, items) is reached by
UP to NEXT, then START.

## Mega Man 3

| Offset | What | Checked |
|---|---|---|
| `A2` | Mega Man's life (0x9C full) | screen |
| `A3`-`AD` | Gemini, Needle, Hard, Magnet, Top, Snake, Rush Coil, Spark, Rush Marine, Shadow, Rush Jet (bit 7 owned) | screen (pause pages 1 and 2) |
| `AE` | Lives (as shown) | screen |
| `AF` | E-tanks | screen |
| `22` | Stage: 0 Needle, 1 Magnet, 2 Gemini, 3 Hard, 4 Top, 5 Snake, 6 Spark, 7 Shadow; 8-11 the Doc Robot stages (Needle, Gemini, Spark, Shadow); 12 on Wily's castle | code; 5 seen in Snake Man's stage |
| `60` | Phase: 0 the eight Robot Masters, 9 Doc Robot, 0x12 Wily's castle | code |
| `61` | Stages done this phase: one bit per stage (01 Needle ... 80 Shadow) | code |
| `B0` | Boss bar (0x80 + life; 0 when there is no bar) | code |

Code: DA08 `LDY $22 / LDA $DD04,Y / STA $A1 / LDA $DD0C,Y / ... ADC $A1 / TAY / LDA #$80 / STA $A2,Y` gives the
weapon (DD04 = `02 04 01 03 05 00 02 04`, DD0C adds 6 for stages 5-7). DC51 `LDY $22 / CPY #$0C / BCS / LDA $61 /
ORA $DEC2,Y / STA $61 / INC $59`, DEC2 = `01 02 04 08 10 20 40 80 01 04 40 80`; then Needle Man's stage gives Rush Jet
(`STA $AD`) and Shadow Man's Rush Marine (`STA $AB`). Stage select (8K bank 3, offset 07E0): when `61` = FF in phase 0 it sets
`60` = 9 and `61` = 0x3A (Magnet, Hard, Top and Snake have no Doc Robot); when `61` = FF again, `60` = 0x12.
The boss intro (bank 18) fills the bar with `INC $B0 / LDA $B0 / CMP #$9C`.
Pause screen: LEFT then A turns to page 2.

## Mega Man 4 (Rev 1)

| Offset | What | Checked |
|---|---|---|
| `B0` | Mega Man's life (0x9C full) | screen |
| `B1`-`BD` | Rush Coil, Rush Jet, Rush Marine, Rain Flush (Toad), Wire, Balloon, Dive Missile, Ring Boomerang, Drill Bomb, Dust Crusher, Pharaoh Shot, Flash Stopper (Bright), Skull Barrier (bit 7 owned) | screen (one slot at a time) |
| `A1` | Lives (as shown) | screen |
| `A2` | E-tanks | screen |
| `22` | Stage: 0 Bright, 1 Toad, 2 Drill, 3 Pharaoh, 4 Ring, 5 Dust, 6 Dive, 7 Skull; 8 on the fortresses | code; 6 seen in Dive Man's stage |
| `BF` | Boss bar (0-28) | code (every boss's intro: `INC $BF / LDA $BF / CMP #$1C`) |

Code (bank 57, 8D72): `LDY $22 / LDX $93B1,Y / LDA #$9C / STA $B0,X`, 93B1 = `0C 04 09 0B 08 0A 07 0D`. 8DC7: stage 1
(Toad) also gives slot 3 (Rush Marine), stage 2 (Drill) slot 2 (Rush Jet).

## Mega Man 5

| Offset | What | Checked |
|---|---|---|
| `B0` | Mega Man's life (0x9C full) | screen |
| `B1`-`BC` | Water Wave, Gyro Attack, Crystal Eye, Napalm Bomb, Super Arrow, Power Stone, Gravity Hold, Charge Kick, Star Crash, Rush Coil, Rush Jet, Beat (bit 7 owned) | screen (one slot at a time; slot 05 fired a Super Arrow) |
| `BD` | E-tanks | screen |
| `BE` | M-tanks | screen |
| `BF` | Lives (as shown) | screen |
| `26` | Stage: 0 Gravity, 1 Wave, 2 Stone, 3 Gyro, 4 Star, 5 Charge, 6 Napalm, 7 Crystal; 8 on the castles | all eight entered from stage select (`27` and `6C` match too; `26` is the one the code tests) |
| `6D` | Beat plates: one bit per letter of M-E-G-A-M-A-N-V, left to right | screen (each bit) and code (`ORA $6D / STA $6D / CMP #$FF / ... LDA #$9C / STA $BC`) |

Code (bank 23, 8F08): the "YOU GOT ..." messages are followed by the slots they fill; Gyro Man gives Gyro Attack and
Rush Jet (02, 0B), Star Man Star Crash and Super Arrow (slots 09 and 05).

## Mega Man 6

Mega Man 6 moved its state out of zero page. Weapon slots hold the energy, or 0x80 when the weapon is not owned (a new
game writes 0x80 to all ten: code at CD32, `LDX #9 / STA $0688,X`).

| Offset | What | Checked |
|---|---|---|
| `03E5` | Mega Man's life (object life table `03E5,X`, Mega Man is slot 0); 0x1B full | screen (falls with damage; a write shows on the HUD and pause screen) |
| `00A9` | Lives (as shown) | screen |
| `06A1` | E-tanks | screen |
| `0051` | Stage: 0 Blizzard, 1 Wind, 2 Plant, 3 Flame, 4 Yamato, 5 Tomahawk, 6 Knight, 7 Centaur | all eight entered from stage select (`063D` matches too) |
| `0688` | Mega Buster (set to 0x1B when a stage starts) | screen |
| `0689`-`0690` | Yamato Spear, Wind Storm, Blizzard Attack, Flame Blast, Plant Barrier, Knight Crusher, Silver Tomahawk, Centaur Flash | screen (each slot set to 0x0A) |
| `0691` | Beat | screen |
| `0696` | Energy Balancer (nonzero = owned) | screen |
| `0699` | Weapon in use (slot index from `0688`) | code |
| `0692`-`0695` | Progress bits, below | screen and code |

Progress bits. Code at BA40 (file offset 0x77A40) runs when a stage loads (`$51` < 9). For Y = 11..0 it tests byte
`$0692 + table1[Y]` against `table2[Y]` and, if set, fills slot `$0688 + table3[Y]` with 0x1B; if bit 2 is set in all
four bytes it fills Beat. The tables (BA79, BA85, BA91):

| Byte | Bit 0 (01) | Bit 1 (02) | Bit 2 (04) |
|---|---|---|---|
| `0692` | Blizzard Man beaten | Tomahawk Man beaten | Beat plate B (Tomahawk stage) |
| `0693` | Wind Man beaten | Yamato Man beaten | Beat plate E (Yamato stage) |
| `0694` | Flame Man beaten; the pause screen shows POWER | Centaur Man beaten | Beat plate T (Centaur stage) |
| `0695` | Plant Man beaten; the pause screen shows JET | Knight Man beaten | Beat plate A (Knight stage) |

The bit-2 rows fill the weapon of the stage they are in, which is how the plate's stage is read here. The adaptors share
their bit with the boss (Flame Man: Power, Plant Man: Jet); the POWER and JET pictures appear on the pause screen when
bit 0 of `0694` / `0695` is written. The plates show as B-E-A-T on the pause screen (screen, each bit).

## Still to find
- Mega Man 5's boss life: bosses fill `$0450,X` (object table) to 28, but the slot the HUD shows was not found yet.
- Where Mega Man 4's Wire and Balloon are picked up (the pickup code was not found; their owned bits are confirmed).
- Which Mega Man 5 stage holds which Beat letter.
- Mega Man 6's boss life (likely the object life table `03E5,X`; the boss slot was not found).
- Where Mega Man 6's Energy Balancer is found.
- Stage numbers inside the fortresses (counted from the first fortress stage, not checked one by one).
