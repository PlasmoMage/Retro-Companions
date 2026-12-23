// Final Fantasy pack: what is read from the running game. GPL-3.0-or-later.
// Every address here was found with tests/probe.c in the USA SNES games (Final Fantasy II Rev 1, Final Fantasy III
// Rev 1), by poking a byte and watching the main menu, the Item screen or the Espers screen change (RAM.md says how each
// one was checked). Offsets are work RAM (7E0000 = 0). Names are written by hand.
(function () {
  'use strict';
  function rd(off, len) { var b = SHELL.mem(off, len); return b && b.length >= len ? b : null; }
  function u16(b, o) { return b[o] | b[o + 1] << 8; }
  // a believable character: HP and MP within their most, most HP up to 9999, most MP up to 999
  function sane(c) { return c.lv >= 1 && c.lv <= 99 && c.hp <= c.maxHp && c.maxHp >= 1 && c.maxHp <= 9999 && c.mp <= c.maxMp && c.maxMp <= 999; }
  function gil(g) { var v = g[0] | g[1] << 8 | g[2] << 16; return v <= 9999999 ? v : -1; }

  // ---------------------------------------------------------------- Final Fantasy II (IV)
  // 0x1000: five party slots of 0x40 bytes. +0 the character (low 6 bits; 0 = empty), +1 the job (low 4 bits),
  // +2 level, +7 HP, +9 most HP, +0B MP, +0D most MP. 0x1440: 48 [item, count] pairs. 0x16A0: gil (3 bytes).
  var FF4_WHO = [null, 'Cecil', 'Kain', 'Rydia', 'Tellah', 'Edward', 'Rosa', 'Yang', 'Palom', 'Porom', 'Tellah', 'Cecil', 'Tellah',
    'Yang', 'Cid', 'Kain', 'Rosa', 'Rydia', 'Edge', 'FuSoYa', 'Kain', 'Golbez', 'Anna'];
  var FF4_JOB = ['Dark Knight', 'Dragoon', 'Caller', 'Sage', 'Bard', 'White Wizard', 'Karate', 'Black Wizard', 'White Wizard',
    'Paladin', 'Chief', 'Caller', 'Ninja', 'Lunar'];
  // story items, by item number (each read on the Item screen); the order the pack lists them in
  var FF4_KEY = [[0xF0, 'Sand Ruby'], [0xEF, 'Baron Key'], [0xF4, 'Twin Harp'], [0xF1, 'Earth Crystal'], [0xF2, 'Magma Key'],
    [0xF3, 'Luca Key'], [0xF5, 'Dark Crystal'], [0xF6, 'Rat Tail'], [0xF7, 'Adamantite'], [0xF9, 'Pink Tail'], [0xF8, 'Pan'],
    [0xFA, 'Tower Key'], [0xC8, 'Crystal'], [0xEB, 'Carrot'], [0xEC, 'Pass'], [0xED, 'Whistle'], [0xEE, 'Package']];

  function ff4() {
    var p = rd(0x1000, 0x140), inv = rd(0x1440, 0x60), g = rd(0x16A0, 3);
    if (!p || !inv || !g) return null;
    var party = [];
    for (var k = 0; k < 5; k++) {
      var b = k * 0x40, who = p[b] & 0x3F;
      if (!who) continue;
      var c = { n: FF4_WHO[who], job: FF4_JOB[p[b + 1] & 0x0F] || '', lv: p[b + 2],
        hp: u16(p, b + 7), maxHp: u16(p, b + 9), mp: u16(p, b + 0x0B), maxMp: u16(p, b + 0x0D) };
      if (!c.n || !sane(c)) return { ok: false };
      party.push(c);
    }
    if (!party.length || gil(g) < 0) return { ok: false };         // title screen, or nothing loaded yet
    var have = {}, kinds = 0;
    for (var i = 0; i < 48; i++) { var id = inv[i * 2], c = inv[i * 2 + 1]; if (id && id < 0xFE && c) { have[id] = (have[id] || 0) + c; kinds++; } }
    return {
      ok: true, party: party, gil: gil(g), kinds: kinds,
      lists: [{ n: 'Story items in the bag', items: FF4_KEY.map(function (x) { return { n: x[1], on: !!have[x[0]] }; }) }]
    };
  }

  // ---------------------------------------------------------------- Final Fantasy III (VI)
  // 0x1600: 16 characters of 37 bytes. +0 actor (0xFF: not met yet), +2 name (6 bytes, the game's letters), +8 level,
  // +9 HP, +0B most HP, +0D MP, +0F most MP. 0x1860: gil (3 bytes). 0x1869: 256 item numbers (0xFF empty), their counts
  // 0x100 later.
  // 0x1A69 holds the espers one bit each, bit 0 first, in the same order as the pack's Espers list (data.js): Ramuh,
  // Ifrit, Shiva ... Phoenix. Each bit was set on its own and its esper read on the Espers screen.
  function ff6name(b, o) {                                         // the game's letters: A-Z from 0x80, a-z from 0x9A, 0-9 from 0xB4
    var s = '';                                                    // null if a byte is not one of them
    for (var i = 0; i < 6; i++) {
      var c = b[o + i];
      if (c === 0xFF) break;
      if (c >= 0x80 && c <= 0x99) s += String.fromCharCode(65 + c - 0x80);
      else if (c >= 0x9A && c <= 0xB3) s += String.fromCharCode(97 + c - 0x9A);
      else if (c >= 0xB4 && c <= 0xBD) s += String(c - 0xB4);
      else if (c === 0xBF) s += '?';
      else if (c === 0xFE) s += ' ';
      else return null;
    }
    return s.trim() || '?';
  }
  function ff6() {
    var ch = rd(0x1600, 37 * 16), g = rd(0x1860, 3), it = rd(0x1869, 0x200), es = rd(0x1A69, 4);
    if (!ch || !g || !it || !es) return null;
    var party = [];
    for (var k = 0; k < 16; k++) {
      var b = k * 37;
      if (ch[b] === 0xFF) continue;
      var c = { n: ff6name(ch, b + 2), job: k >= 14 ? 'guest' : '', lv: ch[b + 8],
        hp: u16(ch, b + 9), maxHp: u16(ch, b + 0x0B), mp: u16(ch, b + 0x0D), maxMp: u16(ch, b + 0x0F) };
      if (c.n === null || !sane(c)) return { ok: false };
      party.push(c);
    }
    if (!party.length || gil(g) < 0) return { ok: false };
    var kinds = 0;
    for (var i = 0; i < 256; i++) if (it[i] !== 0xFF && it[0x100 + i]) kinds++;
    var have = [];
    for (var j = 0; j < 27; j++) have.push(!!(es[j >> 3] >> (j & 7) & 1));
    return { ok: true, party: party, gil: gil(g), kinds: kinds, espers: have };
  }

  FF.LIVE = { 1: ff4, 2: ff6 };
})();
