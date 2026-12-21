# Mega Man Maverick Hunter X (PSP, USA) RAM map

Disc: Mega Man Maverick Hunter X (USA), serial ULUS-10068, played in the probe's PSP core (PPSSPP). The pack reads the
PSP's 32 MB of user memory from 08000000, so 08A32CB4 is `A32CB4` here. Little-endian. Our own mapping with
`tests/probe.c`:

- Life by taking real hits in the intro highway stage and comparing memory dumps, lives by a death (pack 1.6).
- The progress bytes (pack 1.7) on a real save, made on a PSP (opening stage and Chill Penguin cleared, one Sub Tank):
  its PARAM.SFO says "CLEARED STAGES:2, LIFE UP(S):0/8, SUBTANK(S):1/4, POWER UP PARTS:0/4", and the bytes below
  agree. Each was then written by hand inside Armored Armadillo's stage and checked on the pause menu (weapon list,
  Sub Tank list, armor icons), or at the stage select and read back once a stage had started (max life).
- Weapon energy by firing Shotgun Ice and comparing memory dumps.
- The Hadouken with four finished saves (two X, two Vile, all items): with slot 1's (X, Normal) the Hadouken fires
  (down, down-forward, forward and shoot, at full life), and then each byte that differs from the first save was set
  back to that save's value at the stage select, one at a time, until it stopped.

| Offset | What | Checked |
|---|---|---|
| `A32CB4` | Life (16 full at the start) | HUD: 16 to 14 to 11 on hits; a write moves the bar |
| `A32400` | Max life, as the HUD's bar shows it; 0 between stages | a write doubles the bar's container; 0 at the stage select |
| `A323FC` | The HUD's copy of life (not read) | follows `A32CB4` |
| `A2782B` | Lives | HUD: writing 09 shows x9; a death went 2 to 1 |
| `A27830` | Mavericks beaten (their weapons): bit 0 Homing Torpedo, 1 Chameleon Sting, 2 Rolling Shield, 3 Fire Wave, 4 Storm Tornado, 5 Electric Spark, 6 Boomerang Cutter, 7 Shotgun Ice | the save has 80 (Chill Penguin beaten); each bit written alone shows that weapon on the pause menu |
| `A27834` | Heart Tanks, one bit each; max life is 16 + 2 per tank | 01 or 80 gives 18, 05 gives 20, FF gives 32 when a stage starts |
| `A27836` | Armor parts: 01 arms, 02 legs, 04 body, 08 helmet; 10 the Hadouken; 20 set in finished saves, not known (not read). The game reads it when a stage starts | each armor bit shows its icon on the pause menu's Sub Tank page and its look on X; with 1F the Hadouken fires, with 2F or 0F it does not |
| `A2782C` | Sub Tanks, 4 bytes: FF not found, else the fill (32 = full) | the save has 15 FF FF FF; 00 shows an empty tank, 20 a full one, 15 a bar two-thirds full |
| `A32CCC` | X Buster energy, a float (28) | |
| `A32CD0` | Weapon energy, 8 floats in the same order as `A27830`'s bits (28 = full, -1 = not owned); in a stage only | Shotgun Ice went 28 to 26 when fired; all 28 with every weapon |
| `A27835` | Stages cleared, probably (not read) | the save has 02, as its PARAM.SFO says |

Not found: which Heart Tank bit is which stage's (each adds the same 2 to max life, none was picked up in testing and
the finished saves have all eight), so the page shows how many, not where.

On the first save, setting bit 10 alone did not let the Hadouken fire: with all eight Heart Tanks set as well it did.
So the bit is the Hadouken itself, and using it needs more (as on the SNES, full life at full Heart Tanks, as far as we
can tell; the guide below says the capsule only appears once you have every item). MAP's item list and the tips for
this game were written by hand from Tim's Mega Man: Maverick Hunter X guide (Mega Man Network,
http://megaman.retrofaction.com): the Heart and Sub Tanks are where the SNES game had them; the four armor capsules
moved (Legs in Flame Mammoth's stage, Helmet in Chill Penguin's, Body in Storm Eagle's, Arms in Sting Chameleon's);
the Hadouken capsule is in Armored Armadillo's stage. Nothing from the guide is copied; only its facts are used.

Bit 20 of `A27836` is perhaps Zero's Buster (the guide says Zero gives it if you skipped Dr. Light's Arms capsule), but
a charged shot with and without it looked the same in the probe, so it is not read.

Between stages (`A32400` is 0) the page shows life and weapon energy full, as they are refilled when a stage starts.
