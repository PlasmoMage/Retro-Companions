# Mega Man X (USA, Rev 1) work-RAM map

Offsets are into work RAM (SNES 7E0000 = 0). "Checked" means confirmed in the desktop harness (`tests/probe.c`) by
watching the value change in play, or by writing it and seeing the game's pause screen change.

| Offset | What | How it's stored | Checked |
|---|---|---|---|
| `0BCF` | X's life | 16 at the start; falls when hit (16, 14, 11 in a test). The HUD only redraws on damage | yes (hit) |
| `0BAD` | X's position, horizontal | u16, pixels | yes (walking) |
| `1F80` | Lives | 2 at the start | value only |
| `1F83`-`1F86` | Sub Tanks 1-4 | bit 7 owned, low bits the fill (0x0E seen) | yes (pause screen) |
| `1F88`-`1F97` | Weapons, two bytes apart | bit 6 owned, low 6 bits energy (28 = full; 14 draws half) | yes (pause screen) |
| `1F99` | Armor | bit 0 helmet, bit 1 arms, bit 2 body, bit 3 legs | yes (pause screen sprite) |
| `1F9A` | Max life | 16 at the start (0x10) | value only |
| `1F9C` | Heart Tanks | one bit each; which bit is which stage is not known yet | not yet |

Weapon slot order in memory (matches the pause menu): `1F88` Homing Torpedo, `1F8A` Chameleon Sting, `1F8C` Rolling
Shield, `1F8E` Fire Wave, `1F90` Storm Tornado, `1F92` Electric Spark, `1F94` Boomerang Cutter, `1F96` Shotgun Ice.

## Still to find
- Current stage, and the stage-select / boss-defeated state (owning a weapon is used for "beaten" meanwhile)
- Which Heart Tank bit belongs to which stage; the Hadouken
- Boss life during fights; the password digits

## Harness
`tools/build_native.sh host` builds `out/host/probe`. It reads a script on stdin (`run`, `tap`, `shot`, `ram`, `peek`, `poke`,
`save`, `load`; see the top of `tests/probe.c`). ROMs, states and dumps stay outside the repo.
