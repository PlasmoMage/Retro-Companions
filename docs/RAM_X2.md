# Mega Man X2 (USA): work-RAM map

Offsets are into work RAM (7E0000 = 0). Found on the USA ROM (CRC32 947B0355) with `tests/probe.c`, by reading the
game's own code (password decoder, item and capsule code, stage lists) and checking in the emulator. No ROM data is
copied here, only addresses and what they mean.

X2 runs on the same engine as X1: the saved-progress block moved from `1F80` to `1FA0`, X's record from `0BA0` to
`09D0`, and the enemy records from `0E68` to `0D18`.

| Address | What | Values | Checked in the game |
|---|---|---|---|
| `09FF` | X's life | low 7 bits; X's record + 0x2F as in X1 | yes |
| `0D3F` | Boss life | first enemy record; 32 = full. Wire Sponge: 32, then 31, 30 as he was shot | yes (fight) |
| `1F38` | Boss fight on | 34 during Wire Sponge's fight, 0 in stages, corridors and after he was beaten | yes |
| `1FAD` | Stage | 0 opening; 1 Morph Moth, 2 Wire Sponge, 3 Bubble Crab, 4 Flame Stag, 5 Magna Centipede, 6 Crystal Snail, 7 Overdrive Ostrich, 8 Wheel Gator; 9 and up the final stages | 1, 2, 4, 5 from the stage select; all from the game's stage-to-weapon table (86:9977) |
| `1FB1` | Shoryuken | bit 7 set once you have it (the capsule in stage 0B checks it, 29:9312) | from the code |
| `1FB3` | Lives | 2 at the start | yes |
| `1FB4` | Mid-stage checkpoint | 2 is the boss corridor in Wire Sponge's stage | yes (respawn) |
| `1FB6`-`1FB9` | Sub Tanks 1-4 | bit 7 owned, low bits the fill | yes (pause screen) |
| `1FBB`-`1FC9` | Weapons, two bytes apart | bit 6 owned, low 6 bits energy (28 = full). Order as on the pause menu: Crystal Hunter, Bubble Splash, Silk Shot, Spin Wheel, Sonic Slicer, Strike Chain, Magnet Mine, Speed Burner | yes (pause screen) |
| `1FCB` | Giga Crush | same form; the password gives it with the body armor | yes (pause screen) |
| `1FD0` | Armor and Sub Tanks found | bit 0 helmet, bit 1 arms, bit 2 body, bit 3 legs; bits 4-7 one per Sub Tank | yes (pause screen, one bit at a time) |
| `1FD1` | Max life | 16 at the start, +2 per Heart Tank (32 max) | 16 seen; the rest from the code |
| `1FD2` | Opening stage cleared | 0x40 once cleared | yes (game over goes to stage select) |
| `1FD3` | Heart Tanks | one bit per stage (below) | from the code |
| `1FD6`-`1FD8` | The three X-Hunters | 0 = not out yet; low 4 bits = the stage they wait in; bit 6 = that stage's boss is beaten; bit 5 = met there; bit 7 = beaten (the value is then the stage they were beaten in, OR C0). They first go to stages 8, 3 and 6 (2A:AC11) | from the code |

## Stage item lists (ROM)
Same format as X1 (see `docs/RAM_X1.md`), pointer table at 29:D3D1, built by 00:DB9A. Item type 0B is a Heart Tank
(its param is its `1FD3` bit, 01:E345), type 05 a Sub Tank (its `1FD0` bit, 01:DA9E).

| Stage | Heart Tank bit | Sub Tank bit | Capsule |
|---|---|---|---|
| Morph Moth (1) | 01 | | body (04) |
| Wire Sponge (2) | 80 | 40 | |
| Bubble Crab (3) | 40 | 80 | |
| Flame Stag (4) | 02 | 20 | |
| Magna Centipede (5) | 08 | 10 | |
| Crystal Snail (6) | 10 | | helmet (01) |
| Overdrive Ostrich (7) | 04 | | legs (08) |
| Wheel Gator (8) | 20 | | arms (02) |

Capsules take their part from the stage (29:932A: tables 86:D721 and 86:D7DF, as in X1). Stage 0B's capsule is the
Shoryuken: it needs `1FD0` AND `1FD3` = FF (everything), full life, and `1FB1` bit 7 clear.

## Passwords
The decoder at 00:F1C5 writes `1FD0`, the Sub Tanks, `1FD3`, max life from the Heart Tank count, the weapons, Giga
Crush, `1FD2`, the X-Hunters, then sets lives to 2 and the stage to 0. A game over shows the password and goes to
stage select.

## Still to find
- Which of `1FD6`-`1FD8` is Serges, Agile and Violen. Placing one in Wire Sponge's (beaten) stage before entering it
  did not bring a hunter out in the harness; the encounter needs more set-up than the flag.
- Boss life for the other bosses (only Wire Sponge tried; the X1 pattern suggests all start at 32).
