# Mega Man X (USA, Rev 1) work-RAM map

Offsets are into work RAM (SNES 7E0000 = 0). "Checked" means confirmed in the desktop harness (`tests/probe.c`) by
watching the value change in play, or by writing it and seeing the game's pause screen change.

| Offset | What | How it's stored | Checked |
|---|---|---|---|
| `0BCF` | X's life | 16 at the start; falls when hit (16, 14, 11 in a test). The HUD only redraws on damage | yes (hit) |
| `0BAD` | X's position, horizontal | u16, pixels | yes (walking) |
| `0BB0` | X's position, vertical | u16, pixels; 0x16F standing on the opening highway, smaller is higher, 0x200 after a fall into a pit | yes (jumping, falling) |
| `1F7A` | Current stage | 0 opening highway; 1 Launch Octopus, 2 Sting Chameleon, 3 Armored Armadillo, 4 Flame Mammoth, 5 Storm Eagle, 6 Spark Mandrill, 7 Boomer Kuwanger, 8 Chill Penguin (weapon-slot order); 9 and up Sigma's fortress | 1, 2, 3, 4, 6, 8 and 0 seen; 5 and 7 follow the order |
| `1F80` | Lives | 2 at the start | value only |
| `1F83`-`1F86` | Sub Tanks 1-4 | bit 7 owned, low bits the fill (0x0E seen) | yes (pause screen) |
| `1F88`-`1F97` | Weapons, two bytes apart | bit 6 owned, low 6 bits energy (28 = full; 14 draws half) | yes (pause screen) |
| `1F99` | Armor | bit 0 helmet, bit 1 arms, bit 2 body, bit 3 legs | yes (pause screen sprite) |
| `1F9A` | Max life | 16 at the start (0x10) | value only |
| `1F9B` | Opening stage cleared | nonzero once cleared; a password without it starts on the highway, with it at stage select | yes (passwords) |
| `1F9C` | Heart Tanks | one bit each; which bit is which stage is not known yet | not yet |

Weapon slot order in memory (matches the pause menu): `1F88` Homing Torpedo, `1F8A` Chameleon Sting, `1F8C` Rolling
Shield, `1F8E` Fire Wave, `1F90` Storm Tornado, `1F92` Electric Spark, `1F94` Boomerang Cutter, `1F96` Shotgun Ice.

Enemies keep their life at the same place in their own records: the opening stage's helicopter mini-boss counted down at
`0E8F` (17 to 0 as it was shot), the same +0x2F offset as X's life at `0BCF`.

## Passwords
- The game shows its password at `0FFCB` (12 bytes, digit minus 1, reading order); the entry screen keeps what you type
  at `1E60` (same form). On the entry screen D-pad moves, Y raises a digit, B lowers it, START on END submits.
- Only these change the password: the weapon bytes `1F88`-`1F96`, armor `1F99`, `1F9B`, Heart Tanks `1F9C`, and `1F7E`
  (meaning not known). Sub Tanks don't.
- Boss defeats have no separate record: a password with weapons but `1F9B` = 0 is refused, and with `1F9B` set the
  game goes to stage select. So owning a weapon is how the game itself knows a boss is beaten.
- `1768 5858 3884` = opening stage cleared, nothing else.

## Still to find
- Which Heart Tank bit belongs to which stage (probably stage order); the Hadouken
- Boss life during the Maverick fights (likely +0x2F in the boss's record, as for the mini-boss); `1F7E`

## Harness
`tools/build_native.sh host` builds `out/host/probe`. It reads a script on stdin (`run`, `tap`, `shot`, `ram`, `peek`, `poke`,
`save`, `load`; see the top of `tests/probe.c`). ROMs, states and dumps stay outside the repo.
