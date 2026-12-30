# Castlevania pack: RAM notes

Offsets are the app's (and RetroAchievements'): DS main RAM = address − 0x02000000; GBA EWRAM = 0x08000 + (address − 0x02000000).

Sources: DSVEdit's RAM maps (MIT, LagoLunatic), Nihilspire's Castlevania-PoR-Dual RAM map, the Archipelago
Circle of the Moon client, and the Harmony of Dissonance save editor. Every status address was read in the game with
`out/host/probe` (`tools/build_native.sh host`) on the USA ROMs. The values in the last column were seen there.

| Game | What | Address | Seen |
|---|---|---|---|
| DoS | level, HP/max, MP/max | 020F740C, 020F7410/12, 020F7414/16 | 2, 132 max, 48/88 |
| DoS | worn red / blue soul (index within its type) | 020F7418 / 1A | Skeleton (4), Armor Knight (3) |
| DoS | souls owned: 4-bit counts by soul index, low nibble first | 020F70D0 | Skeleton, Armor Knight, Golem |
| DoS | game state (2 in play) | 020C07E8 | 2 |
| PoR | level, HP/max, MP/max, gold | 02112168, 0211216C/6E, 02112170/72, 021121C4 | 1, 128/128, 80/80, 1500 |
| PoR | game state (2 play, 7 pause), area | 020F6284, 02111785 | 7, 0 |
| OoE | level, HP, MP, hearts (each current/max) | 021002B0, B4/B6, B8/BA, BC/BE | 1, 128/128, 80/80, 50/50 |
| OoE | gold, area, game state | 02100310, 020FFCB9, 021516D0 | 1500, 2 (Ecclesia), 2 |
| OoE | owned items: byte at 021003E8 + id + 1, low nibble count, 0x10 ever owned | 021003E8 | Lizard Tail, Glyph Union, 2 Potions |
| AoS | level, HP, MP, max HP, max MP | 02013279, 0201327A, 7C, 7E, 80 | 1, 320, 80, 320, 80 |
| AoS | red souls: 4-bit counts | 0201331C | Winged Skeleton 1 |
| AoS | game state (4 in play) | 02000010 | 4 |
| HoD | level, HP, MP, max HP, max MP, max hearts, hearts | 0201877C, 0201854E, 50, 02018786, 88, 8A, 94 | 1, 50, 100, 50, 100, 30, 10 |
| HoD | game state (3 in play) | 0200000C | 3 |
| CotM | HP, MP, hearts | 0202562E, 36, 3C | 100, 100, 25 |
| CotM | max HP, max MP, max hearts | 02025632, 3A, 3E | 160, 160, 62 after level was set to 7 (the pause screen recomputes them) |
| CotM | level, EXP | 02025664, 02025668 | poked 7 and 33: the pause screen showed LV 7, EXP 33 |
| CotM | game state (6 in play) | 020045D8 | 6 |
| CotM | the explored map (pack 0.9): one bit a cell, rows of 64 cells (8 bytes), low bit first, 0x100 bytes | 02025440 | the user's 100% save: 862 cells set. Cleared while the pause map was open: map empty, 0.0%; cleared and Nathan walked on: the cell he stood in lit within 3 frames, then the next ones along his way. Drawn 64 wide, the set cells give the shape of the game's map screen. The rooms in gbamap.js are the cells set in that save |
| HoD | the explored map (pack 0.9): 32-bit words, left half (columns 0-31) from 020000C0 (80 words), right half (columns 32-63) from 02000200 (64 words); word q is map row (q+1)/2, bit k column k of its half; odd words Castle A, even words Castle B | 020000C0, 02000200 | the user's 108.1% save: 325 cells in odd words, 404 in even ones; the map pages show Castle A 48.2%, Castle B 59.9% and A+B 108.1% (both over 674). Lit in groups (whole words, then patterns over them) the cells appeared where the pair rule puts them on each castle's page |
| AoS | the explored map (pack 0.9): as HoD, left half 80 words from 020000C0, right half 72 words from 02000200; the even words are the map (the odd ones are not counted) | 020000C0, 02000200 | the user's 100.0% save: 845 cells in even words. Even words cleared: 0.3%; odd words cleared: still 100.0%. The map screen does not draw in this GBA core on the computer, so the shape was checked against the percentage only |
| PoR | the explored map (pack 0.10): 2 bits a cell, cell n in bits 2·(n mod 4); the low bit draws the room, both bits fill it in; either bit counts for the area's percentage. The map pages are built when a file is loaded, not when the bits change | 02111794-0211196D | the user's save: all bits 0x55 → every room drawn grey, 0xAA → none drawn, 100.0% both; cleared and saved at a statue, then loaded: only the save room (cell 28) lit, 0.2% (1 of 494). An area with no bit set gets no map page |
| PoR | (pormap.js) which cell number is where: each area's cells in reading order from a first number (Dracula's Castle 4, Nation of Fools 504 ... Nest of Evil 1768; 1842 cells in 10 areas) | eleven patterns (bit k of each cell's number, high bits all set so every page shows), each written into RAM, saved at the statue and loaded again; the ten map pages read 4 x 4 pixels a cell. In every area the numbers run in reading order without a gap |

From the sources and not yet seen changing in a game: the boss flags, quest and villager states, PoR skills, OoE
glyphs past the first ones, AoS blue/yellow/ability souls, HoD relics, spell books, whip and furniture bits, CotM cards
and magic items. Name lists come from each game's own text table (names.js, written by a script from RAM and ROM).

The GBA maps' room lists (gbamap.js, pack 0.9) were made from the users' own 100% saves with a script: the cells
set there, written as runs per row. Not found: where the hero is on any of the three maps (for Circle of the Moon a
walk from cleared bits lit one cell per room, but no byte followed those cells), so the MAP page marks the room last
entered instead, as for Order of Ecclesia.

Portrait of Ruin's save file holds the slots at 0x2000, 0x3800, 0x5000 ... (0x1800 apiece; the map bits at the
slot's start) and 20-byte check values from 0xE000 that the game tests: a slot changed in the file reads as NO DATA,
so the map patterns were written through the game's own save instead.

### Order of Ecclesia with the user's ROM and save (pack 0.7)
The user's save: a cleared file in the last area, level 1, 7:58:39, every villager and the Enemies guide at 100%.

| Address | What | How checked |
| --- | --- | --- |
| 021516D0 | game mode: 0 starting up, 2 title screen, 3 and 4 the file menus, 1 in play, 3 the pause menu | read on each screen; 021516D8 tells the pause menu (3) from the file menu (0) and the title (0B). Pack 0.1 saw 2 in play early in a new game, so the page takes 2 too, except on the title |
| 02100344 + n/8 | the Enemies guide (pause menu, Guides): bit n is entry n + 1, 121 entries | bits 0 and 9 cleared: entries 001 (Bat) and 010 (Une) read ??? and the guide's rate fell from 100% to 98.34% (119/121) |
| 021005F0 | quests, a nibble each, low nibble first: bit 0 done, bit 2 ready to hand in, bit 1 taken | the Villagers page lists each villager's quests: Abram's four poked to 2, 4, 6, 0 showed a yellow mark, a green mark, a green mark and ???; 1 and 3 (and the save's 5 and 7) show the blue mark of a finished quest, and the game turned a poked 1 into 3. The save reads 35 of 36 done, as the pages show |

| 02100144 + n/4 | the explored map (pack 0.8): 2 bits a cell, cell n in bits 2·(n mod 4); the low bit puts the room on the map (an outline), both bits fill it in; the area's percentage counts a cell with either bit | cleared: every map page empty at 0.0%; set: 100.0%; cells 0-31 set: Dracula's Castle showed its top rows at 6.4% (32 of 500); cleared and Shanoa walked into Dracula's chamber: cell 1 lit (bits 2 and 3) |
| (ooemap.js) | which cell number is where: each area's cells are numbered in reading order on its map page, from a first number per area (Dracula's Castle 0, Ecclesia 520 ... Monastery 1384; 1355 cells in 18 areas) | the bits were set to twelve binary patterns (bit k of each cell's number, and the opposite) and every map page read on the lower screen, 4 x 4 pixels a cell: each cell's number came out of which patterns lit it. In all 18 areas the numbers run in reading order without a gap; every cell is set in the cleared save |

The quest states the 0.6 page used (7 done, 3 ready, 1 taken) were wrong; pack 0.7 uses the bits above. The Enemies
names are written by hand from the game's guide screens. The area names in ooemap.js are typed from the titles of the
map pages. Not found: where Shanoa is on the map (a single walk next to Dracula's chamber gave no byte that follows the
cell), so the MAP page marks the room last entered instead: the cell whose bits were last seen to light up.

## Order of Ecclesia and melonDS's made-up firmware

With no firmware.bin, libretro's melonDS made up a firmware whose Wi-Fi calibration block was blank (all 0xFF, bad
CRC). OoE stopped after its intro: a Wi-Fi icon on the top screen, a black lower screen, no input taken. melonDS
0.9.5 fills that block, the user settings and the access-point slots. `native/melonds_patch.py` puts its code in.
Afterwards OoE reached the name screen and played.

## The classic games (classic.js)

Mapped with `tests/probe.c` on the USA releases. Every address below was checked against the game's own screen: the HUD,
the status screen or the STAGE card. A value was poked and the screen redrawn, or a real pickup, hit or death in
the game moved it. Offsets are the app's: NES CPU RAM 0x000-0x7FF, SNES WRAM from 7E0000.

### Castlevania (NES, USA Rev 1; CRC32 B668C7FC)
| Offset | What | How checked |
| --- | --- | --- |
| 0045 | life, 0-64 (the bar is 16 steps of 4) | a hit took 16 |
| 0071 | hearts (decimal) | 5 → 10 on whipping candles, as the HUD |
| 002A | lives; the HUD shows one less | a death took one, the HUD went 03 → 02 |
| 0042-0043 | time, BCD (0299) | a poke ran the timer out |
| 0028 | stage, 0-18 (0 is the gate before stage 1; the HUD shows at least 01) | poked 5 + a death: STAGE 05 |
| 015B | sub-weapon: 08 dagger, 09 cross, 0B holy water, 0D axe, 0F stopwatch | each value drawn in the HUD box; the dagger also by a pickup |
| 0070 | whip: 0 leather, 1 short chain, 2 long chain | each value whipped and seen |

### Castlevania II: Simon's Quest (NES, USA; C471E42D)
A scan poked every RAM byte with FF and compared the status screen (START) with the unpoked one. These are the
bytes that changed it:
| Offset | What |
| --- | --- |
| 0048-0049 | hearts, BCD |
| 0046-0047 | experience, BCD |
| 008B | level |
| 0083 / 0086 / 0085 | day count / hour / minute (BCD) |
| 0082 | 1 at night (the palette turned at 18:00; 0086 read 0x18) |
| 0434 | whip: 0 leather, 1 thorn, 2 chain, 3 morning star, 4 flame (the name on the status screen) |
| 004A | weapons, bit 0-6: dagger, silver knife, golden knife, holy water, diamond, sacred flame, oak stake |
| 0091 | bit 0-4: Dracula's rib, heart, eyeball, nail, ring; bits 5-6: the crystal (1 white, 2 blue, 3 red) |
| 0092 | bit 0 silk bag, 1 magic cross, 2 laurels, 3 garlic; 004C / 004D the laurel / garlic counts |
Life is not mapped yet.

### Castlevania III: Dracula's Curse (NES, USA; ED2465BE)
| Offset | What | How checked |
| --- | --- | --- |
| 003C | life, 0-64 | HUD bar |
| 0084 | hearts, BCD | 5 → 10 on candles |
| 0035 | lives (as the HUD) | a death: 02 → 01 |
| 007E-007F | time, BCD | |
| 0032 | block - 1 | poked + a game over and continue: BLK 3-, 2-, 4-, 5- |
| 0039 / 003A | the two character slots: 0 Trevor, 1 Sypha, 2 Grant, 3 Alucard; 003A FF = no partner | the HUD portrait follows 003A |
| 003B | the slot in play (SELECT flips it: the game's code `LDA $3B / EOR #1 / STA $3B`) | |
| 0085 / 0086 | sub-weapon of slot 0 / 1: 1 axe, 2 cross, 3 dagger, 4 holy water, 5-7 Sypha's fire, ice and lightning, 8-A Grant's dagger, axe, holy water, B stopwatch | each drawn in the HUD box |
| 008E | Trevor's whip: 0 leather, 1 chain, 2 morning star | each whipped and seen |
Which number is which partner comes from the game's code: the checks for 2 move the player against walls (Grant
climbs), the checks for 3 set the bat state (Alucard). This matches the order of the cast in the ending credits and
the hooded portrait shown for 1.

### Super Castlevania IV (SNES, USA; header SUPER CASTLEVANIA 4)
| Offset | What | How checked |
| --- | --- | --- |
| 13F4 | life, 0-16 (13F6 the enemy's) | HUD bar |
| 13F2 | hearts, BCD | poked, and 5 → 6 → 11 on candles |
| 007C | lives; the HUD shows one less | a death: P=04 → 03 |
| 13F0-13F1 | time, BCD | |
| 008E | sub-weapon: 1 dagger, 2 axe, 3 holy water, 4 cross, 5 stopwatch | each drawn in the HUD box; the dagger also by a pickup |
| 0092 | whip: 0 leather, 1 chain, 2 morning star (longer) | a pickup moved it 0 → 1; 2 whipped and seen |
| 0086 | stage index; classic.js lists the BLOCK the HUD shows for each (1-1 to B-4) | every index 00-43 poked + a death, the HUD read |

### Castlevania: Dracula X (SNES, USA; header CASTLEVANIA DRACULA X)
| Offset | What | How checked |
| --- | --- | --- |
| 00A8 / 00AA | life / its maximum (16-bit, 64) | HUD bar |
| 00A2 | hearts, BCD | HUD |
| 009E | lives | pause screen; a death: 02 → 01 |
| 00A4 | sub-weapon: 1 axe, 2 cross, 3 holy water, 4 dagger, 5 bible, 6 key | each drawn in the HUD |
| 0078 | stage: 0-6 Stage 1-7, 7 Stage 4', 8-9 Stage 5' | poked + a game over and continue: the STAGE card |

### Castlevania: Bloodlines (Genesis, USA; serial GM T-95076-00)
Offsets into work RAM (FF0000), in the 68000's byte order. The app had to set clownmdemu to an American console
(`clownmdemu_overseas_region`, `clownmdemu_tv_standard` in native/l2core.c): as a Japanese one, this region-locked game
stops at the Konami logo. native/clownmdemu_patch.py redraws the palette after a save state is loaded (it stayed black).

| Offset | What | How checked |
| --- | --- | --- |
| 9C11 | life (80 full; a hit takes 8) | real hits: 80 → 72 → 64 ...; a poke to 8 and one more hit: a death |
| FB0E | gems (the hearts of this game), BCD; FB0F is a copy | real candles 0 → 1; poked 09 + one gem: the HUD shows 10 |
| FB2F | lives (REST) | a death: 02 → 01 |
| 9C1F | sub-weapon: 1 holy water, 2 axe, 3 boomerang | each poked and drawn in the HUD box; thrown with UP + attack |
| FB09 | hero: 0 John Morris, 1 Eric Lecarde | a new game with each, picked on the start screen |
| 90ED | stage less one | the game's code writes it from the high digit of the area's label; eight areas poked, the HUD read |
| FA53 / FA55 | the HUD's tiles for the area number after the dash (tile 1 = digit 0, tile 0 = blank) | the same eight areas |

Not mapped: the weapon's power level (a poke scan of the attack found no byte for it).

### The Castlevania Adventure (Game Boy, USA; header CASTLEVANIA ADVE, checksum 6858)
Game Boy offsets are the CPU's addresses (C000 is work RAM).

| Offset | What | How checked |
| --- | --- | --- |
| C519 | life (10 full) | poked 4: the bar showed 4, then 3 after a hit |
| C040 | lives (REST) | a death: 02 → 01 |
| C041 | stage number | poked 2, 3, 4: the STAGE card showed 02, 03, 04 |
| C436 / C437 | time left: seconds / minutes, BCD | the HUD clock |
| C51C | whip: 0 leather, 1 chain | poked: the chain whip is longer, with a ball at the end |

Not mapped: the score.

### Castlevania II: Belmont's Revenge (Game Boy, USA and Europe; header CASTLEVANIA2 BEL, checksum 31E8)
| Offset | What | How checked |
| --- | --- | --- |
| CC80-CC81 | time left, BCD | the HUD clock |
| CC87 / CC88 | hearts: the HUD's digit tiles, units / tens (tile 4 is the digit 0) | poke scan with a pause and unpause to redraw the HUD |

Not mapped: life and the stage (the probe could not drive the castle select).

### Castlevania Legends (Game Boy, USA and Europe; header CASTLEVANIA, checksum 66F5)
| Offset | What | How checked |
| --- | --- | --- |
| C753 | hearts, BCD | real pickups 0 → 1 → 2; poked 09 + two hearts: the HUD shows 11 |
| C750-C751 | time left, BCD | the HUD clock |

Not mapped: life, lives, the soul weapon and the stage.

### Castlevania Chronicles (PS1, USA; serial SLUS-01384), Original Mode
Offsets into main RAM (80000000).

| Offset | What | How checked |
| --- | --- | --- |
| 592E8 | life (16 full) | poke scan: the PLAYER bar |
| 5A838 | hearts | real candles 5 → 10 → 15 |
| 59292 | lives (P-) | poked 5: the HUD shows P-05 |
| 59290 | time left (16-bit) | follows the HUD clock (393 ... 379) |
| 5926C | stage | poke scan: the STAGE number |

Not mapped: the sub-weapon (none was in reach in stage 1), Arrange Mode.
PS1 games found no memory card before this release: native/l2core.c now sets PCSX ReARMed's `pcsx_rearmed_memcard1`.

### Castlevania: Symphony of the Night (PS1, USA; serial SLUS-00067)
Offsets into main RAM (80000000). The probe played Richter's prologue to Alucard's start (Richter's life at 97BA0 and
Dracula's at 76ED6 and then 77282 were found on the way, and poked to get through the fight).

| Offset | What | How checked |
| --- | --- | --- |
| 97BA0 ... 97BB4 | HP, max HP, hearts, max hearts, MP, max MP (32-bit each) | the menu: 70/70, 10/50, 20/20; HP poked to 5: the bar |
| 97BB8 ... 97BC4 | STR, CON, INT, LCK | the menu: 7, 6, 6, 6 |
| 97BC8 ... 97BD4 | the bonuses from equipment to the same four | the menu: STR 7+4, CON 6+10 |
| 97BE8 / 97BEC / 97BF0 | level, EXP, gold | poked: the menu showed them (EXP 1234 levelled Alucard up) |
| 3C760 | rooms seen (the menu's ROOMS) | walking from room to room: 1 → 2 → 3, the menu showed 3 |
| 3C760 / 942 | the file screen's percentage (pack 0.7) | the user's card: Alucard 1890 rooms → 200.6%, Richter 1837 → 195.0%, as the file screen shows |
| 974A0 | the area (stage) Alucard is in; 32 and up is the inverted castle (pack 0.7) | 31 in every dump of Richter's prologue, 65 at Alucard's first castle entrance, 32 in the inverted Black Marble Gallery and the room beyond (the save there records place 32). Poked to 0 there, the next room counted two new rooms (1890 → 1892): the game marks the map of the stage this byte names. Names: the file screen, with its place byte (1BC958) poked to each value 0-47: 0 Marble Gallery ... 12 Alchemy Laboratory, 32 Black Marble Gallery ... 44 Necromancy Laboratory (8, 13-31, 40, 45-47 blank) |
| 97C00 ... 97C18 | equipment: right hand, left hand, head, body, cloak, two accessories (32-bit IDs) | every ID poked in and its name read off the Equip screen: hands 0-168, the rest 0-89 |
| 97964 + n | relic n owned (1 or 3: owned, 3 is turned on) | each byte poked: the Relics screen showed that relic; 23 and 24 never show |
| 9798A + n | how many of hand item n are carried (n 0-168, the same IDs as the right hand; pack 0.6) | Potion (159) poked to 7: the Equip menu's hand list showed Potion 7; Orange (29) poked to 3: page 3 of the list showed it ×3 |
| 97A33 + n | how many of armour piece n are carried (n 0-89, the head/body/cloak/accessory IDs) | Cloth tunic poked to 2: the body list showed 2; taking off the Alucard mail made its count 1, so pieces being worn are not counted |
| 97A8D, 97B36 | the order the menu lists hand items (169 bytes) and armour (90 bytes) in | changes when an item is picked up; not read by the page |
| 6BA04 + 16·r + c/4 | the explored map (pack 0.8): 2 bits a cell, the leftmost of a byte's four cells in its high bits; bit 0 is set when a room is entered. Rows of 64 cells; the castle's 47 rows start at row 28 and the inverted castle's at row 99, both in columns 2-61, the inverted one stored upside down as the game draws it | the user's 200.6% card: 942 cells in the castle's block and 948 in the inverted one (the ROOMS count is 1891); every map row cleared and Alucard walked on: the cell he stood in lit (column 32, row 36), then the one to its left, then the one below. In early dumps 1, 2, 4 and 5 rooms seen lit 1, 2, 4 and 5 cells along the castle entrance. Cells read 1 or 3; the page draws both as explored |
| 9791C / 97920 | the map cell Alucard is in: column, then row in the block's own numbering (castle rows 5-51, inverted rows 12-58; pack 0.8) | in every dump from the prologue's end to the inverted castle (26 of them) the cell at that column and row was lit; moving one room left and one down changed them by one |

The "empty" entries (hand 0; armour 0, 26, 48, 57) always read 1, and the page skips them.

Looked at but not mapped:
- What a cell's second bit (value 3) means: the castle has 553 cells at 3 and 389 at 1 on the 200% card, the inverted
  castle only 1s. The page draws both alike.
- The familiars' levels.
