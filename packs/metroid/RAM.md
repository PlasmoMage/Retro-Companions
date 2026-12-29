# Metroid pack: memory map

Every address was found by me with `tests/probe.c` on the USA ROMs, in a new game of each, by poking a byte and
watching the game: its status bar, its pause screen, Samus's suit, her shots and moves. Offsets are the app's
(`native/l2core.c`): the NES CPU address, the Game Boy CPU address, for the SNES the work RAM offset (7E0000 = 0), for
the GBA the bus address with IWRAM at 0 (03001310 is 0x1310), for the DS main RAM (020DB06E is 0xDB06E).

| Game | ROM | Code | CRC32 |
|---|---|---|---|
| Metroid Fusion | Metroid Fusion (USA) | `AMTE` | `6C75479C` |
| Metroid: Zero Mission | Metroid - Zero Mission (USA, Australia) | `BMXE` | `5C61A844` |
| Metroid Prime Hunters | Metroid Prime - Hunters (USA) (Rev 1) | `AMHE` | (64 MB) |

## Metroid (NES)

| Address | What | How it was checked |
|---|---|---|
| 0106 high nibble, 0107 low nibble | energy, ones and tens | poked 0107=35, 0106=70: the bar shows EN 57 |
| 0107 high nibble | full energy tanks | with 6877=4, 0107=25: two of the four tanks filled |
| 6877 | energy tanks | poked 3: three empty tanks appear above EN |
| 6878 | equipment: 01 Bombs, 02 High Jump Boots, 04 Long Beam, 08 Screw Attack, 10 Morph Ball, 20 Varia, 40 Wave Beam, 80 Ice Beam | picking up the Morph Ball sets 10; each other bit poked alone: a bomb goes off in the ball, a higher jump, a shot that flies the whole screen, a spinning jump, the pink suit, the wave and ice shots |
| 6879 | missiles | poked 37 (0x25): the bar shows 037, one missile fired shows 036 |
| 687A | missile capacity | with it at 0 the missile counter is gone; at 10 it shows 000 |
| 6886, 6887-68E6 | what Samus has taken: 6886 the list's length in bytes, then up to 48 16-bit entries (low byte first), the top 6 bits the kind, the low 10 a place on the 32x32 map; kind 8 an Energy Tank, 9 a Missile Tank | the user's passwords, typed into the password screen by the probe (from pack 0.5). New-game passwords that only give an item: length 0. JUSTIN BAILEY: 58 bytes, five kind-8 entries with five tanks held, eleven kind-9 with a capacity of 205 (11 x 5, plus 75 each for Kraid and Ridley); the Tourian password ("M7---- ..."): 96 bytes, seven kind-8 with six tanks held (the most Samus carries) and twenty kind-9 with a capacity of 250 (20 x 5 + 150). Kind 10 (ten and sixteen entries) is something else taken or opened; not used |

6000-7FFF is the cartridge's work RAM. Metroid's has no battery, so the NES core reports it only in its memory map, not
as save RAM: the app (from Metroid Companion 0.1) reads it there, 1 KB at a time. Battery carts read the same bytes as
before (checked on Final Fantasy, The Legend of Zelda and Zelda II: whole address space identical).

The page shows "Waiting for Samus" until the energy reads as a real value (on the title screen it is 0).

## Metroid II: Return of Samus (Game Boy)

| Address | What | How it was checked |
|---|---|---|
| D050 | energy tanks | poked 2: two tank boxes |
| D051 | energy (BCD) | poked 55: E-55 |
| D052 | full energy tanks | poked 1 with D050=2: one box filled |
| D053, D054 | missiles (BCD, low byte first) | fired a missile: 30 became 29; poked 45 01: the bar counts up to 145 |
| D09A | Metroids left (BCD) | poked 25: the counter shows 25 |

| D045 | equipment: 01 Bombs, 02 High Jump Boots, 04 Varia Suit, 08 Space Jump, 10 Spring Ball, 20 Spider Ball, 40 Screw Attack | a late-game save (all seven set): each bit cleared in turn. Without 01 no bomb is laid, without 02 the jump is lower, without 08 Samus can't jump again in mid-air, without 10 the ball can't jump, without 20 it doesn't cling to a wall, without 40 the spin jump loses its Screw Attack look. 04 is Varia by elimination: the suit's look did not change |
| D055 | beam carried: 0 Power Beam, 1 Ice Beam, 2 Wave Beam, 3 Spazer, 4 Plasma Beam | each value fired: 2 waves up and down, 3 three bars, 4 one long bar; 0 and 1 fire the same shot (Ice only differs by freezing), so 1 is Ice by elimination. D04D is the weapon in hand (8 while missiles are chosen); D055 keeps the beam meanwhile |

