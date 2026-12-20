# Mega Man Maverick Hunter X (PSP, USA) RAM map

Disc: Mega Man Maverick Hunter X (USA), serial ULUS-10068, played in the probe's PSP core (PPSSPP). The pack reads the
PSP's 32 MB of user memory from 08000000, so 08A32CB4 is `A32CB4` here. Our own mapping with `tests/probe.c`: life by
taking real hits in the intro highway stage and comparing memory dumps, lives by a death, then each address written by
hand and compared with the HUD. All three held over a fresh boot and after deaths.

| Offset | What | Checked |
|---|---|---|
| `A32CB4` | Life (16 full at the start) | HUD: 16 to 14 to 11 on hits; a write moves the bar |
| `A32400` | Max life, as the HUD's bar shows it | writing 20 doubles the bar's container |
| `A323FC` | The HUD's copy of life (not read) | follows `A32CB4` |
| `A2782B` | Lives | HUD: writing 09 shows x9; a death went 2 to 1 |

Not found: bosses beaten, Heart Tanks, Sub Tanks, armor parts and the Hadouken. Only the intro stage was played: a
scripted run through it kept falling into pits after the Bee Blader, so the stage select was never reached and there was
nothing to compare. The pack ticks those by hand. The item list in the pack is the SNES game's (the remake keeps the
same stages and items as far as we know), not checked in this game.
