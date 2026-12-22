// Zelda pack (Retro Companions): Phantom Hourglass (DS). GPL-3.0-or-later.
// Every address here was found with tests/probe.c, by poking a byte and watching the item bar, the Collection pages or
// the Sea Chart change, in the USA game (AZEE). Offsets are the one app's: main RAM from 02000000. The game keeps the
// save data in a block on its heap that sits at the same place in every file and from the title screen on
// (0x1BA4CC, starting 44 55); RAM_DS.md has the list and how each address was checked. Names, tips and the temple
// table are written by hand.
(function () {
  'use strict';
  var bits = ZG.bits;
  function rd(off, len) { var b = SHELL.mem(off, len); return b && b.length >= len ? b : null; }
  function u16(b, o) { return b[o] | b[o + 1] << 8; }
  function u32(b, o) { return (b[o] | b[o + 1] << 8 | b[o + 2] << 16) + b[o + 3] * 0x1000000; }

  // Ship parts: 8 kinds of 9, one byte each from 0x1BA524 (0xFF: not found, else how many), in the Collection order.
  var SHIP = [
    ['Anchor', ['Normal Anchor', 'Bell Anchor', 'Iron Anchor', 'Ancient Anchor', 'Swim Ring', 'Sickle Anchor', 'Shell Anchor', 'Weighty Anchor', 'Gem Anchor']],
    ['Prow', ['Passable Prow', 'Bell Prow', 'Drill Prow', 'Mermaid Prow', 'Log Prow', 'Demon Prow', 'Tropical Prow', 'Tourist Prow', 'Golden Prow']],
    ['Hull', ['Standard Hull', 'Bright Hull', 'Iron Hull', 'Stone Hull', 'Vintage Hull', 'Demon Ship', 'Tropical Ship', 'Dignified Ship', 'Golden Hull']],
    ['Cannon', ["Eddo's Cannon", 'Artistic Cannon', 'Strong Cannon', 'Ancient Cannon', 'Meager Cannon', 'Fear Cannon', 'Seapony Cannon', 'Red Cannon', 'Golden Cannon']],
    ['Handrail', ['Simple Handrail', 'Arch Handrail', 'Chain Handrail', 'Pillar Handrail', 'Worn Handrail', 'Spike Handrail', 'Wood Handrail', 'Utility Handrail', 'Golden Handrail']],
    ['Wheel', ['Normal Wheel', 'Paddling Wheel', 'Battle Wheel', 'Rock Wheel', 'Simple Wheel', 'Insect Wheel', 'Shell Wheel', 'Red Wheel', 'Golden Wheel']],
    ['Chimney', ['Normal Chimney', 'Elegant Chimney', 'Parasol Chimney', 'Stone Chimney', 'Strange Chimney', 'Demon Chimney', 'Horn Chimney', 'Tall Chimney', 'Golden Chimney']],
    ['Bridge', ['Steady Bridge', 'Restful Cabin', 'Conning Tower', 'Peaceful Bridge', 'Barrel Shack', 'Demon Prison', 'Shell Apartment', 'Practical Bridge', 'Golden Bridge']]
  ];
  var TREASURE = ['Pink Coral', 'Pearl Necklace', 'Dark Pearl Loop', 'Zora Scale', 'Goron Amber', 'Ruto Crown', 'Helmaroc Plume', 'Regal Ring'];

  var PH = {
    title: 'Phantom Hourglass', short: 'Phantom Hourglass', color: '#3fa7c8', prize: 'Spirit', showPrizes: false, prizeTotal: 3,
    noFlags: true,
    finalNote: 'The Goron, Ice and Mutoh temples each give a Pure Metal; the page does not tick those three yet. ' +
      'Each trip into the Temple of the Ocean King goes deeper, and the Phantom Hourglass sets how long you can stay.',
    dungeons: [
      ['Temple of Fire', 'Power', 'Boomerang', 'Blaaz', ''],
      ['Temple of Wind', 'Wisdom', 'Bombs', 'Cyclok', ''],
      ['Temple of Courage', 'Courage', 'Bow', 'Crayk', ''],
      ['Ghost Ship', '', '', 'Cubus Sisters', '', 1, 'GS'],
      ['Goron Temple', '', 'Bombchus', 'Dongorongo', '', 1, '5'],
      ['Temple of Ice', '', 'Grappling Hook', 'Gleeok', '', 1, '6'],
      ["Mutoh's Temple", '', 'Hammer', 'Eox', '', 1, '7'],
      ['Temple of the Ocean King', '', 'Phantom Hourglass', 'Bellum', '', 1, 'TOK']
    ],
    beak: '', bossKey: '', trade: null,
    tips: [
      'Sand of Hours, left by most temple bosses, adds time to the Phantom Hourglass.',
      'Safe zones in the Temple of the Ocean King stop the sand from running out; Phantoms cannot see you there.',
      'Spirit Gems: take them to the fairy fountain on Spirit Island to raise each Spirit\'s level.',
      'Salvage treasure with the Salvage Arm where a treasure map marks the sea chart.',
      'Ship parts and treasures come from salvage, shops and chests; the Collection screen shows the ones you have.'
    ],
    read: function () {
      var h = rd(0x1BA4CC, 0x150), hp = rd(0x1BA348, 4), am = rd(0x1BA678, 0x10), lv = rd(0x1BA590, 6);
      if (!h || !hp || !am || !lv) return null;
      if (h[0] !== 0x44 || h[1] !== 0x55) return { ok: false };
      var at = function (a) { return h[a - 0x1BA4CC]; };
      var f = function (k) { return at(0x1BA604 + (k >> 3)) >> (k & 7) & 1; };   // the flag bytes from 0x1BA604
      if (!f(0)) return { ok: false };                                                // no sword yet: still on a menu
      var L = { ok: true }, maxQ = u16(hp, 2), curQ = u16(hp, 0);
      if (maxQ < 12 || maxQ > 80 || curQ > maxQ) return { ok: false };
      L.life = { q: curQ, max: maxQ >> 2 };
      L.rupees = at(0x1BA4FE) | at(0x1BA4FF) << 8;
      var bombs = u16(am, 8), arrows = u16(am, 10), chus = u16(am, 14);
      var cap = function (x, list) { return list[x] || list[0]; };
      var quiver = cap(lv[0], [20, 30, 50]), bag = cap(lv[2], [10, 20, 30]), chuBag = cap(lv[4], [10, 20, 30]);
      L.items = [
        { n: 'Sword', on: !!f(0) }, { n: 'Shield', on: !!f(1) },
        { n: 'Boomerang', on: !!f(2) },
        { n: 'Bombs', on: !!f(4), v: f(4) ? bombs + '/' + bag : '' },
        { n: 'Bow', on: !!f(5), v: f(5) ? arrows + '/' + quiver : '' },
        { n: 'Bombchus', on: !!f(7), v: f(7) ? chus + '/' + chuBag : '' },
        { n: 'Shovel', on: !!f(3) }, { n: 'Grappling Hook', on: !!f(6) }, { n: 'Hammer', on: !!f(8) }
      ];
      var sand = Math.round(u32(h, 0x1BA4E8 - 0x1BA4CC) / 60);
      L.keys = [
        { n: 'Phantom Hourglass', on: !!f(32), v: f(32) ? Math.floor(sand / 60) + ':' + ('0' + sand % 60).slice(-2) : '' },
        { n: 'Ghost Key', on: !!f(43) }
      ];
      // Spirits, from the flag bits: [name, found, level 1, level 2], each checked on the Collection screen.
      // Spirit Gems: 0x1BA500 Courage, 0x1BA501 Power, 0x1BA502 Wisdom.
      var gem = { Courage: at(0x1BA500), Power: at(0x1BA501), Wisdom: at(0x1BA502) };
      var spirits = [['Power', 21, 24, 27], ['Wisdom', 22, 25, 28], ['Courage', 20, 23, 26]].map(function (s) {
        return { n: 'Spirit of ' + s[0], on: !!f(s[1]), v: f(s[1]) ? 'Lv' + (f(s[3]) ? 2 : f(s[2]) ? 1 : 0) : '' };
      });
      var charts = at(0x1BA608);
      L.chips = [
        { n: 'Spirits', items: spirits },
        { n: 'Sea Charts', items: [['Southwest', 1], ['Northwest', 2], ['Southeast', 3], ['Northeast', 4]].map(function (c) { return { n: c[0] + ' Sea', on: !!(charts >> c[1] & 1) }; }) }
      ];
      var won = f(20) + f(21) + f(22);
      L.won = won;
      var done = [f(21), f(22), f(20), f(43), 0, 0, 0, 0];
      L.dungeons = PH.dungeons.map(function (d, k) { return { done: !!done[k], keys: null, here: false }; });
      var part = function (o) { var v = at(0x1BA524 + o); return v === 0xFF ? 0 : v; };
      var partsFound = 0;
      L.lists = SHIP.map(function (s, k) {
        var items = s[1].map(function (n, j) { var c = part(k * 9 + j); if (c) partsFound++; return { n: n, on: c > 0, v: c > 1 ? '×' + c : '' }; });
        return { n: 'Ship parts: ' + s[0], items: items };
      });
      var tre = TREASURE.map(function (n, k) { var v = at(0x1BA56C + k); return { n: n, on: v !== 0xFF && v > 0, v: v !== 0xFF && v > 0 ? '×' + v : '' }; });
      L.lists.unshift({ n: 'Treasure', items: tre });
      L.counters = [
        { n: 'Heart Containers', v: maxQ >> 2, max: 20 },
        { n: 'Spirit Gems of Power', v: gem.Power, max: 20 },
        { n: 'Spirit Gems of Wisdom', v: gem.Wisdom, max: 20 },
        { n: 'Spirit Gems of Courage', v: gem.Courage, max: 20 },
        { n: 'Ship parts found', v: partsFound, max: 72 },
        { n: 'Sea Charts', v: bits(charts >> 1 & 15), max: 4 }
      ];
      L.notes = [];
      return L;
    }
  };

  ZG.GAMES[9] = PH;
})();
