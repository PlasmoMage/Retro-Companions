# Spyro pack: where the games keep things

Offsets are into the PS1's 2 MB of main RAM (offset a = address 0x80000000 + a). Words are 32-bit, little-endian.

**Sources:** the Archipelago worlds for the three games, all MIT: [Spyro-Archipelago](https://github.com/Hecster4/Spyro-Archipelago)
(Hecster4, at 1493642; `client/Levels.py`, `client/CommonClient.py`, `locations.py`),
[S2AP](https://github.com/Uroogla/S2AP) (at bb6be04; `apworld/spyro2/Addresses.py`, `LevelData.py`, `Locations.py`) and
[S3AP](https://github.com/ArsonAssassin/S3AP) (at e428d69; `source/S3AP/Addresses.cs`, `Helpers.cs`, `Models/Enums.cs`,
`apworld/spyro3/Locations.py`). Their clients read and write these addresses while the games run, so they are the games'
own. Only addresses, sizes, bit layouts and the lists of levels and collectibles are used; no code is copied.
`data.js` was generated from those files, and its totals match the games: 80 dragons, 12 eggs and 14,000 gems
(Gnasty's Loot included) in Spyro the Dragon; 64 orbs, 14 talismans, 16 skill points, 10 tokens and 10,000 gems in
Spyro 2; 150 eggs, 20 skill points and 20,000 gems in Year of the Dragon.

**Not yet checked against the real games:** `tests/spyro_fixture.py` writes RAM laid out as below, and
`tests/pack_preview.js` shows the pages from it, so the pack reads what is written here; whether the games agree still
needs a run on the device (see "Checking on a device" below).

## Spyro the Dragon (SCUS-94228)

Level id world × 10 + n (Artisans 10 ... Gnasty's Loot 64); the per-level tables use index (world − 1) × 6 + n.

| Offset | Size | What |
|---|---|---|
| 77420 | 35 words | gems collected, per level |
| 772D8 | 35 words | dragons freed, per level |
| 76FE8 | 35 words | thief eggs taken back, per level |
| 75860 / 75750 / 75810 | word | total gems / dragons / eggs |
| 7582C | word | lives |
| 78BBC | word | Sparx: 0 gone, 1 green, 2 blue, 3 gold |
| 7596C | byte | level id |
| 7581C | word | 801BFBB0 once the game runs (the pack waits until then) |

## Spyro 2: Ripto's Rage! (SCUS-94425)

Level index 0-28, from Summer Forest to Ripto's Arena in the order of `data.js`.

| Offset | Size | What |
|---|---|---|
| 6AC04 | 29 words | gems collected, per level (400 in each level with gems) |
| 6B264 | 29 bytes | talisman (or boss beaten): not 0 = done |
| 69FD0 | 29 bytes | orbs: bit n = the level's orb n |
| 6470C | 17 bytes | skill points, one byte each (index 4 unused): not 0 = got |
| 646BE | 10 × 4 | Dragon Shores tokens: first byte of each not 0 = got |
| 670CC / 6702C / 67108 | word / byte / byte | total gems / orbs / talismans |
| 6712C | word | lives |
| 6A248 | word | Sparx |
| 66F54 | byte | level index |
| 681C8 | byte | game status: 11 = title screen |
| 67024 | byte | 1 = demo (attract mode) |

## Spyro: Year of the Dragon (SCUS-94467, Greatest Hits v1.1)

Level id world × 10 + n (Sunrise Spring 10 ... Bugbot Factory 48, Super Bonus Round 50); index (world − 1) × 9 + n,
and 36 for the Super Bonus Round.

| Offset | Size | What |
|---|---|---|
| 71AF0 | 37 words | gems collected, per level |
| 703E0 | 37 bytes | eggs: bit n = the level's egg n |
| 66CA0 | 20 bytes | skill points in level order: 3 = got |
| 6C7FC / 6C740 | word | total gems / eggs |
| 6C864 | word | lives |
| 70688 | word | Sparx |
| 6C69C | byte | level id |
| 6E424 | byte | game status: 11 = title screen |
| 6C758 | byte | 1 = demo |
| 6E434 | word | 0 only just after a reset (the pack waits) |

The first Greatest Hits release and v1.0 share the serial; S3AP supports only v1.1, so v1.0 may keep some of these
elsewhere. The pack shows a note when a number is beyond what the game can hold.

## Checking on a device

1. Load a save part way through, and stand in a level you have played.
2. HERE should name that level and show its gems as the game's pause screen (Spyro 2 and 3: the guidebook / atlas)
   shows them; the totals should match the game's own totals.
3. Collect a gem, free a dragon or get an orb or egg: the page changes within a second.
4. If something is wrong, open the app's debug page on the address above and compare.
