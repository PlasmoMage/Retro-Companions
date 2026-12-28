// Kirby pack (Kirby Companion): the games, and what is read live. GPL-3.0-or-later.
// Kirby's Dream Land 3's addresses were found with tests/probe.c on a save with one file at 100 % and one at 45 %,
// and checked by poking a byte and watching the game's own level panel (RAM.md). Names, lists and tips are written by
// hand. The SNES offsets are the app's: work RAM from 0 (7E0000), cartridge RAM from 0x20000 (on Dream Land 3's SA-1
// cartridge that is its BW-RAM, which the game also uses as working memory).
(function () {
  'use strict';
  function rd(off, len) { var b = SHELL.mem(off, len); return b && b.length >= len ? b : null; }
  function u16(b, o) { return b[o] | b[o + 1] << 8; }

  // ------------------------------------------------------------------ Kirby's Dream Land 3 (SNES), read live
  // 22E2E: the game's mode, 6 on the title, the demo and the file screens (no file open: the rest is the last file
  // played). 253A7 + 7 * (level - 1) + (stage - 1): that stage's Heart Star (1 = got), levels 1 - 5, stages 1 - 6.
  // 253CB: the highest level open (1 - 6). 253D9: the percentage the file screen shows.
  var KDL3_LEVELS = [
    ['Grass Land', 'Whispy Woods'], ['Ripple Field', 'Acro'], ['Sand Canyon', 'Pon & Con'],
    ['Cloudy Park', 'Ado'], ['Iceberg', 'King Dedede'], ['Hyper Zone', 'Zero']
  ];
  var DL3 = {
    title: "Kirby's Dream Land 3", short: 'Dream Land 3', live: true,
    lists: [
      ['Bosses', 'b', KDL3_LEVELS.map(function (l) { return l[1]; })],
      ['Animal friends met', 'a', ['Rick', 'Kine', 'Coo', 'Nago', 'ChuChu', 'Pitch']]
    ],
    tips: [
      'Each stage has one Heart Star: it comes from helping someone in the stage, so look for who needs something before reaching the goal.',
      'On the level panel, a stage with an icon above it has given its Heart Star; an empty box is one still to do.',
      'With all 30 Heart Stars, beating King Dedede is not the end: the Hyper Zone opens.',
      'Each animal friend changes what Kirby\'s copy abilities do, and some Heart Star tasks need a particular friend.',
      'A second player can join as Gooey.'
    ],
    read: function () {
      var m = rd(0x22E2E, 1), b = rd(0x253A0, 0x3C);
      if (!m || !b) return null;
      var open = u16(b, 0x2B), pct = u16(b, 0x39);
      if (m[0] === 6 || open < 1 || open > 6 || pct > 100) return { ok: false };
      var levels = [], total = 0;
      for (var l = 0; l < 6; l++) {
        var hearts = null;
        if (l < 5) {
          hearts = [];
          for (var s = 0; s < 6; s++) { var v = b[7 + 7 * l + s]; if (v > 1) return { ok: false }; hearts.push(!!v); total += v; }
        }
        levels.push({ name: KDL3_LEVELS[l][0], boss: KDL3_LEVELS[l][1], open: l < open, beaten: l + 1 < open, hearts: hearts });
      }
      return { ok: true, kdl3: true, levels: levels, open: open, pct: pct, hearts: total };
    }
  };


  // ------------------------------------------------------------------ Kirby: Nightmare in Dream Land (GBA), read live
  // Offsets are the app's: IWRAM from 0 (03000000), EWRAM from 0x8000 (02000000). 0FBD: 1 on the title, the story and
  // every menu, 0 in play. 23E8: the file being played (0 - 2). 16600 + 0x100 * file: that file's record, as the
  // battery save keeps it (the game writes it when Kirby comes back to a hub): +12 the Normal game's percentage, +14
  // the Extra game's, +28 + 7 * (level - 1) + (stage - 1): that stage, low four bits 2 = cleared in the Normal game,
  // high four bits 2 = cleared in the Extra game. A file never started is filled with 99.
  var NIDL_LEVELS = [
    ['Vegetable Valley', 4], ['Ice Cream Island', 5], ['Butter Building', 6], ['Grape Garden', 6],
    ['Yogurt Yard', 6], ['Orange Ocean', 6], ['Rainbow Resort', 6]
  ];
  var NIDL = {
    title: 'Kirby: Nightmare in Dream Land', short: 'Nightmare in Dream Land', live: true,
    lists: [
      ['Bosses', 'b', ['Whispy Woods', 'Paint Roller', 'Mr. Shine & Mr. Bright', 'Kracko', 'Heavy Mole', 'Meta Knight',
        'King Dedede', 'Nightmare']],
      ['Extra game', 'x', ['Extra game cleared']],
      ['Sub-games', 's', ['Quick Draw', 'Bomb Rally', "Kirby's Air Grind", 'Boss Endurance', 'Meta Knightmare']]
    ],
    tips: [
      'Each level is a hub of doors: the numbered ones are its stages; others lead to the boss, arenas, museums and mini-games.',
      'The game saves when Kirby comes back to a hub, and this page follows the save: a stage counts once Kirby is back.',
      'Big switches hidden in some stages open new rooms in the hub, and count towards the percentage.',
      'Finishing the game opens more: the Extra game (tougher stages, less health), then Boss Endurance and Meta Knightmare on the Sub-games menu.'
    ],
    read: function () {
      var m = rd(0xFBD, 1), f = rd(0x23E8, 1);
      if (!m || !f || m[0] !== 0 || f[0] > 2) return { ok: false };
      var r = rd(0x16600 + 0x100 * f[0], 0x60);
      if (!r) return null;
      var n = u16(r, 0x12), x = u16(r, 0x14);
      if (n > 100 || x > 100) return { ok: false };
      var levels = [], cn = 0, cx = 0, all = 0;
      for (var l = 0; l < 7; l++) {
        var st = [];
        for (var s = 0; s < NIDL_LEVELS[l][1]; s++) {
          var v = r[0x28 + 7 * l + s];
          if ((v & 15) > 2 || v >> 4 > 2) return { ok: false };
          st.push({ n: (v & 15) === 2, x: v >> 4 === 2 });
          cn += (v & 15) === 2; cx += v >> 4 === 2; all++;
        }
        levels.push({ name: NIDL_LEVELS[l][0], stages: st });
      }
      return { ok: true, nidl: true, file: f[0] + 1, pct: n, xpct: x, levels: levels, cleared: cn, xcleared: cx, all: all };
    }
  };

  // ------------------------------------------------------------------ Kirby & The Amazing Mirror (GBA), by hand
  var AM = {
    title: 'Kirby & The Amazing Mirror', short: 'Amazing Mirror',
    lists: [
      ['Areas explored', 'l', ['Rainbow Route', 'Moonlight Mansion', 'Cabbage Cavern', 'Mustard Mountain',
        'Carrot Castle', 'Olive Ocean', 'Peppermint Palace', 'Radish Ruins', 'Candy Constellation']],
      ['Mirror shards', 'm', ['Shard 1', 'Shard 2', 'Shard 3', 'Shard 4', 'Shard 5', 'Shard 6', 'Shard 7', 'Shard 8']],
      ['Final battles', 'f', ['Dark Meta Knight', 'Dark Mind']],
      ['Sub-games played', 's', ['Crackity Hack', 'Kirby Wave Ride', 'Speed Eaters']]
    ],
    tips: [
      'The world is one big maze: the mirrors of the central hub lead to the areas, and big switches open shortcuts back to it.',
      'Eight shards of the Dimension Mirror are each held by an area\'s boss; with all eight the way to the end opens.',
      'The cell phone calls the other three Kirbys for help; its battery runs down with each call.',
      'Treasure chests hold spray paints, vitality (a longer health bar) and the areas\' maps; the Collection Room keeps what you found.'
    ]
  };

  // ------------------------------------------------------------------ Kirby 64: The Crystal Shards (N64), read live
  // RDRAM offsets (80000000 = 0). The game keeps its 512-byte EEPROM in RAM at 0EC9F8 (and a second copy at 0ECBB0).
  // 492CF: 0 on the boot screens, the story, the title, the attract demo and the file screen; not 0 once a file is
  // open. 0EC9FF (EEPROM + 7): the file open, 0 - 2. EEPROM + 10 + 0x58 * file: its record, ending in a check value
  // (the sum of its first 21 big-endian words plus 0x97538642): + 3 the highest level reached, + 10 the percentage the
  // file screen shows (the game works it out again as it loads), + 3C + 4 * (level - 1) + (stage - 1): that stage's
  // Crystal Shards, one bit each (07 = all three). Levels 1 and 6 have three such stages, the others four.
  var K64_LEVELS = [
    ['Pop Star', 'Whispy Woods', 3], ['Rock Star', 'Pix', 4], ['Aqua Star', 'Acro', 4], ['Neo Star', 'Magman', 4],
    ['Shiver Star', 'HR-H and HR-E', 4], ['Ripple Star', 'Miracle Matter', 3]
  ];
  var K64 = {
    title: 'Kirby 64: The Crystal Shards', short: 'Kirby 64', live: true,
    lists: [
      ['Bosses', 'b', K64_LEVELS.map(function (l) { return l[1]; }).concat(['0² (Dark Star)'])],
      ['Sub-games', 's', ['100-Yard Hop', 'Bumper Crop Bump', 'Checker Board Chase']]
    ],
    tips: [
      'Each stage hides three Crystal Shards; a boss fight ends each level.',
      'Many shards need two copy abilities mixed: throw one enemy into another, or swallow two at once.',
      'Friends (King Dedede, Adeleine, Waddle Dee) appear in some stages and help with shards.',
      'With every shard, the real ending and the last level open.',
      'This page follows the cartridge save, so a stage counts once the game has saved it.'
    ],
    read: function () {
      var m = rd(0x492CF, 1), f = rd(0xEC9FF, 1);
      if (!m || !f || m[0] === 0 || f[0] > 2) return { ok: false };
      var r = rd(0xECA08 + 0x58 * f[0], 0x58);
      if (!r) return null;
      var sum = 0x97538642;
      for (var i = 0; i < 0x54; i += 4) sum = (sum + ((r[i] << 24) | (r[i + 1] << 16) | (r[i + 2] << 8) | r[i + 3])) >>> 0;
      if (sum !== (((r[0x54] << 24) | (r[0x55] << 16) | (r[0x56] << 8) | r[0x57]) >>> 0)) return { ok: false };
      var pct = r[0x10], lvl = r[3];
      if (pct > 100 || lvl > 7) return { ok: false };
      var levels = [], got = 0, all = 0;
      for (var l = 0; l < 6; l++) {
        var st = [];
        for (var s = 0; s < K64_LEVELS[l][2]; s++) {
          var v = r[0x3C + 4 * l + s], n = (v & 1) + (v >> 1 & 1) + (v >> 2 & 1);
          st.push(n); got += n; all += 3;
        }
        levels.push({ name: K64_LEVELS[l][0], stages: st, open: l < lvl });
      }
      return { ok: true, k64: true, file: f[0] + 1, pct: pct, level: lvl, levels: levels, got: got, all: all };
    }
  };

  // ------------------------------------------------------------------ DS games, ticked by hand (no saves to map yet)
  var CC = {
    title: 'Kirby: Canvas Curse', short: 'Canvas Curse',
    lists: [
      ['Story', 'l', ['Drawcia beaten']],
      ['Rainbow Run', 'r', ['Time Trial', 'Line Trial']]
    ],
    tips: [
      'Kirby rolls along the rainbow lines you draw with the stylus; touch Kirby to make him dash.',
      'Touch an enemy to stun it, then roll Kirby into it to take its ability; touch Kirby to use it.',
      'Medals hidden in the stages are spent on extras between levels.'
    ]
  };
  var SQ = {
    title: 'Kirby: Squeak Squad', short: 'Squeak Squad',
    lists: [
      ['Levels cleared', 'l', ['1 Prism Plains', '2 Nature Notch', '3 Cushy Cloud', '4 Jam Jungle', '5 Vocal Volcano',
        '6 Ice Island', '7 Secret Sea', '8 Gamble Galaxy']],
      ['Final battle', 'f', ['Dark Nebula']]
    ],
    tips: [
      'The file screen counts treasure chests out of 120: some hold copy scrolls that power up abilities, others spray paints and more.',
      'Kirby\'s stomach, on the touch screen, holds up to five items and abilities: drag two together to mix them.',
      'The Squeaks chase big chests: if one grabs yours, catch it to get the chest back.'
    ]
  };
  var SSU = {
    title: 'Kirby Super Star Ultra', short: 'Super Star Ultra',
    lists: [
      ['Games cleared', 'g', ['Spring Breeze', 'Gourmet Race', 'Dyna Blade', 'The Great Cave Offensive',
        'Revenge of Meta Knight', 'Milky Way Wishes', 'The Arena', 'Revenge of the King', 'Meta Knightmare Ultra',
        'Helper to Hero', 'The True Arena']],
      ['Sub-games played', 's', ['Kirby on the Draw', 'Snack Tracks', 'Kirby Card Swipe']]
    ],
    tips: [
      'The Great Cave Offensive hides 60 treasures.',
      'A copied ability can become a helper: a computer-controlled one in 1-P Adventure, or a second player by DS Wireless.',
      'In Milky Way Wishes Kirby cannot copy by swallowing: each Copy Essence found gives its ability for good.'
    ]
  };
  var MA = {
    title: 'Kirby Mass Attack', short: 'Mass Attack',
    lists: [
      ['Levels cleared', 'l', ['1 Green Grounds', '2 Sandy Canyon', '3 Dedede Resort', '4 Volcano Valley', '5 Necro Nebula']],
      ['Final battle', 'f', ['Necrodeus']]
    ],
    tips: [
      'You lead up to ten Kirbys with the stylus: touch to move them, flick to throw them at enemies.',
      'Every 100 fruit eaten adds a Kirby to the group.',
      'Medals in each stage open the sub-games and more in the Collection.',
      'A Kirby knocked out turns into an angel: catch it before it floats away.'
    ]
  };

  // ------------------------------------------------------------------ ticked by hand
  var ADV = {
    title: "Kirby's Adventure", short: 'Adventure',
    lists: [
      ['Levels cleared', 'l', ['1 Vegetable Valley', '2 Ice Cream Island', '3 Butter Building', '4 Grape Garden',
        '5 Yogurt Yard', '6 Orange Ocean', '7 Rainbow Resort', 'Fountain of Dreams']],
      ['Bosses', 'b', ['Whispy Woods', 'Paint Roller', 'Mr. Shine & Mr. Bright', 'Kracko', 'Heavy Mole', 'Meta Knight',
        'King Dedede', 'Nightmare']]
    ],
    tips: [
      'Each level\'s doors lead to its stages, plus extra rooms: museums, arenas and mini-games.',
      'Museum rooms hold enemies Kirby can swallow for their ability without a fight.',
      'Finishing the game at 100 % opens the Extra Game.'
    ]
  };
  var DL1 = {
    title: "Kirby's Dream Land", short: 'Dream Land',
    lists: [
      ['Stages cleared', 'l', ['Green Greens', 'Castle Lololo', 'Float Islands', 'Bubbly Clouds', 'Mt. DeDeDe']],
      ['Bosses', 'b', ['Whispy Woods', 'Lololo & Lalala', 'Kaboola', 'Kracko', 'King Dedede']],
      ['Extra Game', 'x', ['Extra Game cleared']]
    ],
    tips: [
      'Kirby has no copy abilities here: inhale enemies and spit them back as stars.',
      'On the title screen, UP + SELECT + A starts the Extra Game, with tougher enemies.',
      'On the title screen, DOWN + SELECT + B opens the configuration mode (lives, health, sound test).',
      'Mt. DeDeDe brings back the earlier bosses before King Dedede.',
      'The game keeps no save: each run starts from Green Greens.'
    ]
  };
  var DL2 = {
    title: "Kirby's Dream Land 2", short: 'Dream Land 2',
    lists: [
      ['Levels cleared', 'l', ['1 Grass Land', '2 Big Forest', '3 Ripple Field', '4 Iceberg', '5 Red Canyon',
        '6 Cloudy Park', '7 Dark Castle']],
      ['Rainbow Drops', 'r', ['Rainbow Drop 1', 'Rainbow Drop 2', 'Rainbow Drop 3', 'Rainbow Drop 4', 'Rainbow Drop 5',
        'Rainbow Drop 6', 'Rainbow Drop 7']],
      ['Animal friends met', 'a', ['Rick', 'Kine', 'Coo']],
      ['Final battle', 'f', ['King Dedede', 'Dark Matter']]
    ],
    tips: [
      'Rainbow Drops are hidden in the stages, often behind a puzzle that needs a certain ability or animal friend.',
      'With all seven Rainbow Drops, King Dedede is not the last fight: Dark Matter waits.',
      'Rick runs fast and does not slip on ice; Kine swims against currents; Coo flies through wind.',
      'Each animal friend changes what Kirby\'s copy abilities do.'
    ]
  };
  var KSS = {
    title: 'Kirby Super Star', short: 'Super Star',
    lists: [
      ['Games cleared', 'g', ['Spring Breeze', 'Dyna Blade', 'Gourmet Race', 'The Great Cave Offensive',
        'Revenge of Meta-Knight', 'Milky Way Wishes', 'The Arena']],
      ['Sub-games', 's', ['Samurai Kirby', 'Megaton Punch']],
      ['Great Cave Offensive areas', 'c', ['Sub-Tree', 'Crystal Field', 'Old Tower', 'Garden']],
      ['Final bosses', 'b', ['King Dedede (Spring Breeze)', 'Dyna Blade', 'Wham Bam Rock', 'Meta Knight', 'Marx']]
    ],
    tips: [
      'The Great Cave Offensive hides 60 treasures; the gold total grows as each is found.',
      'Press a button after taking an ability to make a helper from it; a second player can take the helper over.',
      'Milky Way Wishes has no abilities from enemies: Kirby collects Copy Essences instead and switches between them.',
      'Gourmet Race is a race against King Dedede: points come from the food eaten as well as from finishing first.',
      'Samurai Kirby and Megaton Punch are timing games: press the button as soon as the signal shows.'
    ]
  };

  window.KB = { DL3_LEVELS: KDL3_LEVELS, NIDL_LEVELS: NIDL_LEVELS, K64_LEVELS: K64_LEVELS, GAMES: { 1: ADV, 2: DL1, 3: DL2, 4: KSS, 5: DL3, 6: NIDL, 7: AM, 8: K64, 9: CC, 10: SQ, 11: SSU, 12: MA } };
})();
