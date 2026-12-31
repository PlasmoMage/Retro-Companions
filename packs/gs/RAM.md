# Golden Sun pack: memory notes

Found with `tests/probe.c` (mGBA for the two GBA games, melonDS for Dark Dawn) on real saves from the three games, and
checked against each game's own menus (Djinn screen, Psynergy lists, Items, the file-select summary and battle text).
Offsets are the ones the pack reads (`S.mem`): GBA 0x00000-0x07FFF IWRAM, 0x08000-0x47FFF EWRAM (so 0x02000000 is 0x8000),
0x48000 video RAM, 0x60000 the sprite table, 0x60400 the I/O registers;
DS main RAM from 0x02000000 = 0 (see `docs/TEMPLATE.md`).

## The ROMs

| id | Game | System | Code | Header title |
|---|---|---|---|---|
| 1 | Golden Sun (USA, Europe) | GBA | `AGSE` (0xAC) | `Golden_Sun_A` (0xA0) |
| 2 | Golden Sun: The Lost Age (USA, Europe) | GBA | `AGFE` (0xAC) | `GOLDEN_SUN_B` (0xA0) |
| 3 | Golden Sun: Dark Dawn (USA, Australia) | DS | `BO5E` (0x0C) | `GOLDENSUN_DD` (0x00) |

## Golden Sun and The Lost Age (GBA)

The two games share one layout; The Lost Age has the characters and map number 0x20 bytes further on.

| What | Golden Sun | The Lost Age | Notes |
|---|---|---|---|
| Save header | 02000000 | 02000000 | player name (0 on the title and file screens: the page reads nothing then), 0x18: Djinn per element (4 bytes), 0x1C: the active party, 0xFF after the last |
| Story flags | 02000040 | 02000040 | flag N is byte N/8, bit N%8 |
| Party joined | flags 0-7 | flags 0-7 | one per character, in the character order below |
| Djinn owned | flags 0x30 + element × 20 + n | same | element: Venus, Mercury, Mars, Jupiter; n as in the character block |
| Map number (16-bit) | 02000400 | 02000420 | 0x1FE in battle; the entrance used follows it (16-bit) |
| Summons the party knows (32-bit) | 0200024C | 0200024C | the 16 elemental summons by tier (Venus, Mercury, Mars, Jupiter, Ramses, Nereid, ...), then The Lost Age's 13 tablets from bit 16 |
| Coins (32-bit) | 02000250 | 02000250 | 999,999 in the Lv 54 Golden Sun save, as its file screen shows |
| Characters | 02000500 | 02000520 | 0x14C bytes each: Isaac, Garet, Ivan, Mia, Felix, Jenna, Sheba, Piers |
| Enemies in battle | 02030878 | 020308C8 | 0x14C bytes each, the same layout as a character (name with its number, "Willowisp1"; level, HP, Attack, Defense, Agility); left from the last battle when out of one |
| In battle | display mode 1 | same | the display control register (I/O 04000000, offset 0x60400) reads 0x7741 in battle, 0x1F40 in the field; the map number turns 0x1FE a moment later |

A character block:

| Offset | What |
|---|---|
| +0x00 | name, 15 bytes (the player can rename the lead: "xcode", "Daley" in the saves used) |
| +0x0F | level |
| +0x34, +0x36 | max HP, max PP (16-bit, with class and Djinn) |
| +0x38, +0x3A | HP, PP |
| +0x3C, +0x3E, +0x40 | Attack, Defense, Agility (16-bit, as the Status screen shows them) |
| +0x42 | Luck |
| +0x58 | Psynergy, 32 × 32-bit: the Psynergy number in the low 10 bits; 0x4000 = given by an item, 0x8000 = from the class |
| +0xD8 | items, 15 × 16-bit: item number in the low 9 bits; 0x200 = equipped (Psynergy items always are); count - 1 from bit 11 |
| +0xF8 | Djinn held, 4 × 32-bit (Venus, Mercury, Mars, Jupiter), bit n = the element's Djinni n |
| +0x108 | Djinn set, 4 × 32-bit, as above; held and not set = on standby or recovering |
| +0x118 | Djinn held per element (4 bytes), then set per element (4 bytes) |
| +0x124 | EXP (32-bit) |
| +0x129 | class number (names: "Text" below) |
| +0x130 | not 0 = cursed (Garet in the Lv 54 save: his Status screen says Curse; the others read 0 and say Normal) |

Checked on the Status screens: Golden Sun (Lv 54 save) Isaac Lord, Attack 529, Defense 248, Agility 316, Luck 8, EXP
1,651,209; Garet Champion and cursed; Ivan Magister. The Lost Age: Felix Lv 41 Slayer, Attack 558, Defense 317, Agility
307, Luck 6, EXP 471,741 (first save); Isaac Lv 62 Slayer, Attack 630, Defense 315, Agility 384, EXP 2,769,776 (second
save). In battle (Golden Sun, Venus Lighthouse): Willowisp1-3, Lv 25, 209 HP, Attack 279, Defense 87, Agility 121, and a
Recluse, Lv 27, 221 HP, Attack 323, Defense 122, Agility 109.

