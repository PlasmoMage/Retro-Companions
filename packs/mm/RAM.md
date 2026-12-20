# Mega Man 1-6 (NES), I-V (Game Boy), 7 (SNES), Mega Man & Bass (GBA) and 8 (PS1) RAM map (USA)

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

# The Game Boy games (Mega Man I-V, USA)

Offsets are the Game Boy CPU's address space (work RAM C000-DFFF), as the one app's memory reads give it. Checked in the
desktop harness (`tests/probe.c` and `tests/poke_scan.c`, SameBoy) on these ROMs (no battery: the games use passwords):

| Game | ROM (header title) | Global checksum (0x14E) | CRC32 of the file |
|---|---|---|---|
| 7 | Mega Man: Dr. Wily's Revenge (USA) `MEGAMAN` | `C25B` | `47E70E08` |
| 8 | Mega Man II (USA) `MEGA MAN 2` | `E6C4` | `E496F686` |
| 9 | Mega Man III (USA) `MEGAMAN3` | `4AD3` | `5175D761` |
| 10 | Mega Man IV (USA) `MEGAMAN4` | `8CD1` | `ABCEA00D` |
| 11 | Mega Man V (USA) `MEGAMAN5` | `108E` | `72E6D21D` |

How: a save state a few seconds into the first stage of a new game, then `poke_scan` wrote each byte of C000-DFFF and
FF80-FFFE (its value xor FF, then fixed values) and opened the pause screen ("t:START r60"; for the second page of IV
and V, "t:START r60 t:UP r20 t:A r60"), keeping the bytes that changed the picture. Each hit was then written bit by bit
(owned weapons) or slot by slot (energy, written as 0x20 with every weapon owned) and looked at on the pause screen.
Life was also checked by taking a hit (the byte drops, and the HUD bar with it); lives by losing one (the byte drops by
one and the HUD digit follows) and in the code that does it (`ld hl,ADDR / dec [hl] / jr z` to the game-over branch).
"Screen" = seen on the pause screen or HUD; "death" = seen to drop when Mega Man loses a life; "code" = that instruction.

The pause screen labels each weapon with two letters. Energy is 0x00-0x98 (0x98 = full) for life and every weapon;
the page shows it as a share of 0x98. A weapon is owned when its bit is set, and its row then appears on the pause
screen; the Robot Master is beaten once its weapon is owned. In every game the bits and the energy bytes are in the
same order, the pause screen's. Not read: the current stage (the stage select's number was found for MM I and II only,
and not through the second four), and boss life.

## Mega Man: Dr. Wily's Revenge (MM I)

