# Resident Evil pack: where the games keep things

Offsets are into the PS1's 2 MB of main RAM (offset a = address 0x80000000 + a). Little-endian.

**Source:** none outside this project. No memory map of the PS1 Resident Evil games under a licence this project can
use was found (MeganGrass's RE2 projects and the SLUS_007.48 notes have no licence; fluxcompile's re2gc is CC0 but is
the GameCube port). So Resident Evil 2 was mapped on its USA disc for this pack, in an emulator: every address below
was found by comparing RAM between moments of play, then checked by setting a value and watching the game show it on
its own screens. Nothing was guessed; what wasn't checked is listed as not mapped.

## Resident Evil 2, Leon's disc (SLUS-00421)

Checked on a new game (Leon, scenario A, Normal), on the street where the game starts and in the gun shop next to it.

| Offset | Size | What | Checked |
|---|---|---|---|
| C7E7A | s16 | health: 200 full | the status screen's CONDITION: 200 "Fine", a zombie bite took it to 140; set to 101 shows "Fine", 100 and 41 yellow "Caution", 40 and 21 orange "Caution", 20 and 1 "Danger" |
| CC948 | byte | stage: 0-6, for the disc's room files ROOM1xxx-ROOM7xxx | 0 on the street; set to 1 the status MAP shows POLICE STATION 1F; 2 POLICE STATION B1, 3 SEWER B2, 4 VACANT FACTORY B1, 5 LABORATORY B1, 6 TRANSPORT (each with the room set to 0) |
| CC94A | byte | room within the stage | 0 on the street (the RAM holds ROOM1000.RDT's data), 1 in the gun shop (ROOM1010.RDT's); set to 0 in the gun shop, the MAP colours the street as the room you are in |
| CC94C | byte | camera angle in use | 0, 1, 5 and 8 at different spots on the street, 5 and 10 in the gun shop. Not used by the pack |
| CCB68 | 4 bytes × 11 | items: [id, count, 0, 0]; slots 0-7 the status screen's grid (left to right, top to bottom), 8-9 the two slots a side pack adds, 10 the slot above the grid | a new game holds Hand Gun 18 (02 12) and Knife (01 01), Lighter (2F 01) in slot 10; a count set to 7 shows 7; ids set in slots 1-7 show their names when the cursor is on them (slot 2 "Red Herb", slot 3 "Fuel", slot 4 "G. Rounds", slot 5 "Flame Rounds", slot 6 "Acid Rounds") |
| CCB68 + 4n + 1 | byte | count | the status screen shows ids 2-30 with a count: as a percentage for 14, 16, 23, 27 and 28, as ∞ for 18 (Gatling Gun), as a number for the rest; Knife (1) and ids from 31 on show none |

**Item names** (`RE.names` in data.js) are the game's own: its text in RAM from offset 96C1D, one name after another,
ends marked 0xF7, letters stored as the character minus 0x24 (0x00 a space, 0x01 a full stop). The n-th name is item id
n: 1 Knife ... 99 Platform Key; 100-103 read "no item", 104-128 are the files' titles, 130-139 are the keys from Spade
Key to Locker Key. Set in a slot, these read on the status screen as listed: 22 M. Bullets, 30 Ink Ribbon, 31 Small Key,
35 F. Aid Spray, 38 Green Herb, 39 Red Herb, 48 Lockpick, 99 Platform Key, 130 Spade Key, 139 Locker Key.

**Before a game starts** (the title screen) health, stage, room and items are all 0; the pack waits for the game then.

**Not mapped yet:** the item box (64 slots of FF FF FF FF at CCA54 look like it, unchecked: the first box is in the
police station), the files read, poison, the play time and save count, Claire's disc (SLUS-00592) and scenario B.

## Checking on a device

Open the status screen (circle) with the pack's HERE page open: the condition word, the items and their counts should
match, and the MAP's red room should be the area on HERE. A "These numbers don't look right" note means the disc is
another release.