D084-D087 are the status bar's own copy of energy and missiles, which counts toward D051-D054 after a change. The save
used holds 9 in D052 with 4 tanks and 999 missiles, more than the game gives, so it was probably edited: the page caps
full tanks at the tank count and missiles at 999, as the status bar does.

## Super Metroid (SNES)

| Address | What | How it was checked |
|---|---|---|
| 09A2 / 09A4 | equipment switched on / collected (16-bit): 0001 Varia Suit, 0002 Spring Ball, 0004 Morph Ball, 0008 Screw Attack, 0020 Gravity Suit, 0100 High Jump Boots, 0200 Space Jump, 1000 Bombs, 2000 Speed Booster, 4000 Grapple Beam, 8000 X-Ray Scope | each poked alone on Ceres: the suit turns orange (Varia) or purple (Gravity), the ball, a bomb, a jump in the ball, a higher jump, the green screw spin, the space-jump spin, SELECT picks the grapple (X fires it) or the X-Ray Scope (the run button shows its cone). Speed Booster could not be shown in Ceres's short rooms; Speed Booster (2000) from a save that has it: cleared, SPEED BOOSTER goes grey on the equipment screen |
| 09A6 / 09A8 | beams switched on / collected: 0001 Wave, 0002 Ice, 0004 Spazer, 0008 Plasma, 1000 Charge | each poked, then through a door: purple wave shots, blue ice shots, three Spazer shots, the long Plasma beam, a charged shot |
| 09C2 / 09C4 | energy / capacity (16-bit) | poked 250 / 299: two full tanks and ENERGY 50 |
| 09C6 / 09C8 | missiles / capacity | poked 20: the bar shows 020; with capacity 0 the counter is gone |
| 09CA / 09CC | Super Missiles / capacity | as missiles: 05 |
| 09CE / 09D0 | Power Bombs / capacity | as missiles: 03 |
| 09D4 | reserve tank capacity | poked 100 (with 09C0 = 1): AUTO shows beside the energy |

09A2 and 09A4 differ when an item is switched off on the pause screen; the page shows such items dimmed. The page
waits until the energy capacity is a real one (99 plus a multiple of 100). The edited-save trick to land on Zebes did
not work (the game always starts a new file on Ceres), so everything was checked on Ceres Station.

## Metroid Fusion (GBA)

GBA states load only after the core has run about 60 frames, so every probe script ran 60 frames first.

| Address | What | How it was checked |
|---|---|---|
| 03001310 / 03001312 | energy / capacity (16-bit) | poked 200 / 299: two full tanks and 00; 301 / 399 shows 301/399 on the status screen |
| 03001314 / 03001316 | missiles / capacity (16-bit) | poked 23 / 40: the status screen shows 23/40 |
| 03001318 / 03001319 | Power Bombs / capacity | poked 4 / 15: 4/15 |
| 0300131A | beams: 01 Charge, 02 Wide, 04 Plasma, 08 Wave, 10 Ice | each bit alone, then the status screen (START, R): one name each |
| 0300131B | 01 Missiles, 02 Super, 04 Ice Missile, 08 Diffusion, 10 Bombs, 20 Power Bombs | as above; 02, 04 and 08 show only with 01, 20 only with 10 |
| 0300131C | 01 Hi-Jump, 02 Speed Booster, 04 Space Jump, 08 Screw Attack, 10 Varia, 20 Gravity, 40 Morph Ball | as above; Varia and Gravity also change the suit's colour |
| 0300131D | security level, 0-4 | the user's save (GameShark SP file, three files): Main Deck 4, Sector 6 2, Sector 2 0, as their map screens show (L1-L4 OPEN or LOCK); poked 3 on the Sector 2 file: L1-L3 OPEN (from pack 0.5) |
| 0300002C | sector Samus is in: 0 Main Deck, 1-6 Sectors 1-6 | the same three files read 0, 6 and 2; poked 5 on the Sector 2 file: the map screen's title reads SECTOR 5 |

A new game starts with 10 missiles and 10 Power Bombs in the counts before Samus has either: the page shows a count
only once its ability is there, as the game does.