| Offset | What | Checked |
|---|---|---|
| `C108` | Lives + 1 (3 shows as 2 on the HUD) | screen, death, code at 0BC8 |
| `DFA0` | Pause screen cursor | screen |
| `DFA1` | Owned: 01 P (buster), 02 CU, 04 EL, 08 IC, 10 FI, 20 CA (Carry), 40 HE, 80 FL | screen, each bit |
| `DFA2` | Owned: 01 QU, 02 BU, 04 EN (Mirror Buster, from Enker) | screen, each bit |
| `DFA3` | Life (the P row's bar) | screen, a hit |
| `DFA4`-`DFAD` | Energy: CU, EL, IC, FI, CA, HE, FL, QU, BU, EN | screen, each byte |
| `DF8C` | Stage from the stage select: 1 Cut, 2 Ice, 3 Elec, 4 Fire (not read by the page) | stage select, all four |

No E-tank count is drawn on this game's pause screen (no byte changed one there).

## Mega Man II

| Offset | What | Checked |
|---|---|---|
| `CFD0` | Life | screen, a hit |
| `CFD1`-`CFDC` | Energy: RC, RM, RJ (Rush Coil, Marine, Jet), TP (Top Spin), AR (Air), WD (Wood), ME (Metal), CL (Crash), NE (Needle), HA (Hard), MG (Magnet), SG (Sakugarne, from Quint) | screen, each byte |
| `CFDD` | Owned: 01 RC, 02 RM, 04 RJ, 08 SG | screen, each bit |
| `CFDE` | Owned: 01 TP, 02 AR, 04 WD, 08 ME, 10 CL, 20 NE, 40 HA, 80 MG | screen, each bit |
| `CFE8` | Lives (as shown) | death (written 5: 4 after a death) |
| `CFE9` | E-tanks (the EN row) | screen (3 draws three tanks) |

The stage select is Crash Man (top left), Metal Man, Air Man, Wood Man (bottom right).

## Mega Man III

| Offset | What | Checked |
|---|---|---|
| `DD08` | Lives + 1 | screen (6 shows 5), death, code at 0AAE |
| `DE9A` | Owned: 01 P, 02 RC, 04 SP (Spark), 08 GE (Gemini), 10 SN (Snake), 20 SH (Shadow), 40 PU (Screw Crusher, from Punk), 80 RJ | screen, each bit |
| `DE9B` | Owned: 01 DI (Dive), 02 SK (Skull), 04 DR (Drill), 08 DU (Dust) | screen, each bit |
| `DE9C` | Life | screen, a hit |
| `DE9D`-`DEA7` | Energy: RC, SP, GE, SN, SH, PU, RJ, DI, SK, DR, DU | screen, each byte |

No E-tank count is drawn on this game's pause screen.

## Mega Man IV

| Offset | What | Checked |
|---|---|---|
| `DEAC` | Owned: 01 P, 02 RC, 04 TO (Toad), 08 BR (Bright), 10 PH (Pharaoh), 20 RI (Ring), 40 BE (Beat), 80 BA (Ballade Cracker) | screen, each bit |
| `DEAD` | Owned: 01 RJ, 02 CR (Crystal), 04 NA (Napalm), 08 ST (Stone), 10 CH (Charge) | screen, each bit |
| `DEAE` | Life | screen, written 0 (the HUD bar empties) |
| `DEAF`-`DEBA` | Energy: RC, TO, BR, PH, RI, BE, BA, RJ, CR, NA, ST, CH | screen, each byte |
| `DF34` | Lives + 1 | HUD (6 shows 5), code at 0C43 |
| `DF37` | B-E-A-T letters: 01 B, 02 E, 04 A, 08 T (second pause page) | screen |
| `DF38` | E-tanks (EN) | screen (3 draws three) |
| `DF3A` | W-tanks (WP) | screen |
| `DF3B` | SP (nonzero draws one S tank) | screen |
| `DF3C` | EB (nonzero draws the item) | screen |
| `DF3D`-`DF3E` | P-chips, low and high byte (PC = 3, PC = 768) | screen |

## Mega Man V

The same layout as IV, 16 bytes lower for the weapons, and the same second page.

| Offset | What | Checked |
|---|---|---|
| `DE9C` | Owned: 01 P (Mega Arm), 02 RC, 04 ME (Mercury), 08 VE (Venus), 10 MA (Mars), 20 NE (Neptune), 40 TA (Tango), 80 EA | screen, each bit |
| `DE9D` | Owned: 01 RJ, 02 JU (Jupiter), 04 SA (Saturn), 08 PL (Pluto), 10 UR (Uranus) | screen, each bit |
| `DE9E` | Life | screen, written 0 |
| `DE9F`-`DEAA` | Energy: RC, ME, VE, MA, NE, TA, EA, RJ, JU, SA, PL, UR | screen, each byte |
| `DF34` | Lives + 1 | HUD, code at 0B76 |
| `DF37` | The four gem icons of the second pause page, one bit each (01 top left, 02 top right, 04 bottom left, 08 bottom right) | screen |
| `DF38`, `DF3A`, `DF3B`, `DF3C`, `DF3D`-`DF3E` | E-tanks, W-tanks, SP, EB, P-chips, as in IV | screen |
| `DF7A`, `DF7B`, `DF7C` | Items MH, CL and PG on the second page (not read by the page: not yet named here) | screen |
| `DF83` | Nonzero adds NEXT to the second page (a third page; not looked at) | screen |

The page calls EA "Spark Chaser", the weapon of Terra, who is not one of the eight.

# Mega Man 7 (SNES, USA)

Offsets are into the SNES work RAM (7E0000 = 0), as the pack reads it. Found with `tests/poke_scan.c` on the pause screen
(page 1: weapons and Rush; page 2, the R button: tanks, items, bolts, lives, the RUSH letters), then each byte and bit
written by hand and read back off the screen.

| Offset | What | Checked |
|---|---|---|
| `0B81` | Lives (shown as is) | page 2 |
| `0B85`, `0B87`, `0B89`, `0B8B`, `0B8D`, `0B8F`, `0B91`, `0B93` | Freeze Cracker, Thunder Bolt, Junk Shield, Scorch Wheel, Slash Claw, Noise Crush, Danger Wrap, Wild Coil: bit 80 owned, low 5 bits energy (28 full) | page 1, each byte |
| `0B95`, `0B97`, `0B99`, `0B9B`, `0B9D`, `0B9F` | Proto Shield, Rush Search, Rush Jet, Rush Coil, Beat, Super Adaptor: the same | page 1 |
| `0BA0`, `0BA1`, `0BA2` | E-tanks, W-tanks, S-tanks | page 2 |
| `0BA4` | 01 R, 02 U, 04 S, 08 H (the RUSH letters); 20 EX, 40 PU, 80 EB | page 2, each bit |
| `0BA6`-`0BA7` | Bolts, low and high byte (2C 01 shows 300) | page 2 |
| `0C2E` | Life (28 full) | HUD bar, written by hand |

# Mega Man & Bass (GBA, USA)

The pack reads the GBA's memory as IWRAM at 0 and EWRAM at 0x8000, so EWRAM 02016300 is `1E300` here. The progress block
there was found from the ROM's own pointers (02016300 is one of the most used EWRAM addresses in the code) and the one
byte that differs between a Mega Man and a Bass game; then `tests/poke_scan.c` on both pause pages (page 2 with R).

| Offset | What | Checked |
|---|---|---|
| `4F8C` (IWRAM) | Life (28 full) | HUD: 28 to 24 on a hit |
| `1E304` | Character: 00 Mega Man, 01 Bass | the two games differ only here in the block; the pause screens follow it |
| `1E30C` | Lives (shown as is) | page 2 |
| `1E310` | Spread Drill: bit 80 owned, low 7 bits energy (28 full) | page 1 |
| `1E312`, `1E314`, `1E316`, `1E318`, `1E31A`, `1E31C`, `1E31E` | Lightning Bolt, Remote Mine, Wave Burner, Magic Card, Ice Wall, Tengu Blade, Copy Vision: the same | page 1, each byte (80 empty bar, 8E half, 9C full; 1C alone not owned) |
| `1E320` | Rush Search (Mega Man) or Treble Boost (Bass): the same | page 1, both characters |
| `1E322`, `1E324` | Beat, Eddie (Mega Man only): the same | page 1 |
| `1E325`-`1E328` | Parts bought from Auto, one bit each (not read by the page: the grid lists owned parts packed together, and Mega Man and Bass have different sets) | page 2 |
| `1E32E`-`1E32F` | Bolts, low and high byte (the screen shows three digits) | page 2 |

Not found: the CDs. Page 2 shows a CD count, but writing every byte within 16 of each RAM address the ROM points at, and
whole blocks around the busiest ones, never changed it; it is likely counted from data stored elsewhere. Not read yet.

# Mega Man 8 (PS1, USA)

Disc: Mega Man 8 (USA), serial SLUS-00453, played in the probe's PS1 core (Beetle PSX, Lightrec). The pack reads the PS1's
2 MB of main RAM from 80000000 at offset 0, so 801B1EAC is `1B1EAC` here. Found in our own probing: life by taking real
hits in the intro stage and comparing RAM, the rest from the new-game code (it clears the progress bytes, at 80100984)
and then `tests/poke_scan.c` over those bytes with the pause screen open. Pokes into code (below about `115000`) crash
the recompiler, so the scans kept to data.

| Offset | What | Checked |
|---|---|---|
| `15E283` | Life (40 full), in the player object at `15E200` | HUD: 40 to 37 to 33 on two hits; writing 0A sets the HUD and pause bars |
| `1C3370` | Lives (shown as is; the stage-start code at 80100B7C tops it up) | HUD and pause screen |
| `16D2F0`-`16D2F1` | Bolts, low and high byte | pause ITEM page: 0F shows 15, 01 shows 01 |
| `1B1EAC` | Weapon table: 16 entries of 4 bytes; byte 0 owned (cleared by the new-game code), byte 3 energy (40 full) | pause weapon page, one entry at a time |
| entries 0-9 | Mega Buster, Mega Ball, Flash Bomb, Thunder Claw, Ice Wave, Tornado Hold, Water Balloon, Flame Sword, Homing Sniper, Astro Crush | as above; entries 10-15 show nothing |

Not read: the parts bought from Dr. Light and Rush's adaptors. `16D2F2` onward lists the bought part item ids (the ITEM
page's POWER UP row follows it) and the stage-start code at 80101700 rebuilds a 24-byte table at `1C3340` from it (poking
that table shows the Rush icons), but which id is which part was not worked out.

# Mega Man Powered Up (PSP, USA)

Disc: Mega Man Powered Up (USA), serial ULUS-10091, played in the probe's PSP core (PPSSPP). The pack reads the PSP's
32 MB of user memory from 08000000, so 08AF6AF8 is `AF6AF8` here. Our own mapping with `tests/probe.c`: life by taking
real hits in the opening level and comparing memory dumps, then each address written by hand and compared with the HUD.

| Offset | What | Checked |
|---|---|---|
| `AF6AF8` | Life (28 full) | HUD: 28 to 26 to 24 on hits; writing 0A sets the bar |
| `AE88D9` | Lives | HUD: writing 07 shows 7 |

Max life is taken as 28: it did not change in the opening level, and writing the bytes next to the HUD's copies
(`AF3576`, `AF3578`) changed nothing. Not found: bosses beaten, weapons and their energy, the stage. Only the opening
level was played, so the pack ticks the bosses by hand, and the weaknesses are left out rather than copied from
anywhere.
