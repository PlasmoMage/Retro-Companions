# Digimon World Companion pack

Part of [Retro Companions](../../README.md). A companion pack for **Digimon World** (PS1, USA), for
[the one app](../../app/README.md) (0.8 or newer: PS1 games run only there). Digimon World 2, Digimon World 3 and
Digimon Digital Card Battle are not in it yet: there is no checked, licensed map of where they keep things.

**Version 0.1.** Not yet checked against the real game: the pages were checked on a computer with test RAM made from
the documented memory layout. How to check it on a device: [RAM.md](RAM.md#checking-on-a-device).

## What it shows

- **PARTNER** (live): your partner's Offense, Defense, Speed and Brains, its maximum HP and MP, and the ten slots of
  the bag with how many of each item.
- **CITY** (live): the 49 Digimon you can recruit to File City, ticked as they move in.
- **CHESTS** (live): the 65 treasure chests by area, ticked when opened.
- Every page starts with File City's prosperity, how many Digimon are recruited, chests opened and cards collected (of
  66), and your Bits.
- A filter on CITY and CHESTS shows only what is still to do.
- The game is recognised by the serial on the disc, `SLUS-01032`. The pack only reads memory; it never writes to the
  game.

## Files

- `pack.json`, `data.js` (where the game keeps things, and the lists), `game.js` (the pages), `style.css`.
- [RAM.md](RAM.md): every address, where it comes from, and how sure it is.
- Test data: `python3 tests/digimon_fixture.py DIR`, then `tests/pack_preview.js` (see [docs/TEMPLATE.md](../../docs/TEMPLATE.md)).

## Credits

Addresses and lists come from ArsonAssassin's [DWAP](https://github.com/ArsonAssassin/DWAP), the Archipelago client
for Digimon World (MIT; [`licenses/DWAP-MIT.txt`](../../licenses/DWAP-MIT.txt)). No code is copied from it.
Fan-made, not affiliated with Bandai Namco Entertainment.
