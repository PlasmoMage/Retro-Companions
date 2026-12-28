# Mega Man Battle Network pack: where the data is

The pack reads two things: the **ROM you load** (chip names, codes, damage, element, MB, library numbers and Program
Advance recipes, through `Native.rom`) and **work RAM** (your folders, library, chip counts, HP, Zenny and BugFrags, through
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
### BN4, BN5, BN6

| | BN4 Red Sun (`B4WE`) | BN4 Blue Moon (`B4BE`) | BN5 ProtoMan (`BRBE`) | BN5 Colonel (`BRKE`) | BN6 Gregar (`BR5E`) | BN6 Falzar (`BR6E`) |
|---|---|---|---|---|---|---|
| Chip data, 0x2C bytes | `0x0197EC` | `0x0197EC` | `0x01E214` | `0x01E210` | `0x021DA8` | `0x021DA8` |
| Chip-name table | `0x7481D8` | `0x747CCC` | `0x734DC8` | `0x736084` | `0x6E88D0` | `0x6EA94C` |

- Found from the game's chip lookup (`ldr r1,=table; movs r2,#0x2C; muls`). Record: codes +0..3, element +4 (0 none,
  1 Fire, 2 Aqua, 3 Elec, 4 Wood), MB +6 (BN4) or +8, class +8 (BN4) or +7 (0 standard, 1 mega, 2 giga, 3 secret,
  4 Program Advance), kind +9 (bit 0x04 = Navi chip), damage +0x1A (u16), library number +0x1C (u16).
- Name strings end in 0xE5 (BN4) or 0xE6 (BN5, BN6). Navi chip versions are spelt into the name (BN4 `RollSP`) or are
  one glyph (BN5 SP/DS, BN6 EX/SP).
- Program Advances are records of class 4, but their recipes are not in a plain table (packed, as in BN3).
- The player record: BN4 at r10 entry 16 (the table is at `0x02009E70`; BN5 `0x0200A440`, BN6 `0x020093B0`) (Zenny +0x74, BugFrags +0x78, HP +0x20, max HP +0x22); BN5/BN6 at entry 15
  (Zenny +0x5C, BugFrags +0x60). BN4-BN6 keep an inverted copy of Zenny and BugFrags and flag a mismatch, so a poke
  shows 0 on the PET; the pack only reads them. BN5/BN6 HP is in MegaMan's Navi stats (checked by poking it and
  opening the PET).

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

| | BN4 (both) | BN5 (both) | BN6 (both) |
|---|---|---|---|
| Pointer table entry for the save block (u32) | `0x11E70` + 16 x 4 | `0x12440` + 15 x 4 | `0x113B0` + 15 x 4 |
| Save block (player record) when at rest | `0xA324` | `0xA940` | `0x9B80` |
| Folder 1 (30 x u16: id in the low 9 bits, code above) | `0xA820` | `0xADF4` | `0xA178` |
| More folders | +0x3C, +0x78 | +0x3C, +0x78 | +0x3C, +0x78 |
| Library (bit per chip id, high bit first) | `0xA714` | `0xACC8` | `0xA04C` |
| Chips owned (count per code, folder included), 0x0C per chip | `0xA8D8` | `0xAEAC` | `0xA230` |
| HP / max HP (u16) | `0xA344` / `0xA346` | `0xD2E8` / `0xD2EA` (fixed) | `0xC80C` / `0xC80E` (fixed) |
| Zenny (u32) | `0xA398` | `0xA99C` | `0x9BDC` |
| BugFrags (u32) | `0xA39C` | `0xA9A0` | `0x9BE0` |

**The save block moves.** The games reach their save data through a pointer table in work RAM (the table itself stays
put). BN4 moves the whole block while you play: the same game had its record at `0x02002324`, later at `0x02002208`,
and Blue Moon at `0x020021A8` and later `0x020022A0`, with the folder always 0x4FC after it. The addresses above are
for the block at rest; the page reads the table entry and shifts every address by the difference (BN5/BN6 HP is in
MegaMan's Navi stats, outside the block, and is not shifted). BN5 and BN6 were not seen moving, but are read the same
way. (0.2 used fixed addresses and a separate Blue Moon offset, which was this same move: BN4 pages stopped reading
once the block moved.)

BN3's mystery data, jobs and other one-time rewards (`bn3quests.js`) use the save flags from the Archipelago MMBN3
world (MIT; see `licenses/`). It was written for Blue; White's save uses the same layout (folders, library, HP and Zenny
were checked on both).

## Not checked yet
- Zenny and chip counts after real play (a new game has 0 Zenny and only the starting folder). The Zenny address
  comes from the game's own code, as above.
- Which folder is equipped (BN2, BN3): every folder that holds chips is shown.
- Program Advance recipes for BN3 to BN6.
- BN4 to BN6 after real play: Zenny, BugFrags, chip counts and folders 2 and 3 were only seen at their new-game values.
  BN4's HP on the PET was not seen (the PET comes later in the story); its address is the player record's.

