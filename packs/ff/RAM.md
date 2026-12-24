# Final Fantasy pack: memory notes

All nine games are read live (`live.js`); what is not read stays a checklist ticked by hand.

The addresses below were mapped for this pack with `tests/probe.c` on the USA ROMs (Rev 1 for the SNES games): write a value with
`poke`, open the game's own menu, and read what it shows. Nothing was copied from other notes or the ROM; some fan notes
listed similar addresses as leads, and the probe confirmed them. Offsets are into work RAM (SNES 7E0000 = 0), the NES
CPU's address space, or GBA IWRAM 0-7FFF and EWRAM from 8000, like everywhere else in this repo. GBA games were checked
with save files of the user's own (IV, V, VI Advance and Tactics Advance) or a new game (Dawn of Souls).

## Final Fantasy II (SNES, USA Rev 1): header `FINAL FANTASY 2`, LoROM

Checked in Baron Castle with the field menu (main menu and Item screen).

| Offset | What | How it was checked |
|---|---|---|
| `1000`-`113F` | Party: 5 slots of 0x40 bytes, slot 0 first. Empty slot: byte +00 is 0 | Kain written into slot 2 showed in the menu |
| +00 | Character, low 6 bits (the top two bits changed nothing on screen): 1 Cecil, 2 Kain, 3 Rydia, 4 Tellah, 5 Edward, 6 Rosa, 7 Yang, 8 Palom, 9 Porom, 10 Tellah, 11 Cecil (Paladin), 12 Tellah, 13 Yang, 14 Cid, 15 Kain, 16 Rosa, 17 Rydia (adult), 18 Edge, 19 FuSoYa, 20 Kain, 21 Golbez, 22 Anna | each value written, the name read in the menu |
| +01 | Job, low 4 bits: 0 Dark Knight, 1 Dragoon, 2 Caller, 3 Sage, 4 Bard, 5 White Wizard, 6 Karate, 7 Black Wizard, 8 White Wizard (Porom), 9 Paladin, 10 Chief, 11 Caller (adult), 12 Ninja, 13 Lunar | each value written, the job and portrait read |
| +02 | Level | 42 written, 42 shown |
| +07, +09 | HP, most HP (u16) | 100 written, 100 shown |
| +0B, +0D | MP, most MP (u16) | as HP |
| `1440`-`149F` | Bag: 48 pairs of [item, count] | items written, names read on the Item screen |
| `16A0` | Gil, 3 bytes little-endian | 12345 written, 12345 GP shown |

Story items read by the pack (item number: name on the Item screen): F0 SandRuby, EF Baron (key), F4 TwinHarp,
F1 Earth (crystal), F2 Magma (key), F3 Luca (key), F5 Darkness (crystal), F6 Rat (tail), F7 Adamant, F9 Pink (tail),
F8 Pan, FA Tower (key), C8 Crystal, EB Carrot, EC Pass, ED Whistle, EE Package. All 17 were put in the bag at once and
read back in order. Spoon and Legend Sword are equipment and stay ticked by hand, like the summons and ships.

## Final Fantasy III (SNES, USA Rev 1): header `FINAL FANTASY 3`, HiROM

Checked in Narshe at the start (Terra, Wedge, Vicks) with the main menu, the Item screen and the Espers screen.

| Offset | What | How it was checked |
|---|---|---|
| `1600`-`184F` | Characters: 16 records of 37 bytes, Terra first; 14 and 15 are the guests (Wedge, Vicks at the start) | levels and HP found by value, then written |
| +00 | Actor; `FF` when the character has not been met | records 1-13 are `FF` at the start |
| +02 | Name, 6 letters in the game's text (A-Z from 0x80, a-z from 0x9A, 0-9 from 0xB4, `FF` ends it) | letters written, shown in the menu |
| +08 | Level | 42 written, 42 shown |
| +09, +0B | HP, most HP (u16) | the three start values (63, 68, 70) found here |
| +0D, +0F | MP, most MP (u16) | Terra's 24 |
| `1850`-`185F` | Party position of each character (changing it moves or hides them in the menu); not read by the pack | |
| `1860` | Gil, 3 bytes little-endian | 12345 written, 12345 GP shown |
| `1869`-`1968` | Bag: 256 item numbers (`FF` empty) | items written, names read on the Item screen |
| `1969`-`1A68` | Their counts, same order | 5 and 7 written, shown |
| `1A69`-`1A6C` | Espers, one bit each from bit 0 of `1A69`: Ramuh, Ifrit, Shiva, Siren, Terrato, Shoat, Maduin, Bismark, Stray, Palidor, Tritoch, Odin, Raiden, Bahamut, Alexandr, Crusader, Ragnarok, Kirin, ZoneSeek, Carbunkl, Phantom, Sraphim, Golem, Unicorn, Fenrir, Starlet, Phoenix | each of the 27 bits set on its own (and all with one cleared), the esper read on the Espers screen |

