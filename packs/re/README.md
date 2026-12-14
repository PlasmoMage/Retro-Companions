# Resident Evil Companion pack

Part of [Retro Companions](../../README.md). A companion pack for **Resident Evil 2** (PS1, USA), Leon's disc, for
[the one app](../../app/README.md) (0.8 or newer: PS1 games run only there).

**Version 0.1.** Mapped on the USA disc for this pack: each value was set in an emulator and seen on the game's own
screens ([RAM.md](RAM.md) says what was seen). How to check it on a device: [RAM.md](RAM.md#checking-on-a-device).

## What it shows

- **HERE** (live): Leon's condition as the status screen shows it (Fine, Caution in yellow or orange, Danger) with his
  health out of 200; the area and room you are in (the area as the status MAP names it, the room by the disc's room
  file, e.g. room 101 = ROOM1010.RDT, the gun shop); and the items carried, with counts.
- **ITEMS** (live): the eight slots in the status screen's order, with each item's name and count (as a percentage for
  the Spark Shot, Flamethrower, Fuel, M.G. Bullets and S. Shot Bullets, ∞ for the Gatling Gun), and the slot above
  them (the Lighter). Items in the two slots a side pack adds are listed under the grid.
- Item names are the game's own text.
- Not yet: the item box, the files, poison, Claire's disc and the other Resident Evil games (RE2 Disc 2, Resident Evil
  and Resident Evil 3: Nemesis will be mapped the same way).
- The game is recognised by the serial on the disc: `SLUS-00421`. The pack only reads memory; it never writes to the game.

## Files

- `pack.json`, `data.js` (where the game keeps things, and the item names), `game.js` (the pages), `style.css`.
- [RAM.md](RAM.md): every address and how it was checked.
- Test data: `python3 tests/re_fixture.py DIR`, then `tests/pack_preview.js` (see [docs/TEMPLATE.md](../../docs/TEMPLATE.md)).

## Credits

Mapped on the disc for this pack; no outside memory map was used. Fan-made,
not affiliated with Capcom.