## Chip pictures (ROM, pack 0.6)
Each chip record holds three ROM pointers (0x08xxxxxx): the small 16x16 icon, the picture and the picture's palette.
Found by decoding each pointer as 4-bit GBA tiles and looking at the result, on the USA ROMs of all ten games:

| Games | Icon | Picture | Palette | Picture size |
|-------|------|---------|---------|--------------|
| BN1 | +0x10 | +0x14 | +0x18 | 8x7 tiles (64x56) |
| BN2, BN3 | +0x14 | +0x18 | +0x1C | 8x7 tiles (64x56) |
| BN4, BN5, BN6 | +0x20 | +0x24 | +0x28 | 7x6 tiles (56x48) |

The picture is uncompressed: 32 bytes a tile, tiles left to right and then top to bottom, the left pixel of each pair in
the low nibble. The palette is 16 colours of 15 bits (BGR555). Variants of one chip (Cannon, HiCannon, M-Cannon in BN3
to BN6) point at the same picture with their own palettes. The page reads the tiles and palette from your ROM and writes
them as a small palette PNG (game.js `chipPic`); nothing is stored in the pack.

## Where you are (MAP, pack 0.7)
The player record (BN1-BN3: entry 2 of the r10 pointer table in the ROM; BN4-BN6: the save block, entry 16 or 15 of the
table in work RAM, as above) holds the area at +4 and the room at +5. Areas 0x00-0x7F are the real world, 0x80 and up the
Net. Found on BN1 by jacking out and diffing work RAM, and checked by writing other values there, saving in the game and
loading the save (Continue put Lan in the place written).

| | BN1 | BN2 | BN3 | BN4 | BN5 | BN6 |
|---|---|---|---|---|---|---|
| Area, room | `0x02000214`, `0x02000215` | `0x02000DC4`, `0x02000DC5` | `0x02001884`, `0x02001885` | save block + 4, + 5 (`0x0200A328` at rest) | save block + 4, + 5 (`0x02002944`) | save block + 4, + 5 (`0x02001B84`) |

The names come from the code that writes the place on the PET (BN2: the pause menu): it reads the two bytes, picks a
name index from a ROM table and draws that string from the place-name text table.

| | Kind | Real world | Net | Names | Areas |
|---|---|---|---|---|---|
| BN2 | grid: index = byte at table + 16 x area + room (0 none) | `0x24B9C` | `0x24C2C` | `0x7D0058` | 9 + 21 |
| BN3 White / Blue | grid | `0x2B4BC` / `0x2B4A4` | `0x2B53C` / `0x2B524` | `0x7CB804` / `0x7CB3F0` | 8 + 22 |
| BN4 Red Sun / Blue Moon | base: index = byte at table + area, plus the room | `0x2DEF4` / `0x2DEF8` | `0x2DF00` / `0x2DF04` | `0x6E8770` / `0x6E8264` | 6 + 21 |
| BN5 ProtoMan / Colonel | ptr: a pointer per area (real world first), then a byte per room (0xFF none) | `0x128B70` / `0x128C58` | (same table) | `0x6E2B6C` / `0x6E3E34` | 6 + 21 |
| BN6 Gregar / Falzar | ptr | `0x12108C` / `0x11F2B0` | (same table) | `0x6C92AC` / `0x6CB360` | 7 + 23 |