## Metroid: Zero Mission (GBA)

| Address | What | How it was checked |
|---|---|---|
| 03001530 / 03001536 | energy capacity / energy (16-bit) | poked 299 / 200: the status screen shows 200/299 |
| 03001532 / 03001538 | missile capacity / missiles (16-bit) | 40 / 23: NORMAL 23/40 |
| 03001534 / 0300153A | Super Missile capacity / Super Missiles | 10 / 6: SUPER 6/10 |
| 03001535 / 0300153B | Power Bomb capacity / Power Bombs | 5 / 3: the status bar shows 3 |
| 0300153C | collected: 01 Long, 02 Ice, 04 Wave, 08 Plasma, 10 Charge, 80 Bombs | each bit alone, then the status screen; Plasma shows as an unknown item |
| 0300153D | the same beams switched on | 153C=04 alone fires a plain shot; with 153D=04 the shot is the Wave Beam's |
| 0300153E | collected: 01 Hi-Jump, 02 Speed Booster, 04 Space Jump, 08 Screw Attack, 10 Varia, 20 Gravity, 40 Morph Ball, 80 Power Grip | each bit alone, then the status screen; Space Jump and Gravity show as unknown items |
| 0300153F | the same switched on | 10 and 20 alone turn the suit orange (Varia) and purple (Gravity) |

## Metroid Prime Hunters (DS)

| Address | What | How it was checked |
|---|---|---|
| 020DB06E / 020DB070 | energy / capacity (16-bit) | poked 45: the energy reads 45 once the game redraws its bar (pause and back); 200 / 299: 00 and two full tanks |
| 020DB0E2 / 020DB0E6 | missiles / capacity, in tenths (16-bit) | 30 / 100: the lower screen shows 03 over 10; 230 / 400: 23 over 40 |

| 020DB0E0 / 020DB0E4 | Universal Ammo / capacity, in tenths (16-bit) | a 100% save: 4000 / 4000, and the upper screen shows 400 with an affinity weapon chosen; a new game holds 400 / 400 (40) |
| 020DB466 | weapons held (16-bit), bit = the game's weapon number: 0 Power Beam, 1 Volt Driver, 2 Missiles, 3 Battlehammer, 4 Imperialist, 5 Judicator, 6 Magmaul, 7 Shock Coil, 8 Omega Cannon | 05 in a new game, FF in a 100% save. With 020DB0EE (the affinity weapon chosen) set to each weapon in turn, a tap on the weapon box shows that weapon's icon with its bit set and stays on the Power Beam with it cleared (1, 3-7). Bit 8 by numbering: the Omega Cannon is only held in the last fight |
| 020E972C-020E972E | the 24 artifacts, three bits per boss portal in the game's area order: Alinos 1 and 2, Celestial Archives 1 and 2, Vesper Defense Outpost 1 and 2, Arcterra 1 and 2 | each of the 24 bits cleared in turn: one corner of one Octolith icon on the pause screen goes grey. The area order is the game's; 020E9722 (areas reached) holds bits 2 and 3 in a new game on Celestial Archives |

The status bar redraws only when a value changes in play, so each poke was followed by START twice. Everything in
020DB0D0-020DB140 was written with FF in turn (`tests/poke_scan.c`): only the missile bytes changed the lower screen.
020DB06E-020DB0E7 and 020DB466 are zero on the ship and in the menus, which the page treats as "waiting"; 020E9710
onward is the file's progress and stays set on the ship. The Octoliths themselves (020E9750 and 020E9758 hold FF in a
100% save) did not change the pause screen when poked, so they are still ticked by hand. Checked on Rev 1 with a
new game on Celestial Archives and a 100% save in the Oubliette.

## Metroid Prime Pinball (DS)

| Address | What | How it was checked |
|---|---|---|
| 023AFC50 | the score (32-bit) | the only place that held 1260 and then 2120 in two dumps taken as the counter showed those scores; later 2650, 3650, 53650 and 3020 (a second game) each matched the counter |
| 023AFC54 | the score as the counter shows it | follows 023AFC50 up a few hundred points behind; not read |
| 023C1380 | balls left after the one in play | the only byte that read 2, 2, 2, 1, 1, 1, 1, 0 in eight dumps taken as the counter under the score read 02, 02, 02, 01, 01, 01, 01, 00 while the ball was left to drain |
| 023C1378 | a pointer (023C793C) while a table is played | FFFFFFFF on the title, in the menus and in the attract screens after a game over, where 023C1380 holds other values (10, 14, 30); the page waits unless it points into main RAM |

