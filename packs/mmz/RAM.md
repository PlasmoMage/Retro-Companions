# Mega Man Zero 1-4 (GBA, USA) RAM map

My own mapping, made for this pack in the desktop harness (`tests/probe.c`, mGBA core) on these ROMs:

| Game | ROM | Code | CRC32 | Size |
|---|---|---|---|---|
| 1 | Mega Man Zero (USA, Europe) | `AZCE` | `9707D2A1` | 8 MB |
| 2 | Mega Man Zero 2 (USA) | `A62E` | `CE1E37BB` | 8 MB |
| 3 | Mega Man Zero 3 (USA) | `BZ3E` | `2784F3F2` | 8 MB |
| 4 | Mega Man Zero 4 (USA) | `B4ZE` | `7EE24793` | 16 MB |

Addresses are GBA bus addresses (EWRAM `02000000`-`0203FFFF`). In `data.js` they are pack offsets: the pack's memory
space puts IWRAM at 0 and EWRAM at `0x8000`, so EWRAM address `A` is `A - 0x02000000 + 0x8000` (`0202B62C` is `0x3362C`).

How: play to the first save point, dump RAM, then write candidate values and open the pause screen. Each game's pause
screen shows lives, level (the rank letter), the code name, E-Crystals and play time; Zero 1 and 2 also show each weapon
with its level in stars, Zero 3 and 4 the EX skills, Sub Tanks and (Zero 4) the Cyber-elf levels. A value counts as found
only when writing it changed what the game draws. Real play found the rest: picking up crystals and diffing RAM (Zero 1's
crystal count), dying (lives), getting the Z-Saber in Zero 1 (the owned-weapons bit). Where a whole range was searched
(`tests/poke_scan.c`: write one value to every byte in turn and compare the screen), the range is given.

States of Zero 2 only load after the core has run about 60 frames, so the probe scripts and `tests/poke_scan.c` run 60
frames before loading one.

Rank letters are 0-6: F, E, D, C, B, A, S. Play time is a 32-bit frame count (60 a second). Sub Tank fill is 0-32 (`0x20`
full).

## Mega Man Zero

| Address | What | Checked |
|---|---|---|
| `0202B62C` | Life | HUD bar |
| `0202B723` | Max life (16 at the start; 32 makes the bar twice as long) | HUD bar |
| `0202A5D0` | Lives | pause screen; went down on a death |
| `0202A5D8` | Play time, 32 bits | pause screen |
| `0202B718` | Rank, 0-6 | pause screen, every value |
| `0202B719` | Code name (3 shows SUPERHERO); the list of names is not mapped | pause screen |
| `0202B71B` | How many Sub Tanks you have, 0-4 | pause screen (3 draws three, 4 four) |
| `0202B71C`-`1F` | Fill of each Sub Tank, 0-32 | pause screen (full, half, empty) |
| `0202B728` | Weapons owned, a bit each: Z Buster, Z Saber, Triple Rod, Shield Boomerang | went 1 to 3 on getting the Z-Saber; 0x0F shows all four |
| `0202B734`-`37` | Level of each weapon, minus 1 (tops: 3, 6, 4, 2, drawn as 4, 7, 5 and 3 stars) | pause screen, each level; 7 draws garbage |
| `0202B744`-`4D` | Cyber-elves found, a bit each from bit 1 of the first byte (77 elves, list below) | Elf List: each bit, one at a time, on each of its three tabs |
| `0202B74E`-`57` | Cyber-elves not yet used, the same bits; clear for a found elf, the game says "This one is resting in peace." | Elf List |
| `0202B79E` | E-Crystals, 16 bits | real pickups and a RAM diff; pause screen |
| `0202A574` | The mission Zero is on: 0 at the Resistance Base, 1-16 the missions in the order of Ciel's list below | started each mission 1-16 from Ciel's menu and read it in the stage; 0 back at the base |
| `0202A6AC`-`BF` | The missions Ciel offers now, by the same numbers | writing the list changed the names on her "Which mission?" menu |
| `0202A6C0` | How many of those she offers | the menu grew and shrank with it |

`02022884` changes with crystal pickups too but is a countdown timer. `0202A59C` is the checkpoint within the stage.

Missions 1-16, as Ciel's menu names them (written into the offered list one at a time and read off the screen): Rescue
Ciel, Retrieve Data, Rescue Reploid, Stop Mechaniloid, Destroy Train, Rescue Colbor, Occupy Factory, Protect Factory,
Find Shuttle, Duel in Desert, Find Hidden Base, Stop the Hacking, Protect the Base, Enemy Base, Neo Arcadia, Neo Arcadia
Core. Numbers past 16 load no stage.

