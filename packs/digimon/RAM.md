# Digimon pack: where the games keep things

Offsets are into the PS1's 2 MB of main RAM (offset a = address 0x80000000 + a). Halfwords and words are
little-endian.

**Source:** ArsonAssassin's [DWAP](https://github.com/ArsonAssassin/DWAP) (MIT, at 3aaa300), the Archipelago client
for Digimon World (USA). It reads and writes these addresses in DuckStation while the game runs: `Addresses.cs` for
the single values, and `Resources/Locations.json`, `Chests.json`, `DigimonCards.json` and `DigimonItems.json` for the
lists (address and bit of each recruit, chest and card, and the item names by id). The pack uses only addresses, bit
numbers and names; no code is copied, and the files were read as text, not run. `data.js` was written from them.

DWAP plays a patched copy of the game. The pack uses only what the unpatched game has too: the partner's stats, Bits,
the bag and the game's own trigger bitfield. It leaves out what the patch adds (the "soul" and booster flags, the
item counter and the defeated-enemy flags kept in the save file's unused tail at 0x13322C and on).

**Checked on the disc (USA, SLUS-01032),** in PCSX ReARMed on a computer: a new game was played to the first day in
File City, and each value below was compared with the game's own screens, or changed in memory to see the screen
change with it ("checked"). What needs further play (recruits, chests, prosperity) still comes from DWAP alone
("DWAP"). `tests/digimon_fixture.py` writes test RAM laid out the same way for `tests/pack_preview.js`.

## Digimon World (SLUS-01032)

| Offset | Size | What | Source |
|---|---|---|---|
| 1557A8 | byte | the partner's Digimon number (3 Agumon, 17 Gabumon) | found here; checked (set to 17, the status screen said Gabumon) |
| 12CEB4 | 52 bytes each | the game's table of Digimon names by number (name first, ending in 0); the pack reads the partner's name from it | found here; checked (1 Botamon, 3 Agumon, 17 Gabumon), the same all game |
| 1557E0 | 4 halfwords | partner's Offense, Defense, Speed, Brains | DWAP; checked (80, 60, 70, 70 for a new Agumon) |
| 1557F0 / 1557F2 | halfword | partner's maximum HP / MP | DWAP; checked (800, 600) |
| 1557F4 / 1557F6 | halfword | partner's HP / MP now | found here; checked (changed, the status screen followed) |
| 155824 | byte | lives (the hearts) | found here; checked (3 at the start; set to 1, one heart left) |
| 138488 / 13848A | signed halfword | discipline / happiness | found here; checked (both bars followed) |
| 1384A2 | halfword | weight | found here; checked (15 at the start, 1 a hungry day later; set to 42, the screen said 42) |
| 1384AA | halfword | age in days | found here; checked (0, then 1 a day later; set to 7, the screen said 7) |
| 134EB8 | word | Bits | DWAP; checked (set to 1234, the player screen said 1234) |
| 13D474 | 10 bytes | the bag: item id in each slot, 0xFF empty (names by id: `DigimonItems.json`, 128 items) | DWAP; checked (empty at the start; ids 38 and 15 showed as Meat and Off. Disk) |
| 13D492 | 10 bytes | the bag: how many in each slot | DWAP; checked |
| 1BDFAC | 33 bytes | cards: a 4-bit count each for 66 cards; card 2k in byte k's low four bits, card 2k+1 in its high four | DWAP; order checked (low bits of the first byte lit the Player card, the high bits of byte 13 the 28th card, Devimon) |
| 1BE032 | byte | File City's prosperity (DWAP checks it from 1 to 100) | DWAP (0 at the start) |
| 1BDFCD | 100 bytes | the trigger bitfield (800 bits; bit k is byte k >> 3, bit k & 7) | DWAP |
| 1BDFCD + 90.. | bits 720 + Digimon number | recruited to File City: 49 Digimon, from `Locations.json` | DWAP (none set at the start) |
| 1BDFCD + 81.. | bits 650-716 | treasure chests opened: 65, from `Chests.json` | DWAP (none set at the start) |

The partner record at 1557A8 is the first of a table of the Digimon around you (0x68 bytes each); the other values
are the game's own, kept in one place for the whole game.

Not shown yet: where you are (the map), the virus bar, and the partner's techniques.

## Digimon World 2 (SLUS-01193)

**Source: found and checked here.** No licensed map of this game was found, so each address was found on the disc
(USA, SLUS-01193) in PCSX ReARMed on a computer: by comparing RAM dumps taken before and after a change in the game,
then changing the value in memory and seeing the game's own screen change with it. The save used was the first
mission (the Boot Domain, with three borrowed Digimon).

Text is the game's own letters: 0-9 are 0x00-0x09, A-Z 0x0A-0x23, a-z 0x24-0x3D, space 0xFD, `-` 0x49, `.` 0x55, and
0xFF ends a name.

| Offset | Size | What | Source |
|---|---|---|---|
| 5E628 | word | Bits | checked (set to 1234, the menu said 1234) |
| 5E644 | 4 halfwords | Digi-Beetle HP now, HP most, EP now, EP most | checked (set to 3088/3200 and 2592/2800, the Digi-Beetle screen followed) |
| 5E64C | 20 halfwords | the Digi-Beetle's parts, as item numbers, 0 empty | checked (the 15 parts matched the Digi-Beetle screen, from Titan Body to Map Radar) |
| 5E686 | 48 halfwords | the items, as item numbers, 0 empty | checked (HP Disk-1, MP Disk-1, Card Game, Fire Blast and WaterArrow matched the item menu; something put in place 47 showed, in place 48 or later did not) |
| 5E3E1 | byte, then text | where you are: the length, then the domain and floor (`Boot Domain1F`, no space), 0 outside a domain | checked (13 and that text in the domain, 0 on the world map) |
| 5E704 | 0x5C bytes each | the team, one record per Digimon (three) | checked against each Digimon's status screen |
| record + 1 | byte | the Digimon's kind | checked (changed, the status screen showed another Digimon) |
| record + 0D | byte | level | checked (23, 22, 21) |
| record + 10 | word | EXP | checked (8520) |
| record + 14 / 16 | halfword | HP most / HP now | checked (set, the screen showed 271/261) |
| record + 18 / 1A | halfword | MP most / MP now | checked (set, the screen showed 254/6) |
| record + 1C / 1E / 20 | halfword | Attack, Defense, Speed | checked (105, 87, 59) |
| record + 4C | text | the nickname | checked (AKAGI, NAOMI, DINOGON) |

**Names (`data2.js`).** The game has no simple table of names, so the names were read from the game itself: for
each item number, only that item was left in the bag and the item menu opened, and the name the menu pointed to (the
pointer at 0xAA578) was read; for each Digimon kind, the kind byte of the first Digimon was set and its status screen
opened, and the name it pointed to (at 0xC04C8) was read. That gave 255 item names and 195 Digimon names; numbers with
no name in the game are left out.

Not found yet: how far the story has gone, the Digimon kept in the Server, the techniques, and what changes once you
have your own Digimon after the first mission.

## Checking on a device

Digimon World: open the PARTNER page and compare it with the game's partner status screen and the item menu, and the Bits on the
player screen (the addresses above were checked this way on a computer; this checks the app). Recruit a Digimon or open a chest, and it should tick within a second. A "These numbers
don't look right" note means the disc is another release.

Digimon World 2: open TEAM and compare it with each Digimon's status screen and the Digi-Beetle screen; open BAG and
compare it with the item menu and the Digi-Beetle's parts. Walk to another floor and the title bar should follow.