## Final Fantasy Mystic Quest (SNES, USA Rev 1): header `FF MYSTIC QUEST`, LoROM

Checked in Level Forest after the Behemoth, with the HUD, the Status screen and the Item screen.

| Offset | What | How it was checked |
|---|---|---|
| `1000` | Benjamin: +00 name, 16 letters (A-Z from 0x9A, a-z from 0xB4, 0-9 from 0x90, `FF` space, 03 or 0 ends), +10 level, +11 experience (3 bytes), +14 life, +16 most life | letters and level written, shown in the HUD |
| `1080` | The partner, same layout; level byte `FF` when there is none | a partner named "C", level 7, written: the HUD showed them |
| `0E84` | GP, 3 bytes | 12345 written, shown on the Status screen |
| `0EA6`-`0EA7` | Key items, one bit each, most significant first: Elixir, Tree Wither, Wakewater, Venus Key, Multi-Key, Mask, Magic Mirror, Thunder Rock, Captain's Cap, Libra Crest, Gemini Crest, Mobius Crest, then the coins Sand, River, Sun, Sky | each bit set on its own, the name read under the cursor on the Item screen |

Not read: the crystals and weapons (ticked by hand).

## Final Fantasy (NES, USA)

Checked on the world map near Coneria with the menu, the Status screen and the Item screen.

| Offset | What | How it was checked |
|---|---|---|
| `6100`-`61FF` | Four characters of 0x40 bytes | |
| +00 | Class: 0 Fighter, 1 Thief, 2 Black Belt, 3 Red Mage, 4 White Mage, 5 Black Mage, 6 Knight, 7 Ninja, 8 Master, 9 Red Wizard, 10 White Wizard, 11 Black Wizard | each written, read on the Status screen |
| +01 | Status: bit 0 dead, bit 1 stone | written, shown in the menu |
| +02 | Name, 4 letters (0-9 from 0x80, A-Z from 0x8A, a-z from 0xA4, `FF` space) | written, shown |
| +0A, +0C | HP, most HP (u16) | written, shown |
| +26 | Level minus 1 | 12 written, Lv 13 shown |
| `601C` | Gil, 3 bytes | 12345 written, shown |
| `6021`-`6031` | Story items, one byte each, in the pack's order (Lute ... Canoe) | each set, read on the Item screen |
| `6032`-`6035` | The four orbs (non-zero: lit) | each lights one orb on the menu; the menu draws them alike, so the page shows only how many |

## Final Fantasy I & II: Dawn of Souls (GBA, USA)

Names in both games are full-width letters, two bytes each: 0x82, then A-Z from 0x60 and a-z from 0x81; 0 ends.
Checked with a new game of each, the party named by the game.

| Offset | What | How it was checked |
|---|---|---|
| `A6C8` | Final Fantasy: four characters of 0x48 bytes; from the name at +04: +0D class, +0F level, +14 HP, +16 most HP, +18 MP, +1A most MP | classes 0-11 written (Warrior, Thief, Monk, Red Mage, White Mage, Black Mage, Knight, Ninja, Master, Red Wizard, White Wizard, Black Wizard), level 42 written: all shown in the menu |
| `AAB4` | Final Fantasy: gil (u32) | 12345 written, shown |
| `9F30` | Final Fantasy II: four characters of 0x80 bytes; from the name at +02: +10 HP, +12 most HP, +14 MP, +16 most MP; no name: empty slot | most HP 99 and most MP 7 written, shown |
| `A134` | Final Fantasy II: gil (u32) | 12345 written, shown |

The reader tries Final Fantasy first, then Final Fantasy II, and says which one is running; the page shows the party
under that game's tab.

## Final Fantasy IV Advance (GBA, USA)

Checked with a save in the Lunar Subterrane (five characters at level 99) and with a new game.

| Offset | What | How it was checked |
|---|---|---|
| `E9E6` | Party: 5 slots, each a character number (`FF` empty) | 7 written into slot 0: Nick, Monk shown |
| `E9F8` | Characters: 0x48 bytes each: +00 HP, +02 most HP, +04 MP, +06 most MP, +0A class, +0B level, +40 experience | class 0-13 written (Dark Knight, Dragoon, White Mage, Summoner, Engineer, Sage, Prince, Monk, Black Mage, White Mage, Ninja, Lunarian, Paladin, Summoner); level 42 written, shown |
| `ED58` | Names, 8 letters each (A-Z from 0xA3, a-z from 0xBD, `FF` ends) | the save's names read back |
| `EEE4` | Bag: [item, count] pairs (u16 each); story items use the SNES numbers | all 17 story items written, read on the Item screen in order |
| `F2BC` | Gil (u32; the menu shows at most 9,999,999) | 12345 written, shown |

