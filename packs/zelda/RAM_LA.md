# Link's Awakening DX: memory used by the Zelda pack

From [LADX-Disassembly](https://github.com/zladx/LADX-Disassembly) (`src/constants/memory/wram.asm`), which rebuilds the
USA/Europe Rev 2 ROM byte for byte; checked by playing a new file in the Zelda GBC Companion's `out/host/probe`. All save data is in work RAM
bank 1 (D000-DFFF). In the one app the offsets are the addresses themselves (`SHELL.mem(0xDB00, ...)`; work RAM bank 1 is
always at D000, whatever bank the game has switched in), and high RAM is at FF80. (In the Zelda GBC Companion's own
snapshot they were `addr - 0xD000 + 0x1000` and `0x8000`: `packs/zelda/data.js` still writes them that way and turns them
into the one app's offsets in `at()`.)

| Address | What |
|---|---|
| DB00-DB0B | Inventory. DB00 is B, DB01 is A. Ids: 1 sword, 2 bombs, 3 bracelet, 4 shield, 5 bow, 6 hookshot, 7 magic rod, 8 boots, 9 ocarina, A feather, B shovel, C powder, D boomerang |
| DB0C | Flippers |
| DB0D | Medicine |
| DB0E | Trade item, 1-14 (Yoshi Doll .. Magnifying Lens) |
| DB0F | Secret Seashells (BCD); set to 0 when the L-2 sword is handed over |
| DB11-DB14 | Tail, Angler, Face, Bird keys |
| DB15 | Golden leaves; 6 once traded for the Slime Key |
| DB16 + 5k | Dungeon k (0-7): map, compass, stone beak, nightmare key, small keys. The dungeon you are in is kept at DBCC-DBD0 instead |
| DDDA-DDDE | Same five flags for the Color Dungeon |
| DB43 / DB44 / DB4E | Bracelet / shield / sword level |
| DB45 / DB4C / DB4D | Arrows / powder / bombs (BCD); maxima at DB78 / DB76 / DB77 |
| DB49 | Ocarina songs: bit 0 Frog's Song of Soul, bit 1 Manbo's Mambo, bit 2 Ballad of the Wind Fish |
| DB4B | Toadstool |
| DB56 | Bow-Wow state (1 = with you) |
| DB5A | Health in eighths of a heart |
| DB5B | Heart containers |
| DB5C | Pieces toward the next heart (0-3) |
| DB5D-DB5E | Rupees (BCD, high byte first) |
| DB65 + k | Instrument k: bit 1 set once won |
| DB6E | Known as THIEF |
| DB73 / DB79 / DB7B | Marin / the ghost / the rooster following |
| DB7F | Trade item handed over, next one pending |
| DB95 | Game mode; 7 and up while a file is played, 0x0B on the world |
| DBA5 | Indoors |
| DC0C-DC0D | Photo album: photo n is bit n of (DC0D << 8 \| DC0C) |
| DC0F | Tunic: 1 red, 2 blue |
| FFF6 | Room |
| FFF7 | Map: 0-7 dungeons, 0x0C Eagle's Tower (second layout), 0xFF Color Dungeon, 8 the egg |

Heart pieces collected are not stored as a total: the page works it out as
(containers - 3 - instruments won) * 4 + DB5C.