Cyber-elf bits, from bit 1 of `0202B744`, as the Elf List names them. Nurse: Winkie, Nuppie, Mippie, Reppie, Lippie,
Hapitan, Nutan, Lubtan, Nebitan, Areff, Bireff, Sireff, Dereff, Ereff, Fureff, Greff, Hareff, Ireff, Gireff, Morick,
Keick, Coswick, Somack, Motolar, Tielar, Muelar, Rohealar. Animal: Shelter, Turbo, Gibber, Ribbid, Buffer, Birsky,
Birtack, Birdian, Birtross, Birfly, Birrair, Beesus, Beedle, Beenet, Beehoney, Beefive, Beevoize, Sticker, Stickon,
Stickle, Sticken, Bomga, Bomgu, Bompa, Bompu. Hacker: Totten, Eenite, Kenite, Hafmargo, Hafmarda, Stoccue, Stocchu,
Stoctto, Stocpie, Stocpoh, Clocka, Clocta, Cloctch, Clocpah, Clocpooh, Itecle, Itemon, Itettle, Itepon, Iteron, M-orell,
M-oria, M-orque, M-orekka, M-orolli. Bits 78 and 79 show nothing.

## Mega Man Zero 2

| Address | What | Checked |
|---|---|---|
| `02036BB4` | Lives | pause screen; showed x0 after deaths |
| `02036BB5` | Rank, 0-6 | pause screen |
| `02036BC0` | Play time, 32 bits | pause screen |
| `02037D94` | Life | HUD bar |
| `02037EED` | Max life | HUD bar grows |
| `02037EEE` | E-Crystals, 16 bits | pause screen |
| `02037F00` | Weapons owned, a bit each: Buster Shot, Z Saber, Chain Rod, Shield Boomerang | 0x0F shows all four |
| `02037F02`, `03` | Main and sub weapon equipped (7 and 0x0F in the sub byte reset the game) | pause screen |
| `02037F12`-`15` | Level of each weapon, minus 1 (tops: 2, 4, 2, 2, drawn as 3, 5, 3 and 3 stars) | pause screen, each level |

Not found: Sub Tanks, EX skills and Cyber-elves (with no EX skill learned, R on the pause screen opens Options, so there
was no screen to check them on).

## Mega Man Zero 3

| Address | What | Checked |
|---|---|---|
| `020372B0` | Lives | pause screen |
| `020372B1` | Rank, 0-6 | pause screen |
| `020372B2` | Code name (3 shows SAVIOR) | pause screen |
| `020372BC` | Play time, 32 bits | pause screen |
| `02038044` | Life | HUD bar |
| `02038054` | Satellite elf 1 | Elf screen |
| `0203805A` | E-Crystals, 16 bits | pause screen (1337) |
| `0203805C`-`5F` | Sub Tanks: fill 0-32, `FF` for one not found | pause screen |
| `02038060`, `61` | Main and sub weapon equipped | pause screen |
| `02038068`-`69` | EX skills, 12 bits (see below) | EX Skills screen: each bit lights a skill; the names read by moving the cursor |
| `0203806B`-`6D` | Chips (not decoded) | Chips screen |
| `02037218`-`61` | Cyber-elves, a byte each (74, list below): bit 0 found, bit 1 used | Elf List: 01 adds the elf, 03 adds it with a red X; 02 or 80 alone show nothing. Found by writing `FF` to every byte of `02036000`-`0203A000` against the Elf List |

EX skill bits, from bit 0 of `02038068`: Reflect Laser, V-Shot, Burst Shot, Blizzard Arrow, Gale Attack, Saber Smash,
Split Heavens, Throw Blade, 1000 Slash, Soul Launcher, Shield Sweep, Orbit Shield.

Cyber-elf bytes from `02037218`, as the Elf List names them (one byte at a time, each of the three tabs). Nurse:
Martina, Milvy, Elphy, Sylphy, Rilphy, Artan, Zictan, Mott, Dott, Curiph, Luriph, Suriph, Tiriph, Yuriph, Beriph, Wiliph,
Cyliph, Snoq, Mathiq, Miyaq, Ajiq, Dobuq, Mulaq, Mailla, Miulla, Cloppe, Sloppe. Animal: Putite, Balette, Maya, Kwappa,
Gambul, Biraid, Birleaf, Pitapah, Pitapuh, Beetack, Beenipe, Archim, Archil. Hacker: Byse, Dylphina, Lizetus, Cottus,
Shuthas, Malthas, Ilethas, Enethas, Busras, Sabras, Roderas, Boomeras, Clokkle, Metoras, Metorika, Metorph, Metella,
Meterom, Kynite, Surnite, Tenite, Stopalla, Stopina, Stopule, Stopeta, Stoposa, Hanmarga, Hanmarji, Hanmarbo, Aina,
Acooi, Achoon, Anater, Awarne.

