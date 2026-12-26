// Metroid pack (Metroid Companion): what each game keeps in memory, and how it is read. GPL-3.0-or-later.
// Every address here was found with tests/probe.c, by poking a byte in a new game and watching the status bar, the
// suit, the shots or Samus's moves change (RAM.md has the list and how each was checked). Names and tips are written
// by hand. Offsets are the app's: the NES CPU address, the Game Boy CPU address, and for the SNES the work RAM offset
// (7E0000 = 0).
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
      var e = rd(0x0106, 2), c = rd(0x6877, 4);
      if (!e || !c) return null;
      var tanks = c[0], full = e[1] >> 4;
      if (tanks > 8 || full > tanks || (e[1] & 15) > 9 || (e[0] >> 4) > 9 || (!(e[1] & 15) && !(e[0] >> 4) && !full)) return { ok: false };
      return {
        ok: true, energy: (e[1] & 15) * 10 + (e[0] >> 4), tanks: tanks, full: full,
        ammo: c[3] ? [{ n: 'Missiles', v: c[2], max: c[3] }] : [],
        items: items([['Morph Ball', 0x10], ['Bombs', 0x01], ['High Jump Boots', 0x02], ['Screw Attack', 0x08], ['Varia', 0x20]], c[1]),
        beams: items([['Long Beam', 0x04], ['Ice Beam', 0x80], ['Wave Beam', 0x40]], c[1])
      };
    }
  };

  // ------------------------------------------------------------------ Metroid II: Return of Samus (Game Boy)
  // D050 energy tanks, D051 energy (BCD), D052 full tanks, D053-D054 missiles (BCD, low byte first), D09A Metroids
  // left (BCD). D045 holds the equipment bits and D04D the weapon in hand (8: missiles), not yet told apart (RAM.md).
  var M2 = {
    title: 'Metroid II: Return of Samus', short: 'Metroid II',
    bosses: ['Arachnus', 'Alpha Metroids', 'Gamma Metroids', 'Zeta Metroids', 'Omega Metroids', 'Queen Metroid'],
    collect: ['Bombs', 'Spring Ball', 'Spider Ball', 'High Jump Boots', 'Space Jump', 'Screw Attack', 'Varia Suit',
      'Ice Beam', 'Wave Beam', 'Spazer', 'Plasma Beam'],
    tips: [
      'The counter at the bottom right is the number of Metroids left on SR388; the earthquakes after clearing an area lower the acid.',
      'Only one beam is carried at a time: a new beam from a Chozo statue replaces the old one, and the statues can swap it back.',
      'The Spider Ball lets Samus roll along walls and ceilings; the Spring Ball lets her jump while rolled up.',
      'Ice Beam is needed at the end: the Metroid larvae near the Queen must be frozen before missiles hurt them.',
      'Missiles refill at the missile stations and energy at the energy stations, both marked on the walls.'
    ],
    read: function () {
      var a = rd(0xD050, 5), m = rd(0xD09A, 1);
      if (!a || !m) return null;
      var tanks = a[0], full = a[2];
      if (tanks > 5 || full > tanks || !isBcd(a[1]) || !isBcd(a[3]) || !isBcd(a[4]) || !isBcd(m[0]) || bcd(m[0]) > 47 || (!a[1] && !full)) return { ok: false };
      return {
        ok: true, energy: bcd(a[1]), tanks: tanks, full: full,
        ammo: [{ n: 'Missiles', v: bcd(a[4]) * 100 + bcd(a[3]) }],
        metroids: bcd(m[0])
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

  window.MT = { GAMES: { 1: M1, 2: M2, 3: SM } };
})();
