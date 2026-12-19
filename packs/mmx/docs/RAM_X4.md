# Mega Man X4 (PS1, USA) RAM map

Disc: Mega Man X4 (USA), serial SLUS-00561, played in the probe's PS1 core (Beetle PSX, Lightrec). The pack reads the
PS1's 2 MB of main RAM from 80000000 at offset 0, so 80172219 is `172219` here. Everything below is our own mapping with
`tests/probe.c` and `tests/poke_scan.c`; nothing is taken from other maps.

How: life by taking real hits in Sky Lagoon and comparing RAM (32, 29, 26, 23). The code that sets up the player at the
start of a stage (80035240) copies the saved progress at `1721C0` into the player object at `1418C8`; the code that
writes a save record (8001C080) lists the progress fields: `172203`, `172206`, `172207`, `172208`, `172219`, the
halfword `17221A` and `17221F`. Each was then written by hand with the pause screen open, or on X himself.

| Offset | What | Checked |
|---|---|---|
| `141924` | Life (in the player object) | HUD, real hits |
| `172204` | Lives (shown as is) | HUD and pause: writing 05 shows 5 |
| `172206` | Max life (32 at the start) | HUD bar grows when it is raised |
| `172203` | Character: 00 X, 01 Zero | a new game as Zero has 01 here; the pause screen and the player follow it |
| `172207` | X's armor: 01 helmet, 02 body, 04 arms, 08 legs | X's sprite shows each part; 02 also lists Nova Strike on the pause screen |
| `172219` | Bosses beaten, one bit each (copied to `141981` at a stage start) | pause screen lists the weapon (X) or technique (Zero) for each bit |
| bits 01-80 | Web Spider, Frost Walrus, Split Mushroom, Magma Dragoon, Jet Stingray, Cyber Peacock, Storm Owl, Slash Beast | X: Lightning Web, Frost Tower, Soul Body, Rising Fire, Ground Hunter, Aiming Laser, Double Cyclone, Twin Slasher; Zero: Raijingeki, Hyouretsuzan, Kuuenbu, Ryuenjin, Hienkyaku, Rakuhouha, Tenkuuha, Shippuuga |
| `141971` + bit number | Weapon energy, 48 full (in the player object) | pause bars, 4 pixels a unit; Zero's techniques have no bar except Rakuhouha |
| `17221A` | Heart Tanks, one bit each | code: picking one up sets its bit and adds 2 to `172206` (800C01E8) |
| `17221B` | Tanks: 10 and 20 the Sub Tanks, 40 the Weapon Tank, 80 the EX Tank | pause screen |
| `17221C`, `17221D` | Sub Tank fill: 80 empty, A0 full (32) | pause bars |
| `17221E` | Weapon Tank fill, 0-32 | pause bar |

Not read: `172208` (01 or 02, set at the end of a stage from the player; writing it changed nothing that could be seen),
the current stage and boss life.
