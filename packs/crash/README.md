# Crash Companion pack

Part of [Retro Companions](../../README.md). A companion pack for **Crash Bandicoot** and **Crash Bandicoot 3: Warped**
(PS1, USA), for [the one app](../../app/README.md) (0.8 or newer: PS1 games run only there). Crash Bandicoot 2:
Cortex Strikes Back is not in it yet: there is no checked, licensed map of where it keeps things (see [RAM.md](RAM.md)).

**Version 0.1.** Not yet checked against the real games: the pages were checked on a computer with test RAM made from
the documented memory layout. How to check it on a device: [RAM.md](RAM.md#checking-on-a-device).

## What it shows

- **HERE** (live): the level you are in and what it holds.
  - Crash Bandicoot: the boxes broken so far against the level's total (the gem needs every box in one go, without
    losing a life), the bonus-round tokens you hold, the level's gem (clear or coloured), which coloured gem paths hold
    boxes there and whether you have those gems, and the Cortex bonus rounds' keys.
  - Crash 3: the crystal, the clear gem, the second clear gem (a gem path, a secret entrance or first place in a race),
    the coloured gem found there, the relic (sapphire, gold or platinum), and what the level needs: coloured gems for
    its paths, and the relics that open the secret warp room's pads. For a boss, whether it is beaten and its power.
- **LEVELS** (live): every level by island or warp room, with a dot for each thing it holds (coloured gems and relics
  in their colours); tap one for its checklist. A filter shows only levels not yet finished. The level you are in is
  outlined; in Crash Bandicoot, levels not reached on the map yet are dimmed.
- Both pages start with the game's totals: gems, coloured gems and keys, or crystals, gems, relics (by tier) and
  powers; lives, Aku Aku masks and Wumpa fruit.
- Crash 3's second clear gems are only tracked for Bone Yard so far (where the game keeps the others isn't known yet);
  the rest show "not tracked yet". All gems still count in the total.
- The games are recognised by the serial on the disc: `SCUS-94900` and `SCUS-94244`. The pack only reads memory; it
  never writes to the game.

## Files

- `pack.json`, `data.js` (where each game keeps things, and each game's levels), `game.js` (the pages), `style.css`.
- [RAM.md](RAM.md): every address, where it comes from, and how sure it is.
- Test data: `python3 tests/crash_fixture.py DIR`, then `tests/pack_preview.js` (see [docs/TEMPLATE.md](../../docs/TEMPLATE.md)).

## Credits

Addresses and level lists come from caioaletroca's Archipelago worlds [C1AP](https://github.com/caioaletroca/C1AP) and
[C3AP](https://github.com/caioaletroca/C3AP) (MIT; [`licenses/Crash-Archipelago-MIT.txt`](../../licenses/Crash-Archipelago-MIT.txt)).
No code is copied from them. Fan-made, not affiliated with Sony Interactive Entertainment, Naughty Dog or Activision.
