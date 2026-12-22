// Zelda pack (Retro Companions): The Legend of Zelda and Zelda II (NES) and A Link to the Past (SNES). GPL-3.0-or-later.
// Every address here was found with tests/probe.c: by poking a byte and watching the item screen, the status bar or
// the pause screen change, in a new file of each game (RAM_CLASSIC.md has the list and how each was checked). Names,
// tips and dungeon tables are written by hand. Offsets are the one app's: the NES CPU address, and for the SNES the work
// RAM offset (7E0000 = 0).
(function () {
  'use strict';
  var bits = ZG.bits;
  function rd(off, len) { var b = SHELL.mem(off, len); return b && b.length >= len ? b : null; }

  // ------------------------------------------------------------------ The Legend of Zelda (NES)
  var Z1 = {
    title: 'The Legend of Zelda', short: 'Zelda', color: '#3fbf7f', prize: 'Triforce piece', showPrizes: true,
    finalNote: 'With all eight pieces of the Triforce of Wisdom, the old man lets you into Level 9 on Death Mountain.',
    dungeons: [
      ['Eagle', 'Piece 1', 'Boomerang and Bow', 'Aquamentus', ''],
      ['Moon', 'Piece 2', 'Magical Boomerang', 'Dodongo', ''],
      ['Manji', 'Piece 3', 'Raft', 'Manhandla', ''],
      ['Snake', 'Piece 4', 'Stepladder', 'Gleeok', ''],
      ['Lizard', 'Piece 5', 'Recorder', 'Digdogger', ''],
      ['Dragon', 'Piece 6', 'Magical Rod', 'Gohma', ''],
      ['Demon', 'Piece 7', 'Red Candle', 'Aquamentus', ''],
      ['Lion', 'Piece 8', 'Book of Magic and Magical Key', 'Gleeok', ''],
      ['Death Mountain', '', 'Silver Arrow and Red Ring', 'Ganon', '', 1, '9']
    ],
    beak: '', bossKey: '', trade: null,
    tips: [
      'Small keys are shared: a key found in one level opens doors in any other. The Magical Key opens every door.',
      'Ganon can only be finished with the Silver Arrow, and the Bow to shoot it.',
      'The Blue Ring halves the damage you take and the Red Ring quarters it.',
      'The Letter from the old man lets you buy potions; show it at the shop before buying.',
      'Enter your name as ZELDA to start the Second Quest straight away.'
    ],
    read: function () {
      var a = rd(0x0657, 0x30), z = rd(0x0000, 0x100);
      if (!a || !z) return null;
      var m = function (o) { return a[o - 0x0657]; };
      var hearts = m(0x066F), mode = z[0x12];
      if ((hearts >> 4) < 2 || [0, 1, 0x0E, 0x0F].indexOf(mode) >= 0) return { ok: false };
      var L = { ok: true }, lvl = z[0x10];
      L.here = lvl >= 1 && lvl <= 9 ? lvl - 1 : -1;
      L.place = L.here >= 0 ? 'Level ' + lvl + ' (' + Z1.dungeons[L.here][0] + ')' : 'Hyrule';
      var part = m(0x0670), halves = (hearts & 15) * 2 + (part >= 0x80 ? 2 : part ? 1 : 0);
      L.life = { q: halves * 2, max: (hearts >> 4) + 1 };
      L.rupees = m(0x066D);
      var lv = function (v, names) { return names[v] || names[1]; };
      var sword = m(0x0657), arrows = m(0x0659), rang = m(0x0675) ? 2 : m(0x0674) ? 1 : 0;
      var candle = m(0x065B), potion = m(0x065E), ring = m(0x0662);
      L.items = [
        { n: lv(sword, ['', 'Wooden Sword', 'White Sword', 'Magical Sword']), on: sword > 0 },
        { n: 'Magical Shield', on: !!m(0x0676) },
        { n: 'Bombs', on: m(0x0658) > 0, v: m(0x0658) + '/' + m(0x067C) },
        { n: 'Bow', on: !!m(0x065A) },
        { n: lv(arrows, ['', 'Arrow', 'Silver Arrow']), on: arrows > 0 },
        { n: lv(rang, ['', 'Boomerang', 'Magical Boomerang']), on: rang > 0 },
        { n: lv(candle, ['', 'Blue Candle', 'Red Candle']), on: candle > 0 },
        { n: 'Recorder', on: !!m(0x065C) },
        { n: 'Food', on: !!m(0x065D) },
        { n: potion ? lv(potion, ['', 'Blue Potion', 'Red Potion']) : 'Letter', on: potion > 0 || !!m(0x0666) },
        { n: 'Magical Rod', on: !!m(0x065F) },
        { n: 'Book of Magic', on: !!m(0x0661) },
        { n: 'Raft', on: !!m(0x0660) },
        { n: 'Stepladder', on: !!m(0x0663) },
        { n: 'Power Bracelet', on: !!m(0x0665) },
        { n: lv(ring, ['', 'Blue Ring', 'Red Ring']), on: ring > 0 },
        { n: 'Magical Key', on: !!m(0x0664) }
      ];
      var tri = m(0x0671), comp = m(0x0667), map = m(0x0668);
      L.dungeons = Z1.dungeons.map(function (d, k) {
        var has = function (v, n) { return !!(v >> n & 1); };
        return k < 8 ? { done: has(tri, k), map: has(map, k), compass: has(comp, k), here: L.here === k }
          : { done: false, map: has(m(0x066A), 0), compass: has(m(0x0669), 0), here: L.here === 8 };
      });
      L.counters = [
        { n: 'Triforce pieces', v: bits(tri), max: 8 },
        { n: 'Heart Containers', v: (hearts >> 4) + 1, max: 16 },
        { n: 'Small keys', v: m(0x066E), max: 9, note: m(0x0664) ? 'The Magical Key opens every door.' : '' }
      ];
      L.notes = [];
      return L;
    }
  };

  // ------------------------------------------------------------------ Zelda II: The Adventure of Link (NES)
  var Z2 = {
    title: 'Zelda II: The Adventure of Link', short: 'Zelda II', color: '#ff8a3d', prize: 'Crystal', showPrizes: false, prizeTotal: 6,
    finalNote: 'Set a crystal in each of the six palaces to open the Great Palace in the Valley of Death.',
    dungeons: [
      ['Parapa Palace', 'Crystal', 'Candle', 'Horsehead', ''],
      ['Midoro Palace', 'Crystal', 'Handy Glove', 'Helmethead', ''],
      ['Island Palace', 'Crystal', 'Raft', 'Rebonack', ''],
      ['Maze Island Palace', 'Crystal', 'Boots', 'Carock', ''],
      ['Palace on the Sea', 'Crystal', '', 'Gooma', ''],
      ['Three-Eye Rock Palace', 'Crystal', '', 'Barba', ''],
      ['Great Palace', '', '', 'Thunderbird, then your shadow', '', 1, 'G']
    ],
    beak: '', bossKey: '', trade: null,
    tips: [
      'Experience raises Attack, Magic or Life: when the next level is reached you choose which one goes up, or cancel to keep saving.',
      'Placing a crystal in a palace statue gives you enough experience for your next level.',
      'A game over keeps your levels, spells and items, but your experience goes back to zero.',
      'Wise men in the towns teach the spells; some ask for a favour first.',
      'Palaces have their own keys; the Magic Key from Old Kasuto opens any locked door.'
    ],
    read: function () {
      var a = rd(0x0770, 0x30);
      if (!a) return null;
      var m = function (o) { return a[o - 0x0770]; };
      var mc = m(0x0783), hc = m(0x0784);
      if (hc < 4 || hc > 8 || mc < 4 || mc > 8 || !m(0x0777)) return { ok: false };
      var L = { ok: true, here: -1, place: '' };
      L.life = null;
      L.bars = [{ n: 'Life', v: m(0x0774), max: hc * 32 }, { n: 'Magic', v: m(0x0773), max: mc * 32 }];
      L.money = { n: 'experience', v: m(0x0775) * 256 + m(0x0776) };
      var next = m(0x0770) * 256 + m(0x0771);
      L.items = [['Candle', 0x0785], ['Handy Glove', 0x0786], ['Raft', 0x0787], ['Boots', 0x0788], ['Flute', 0x0789],
        ['Cross', 0x078A], ['Hammer', 0x078B], ['Magic Key', 0x078C]].map(function (i) { return { n: i[0], on: !!m(i[1]) }; });
      L.chips = [{ n: 'Spells', items: ['Shield', 'Jump', 'Life', 'Fairy', 'Fire', 'Reflect', 'Spell', 'Thunder']
        .map(function (s, k) { return { n: s, on: !!m(0x077B + k) }; }) }];
      var placed = Math.max(0, 6 - m(0x0794));
      L.won = placed;
      L.dungeons = Z2.dungeons.map(function () { return { done: false, here: false }; });
      L.counters = [
        { n: 'Attack level', v: m(0x0777), max: 8 },
        { n: 'Magic level', v: m(0x0778), max: 8 },
        { n: 'Life level', v: m(0x0779), max: 8 },
        { n: 'Crystals placed', v: placed, max: 6 },
        { n: 'Heart Containers', v: hc, max: 8 },
        { n: 'Magic Containers', v: mc, max: 8 }
      ];
      L.notes = [next ? 'Next level at ' + next + ' experience.' : ''].filter(Boolean);
      if (m(0x0793)) L.notes.push(m(0x0793) + ' key' + (m(0x0793) === 1 ? '' : 's') + ' in hand.');
      return L;
    }
  };

  // ------------------------------------------------------------------ A Link to the Past (SNES)
  // Dungeon rows in the game's own order (its dungeon number / 2): the map, compass and big key bits are one bit each in
  // a 16-bit pair, dungeon k at bit 15 - k of (second byte << 8 | first byte). Hyrule Castle has two numbers (0 and 1).
  var LTTP_ROWS = [[0, 1], [2], [3], [10], [4], [6], [5], [8], [11], [9], [7], [12], [13]];
  var LTTP = {
    title: 'A Link to the Past', short: 'Link to the Past', color: '#4f8fff', prize: 'Pendant', showPrizes: false, prizeTotal: 3,
    finalNote: 'The three pendants earn the Master Sword; the seven crystals open Ganon\'s Tower.',
    dungeons: [
      ['Hyrule Castle', '', 'Boomerang', '', '', 1, 'HC'],
      ['Eastern Palace', 'Pendant of Courage', 'Bow', 'Armos Knights', ''],
      ['Desert Palace', 'Pendant of Power', 'Power Glove', 'Lanmolas', ''],
      ['Tower of Hera', 'Pendant of Wisdom', 'Moon Pearl', 'Moldorm', ''],
      ['Castle Tower', '', '', 'Agahnim', '', 1, 'CT'],
      ['Palace of Darkness', 'Crystal', 'Magic Hammer', 'Helmasaur King', '', 0, '1'],
      ['Swamp Palace', 'Crystal', 'Hookshot', 'Arrghus', '', 0, '2'],
      ['Skull Woods', 'Crystal', 'Fire Rod', 'Mothula', '', 0, '3'],
      ["Thieves' Town", 'Crystal', "Titan's Mitt", 'Blind', '', 0, '4'],
      ['Ice Palace', 'Crystal', 'Blue Mail', 'Kholdstare', '', 0, '5'],
      ['Misery Mire', 'Crystal', 'Cane of Somaria', 'Vitreous', '', 0, '6'],
      ['Turtle Rock', 'Crystal', 'Mirror Shield', 'Trinexx', '', 0, '7'],
      ["Ganon's Tower", '', 'Red Mail', 'Agahnim', '', 1, 'GT']
    ],
    beak: '', bossKey: 'Big Key', trade: null,
    tips: [
      'Pieces of Heart: four make a Heart Container. There are 24 to find, on top of the containers from the bosses.',
      'The Magic Mirror takes you from the Dark World back to the Light World at the same spot; a shimmer marks the way back.',
      'Bottles can hold potions, fairies or bees. A fairy in a bottle revives you when your hearts run out.',
      'Throw items into the pond at the Waterfall of Wishing, or upgrade bombs and arrows at the Pond of Happiness.',
      'The Medallions (Bombos, Ether, Quake) also open the entrances of Misery Mire and Turtle Rock.'
    ],
    read: function () {
      var z = rd(0x0000, 0x20), d = rd(0x040C, 1);
      if (!z || !d) return null;
      return lttpRead(rd(0xF340, 0x50), z[0x10], !!z[0x1B], d[0]);
    }
  };

  // The save block: 0x50 bytes that are 7EF340-7EF38F on the SNES. mod is the game mode (SNES 7E0010), inside is set
  // indoors (7E001B) and dun the dungeon number (7E040C, 0xFF when in none; null when the version's is not mapped).
  function lttpRead(a, mod, inside, dun) {
      if (!a) return null;
      var m = function (o) { return a[o - 0xF340]; };
      var maxHp = m(0xF36C);
      if (maxHp < 0x18 || maxHp > 0xA0 || mod < 6 || mod === 0x14) return { ok: false };
      var L = { ok: true };
      var row = -1;
      if (inside && dun != null && dun !== 0xFF) LTTP_ROWS.forEach(function (r, k) { if (r.indexOf(dun >> 1) >= 0) row = k; });
      L.here = row;
      L.place = row >= 0 ? LTTP.dungeons[row][0] : inside ? 'Indoors' : m(0xF3CA) & 0x40 ? 'Dark World' : 'Light World';
      L.life = { q: Math.floor(m(0xF36D) / 2), max: maxHp >> 3 };
      L.rupees = m(0xF360) | m(0xF361) << 8;
      var v = function (o) { return m(o); }, lv = function (x, names) { return names[x] || names[names.length - 1]; };
      var bow = v(0xF340), rang = v(0xF341), shroom = v(0xF344), shovel = v(0xF34C), mirror = v(0xF353), glove = v(0xF354);
      var sword = v(0xF359), shield = v(0xF35A), mail = v(0xF35B);
      L.items = [
        { n: lv(sword, ['Sword', "Fighter's Sword", 'Master Sword', 'Tempered Sword', 'Golden Sword']), on: sword > 0 && sword < 5 },
        { n: lv(shield, ['Shield', "Fighter's Shield", 'Fire Shield', 'Mirror Shield']), on: shield > 0 },
        { n: lv(mail, ['Green Mail', 'Blue Mail', 'Red Mail']), on: true },
        { n: bow >= 3 ? 'Bow and Silver Arrows' : 'Bow', on: bow > 0, v: bow ? v(0xF377) + ' arrows' : '' },
        { n: rang > 1 ? 'Magical Boomerang' : 'Boomerang', on: rang > 0 },
        { n: 'Hookshot', on: !!v(0xF342) },
        { n: 'Bombs', on: v(0xF343) > 0, v: v(0xF343) ? String(v(0xF343)) : '' },
        { n: shroom > 1 ? 'Magic Powder' : 'Mushroom', on: shroom > 0 },
        { n: 'Fire Rod', on: !!v(0xF345) }, { n: 'Ice Rod', on: !!v(0xF346) },
        { n: 'Bombos', on: !!v(0xF347) }, { n: 'Ether', on: !!v(0xF348) }, { n: 'Quake', on: !!v(0xF349) },
        { n: 'Lamp', on: !!v(0xF34A) }, { n: 'Magic Hammer', on: !!v(0xF34B) },
        { n: 'Shovel', on: shovel === 1 }, { n: 'Flute', on: shovel > 1 },
        { n: 'Bug-Catching Net', on: !!v(0xF34D) }, { n: 'Book of Mudora', on: !!v(0xF34E) },
        { n: 'Cane of Somaria', on: !!v(0xF350) }, { n: 'Cane of Byrna', on: !!v(0xF351) }, { n: 'Magic Cape', on: !!v(0xF352) },
        { n: 'Magic Mirror', on: mirror > 1 },
        { n: glove > 1 ? "Titan's Mitt" : 'Power Glove', on: glove > 0 },
        { n: 'Pegasus Boots', on: !!v(0xF355) }, { n: "Zora's Flippers", on: !!v(0xF356) }, { n: 'Moon Pearl', on: !!v(0xF357) }
      ];
      var BOTTLE = ['', '', 'empty', 'red potion', 'green potion', 'blue potion', 'fairy', 'bee', 'good bee'];
      L.chips = [{ n: 'Bottles', items: [0, 1, 2, 3].map(function (k) { var b = v(0xF35C + k); return { n: 'Bottle ' + (k + 1), on: b > 0, v: BOTTLE[b] || '' }; }) }];
      var pend = v(0xF374), cry = v(0xF37A);
      L.keys = [{ n: 'Pendant of Courage', on: !!(pend & 4) }, { n: 'Pendant of Power', on: !!(pend & 2) }, { n: 'Pendant of Wisdom', on: !!(pend & 1) }];
      var word = function (o) { return v(o + 1) << 8 | v(o); };
      var cmp = word(0xF364), big = word(0xF366), map = word(0xF368);
      L.dungeons = LTTP.dungeons.map(function (dd, k) {
        var ids = LTTP_ROWS[k], f = function (w) { return ids.some(function (i) { return w >> (15 - i) & 1; }); };
        var keys = 0; ids.forEach(function (i) { keys += v(0xF37C + i); });
        if (k === row && v(0xF36F) !== 0xFF) keys = v(0xF36F);
        return { done: k === 1 ? !!(pend & 4) : k === 2 ? !!(pend & 2) : k === 3 ? !!(pend & 1) : false,
          map: f(map), compass: f(cmp), bossKey: f(big), keys: keys, here: k === row };
      });
      L.won = bits(pend & 7);
      var pieces = v(0xF36B);
      L.counters = [
        { n: 'Pendants', v: bits(pend & 7), max: 3 },
        { n: 'Crystals', v: bits(cry & 0x7F), max: 7 },
        { n: 'Heart Containers', v: maxHp >> 3, max: 20, note: pieces + ' of 4 Pieces of Heart toward the next one' },
        { n: 'Magic', v: v(0xF36E), max: 0x80, note: v(0xF37B) === 2 ? 'Quarter magic' : v(0xF37B) === 1 ? 'Half magic' : '' }
      ];
      L.notes = [];
      return L;
  }

  // A Link to the Past & Four Swords (GBA) keeps the SNES save block in the same order, at 0xA320 (EWRAM 02002320);
  // the game mode is at 0x2BDC (IWRAM 03002BDC: 07 indoors, 09 outdoors, 0E in a text box) and the indoor flag at
  // 0x2BE2. Checked with tests/probe.c on the USA ROM. The dungeon number is not mapped, so the page does not say
  // which dungeon Link is in.
  var LTTPGBA = {};
  Object.keys(LTTP).forEach(function (k) { LTTPGBA[k] = LTTP[k]; });
  LTTPGBA.title = 'A Link to the Past (GBA)'; LTTPGBA.short = 'Link to the Past GBA';
  LTTPGBA.tips = LTTP.tips.concat(['Four Swords, the multiplayer game on the same cartridge, has no page: it needs two to four players and saves nothing the page reads.']);
  LTTPGBA.read = function () {
    var z = rd(0x2BDC, 8);
    if (!z) return null;
    return lttpRead(rd(0xA320, 0x50), z[0], !!z[6], null);
  };

  ZG.GAMES[4] = Z1; ZG.GAMES[5] = Z2; ZG.GAMES[6] = LTTP; ZG.GAMES[8] = LTTPGBA;
})();
