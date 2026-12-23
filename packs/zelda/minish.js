// Zelda pack (Retro Companions): The Minish Cap (GBA). GPL-3.0-or-later.
// Every address here was found with tests/probe.c in the USA game (BZME), by poking a byte or a 2-bit field and watching
// the Items, Quest Status and Kinstone Pieces screens or the status bar change. Offsets are the one app's GBA offsets
// (0x08000 on: EWRAM from 02000000). The file being played sits at 0xAAC0 (its name first); on the title and file
// screens that block is all zeros. RAM_CLASSIC.md has the list and how each address was checked. Names, tips and the
// dungeon table are written by hand.
(function () {
  'use strict';
  function rd(off, len) { var b = SHELL.mem(off, len); return b && b.length >= len ? b : null; }

  var MC = {
    title: 'The Minish Cap', short: 'Minish Cap', color: '#3fa7c8', prize: 'Element', showPrizes: false, prizeTotal: 4,
    noFlags: true,
    finalNote: 'The Fortress of Winds gives no Element: its row is ticked by the Ocarina of Wind, found after its boss. ' +
      'Maps, compasses, big keys and small keys are not read. Dark Hyrule Castle is not ticked.',
    dungeons: [
      ['Deepwood Shrine', 'Earth', 'Gust Jar', 'Big Green ChuChu', ''],
      ['Cave of Flames', 'Fire', 'Cane of Pacci', 'Gleerok', ''],
      ['Fortress of Winds', '', 'Mole Mitts', 'Mazaal', '', 1, '3'],
      ['Temple of Droplets', 'Water', 'Flame Lantern', 'Big Octorok', ''],
      ['Palace of Winds', 'Wind', "Roc's Cape", 'Gyorg Pair', ''],
      ['Dark Hyrule Castle', '', '', 'Vaati', '', 1, 'DHC']
    ],
    beak: '', bossKey: '', trade: null,
    tips: [
      'Fuse Kinstones with people (and some signs and trees) that show a thought bubble: L next to them.',
      'Mysterious Shells buy figurines from Carlov in Hyrule Town; collect them all for the Carlov Medal.',
      'The Tiger Scrolls teach sword skills: find the Swiftblade brothers in their dojos.',
      'Shrink at the stumps and pots marked by a Minish portal to reach Minish-sized paths.',
      'Four Pieces of Heart make a Heart Container.'
    ],
    read: function () {
      var f = rd(0xAAC0, 0xC0);
      if (!f) return null;
      if (!f[0]) return { ok: false };                                             // title or file screen: no file yet
      var hp = f[0x2A], max = f[0x2B];
      if (max < 24 || max > 160 || hp > max) return { ok: false };
      // items: a 2-bit field each from 0xAB30, item n at byte n >> 2, bits (n & 3) * 2; 1 = have it
      var it = function (n) { return f[0x70 + (n >> 2)] >> ((n & 3) * 2) & 3; };
      var has = function (n) { return it(n) === 1; };
      var L = { ok: true };
      L.life = { q: hp >> 1, max: max >> 3 };
      L.rupees = f[0x40] | f[0x41] << 8;
      var swords = [[14, 'Four Sword'], [12, 'White Sword (three Elements)'], [11, 'White Sword (two Elements)'], [10, 'White Sword'], [9, "Smith's Sword"]];
      var sw = swords.filter(function (s) { return has(s[0]); })[0];
      var bombs = f[0x2C], arrows = f[0x2D];
      var bombName = has(16) ? 'Remote Bombs' : 'Bombs', bowName = has(18) ? 'Light Arrow' : 'Bow';
      var boom = has(20) ? 'Magical Boomerang' : 'Boomerang', shield = has(22) ? 'Mirror Shield' : 'Small Shield';
      L.items = [
        { n: sw ? sw[1] : 'Sword', on: !!sw },
        { n: shield, on: has(21) || has(22) },
        { n: 'Gust Jar', on: has(25) }, { n: 'Cane of Pacci', on: has(26) },
        { n: boom, on: has(19) || has(20) },
        { n: 'Mole Mitts', on: has(27) }, { n: 'Flame Lantern', on: has(23) },
        { n: bombName, on: has(15) || has(16), v: has(15) || has(16) ? String(bombs) : '' },
        { n: 'Pegasus Boots', on: has(29) }, { n: "Roc's Cape", on: has(28) },
        { n: 'Ocarina of Wind', on: has(31) },
        { n: bowName, on: has(17) || has(18), v: has(17) || has(18) ? String(arrows) : '' }
      ];
      var bottles = [36, 37, 38, 39].filter(has).length;
      var scrolls = 0; for (var n = 80; n < 88; n++) if (has(n)) scrolls++;
      L.keys = [
        { n: 'Bottles', on: bottles > 0, v: bottles ? '×' + bottles : '' },
        { n: 'Grip Ring', on: has(76) }, { n: 'Power Bracelets', on: has(77) }, { n: 'Flippers', on: has(78) },
        { n: 'Tiger Scrolls', on: scrolls > 0, v: scrolls ? '×' + scrolls : '' },
        { n: 'Tingle Trophy', on: has(69) }, { n: 'Carlov Medal', on: has(70) }
      ];
      var el = [has(72), has(73), has(74), has(75)];
      L.chips = [{ n: 'Elements', items: ['Earth', 'Fire', 'Water', 'Wind'].map(function (e, k) { return { n: e + ' Element', on: el[k] }; }) }];
      var shells = f[0x42] | f[0x43] << 8;
      L.dungeons = [el[0], el[1], has(31), el[2], el[3], false].map(function (d) { return { done: d, keys: null, here: false }; });
      L.won = el.filter(Boolean).length;
      // Kinstone bag: 19 piece types from 0xAB58 (0 = empty), each one's count 0x13 bytes on
      var KIN = { gold: [0x65, 0x6D], red: [0x6E, 0x70], blue: [0x71, 0x72], green: [0x73, 0x75] };
      var per = { gold: 0, red: 0, blue: 0, green: 0 }, kinds = [];
      for (var k = 0; k < 19; k++) {
        var t = f[0x98 + k], c = f[0x98 + 0x13 + k];
        if (!c) continue;
        Object.keys(KIN).forEach(function (col) {
          if (t >= KIN[col][0] && t <= KIN[col][1]) { per[col] += c; kinds.push({ col: col, t: t, c: c }); }
        });
      }
      var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
      kinds.sort(function (a, b) { return a.t - b.t; });
      L.lists = [{
        n: 'Kinstone pieces in the bag',
        items: kinds.length ? kinds.map(function (x) { return { n: cap(x.col) + ' piece, shape ' + (x.t - KIN[x.col][0] + 1), on: true, v: '×' + x.c }; })
          : [{ n: 'none', on: false }]
      }];
      // figurines: bits 1-136 from 0xAB0E
      var figs = 0; for (var b = 1; b <= 136; b++) if (f[0x4E + (b >> 3)] >> (b & 7) & 1) figs++;
      L.counters = [
        { n: 'Heart Containers', v: max >> 3, max: 20 },
        { n: 'Pieces of Heart (toward the next)', v: f[0x29] & 3, max: 4 },
        { n: 'Figurines', v: figs, max: 136 },
        { n: 'Mysterious Shells', v: shells, max: 999 },
        { n: 'Tiger Scrolls', v: scrolls, max: 8 }
      ];
      L.chips.push({ n: 'Kinstone pieces in the bag', items: ['gold', 'red', 'blue', 'green'].map(function (c) { return { n: cap(c), on: per[c] > 0, v: '×' + per[c] }; }) });
      L.chips.push({ n: 'Collections', items: [{ n: 'Figurines', on: figs > 0, v: figs + ' / 136' }, { n: 'Mysterious Shells', on: shells > 0, v: String(shells) }] });
      L.notes = [];
      return L;
    }
  };

  ZG.GAMES[11] = MC;
})();