### Levels (in the ROM)

The EXP each level starts at, 99 × 32-bit per character, characters 0x18C bytes apart in the order above: Golden Sun ROM
0x7A830, The Lost Age 0xB12C8 (Golden Sun's tables 6 and 7 repeat Isaac's). Found by looking for rising runs of 99
numbers; every character in the three GBA saves falls between their level's number and the next one's. The PARTY page
reads the next level's number from the player's ROM.

### Text (in the ROM)

The games keep all text Huffman-coded. The decoder is ARM code the game copies to IWRAM 0x03003EEC (from ROM 0x15430 in
Golden Sun, 0x3843C in The Lost Age); it was disassembled here and is rewritten in `gstext.js`, which explains the format.
Its first two ROM pointers are the tree table and the group table. Strings are numbered; the lists the pack uses start at:

| List | Golden Sun | The Lost Age | Checked with |
|---|---|---|---|
| Items (item n = start + n) | 0x182 | 0x25F | Long Sword 1, Sol Blade 10, Herb 180; the Items screens |
| Psynergy (Psynergy n = start + n) | 0x333 | 0x5A7 | Quake 3, Cure 90, Ragnarok 192 |
| Classes (class n = start + n) | 0x741 | 0xB63 | Lord, Champion, Magister, Paragon, Slayer, Ronin on the Status screens |

The pack decodes the names from the player's own ROM while it runs; no names are stored in the pack.

### Place names (in the ROM)

The name of the area you are in is the one the game's own debug warp menu shows (switched on by writing 1 to 03001F54
in Golden Sun; the menu then opens with B + Start and shows "VT005 · 186 · Venus Lighthouse · 17"). Its code
(Golden Sun 0808B158, The Lost Age 080CA280, both disassembled here) works like this:

| What | Golden Sun | The Lost Age |
|---|---|---|
| Area table, 8 bytes an area; byte 2 (signed) is the area's group | 0809F1A8 | 080F17A8 |
| Place table, 8 bytes an entry until a key of -1: 16-bit key, 16-bit flags, 32-bit name number | 0809DDD8 | 080EF4A4 |
| Names: string (above) = start + name number | 0x99B ("Title screen") | 0xE58 |
| Areas | 201 | 325 |

The first entry that fits gives the name: its key is the area (flag 0x8000) or the area's group (no flag), and its low
15 bits are the entrance or 0x7FFF (any). The entrance is the 16-bit number after the map number (02000402 / 02000422:
17 in the Venus Lighthouse save, as the menu shows). Checked against the menu for areas 181-192 (Venus Lighthouse
Entry, Venus Lighthouse, Lighthouse Aerie, Lemurian ship, Tolbi Spring, Test 0, Test 1), and in The Lost Age on the
two saves: area 139 Yallam (the village on screen) and 308 Anemos Inner Sanctum. The pack reads the names from the
player's ROM while it runs; none are stored in the pack.

Djinn numbers per element: Golden Sun's seven in the game's order (Venus: Flint, Granite, Quartz, Vine, Sap, Ground,
Bane; Mercury: Fizz, Sleet, Mist, Spritz, Hail, Tonic, Dew; Mars: Forge, Fever, Corona, Scorch, Ember, Flash, Torch;
Jupiter: Gust, Breeze, Zephyr, Smog, Kite, Squall, Luff), then The Lost Age's eleven from 7 in the order `data.js`
lists them. All 72 were checked on The Lost Age's Djinn screen; the totals match the file-select screen in every save.
Set and standby: pressing R on a Djinni in The Lost Age's Djinn screen cleared its bit at +0x108 and lowered the set
count at +0x11C.

Psynergy items (checked on the Items and Psynergy screens):

| Item | Number | Gives (Psynergy number) |
|---|---|---|
| Orb of Force, Douse Drop, Frost Jewel, Lifting Gem | 0xC8, 0xC9, 0xCA, 0xCB | Force 0x8E, Douse 0x21, Frost 0x18, Lift 0x8F |
| Halt Gem, Cloak Ball, Carry Stone, Catch Beads | 0xCC, 0xCD, 0xCE, 0xCF | Halt 0x91, Cloak 0x92, Carry 0x93, Catch 0x94 |
| Lash Pebble, Pound Cube | 0xC6, 0xC7 | Lash 0x85, Pound 0x86 |
| Tremor Bit, Scoop Gem, Cyclone Chip | 0xD0, 0xD1, 0xD2 | Tremor 0x87, Scoop 0x88, Cyclone 0x89 |
| Burst Brooch, Grindstone, Hover Jade, Teleport Lapis | 0xD5, 0xD6, 0xD7, 0xD9 | Burst 0x97, Grind 0x98, Hover 0x99, Teleport 0x9C |