Max life: the candidates found turn the bar blue instead of making it longer, so it is left out.

## Mega Man Zero 4

| Address | What | Checked |
|---|---|---|
| `02035910` | Lives | pause screen |
| `02035911` | Rank, 0-6 | pause screen |
| `02035918` | Play time, 32 bits | pause screen |
| `020366A4` | Life | HUD bar |
| `020366BA` | E-Crystals, 16 bits | pause screen (2020) |
| `020366BC`-`BF` | Sub Tanks: fill 0-32, `FF` for one not found | pause screen |
| `020366C0`, `C1` | Main and sub weapon equipped | pause screen |
| `020366C4`-`C6` | Chips (not decoded) | Chips screen |
| `020366CA` | EX skills, 8 bits (see below) | pause screen: each bit lights a skill; names by the cursor |
| `020366F1`-`F3` | Cyber-elf levels: Nurse, Animal, Hacker | Elf screen (3, 2, 1 shows Total Lv 06) |
| `020366F4` | Cyber-elf max level | Elf screen (15 shows Max Lv 15) |
| `020366F5` | Cyber-elf carried (1 = yes) | Elf screen (the elf appears) |

EX skill bits, from bit 0: Time Stopper, Tractor Shot, Burning Shot, Ice Javelin, Sky Chaser, Thunder Stab, Flame Fang,
Ice Blade.

Max life is left out as in Zero 3.

## Not mapped (any game)

Mission ranks and scores, the list of code names, Zero 3 and 4's chips, and Zero 2's Sub Tanks, EX skills and
Cyber-elves.

Which missions are cleared in Zero 2, 3 and 4: no byte or bit field was found that differs between two Zero 4 save
slots in just the one mission one of them has cleared.

## Current area (Zero 2, 3 and 4, pack 0.4)
Zero 2, 3 and 4 keep the area Zero is in at +4 of the block the game saves (the bytes after the save file's 16-byte
header: the slot's "INTI" header, then this block):

| Game | Address | Base | Numbers |
|---|---|---|---|
| Zero 2 | `02036B34` | `0x11`, Resistance Base | 1 the opening desert, 2-15 the 14 names below in order |
| Zero 3 | `02037100` | `0x11`, Resistance Base | 1-15 the 15 names below in order |
| Zero 4 | `02035870` | `0x11`, the caravan | the area's place on the trans server map (`020303DE`, 0-15) + 1 |

Found by diffing RAM between the base and three Zero 4 stages (17 at the caravan; 7, 9 and 4 in Artificial Sun,
Magnetic Zone and Deep Sea), then matching the save file against RAM in Zero 3 and 2 to find the same block. Writing
the byte does not change the stage: the game sets it again from the map (Zero 4) or the story (Zero 2) when the stage
loads.

The names come from your ROM: the games write text in one code (0 space, `01`-`0A` the digits, `0B`-`24` A-Z, `25`-`3E`
a-z, `D9`/`E3` a colon, `E2`/`E5` a full stop, `D6` a hyphen, `FC` a new line, `FF` the end of a string). The page decodes:

| Game | Names (one string each) | Cards (AREA, BOSS, MISSION) |
|---|---|---|
| Zero 2 | `0x34CBBA`, 14 | - |
| Zero 3 | `0x36F609`, 15 | `0x36F6F3`, 12, matched by area name |
| Zero 4 | - | `0x86A487`, 16, in map order |

Checked with `tests/probe.c`:
- Zero 4, the user's save (slot 3, at the caravan): writing 0-15 into the map cursor showed each card's area on the map
  in that order. Then each of Deep Sea, Hanging Gardens, Artificial Sun, Magnetic Zone, Living City and Ragnarok
  Control (still locked), and the cleared Area Zero, was entered from the map: the byte read 4, 5, 7, 9, 10, 13 and 2,
  the stage was the one on the card, and it read 17 back in the caravan. Slot 1 is saved in the convoy stage, the
  Resistance Trailer card: it reads 1.
- Zero 3, the user's save: slot 1 (a second playthrough, in the opening stage) reads 1, Derelict Spacecraft; slot 2
  reads 17 at the base, then 7 in the desert mission the story sends Zero to, Twilight Desert.
- Zero 2, the earlier save: 17 at the base, 15 in the mission Ciel calls "the temple of wind" (Temple of Wind, the 14th
  name), and a new game reads 1 in the opening desert.

The save files need care: Zero 4's (EEPROM) loads in mGBA only with each 8-byte block reversed from the GameShark SP
file's order, because the game reads the EEPROM through Nintendo's library, which reverses each 64-bit block.
