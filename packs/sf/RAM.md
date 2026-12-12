# Shining Force pack: where the games keep things

Shining Force (Genesis, USA, serial `GM MK-1312 -00`) and Shining Force II (Genesis, USA, `GM MK-1315 -00`).

**Source:** the Shining Force Central disassemblies, [SF1DISASM](https://github.com/ShiningForceCentral/SF1DISASM)
and [SF2DISASM](https://github.com/ShiningForceCentral/SF2DISASM). They rebuild the USA ROMs bit for bit, so their RAM
labels and table offsets are the games' own. Only addresses, sizes and bit layouts are used here, as facts; no code or
text was copied (SF2DISASM is CC BY-NC 4.0 and SF1DISASM states no licence, so neither could be copied into a GPL app).
Item, class and spell names are read from the player's ROM at run time, not stored in the pack.

**Not yet checked against the real games:** there was no ROM to test with. `tests/sf_fixture.py` builds RAM and a
stand-in ROM from this layout, and `tests/pack_preview.js` shows the pages from them, so the pack reads what is written
here; whether the games agree still needs a run on the device (see "Checking on a device" below).

Offsets are into work RAM in the 68000's order (offset a = 0xFF0000 + a). Words and longs are big-endian.

## Shining Force

| Offset | Size | What | Disassembly label |
|---|---|---|---|
| 9C00 | byte | chapter, 1-8 | `CURRENT_CHAPTER` |
| 9C8A | long | joined: bit i = member i | `FORCE_MEMBER_FLAGS` (tested with `btst d0`) |
| 9C8E | long | gold | `CURRENT_GOLD` |
| 9C92 | 31 × 40 | members, in member order (Max 0, Mae 1, Pelle 2, Ken 3, ...) | `FORCE_MEMBERS_DATA` |
| A18A | 12 | battle party: member indexes, FF = empty | `BATTLE_PARTY_MEMBERS` |
| A196 | 32 | Deals stock, 4 bits per item, even item in the upper half | `DEALS_ITEMS` |

A member (40 bytes, `FORCE_OFFSET_*`): name 0-9, class 10, level 11, ATT 12, DEF 13, AGI 14, MOV 15 (base values),
critical 16, EXP 17, max HP 18 (word), HP 20 (word), max MP 22, MP 23, status 24 (word), items 26-29, spells 30-33.
An item byte: index in bits 0-5 (63 = none), bit 6 broken, bit 7 equipped. A spell byte: index in bits 0-5
(63 = none), level - 1 in bits 6-7. Status bits: 0 poison, 1 sleep, 2 curse, 4 muddle, 6 dispel, 8 quick, 10 slow.

ROM name tables (each entry a length byte, then the text; 9 is a line break): items 0x25640, classes 0x25D6C (ally
classes first, then enemies), spells 0x26404.

## Shining Force II

| Offset | Size | What | Disassembly label |
|---|---|---|---|
| E800 | 64 × 56 | combatants: allies 0-29 in member order (Bowie 0, Sarah 1, Chester 2, ...), then enemies | `COMBATANT_DATA` |
| F600 | long | gold | `CURRENT_GOLD` |
| F604 | 64 | Deals stock, 4 bits per item, even item in the upper half | `DEALS_ITEMS` |
| F644 | word | caravan item count | `CARAVAN_ITEMS_NUMBER` |
| F646 | 64 | caravan items, one byte each, 7F = none | `CARAVAN_ITEMS` |
| F686 | 128 | game flags: flag n is byte n/8, mask 0x80 >> (n mod 8); flag i = member i joined, 32 + i = in the battle party | `GAME_FLAGS` |
| DF1E | long | seconds played | `SECONDS_COUNTER` |

The saved data starts at FFE800 (`savedDataStart`) and is laid out by `SavedDataOffsets` in `sf2enums.asm` with every
size at its value for the original game (no `STANDARD_BUILD` options): 64 combatants of 56 bytes, then gold, 64 bytes
of Deals, the caravan count and 64 caravan bytes, 128 bytes of flags.

A combatant (56 bytes, `CombatantDataOffsets`): name 0-9, class 10, level 11, max HP 12 (word), HP 14 (word), max MP 16,
MP 17, then base and current ATT 18/19, DEF 20/21, AGI 22/23, MOV 24/25, resistance 26-29, prowess 30/31, items 32-39
(four words), spells 40-43, status 44 (word), X 46, Y 47, EXP 48. An item word: index in bits 0-6 (7F = none), bit 7
equipped, bit 15 broken. A spell byte: index in bits 0-5 (3F = none), level - 1 in bits 6-7. Status: 0x0001 stun,
0x0002 poison, 0x0004 curse, 0x0030 muddle, 0x00C0 sleep, 0x0300 silence, 0x0C00 slow, 0x3000 boost, 0xC000 attack.

ROM name tables (length byte, then text; 13 is a line break): items 0x1796E, classes 0x17F3E, spells 0xF9C4.

## Checking on a device

1. Load a save with a few members. FORCE should list them with the names, classes and levels the game shows.
2. Open a member's status in the game and compare HP, MP, ATT/DEF/AGI/MOV, EXP, items and magic.
3. Give someone an item, sell a rare item, and (SF2) put something in the caravan: ITEMS should follow.
4. If names show as "Item 12" with a warning, the ROM isn't the USA version the tables are for.
