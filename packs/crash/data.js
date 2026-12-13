// The Crash pack's data: where each game keeps things in the PS1's main RAM (offsets from 0x80000000), and each game's
// levels. GPL-3.0-or-later. Addresses and level lists come from the Archipelago worlds by caioaletroca (MIT): C1AP
// for Crash Bandicoot and C3AP for Crash Bandicoot 3: Warped; Crash Bandicoot 2 was mapped on its disc. See RAM.md. USA
// discs only.
var CRASH = {
  // Crash Bandicoot (SCUS-94900). The game's counters are fixed point: 0x100 = 1.
  1: {
    title: 'Crash Bandicoot', short: 'Crash 1', kind: 1,
    lid: 0x56710,                     // the level loaded (plain level id); 0x19 = the island map (and the title)
    state: 0x618d0,                   // 0x000 map, 0x100 in a level, 0x600 title
    node: 0x618dc,                    // the map node last entered
    lives: 0x618ec, masks: 0x618f0, fruit: 0x618f4,   // synced from the level when it ends
    unlocked: 0x61948,                // map nodes open: 1 on a new game, +1 for each new furthest level won
    pool1: 0x61988, pool2: 0x619ac,   // gems by map node (pool1 bit = node 1-30; pool2 bit 8 = node 40, 18 = node 50); keys
    boxes: 0x61984,                   // boxes broken in this level
    crash: 0x566b4,                   // pointer to the Crash object while a level runs: its counters, live
    crashFields: 0x160,               // + 4 * n: 0 fruit, 1 lives, 6 Cortex, 7 Brio, 8 Tawna tokens
    map: 0x19, playing: 0x100, onTitle: 0x600,
    islands: [['N. Sanity Island', 1], ['Wumpa Island', 10], ['Cortex Island', 18], ['Secret levels', 40]],
    // [name, level id, map node, kind, gem ('' none, 'clear' or its colour), colour paths holding boxes, boxes, bonus rounds]
    levels: [
      ['N. Sanity Beach', 0x09, 1, 'level', 'clear', [], 49, []],
      ['Jungle Rollers', 0x0c, 2, 'level', 'clear', ['Green'], 38, ['Tawna']],
      ['The Great Gate', 0x12, 3, 'level', 'clear', ['Yellow'], 26, ['Tawna']],
      ['Boulders', 0x0e, 4, 'level', 'clear', [], 16, []],
      ['Upstream', 0x0f, 5, 'level', 'clear', ['Orange'], 14, ['Tawna']],
      ['Papu Papu', 0x0a, 6, 'boss', '', [], 0, []],
      ['Rolling Stones', 0x15, 7, 'level', 'clear', ['Blue'], 46, ['Tawna', 'Brio']],
      ['Hog Wild', 0x11, 8, 'level', 'clear', [], 24, []],
      ['Native Fortress', 0x1a, 9, 'level', 'clear', ['Red'], 42, ['Tawna']],
      ['Up the Creek', 0x18, 10, 'level', 'clear', [], 15, ['Tawna']],
      ['Ripper Roo', 0x17, 11, 'boss', '', [], 0, []],
      ['The Lost City', 0x20, 12, 'level', 'Green', [], 26, ['Tawna', 'Brio']],
      ['Temple Ruins', 0x1c, 13, 'level', 'clear', [], 67, []],
      ['Road to Nowhere', 0x14, 14, 'level', 'clear', ['Red'], 33, ['Tawna']],
      ['Boulder Dash', 0x13, 15, 'level', 'clear', ['Purple'], 35, []],
      ['Sunset Vista', 0x23, 16, 'level', 'clear', [], 50, ['Tawna', 'Cortex']],
      ['Koala Kong', 0x21, 17, 'boss', '', [], 0, []],
      ['Heavy Machinery', 0x06, 18, 'level', 'clear', [], 33, ['Tawna', 'Brio']],
      ['Cortex Power', 0x03, 19, 'level', 'clear', ['Blue'], 41, []],
      ['Generator Room', 0x05, 20, 'level', 'Orange', [], 44, ['Tawna']],
      ['Toxic Waste', 0x07, 21, 'level', 'Blue', [], 26, ['Tawna']],
      ['Pinstripe', 0x08, 22, 'boss', '', [], 0, []],
      ['The High Road', 0x16, 23, 'level', 'clear', [], 18, ['Tawna']],
      ['Slippery Climb', 0x2e, 24, 'level', 'Red', [], 31, ['Brio']],
      ['Lights Out', 0x28, 25, 'level', 'Purple', [], 15, []],
      ['Jaws of Darkness', 0x1d, 26, 'level', 'clear', ['Blue'], 65, ['Tawna', 'Cortex']],
      ['Castle Machinery', 0x37, 27, 'level', 'clear', ['Green'], 24, []],
      ['Dr. N. Brio', 0x1b, 28, 'boss', '', [], 0, []],
      ['The Lab', 0x29, 29, 'level', 'Yellow', [], 24, ['Tawna']],
      ['The Great Hall', 0x2c, 30, 'level', '', [], 0, []],
      ['Dr. N. Cortex', 0x1f, 31, 'boss', '', [], 0, []],
      ['Fumbling in the Dark', 0x2a, 40, 'secret', 'clear', [], 18, []],
      ['Whole Hog', 0x1e, 50, 'secret', 'clear', [], 24, []]
    ],
    colours: { Green: 12, Orange: 20, Blue: 21, Red: 24, Purple: 25, Yellow: 29 },   // pool1 bit of each coloured gem
    // [key, opens, Cortex bonus round that gives it, pool2 bit]
    keys: [['Jaws of Darkness key', 'Fumbling in the Dark', 'Jaws of Darkness', 10], ['Sunset Vista key', 'Whole Hog', 'Sunset Vista', 20]],
    max: { gems: 26, keys: 2 }
  },
  // Crash Bandicoot 2: Cortex Strikes Back (SCUS-94154). Mapped on the USA disc for this pack (see RAM.md); the globals
  // block starts at 0x6CB70 (the GPL-3.0 crash2-decomp). Fixed point counters, live inside a level; bitfields have one bit
  // per level id.
  2: {
    title: 'Crash Bandicoot 2: Cortex Strikes Back', short: 'Crash 2', kind: 2,
    level: 0x6cb70,                   // level id << 8; 0x02 = the warp room, 0x3c = the title
    lives: 0x6cbd0, fruit: 0x6cbd8,   // live, also inside a level (the triangle HUD shows them)
    boxes: 0x6cc68,                   // boxes broken in this level
    gems: 0x6cc28,                    // 8 bytes: clear gem at bit = level id; colours at 58-62; second gems elsewhere
    crystals: 0x6cda4,                // 8 bytes: bit = level id
    warp: 0x02, titleLid: 0x3c,
    colours: { Red: 58, Green: 59, Purple: 60, Blue: 61, Yellow: 62 },
    rooms: ['Warp room 1', 'Warp room 2', 'Warp room 3', 'Warp room 4', 'Warp room 5', 'Secret levels'],
    // [name, level id, number, room, kind, coloured gem found here, host level (secret levels)]
    levels: [
      ['Turtle Woods', 0x1e, 1, 1, 'level', 'Blue', ''],
      ['Snow Go', 0x0e, 2, 1, 'level', 'Red', ''],
      ['Hang Eight', 0x19, 3, 1, 'level', '', ''],
      ['The Pits', 0x1f, 4, 1, 'level', '', ''],
      ['Crash Dash', 0x18, 5, 1, 'level', '', ''],
      ['Ripper Roo', 0x06, 0, 1, 'boss', '', ''],
      ['Snow Biz', 0x11, 6, 2, 'level', '', ''],
      ['Air Crash', 0x20, 7, 2, 'level', '', ''],
      ['Bear It', 0x1d, 8, 2, 'level', '', ''],
      ['Crash Crush', 0x1b, 9, 2, 'level', '', ''],
      ['The Eel Deal', 0x23, 10, 2, 'level', 'Green', ''],
      ['Komodo Bros', 0x08, 0, 2, 'boss', '', ''],
      ['Plant Food', 0x21, 11, 3, 'level', 'Yellow', ''],
      ['Sewer or Later', 0x0a, 12, 3, 'level', '', ''],
      ['Bear Down', 0x22, 13, 3, 'level', '', ''],
      ['Road to Ruin', 0x16, 14, 3, 'level', '', ''],
      ['Un-Bearable', 0x17, 15, 3, 'level', '', ''],
      ['Tiny Tiger', 0x03, 0, 3, 'boss', '', ''],
      ["Hangin' Out", 0x0d, 16, 4, 'level', '', ''],
      ["Diggin' It", 0x15, 17, 4, 'level', '', ''],
      ['Cold Hard Crash', 0x13, 18, 4, 'level', '', ''],
      ['Ruination', 0x0f, 19, 4, 'level', '', ''],
      ['Bee-Having', 0x24, 20, 4, 'level', 'Purple', ''],
      ['N. Gin', 0x09, 0, 4, 'boss', '', ''],
      ['Piston It Away', 0x10, 21, 5, 'level', '', ''],
      ['Rock It', 0x12, 22, 5, 'level', '', ''],
      ['Night Fight', 0x0c, 23, 5, 'level', '', ''],
      ['Pack Attack', 0x1a, 24, 5, 'level', '', ''],
      ['Spaced Out', 0x26, 25, 5, 'level', '', ''],
      ['N. Cortex', 0x07, 0, 5, 'boss', '', ''],
      ['Totally Bear', 0x25, 26, 6, 'secret', '', 'Un-Bearable'],
      ['Totally Fly', 0x27, 27, 6, 'secret', '', "Hangin' Out"]
    ],
    max: { crystals: 25, gems: 42 }
  },
  // Crash Bandicoot 3: Warped (SCUS-94244). Fixed point counters; bitfields have one bit per level id.
  3: {
    title: 'Crash Bandicoot 3: Warped', short: 'Crash 3', kind: 3,
    level: 0x68ef8,                   // level id << 8; 0x02 = the warp room, 0x3c = the title
    state: 0x68f3c,                   // 0x000 loading, 0x100 playing, 0x300 level finished, 0x400 left by the pause menu
    lives: 0x68f58, masks: 0x68f5c, fruit: 0x68f60,   // synced when a level ends
    completed: 0x68f64,               // 8 bytes: levels finished, bit = level id
    gems: 0x68fb0,                    // 8 bytes: clear gems at bit = level id; colours at 58-62; second gems elsewhere
    crystals: 0x6912c,                // 6 bytes: bit = level id
    powers: 0x69178,                  // bit n = POWERS[n]
    sapphire: 0x691b4, gold: 0x691bc, // 8 bytes each, bit = level id; both bits = platinum
    warp: 0x02, titleLid: 0x3c, introLid: 0x28,   // 0x28: from power-on through the new game's intro
    colours: { Red: 58, Green: 59, Purple: 60, Blue: 61, Yellow: 62 },
    pathGemBits: { 0x0c: 1 },         // Bone Yard's second gem; the other second gems' bits are not known yet
    rooms: ['Warp room 1', 'Warp room 2', 'Warp room 3', 'Warp room 4', 'Warp room 5', 'Secret warp room'],
    powerList: [['Super Body Slam', 'Tiny Tiger'], ['Double Jump', 'Dingodile'], ['Death Tornado Spin', 'N. Tropy'],
             ['Fruit Bazooka', 'N. Gin'], ['Crash Dash', 'Dr. N. Cortex']],
    // [name, level id, number, room, kind, second gem (0 none, 1 gem path or second entrance, 2 first in the race),
    //  colours its gem path needs, coloured gem found here, colours whose paths hold boxes, host level (secret exits),
    //  relics that open its pad, relics needed for its gem's entrance]
    levels: [
      ["Toad Village", 0x0b, 1, 1, 'level', 0, [], '', [], '', 0, 0],
      ["Under Pressure", 0x0e, 2, 1, 'level', 0, [], '', [], '', 0, 0],
      ["Orient Express", 0x0a, 3, 1, 'level', 0, [], '', [], '', 0, 0],
      ["Bone Yard", 0x0c, 4, 1, 'level', 1, ['Red'], '', [], '', 0, 0],
      ["Makin' Waves", 0x19, 5, 1, 'level', 0, [], '', [], '', 0, 0],
      ["Tiny Tiger", 0x06, 0, 1, 'boss', 0, [], '', [], '', 0, 0],
      ["Gee Wiz", 0x0f, 6, 2, 'level', 0, [], '', [], '', 0, 0],
      ["Hang 'em High", 0x16, 7, 2, 'level', 0, [], 'Yellow', [], '', 0, 10],
      ["Hog Ride", 0x15, 8, 2, 'level', 0, [], '', [], '', 0, 0],
      ["Tomb Time", 0x12, 9, 2, 'level', 0, [], '', ['Purple'], '', 0, 0],
      ["Midnight Run", 0x11, 10, 2, 'level', 0, [], '', [], '', 0, 0],
      ["Dingodile", 0x03, 0, 2, 'boss', 0, [], '', [], '', 0, 0],
      ["Dino Might!", 0x10, 11, 3, 'level', 1, ['Yellow'], '', ['Yellow'], '', 0, 0],
      ["Deep Trouble", 0x1c, 12, 3, 'level', 0, [], 'Red', [], '', 0, 0],
      ["High Time", 0x1a, 13, 3, 'level', 0, [], 'Purple', [], '', 0, 0],
      ["Road Crash", 0x14, 14, 3, 'level', 0, [], '', [], '', 0, 0],
      ["Double Header", 0x1d, 15, 3, 'level', 0, [], '', [], '', 0, 0],
      ["N. Tropy", 0x04, 0, 3, 'boss', 0, [], '', [], '', 0, 0],
      ["Sphynxinator", 0x1e, 16, 4, 'level', 1, ['Blue'], '', [], '', 0, 0],
      ["Bye Bye Blimps", 0x13, 17, 4, 'level', 0, [], '', [], '', 0, 0],
      ["Tell No Tales", 0x0d, 18, 4, 'level', 0, [], '', [], '', 0, 0],
      ["Future Frenzy", 0x1b, 19, 4, 'level', 1, [], '', [], '', 0, 20],
      ["Tomb Wader", 0x18, 20, 4, 'level', 0, [], 'Blue', [], '', 0, 0],
      ["N. Gin", 0x05, 0, 4, 'boss', 0, [], '', [], '', 0, 0],
      ["Gone Tomorrow", 0x23, 21, 5, 'level', 1, ['Green'], '', ['Green'], '', 0, 0],
      ["Orange Asphalt", 0x20, 22, 5, 'level', 0, [], '', [], '', 0, 0],
      ["Flaming Passion", 0x22, 23, 5, 'level', 0, [], 'Green', [], '', 0, 0],
      ["Mad Bombers", 0x17, 24, 5, 'level', 0, [], '', [], '', 0, 0],
      ["Bug Lite", 0x24, 25, 5, 'level', 1, ['Red', 'Green', 'Purple', 'Blue', 'Yellow'], '', [], '', 0, 0],
      ["Dr. N. Cortex", 0x07, 0, 5, 'boss', 0, [], '', [], '', 0, 0],
      ["Ski Crazed", 0x21, 26, 6, 'secret', 0, [], '', [], '', 5, 0],
      ["Area 51?", 0x25, 28, 6, 'secret', 2, [], '', [], '', 15, 0],
      ["Rings of Power", 0x1f, 30, 6, 'secret', 2, [], '', [], '', 25, 0],
      ["Hot Coco", 0x27, 31, 6, 'exit', 0, [], '', [], 'Road Crash', 0, 0],
      ["Eggipus Rex", 0x26, 32, 6, 'exit', 0, ['Yellow'], '', [], 'Dino Might!', 0, 0]
    ],
    max: { crystals: 25, gems: 45, relics: 30 }
  }
};
