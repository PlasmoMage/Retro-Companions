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

## Digimon World 3 (SLUS-01436)

**Source: ReGame Labs' [dw3_decomp](https://github.com/ReGame-Labs/dw3_decomp)** (MIT, at 791932b;
[`licenses/ReGame-Labs-decomps-MIT.txt`](../../licenses/ReGame-Labs-decomps-MIT.txt)), a matching decompilation that
builds the USA executable byte for byte. Its `include/engine/game_state.h` lays out `GAME` (the save, at 0x800484E8,
from `config/us/symbols.txt`). The pack uses only offsets and sizes; no code is copied, and the files were read as
text, not run.

**Checked on the disc** (USA, SLUS-01436) in PCSX ReARMed: a new game was played to the Asuka Server's Main Lobby
(Balanced Pack: Kotemon, Renamon, Patamon), the values were read as the decomp says, and some were changed in memory to
see the game's own field menu and STATUS screen follow ("checked").

| Offset | Size | What | Source |
|---|---|---|---|
| 484E8 | 0x2750 bytes | `GAME`, the game state; the offsets below are inside it | dw3_decomp |
| +54 | 24 bytes | the player's name, in the game's letters (4-13 digits, 14-39 A-Z, 40-65 a-z; 1 then a code is a sign, 1 1 a space) | dw3_decomp; checked (the name entered) |
| +6C | word | Bits | dw3_decomp; checked (set to 1234, the menu said 1234 BIT) |
| +70 | 3 words | the party: which of the eight partners (0 Kotemon ... 7 Patamon) | dw3_decomp; checked (0, 6, 7: Kotemon, Renamon, Patamon) |
| +7C | 403 bytes | how many of each item (up to 99), by item number | dw3_decomp; checked (item 13 set to 5, the Important Items list showed Smelly Herb, 5) |
| +20F | 403 bytes | how many of each item are equipped | dw3_decomp |
| +3A2 | 317 bytes | how many of each card (up to 9), by card number | dw3_decomp (the 29 cards of the starter deck read so) |
| +75C | 0x3DC bytes each | the eight partners; their stats start at +0xC: name (24 bytes), +0x18 EXP (word), +0x1C 19 halfwords: level, TP, HP, max HP, MP, max MP, strength, defense, spirit, wisdom, speed, charisma, seven resistances | dw3_decomp; checked (level set to 7, HP to 123 and MP to 42: the menu followed; STATUS showed 48 44 41 34 33 1 and the resistances) |
| +263C | word | how far the story has gone, 0x00 to 0x2D (`include/engine/story.h` describes each step; the pack's short names are its own) | dw3_decomp (2 at the first login) |
| +26D4 | word | the field the player was last in, which gives the area and the place | dw3_decomp; checked (0x203, the Main Lobby) |

**Names (`data3.js`).** The item, card, area and place names were read from the game's own text files on the disc
(USITMNAM, USCARDNM, USSTAREA, USSTNAME, files 0x6B, 0x17, 0xAA and 0xB8 of the game's file table), decoded with the
game's own font tables in RAM (0x8004D7B8 and 0x8004DB64). Which area and place each field is in comes from the
field's own table (`FIELDSTG_areaNames`, 0x800963F8, while the field is loaded). Item 13 showing as the Smelly Herb
checks the item names' order.

Not shown yet: the Digimon each partner can become, techniques, and equipment by slot.

## Digimon Digital Card Battle (SLUS-01328)

**Source: ReGame Labs' [dcb_decomp](https://github.com/ReGame-Labs/dcb_decomp)** (MIT, at 6c9caf1; the same
licence file), a matching decompilation of the USA executable. `PLAYER_PROFILES` (0x8006E050, `config/us/symbols.txt`)
points to the player's profile, laid out by `include/game.h`'s `PlayerProfile`. No code is copied.

**Checked on the disc** (USA, SLUS-01328): a new game was played to the first battle (the Veemon starter deck), and
the profile read as the decomp says (the pointer was 0x800C8964, the profile's own size field 0x2774).

| Offset | Size | What | Source |
|---|---|---|---|
| 6E050 | word | where the profile is (an address); the offsets below are inside the profile | dcb_decomp; checked |
| +0 | 13 bytes | the player's name (ASCII) | dcb_decomp; checked (the name entered) |
| +14 | halfword | game completion points, out of 166 | dcb_decomp (2 after the first talks) |
| +16 | halfword | the profile's size, 0x2774; the pack waits until it reads so | dcb_decomp; checked |
| +18 / +1A | halfword | battles won / lost | dcb_decomp; checked (set to 7 and 3, the next battle's VS screen said 10 battles, 7 wins, 3 losses) |
| +1C / +1E | halfword | versus battles won / lost | dcb_decomp |
| +28 | word | the ranks: tamer (bits 0-2), collector (3-5), battle (6-8) | dcb_decomp (0, 0, 0 at the start) |
| +50 | halfword | cards made by fusion | dcb_decomp |
| +80 | 0x298 bytes each | the three partners: the card's name at +3, +0x288 card number (0: no partner), +0x289 level, +0x28A EXP | dcb_decomp; checked (Veemon, card 175, level 1) |
| +14B2 | 301 bytes | a byte per card; bits 0-2 are how many you have | dcb_decomp; checked (the 22 kinds of the starter deck, as the profile's own seen-card count said) |

**Names (`data4.js`).** The 301 card names were read from the game's card database once it was loaded (B:\CARD2.CDD;
`DIGIMON_CARDS`, `OPTION_CARDS` and `DIGIVOLVE_CARDS` point to its three parts), and the rank titles from the game's
rank tables (`STR_TAMER_RANKS` and the two after it). A few names hold the game's icon codes: `*b0`, `*b1` and `*b2` are
written as the attack signs ○ △ ✕, in the order the cards show the three attacks, and the two Omnimon cards' `*e1` and
`*e2` as 1 and 2, as the game's password list names them (OMNIMON-1, OMNIMON-2).

Not shown yet: the city you are in, and the decks.

## Checking on a device

Digimon World: open the PARTNER page and compare it with the game's partner status screen and the item menu, and the Bits on the
player screen (the addresses above were checked this way on a computer; this checks the app). Recruit a Digimon or open a chest, and it should tick within a second. A "These numbers
don't look right" note means the disc is another release.

Digimon World 2: open TEAM and compare it with each Digimon's status screen and the Digi-Beetle screen; open BAG and
compare it with the item menu and the Digi-Beetle's parts. Walk to another floor and the title bar should follow.

Digimon World 3: open PARTY and compare it with the field menu (START) and each partner's STATUS screen; BAG with the
item lists. Walk into another place and the title bar should follow.

Digital Card Battle: open TAMER and compare the wins and losses with the VS screen before a battle, and the ranks and
completion with the player data screen; win a card and CARDS should tick it.
