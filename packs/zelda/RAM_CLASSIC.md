# The Legend of Zelda, Zelda II (NES) and A Link to the Past (SNES, GBA): memory

Found with `tests/probe.c` in a new file of each game (USA ROMs): a byte was poked and the item screen, the status bar
or the pause screen was watched for the change (`out/host/poke_scan` for the first sweep, then one poke at a time).
Nothing here comes from another map. NES offsets are CPU addresses; SNES offsets are work RAM offsets (7E0000 = 0).

## The Legend of Zelda (NES, PRG0 and PRG1)

| Address | What | How it was checked |
|---|---|---|
| 0010 | level you are in, 0 = overworld, 1-9 | became 1 on walking into Level 1 |
| 0012 | game mode: 5 while playing; 0, 1, 0E, 0F title, file select, register, elimination | read on each screen |
| 00EB | room: overworld row × 16 + column, or the room in a level | changed with each screen walked |
| 0657 | sword: 1 wooden, 2 white, 3 magical | A box on the status bar |
| 0658 | bombs | status bar count |
| 0659 | arrows: 1 wooden, 2 silver | item screen |
| 065A | bow | item screen |
| 065B | candle: 1 blue, 2 red | item screen |
| 065C | recorder | item screen |
| 065D | food | item screen |
| 065E | potion: 1 blue, 2 red | item screen |
| 065F | magical rod | item screen |
| 0660 | raft · 0661 book of magic · 0663 stepladder · 0664 magical key · 0665 power bracelet | item screen (top row) |
| 0662 | ring: 1 blue, 2 red | item screen, and Link's colour |
| 0666 | letter | item screen |
| 0667 | compass, one bit per level 1-8 (bit 0 = level 1) | the dot on the level map, and COMPASS on the item screen |
| 0668 | map, one bit per level 1-8 | MAP on the item screen in that level |
| 0669 / 066A | compass / map of level 9 | item screen in level 9 |
| 066D | rupees | status bar |
| 066E | keys (shared by every level) | status bar |
| 066F | high nibble: heart containers − 1; low nibble: full hearts − 1 | 52 shows six containers and three hearts, F4 sixteen and five |
| 0670 | the partial heart: 0 empty, 01-7F half, 80-FF full | the last heart on the bar |
| 0671 | Triforce pieces, one bit per level 1-8 | the Triforce on the item screen |
| 0674 / 0675 | boomerang / magical boomerang | item screen |
| 0676 | magical shield | Link's shield sprite |
| 067C | bomb capacity (8 at the start) | value in a new file |

## Zelda II: The Adventure of Link (NES)

| Address | What | How it was checked |
|---|---|---|
| 0770-0771 | experience for the next level (high, low) | NEXT on the status bar |
| 0773 / 0774 | magic / life (32 for each container) | the two bars |
| 0775-0776 | experience (high, low) | status bar |
| 0777 / 0778 / 0779 | attack, magic and life levels | status bar, the level-up window |
| 077B-0782 | spells: Shield, Jump, Life, Fairy, Fire, Reflect, Spell, Thunder | the spell list on the pause screen |
| 0783 / 0784 | magic containers / heart containers (4 at the start) | the bar length on the status bar |
| 0785-078C | candle, handy glove, raft, boots, flute, cross, hammer, magic key | the item row of the pause screen |
| 0793 | keys | pause screen |
| 0794 | crystals still to place (6 at the start) | pause screen |

Which palaces have their crystal is not read: the page counts the crystals placed (6 − 0794).

## A Link to the Past (SNES)

