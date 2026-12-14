# Oracle of Ages / Seasons: memory used by the Zelda pack

From [oracles-disasm](https://github.com/Stewmath/oracles-disasm) (`include/wram.s`, `constants/common/*.s`), which
rebuilds both USA ROMs byte for byte; checked by playing a new file of each in the Zelda GBC Companion's `out/host/probe`. Everything is below
D000, so in the one app the offsets are the addresses themselves (`SHELL.mem(0xC600, ...)`). (In the Zelda GBC
Companion's own snapshot they were `addr - 0xC000`: `packs/zelda/data.js` still writes them that way and turns them into
the one app's offsets in `at()`.)

Flag sets (treasures, rings, maps ...) use the game's own order: flag n is bit (n & 7) of byte n >> 3.

| What | Ages | Seasons |
|---|---|---|
| Link's name (5 chars) | C602 | C602 |
| Animal companion (0B Ricky, 0C Dimitri, 0D Moosh; set before you have the flute, so only meaningful with it) | C610 | C610 |
| Linked game | C612 | C612 |
| Rings obtained (64 flags, ids in `rings.s`) | C616 | C616 |
| Deaths (BCD, low byte first) | C61E | C61E |
| Small keys, one byte per dungeon | C672 | C66E |
| Boss keys / compasses / maps (flag per dungeon) | C682 / C684 / C686 | C67A / C67C / C67E |
| B / A | C688 / C689 | C680 / C681 |
| Treasures obtained (flag per id in `treasure.s`) | C69A | C692 |
| Health / max health (quarter hearts) | C6AA / C6AB | C6A2 / C6A3 |
| Pieces toward the next heart | C6AC | C6A4 |
| Rupees (BCD, low byte first) | C6AD | C6A5 |
| Ore chunks (BCD, low byte first) | - | C6A7 |
| Shield level | C6AF | C6A9 |
| Bombs / max bombs (BCD) | C6B0 / C6B1 | C6AA / C6AB |
| Sword level | C6B2 | C6AC |
| Bombchus | C6B3 | C6AD |
| Satchel level (1-3: holds 20 / 50 / 99) | C6B4 | C6AE |
| Switch hook level / bracelet level | C6B6 / C6B8 | - |
| Seasons obtained (bit per season) / boomerang / slingshot / feather level | - | C6B0 / C6B1 / C6B3 / C6B4 |
| Ember, scent, pegasus, gale, mystery, gasha seeds (BCD) | C6B9-C6BE | C6B5-C6BA |
| Essences (bit k = dungeon k+1) | C6BF | C6BB |
| Trade item (0-11) | C6C0 | C6BC |
| Slates (Ancient Tomb) | C6C3 | - |
| Active ring / ring box level / rings to appraise (BCD) | C6CB / C6CC / C6CD | C6C5 / C6C6 / C6C7 |
| Golden beasts killed (bits: octorok, moblin, darknut, lynel) | - | C6C9 |
| Global flags | C6D0 | C6CA |
| Active group | CC2D | CC49 |
| Current season | - | CC4E |
| Dungeon index (FF outside) | CC39 | CC55 |

Treasure ids the page uses: 01 shield, 03 bombs, 04 cane, 05 sword, 06 boomerang, 07 rod of seasons, 08 magnetic gloves,
0A switch hook, 0C Biggoron's sword, 0D bombchus, 0E flute, 0F seed shooter, 11 harp, 13 slingshot, 15 shovel,
16 bracelet, 17 feather, 19 satchel, 1E fool's ore, 20-24 seeds, 25-27 harp tunes, 2C ring box, 2E flippers,
36 Maku seed, 41 trade item, 42 and up the game's own key items.

Dungeon indexes: 0 is the starter cave (Maku Path / Hero's Cave), 1-8 the eight dungeons. In Ages, Mermaid's Cave has a
second index (0C) for its past half. Groups: Ages 0 present, 1 past, 2-3 indoors (present, past), 4-7 dungeons;
Seasons 0 Holodrum, 1 Subrosia, 2 Maku Tree, 3 indoors, 4-7 dungeons.

Note: the game sets the shield level to 1 on a new file before you own a shield, so the page checks the treasure flags
for what you own and uses the levels only for names.