023C1380 is in a block the game makes when a table starts, yet it was at the same place in Multi Mission and Single
Mission, on Pirate Frigate and Tallon Overworld, and in a second game started after a game over in the same session.
Nothing was poked: every value was read from a game left to play itself. The artifacts (00 on the Multi Mission
screen) were not found: none was won in testing.

## Metroid Prime (GameCube, USA, disc revision 2)

| Address | What | How it was checked |
|---|---|---|
| 8045BAC0 | a pointer to a two-word block (80745840 in one game, 80738C48 in another) whose first word points to the player's state | the same in every game started; the state it leads to held 99.0 and the item slots below in both |
| state +0C | energy, all of it (32-bit float: 99 plus 100 for each full tank) | poked 50.0: the visor's counter read 50 and the bar shortened |
| state +24 | the number of item slots (41) | the page waits unless it reads 41 |
| state +28 + 8 x slot | each slot's amount, then its capacity (32-bit, big-endian); a capacity above zero means Samus has it | slot 4 (missiles) poked from 15 to 7: the missile gauge fell to about half |

The slots were told apart on the pause screen's Inventory, which lists each item Samus has and shows question marks for the
rest. Slots 1-28 were all set to amount 1 and capacity 1 (the list then showed every item), then in five more runs only
the slots whose number plus one had bit 0, 1, 2, 3 or 4 set; each item's five yes-or-no answers spell its slot:
0 Power Beam, 1 Ice Beam, 2 Wave Beam, 3 Plasma Beam, 4 Missiles (Missile Launcher), 5 Scan Visor, 6 Morph Ball Bomb,
7 Power Bombs (the Morph Ball page hides when Morph Ball is not held, so its other items were read only in the runs
that had it), 9 Thermal Visor, 10 Charge Beam, 12 Grapple Beam, 13 X-Ray Visor, 15 Space Jump Boots, 16 Morph Ball,
17 Combat Visor, 18 Boost Ball, 19 Spider Ball, 20 Power Suit, 21 Gravity Suit, 22 Varia Suit, 23 Phazon Suit (the
Phazon Beam appears with it), 24 Energy Tanks. A new game on the Frigate Orpheon has capacity in 0, 4, 5, 6, 10, 12,
16, 17, 20 and 22, and its Inventory lists exactly those items. The beam combos sit under one Beam Combo entry, so their
slots were not told apart, and slots 25-40 were not read. Every run started from a state saved on the landing pad.

## Metroid Prime 2: Echoes (GameCube, USA)

| Address | What | How it was checked |
|---|---|---|
| 803DCBEC | a pointer straight to the player's state | 8071AA60 just after the opening, 8071F160 in the attract demo: the pointer followed the state both times; found by scanning a memory dump for words that point at the state and keeping one in the game's fixed data |
| state +14 | energy, all of it: 99 plus 100 for each full tank (32-bit float) | poked 40.0: the visor read 40; poked 250.0 with two tanks: 50 and two full cells; 385.0 with four tanks: 85 and three full cells |
| state +58 | the number of item slots (109) | the page waits unless it reads 109, and while slot 0 (the Power Beam) is empty |
| state +5C + 12 x slot | each slot's amount, its capacity and a third word (32-bit, big-endian); an amount above zero means Samus has it | the game starts with amount 1 in 0, 8, 9, 12, 15, 16, 17, 18, 22 and 24 and 5 of 5 in 44 |

