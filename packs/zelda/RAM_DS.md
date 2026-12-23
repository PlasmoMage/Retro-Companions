# Zelda pack: memory of the DS games

Own mapping, made with `tests/probe.c` on the USA games. Offsets are the one app's for the DS: main RAM from 02000000
(0x1BA4CC here is 021BA4CC). Both games keep their live save data in blocks on the game's heap: each block starts
`44 55`, and in every file we loaded (from the title screen on) the blocks were at the same addresses. Main RAM also holds
copies of the save file (Phantom Hourglass from 0xE9DB8; Spirit Tracks from 0x2680E8 and 0x3DED00), but those are not
live: poking them changes nothing on screen. The pages do not read them.

Saves used for checking: a new file of each game, and HTW's save sets for both games (not in this repository). For each
address: the value was compared against the game's own screens in several saves, and then poked to see the screen change.

## Phantom Hourglass (AZEE)

| Address | Size | What | Checked by |
|---|---|---|---|
| 0x1BA348 | u16 ×2 | hearts now, most hearts (quarters) | 4 saves: 7, 10, 13, 15 hearts |
| 0x1BA4CC | | block header `44 55` (0x150 bytes); there from the title screen on, with all flags 0 until a file is loaded, so the page waits for the sword flag | title, new file |
| 0x1BA4E8 | u32 | Phantom Hourglass sand, 60ths of a second (72000 = 20:00) | 4 saves, item page |
| 0x1BA4FE | u16 | rupees | HUD |
| 0x1BA500-502 | u8 ×3 | Spirit Gems: Courage, Power, Wisdom | poke, Collection page |
| 0x1BA524 | u8 ×72 | ship parts: 8 kinds × 9 (anchor, prow, hull, cannon, handrail, wheel, chimney, bridge); FF none, else how many | poke 1-72, each list |
| 0x1BA56C | u8 ×8 | treasures (Pink Coral … Regal Ring); FF none, else how many | poke 1-8, treasure page |
| 0x1BA590/592/594 | u16 | quiver, bomb bag, bombchu bag size (0, 1, 2) | 4 saves |
| 0x1BA604 | bits | bit 0 sword, 1 shield, 2 boomerang, 3 shovel, 4 bombs, 5 bow, 6 grappling hook, 7 bombchus, 8 hammer | poke each bit: the item leaves the item bar |
| 0x1BA604 | bits | 20 Spirit of Courage, 21 Power, 22 Wisdom; level 1: 23 Courage, 24 Power, 25 Wisdom; level 2: 26 Courage, 27 Power, 28 Wisdom | poke, Collection page |
| 0x1BA608 | bits | 0 Phantom Hourglass; 1-4 sea charts SW, NW, SE, NE | poke: hourglass gone; the chart quarter clouds over |
| 0x1BA609 | bit 3 | Ghost Key | poke, Collection page |
| 0x1BA680/682/686 | u16 | bombs, arrows, bombchus | 4 saves |

Temples: the page ticks the Temples of Fire, Wind and Courage by their Spirits and the Ghost Ship by the Ghost Key. The
boss flags of the Goron, Ice and Mutoh temples (whose prizes are the Pure Metals, given away later) were not found.

## Spirit Tracks (BKIE)

| Address | Size | What | Checked by |
|---|---|---|---|
| 0x26499C | u8 ×2 | hearts now, most hearts (quarters) | 3 saves: 56/56, 35/48, 19/24 |
| 0x264AE8 | | block header `44 55`; absent on the title screen | title |
| 0x264B00 | bits | 0 Whirlwind, 1 Boomerang, 2 Whip, 3 Bow, 4 Bombs, 5 Sand Wand | 46 saves against the order they were found |
| 0x264B02 | bits | 0 shield, 2 Lokomo Sword, 4 and 5 Swordsman's Scrolls | poke, Collection page |
| 0x264B08 | u16 | rupees | poke, HUD |
| 0x264B10/11 | u8 | quiver size (20, 30, 50), bomb bag size (10, 20, 30) | 4 saves |
| 0x264B12/13 | u8 | arrows, bombs | 4 saves, Collection page |
| 0x264B88 | u32 | train parts: bit set × 4 + part; sets Spirit, Wooden, Steel, Skull, Stagecoach, Dragon, Sweet, Golden; parts engine, cannon, passenger car, freight car | poke: the lists |
| 0x264EF4 | bits 4-7 | Forest, Snow, Ocean, Fire Temple bosses beaten | poke: the glyphs leave the Collection page |
| 0x264EF5 bit 7, 0x264EF6 bits 0-2 | | rail maps: Forest, Snow, Ocean, Fire | 46 saves; poke: the Rail Map button goes |
| 0x264F0E | bit 0 | Sand Temple boss beaten | poke: its glyph goes |
| 0x2687E0 | u16 ×16 | treasures (Demon Fossil … Regal Ring); FFFF before the first is found | poke, treasure page |
