# Digimon World pack: where the game keeps things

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

**Not yet checked against the real game:** `tests/digimon_fixture.py` writes RAM laid out as below, and
`tests/pack_preview.js` shows the pages from it, so the pack reads what is written here; whether the game agrees still
needs a run on the device (see "Checking on a device").

## Digimon World (SLUS-01032)

| Offset | Size | What |
|---|---|---|
| 1557E0 | 4 halfwords | partner's Offense, Defense, Speed, Brains |
| 1557F0 / 1557F2 | halfword | partner's maximum HP / MP |
| 134EB8 | word | Bits |
| 13D474 | 10 bytes | the bag: item id in each slot, 0xFF empty (names by id: `DigimonItems.json`, 128 items) |
| 13D492 | 10 bytes | the bag: how many in each slot |
| 1BE032 | byte | File City's prosperity (DWAP checks it from 1 to 100) |
| 1BDFCD | 100 bytes | the trigger bitfield (800 bits; bit k is byte k >> 3, bit k & 7) |
| 1BDFCD + 90.. | bits 720 + Digimon id | recruited to File City: 49 Digimon, from `Locations.json` |
| 1BDFCD + 81.. | bits 650-716 | treasure chests opened: 65, from `Chests.json` |
| 1BDFAC | 33 bytes | cards: a 4-bit count for each of the 66 cards, two to a byte |

Cards: `DigimonCards.json` names a nibble for each card, but which nibble its "position" 0 and 1 mean is set in a
library DWAP uses, not in DWAP itself. The pack only counts cards with a non-zero nibble, which is the same either
way, and does not list them by name.

Not shown: the partner's current HP and MP, its kind and age, and where you are; DWAP does not read them.

## Checking on a device

Open the PARTNER page and compare it with the game's partner status screen (stats, max HP and MP) and the item menu;
the Bits on the pause screen. Recruit a Digimon or open a chest, and it should tick within a second. A "These numbers
don't look right" note means the disc is another release.