The slots were told apart on the pause screen's Inventory: each of slots 0-108 was given to Samus alone (all others
emptied, missiles too) and the Inventory opened, and the item it listed was read. 0 Power Beam, 1 Dark Beam, 2 Light
Beam, 3 Annihilator Beam, 4 Super Missile, 5 Darkburst, 6 Sunburst, 7 Sonic Boom, 8 Combat Visor, 9 Scan Visor,
10 Dark Visor, 11 Echo Visor, 12 Varia Suit, 13 Dark Suit, 14 Light Suit, 15 Morph Ball, 16 Boost Ball, 17 Spider Ball,
18 Morph Ball Bomb, 22 Charge Beam, 23 Grapple Beam, 24 Space Jump Boots, 25 Gravity Boost, 26 Seeker Missile Launcher,
27 Screw Attack, 29-31 and 101-106 Sky Temple Keys (filed by the Inventory under Dark Agon: 29, 30; Dark Torvus: 31,
101; the Ing Hive: 102, 103; the Temple Grounds: 104-106), 32-34 Dark Agon, 35-37 Dark Torvus and 38-40 Ing Hive Temple
Keys 1-3, 42 Energy Tank, 43 Power Bomb, 45 Beam Ammo Expansion, 107 Energy Transfer Module, 108 an item called Charge
Combo (not used). 19-21, 28, 41, 46, 48-100 listed nothing; 47 raised the pause screen's Items percentage to 1.
On the visor: 44 is the missiles (poked 3: 03/05; 37 of 45: 37/45), 45 the Dark Ammo and 46 the Light Ammo (poked 10
and 77: the beam counters read 10 and 77), 42 the Energy Tanks (cells). The display names are written by hand.

## Metroid Prime 3: Corruption (Wii, USA)

| Address | What | How it was checked |
|---|---|---|
| 805C7D80 | a pointer to an object (80996760 on the menus, 80A08CA0 in the game) whose word +24 points to the player's state | the same at the Game Select menu, in the opening cockpit and at the ship's controls; found by scanning a memory dump for words that point at the state (8 did), then keeping the ones in the game's fixed data (below 80680000, where two dumps taken minutes apart were alike) that reach it in one more step |
| state (809934C0 every time) +0C | energy, all of it (32-bit float) | poked 33.0: the visor's counter read 33 |
| state +50 | the number of item slots (70) | the page waits unless it reads 70, and while slot 0 (the Power Beam) is empty, as on the menus |
| state +54 + 12 x slot | each slot's amount, its capacity and a third word (32-bit, big-endian); an amount above zero means Samus has it | a new game has amount 1 in slots 0, 3, 10, 11, 12, 15 and 32 |

The slots were named from the game's own list of item types in its fixed data (8057B568 on: PowerBeam, PlasmaBeam,
NovaBeam, ChargeUpgrade, Missile, ...), twelve bytes an entry, in slot order. The list agrees with what a new game holds
(0 Power Beam, 3 Charge Upgrade, 10 Bomb, 11 Combat Visor, 12 Scan Visor, 15 DoubleJump, 32 Morph Ball) and with the
capacities it sets (17 SuitType 6, 21 ItemPercentage 100, 22 Fuses 9, 23-31 Fuse1-9 1 each). The pack uses 0-3 (Power,
Plasma, Nova Beam, Charge Upgrade), 4 Missile, 5 Ice Missile, 6 Seeker Missile, 7-9 Grapple Lasso, Swing and Voltage,
10 Morph Ball Bomb, 11-14 Combat, Scan, Command and X-Ray Visor, 15 Space Jump Boots, 16 Screw Attack, 20 Energy Tanks,
22 Energy Cells (Fuses), 32-34 Morph Ball, Boost Ball, Spider Ball, 37-39 Hyper Missile, Ball and Grapple, 44 Ship
Grapple and 45 Ship Missiles. Only the energy and the new game's items were seen on screen: the pause screen does not
open during the opening, so the other slots could not be checked against the Inventory, and the Energy Tank and missile
slots poked in the cockpit did not show on the visor there (no launcher and no tank cells yet). The display names are
written by hand.

## Metroid: Other M (Wii, USA)

Not read. Other M plays (held sideways) as far as its first training room, but no value tried for the energy changed
the counter: every 32-bit, 16-bit and float 99 in memory was poked to 50 in batches, the energy shown stayed at 99, and
the counter may only redraw when Samus is hurt, which the probe could not arrange there.

## Checked

- `node` with the pack's `data.js` on each game's dump: the values poked above; each dump reads only as its own game, and every title screen (and Hunters' ship) as "waiting".
- Metroid Prime: `tests/pack_preview.js packs/metroid 8` on a dump from the landing pad shows 99 energy and 15 / 15 missiles, as the visor did.
- Metroid Prime 3: `tests/pack_preview.js packs/metroid 9` on a dump from the cockpit shows 99 energy, no tanks and
  the new game's items, as the visor does; with tanks, missiles, Energy Cells and items poked into a copy of that dump,
  every page shows them.
- `tests/pack_preview.js packs/metroid N DUMP OUT 620 540` for the nine games (403 x 540 for the DS games' drawers): no page errors, nothing cut off.
