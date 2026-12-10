# Mega Man X3 (USA): work-RAM map

Offsets are into work RAM (7E0000 = 0). Found on the USA ROM (CRC32 FA0FE671) with `tests/probe.c`, by reading the
game's own code (password decoder, item and capsule code, stage lists) and checking in the emulator. No ROM data is
copied here, only addresses and what they mean.

Same engine as X1 and X2. The progress block is at `1FA0` as in X2, mostly one byte later; X's record and the enemy
records are where X2 has them.

| Address | What | Values | Checked in the game |
|---|---|---|---|
| `09FF` | X's life | low 7 bits | yes |
| `0D3F` | Boss life | first enemy record; 32 = full. Blast Hornet went 32, 31, 30 as he was shot, 0 when beaten | yes (fight) |
| `1F1F` | Boss fight on | 24 during Blast Hornet's fight, 0 in stages, corridors and once he was beaten | yes |
| `1FAE` | Stage | 0 opening; 1 Blast Hornet, 2 Blizzard Buffalo, 3 Gravity Beetle, 4 Toxic Seahorse, 5 Volt Catfish, 6 Crush Crawfish, 7 Tunnel Rhino, 8 Neon Tiger; 9 Vile's stage; 0A and up Doppler's fortress; 0F the boss introduction, 10 the weapon-get screen | all eight from the stage select (boss name screens) |
| `1FB4` | Lives | 2 at the start | yes |
| `1FB5` | Mid-stage checkpoint | 2 is the boss corridor in Blast Hornet's stage | yes (respawn) |
| `1FB7`-`1FBA` | Sub Tanks 1-4 | bit 7 owned, low bits the fill; shown packed from the first | yes (pause screen) |
| `1FBC`-`1FCA` | Weapons, two bytes apart | bit 6 owned, low 6 bits energy (28 = full); bit 7 is also set once won (Parasitic Bomb read DC after beating Blast Hornet). Order as on the pause menu: Acid Burst, Parasitic Bomb, Triad Thunder, Spinning Blade, Ray Splasher, Gravity Well, Frost Shield, Tornado Fang | yes (pause screen, a real win) |
| `1FCC` | Hyper Charge | same form; comes with the arm chip | yes (pause screen) |
| `1FD1` | Armor and Sub Tanks found | bit 0 helmet, bit 1 arms, bit 2 body, bit 3 legs; bits 4-7 one per Sub Tank | yes (pause screen, one bit at a time) |
| `1FD2` | Max life | 16 at the start, +2 per Heart Tank | 16 seen; the rest from the code |
| `1FD3` | Opening stage cleared | 0x40 once cleared | yes (game over goes to stage select) |
| `1FD4` | Heart Tanks | bit (stage - 1) | from the code |
| `1FB2` | Zero and the beam saber | bit 7 beam saber (X's charge code checks it, 04:AB72); bit 6 Zero out of action (his stage object quits at once, 03:BA33); the saber scene sets both (03:B34D) | from the code |
| `1FD8` | Bit, Byte, Vile | Bit: 01 met and got away, 02 destroyed (07:93F0 / 07:9399). Byte: 04 / 08 (3C:C972 / 3C:C91C). Vile: 10 beaten in his own stage, stage 9 (05:A95C); 20 beaten later (05:AA09). Without 10 the fortress sends you through stage 0E for a Vile fight (00:C4E5) | from the code |
| `1FD9` | Where Bit and Byte turned up | low 4 bits Bit's stage, high 4 bits Byte's. Bit can appear once 2-4 bosses are beaten, Byte once 5-7 are (07:8F8B, 3C:C497) | from the code |
| `1FD7` | Ride armor modules and chips | bits 0-3 ride armor N (Chimera), K (Kangaroo), H (Hawk), F (Frog); bits 4-7 enhancement chips for the helmet, arms, body, legs; all four chips = gold armor | modules on the pause screen one bit at a time; chips from the code |

## Stage item lists (ROM)
Same format as X1 (see `docs/RAM_X1.md`), pointer table at 3C:CE4B, built by 00:DD84. Item type 0B is a Heart Tank
(its param is its `1FD4` bit), type 05 a Sub Tank (its `1FD1` bit), type 17 a ride armor module (its `1FD7` bit, 01:F0F5).
Capsules take their part from the stage (13:C031: tables 86:CCFA and 86:BBFD); a chip capsule needs the matching
armor part, and the part or chip is written by 05:C81B / 05:C82E.

| Stage | Heart Tank | Sub Tank | Capsule | Ride armor |
|---|---|---|---|---|
| Blast Hornet (1) | 01 | | helmet chip (10) | |
| Blizzard Buffalo (2) | 02 | 10 | legs (08) | |
| Gravity Beetle (3) | 04 | | arm chip (20) | F (08) |
| Toxic Seahorse (4) | 08 | | leg chip (80) | K (02) |
| Volt Catfish (5) | 10 | 20 | body (04) | |
| Crush Crawfish (6) | 20 | | body chip (40) | H (04) |
| Tunnel Rhino (7) | 40 | 40 | helmet (01) | |
| Neon Tiger (8) | 80 | 80 | arms (02) | |
| Stage 10 (fortress) | | | gold armor (F0) | |

## Passwords
The decoder at 00:F1DE writes `1FD1`, the Sub Tanks, `1FD4`, max life, the weapons, Hyper Charge, `1FD7`, `1FD8`,
`1FD3` and `1FB2`, then lives = 2 and stage = 0. A password with all four chips is cut back to none (no gold armor).

## Still to find
- Where the N (Chimera) module is given: not in any stage item list; X's own state code sets it (state 2C, 03:9604),
  and what puts X in that state is not traced yet.
- `1FB0` (bits 5-7, set by the password decoder and 00:9E1C) and the lower bits of `1FB2` (per-character scene flags).
- Bit, Byte, Vile, Zero and the saber are read from the code only; not yet seen in play.
- Boss life for the other bosses (only Blast Hornet tried).
