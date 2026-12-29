// Metroid pack (Metroid Companion): what each game keeps in memory, and how it is read. GPL-3.0-or-later.
// Every address here was found with tests/probe.c, by poking a byte in a new game and watching the status bar, the
// suit, the shots or Samus's moves change (RAM.md has the list and how each was checked). Names and tips are written
// by hand. Offsets are the app's: the NES CPU address, the Game Boy CPU address, for the SNES the work RAM offset
// (7E0000 = 0), for the GBA IWRAM at 0 (03000000 = 0), for the DS main RAM (02000000 = 0), for the GameCube main RAM
// (80000000 = 0).
(function () {
  'use strict';
  function rd(off, len) { var b = SHELL.mem(off, len); return b && b.length >= len ? b : null; }
  function bcd(v) { return (v >> 4) * 10 + (v & 15); }
  function isBcd(v) { return (v >> 4) < 10 && (v & 15) < 10; }
  function u16(b, o) { return b[o] | b[o + 1] << 8; }
  function items(list, v) { return list.map(function (x) { return { n: x[0], on: !!(v & x[1]) }; }); }

  // ------------------------------------------------------------------ Metroid (NES)
  // 0106-0107: energy (0107 low nibble tens, 0106 high nibble ones; 0107 high nibble the full tanks).
  // 6877 energy tanks, 6878 equipment bits, 6879 missiles, 687A missile capacity: cartridge RAM without a battery.
  // 6886: the length in bytes of the list after it (up to 48 16-bit entries, low byte first) of what Samus has taken,
  // which the password keeps: the top 6 bits the kind, the low 10 a place on the 32x32 map. Kind 8 is an Energy Tank and
  // 9 a Missile Tank: found by entering the user's passwords and checked against them (JUSTIN BAILEY: five kind-8 entries
  // and five tanks, eleven kind-9 and a capacity of 205 = 11 x 5 + 2 x 75 for Kraid and Ridley; the Tourian password:
  // twenty kind-9 and 250 = 20 x 5 + 150, seven kind-8 with six tanks held, the most Samus carries).
  var M1 = {
    title: 'Metroid', short: 'Metroid',
    bosses: ['Kraid', 'Ridley', 'Mother Brain'],
    places: ['Brinstar', 'Norfair', "Kraid's hideout", "Ridley's hideout", 'Tourian'],
    tips: [
      'The Morph Ball is a few rooms to the left of where Samus starts.',
      'Kraid and Ridley must both be beaten before the statues at the Tourian elevator rise.',
      'Metroids in Tourian can only be hurt while frozen: freeze them with the Ice Beam, then hit them with five missiles.',
      'Mother Brain sits behind the Zebetites; each takes several missiles to break.',
      'Wave Beam and Ice Beam replace each other: picking one up drops the other.',
      'The game gives a password when Samus dies; it keeps her items, energy tanks and missiles.'
    ],
    read: function () {
      var e = rd(0x0106, 2), c = rd(0x6877, 4), t = rd(0x6886, 97), et = 0, mt = 0;
      if (!e || !c) return null;
      if (t && t[0] <= 96 && !(t[0] & 1)) for (var i = 0; i < t[0] >> 1; i++) { var k = t[2 + 2 * i] >> 2; if (k === 8) et++; else if (k === 9) mt++; }
      var tanks = c[0], full = e[1] >> 4;
      if (tanks > 8 || full > tanks || (e[1] & 15) > 9 || (e[0] >> 4) > 9 || (!(e[1] & 15) && !(e[0] >> 4) && !full)) return { ok: false };
      return {
        ok: true, energy: (e[1] & 15) * 10 + (e[0] >> 4), tanks: tanks, full: full, etFound: et, mtFound: mt,
        ammo: c[3] ? [{ n: 'Missiles', v: c[2], max: c[3] }] : [],
        items: items([['Morph Ball', 0x10], ['Bombs', 0x01], ['High Jump Boots', 0x02], ['Screw Attack', 0x08], ['Varia', 0x20]], c[1]),
        beams: items([['Long Beam', 0x04], ['Ice Beam', 0x80], ['Wave Beam', 0x40]], c[1])
      };
    }
  };

  // ------------------------------------------------------------------ Metroid II: Return of Samus (Game Boy)
  // D050 energy tanks, D051 energy (BCD), D052 full tanks, D053-D054 missiles (BCD, low byte first), D09A Metroids
  // left (BCD). D045 equipment bits, D055 the beam carried (0 Power, 1 Ice, 2 Wave, 3 Spazer, 4 Plasma; D04D is the
  // weapon in hand, 8 while missiles are selected).
  var M2 = {
    title: 'Metroid II: Return of Samus', short: 'Metroid II',
    bosses: ['Arachnus', 'Alpha Metroids', 'Gamma Metroids', 'Zeta Metroids', 'Omega Metroids', 'Queen Metroid'],
    tips: [
      'The counter at the bottom right is the number of Metroids left on SR388; the earthquakes after clearing an area lower the acid.',
      'Only one beam is carried at a time: a new beam from a Chozo statue replaces the old one, and the statues can swap it back.',
      'The Spider Ball lets Samus roll along walls and ceilings; the Spring Ball lets her jump while rolled up.',
      'Ice Beam is needed at the end: the Metroid larvae near the Queen must be frozen before missiles hurt them.',
      'Missiles refill at the missile stations and energy at the energy stations, both marked on the walls.'
    ],
    read: function () {
      var a = rd(0xD050, 6), m = rd(0xD09A, 1), q = rd(0xD045, 1);
      if (!a || !m || !q) return null;
      var tanks = a[0], full = Math.min(a[2], tanks), beam = a[5];
      if (tanks > 5 || a[2] > 9 || !isBcd(a[1]) || !isBcd(a[3]) || !isBcd(a[4]) || !isBcd(m[0]) || bcd(m[0]) > 47 || (!a[1] && !full) ||
        beam > 4 || q[0] > 0x7F) return { ok: false };
      return {
        ok: true, energy: bcd(a[1]), tanks: tanks, full: full,
        ammo: [{ n: 'Missiles', v: Math.min(999, bcd(a[4]) * 100 + bcd(a[3])) }],
        metroids: bcd(m[0]),
        items: items([['Bombs', 0x01], ['High Jump Boots', 0x02], ['Varia Suit', 0x04], ['Space Jump', 0x08], ['Spring Ball', 0x10],
          ['Spider Ball', 0x20], ['Screw Attack', 0x40]], q[0]),
        beams: ['Power Beam', 'Ice Beam', 'Wave Beam', 'Spazer', 'Plasma Beam'].map(function (n, k) { return { n: n, on: k === beam }; }),
        beamNote: 'One beam at a time: a new one replaces the one carried.'
      };
    }
  };

  // ------------------------------------------------------------------ Super Metroid (SNES)
  // 09A2 equipped and 09A4 collected equipment, 09A6 equipped and 09A8 collected beams (16-bit), 09C2 energy, 09C4
  // capacity, 09C6/09C8 missiles, 09CA/09CC Super Missiles, 09CE/09D0 Power Bombs, 09D4 reserve capacity.
  var SM = {
    title: 'Super Metroid', short: 'Super Metroid',
    bosses: ['Bomb Torizo', 'Spore Spawn', 'Kraid', 'Crocomire', 'Phantoon', 'Botwoon', 'Draygon', 'Golden Torizo', 'Ridley', 'Mother Brain'],
    tips: [
      'The statues in Tourian open once Kraid, Phantoon, Draygon and Ridley are beaten.',
      'Items can be switched off on the pause screen (press R for the equipment page): off items are shown here dimmed.',
      'Spazer and Plasma cannot be used together; Wave, Ice and Charge combine with either.',
      'Reserve tanks keep extra energy: set to AUTO, they refill Samus when her energy runs out.',
      'Many walls hide passages: a Power Bomb or the X-Ray Scope shows breakable blocks.',
      'Wall-jumping: jump into a wall, then press away and jump again as Samus touches it.'
    ],
    read: function () {
      var a = rd(0x09A2, 0x34);
      if (!a) return null;
      var w = function (o) { return u16(a, o - 0x09A2); };
      var energy = w(0x09C2), max = w(0x09C4);
      if (max < 99 || max > 1499 || (max - 99) % 100 || energy > max || w(0x09C8) > 255 || w(0x09CC) > 99 || w(0x09D0) > 99 || w(0x09D4) > 400) return { ok: false };
      var eq = w(0x09A2), got = w(0x09A4), beq = w(0x09A6), bgot = w(0x09A8);
      var tri = function (list, have, on) { return list.map(function (x) { return { n: x[0], on: !!(have & x[1]), off: !!(have & x[1]) && !(on & x[1]) }; }); };
      var ammo = [['Missiles', 0x09C6, 0x09C8], ['Super Missiles', 0x09CA, 0x09CC], ['Power Bombs', 0x09CE, 0x09D0]]
        .filter(function (x) { return w(x[2]); }).map(function (x) { return { n: x[0], v: w(x[1]), max: w(x[2]) }; });
      return {
        ok: true, energy: energy % 100, max: max,
        tanks: (max - 99) / 100, full: Math.floor(energy / 100), reserve: w(0x09D4),
        ammo: ammo,
        items: tri([['Morph Ball', 0x0004], ['Bombs', 0x1000], ['Spring Ball', 0x0002], ['High Jump Boots', 0x0100], ['Speed Booster', 0x2000],
          ['Space Jump', 0x0200], ['Screw Attack', 0x0008], ['Varia Suit', 0x0001], ['Gravity Suit', 0x0020], ['Grapple Beam', 0x4000], ['X-Ray Scope', 0x8000]], got, eq),
        beams: tri([['Charge Beam', 0x1000], ['Ice Beam', 0x0002], ['Wave Beam', 0x0001], ['Spazer', 0x0004], ['Plasma Beam', 0x0008]], bgot, beq)
      };
    }
  };

  // ------------------------------------------------------------------ Metroid Fusion (GBA)
  // IWRAM 3001310 (pack offset 0x1310): energy, capacity, missiles, capacity (16-bit), Power Bombs and capacity (bytes),
  // then three bytes of abilities: beams, missiles and bombs, suit and moves. The counts are there before Samus has the
  // ability (the status screen shows them only after), so a count is shown only with its ability. 300131D, the next
  // byte, is the security level (0-4) and 300002C the sector Samus is in (0 Main Deck, 1-6 Sectors 1-6): found with the
  // user's save (three files: Main Deck at level 4, Sector 6 at level 2, Sector 2 at level 0) and checked by poking
  // each, the map screen following (L1-L3 OPEN; SECTOR 5).
  var MF = {
    title: 'Metroid Fusion', short: 'Fusion',
    hand: [['Bosses', 'b2', ['Arachnus', 'Charge Core-X', 'Zazabi', 'Serris', 'Mega Core-X', 'Wide Core-X', 'B.O.X.', 'Yakuza', 'Nightmare', 'Neo-Ridley', 'SA-X', 'Omega Metroid']]],
    bosses: [],
    tips: [
      'New abilities come from Data Rooms (downloads) and from absorbing the Core-X a boss leaves behind.',
      'Navigation Rooms give the next objective; the map marks them with an N.',
      'Early on the SA-X cannot be beaten: when it appears, get out of its sight.',
      'Absorbing X Parasites from beaten enemies refills energy, missiles and Power Bombs.',
      'Recharge Rooms refill everything; Save Rooms are the only place to save.',
      'Ice Missiles freeze enemies, so they can be used as platforms.'
    ],
    read: function () {
      var a = rd(0x1310, 0x10);
      if (!a) return null;
      var energy = u16(a, 0), max = u16(a, 2), mis = u16(a, 4), mmax = u16(a, 6), beams = a[10], mb = a[11], suit = a[12];
      if (max < 99 || max > 2099 || (max - 99) % 100 || energy > max || mis > mmax || mmax > 999 || a[8] > a[9] || a[9] > 99) return { ok: false };
      var ammo = [], z = rd(0x2C, 1), sec = z && z[0] <= 6 ? z[0] : -1, lock = a[13] <= 4 ? a[13] : -1;
      if (mb & 0x01) ammo.push({ n: 'Missiles', v: mis, max: mmax });
      if (mb & 0x20) ammo.push({ n: 'Power Bombs', v: a[8], max: a[9] });
      return {
        ok: true, sec: sec, lock: lock, energy: energy % 100, max: max, tanks: (max - 99) / 100, full: Math.floor(energy / 100), ammo: ammo,
        groups: [
          ['Beams', items([['Charge Beam', 0x01], ['Wide Beam', 0x02], ['Plasma Beam', 0x04], ['Wave Beam', 0x08], ['Ice Beam', 0x10]], beams)],
          ['Missiles and bombs', items([['Missiles', 0x01], ['Super Missiles', 0x02], ['Ice Missiles', 0x04], ['Diffusion Missiles', 0x08], ['Bombs', 0x10], ['Power Bombs', 0x20]], mb)],
          ['Suit and moves', items([['Morph Ball', 0x40], ['Hi-Jump', 0x01], ['Speed Booster', 0x02], ['Space Jump', 0x04], ['Screw Attack', 0x08], ['Varia Suit', 0x10], ['Gravity Suit', 0x20]], suit)]
        ]
      };
    }
  };
  // ------------------------------------------------------------------ Metroid: Zero Mission (GBA)
  // IWRAM 3001530 (pack offset 0x1530): capacities (energy, missiles: 16-bit; Super Missiles, Power Bombs: bytes), then
  // the counts in the same order; then beams and bombs collected and switched on, suit and moves collected and switched on.
  var ZM = {
    title: 'Metroid: Zero Mission', short: 'Zero Mission',
    hand: [['Bosses', 'b2', ['Deorem', 'Acid Worm', 'Kraid', 'Imago Larva', 'Imago', 'Ridley', 'Mother Brain', 'Ruins Test', 'Mecha Ridley']]],
    bosses: [],
    offNote: 'Dimmed: collected but not working yet (the unknown items work only once Samus has the Fully Powered Suit).',
    tips: [
      'Chozo statues mark the way to the next item on the map: look for the marker after touching one.',
      'Items shown as unknown on the pause screen start working only with the Fully Powered Suit.',
      'Power Grip lets Samus hang from ledges and climb up.',
      'With the Speed Booster, crouch while running at full speed to store a Shinespark, then jump to launch it.',
      'Kraid and Ridley must both be beaten before Tourian opens.'
    ],
    read: function () {
      var a = rd(0x1530, 0x10);
      if (!a) return null;
      var max = u16(a, 0), mmax = u16(a, 2), energy = u16(a, 6), mis = u16(a, 8);
      if (max < 99 || max > 1999 || (max - 99) % 100 || energy > max || mis > mmax || mmax > 999 || a[10] > a[4] || a[11] > a[5]) return { ok: false };
      var tri = function (list, have, on) { return list.map(function (x) { return { n: x[0], on: !!(have & x[1]), off: !!(have & x[1]) && !(on & x[1]) }; }); };
      var ammo = [['Missiles', mis, mmax], ['Super Missiles', a[10], a[4]], ['Power Bombs', a[11], a[5]]]
        .filter(function (x) { return x[2]; }).map(function (x) { return { n: x[0], v: x[1], max: x[2] }; });
      return {
        ok: true, energy: energy % 100, max: max, tanks: (max - 99) / 100, full: Math.floor(energy / 100), ammo: ammo,
        groups: [
          ['Beams and bombs', tri([['Charge Beam', 0x10], ['Long Beam', 0x01], ['Ice Beam', 0x02], ['Wave Beam', 0x04], ['Plasma Beam', 0x08], ['Bombs', 0x80]], a[12], a[13])],
          ['Suit and moves', tri([['Morph Ball', 0x40], ['Power Grip', 0x80], ['Hi-Jump', 0x01], ['Speed Booster', 0x02], ['Space Jump', 0x04], ['Screw Attack', 0x08], ['Varia Suit', 0x10], ['Gravity Suit', 0x20]], a[14], a[15])]
        ]
      };
    }
  };
  // ------------------------------------------------------------------ Metroid Prime Hunters (DS)
  // Main RAM 020DB06E (pack offset 0xDB06E): energy and capacity (16-bit); 020DB0E2 missiles and 020DB0E6 their
  // capacity, in tenths of a missile (the status bar shows 30 as 03); 020DB0E0 Universal Ammo and 020DB0E4 its capacity,
  // the same way. 020DB466 the weapons held (bit = the game's weapon number: 0 Power Beam, 1 Volt Driver, 2 Missiles,
  // 3 Battlehammer, 4 Imperialist, 5 Judicator, 6 Magmaul, 7 Shock Coil, 8 Omega Cannon). Zero in the menus and on the ship.
  // E972C-E972E: the 24 artifacts, three bits for each boss portal in the game's area order (the pause screen's icons).
  var PH_AREAS = ['Alinos (1)', 'Alinos (2)', 'Celestial Archives (1)', 'Celestial Archives (2)', 'Vesper Defense Outpost (1)',
    'Vesper Defense Outpost (2)', 'Arcterra (1)', 'Arcterra (2)'];
  var PH = {
    title: 'Metroid Prime Hunters', short: 'Prime Hunters',
    bosses: [],
    hand: [
      ['Bosses', 'b2', ['Cretaphid', 'Slench', 'Gorea']],
      ['Hunters beaten', 'h', ['Kanden', 'Spire', 'Trace', 'Sylux', 'Noxus', 'Weavel']],
      ['Octoliths', 'o', ['Alinos (1)', 'Alinos (2)', 'Celestial Archives (1)', 'Celestial Archives (2)', 'Arcterra (1)', 'Arcterra (2)', 'Vesper Defense Outpost (1)', 'Vesper Defense Outpost (2)']]
    ],
    liveNote: 'Artifacts: the three each boss portal needs, as the pause screen shows them. Octoliths are ticked by hand on the LOG page.',
    tips: [
      'Every weapon but the Power Beam and missiles draws on Universal Ammo; missiles have their own count.',
      'Switch weapons by touching their icons on the lower screen.',
      'The Scan Visor logs creatures and objects; some doors and switches open only after a scan.',
      'Each of the four areas holds two Octoliths.',
      'Energy Tanks raise the energy by 100; Missile and Universal Ammo expansions raise each capacity.'
    ],
    read: function () {
      var e = rd(0xDB06E, 4), m = rd(0xDB0E0, 8), w = rd(0xDB466, 2), a = rd(0xE972C, 3);
      if (!e || !m || !w || !a) return null;
      var energy = u16(e, 0), max = u16(e, 2), ua = u16(m, 0), mis = u16(m, 2), umax = u16(m, 4), mmax = u16(m, 6), wb = u16(w, 0);
      if (max < 99 || max > 1299 || (max - 99) % 100 || energy > max || mis > mmax || mmax > 9990 || ua > umax || umax > 9990 ||
        (wb & 5) !== 5 || wb > 0x1FF) return { ok: false };
      var art = a[0] | a[1] << 8 | a[2] << 16, ammo = [];
      if (mmax) ammo.push({ n: 'Missiles', v: Math.floor(mis / 10), max: Math.floor(mmax / 10) });
      if (umax) ammo.push({ n: 'Universal Ammo', v: Math.floor(ua / 10), max: Math.floor(umax / 10) });
      return {
        ok: true, energy: energy % 100, max: max, tanks: (max - 99) / 100, full: Math.floor(energy / 100), ammo: ammo,
        art: (function () { var c = 0; for (var i = 0; i < 24; i++) if (art >> i & 1) c++; return c; })(),
        groups: [
          ['Weapons', items([['Volt Driver', 0x02], ['Battlehammer', 0x08], ['Imperialist', 0x10], ['Judicator', 0x20], ['Magmaul', 0x40],
            ['Shock Coil', 0x80], ['Omega Cannon', 0x100]], wb)],
          ['Artifacts', PH_AREAS.map(function (n, k) {
            var c = 0; for (var i = 0; i < 3; i++) if (art >> (k * 3 + i) & 1) c++;
            return { n: n + ' ' + c + '/3', on: c === 3 };
          })]
        ]
      };
    }
  };

  // ------------------------------------------------------------------ Metroid Prime Pinball (DS)
  // 3AFC50: the score (32 bits); 3AFC54 is the copy the counter shows, which counts up to it. 3C1380: the balls left
  // after the one in play (the counter under the score), in a block the game makes when a table starts; 3C1378 holds a
  // main RAM pointer while a table is played and FFFFFFFF in the menus, so the page waits there. The same addresses were
  // found in Multi Mission and Single Mission, on Pirate Frigate and Tallon Overworld, and in a second game after a game
  // over. The artifacts are ticked by hand: none was won in testing, so their count was not found.
  var PP = {
    title: 'Metroid Prime Pinball', short: 'Pinball',
    bosses: ['Omega Pirate', 'Thardus', 'Meta Ridley'],
    placesName: 'Tables reached',
    places: ['Pirate Frigate', 'Tallon Overworld', 'Phazon Mines', 'Phendrana Drifts', 'Artifact Temple', 'Impact Crater'],
    hand: [['Artifacts', 'a', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']]],
    liveNote: 'Artifacts and tables are ticked by hand on the TABLES page.',
    tips: [
      'Multi Mission moves from table to table; twelve artifacts open the way to the last table.',
      'Artifacts come from finishing missions, beating bosses and some prizes.',
      'Missiles are won on Phazon Mines, Power Bombs on Phendrana Drifts.',
      'On Artifact Temple the twelve towers must be lit to open the portal, while Ridley bombs the table.',
      'Single Mission plays one table for score; beating a table\'s boss in Multi Mission opens it there.'
    ],
    read: function () {
      var s = rd(0x3AFC50, 4), b = rd(0x3C1378, 12);
      if (!s || !b) return null;
      var score = (s[0] | s[1] << 8 | s[2] << 16 | s[3] << 24) >>> 0, ptr = (b[0] | b[1] << 8 | b[2] << 16 | b[3] << 24) >>> 0, balls = b[8];
      if (ptr < 0x02000000 || ptr >= 0x02400000 || balls > 9 || b[9] || score > 999999999) return { ok: false };
      return { ok: true, score: score, balls: balls };
    }
  };
  // ------------------------------------------------------------------ Metroid Prime (GameCube, USA, disc revision 2)
  // Main RAM 8045BAC0 holds a pointer to a two-word block whose first word points to the player's state; the state
  // moves from game to game (80DFE700 and 80E02DE0 were seen), the pointer does not. In the state, +0C is the energy
  // (a 32-bit float, all of it: 99 plus 100 for each full tank), +24 the number of item slots (41) and +28 the slots,
  // eight bytes each: the amount, then the capacity (32-bit, big-endian). A capacity above zero means Samus has it.
  // The slots were told apart on the pause screen's Inventory, by giving Samus the slots whose number (plus one) had
  // one bit set, five times, and reading which items it listed: 0 Power Beam, 1 Ice Beam, 2 Wave Beam, 3 Plasma Beam,
  // 4 Missiles, 5 Scan Visor, 6 Morph Ball Bomb, 7 Power Bombs, 9 Thermal Visor, 10 Charge Beam, 12 Grapple Beam,
  // 13 X-Ray Visor, 15 Space Jump Boots, 16 Morph Ball, 17 Combat Visor, 18 Boost Ball, 19 Spider Ball, 20 Power Suit,
  // 21 Gravity Suit, 22 Varia Suit, 23 Phazon Suit, 24 Energy Tanks. Poking the energy to 50 and the missiles to 7 moved
  // the visor's counters to match. The beam combos are not listed one by one there, so they are not read.
  var MP_SLOTS = 41;
  function u32be(b, o) { return (b[o] << 24 | b[o + 1] << 16 | b[o + 2] << 8 | b[o + 3]) >>> 0; }
  function f32be(b, o) { return new DataView(b.buffer, b.byteOffset + o, 4).getFloat32(0, false); }
  function gcPtr(v) { return v >= 0x80000000 && v < 0x81800000 - 0x200 ? v - 0x80000000 : -1; }
  var MP = {
    title: 'Metroid Prime', short: 'Prime',
    bosses: ['Parasite Queen', 'Hive Mecha', 'Incinerator Drone', 'Flaahgra', 'Sheegoth', 'Thardus', 'Omega Pirate', 'Meta Ridley', 'Metroid Prime'],
    hand: [['Chozo Artifacts', 'a', ['Truth', 'Strength', 'Elder', 'Wild', 'Lifegiver', 'Warrior', 'Chozo', 'Nature', 'Sun', 'World', 'Spirit', 'Newborn']]],
    liveNote: 'Energy, the tanks, missiles, Power Bombs and Samus\u2019s equipment are read live. The Chozo Artifacts and bosses are ticked by hand on the LOG page.',
    tips: [
      'Scan everything with the Scan Visor: the Log Book fills in, and some doors and machines answer only to a scan.',
      'Hold the charge button and press the missile button for a beam\u2019s Charge Combo once you have found it.',
      'The Thermal Visor shows warm enemies and machines in the dark; the X-Ray Visor shows what is hidden and invisible.',
      'Save stations refill energy; the map shows them once the area\u2019s map is downloaded.',
      'The twelve Chozo Artifacts open the way into the Impact Crater at the Artifact Temple.'
    ],
    read: function () {
      var a = rd(0x45BAC0, 4); if (!a) return null;
      var o = gcPtr(u32be(a, 0)); if (o < 0) return { ok: false };
      var b = rd(o, 4); if (!b) return null;
      o = gcPtr(u32be(b, 0)); if (o < 0) return { ok: false };
      var s = rd(o, 0x28 + MP_SLOTS * 8); if (!s) return null;
      if (u32be(s, 0x24) !== MP_SLOTS) return { ok: false };
      var amt = function (i) { return u32be(s, 0x28 + i * 8); }, cap = function (i) { return u32be(s, 0x2C + i * 8); };
      var tanks = cap(24), e = f32be(s, 0x0C), max = 99 + 100 * tanks;
      if (tanks > 14 || !(e >= 0 && e <= max + 1) || cap(4) > 250 || amt(4) > cap(4) || cap(7) > 8 || amt(7) > cap(7)) return { ok: false };
      var total = Math.ceil(e), got = function (list) { return list.map(function (x) { return { n: x[0], on: cap(x[1]) > 0 }; }); };
      var ammo = [];
      if (cap(4)) ammo.push({ n: 'Missiles', v: amt(4), max: cap(4) });
      if (cap(7)) ammo.push({ n: 'Power Bombs', v: amt(7), max: cap(7) });
      return {
        ok: true, energy: total % 100, max: max, tanks: tanks, full: Math.floor(total / 100), ammo: ammo,
        groups: [
          ['Arm Cannon', got([['Power Beam', 0], ['Ice Beam', 1], ['Wave Beam', 2], ['Plasma Beam', 3], ['Charge Beam', 10]])],
          ['Visors', got([['Combat Visor', 17], ['Scan Visor', 5], ['Thermal Visor', 9], ['X-Ray Visor', 13]])],
          ['Suits', got([['Power Suit', 20], ['Varia Suit', 22], ['Gravity Suit', 21], ['Phazon Suit', 23]])],
          ['Morph Ball', got([['Morph Ball', 16], ['Morph Ball Bomb', 6], ['Boost Ball', 18], ['Spider Ball', 19], ['Power Bomb', 7]])],
          ['Secondary', got([['Space Jump Boots', 15], ['Grapple Beam', 12]])]
        ]
      };
    }
  };

  // ------------------------------------------------------------------ Metroid Prime 2: Echoes (GameCube, USA)
  // Main RAM 803DCBEC holds a pointer straight to the player's state (8071AA60 as the game starts, 8071F160 in the
  // attract demo: the pointer followed it both times). In the state, +14 is the energy (a 32-bit float, all of it: 99
  // plus 100 for each full tank), +58 the number of item slots (109) and +5C the slots, twelve bytes each: the amount,
  // the capacity, a third word (32-bit, big-endian). The slots were told apart on the pause screen's Inventory, by giving
  // Samus one slot at a time and reading the item it listed: 0 Power Beam, 1 Dark Beam, 2 Light Beam, 3 Annihilator
  // Beam, 4 Super Missile, 5 Darkburst, 6 Sunburst, 7 Sonic Boom, 8 Combat Visor, 9 Scan Visor, 10 Dark Visor, 11 Echo
  // Visor, 12 Varia Suit, 13 Dark Suit, 14 Light Suit, 15 Morph Ball, 16 Boost Ball, 17 Spider Ball, 18 Morph Ball Bomb,
  // 22 Charge Beam, 23 Grapple Beam, 24 Space Jump Boots, 25 Gravity Boost, 26 Seeker Missile Launcher, 27 Screw Attack,
  // 29-31 and 101-106 the Sky Temple Keys (the Inventory files them under Dark Agon (29, 30), Dark Torvus (31, 101),
  // the Ing Hive (102, 103) and the Temple Grounds (104-106)), 32-34 the Dark Agon, 35-37 the Dark Torvus and 38-40 the
  // Ing Hive Temple Keys, 42 Energy Tanks, 43 Power Bombs, 44 Missiles, 107 the Energy Transfer Module. Poking the
  // energy to 40, the missiles to 3, the Dark and Light ammo (45, 46) to 10 and 77 and the tanks to 2 moved the visor's
  // counters to match; 47 is the Items percentage on the pause screen.
  var P2_SLOTS = 109;
  var P2_SKY = [29, 30, 31, 101, 102, 103, 104, 105, 106];
  var P2 = {
    title: 'Metroid Prime 2: Echoes', short: 'Prime 2',
    bosses: ['Dark Alpha Splinter', 'Bomb Guardian', 'Jump Guardian', 'Dark Samus (1)', 'Amorbis', 'Dark Missile Trooper', 'Boost Guardian',
      'Alpha Blogg', 'Grapple Guardian', 'Chykka', 'Spider Guardian', 'Power Bomb Guardian', 'Dark Samus (2)', 'Caretaker Class Drone',
      'Quadraxis', 'Emperor Ing', 'Dark Samus (last)'],
    hand: [['Energy restored to the Great Temple', 'e', ['Agon Wastes', 'Torvus Bog', 'Sanctuary Fortress']]],
    liveNote: 'Energy, the tanks, missiles, beam ammo, Power Bombs, the Temple Keys, the Items percentage and Samus\u2019s equipment are read live. The bosses and the energy restored are ticked by hand on the LOG page.',
    tips: [
      'The Dark Beam and Light Beam spend ammo: shooting dark creatures with light (and light with dark) works best, and pickups of the other colour refill it.',
      'Dark Aether\u2019s air drains energy: stand in the light of a crystal or beacon to stop it, until the Dark and Light Suits protect Samus.',
      'Each temple needs its three Temple Keys before its guardian\u2019s door opens; the Sky Temple needs all nine Sky Temple Keys.',
      'The Echo Visor shows sound: it finds cloaked enemies and the sonic locks that only it can see.',
      'Hold the charge button and press the missile button for a beam\u2019s Charge Combo once you have found it.'
    ],
    read: function () {
      var a = rd(0x3DCBEC, 4); if (!a) return null;
      var o = gcPtr(u32be(a, 0)); if (o < 0) return { ok: false };
      var s = rd(o, 0x5C + P2_SLOTS * 12); if (!s) return null;
      if (u32be(s, 0x58) !== P2_SLOTS) return { ok: false };
      if (!u32be(s, 0x5C)) return { ok: false };                // no Power Beam: the menus, before a game is loaded
      var amt = function (i) { return u32be(s, 0x5C + i * 12); }, cap = function (i) { return u32be(s, 0x60 + i * 12); };
      var tanks = cap(42), e = f32be(s, 0x14), max = 99 + 100 * tanks;
      if (tanks > 14 || !(e >= 0 && e <= max + 1) || cap(44) > 255 || amt(44) > cap(44) || cap(43) > 99 || amt(43) > cap(43) ||
        cap(45) > 999 || cap(46) > 999 || amt(47) > 100) return { ok: false };
      var total = Math.ceil(e), got = function (list) { return list.map(function (x) { return { n: x[0], on: amt(x[1]) > 0 }; }); };
      var n = function (list) { return list.filter(function (i) { return amt(i) > 0; }).length; };
      var ammo = [];
      if (cap(44)) ammo.push({ n: 'Missiles', v: amt(44), max: cap(44) });
      if (amt(1) || amt(3)) ammo.push({ n: 'Dark Ammo', v: amt(45), max: cap(45) });
      if (amt(2) || amt(3)) ammo.push({ n: 'Light Ammo', v: amt(46), max: cap(46) });
      if (cap(43)) ammo.push({ n: 'Power Bombs', v: amt(43), max: cap(43) });
      return {
        ok: true, energy: total % 100, max: max, tanks: tanks, full: Math.floor(total / 100), ammo: ammo,
        missileCap: cap(44), seeker: amt(26) > 0, items: amt(47),
        keys: { sky: n(P2_SKY), agon: n([32, 33, 34]), torvus: n([35, 36, 37]), hive: n([38, 39, 40]) },
        groups: [
          ['Arm Cannon', got([['Power Beam', 0], ['Dark Beam', 1], ['Light Beam', 2], ['Annihilator Beam', 3], ['Charge Beam', 22]])],
          ['Missiles', got([['Missile Launcher', 44], ['Super Missile', 4], ['Seeker Missile Launcher', 26]])],
          ['Charge Combos', got([['Darkburst', 5], ['Sunburst', 6], ['Sonic Boom', 7]])],
          ['Visors', got([['Combat Visor', 8], ['Scan Visor', 9], ['Dark Visor', 10], ['Echo Visor', 11]])],
          ['Suits', got([['Varia Suit', 12], ['Dark Suit', 13], ['Light Suit', 14]])],
          ['Morph Ball', got([['Morph Ball', 15], ['Morph Ball Bomb', 18], ['Boost Ball', 16], ['Spider Ball', 17], ['Power Bomb', 43]])],
          ['Secondary', got([['Space Jump Boots', 24], ['Gravity Boost', 25], ['Grapple Beam', 23], ['Screw Attack', 27], ['Energy Transfer Module', 107]])]
        ]
      };
    }
  };

  // ------------------------------------------------------------------ Metroid Prime 3: Corruption (Wii, USA)
  // MEM1 805C7D80 holds a pointer to an object whose word +24 points to the player's state (809934C0 in every state
  // seen: the menus, the opening cockpit and later; the pointer was found by scanning a memory dump for words that
  // point at the state, and kept because it sits in the game's fixed data). In the state, +0C is the energy (a 32-bit
  // float, all of it), +50 the number of item slots (70) and +54 the slots, twelve bytes each: the amount, the
  // capacity, a third word (32-bit, big-endian). The game's fixed data holds the item types' names in slot order
  // (PowerBeam, PlasmaBeam, ... ShipMissile, ...): the slots Samus has as the game starts (0, 3, 10, 11, 12, 15, 32) are
  // the Power Beam, Charge Upgrade, Morph Ball Bomb, Combat and Scan Visors, Space Jump (DoubleJump) and Morph Ball,
  // and the counts (6 suit kinds, 100 percent, 9 Energy Cells) sit where those names say. Poking the energy to 33
  // moved the visor's counter. The display names below are written by hand.
  var P3_SLOTS = 70;
  var P3 = {
    title: 'Metroid Prime 3: Corruption', short: 'Prime 3',
    bosses: ['Meta Ridley', 'Rundas', 'Mogenar', 'Ghor', 'Helios', 'Gandrayda', 'Omega Ridley', 'Dark Samus', 'Aurora Unit 313'],
    hand: [['Leviathan Seeds destroyed', 's', ['Bryyo', 'Elysia', 'Pirate Homeworld']]],
    liveNote: 'Energy, the tanks, missiles, ship missiles, Energy Cells and Samus\u2019s equipment are read live. The Leviathan Seeds and bosses are ticked by hand on the LOG page.',
    tips: [
      'On a pad the right stick is the Wii Remote\u2019s pointer: aim with it, and push it to an edge of the screen to turn. Hold the Nunchuk\u2019s Z (Y on the pad) to lock on.',
      'Hold L3 and move the right stick to swing the Wii Remote; L2 and R2 shake the Nunchuk and the Wii Remote.',
      'Hypermode spends energy for Phazon-charged shots; Samus\u2019s corruption rises while she stays in it.',
      'The Command Visor calls the gunship to Samus once the ship upgrades let it land, bomb or lift.',
      'Scan everything with the Scan Visor: some doors and machines answer only to a scan.'
    ],
    read: function () {
      var a = rd(0x5C7D80, 4); if (!a) return null;
      var o = gcPtr(u32be(a, 0)); if (o < 0) return { ok: false };
      var b = rd(o + 0x24, 4); if (!b) return null;
      o = gcPtr(u32be(b, 0)); if (o < 0) return { ok: false };
      var s = rd(o, 0x54 + P3_SLOTS * 12); if (!s) return null;
      if (u32be(s, 0x50) !== P3_SLOTS) return { ok: false };
      if (!u32be(s, 0x54)) return { ok: false };                // no Power Beam: the menus, before a game is loaded
      var amt = function (i) { return u32be(s, 0x54 + i * 12); }, cap = function (i) { return u32be(s, 0x58 + i * 12); };
      var tanks = amt(20), e = f32be(s, 0x0C), max = 99 + 100 * tanks;
      if (tanks > 14 || !(e >= 0 && e <= max + 1) || cap(4) > 999 || amt(4) > cap(4) || cap(45) > 99 || amt(45) > cap(45) || amt(22) > 9) return { ok: false };
      var total = Math.ceil(e), got = function (list) { return list.map(function (x) { return { n: x[0], on: amt(x[1]) > 0 }; }); };
      var ammo = [];
      if (cap(4)) ammo.push({ n: 'Missiles', v: amt(4), max: cap(4) });
      if (cap(45)) ammo.push({ n: 'Ship Missiles', v: amt(45), max: cap(45) });
      ammo.push({ n: 'Energy Cells', v: amt(22), max: 9 });
      return {
        ok: true, energy: total % 100, max: max, tanks: tanks, full: Math.floor(total / 100), ammo: ammo,
        groups: [
          ['Arm Cannon', got([['Power Beam', 0], ['Plasma Beam', 1], ['Nova Beam', 2], ['Charge Upgrade', 3], ['Ice Missile', 5], ['Seeker Missile', 6]])],
          ['Visors', got([['Combat Visor', 11], ['Scan Visor', 12], ['Command Visor', 13], ['X-Ray Visor', 14]])],
          ['Morph Ball', got([['Morph Ball', 32], ['Morph Ball Bomb', 10], ['Boost Ball', 33], ['Spider Ball', 34]])],
          ['Secondary', got([['Space Jump Boots', 15], ['Screw Attack', 16], ['Grapple Lasso', 7], ['Grapple Swing', 8], ['Grapple Voltage', 9]])],
          ['Hypermode', got([['Hyper Missile', 37], ['Hyper Ball', 38], ['Hyper Grapple', 39]])],
          ['Gunship', got([['Ship Grapple', 44], ['Ship Missile Launcher', 45]])]
        ]
      };
    }
  };

  window.MT = { GAMES: { 1: M1, 2: M2, 3: SM, 4: MF, 5: ZM, 6: PH, 7: PP, 8: MP, 9: P3, 10: P2 } };
})();
