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

Not used yet: D045 is the equipment byte (the game's code tests each of its eight bits), and D04D the weapon in hand
(8 = missiles; D055 keeps the beam while missiles are chosen). Bombs (01) and Spring Ball (10) showed on screen, but the
other bits and the beam numbers could not be told apart in a new game, so Metroid II's items are ticked by hand for now.
A save from later in the game would settle them.

## Super Metroid (SNES)

| Address | What | How it was checked |
|---|---|---|
| 09A2 / 09A4 | equipment switched on / collected (16-bit): 0001 Varia Suit, 0002 Spring Ball, 0004 Morph Ball, 0008 Screw Attack, 0020 Gravity Suit, 0100 High Jump Boots, 0200 Space Jump, 1000 Bombs, 2000 Speed Booster, 4000 Grapple Beam, 8000 X-Ray Scope | each poked alone on Ceres: the suit turns orange (Varia) or purple (Gravity), the ball, a bomb, a jump in the ball, a higher jump, the green screw spin, the space-jump spin, SELECT picks the grapple (X fires it) or the X-Ray Scope (the run button shows its cone). Speed Booster could not be shown in Ceres's short rooms |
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

The status bar redraws only when a value changes in play, so each poke was followed by START twice. Everything in
020DB0D0-020DB140 was written with FF in turn (`tests/poke_scan.c`): only the missile bytes changed the lower screen.
The block is zero on the ship and in the menus, which the page treats as "waiting". 020DB0E0 and 020DB0E4 hold 400
and 400 in a new game and are probably Universal Ammo; the status bar shows that only with a weapon that uses it, so
it is not read. Weapons and Octoliths were not found (the stored copy at 020E8640 is not the live one), so they are
ticked by hand. Checked on Celestial Archives only.

## Checked

- `node` with the pack's `data.js` on each game's dump: the values poked above; each dump reads only as its own game, and every title screen (and Hunters' ship) as "waiting".
- `tests/pack_preview.js packs/metroid N DUMP OUT 620 540` for the six games (403 x 540 for the DS game's drawer): no page errors, nothing cut off.
