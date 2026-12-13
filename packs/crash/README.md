# Crash Companion pack

Part of [Retro Companions](../../README.md). A companion pack for **Crash Bandicoot**, **Crash Bandicoot 2: Cortex Strikes
Back** and **Crash Bandicoot 3: Warped** (PS1, USA), for [the one app](../../app/README.md) (0.8 or newer: PS1 games run
only there).

**Version 0.2.** Crash Bandicoot 2 is new, mapped on its USA disc. Crash 1 and Crash 3's addresses were checked on the
USA discs too: each value was set in an emulator and seen on the game's own screens ([RAM.md](RAM.md) says what was
seen). How to check it on a device: [RAM.md](RAM.md#checking-on-a-device).

## What it shows

- **HERE** (live): the level you are in and what it holds.
  - Crash Bandicoot: the boxes broken so far against the level's total (the gem needs every box in one go, without
    losing a life), the bonus-round tokens you hold, the level's gem (clear or coloured), which coloured gem paths hold
    boxes there and whether you have those gems, and the Cortex bonus rounds' keys.
  - Crash 2: the crystal, the clear gem and the coloured gem found there, the boxes broken so far, and for Totally Bear
    and Totally Fly the level whose secret exit leads there.
  - Crash 3: the crystal, the clear gem, the second clear gem (a gem path, a secret entrance or first place in a race),
    the coloured gem found there, the relic (sapphire, gold or platinum), and what the level needs: coloured gems for
    its paths, and the relics that open the secret warp room's pads. For a boss, whether it is beaten and its power.
- **LEVELS** (live): every level by island or warp room, with a dot for each thing it holds (coloured gems and relics
  in their colours); tap one for its checklist. A filter shows only levels not yet finished. The level you are in is
  outlined; in Crash Bandicoot, levels not reached on the map yet are dimmed.
- Both pages start with the game's totals: gems, coloured gems and keys (Crash 1), crystals, gems and coloured gems
  (Crash 2), or crystals, gems, relics (by tier) and powers (Crash 3); lives, Aku Aku masks (not in Crash 2) and Wumpa
  fruit.
- Crash 2's ten second gems count in the gem total, but the level list doesn't show them yet: where the game keeps each
  one isn't known yet. Its levels have no box totals yet, so HERE shows the boxes broken without a meter.
- Crash 3's second clear gems are only tracked for Bone Yard so far (where the game keeps the others isn't known yet);
  the rest show "not tracked yet". All gems still count in the total.
- The games are recognised by the serial on the disc: `SCUS-94900`, `SCUS-94154` and `SCUS-94244`. The pack only reads memory; it
  never writes to the game.

## Files

- `pack.json`, `data.js` (where each game keeps things, and each game's levels), `game.js` (the pages), `style.css`.
- [RAM.md](RAM.md): every address, where it comes from, and how sure it is.
- Test data: `python3 tests/crash_fixture.py DIR`, then `tests/pack_preview.js` (see [docs/TEMPLATE.md](../../docs/TEMPLATE.md)).

## Credits

Addresses and level lists come from caioaletroca's Archipelago worlds [C1AP](https://github.com/caioaletroca/C1AP) and
[C3AP](https://github.com/caioaletroca/C3AP) (MIT; [`licenses/Crash-Archipelago-MIT.txt`](../../licenses/Crash-Archipelago-MIT.txt)).
No code is copied from them. Crash 2 was mapped on its disc for this pack, with the global variables' start, the player
pointer and the level request taken from the notes of [crash2-decomp](https://github.com/Gabriel-TwoBits/crash2-decomp)
(GPL-3.0, the same licence as this project). Fan-made, not affiliated with Sony Interactive Entertainment, Naughty Dog or Activision.
