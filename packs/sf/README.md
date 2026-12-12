# Shining Force Companion pack

Part of [Retro Companions](../../README.md). A companion pack for **Shining Force** and **Shining Force II** (Genesis,
USA), built into [the one app](../../app/README.md) from version 0.6. It has no per-series app of its own.

**Version 0.1.** Not yet checked against the real games: the pages were checked on a computer with test data made from
the games' documented memory layout. How to check it on a device: [RAM.md](RAM.md#checking-on-a-device).

## What it shows

- **FORCE** (live): everyone who has joined, with class, level, HP, MP and status effects (poisoned, cursed and so on).
  Tap someone for ATT, DEF, AGI, MOV, EXP, their items (equipped, broken) and their magic with levels. A filter shows
  only the battle party. The top card shows the chapter (Shining Force) or play time (Shining Force II), and gold.
- **ITEMS** (live): gold, what each member holds, Shining Force II's caravan, and the rare items waiting in shops'
  Deals.
- Item, class and spell names are read from your own ROM. A ROM other than the USA release shows numbers and a note
  instead of wrong names.
- The games are recognised by the serial in the ROM header. The pack only reads memory; it never writes to the game.

## Files

- `pack.json`, `data.js` (where each game keeps things), `game.js` (the pages), `style.css`.
- [RAM.md](RAM.md): every address, where it comes from, and how to check it.
- Test data: `python3 tests/sf_fixture.py DIR`, then `tests/pack_preview.js` (see [docs/TEMPLATE.md](../../docs/TEMPLATE.md)).

## Credits

Addresses come from the Shining Force Central disassemblies (SF1DISASM and SF2DISASM), used as facts only: no code or
text is copied from them. Fan-made, not affiliated with Sega or Sonic! Software Planning.
