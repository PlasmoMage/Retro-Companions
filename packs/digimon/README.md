# Digimon Companion pack

Part of [Retro Companions](../../README.md). A companion pack for **Digimon World**, **Digimon World 2**, **Digimon
World 3** and **Digimon Digital Card Battle** (PS1, USA), for [the one app](../../app/README.md) (0.8 or newer: PS1
games run only there). It shows the pages of whichever disc is in.

**Version 0.4.** Digimon World: the partner, bag, Bits and card addresses were checked on the disc in the same
emulator on a computer; recruits, chests and prosperity are from DWAP and not yet seen to change in play. Digimon
World 2: everything was found and checked on the disc. Digimon World 3 and Digital Card Battle: the layouts come from
ReGame Labs' decompilations, and the main values were checked on the discs. Not yet tried on a device: [RAM.md](RAM.md#checking-on-a-device).

## What it shows: Digimon World

- **PARTNER** (live): your partner by name (read from the game), HP and MP now and at most, lives, Offense, Defense,
  Speed, Brains, age, weight, happiness and discipline, and the ten slots of the bag with how many of each item.
- **CITY** (live): the 49 Digimon you can recruit to File City, ticked as they move in.
- **CHESTS** (live): the 65 treasure chests by area, ticked when opened.
- **CARDS** (live): the 66 cards, ticked when you have one, with how many.
- Every page starts with File City's prosperity, how many Digimon are recruited, chests opened and cards collected (of
  66), and your Bits.
- A filter on CITY, CHESTS and CARDS shows only what is still to do.
- The game is recognised by the serial on the disc, `SLUS-01032`. The pack only reads memory; it never writes to the
  game.

## What it shows: Digimon World 2

- **TEAM** (live): the Digi-Beetle's HP, EP and Bits and the domain and floor you are on (also in the title bar),
  then each Digimon in the team: nickname, kind, level, HP and MP now and at most, Attack, Defense, Speed and EXP.
- **BAG** (live): the items (48 places; the same item in several places is counted together) and the Digi-Beetle's
  parts.
- The game is recognised by the serial `SLUS-01193`. Read only, as above.
- Not shown yet: how far the story has gone (domains cleared), the Digimon kept in the Server, and techniques. Those
  need a save from later in the game to find.

## What it shows: Digimon World 3

- **PARTY** (live): your name, Bits, the area and place you are in (also in the title bar) and how far the story has
  gone; then each partner in the party: level, HP and MP now and at most, strength, defense, spirit, wisdom, speed,
  charisma, EXP and TP.
- **BAG** (live): every item you have, with how many and how many are worn.
- **CARDS** (live): the 316 cards, ticked when you have one, with how many, and the ALL / NOT DONE filter.
- The game is recognised by the serial `SLUS-01436`. Read only.

## What it shows: Digimon Digital Card Battle

- **TAMER** (live): your name and three ranks (tamer, collector, battle), game completion out of 166, cards collected
  out of 301, battles and versus battles won and lost, cards held and cards made by fusion, and your partners with
  their level and EXP.
- **CARDS** (live): the 301 cards, ticked when you have one, with how many, and the filter.
- The game is recognised by the serial `SLUS-01328`. Read only.

## Files

- `pack.json`; `data.js` and `game.js` (Digimon World), `data2.js` and `game2.js` (Digimon World 2), `data3.js` and
  `game3.js` (Digimon World 3), `data4.js` and `game4.js` (Digital Card Battle); `style.css`. `game.js` hands the pages
  to the others when their disc is in.
- [RAM.md](RAM.md): every address, where it comes from, and how sure it is.
- Test data: `python3 tests/digimon_fixture.py DIR`, then `tests/pack_preview.js` (see [docs/TEMPLATE.md](../../docs/TEMPLATE.md)).

## Credits

Addresses and lists come from ArsonAssassin's [DWAP](https://github.com/ArsonAssassin/DWAP), the Archipelago client
for Digimon World (MIT; [`licenses/DWAP-MIT.txt`](../../licenses/DWAP-MIT.txt)), and from checking the game on the
disc (the partner's kind, HP and MP now, lives, age, weight, happiness, discipline and the card order). No code is
copied; the partner's name is read from the game. Everything for Digimon World 2, the item and Digimon names
included, was read from the game on the disc ([RAM.md](RAM.md#digimon-world-2-slus-01193)). The Digimon World 3 and
Digital Card Battle layouts come from ReGame Labs' decompilations [dw3_decomp](https://github.com/ReGame-Labs/dw3_decomp)
and [dcb_decomp](https://github.com/ReGame-Labs/dcb_decomp) (MIT;
[`licenses/ReGame-Labs-decomps-MIT.txt`](../../licenses/ReGame-Labs-decomps-MIT.txt)); no code is copied, and their
names were read from the games on the disc.
Fan-made, not affiliated with Bandai Namco Entertainment.