The place names pad on the left (BN3 `0x61`, BN4 `0x5D`, BN5/BN6 `0xB2`) and BN3/BN4 end with an extra byte (`0x60`,
`0x63`); the page leaves those out. Other bytes: BN2 `0x50` `.` and `0x53` `'`; BN3 `0x50` `'`, `0x3F` `-`, `0x4D` `.`,
`0x48` `?`; BN4 `0x51` `'`; BN5 `0xA6` `'`; BN6 `0xA9` `'` and `0x98` `-`. A string with any other byte (test strings such
as BN4's) is not a place and is skipped; in BN4 that also ends the last Net area.

Checked with `tests/probe.c` on the user's saves (BN2, BN3 Blue, BN4 Red Sun, BN6 Gregar) and a new game (BN5 Team
ProtoMan): with the PET open, the name the page decodes from the RAM dump and the ROM is the one the game shows
(KotoSquare1, Lab Hall, Lan's Room, Underground2, Lan's Room). Then other areas and rooms were written into the two
bytes and the PET opened again: the game showed the decoded name each time it drew the PET (Dad's Lab, Net Castle, Piano,
UnderBoard, Outdoor Bath, Hosp Room, Alpha, NetBattl Cmp, Secret 3, ToyRoboComp3, HeroComp, WtrGodComp6, Undernet1,
Higsby's, Engine Room, Castle Keep, DrkChpFactry, Stg6Dungeon3, HeliportComp, PrcplOfcComp, UndernetZero). A real-world
area written while MegaMan was on the Net reset the game instead; that says nothing about the names.

BN1 has no place names on any screen, so its Net areas are named by hand from the maps by Mega Boy on Dr. Cossack's Lab
(interordi.com/mega_man_pc/games/mmbn1, the same maps as the Steam guide 2962114566), with the user's go-ahead. Each area
byte 0x80-0x91 and room 0x00-0x0F was written at `0x02000214`/`0x02000215`, saved in the game, and the game continued
from it; the screen was compared with those maps. Rooms the game has no map for come back to where the save was.

| Area | Rooms | Maps |
|---|---|---|
| `0x80` | 0-4 | School 1-5 |
| `0x81` | 0-1 | Oven 1-2 |
| `0x82` | 0-5 | WaterWorks 1-6 |
| `0x83` | 0-4 | Traffic Light 1-5 |
| `0x84` | 0-3 | Power Plant 1-4 |
| `0x85` | 0-4 | WWW Server 1-5 (each in the style of an earlier area, in the same order); room 5 is a server room the maps leave out |
| `0x88`, `0x8C` | 1, 13 | small computers, not named |
| `0x90` | 0-15 | Internet 1-16 (the user's save, at `0x90`/`0x0F`, stands on Internet 16's four big panels) |

Every area has exactly as many rooms as there are maps of it. Which Internet areas join, and the two marked with a town
(ACDC Town at 1, Government Center at 3), is from the same site's overall Internet map.

## The paths between rooms (MAP, pack 0.8)
Each BN2-BN6 area has a setup function, listed in two ROM tables of Thumb function pointers: one entry per real-world
area, then one per Net area (`0x80` up; unused areas point to a shared stub). The function's first PC-relative load is
the area's **exit table**: a pointer per room (0 = none; a few areas point into work RAM and build theirs as you play)
to a run of 16-byte records, one per exit:

| Byte | What |
|---|---|
| 0, 1 | Destination area, room |
| 2, 3 | Small values (which way you face on arrival and the like; not read) |
| 4-15 | Where you arrive: x, y, z, signed 16.16 (whole numbers) |

A room's run ends where the next room's (or the table) begins; records that are all zero are placeholders, and a few
lead back into the same room (skipped).

| | Real world | Net |
|---|---|---|
| BN2 | `0x1D420` | `0x1D48C` |
| BN3 White / Blue | `0x2316C` / `0x23154` | `0x231CC` / `0x231B4` |
| BN4 Red Sun / Blue Moon | `0x26604` / `0x26608` | `0x26634` / `0x26638` |
| BN5 ProtoMan / Colonel | `0x313E0` / `0x313E4` | `0x31410` / `0x31414` |
| BN6 Gregar / Falzar | `0x30904` | `0x3093C` |

Found with `tests/probe.c` on the user's BN2 save: MegaMan walked up out of Net `0x91` room 3 into room 5; the arrival
point written into the player record (x `0xFE6A`, y `0xFFE6`) is the third record of room 3's run, and room 5's run leads
back to room 3. That run is one of six behind a pointer list, which the Net `0x91` setup function loads. Then the tables
of the other areas and games were found the same way (each pointed at by the same slot of its area's setup function),
and checked on every save: while you stand in a room, the RAM dump holds the pointer to that room's run (at dump offset BN2 `0xE894`, BN3 Blue
`0x113C4`, BN4 Red Sun `0x12444`, BN5 Team ProtoMan `0x1B624`, BN6 Gregar `0x19BC4`), and it is the run the table gives
for the room the player record names (KotoSquare1, SciLab's Lab Hall, Lan's Room, a BN5 Net room, Underground2).
Two more saves from the user agree too: BN3 White in Hosp Lobby (area `0x06` room 1, pointer at `0x113C4`) and another
BN4 Red Sun save in DomeRoom (area `0x02` room 2, pointer at `0x12444`), with the page lighting the same room.
Then one save for each version not yet seen, all from the user: BN4 Blue Moon on Net `0x82` room 3, BN5 Team ProtoMan in
ACDC Town, BN5 Team Colonel in Nebula Ctrl (area `0x05` room 0) and BN6 Falzar in ResearchLab1 (area `0x02` room 9). In
each the pointer is at the same offset as in the other version, and it is the run the table gives for that room.

The Blue Moon save showed one fix for the names: in BN4 the Net areas `0x82` to `0x87` all start at the same name
index (the game's PET said MeteorComp4 there, index base + room 3). A run of names now ends at the next *larger* base,
and an area that shares its run with the one before it gets a card only while you are in it. As a
further check, the links nearly all run both ways (a room that leads to another is led to from it): BN2 232 of 239,
BN3 204 of 220, BN4 188 of 188, BN5 220 of 226, BN6 174 of 175; the rest are one-way, not checked one by one.
