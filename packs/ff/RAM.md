# Final Fantasy pack: memory notes

Final Fantasy II and III on the SNES are read live (`live.js`). Every other game is still a checklist ticked by hand.

The SNES addresses below were mapped for this pack with `tests/probe.c` on the USA Rev 1 ROMs: write a value with
`poke`, open the game's own menu, and read what it shows. Nothing was copied from other notes or the ROM; some fan notes
listed similar addresses as leads, and the probe confirmed them. Offsets are into work RAM (SNES 7E0000 = 0), like
everywhere else in this repo.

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

Nothing mapped yet. Start with Benjamin's life (falls when hit in battle) and the crystals (four story flags).

## Checking a lead

1. `tools/build_native.sh host`, then run `out/host/probe <rom> <workdir>` with a script that plays to a save point.
2. `peek` the offset, do one thing in the game (buy an item, take a hit), `peek` again.
3. When it always follows, read it in `live.js` (`FF.LIVE[game id]`) and write it up here.

## NES and GBA games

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
