# Mega Man X (USA, Rev 1) work-RAM map

Offsets are into work RAM (SNES 7E0000 = 0). "Checked" means confirmed in the desktop harness (`tests/probe.c`) by
watching the value change in play, or by writing it and seeing the game's pause screen change.

| Offset | What | How it's stored | Checked |
|---|---|---|---|
| `0E8F` | Boss life | first enemy record (life at +0x2F, like X's); 32 = full. Seen falling for Chill Penguin, Launch Octopus, Spark Mandrill (Armored Armadillo blocked every shot), and the opening mini-boss (from 17) | yes (fights) |
| `0BCF` | X's life | 16 at the start; falls when hit (16, 14, 11 in a test). The HUD only redraws on damage | yes (hit) |
| `0BAD` | X's position, horizontal | u16, pixels | yes (walking) |
| `0BB0` | X's position, vertical | u16, pixels; 0x16F standing on the opening highway, smaller is higher, 0x200 after a fall into a pit | yes (jumping, falling) |
| `1F7A` | Current stage | 0 opening highway; 1 Launch Octopus, 2 Sting Chameleon, 3 Armored Armadillo, 4 Flame Mammoth, 5 Storm Eagle, 6 Spark Mandrill, 7 Boomer Kuwanger, 8 Chill Penguin (weapon-slot order); 9 and up Sigma's fortress | 1, 2, 3, 4, 6, 8 and 0 seen; 5 and 7 follow the order |
| `1F10` | Boss fight on | 2 in every boss fight tried (4 bosses), 0 elsewhere (stages, corridors, the opening mini-boss) | yes |
| `1F7E` | Hadouken | bit 7 = have it (set by the capsule code in stage 3, restored from passwords); low bits count capsule visits, up to 5 | yes (input throws the Hadouken only with it set and life 32/32) |
| `1F80` | Lives | 2 at the start | value only |
| `1F81` | Mid-stage checkpoint | 0 start; respawn point after a death. 2 is the boss corridor in Chill Penguin, Launch Octopus, Spark Mandrill and Armored Armadillo's stages | yes (respawn) |
| `1F83`-`1F86` | Sub Tanks 1-4 | bit 7 owned, low bits the fill (0x0E seen) | yes (pause screen) |
| `1F88`-`1F97` | Weapons, two bytes apart | bit 6 owned, low 6 bits energy (28 = full; 14 draws half) | yes (pause screen) |
| `1F99` | Armor and Sub Tanks found | bit 0 helmet, bit 1 arms, bit 2 body, bit 3 legs; bits 4-7 Sub Tanks 1-4 found (a password with bit 4 gives an empty Sub Tank 1) | yes (pause screen, password) |
| `1F9A` | Max life | 16 at the start (0x10) | value only |
| `1F9B` | Opening stage cleared | nonzero once cleared; a password without it starts on the highway, with it at stage select | yes (passwords) |
| `1F9C` | Heart Tanks | one bit per stage: 01 Penguin, 02 Armadillo, 04 Eagle, 08 Chameleon, 10 Mammoth, 20 Kuwanger, 40 Mandrill, 80 Octopus | from the ROM's stage item lists (below) |

Weapon slot order in memory (matches the pause menu): `1F88` Homing Torpedo, `1F8A` Chameleon Sting, `1F8C` Rolling
Shield, `1F8E` Fire Wave, `1F90` Storm Tornado, `1F92` Electric Spark, `1F94` Boomerang Cutter, `1F96` Shotgun Ice.

Stage numbers are confirmed in the game's code: beating a boss runs `1F88[(stage-1)*2] |= 0x40` (04:AA10), so Storm Eagle (5)
and Boomer Kuwanger (7) follow the same order. Heart Tanks: the tank checks its own bit against `1F9C` before
appearing (01:E99F) and sets it when collected (01:EAEC, then max life `1F9A` rises); the bit comes from each stage's
item list (see Stage item lists below). The Hadouken capsule (07:CA90) needs 5 visits, `1F99` AND `1F9C` = FF (everything collected), bit 6 of
`1F7C`, and full life.

Enemies keep their life at the same place in their own records: the opening stage's helicopter mini-boss counted down at
`0E8F` (17 to 0 as it was shot), the same +0x2F offset as X's life at `0BCF`.

## Passwords
- The game shows its password at `0FFCB` (12 bytes, digit minus 1, reading order); the entry screen keeps what you type
  at `1E60` (same form). On the entry screen D-pad moves, Y raises a digit, B lowers it, START on END submits.
- Only these change the password: the weapon bytes `1F88`-`1F96`, `1F99` (armor and Sub Tanks found), `1F9B`, Heart
  Tanks `1F9C`, and `1F7E` (Hadouken).
- Boss defeats have no separate record: a password with weapons but `1F9B` = 0 is refused, and with `1F9B` set the
  game goes to stage select. So owning a weapon is how the game itself knows a boss is beaten.
- `1768 5858 3884` = opening stage cleared, nothing else.

## Stage item lists (ROM)
- 00:DB71 builds each stage's object list: the stage number `1F7A` indexes a pointer table at 85:82C2. The list is a
  bucket byte, then 7-byte records `[class, y lo, y hi, type, param, x lo, x hi]`; bit 7 of `x hi` ends the bucket, and
  a repeated bucket byte ends the list. 00:DD62 copies a record into an object slot (type to `+0A`, param to `+0B`).
- Class 0 objects are items (slots 1628-1927, handlers in the table at 00:F320). Type 0B is a Heart Tank (01:E992,
  its param is its `1F9C` bit), type 05 a Sub Tank (01:E4BB, its param is its `1F99` bit, 01:E658 sets it).
- Every Maverick stage has exactly one Heart Tank, each with a different bit; Sub Tanks are in Armadillo (20),
  Mammoth (80), Eagle (10) and Mandrill (40).
- Dr. Light's capsules (07:CA86) take their armor bit from the stage: tables 86:D362 (stage to index) and 86:D3D5
  (`01 02 04 08`). Chameleon (stage 2) gives the body (04), Mammoth (4) the arms (02), Eagle (5) the helmet (01),
  Penguin (8) the legs (08). Armadillo's capsule (stage 3) is the Hadouken.

## Still to find
- Bit 6 of `1F7C` (needed for the Hadouken capsule) is set the first time the game sends you to Sigma's fortress
  (00:9C11 sets stage 9 and the bit) and by a password whose "all" field is FF (00:F27B). So it most likely means the
  fortress is open, i.e. all eight Mavericks are beaten; not yet checked by play.

## Harness
`tools/build_native.sh host` builds `out/host/probe`. It reads a script on stdin (`run`, `tap`, `shot`, `ram`, `peek`, `poke`,
`save`, `load`; see the top of `tests/probe.c`). ROMs, states and dumps stay outside the repo.
