# Final Fantasy pack: notes and work-RAM leads

The pack has no live reading yet. Every page is a checklist ticked by hand, kept per game (and per half of Dawn of Souls).
Following the mmx pack's rule, `data.js` holds no RAM addresses until they are checked with `tests/probe.c` or the
DEBUG page's SNAPSHOT / SHOW CHANGES. The leads below come from commonly shared fan notes, **none checked yet**.
Once one is confirmed, move it into a `ram` block in `data.js` and write it up like `docs/RAM_X1.md`.

Offsets are into work RAM (SNES 7E0000 = 0), like everywhere else in this repo.

## Final Fantasy II (SNES, USA Rev 1): header `FINAL FANTASY 2`, LoROM

| Offset | Lead | Checked |
|---|---|---|
| `1000`-`113F` | Party: 5 records of 0x40 bytes. +00 character/job, +02 level, +07 HP (u16), +09 max HP, +0B MP, +0D max MP | no |
| `1440`-`149F` | Inventory: 48 pairs of [item, count] | no |
| `16A0` | Gil, 3 bytes little-endian | no |

## Final Fantasy III (SNES, USA Rev 1): header `FINAL FANTASY 3`, HiROM

| Offset | Lead | Checked |
|---|---|---|
| `1600`-`184F` | Characters: 16 records of 37 bytes. +00 actor, +02 name (6 bytes), +08 level, +09 HP (u16), +0B max HP, +0D MP, +0F max MP, +11 experience (3 bytes) | no |
| `1860` | Gil, 3 bytes | no |
| `1869`-`1968` | Inventory item ids (256) | no |
| `1969`-`1A68` | Inventory counts (256) | no |
| `1A69`-`1A6C` | Espers owned, one bit each in the game's esper order | no |
| `1F64` | Current map (u16) | no |

## Final Fantasy Mystic Quest (SNES, USA Rev 1): header `FF MYSTIC QUEST`, LoROM

Nothing mapped yet. Start with Benjamin's life (falls when hit in battle) and the crystals (four story flags).

## Checking a lead

1. `tools/build_native.sh host`, then run `out/host/probe <rom> <workdir>` with a script that plays to a save point.
2. `peek` the offset, do one thing in the game (buy an item, take a hit), `peek` again.
3. When it always follows, add it to `data.js` and show it on PARTY the way the mmx pack's `readLive()` does.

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