| Offset | What | How it was checked |
|---|---|---|
| 0010 | game module: 7 indoors, 9 overworld, 14 attract mode | read in each |
| 001B | 1 indoors | read in Link's house and outside |
| 040C | dungeon number × 2, FF outside a dungeon | set by hand, the pause screen shows that dungeon's items |
| F340 | bow: 1-2 bow, 3-4 with silver arrows | item menu |
| F341 | boomerang: 1 blue, 2 red | item menu |
| F342 hookshot · F343 bombs · F345 fire rod · F346 ice rod · F347 Bombos · F348 Ether · F349 Quake · F34A lamp · F34B hammer · F34D net · F34E Book of Mudora · F350 Cane of Somaria · F351 Cane of Byrna · F352 cape | | item menu, one at a time |
| F344 | 1 mushroom, 2 magic powder | item menu |
| F34C | 1 shovel, 2-3 flute | item menu |
| F353 | 1 map scroll, 2 magic mirror | item menu |
| F354 | gloves: 1 power glove, 2 titan's mitt | the LIFT level on the pause screen |
| F355 boots · F356 flippers · F357 moon pearl | | the equipment box |
| F359 / F35A / F35B | sword / shield / mail | the equipment box |
| F35C-F35F | bottles: 2 empty, 3 red potion, 4 green, 5 blue, 6 fairy, 7 bee, 8 good bee | the bottle menu |
| F360-F361 | rupees (the bar counts up to this) | status bar |
| F364-F365 · F366-F367 · F368-F369 | compass · big key · map: dungeon k is bit 15 − k of (second byte × 256 + first) | each of the 14 dungeon numbers set in 040C with each of the 16 bits: one bit draws the map |
| F36B | pieces of heart toward the next container (0-3) | the quarter heart on the pause screen |
| F36C / F36D | heart containers × 8 / life in eighths of a heart | life bar |
| F36E | magic (80 = full) | magic meter |
| F36F | keys in the dungeon you are in (FF none) | status bar |
| F374 | pendants: bit 0 wisdom (red), 1 power (blue), 2 courage (green) | the pendant box |
| F377 | arrows | status bar |
| F37A | crystals, one bit each | the crystal box |
| F37B | magic use: 1 half, 2 quarter | the 1/2 sign on the magic meter |
| F37C + k | small keys kept for dungeon k | — (the current dungeon's are in F36F) |
| F3CA | 40 in the Dark World | — |

The dungeon numbers: 0 and 1 Hyrule Castle, 2 Eastern Palace, 3 Desert Palace, 4 Castle Tower, 5 Swamp Palace, 6 Palace
of Darkness, 7 Misery Mire, 8 Skull Woods, 9 Ice Palace, 10 Tower of Hera, 11 Thieves' Town, 12 Turtle Rock, 13 Ganon's
Tower. Which crystal bit belongs to which dungeon was not checked (no save past the Light World was at hand), so the
page counts the crystals and ticks only the pendant dungeons.

## A Link to the Past & Four Swords (GBA, USA `AZLE`)

GBA offsets as in `docs/TEMPLATE.md`: 0x00000-0x07FFF IWRAM (03000000), 0x08000 on EWRAM (02000000).

| Offset | What | How it was checked |
|---|---|---|
| A320-A36F | the SNES save block F340-F38F, same order and meaning (F340 → A320, F36C → A34C, F360 → A340) | a new file reads 18 18 at A34C (three hearts); bow, boomerang, bombs, glove, sword, shield, mail, rupees, arrows and hearts poked at the SNES offsets − 0xC820 show on the item screen and the status bar |
| 2BDC | game mode, as SNES 0010: 07 indoors, 09 outdoors, 0E with a text box open, 00 in the menus | read in Link's house, outside it and in the opening text |
| 2BE2 | 1 indoors, 0 outdoors | read in Link's house and outside |

The dungeon number (SNES 040C) was not found: walking from Link's house to Hyrule Castle with scripted button presses
was not managed, so the page does not say which dungeon Link is in (map, compass, big key and kept keys still read from
the save block). The probe's save states for this core only load in the process that saved them, so each check replays
the game from power-on.

## The Minish Cap (GBA, USA `BZME`)

Checked with a save from just before Dark Hyrule Castle (all four Elements, 136 figurines), loaded in the app's GBA
emulator (mGBA). The file being played is a block from AAC0 (EWRAM 02002AC0); on the title and file screens it is all
zeros. Items, equipment and quest things are 2-bit fields from AB30: item n is byte AB30 + n/4, bits (n mod 4) × 2,
1 when you have it; when an item is upgraded the game clears the old one (Bombs → Remote Bombs, Boomerang → Magical
Boomerang), except the swords, which all stay set.

| Offset | What | How it was checked |
|---|---|---|
| AAC0 | the file name, 6 bytes | reads "Memory", as on the file screen; zeros before a file is chosen |
| AAE9 | Pieces of Heart toward the next container (0-3) | poked 2: the Quest Status screen shows 2/4 |
| AAEA, AAEB | life and most life, eighths of a heart (A0 = 20 hearts) | poked 7A: 15¼ hearts on the status bar; 02 in AAEB empties the bar |
| AAEC, AAED | bombs, arrows | poked: the counts on the Items screen follow |
| AB00-AB01 | rupees | poked: the status bar counter runs to the new value |
| AB02-AB03 | Mysterious Shells | poked 42 and 299: shown on the Quest Status screen (in the Carlov Medal's place once that is cleared) |
| AB0E-AB1F | figurines: bits 1-136 (bit n is byte AB0E + n/8, bit n mod 8) | all 136 set in this save, which has the Carlov Medal (given for the whole set); no other 136-bit field in the file |
| AB30 + ids 9-14 | swords: 9 Smith's Sword, 10 White Sword, 11 two Elements, 12 three Elements, 14 Four Sword (setting 13 shows "..." as the sword's name) | cleared one by one: the Items screen names the next sword down |
| ids 15-39 | 15 Bombs, 16 Remote Bombs, 17 Bow, 18 Light Arrow, 19 Boomerang, 20 Magical Boomerang, 21 Small Shield, 22 Mirror Shield, 23 Flame Lantern, 25 Gust Jar, 26 Cane of Pacci, 27 Mole Mitts, 28 Roc's Cape, 29 Pegasus Boots, 31 Ocarina of Wind, 36-39 the four bottles | each cleared or set: the slot empties or changes, and the cursor names it |
| ids 69, 70 | Tingle Trophy, Carlov Medal | cleared: the Kinstone Bag and the Mysterious Shells take their places |
| ids 72-75 | Earth, Fire, Water and Wind Elements | each cleared: one empties, and the cursor names the other three |
| ids 76-78 | Grip Ring, Power Bracelets, Flippers | each cleared: that one empties |
| ids 80-87 | the eight Tiger Scrolls | each cleared: the count drops from 8 to 7 |
| AB58-AB6A, AB6B-AB7D | the Kinstone Bag: up to 19 piece types, and each one's count 0x13 bytes on | poked a count: the Kinstone Pieces screen shows it; poked a type into a free entry with a count: a new piece appears |

Kinstone piece types: 65-6D gold, 6E-70 red, 71-72 blue, 73-75 green (each type set in turn into the first entry and
the screen's piece read); 63, 64 and 76-78 show nothing. The page names the pieces by colour and number, not by the
shape's name. Not found: the dungeons' maps, compasses and keys (the save is past every dungeon but the last, and
the overworld walk to one was not managed with scripted presses), which fusions are done, and what is in each
bottle. Ids 8, 24 and 30 are left alone (setting 24 hangs the menu).
