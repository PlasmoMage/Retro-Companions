# Spyro Companion pack

Part of [Retro Companions](../../README.md). A companion pack for **Spyro the Dragon**, **Spyro 2: Ripto's Rage!**
and **Spyro: Year of the Dragon** (PS1, USA), built into [the one app](../../app/README.md) from version 0.8. It has no
per-series app of its own: PS1 games run only in the one app.

**Version 0.1.** Not yet checked against the real games: the pages were checked on a computer with test RAM made from
the documented memory layout. How to check it on a device: [RAM.md](RAM.md#checking-on-a-device).

## What it shows

- **HERE** (live): the level you are in, with its gems (and how many are left), and what else it holds:
  - Spyro the Dragon: dragons freed and thief eggs, and the names of the level's dragons while some are still stuck.
  - Spyro 2: the talisman, each orb by its challenge, and the level's skill points.
  - Year of the Dragon: each egg by its challenge and hatchling, and the level's skill points.
- **LEVELS** (live): every level by world, with gems and the rest at a glance; tap one for its checklist. A filter shows
  only levels not yet finished. The level you are in is outlined.
- Both pages start with the game's totals: gems, dragons and eggs, or orbs, talismans, skill points and Dragon Shores
  tokens, or eggs and skill points; lives, and Sparx's colour.
- The games are recognised by the serial on the disc: `SCUS-94228`, `SCUS-94425` and `SCUS-94467`. Year of the Dragon
  must be the Greatest Hits release (v1.1), which has the same serial as the first one: on v1.0 the pack may show wrong
  numbers, and then says so when they are out of range. The pack only reads memory; it never writes to the game.

## Files

- `pack.json`, `data.js` (where each game keeps things, and each game's levels), `game.js` (the pages), `style.css`.
- [RAM.md](RAM.md): every address, where it comes from, and how to check it.
- Test data: `python3 tests/spyro_fixture.py DIR`, then `tests/pack_preview.js` (see [docs/TEMPLATE.md](../../docs/TEMPLATE.md)).

## Credits

Addresses, level lists and the orb, egg and skill point lists come from the Archipelago worlds for the three games
(MIT; [`licenses/Spyro-Archipelago-MIT.txt`](../../licenses/Spyro-Archipelago-MIT.txt)):
[Spyro-Archipelago](https://github.com/Hecster4/Spyro-Archipelago) by Hecster4,
[S2AP](https://github.com/Uroogla/S2AP) and [S3AP](https://github.com/ArsonAssassin/S3AP) by ArsonAssassin and Uroogla.
No code is copied from them. Fan-made, not affiliated with Sony Interactive Entertainment, Insomniac Games or Activision.