## Final Fantasy V Advance (GBA, USA)

Checked with a save at the Lethe Court (four characters at level 99).

| Offset | What | How it was checked |
|---|---|---|
| `15ABC` | Four party members of 0x64 bytes: +00 who (low 3 bits: Bartz, Lenna, Galuf, Faris, Krile), +01 job, +02 level, +08 HP, +0A most HP, +0C MP, +0E most MP | who 1-4 and job 0-25 written (Knight, Monk, Thief, Dragoon, Ninja, Samurai, Berserker, Ranger, Mystic Knight, White Mage, Black Mage, Time Mage, Summoner, Blue Mage, Red Mage, Beastmaster, Chemist, Geomancer, Bard, Dancer, Necromancer, Oracle, Cannoneer, Gladiator, Mime, Freelancer): all shown |
| `160D4` | Gil (u32) | the save's 24390 found and read |

## Final Fantasy VI Advance (GBA, USA)

The SNES block, 0x8000 higher once a game is loaded. Checked with a save on the world map (Edgar, Locke, Celes, Banon).

| Offset | What | How it was checked |
|---|---|---|
| `9600` | Characters, 16 records of 37 bytes as on the SNES; names in the GBA's letters (A-Z from 0x20, a-z from 0x3A) | the menu's names, levels, HP and MP read back |
| `9850` | One byte per character: low 3 bits the party it is in (0 none), bits 3-4 its slot | the four in the menu read party 1, slots 0-3 in the menu's order |
| `9860` | Gil, 3 bytes | 9,999,999 read |

Not read: the espers (writing the SNES esper bits at `9A69` changed nothing on the Espers screen) and the bag.

## Final Fantasy Tactics Advance (GBA, USA)

Checked with a save (Marche at level 50, 21 units, 293 missions).

| Offset | What | How it was checked |
|---|---|---|
| `8087` | Units, 0x108 bytes each, in the Party screen's order; from here: +00 job, +02 level (0: no more units), +11 HP, +13 most HP, +15 MP, +17 most MP | job 0-95 written and read (Soldier ... Titania, Runeseeker 83, Hermetic 84); level 42 and HP 100 written, shown; units No. 2, 10 and 14 read on the Party screen |
| `9F1C` | The leader's name, 2 bytes a letter (0x80, then A-Z from 0xB0, a-z from 0xCA); the other units' names come from the game's own list, so the page shows them by number | |
| `9F64` | Clan funds (u32) | 12345 written, shown on the map |
| `A1A0` | Clan name (letters as above); +14 clan level, +15 clan points | a letter, level 16 and points 12 written, shown on the Clan screen |

## Checking a lead

1. `tools/build_native.sh host`, then run `out/host/probe <rom> <workdir>` with a script that plays to a save point.
2. `peek` the offset, do one thing in the game (buy an item, take a hit), `peek` again.
3. When it always follows, read it in `live.js` (`FF.LIVE[game id]`) and write it up here.

## How each NES and GBA game is recognised

The base plays them since pack 0.2 (FCEUmm for NES, mGBA for GBA). `pack.json` says how each ROM is recognised: the NES
file's CRC32 without its 16-byte header, the GBA game code at 0xAC and title at 0xA0.

| id | Game | System | Identified by |
|---|---|---|---|
| 4 | Final Fantasy | NES | CRC32 `CEBD2A31` (iNES mapper 1, 256K PRG) |
| 5 | Final Fantasy I & II: Dawn of Souls | GBA | `BFFE`, `FF1&2DAWNOFS` |
| 6 | Final Fantasy IV Advance | GBA | `BZ4E`, `FF4ADVANCE` |
| 7 | Final Fantasy V Advance | GBA | `BZ5E`, `FF5ADVANCE` |
| 8 | Final Fantasy VI Advance | GBA | `BZ6E`, `FF6ADVANCE` |
| 9 | Final Fantasy Tactics Advance | GBA | `AFXE`, `FFTA_USVER.` |

Offsets for these games follow RetroAchievements' layout (`native/l2core.h`), so an address found here also works in an
achievement and the other way round:

- NES: the CPU's address space. RAM is 0000-07FF and cartridge RAM 6000-7FFF; Final Fantasy keeps its party in
  cartridge RAM, from about 6100.
- GBA: IWRAM 00000-07FFF, EWRAM 08000-47FFF.

`tests/probe.c` takes `.nes` and `.gba` ROMs the same way as SNES ones: `peek 6100 64` on Final Fantasy, `speek` for the
cartridge save RAM.

## Previewing the pages on a computer

`tools/stage_pack.sh` with `PACK=ff` builds `out/stage/ff/assets/`. Add a stub `window.Native` before `shell.js`
(returning `''` from `problem()`, a game id from `game()`, and empty strings elsewhere) to see any of the nine games.
