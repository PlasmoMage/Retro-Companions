# Mega Man X5 (PS1, USA) RAM map

Disc: Mega Man X5 (USA), serial SLUS-01334, in the probe's PS1 core. Main RAM from 80000000 is read at offset 0. Our
own mapping with `tests/probe.c` and `tests/poke_scan.c`.

How: life by taking real hits in the opening stage and comparing RAM (32, 30, 28). The code that sets the player's life
(80039C44) reads max life from the progress block at `D1C00` by character, and the item pickup code (800540A0 on)
shows how Heart Tanks and tanks are kept. `poke_scan` over the block and the player object (`9A0A0`) with the pause
screen open found the rest; each value was then written by hand and compared with the pause screen. A new game as Zero
was compared with one as X.

| Offset | What | Checked |
|---|---|---|
| `9A0FC` | Life (in the player object) | HUD, real hits |
| `D1C44` | Character: 00 X, 01 Zero | X and Zero games differ here; the player object follows it |
| `D1C45` | Lives | pause screen |
| `D1C47`, `D1C48` | Max life, X and Zero (32 at the start) | the pause life bar; pickup code adds 2 per Heart Tank |
| `D1C49` | X's armor worn: 00 none, 01 Fourth Armor (Zero's game has 05) | X's sprite; other values not identified |
| `D1C4C` | Bosses beaten, one bit each (copied to `9A169` at a stage start) | pause screen, X and Zero |
| bits 01-80 | Grizzly Slash, Dark Dizzy, Duff McWhalen, Mattrex, Squid Adler, Izzy Glow, Axle the Red, The Skiver | X: C-Shot, Dark Hold, Goo Shaver, Ground Fire, Tri-Thunder, F-Laser, Spike Ball, Wing Spiral; Zero: C-Sword, Dark Hold, F-Splasher, Quake Blazer, E-Blade, C-Flasher, Twin Dream, W-Shredder |
| `9A148` | Weapon energy, 16 halfwords: the buster, then one per bit; 0x120 (288) full | pause bars, one at a time |
| `D1C80` | Heart Tanks, one bit each (low byte) | pickup code: sets the bit, adds 2 to max life |
| `D1C7F` | Tanks: 10 and 20 the Sub Tanks, 40 the Weapon Tank, 80 the EX Tank | pause screen |
| `D1C76`, `D1C77`, `D1C78` | Sub Tank fills (80 empty, A0 full), Weapon Tank fill | pause bars |
| `D1CA0`, `D1CAA` | Difficulty, hunter rank | pause screen |

Not found yet: the rescued Reploids and the parts they give, the Falcon and Gaea armor parts, the current stage. The
game's save routine (8001C904) copies many more fields of the block (six words at `D1C88`, tables at `D1CC2`-`D1D94`)
that likely hold them, but none of them could be tied to what the game shows.