Learned field Psynergy the page reads: Reveal 0x90 (Ivan in Golden Sun, Sheba in The Lost Age), Mind Read 0x8D, Sand
0x8B (Felix), Blaze 0x9A (Jenna); Move 0x8C, Retreat 0x95. The page looks at items, not Psynergy, for the items: a
character who already knows the Psynergy (Mia and Frost) doesn't get the item's copy in their list.

Checked in battle: an Orc Captain (Golden Sun, 231 HP, 188 after Ivan's 43 damage) and a Numb Ant (The Lost Age, 101 HP,
0 when beaten); the map number read 0x1FE in both. The summon bits matched the Golden Sun save's Djinn exactly (4 Venus,
4 Mercury, 2 Mars and 3 Jupiter give bits 0-9, 11, 12 and 13), and The Lost Age's first tablet bit was the only one set
in a save just after Indra Cavern (Zagan). The order of the other tablet bits (after `data.js`) is only partly checked:
a save in the Anemos Inner Sanctum lacks bit 28 (Iris, won there) and bits 18-20.

## Golden Sun: Dark Dawn (DS)

| What | Address | Notes |
|---|---|---|
| Party block | found near 0207A000 | 8 bytes of party order (character numbers, 0xFF after the last), then Djinn per element, 4 × 16-bit; coins (32-bit) 12 bytes before. It was at 0207A0F4 in the save first mapped and at 0207A0A8 in the owner's Lv 66 save, so the pack finds it each time (below) |
| Characters | 0207B16C | 0x15C bytes each: Matthew, Karis, Tyrell, Rief, Amiti, Sveta, Eoleo, Himi |

The same addresses were in the 4 MB taken from the owner's DeSmuME save state and in melonDS, so they are not moved
around at run time.

| Offset | What |
|---|---|
| +0x00 | name, 16 UTF-16 characters |
| +0x28 | level |
| +0x4E, +0x50 | max HP, max PP |
| +0x52, +0x54 | HP, PP |
| +0x56, +0x58, +0x5A | Attack, Defense, Agility (16-bit) |
| +0x5C | Luck |
| +0xB0 | items, 15 × 16-bit, as on the GBA (item number in the low 9 bits, 0x200 equipped, count - 1 from bit 11) |
| +0xD4 | Djinn, one byte each in the order the Djinn screen lists them: element × 32 + number, +0x80 when set |
| +0xE0 | how many Djinn the character holds |
| +0x12C | EXP (32-bit) |

Checked on the Status screens of the owner's Lv 66 save (Apollo Sanctum, 218,370 coins): Matthew Lv 66 Slayer, Attack
805, Defense 386, Agility 391, Luck 11, EXP 3,459,288; Karis 517 / 326 / 846 / 39; Tyrell 698 / 405 / 405 / 7; Eoleo
635 / 315 / 556 / 7. The coins are also at 0207DD2C, next to a second copy of the party order.

Finding the party block: the pack looks through 0207A000-0207A3FF for 8 bytes that list each member once (0xFF after the
last) followed by four Djinn counts that add up to the Djinn the characters hold (+0xE0). In the Lv 66 save that matches
one place only, 0207A0A8.

Dark Dawn's text is coded differently and isn't decoded yet, so the PARTY page shows its stats but no item or class names.

Djinn numbers per element are in `data.js` (`ids`); all 72 were read off the Djinn screen, which lists each character's
Djinn in memory order (the three not set, Gust, Swift and Aurora, are the three shown in red).

Psynergy items (Items screen): Gate Card 0xF3, Roc Feather 0xFF, Grip Crystal 0x111, Sand Prince 0x112 (Arid Heat),
Ice Queen 0x114 (Cold Snap), Crush Tusk 0x115. The Slap item was not in the save used, so it is ticked by hand.

Not found yet: enemies in battle (the save is at the end of the game), summon tablets, and the story's own progress
flags. The page leaves those to hand ticks.

## How the story path ticks itself

There is no single "chapter" value in any of the three games that was checked. The MAP page instead marks a place done
when something it lists there is read from the game: a Djinni held, a Psynergy item held or Psynergy learned, someone in
the party, a summon tablet (The Lost Age). A party member or a Psynergy item also marks every earlier place on the main
path (optional places excepted). The last place on the path is only ever ticked by hand.

## Finding more

⚙ → DEBUG: snapshot, do one thing in the game, show changes, repeat; or `tests/probe.c` with `ram FILE` dumps compared
in Python. A Golden Sun or Lost Age save state from the probe loads only after the game has run a few hundred frames.
