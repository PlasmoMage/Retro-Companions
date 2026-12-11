# Mega Man Battle Network pack: where the data is

The pack reads two things: the **ROM you load** (chip names, codes, damage, element, MB, library numbers and Program
Advance recipes, through `Native.rom`) and **work RAM** (your folders, library, chip counts, HP and Zenny, through
`SHELL.mem`). Nothing of the game is copied into the repository. The addresses are in `data.js`.

RAM offsets are into the shell's GBA address space: IWRAM `0x03000000` = `0x0000`, EWRAM `0x02000000` = `0x8000`.
All were found on the USA ROMs with `tests/probe.c` (new game, then a RAM dump), and checked by rendering the pages
from those dumps in a desktop browser.

## ROM

| | BN1 (`AREE`) | BN2 (`AE2E`) | BN3 White (`A6BE`) | BN3 Blue (`A3XE`) |
|---|---|---|---|---|
| Chip data (one record per chip id) | `0x007D70`, 0x1C bytes | `0x00E450`, 0x20 bytes | `0x011510`, 0x20 bytes | `0x011510`, 0x20 bytes |
| Chip-name table | `0x69D57C` | `0x728570` | `0x704A00` | `0x7043EC` |
| Program Advance tables | `0x7C828` (3 chips), `0x7C974` (4), `0x7C9BC` (5) | `0xBD50` (3 chips), `0xC0A8` (5) | not found (packed) | not found (packed) |

- BN1 record: codes at +0..4 (0 = A, 26 = `*`, 0xFF = none), element +5 (0 none, 1 Elec, 2 Fire, 3 Aqua, 4 Wood),
  0x40 at +6 for Navi chips, library number +9, damage +12 (u16).
- BN2/BN3 record: codes +0..5, element +6, MB +10, kind +11 (0x44 = Navi chip), damage +12, library number +14 (u16),
  class +19 (BN3: bit 7 clear = standard, 0x81 mega, 0x82 giga, 0x80 Program Advance, 0xC0 unused).
- Name tables: u16 offsets from the table start, then strings ending in 0xE7. Ids 256 and up are in a second table
  that starts at the next 4-byte boundary after the first table's last string. Character sets are in `data.js`.
- BN3 Giga chips that differ between White and Blue share one library number; the page lists the pair until one is in
  your library.
- The r10 pointer table (BN1 `0x0800046C`, BN2 `0x0800049C`, BN3 `0x080004C0`) gives each game's player record at
  entry 2. The game's add-Zenny code (`999999` cap, `str r0,[rX,#0x74]`) puts Zenny at record + 0x74.

## RAM

| | BN1 | BN2 | BN3 (both) |
|---|---|---|---|
| Folder 1 (30 entries) | `0x81C0`, byte id + byte code | `0x8AB0`, u16 id + u16 code | `0x9410`, u16 id + u16 code |
| More folders | none | +0x78, +0xF0 | +0x78, +0xF0 |
| Library (bit per chip id, high bit first) | `0x8020` | `0x8060` | `0x8330` |
| Chips owned (count per code, folder included) | `0x84A0`, 0x10 per chip | `0x91B0`, 0x12 per chip | `0x9F60`, 0x12 per chip |
| HP / max HP (u16) | `0x822C` / `0x822E` | `0x8DE0` / `0x8DE2` | `0x98A0` / `0x98A2` |
| Zenny (u32) | `0x8284` | `0x8E34` | `0x98F4` |
| BugFrags (u16) | - | - | `0x98F8` |

BN3's mystery data, jobs and other one-time rewards (`bn3quests.js`) use the save flags from the Archipelago MMBN3
world (MIT; see `licenses/`). It was written for Blue; White's save uses the same layout (folders, library, HP and Zenny
were checked on both).

## Not checked yet
- Zenny and chip counts after real play (a new game has 0 Zenny and only the starting folder). The Zenny address
  comes from the game's own code, as above.
- Which folder is equipped (BN2, BN3): every folder that holds chips is shown.
- BN3 Program Advance recipes, and anything for BN4-BN6.
