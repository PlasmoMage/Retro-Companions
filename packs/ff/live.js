// Final Fantasy pack: what is read from the running game. GPL-3.0-or-later.
// Every address here was found with tests/probe.c in the USA games, by poking a byte and watching the game's own menus
// change (RAM.md says how each one was checked). Offsets are the one app's (RetroAchievements') layout: SNES work RAM
// 7E0000 = 0, the NES CPU's address space, GBA IWRAM at 0 and EWRAM at 0x8000, PS1 and DS main RAM at 0. Names are
// written by hand.
// A reader returns { ok, party: [{ n, job, lv, hp, maxHp, mp, maxMp }], gil, kinds, lists: [{ n, items: [{ n, on }] }],
// collect: { 'list name in data.js': [true/false per item] }, counts: [[label, n, of]] }; game.js shows them on PARTY.
(function () {
  'use strict';
  function rd(off, len) { var b = SHELL.mem(off, len); return b && b.length >= len ? b : null; }
  function u16(b, o) { return b[o] | b[o + 1] << 8; }
  // a believable character: HP and MP within their most, most HP up to 9999, most MP up to 999
  function sane(c) { return (c.lv === null || c.lv >= 1 && c.lv <= 99) && c.hp <= c.maxHp && c.maxHp >= 1 && c.maxHp <= 9999 && c.mp <= c.maxMp && c.maxMp <= 999; }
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

  function ff4() { return ff4at(0, FF4_JOB, FF4_KEY); }
  function ff4at(B, JOB, KEY) {
    var p = rd(B + 0x1000, 0x140), inv = rd(B + 0x1440, 0x60), g = rd(B + 0x16A0, 3);
    if (!p || !inv || !g) return null;
    var party = [];
    for (var k = 0; k < 5; k++) {
      var b = k * 0x40, who = p[b] & 0x3F;
      if (!who) continue;
      var c = { n: FF4_WHO[who], job: JOB[p[b + 1] & 0x0F] || '', lv: p[b + 2],
        hp: u16(p, b + 7), maxHp: u16(p, b + 9), mp: u16(p, b + 0x0B), maxMp: u16(p, b + 0x0D) };
      if (!c.n || !sane(c)) return { ok: false };
      party.push(c);
    }
    if (!party.length || gil(g) < 0) return { ok: false };         // title screen, or nothing loaded yet
    var have = {}, kinds = 0;
    for (var i = 0; i < 48; i++) { var id = inv[i * 2], c = inv[i * 2 + 1]; if (id && id < 0xFE && c) { have[id] = (have[id] || 0) + c; kinds++; } }
    return {
      ok: true, party: party, gil: gil(g), kinds: kinds,
      lists: [{ n: 'Story items in the bag', items: KEY.map(function (x) { return { n: x[1], on: !!have[x[0]] }; }) }]
    };
  }

  // Final Fantasy IV (Final Fantasy Chronicles, PS1, USA): the SNES game's memory at 0xD0000, laid out as above, with the
  // same character, job and item numbers. Only the names differ: jobs and story items as this translation's menus show
  // them (the menus shorten some; Magma is named as on the SNES).
  var FF4C_JOB = ['Dark Knight', 'Dragoon', 'Summoner', 'Sage', 'Bard', 'White Mage', 'Monk', 'Black Mage', 'White Mage',
    'Paladin', 'Engineer', 'Summoner', 'Ninja', 'Lunarian'];
  var FF4C_KEY = [[0xF0, 'Sand Ruby'], [0xEF, 'Baron Key'], [0xF4, 'Twin Harp'], [0xF1, 'Earth Crystal'], [0xF2, 'Magma Key'],
    [0xF3, 'Necklace'], [0xF5, 'Dark Crystal'], [0xF6, 'Rat Tail'], [0xF7, 'Adamant'], [0xF9, 'Pink Tail'], [0xF8, 'Pan'],
    [0xFA, 'Tower Key'], [0xC8, 'Crystal'], [0xEB, 'Gysahl'], [0xEC, 'Pass'], [0xED, 'Whistle'], [0xEE, 'Bomb Ring']];
  function ff4c() { return ff4at(0xD0000, FF4C_JOB, FF4C_KEY); }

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
  // 0x1A6E: what each of the first 12 characters knows of the 54 spells, 54 bytes each in the order below: 0 not
  // started, 1-99 the percent learned so far, 0xFF learned. A character's +1E is the esper worn (the Espers list's
  // order; 0xFF none). Both were written and read on the Magic and Espers screens.
  var FF6_SPELL = ['Fire', 'Ice', 'Bolt', 'Poison', 'Drain', 'Fire 2', 'Ice 2', 'Bolt 2', 'Bio', 'Fire 3', 'Ice 3', 'Bolt 3',
    'Break', 'Doom', 'Pearl', 'Flare', 'Demi', 'Quartr', 'X-Zone', 'Meteor', 'Ultima', 'Quake', 'W Wind', 'Merton', 'Scan',
    'Slow', 'Rasp', 'Mute', 'Safe', 'Sleep', 'Muddle', 'Haste', 'Stop', 'Bserk', 'Float', 'Imp', 'Rflect', 'Shell', 'Vanish',
    'Haste2', 'Slow2', 'Osmose', 'Warp', 'Quick', 'Dispel', 'Cure', 'Cure 2', 'Cure 3', 'Life', 'Life 2', 'Antdot', 'Remedy',
    'Regen', 'Life 3'];
  function ff6magic(c, k, esper, sp, names) {                    // c.magic: the esper worn and the spells, for one character
    var m = { esper: esper === 0xFF ? -1 : esper, learned: [], partial: [] };
    if (sp && k < 12) for (var i = 0; i < names.length; i++) {
      var v = sp[i];
      if (v === 0xFF) m.learned.push(names[i]); else if (v > 0 && v < 100) m.partial.push({ n: names[i], pc: v });
    }
    m.total = sp && k < 12 ? names.length : 0;
    c.magic = m;
    return c;
  }
  var FF6_ESPER_AT = [];                                        // where each esper bit is in the pack's lists
  for (var e6 = 0; e6 < 27; e6++) FF6_ESPER_AT.push(['Espers', e6]);
  // The bag (SNES 0x1869, PS1 the same at 0x2E000 higher): 256 item numbers (0xFF empty), their counts 0x100 later.
  function ff6bag(it, names) {
    var bag = [];
    for (var i = 0; i < 256; i++) {
      var id = it[i], n = it[0x100 + i];
      if (id === 0xFF || !n) continue;
      bag.push({ n: names && names[id] || 'Item ' + id, c: n });
    }
    return bag;
  }
  // Item names, read from your ROM once (none are kept in this pack): 256 records of 13 bytes, an icon then 12 letters
  // (A-Z from 0x80, a-z from 0x9A, 0-9 from 0xB4, 0xFE a space, 0xFF padding). The table is found by its first two
  // names (Dirk, then MithrilKnife 13 bytes on), so a copier header or another revision does not matter.
  var ff6Names = null, ff6NamesTried = false;
  function romBytes(off, len) {
    if (SHELL.rom) { var r = SHELL.rom(off, len); return r && r.length ? r : null; }
    var t = SHELL.N && SHELL.N.rom ? SHELL.N.rom(off, len) : '';
    if (!t) return null;
    var b = atob(t), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u;
  }
  var FF6_PUNCT = { 0xC3: "'", 0xC4: '-', 0xC5: '.', 0xBE: '!', 0xBF: '?', 0xC1: ':', 0xC6: ',' };
  function ff6names() {
    if (ff6Names || ff6NamesTried) return ff6Names;
    var r = romBytes(0, 0x400000);
    if (!r || r.length < 0x10000) return null;                     // no ROM yet: try again next tick
    ff6NamesTried = true;
    for (var o = 1; o + 13 * 256 <= r.length; o++) {
      if (r[o] !== 0x83 || r[o + 1] !== 0xA2 || r[o + 2] !== 0xAB || r[o + 3] !== 0xA4 || r[o + 4] !== 0xFF) continue;
      if (r[o + 13] !== 0x8C || r[o + 14] !== 0xA2 || r[o + 15] !== 0xAD || r[o + 16] !== 0xA1) continue;
      var out = [];
      for (var k = 0; k < 256; k++) {
        var t = '';
        for (var j = 0; j < 12; j++) {
          var c = r[o + k * 13 + j];
          if (c >= 0x80 && c <= 0x99) t += String.fromCharCode(65 + c - 0x80);
          else if (c >= 0x9A && c <= 0xB3) t += String.fromCharCode(97 + c - 0x9A);
          else if (c >= 0xB4 && c <= 0xBD) t += String.fromCharCode(48 + c - 0xB4);
          else if (c === 0xFE) t += ' ';
          else if (FF6_PUNCT[c]) t += FF6_PUNCT[c];
        }
        out.push(t.trim());
      }
      ff6Names = out;
      break;
    }
    return ff6Names;
  }
  function ff6() {
    var ch = rd(0x1600, 37 * 16), g = rd(0x1860, 3), it = rd(0x1869, 0x200), es = rd(0x1A69, 4), sp = rd(0x1A6E, 54 * 12);
    if (!ch || !g || !it || !es) return null;
    var party = [];
    for (var k = 0; k < 16; k++) {
      var b = k * 37;
      if (ch[b] === 0xFF) continue;
      var c = { n: ff6name(ch, b + 2), job: k >= 14 ? 'guest' : '', lv: ch[b + 8],
        hp: u16(ch, b + 9), maxHp: u16(ch, b + 0x0B), mp: u16(ch, b + 0x0D), maxMp: u16(ch, b + 0x0F) };
      if (c.n === null || !sane(c)) return { ok: false };
      party.push(ff6magic(c, k, ch[b + 0x1E], sp && sp.subarray(k * 54, k * 54 + 54), FF6_SPELL));
    }
    if (!party.length || gil(g) < 0) return { ok: false };
    var kinds = 0;
    for (var i = 0; i < 256; i++) if (it[i] !== 0xFF && it[0x100 + i]) kinds++;
    var have = [];
    for (var j = 0; j < 27; j++) have.push(!!(es[j >> 3] >> (j & 7) & 1));
    return { ok: true, title: 'Characters met', party: party, gil: gil(g), kinds: kinds, collect: { Espers: have }, esperAt: FF6_ESPER_AT,
      bag: ff6bag(it, ff6names()) };
  }

  // ---------------------------------------------------------------- Final Fantasy (NES)
  // Cartridge RAM. 0x6100: four characters of 0x40 bytes. +00 class, +01 status (bit 0 dead, bit 1 stone), +02 name (4
  // letters: 0-9 from 0x80, A-Z from 0x8A, a-z from 0xA4, 0xFF a space), +0A HP, +0C most HP, +26 level less one.
  // 0x601C: gil (3 bytes). 0x6021-0x6031: the story items, one byte each, in the order of the pack's Story items list
  // (Lute ... Canoe). 0x6032-0x6035: the four orbs, lit when not 0.
  var FF1_CLASS = ['Fighter', 'Thief', 'Black Belt', 'Red Mage', 'White Mage', 'Black Mage', 'Knight', 'Ninja', 'Master',
    'Red Wizard', 'White Wizard', 'Black Wizard'];
  function ff1name(b, o) {
    var s = '';
    for (var i = 0; i < 4; i++) {
      var c = b[o + i];
      if (c >= 0x80 && c <= 0x89) s += String(c - 0x80);
      else if (c >= 0x8A && c <= 0xA3) s += String.fromCharCode(65 + c - 0x8A);
      else if (c >= 0xA4 && c <= 0xBD) s += String.fromCharCode(97 + c - 0xA4);
      else if (c === 0xBE) s += '\'';
      else if (c === 0xC2) s += '-';
      else if (c === 0xFF || c === 0) s += ' ';
      else return null;
    }
    return s.trim() || '?';
  }
  function ff1() {
    var p = rd(0x6100, 0x100), g = rd(0x601C, 3), k = rd(0x6020, 0x20);
    if (!p || !g || !k) return null;
    var party = [];
    for (var i = 0; i < 4; i++) {
      var b = i * 0x40, st = p[b + 1];
      var c = { n: ff1name(p, b + 2), job: (FF1_CLASS[p[b]] || '') + (st & 1 ? ', dead' : st & 2 ? ', stone' : ''), lv: p[b + 0x26] + 1,
        hp: u16(p, b + 0x0A), maxHp: u16(p, b + 0x0C), mp: 0, maxMp: 0 };
      if (c.n === null || !FF1_CLASS[p[b]] || !sane(c) || c.maxHp > 999 || c.lv > 50) return { ok: false };
      party.push(c);
    }
    var v = gil(g);
    if (v < 0 || v > 999999) return { ok: false };
    var story = [], orbs = 0;
    for (var j = 1; j <= 17; j++) story.push(k[j] !== 0);
    for (var q = 0x12; q <= 0x15; q++) if (k[q]) orbs++;
    return { ok: true, party: party, gil: v, collect: { 'Story items': story }, counts: [['Orbs lit', orbs, 4]] };
  }

  // ---------------------------------------------------------------- Final Fantasy Mystic Quest (SNES)
  // 0x1000: Benjamin, 0x1080: the partner (none: level byte 0xFF), 0x80 bytes each. +00 name (16 letters: A-Z from
  // 0x9A, a-z from 0xB4, 0-9 from 0x90, 0x03 pads), +10 level, +11 experience (3 bytes), +14 HP, +16 most HP.
  // 0x0E84: GP (3 bytes). 0x0EA6-0x0EA7: the 16 key items, one bit each, top bit first, in the Item screen's order:
  // Elixir ... Mobius Crest (the pack's Key items list), then the Sand, River, Sun and Sky Coins.
  function mqname(b, o) {
    var s = '';
    for (var i = 0; i < 16; i++) {
      var c = b[o + i];
      if (c >= 0x9A && c <= 0xB3) s += String.fromCharCode(65 + c - 0x9A);
      else if (c >= 0xB4 && c <= 0xCD) s += String.fromCharCode(97 + c - 0xB4);
      else if (c >= 0x90 && c <= 0x99) s += String(c - 0x90);
      else if (c === 0x03 || c === 0) break;
      else if (c === 0xFF) s += ' ';
      else return null;
    }
    return s.trim() || '?';
  }
  function ffmq() {
    var p = rd(0x1000, 0x100), g = rd(0x0E84, 3), k = rd(0x0EA6, 2);
    if (!p || !g || !k) return null;
    var party = [];
    for (var i = 0; i < 2; i++) {
      var b = i * 0x80;
      if (i && p[b + 0x10] === 0xFF) continue;                     // no partner now
      var c = { n: mqname(p, b), job: i ? 'partner' : '', lv: p[b + 0x10], hp: u16(p, b + 0x14), maxHp: u16(p, b + 0x16), mp: 0, maxMp: 0 };
      if (c.n === null || !sane(c) || c.lv > 41) return { ok: false };
      party.push(c);
    }
    var v = gil(g);
    if (v < 0 || v > 99999) return { ok: false };
    var bits = k[0] << 8 | k[1], keys = [], coins = [];
    for (var j = 0; j < 16; j++) (j < 12 ? keys : coins).push(!!(bits & 0x8000 >> j));
    return { ok: true, party: party, gil: v, money: 'GP', collect: { 'Key items': keys, Coins: coins } };
  }

  // ---------------------------------------------------------------- Final Fantasy IV Advance (GBA)
  // EWRAM (0x8000 = 02000000). 0xE9E6: the five party slots (front row first; 0xFF empty), each a character number.
  // 0xE9F8: the characters, 0x48 bytes each: +00 HP, +02 most HP, +04 MP, +06 most MP, +0A class (the list below),
  // +0B level, +40 experience. 0xED58: their names, 8 letters each (A-Z from 0xA3, a-z from 0xBD, 0xFF ends).
  // 0xEEE4: the bag, [item u16, count u16] pairs; story items use the SNES numbers. 0xF2BC: gil (u32; the menu shows
  // at most 9,999,999).
  var FF4A_JOB = ['Dark Knight', 'Dragoon', 'White Mage', 'Summoner', 'Engineer', 'Sage', 'Prince', 'Monk', 'Black Mage',
    'White Mage', 'Ninja', 'Lunarian', 'Paladin', 'Summoner'];
  var FF4A_KEY = [[0xF0, 'Sand Ruby'], [0xEF, 'Baron Key'], [0xF4, 'Twin Harp'], [0xF1, 'Earth Crystal'], [0xF2, 'Magma Rock'],
    [0xF3, 'Luca\'s Necklace'], [0xF5, 'Dark Crystal'], [0xF6, 'Rat Tail'], [0xF7, 'Adamantite'], [0xF9, 'Pink Tail'],
    [0xF8, 'Frying Pan'], [0xFA, 'Dr. Lugae\'s Key'], [0xC8, 'Crystal'], [0xEB, 'Gysahl Greens'], [0xEC, 'Membership Pass'],
    [0xED, 'Gysahl Whistle'], [0xEE, 'Bomb Ring']];
  function gbaname(b, o, n) {                                      // A-Z from 0xA3, a-z from 0xBD; other letters left out
    var s = '';
    for (var i = 0; i < n; i++) {
      var c = b[o + i];
      if (c === 0xFF || c === 0) break;
      if (c >= 0xA3 && c <= 0xBC) s += String.fromCharCode(65 + c - 0xA3);
      else if (c >= 0xBD && c <= 0xD6) s += String.fromCharCode(97 + c - 0xBD);
    }
    return s || '?';
  }
  function u32(b, o) { return (b[o] | b[o + 1] << 8 | b[o + 2] << 16) + b[o + 3] * 0x1000000; }
  function ff4a() {
    var sl = rd(0xE9E6, 5), ch = rd(0xE9F8, 0x48 * 14), nm = rd(0xED58, 8 * 14), bag = rd(0xEEE4, 0x2B8), g = rd(0xF2BC, 4);
    if (!sl || !ch || !nm || !bag || !g) return null;
    var party = [];
    for (var i = 0; i < 5; i++) {
      var k = sl[i];
      if (k === 0xFF) continue;
      if (k > 13) return { ok: false };
      var b = k * 0x48;
      var c = { n: gbaname(nm, k * 8, 8), job: FF4A_JOB[ch[b + 0x0A]] || '', lv: ch[b + 0x0B],
        hp: u16(ch, b), maxHp: u16(ch, b + 2), mp: u16(ch, b + 4), maxMp: u16(ch, b + 6) };
      if (!sane(c)) return { ok: false };
      party.push(c);
    }
    var v = u32(g, 0);
    if (!party.length || v > 999999999) return { ok: false };
    var have = {}, kinds = 0;
    for (var j = 0; j < bag.length; j += 4) { var id = u16(bag, j), n = u16(bag, j + 2); if (id && n) { have[id] = true; kinds++; } }
    return { ok: true, party: party, gil: Math.min(v, 9999999), kinds: kinds,
      lists: [{ n: 'Story items in the bag', items: FF4A_KEY.map(function (x) { return { n: x[1], on: !!have[x[0]] }; }) }] };
  }

  // ---------------------------------------------------------------- Final Fantasy V Advance (GBA)
  // 0x15ABC: the four party members, 0x64 bytes each. +00 who (low 3 bits: the list below), +01 job (the list below),
  // +02 level, +04 experience (3 bytes), +08 HP, +0A most HP, +0C MP, +0E most MP. 0x160D4: gil (u32).
  var FF5_WHO = ['Bartz', 'Lenna', 'Galuf', 'Faris', 'Krile'];
  var FF5_JOB = ['Knight', 'Monk', 'Thief', 'Dragoon', 'Ninja', 'Samurai', 'Berserker', 'Ranger', 'Mystic Knight', 'White Mage',
    'Black Mage', 'Time Mage', 'Summoner', 'Blue Mage', 'Red Mage', 'Beastmaster', 'Chemist', 'Geomancer', 'Bard', 'Dancer',
    'Necromancer', 'Oracle', 'Cannoneer', 'Gladiator', 'Mime', 'Freelancer'];
  // The jobs and abilities, mapped by writing them and reading the Job and Ability screens:
  // 0x15F80: each party member's jobs, 0x34 bytes each (26 u16 in the job list's order): the top 4 bits are the job
  // level, the low 12 the ABP towards the next. 0x16050: abilities learned, one byte each. 0x16054: what each member has
  // learned, 0x20 bytes each, one bit per ability number (bit 0 first; FF5_ABIL below). Member +21, +22: the abilities
  // set in command slots 2 and 3 (the same numbers). Members are in party order everywhere.
  // Every number below was read on the Ability screen with only its bit set. Magic comes in levels: one bit per level.
  var FF5_ABIL = [
    [0x06, 'Guard', 'Guard'], [0x07, '', 'Kick'], [0x08, 'Focus', 'Store'], [0x09, 'Chakra', 'Chkra'], [0x0A, 'Flee', 'Flee'],
    [0x0B, 'Steal', 'Steal'], [0x0C, 'Mug', 'Mug'], [0x0D, 'Jump', 'Jump'], [0x0E, 'Lance', 'Lance'], [0x0F, 'Smoke', 'Dustb'],
    [0x10, 'Image', 'Twin'], [0x11, 'Throw', 'Throw'], [0x12, 'Mineuchi', 'Sslap'], [0x13, 'Zeninage', '$toss'],
    [0x14, 'Iainuki', 'Fdraw'], [0x15, 'Animals', 'Critt'], [0x16, 'Aim', 'Aim'], [0x17, 'Rapid Fire', 'Sshot'],
    [0x18, 'Call', 'Call'], [0x19, 'Check', 'Check'], [0x1A, 'Scan', 'View'], [0x1B, 'Calm', 'Tame'], [0x1C, 'Control', 'Cntrl'],
    [0x1D, 'Catch', 'Catch'], [0x1E, '', 'Free'], [0x1F, 'Mix', 'Mix'], [0x20, 'Drink', 'Drink'], [0x21, 'Recover', 'Recvr'],
    [0x22, 'Revive', 'Rvive'], [0x23, 'Gaia', 'Earth'], [0x25, 'Hide', 'Hide'], [0x26, '', 'Ready'], [0x28, 'Sing', 'Sing'],
    [0x29, 'Flirt', 'Flirt'], [0x2A, 'Dance', 'Dance'], [0x2B, 'Mimic', 'Mimic'],
    [0x2C, 'Spellblade', 'Sword', 6], [0x32, 'White', 'White', 6], [0x38, 'Black', 'Black', 6], [0x3E, 'Time', 'Time', 6],
    [0x44, 'Summon', 'Summn', 5], [0x49, 'Red', 'Red', 3], [0x4C, 'Dualcast', 'Redx2'], [0x4D, 'Blue', 'Blue'],
    [0x57, 'Dark Arts', '', 5], [0x5C, 'Oath', ''], [0x5D, 'Condemn', ''], [0x5E, 'Predict', ''], [0x5F, 'Open Fire', ''],
    [0x60, 'Combine', ''], [0x61, 'Bladeblitz', ''], [0x62, 'Finisher', ''],
    [0x80, 'Equip Shields', 'EqShield'], [0x81, 'Equip Armor', 'EqArmor'], [0x82, 'Equip Ribbons', 'EqRibbon'],
    [0x83, 'Equip Swords', 'EqSword'], [0x84, 'Equip Lances', 'EqLance'], [0x85, 'Equip Katanas', 'EqKatana'],
    [0x86, 'Equip Axes', 'EqAxe'], [0x87, 'Equip Bows', 'EqBow'], [0x88, 'Equip Whips', 'EqWhip'], [0x89, 'Equip Harps', 'EqHarp'],
    [0x8A, 'Artful Dodger', 'Footwork'], [0x8B, 'HP +10%', 'HP+10%'], [0x8C, 'HP +20%', 'HP+20%'], [0x8D, 'HP +30%', 'HP+30%'],
    [0x8E, 'MP +10%', 'MP+10%'], [0x8F, 'MP +30%', 'MP+30%'], [0x90, 'Barehanded', 'Barefist'], [0x91, 'Two-Handed', '2-handed'],
    [0x92, 'Dual-Wield', '2-swords'], [0x93, 'Pharmacology', 'Medicine'], [0x94, 'Cover', 'Cover'], [0x95, 'Counter', 'Counter'],
    [0x96, 'Shirahadori', 'Swrdgrab'], [0x97, 'Learning', 'Learning'], [0x98, 'Magic Shell', 'Magiwall'],
    [0x99, 'Berserk', 'Berserk'], [0x9A, 'Vigilance', 'Caution'], [0x9B, 'First Strike', 'Firstatk'],
    [0x9C, 'Find Passages', 'Secret'], [0x9D, 'Light Step', 'Antitrap'], [0x9E, 'Find Pits', 'Findhole'],
    [0x9F, 'Equip Rods', 'EqRod'], [0xA0, 'Sprint', 'Dash'], [0xA1, 'Undead', ''], [0xA2, 'ABP Up', ''], [0xA3, 'Read Ahead', ''],
    [0xA4, 'EXP Up', ''], [0xA5, 'Lure', ''], [0xA6, 'Long Reach', '']];
  // the highest level of each job, as the Job screen shows it for a job mastered (Freelancer and Bare have none)
  var FF5_JOBMAX = [6, 7, 7, 3, 5, 5, 2, 4, 7, 7, 7, 7, 6, 4, 4, 4, 5, 3, 3, 3, 7, 4, 3, 4, 1, 0];
  var FF5P_JOBMAX = [6, 7, 7, 3, 5, 5, 2, 4, 7, 7, 7, 7, 6, 4, 4, 4, 5, 3, 3, 3, 1, 0];
  function ff5name(id, ps) {                                     // an ability number's name, magic by its family
    for (var i = FF5_ABIL.length - 1; i >= 0; i--) { var a = FF5_ABIL[i]; if (id >= a[0] && id < a[0] + (a[3] || 1)) return a[ps ? 2 : 1]; }
    return '';
  }
  // c.jobs, c.eq and c.learned for one member: has(id) says whether the ability numbered id is learned
  function ff5abil(c, jt, nJob, max, has, ps, slots, count) {
    c.jobs = [];
    for (var j = 0; j < nJob; j++) { var v = u16(jt, j * 2); c.jobs.push({ lv: Math.min(v >> 12, max[j]), abp: v & 0xFFF, max: max[j] }); }
    c.eq = slots.map(function (id) { return ff5name(id, ps); }).filter(String);
    c.learned = [];
    FF5_ABIL.forEach(function (a) {
      var n = a[ps ? 2 : 1], k = 0;
      if (!n) return;
      for (var l = 0; l < (a[3] || 1); l++) if (has(a[0] + l, l, a[0])) k++;
      if (k) c.learned.push({ n: a[3] ? n + ' (Lv ' + (k > 1 ? '1-' : '') + k + ')' : n, k: a[0] >= 0x80 ? 's' : a[3] || a[0] >= 0x2C && a[0] < 0x5C ? 'm' : 'c' });
    });
    c.count = count;
    return c;
  }
  function ff5a() {
    var p = rd(0x15ABC, 0x64 * 4), g = rd(0x160D4, 4), jt = rd(0x15F80, 0x34 * 4), lb = rd(0x16050, 4 + 0x20 * 4);
    if (!p || !g) return null;
    var party = [];
    for (var i = 0; i < 4; i++) {
      var b = i * 0x64;
      var c = { n: FF5_WHO[p[b] & 7], job: FF5_JOB[p[b + 1]], lv: p[b + 2],
        hp: u16(p, b + 8), maxHp: u16(p, b + 0x0A), mp: u16(p, b + 0x0C), maxMp: u16(p, b + 0x0E) };
      if (!c.n || !c.job || !sane(c)) return { ok: false };
      if (jt && lb) {
        var L = lb.subarray(4 + i * 0x20, 4 + i * 0x20 + 0x20);
        ff5abil(c, jt.subarray(i * 0x34, i * 0x34 + 0x34), 26, FF5_JOBMAX, function (id) { return !!(L[id >> 3] >> (id & 7) & 1); },
          false, [p[b + 0x21], p[b + 0x22]], lb[i]);
      }
      party.push(c);
    }
    var v = u32(g, 0);
    if (v > 9999999) return { ok: false };
    return { ok: true, party: party, gil: v, jobNames: FF5_JOB };
  }

  // ---------------------------------------------------------------- Final Fantasy VI Advance (GBA)
  // The SNES game's block, 0x8000 higher: 0x9600 the 16 characters (37 bytes each, as above), 0x9850 one byte each for
  // the party they are in (low 3 bits: party 1-3, 0 none; bits 3-4: the slot), 0x9860 gil (3 bytes). Names use the
  // GBA's letters (A-Z from 0x20, a-z from 0x3A). A character's +1E is the esper worn (the bit order below; 0xFF none).
  // 0x9869: what each of the first 12 characters knows of the 57 spells, 64 bytes each in the order below (0 not
  // started, 1-99 percent, 0xFF learned). 0x41000: the espers, one bit each (4 bytes): the SNES game's 27 in its order,
  // then Leviathan, Cactuar, Diabolos, Gilgamesh. All written and read on the Magic and Espers screens. Not read: the bag.
  function ff6aname(b, o) {
    var s = '';
    for (var i = 0; i < 6; i++) {
      var c = b[o + i];
      if (c === 0 || c === 0xFF) break;
      if (c >= 0x20 && c <= 0x39) s += String.fromCharCode(65 + c - 0x20);
      else if (c >= 0x3A && c <= 0x53) s += String.fromCharCode(97 + c - 0x3A);
      else return null;
    }
    return s || '?';
  }
  var FF6A_SPELL = ['Fire', 'Blizzard', 'Thunder', 'Poison', 'Drain', 'Fira', 'Blizzara', 'Thundara', 'Bio', 'Firaga',
    'Blizzaga', 'Thundaga', 'Break', 'Death', 'Holy', 'Flare', 'Gravity', 'Graviga', 'Banish', 'Meteor', 'Ultima', 'Quake',
    'Tornado', 'Meltdown', 'Libra', 'Slow', 'Rasp', 'Silence', 'Protect', 'Sleep', 'Confuse', 'Haste', 'Stop', 'Berserk',
    'Float', 'Imp', 'Reflect', 'Shell', 'Vanish', 'Hastega', 'Slowga', 'Osmose', 'Teleport', 'Quick', 'Dispel', 'Cure',
    'Cura', 'Curaga', 'Raise', 'Arise', 'Poisona', 'Esuna', 'Regen', 'Reraise', 'Flood', 'Gravija', 'Valor'];
  var FF6A_ESPER_AT = FF6_ESPER_AT.concat([['GBA espers', 0], ['GBA espers', 2], ['GBA espers', 3], ['GBA espers', 1]]);
  // The bag: 0x41010, 288 item numbers (0xFF empty), their counts 0x120 later (0x41130). Names as the Item screen
  // shows them, written by hand; the numbers are the SNES game's, with the GBA's names.
  var FF6A_ITEM = ['Dagger', 'Mythril Knife', 'Main Gauche', 'Air Knife', 'Thief\'s Knife', 'Assassin\'s Dagger', 'Man-Eater',
    'Swordbreaker', 'Gladius', 'Valiant Knife', 'Mythril Sword', 'Great Sword', 'Rune Blade', 'Flametongue', 'Icebrand',
    'Thunder Blade', 'Bastard Sword', 'Stoneblade', 'Blood Sword', 'Enhancer', 'Crystal Sword', 'Falchion', 'Soul Sabre',
    'Organyx', 'Excalibur', 'Zantetsuken', 'Lightbringer', 'Ragnarok', 'Ultima Weapon', 'Mythril Spear', 'Trident',
    'Heavy Lance', 'Partisan', 'Holy Lance', 'Golden Spear', 'Radiant Lance', 'Impartisan', 'Kunai', 'Kodachi', 'Sakura',
    'Sasuke', 'Ichigeki', 'Kagenui', 'Ashura', 'Kotetsu', 'Kiku-ichimonji', 'Kazekiri', 'Murasame', 'Masamune', 'Murakumo',
    'Mutsunokami', 'Healing Rod', 'Mythril Rod', 'Flame Rod', 'Ice Rod', 'Thunder Rod', 'Poison Rod', 'Holy Rod',
    'Gravity Rod', 'Punisher', 'Magus Rod', 'Chocobo Brush', 'Da Vinci Brush', 'Magical Brush', 'Rainbow Brush', 'Shuriken',
    'Fuma Shuriken', 'Pinwheel', 'Chain Flail', 'Moonring Blade', 'Morning Star', 'Boomerang', 'Rising Sun', 'Hawkeye',
    'Bone Club', 'Sniper', 'Wing Edge', 'Cards', 'Darts', 'Death Tarot', 'Viper Darts', 'Dice', 'Fixed Dice',
    'Metal Knuckles', 'Mythril Claws', 'Kaiser Knuckles', 'Venom Claws', 'Burning Fist', 'Dragon Claws', 'Tigerfang',
    'Buckler', 'Heavy Shield', 'Mythril Shield', 'Golden Shield', 'Aegis Shield', 'Diamond Shield', 'Flame Shield',
    'Ice Shield', 'Thunder Shield', 'Crystal Shield', 'Genji Shield', 'Tortoise Shield', 'Cursed Shield', 'Paladin\'s Shield',
    'Force Shield', 'Leather Cap', 'Hairband', 'Plumed Hat', 'Beret', 'Magus Hat', 'Bandana', 'Iron Helm', 'Hypno Crown',
    'Priest\'s Miter', 'Green Beret', 'Twist Headband', 'Mythril Helm', 'Tiara', 'Golden Helm', 'Tiger Mask', 'Red Cap',
    'Mystery Veil', 'Circlet', 'Royal Crown', 'Diamond Helm', 'Black Cowl', 'Crystal Helm', 'Oath Veil', 'Cat-Ear Hood',
    'Genji Helm', 'Thornlet', 'Saucer', 'Leather Armor', 'Cotton Robe', 'Kenpo Gi', 'Iron Armor', 'Silk Robe',
    'Mythril Vest', 'Ninja Gear', 'White Dress', 'Mythril Mail', 'Gaia Gear', 'Mirage Vest', 'Golden Armor', 'Power Sash',
    'Luminous Robe', 'Diamond Vest', 'Red Jacket', 'Force Armor', 'Diamond Armor', 'Black Garb', 'Magus Robe',
    'Crystal Mail', 'Regal Gown', 'Genji Armor', 'Reed Cloak', 'Minerva Bustier', 'Tabby Suit', 'Chocobo Suit',
    'Moogle Suit', 'Nutkin Suit', 'Behemoth Suit', 'Snow Scarf', 'Noiseblaster', 'Bioblaster', 'Flash', 'Chainsaw',
    'Debilitator', 'Drill', 'Air Anchor', 'Auto Crossbow', 'Flame Scroll', 'Water Scroll', 'Lightning Scroll',
    'Invisibility Scroll', 'Shadow Scroll', 'Silver Spectacles', 'Star Pendant', 'Peace Ring', 'Amulet', 'White Cape',
    'Jeweled Ring', 'Fairy Ring', 'Barrier Ring', 'Mythril Glove', 'Protect Ring', 'Hermes Sandals', 'Reflect Ring',
    'Angel Wings', 'Angel Ring', 'Knight\'s Code', 'Dragoon Boots', 'Zephyr Cloak', 'Princess Ring', 'Cursed Ring',
    'Earring', 'Gigas Glove', 'Blizzard Orb', 'Berserker Ring', 'Thief\'s Bracer', 'Guard Bracelet', 'Hero\'s Ring',
    'Ribbon', 'Muscle Belt', 'Crystal Orb', 'Gold Hairpin', 'Celestriad', 'Brigand\'s Glove', 'Gauntlet', 'Genji Glove',
    'Hyper Wrist', 'Master\'s Scroll', 'Prayer Beads', 'Black Belt', 'Heiji\'s Jitte', 'Fake Mustache', 'Soul of Thamasa',
    'Dragon Horn', 'Merit Award', 'Memento Ring', 'Safety Bit', 'Lich Ring', 'Molulu\'s Charm', 'Ward Bangle',
    'Miracle Shoes', 'Alarm Earring', 'Gale Hairpin', 'Sniper Eye', 'Growth Egg', 'Tintinnabulum', 'Sprint Shoes',
    'Rename Card', 'Potion', 'Hi-Potion', 'X-Potion', 'Ether', 'Hi-Ether', 'X-Ether', 'Elixir', 'Megalixir',
    'Phoenix Down', 'Holy Water', 'Antidote', 'Eye Drops', 'Gold Needle', 'Remedy', 'Sleeping Bag', 'Tent',
    'Green Cherry', 'Magicite Shard', 'Super Ball', 'Echo Screen', 'Smoke Bomb', 'Teleport Stone', 'Dried Meat'];
  function ff6a() {
    var ch = rd(0x9600, 37 * 16), pt = rd(0x9850, 16), g = rd(0x9860, 3), sp = rd(0x9869, 64 * 12), es = rd(0x41000, 4),
      it = rd(0x41010, 0x240);
    if (!ch || !pt || !g) return null;
    var party = [];
    for (var k = 0; k < 16; k++) {
      var at = pt[k];
      if (!(at & 7) || (at & 7) > 3) continue;
      var b = k * 37;
      var c = { n: ff6aname(ch, b + 2), job: [k >= 14 ? 'guest' : '', (at & 7) > 1 ? 'party ' + (at & 7) : ''].filter(String).join(', '), lv: ch[b + 8],
        hp: u16(ch, b + 9), maxHp: u16(ch, b + 0x0B), mp: u16(ch, b + 0x0D), maxMp: u16(ch, b + 0x0F), at: (at & 7) * 4 + (at >> 3 & 3) };
      if (k >= 14 && c.mp === 255 && c.maxMp === 255) c.mp = c.maxMp = 0;   // guests without magic: the menu shows no MP
      if (c.n === null || !sane(c)) return { ok: false };
      var e = ch[b + 0x1E];
      party.push(ff6magic(c, k, e === 0xFF || e < 31 ? e : 0xFF, sp && sp.subarray(k * 64, k * 64 + 57), FF6A_SPELL));
    }
    if (!party.length || gil(g) < 0) return { ok: false };
    party.sort(function (a, b) { return a.at - b.at; });
    var r = { ok: true, party: party, gil: gil(g), esperAt: FF6A_ESPER_AT };
    if (it) {
      var bag = [];
      for (var i = 0; i < 0x120; i++) {
        var id = it[i], n = it[0x120 + i];
        if (id < FF6A_ITEM.length && n) bag.push({ n: FF6A_ITEM[id], c: n });
      }
      r.bag = bag; r.kinds = bag.length;
    }
    if (es) {
      var have = [], more = [false, false, false, false];
      for (var j = 0; j < 31; j++) {
        var on = !!(es[j >> 3] >> (j & 7) & 1);
        if (j < 27) have.push(on); else more[FF6A_ESPER_AT[j][1]] = on;
      }
      r.collect = { Espers: have, 'GBA espers': more };
    }
    return r;
  }

  // ---------------------------------------------------------------- Final Fantasy Tactics Advance (GBA)
  // The clan's units, 0x108 bytes each, in the order of the Party screen (No. 1, 2, ...); bytes counted from the
  // level at 0x8089: -2 job (the list below), +0 level, +0F HP, +11 most HP, +13 MP, +15 most MP. A level of 0 ends
  // the list. Only the leader's name is kept in memory (0x9F1C, 2 bytes a letter: 0x80 then A-Z from 0xB0, a-z from
  // 0xCA); the others come from the game's own list, so they show by number. 0x9F64: clan funds (u32).
  // 0xA1A0: the clan's name (letters as above); +14 clan level, +15 clan points.
  var FFTA_JOB = ['', '', 'Soldier', 'Paladin', 'Fighter', 'Thief', 'Ninja', 'White Mage', 'Black Mage', 'Illusionist',
    'Blue Mage', 'Archer', 'Hunter', 'Warrior', 'Dragoon', 'Defender', 'Gladiator', 'White Monk', 'Bishop', 'Templar',
    'White Mage', 'Black Mage', 'Time Mage', 'Illusionist', 'Alchemist', 'Beastmaster', 'Morpher', 'Sage', 'Fencer',
    'Elementalist', 'Red Mage', 'White Mage', 'Summoner', 'Archer', 'Assassin', 'Sniper', 'Animist', 'Mog Knight',
    'Gunner', 'Thief', 'Juggler', 'Gadgeteer', 'Black Mage', 'Time Mage', 'Goblin', 'Red Cap', 'Jelly', 'Ice Flan',
    'Cream', 'Bomb', 'Grenade', 'Icedrake', 'Firewyrm', 'Thundrake', 'Lamia', 'Lilith', 'Antlion', 'Jawbreaker',
    'Toughskin', 'Blade Biter', 'Tonberry', 'Masterberry', 'Red Panther', 'Coeurl', 'Malboro', 'Big Malboro', 'Floateye',
    'Ahriman', 'Zombie', 'Vampire', 'Sprite', 'Titania'];
  FFTA_JOB[83] = 'Runeseeker'; FFTA_JOB[84] = 'Hermetic';
  function fftaname(b, o, n) {                                    // '' when it is not a name
    var s = '';
    for (var j = 0; j < n; j++) {
      var ch = b[o + j * 2 + 1];
      if (b[o + j * 2] !== 0x80) break;
      if (ch >= 0xB0 && ch <= 0xC9) s += String.fromCharCode(65 + ch - 0xB0);
      else if (ch >= 0xCA && ch <= 0xE3) s += String.fromCharCode(97 + ch - 0xCA);
      else return '';
    }
    return s;
  }
  function ffta() {
    var u = rd(0x8087, 0x108 * 24), g = rd(0x9F64, 4), cl = rd(0xA1A0, 0x16), me = rd(0x9F1C, 16);
    if (!u || !g || !cl || !me) return null;
    var party = [];
    for (var i = 0; i < 24; i++) {
      var b = i * 0x108 + 2;
      if (!u[b]) break;
      var c = { n: 'No. ' + (i + 1), job: FFTA_JOB[u[b - 2]] || '', lv: u[b],
        hp: u16(u, b + 0x0F), maxHp: u16(u, b + 0x11), mp: u16(u, b + 0x13), maxMp: u16(u, b + 0x15) };
      if (!sane(c)) return { ok: false };
      party.push(c);
    }
    var v = u32(g, 0), clan = fftaname(cl, 0, 10), lead = fftaname(me, 0, 8);
    if (party.length && lead) party[0].n += ' ' + lead;
    if (!party.length || v > 9999999 || cl[0x14] < 1 || cl[0x14] > 99) return { ok: false };
    return { ok: true, title: 'Clan ' + (clan || '?') + ', level ' + cl[0x14], party: party, gil: v,
      counts: [['Clan points', cl[0x15], 0]] };
  }

  // ---------------------------------------------------------------- Final Fantasy I & II: Dawn of Souls (GBA)
  // Names in both games are full-width letters, 2 bytes each: 0x82 then A-Z from 0x60, a-z from 0x81; 0 ends.
  // Final Fantasy I: four characters of 0x48 bytes from 0xA6C8; from the name at +4: +0D class (FF1_GBA_CLASS),
  // +0F level, +14 HP, +16 most HP, +18 MP, +1A most MP. 0xAAB4: gil (u32).
  // Final Fantasy II: four characters of 0x80 bytes from 0x9F30; from the name at +2: +10 HP, +12 most HP, +14 MP,
  // +16 most MP (the game has no levels). An empty slot has no name. 0xA134: gil (u32).
  // The reader returns part 0 or 1 for the game it finds running.
  var FF1_GBA_CLASS = ['Warrior', 'Thief', 'Monk', 'Red Mage', 'White Mage', 'Black Mage', 'Knight', 'Ninja', 'Master',
    'Red Wizard', 'White Wizard', 'Black Wizard'];
  function sjis(b, o, n) {                                          // null when it is not a name
    var s = '';
    for (var i = 0; i < n; i++) {
      var a = b[o + i * 2], c = b[o + i * 2 + 1];
      if (a === 0) break;
      if (a !== 0x82) return null;
      if (c >= 0x60 && c <= 0x79) s += String.fromCharCode(65 + c - 0x60);
      else if (c >= 0x81 && c <= 0x9A) s += String.fromCharCode(97 + c - 0x81);
      else return null;
    }
    return s;
  }
  function dos1() {
    var b = rd(0xA6C8, 0x48 * 4), g = rd(0xAAB4, 4);
    if (!b || !g) return null;
    var party = [];
    for (var i = 0; i < 4; i++) {
      var o = i * 0x48 + 4, n = sjis(b, o, 6);
      var c = { n: n, job: FF1_GBA_CLASS[b[o + 0x0D]], lv: b[o + 0x0F],
        hp: u16(b, o + 0x14), maxHp: u16(b, o + 0x16), mp: u16(b, o + 0x18), maxMp: u16(b, o + 0x1A) };
      if (!n || !c.job || !sane(c)) return null;
      party.push(c);
    }
    var v = u32(g, 0);
    return v <= 999999 ? { ok: true, part: 0, party: party, gil: v } : null;
  }
  function dos2() {
    var b = rd(0x9F30, 0x80 * 4), g = rd(0xA134, 4);
    if (!b || !g) return null;
    var party = [];
    for (var i = 0; i < 4; i++) {
      var o = i * 0x80 + 2, n = sjis(b, o, 6);
      if (!n) { if (i) continue; return null; }
      var c = { n: n, lv: null, hp: u16(b, o + 0x10), maxHp: u16(b, o + 0x12), mp: u16(b, o + 0x14), maxMp: u16(b, o + 0x16) };
      if (!sane(c)) return null;
      party.push(c);
    }
    var v = u32(g, 0);
    return v <= 999999 ? { ok: true, part: 1, party: party, gil: v } : null;
  }
  function dos() {
    if (!rd(0x9F30, 4)) return null;
    return dos1() || dos2() || { ok: false };
  }

  // ---------------------------------------------------------------- Final Fantasy VII (PS1, USA)
  // The save data sits in main RAM from 0x9C6E4, laid out as on the memory card (card block + 0x200). Text: byte + 0x20
  // is the letter, 0xFF ends. 0x9C738: nine characters of 0x84 bytes (the record's own id at +00: 0 Cloud ... 8 Cid;
  // records 6 and 7 hold Young Cloud (9) and Sephiroth (10) until Cait Sith and Vincent join): +01 level, +10 name
  // (12), +22 Limit Breaks learned (bits 0-1 level 1, 3-4 level 2, 6-7 level 3, 9 level 4), +2C HP, +30 MP, +38 most HP,
  // +3A most MP, +40 sixteen materia slots of [id, AP x3]. 0x9CBDC: the three in the party (record numbers, FF empty).
  // 0x9CE60: 200 materia in stock. Enemy Skill materia (id 2C) keeps the 24 skills it has learned as AP bits, FFFFFF
  // when mastered. 0x9D260: gil (u32). 0x9D4A8: chocobo stalls 1-4, 16 bytes each, +0F colour (3 black, 4 gold);
  // 0x9D5A8: the six stall names (6 letters each). 0x9D588: disc (1-3). 0x9D5F0: the place name shown in the menu.
  var FF7_LIMIT_BITS = [0, 1, 3, 4, 6, 7, 9];
  var FF7_LIMIT_LIST = ['Cloud\'s Limit Breaks', 'Barret\'s Limit Breaks', 'Tifa\'s Limit Breaks', 'Aeris\'s Limit Breaks',
    'Red XIII\'s Limit Breaks', 'Yuffie\'s Limit Breaks', null, 'Vincent\'s Limit Breaks', 'Cid\'s Limit Breaks'];
  var FF7_RARE = [0x2B, 0x13, 0x14, 0x15, 0x23, 0x48, 0x46, 0x12, 0x11, 0x2C, 0x30, 0x49, 0x5A];
  function ff7text(b, o, n) {                                       // null when it is not text
    var s = '';
    for (var i = 0; i < n; i++) {
      var c = b[o + i];
      if (c === 0xFF) break;
      if (c > 0x5E) return null;
      s += String.fromCharCode(c + 0x20);
    }
    return s.trim();
  }
  function ff7() {
    var B = 0x9C6E4, sv = rd(B, 0x10F4);
    if (!sv) return null;
    var R = 0x9C738 - B, P = 0x9CBDC - B;
    for (var k = 0; k < 9; k++) {
      var id = sv[R + k * 0x84];
      if (id !== k && !(k === 6 && id === 9) && !(k === 7 && id === 10)) return { ok: false };
    }
    var disc = sv[0x9D588 - B], g = u32(sv, 0x9D260 - B);
    if (disc < 1 || disc > 3 || g > 999999999) return { ok: false };
    var party = [];
    for (var i = 0; i < 3; i++) {
      var k2 = sv[P + i];
      if (k2 === 0xFF) continue;
      if (k2 === 9 || k2 === 10) k2 -= 3;
      if (k2 > 8) return { ok: false };
      var o = R + k2 * 0x84, n = ff7text(sv, o + 0x10, 12);
      var c = { n: n || '?', job: 'Limit level ' + sv[o + 0x0E], lv: sv[o + 1],
        hp: u16(sv, o + 0x2C), maxHp: u16(sv, o + 0x38), mp: u16(sv, o + 0x30), maxMp: u16(sv, o + 0x3A) };
      if (n === null || !sane(c)) return { ok: false };
      party.push(c);
    }
    if (!party.length) return { ok: false };
    // every materia: the nine characters' slots and the stock
    var have = {}, eskill = 0, j;
    function mat(o) {
      var m = sv[o];
      if (m === 0xFF) return;
      have[m] = true;
      if (m === 0x2C) eskill |= (sv[o + 1] === 0xFF && sv[o + 2] === 0xFF && sv[o + 3] === 0xFF) ? 0xFFFFFF : sv[o + 1] | sv[o + 2] << 8 | sv[o + 3] << 16;
    }
    for (k = 0; k < 9; k++) for (j = 0; j < 16; j++) mat(R + k * 0x84 + 0x40 + j * 4);
    for (j = 0; j < 200; j++) mat(0x9CE60 - B + j * 4);
    var collect = {}, bits = [];
    collect['Summon materia'] = []; for (j = 0x4A; j <= 0x59; j++) collect['Summon materia'].push(!!have[j]);
    collect['Rare materia'] = FF7_RARE.map(function (x) { return !!have[x]; });
    for (j = 0; j < 24; j++) bits.push(!!(eskill & (1 << j)));
    collect['Enemy Skills'] = bits;
    for (k = 0; k < 9; k++) {
      var rid = sv[R + k * 0x84], lim = u16(sv, R + k * 0x84 + 0x22);
      if (rid !== k) continue;
      if (k === 6) collect['Cait Sith\'s Limit Breaks'] = [!!(lim & 1), !!(lim & 8)];
      else if (k === 7) collect[FF7_LIMIT_LIST[7]] = [0, 3, 6, 9].map(function (x) { return !!(lim & (1 << x)); });
      else collect[FF7_LIMIT_LIST[k]] = FF7_LIMIT_BITS.map(function (x) { return !!(lim & (1 << x)); });
    }
    var birds = [];
    for (j = 0; j < 6; j++) {
      var bn = ff7text(sv, 0x9D5A8 - B + j * 6, 6);
      if (!bn) continue;
      var col = j < 4 ? ({ 3: ' (black)', 4: ' (gold)' })[sv[0x9D4A8 - B + j * 16 + 15]] || '' : '';
      birds.push({ n: bn + col, on: true });
    }
    var place = ff7text(sv, 0x9D5F0 - B, 24);
    return { ok: true, title: 'Disc ' + disc + (place ? ' \u00b7 ' + place : ''), party: party, gil: g, collect: collect,
      lists: birds.length ? [{ n: 'Chocobos in the stables', items: birds }] : [] };
  }

  // ---------------------------------------------------------------- Final Fantasy VIII (PS1, USA)
  // The save data sits in main RAM from 0x77374, laid out as on the memory card (card block + 0x17C). Text: 0x45-0x5E
  // are A-Z, 0x5F-0x78 a-z, 0x3B '.', 0x20 a space, 0 ends. 0x7737A: always FF 08 (the save's mark). 0x77390: Squall's
  // name, 0x7739C: Rinoa's (12 letters each). 0x773C8: 16 GFs of 0x44 bytes: +00 name, +11 owned (1). 0x77808: eight
  // characters of 0x98 bytes: +00 HP now, +04 experience (u32; a level every 1000), +08 who it is (0 Squall, 1 Zell,
  // 2 Irvine, 3 Quistis, 4 Rinoa, 5 Selphie, 6 Seifer, 7 Edea; in the dreams 8 Laguna, 9 Kiros, 10 Ward in records 0, 1
  // and 5), +10 32 magic slots of [id, count]. 0x77E6C: the party (record numbers, FF empty). 0x77E84: gil (u32).
  // 0x78658: 77 cards of levels 1-7, the count in bits 0-6. 0x786A5: the 33 rare cards (levels 8-10), F0 when yours.
  var FF8_WHO = ['Squall', 'Zell', 'Irvine', 'Quistis', 'Rinoa', 'Selphie', 'Seifer', 'Edea', 'Laguna', 'Kiros', 'Ward'];
  function ff8text(b, o, n) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var c = b[o + i];
      if (c === 0) break;
      if (c >= 0x45 && c <= 0x5E) s += String.fromCharCode(c - 4);
      else if (c >= 0x5F && c <= 0x78) s += String.fromCharCode(c + 2);
      else if (c === 0x3B) s += '.';
      else if (c === 0x20) s += ' ';
      else s += '?';
    }
    return s.trim();
  }
  function ff8() {
    var B = 0x77374, sv = rd(B, 0x786D0 - B);
    if (!sv) return null;
    if (sv[6] !== 0xFF || sv[7] !== 0x08) return { ok: false };
    var R = 0x77808 - B, k, j;
    for (k = 0; k < 8; k++) {
      var id = sv[R + k * 0x98 + 8];
      if (id !== k && !(k === 0 && id === 8) && !(k === 1 && id === 9) && !(k === 5 && id === 10)) return { ok: false };
    }
    var g = u32(sv, 0x77E84 - B);
    if (g > 99999999) return { ok: false };
    var party = [];
    for (j = 0; j < 3; j++) {
      var r = sv[0x77E6C - B + j];
      if (r === 0xFF) continue;
      if (r > 7) return { ok: false };
      var o = R + r * 0x98, who = sv[o + 8], hp = u16(sv, o), ex = u32(sv, o + 4);
      if (hp > 9999 || ex > 99999999) return { ok: false };
      var n = who === 0 ? ff8text(sv, 0x77390 - B, 12) : who === 4 ? ff8text(sv, 0x7739C - B, 12) : '';
      party.push({ n: n || FF8_WHO[who], job: n && n !== FF8_WHO[who] ? FF8_WHO[who] : '', lv: Math.min(100, Math.floor(ex / 1000) + 1), hp: hp });
    }
    if (!party.length) return { ok: false };
    var collect = {}, gf = [], magic = [], cards = [];
    for (k = 0; k < 16; k++) gf.push(sv[0x773C8 - B + k * 0x44 + 0x11] === 1);
    collect.GFs = gf;
    for (j = 0; j < 56; j++) magic.push(false);
    for (k = 0; k < 8; k++) for (j = 0; j < 32; j++) {
      var m = sv[R + k * 0x98 + 0x10 + j * 2];
      if (m >= 1 && m <= 56 && sv[R + k * 0x98 + 0x11 + j * 2] > 0) magic[m - 1] = true;
    }
    collect.Magic = magic;
    for (j = 0; j < 77; j++) cards.push((sv[0x78658 - B + j] & 0x7F) > 0);
    collect['Cards, levels 1-5'] = cards.slice(0, 55);
    collect['Cards, levels 6-7'] = cards.slice(55);
    var rare = [];
    for (j = 0; j < 33; j++) rare.push(sv[0x786A5 - B + j] === 0xF0);
    collect['Cards, levels 8-9 (rare)'] = rare.slice(0, 22);
    collect['Cards, level 10 (rare)'] = rare.slice(22);
    var nc = cards.filter(Boolean).length + rare.filter(Boolean).length;
    return { ok: true, party: party, gil: g, counts: [['kinds of card', nc, 110]], collect: collect };
  }

  // ---------------------------------------------------------------- Final Fantasy IX (PS1, USA)
  // In RAM the save data is not laid out as on the card (the card packs it), so these offsets come from a new game and
  // from the user's card records written into it. Text: byte + 0x31 is the letter (A-Z 10-29, a-z 30-49), FF ends. 0x8B28C: nine characters
  // of 0x90 bytes (Zidane, Vivi, Garnet, Steiner, Freya, then three that change hands, then Beatrix): +00 name (10),
  // +0B level, +10 HP, +12 MP, +17 magic stones free, +18 most HP, +1A most MP, +1F magic stones. 0x8B79C: the party,
  // four pointers to those records (0 empty). 0x8B7B0: gil (u32).
  function ff9text(b, o, n) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var c = b[o + i];
      if (c === 0xFF) break;
      if (c > 0x60) return null;
      s += (c >= 0x10 && c <= 0x29) || (c >= 0x30 && c <= 0x49) ? String.fromCharCode(c + 0x31) : '?';
    }
    return s.trim();
  }
  function ff9() {
    var B = 0x8B28C, sv = rd(B, 0x8B7B4 - B);
    if (!sv) return null;
    var party = [];
    for (var i = 0; i < 4; i++) {
      var p = u32(sv, 0x8B79C - B + i * 4);
      if (p === 0) continue;
      var k = (p - 0x8008B28C) / 0x90;
      if (k < 0 || k > 8 || k !== Math.floor(k)) return { ok: false };
      var o = k * 0x90, n = ff9text(sv, o, 10);
      var c = { n: n || '?', lv: sv[o + 0x0B], hp: u16(sv, o + 0x10), maxHp: u16(sv, o + 0x18), mp: u16(sv, o + 0x12), maxMp: u16(sv, o + 0x1A),
        job: 'Magic stones ' + sv[o + 0x17] + ' / ' + sv[o + 0x1F] };
      if (!n || !sane(c) || sv[o + 0x17] > sv[o + 0x1F] || sv[o + 0x1F] > 99) return { ok: false };
      party.push(c);
    }
    var g = u32(sv, 0x8B7B0 - B);
    if (!party.length || g > 9999999) return { ok: false };
    return { ok: true, party: party, gil: g };
  }

  // ---------------------------------------------------------------- Final Fantasy V (Final Fantasy Anthology, PS1, USA)
  // The PS1 game keeps the SNES game's memory at 0x2E000. +0500: the four party members, 0x50 bytes each: +00 who
  // (low 3 bits: Bartz, Reina, Galuf, Faris, Krile), +01 job (the list below), +02 level, +06 HP, +08 most HP,
  // +0A MP, +0C most MP. +0947: GP (3 bytes). +0990: the five names, 6 letters each (A-Z from 0x02, a-z from 0x1C,
  // FF ends).
  // +0843: each member's jobs, 0x2C bytes each (22 u16, as on the GBA: level in the top 4 bits, ABP in the low 12).
  // +08F3: abilities learned, one byte each. +08F7: what each member has learned, 20 bytes each, highest bit first. Its
  // bits are not the ability numbers: the commands (to Mimic) are bit n-1, the support abilities bit n-0x18, and the
  // magic levels sit eight bits apart (FF5P_MAGIC: the first bit of each and how many). Member +17, +18: the abilities in
  // command slots 2 and 3, by the GBA's numbers. All mapped by writing them and reading the Job and Ability screens.
  var FF5P_MAGIC = { 0x2C: [0x30, 6], 0x32: [0x38, 6], 0x38: [0x40, 6], 0x3E: [0x48, 6], 0x44: [0x50, 5], 0x49: [0x58, 3], 0x4C: [0x60, 1], 0x4D: [0x61, 1] };
  function ff5pbit(id, l, base) {                               // base: the first number of a magic family, l its level less one
    if (id >= 0x80) return id - 0x18;
    if (id < 0x2C) return id - 1;
    var m = FF5P_MAGIC[base];
    return m && l < m[1] ? m[0] + l : -1;
  }
  var FF5P_JOB = ['Knight', 'Monk', 'Thief', 'Lancer', 'Ninja', 'Samurai', 'Berserker', 'Hunter', 'Sorcerer', 'White Mage',
    'Black Mage', 'Time Mage', 'Summoner', 'Blue Mage', 'Red Mage', 'Trainer', 'Chemist', 'Geomancer', 'Bard', 'Dancer',
    'Mime', 'Bare'];
  function ff5ptext(b, o) {
    var s = '';
    for (var i = 0; i < 6; i++) {
      var c = b[o + i];
      if (c === 0xFF) break;
      if (c >= 0x02 && c <= 0x1B) s += String.fromCharCode(63 + c);
      else if (c >= 0x1C && c <= 0x35) s += String.fromCharCode(69 + c);
      else return null;
    }
    return s || null;
  }
  function ff5p() {
    var B = 0x2E500, w = rd(B, 0x9AE - 0x500);
    if (!w) return null;
    var party = [];
    for (var i = 0; i < 4; i++) {
      var b = i * 0x50, k = w[b] & 7;
      if (k > 4) return { ok: false };
      var c = { n: ff5ptext(w, 0x990 - 0x500 + k * 6), job: FF5P_JOB[w[b + 1]], lv: w[b + 2],
        hp: u16(w, b + 6), maxHp: u16(w, b + 8), mp: u16(w, b + 0x0A), maxMp: u16(w, b + 0x0C) };
      if (!c.n || !c.job || !sane(c)) return { ok: false };
      var L = w.subarray(0x3F7 + i * 20, 0x3F7 + i * 20 + 20);
      ff5abil(c, w.subarray(0x343 + i * 0x2C, 0x343 + i * 0x2C + 0x2C), 22, FF5P_JOBMAX, function (id, l, base) {
        var n = ff5pbit(id, l, base); return n >= 0 && n < 160 && !!(L[n >> 3] >> (7 - (n & 7)) & 1);
      }, true, [w[b + 0x17], w[b + 0x18]], w[0x3F3 + i]);
      party.push(c);
    }
    var g = w[0x447] | w[0x448] << 8 | w[0x449] << 16;
    if (g > 9999999) return { ok: false };
    return { ok: true, party: party, gil: g, money: 'GP', jobNames: FF5P_JOB };
  }

  // ---------------------------------------------------------------- Final Fantasy VI (Final Fantasy Anthology, PS1, USA)
  // The PS1 game keeps the SNES game's memory at 0x2E000, laid out as on the SNES (ff6 above): +1600 the 16 characters,
  // +1860 GP, +1869 items, +1A69 espers. Only the letters differ: A-Z from 0x20, a-z from 0x3A, 0-9 from 0x54, 0x5E !,
  // 0x5F ?, FF ends. Most HP and MP keep flags in their top two bits; the game shows at most 9999 and 999.
  function ff6pname(b, o) {
    var s = '';
    for (var i = 0; i < 6; i++) {
      var c = b[o + i];
      if (c === 0xFF) break;
      if (c >= 0x20 && c <= 0x39) s += String.fromCharCode(65 + c - 0x20);
      else if (c >= 0x3A && c <= 0x53) s += String.fromCharCode(97 + c - 0x3A);
      else if (c >= 0x54 && c <= 0x5D) s += String(c - 0x54);
      else if (c === 0x5E) s += '!';
      else if (c === 0x5F) s += '?';
      else return null;
    }
    return s || null;
  }
  // Item names, read from memory (none are kept in this pack): the game keeps a list of all 256, each ended by 0xFF,
  // at 0x1A26D4 on the field; in menus a copy with an icon byte before each name is elsewhere. Letters as in the
  // names above (A-Z 0x20, a-z 0x3A, 0-9 0x54), 0x7F and 0x9F spaces, 0x63 ', 0x64 -, 0x65 . Found once, then kept.
  var ff6pNames = null, ff6pWait = 0, ff6pScans = 0;
  var FF6P_PUNCT = { 0x7F: ' ', 0x9F: ' ', 0x63: "'", 0x64: '-', 0x65: '.', 0x5E: '!', 0x5F: '?' };
  function ff6pList(d, o) {                                      // the 256 names from o (at "Dirk"), or null
    var out = [];
    for (var k = 0; k < 256; k++) {
      var t = '', n = 0;
      while (o < d.length && d[o] !== 0xFF) {
        var c = d[o++];
        if (++n > 16) return null;
        if (c >= 0x20 && c <= 0x39) t += String.fromCharCode(65 + c - 0x20);
        else if (c >= 0x3A && c <= 0x53) t += String.fromCharCode(97 + c - 0x3A);
        else if (c >= 0x54 && c <= 0x5D) t += String.fromCharCode(48 + c - 0x54);
        else if (FF6P_PUNCT[c]) t += FF6P_PUNCT[c];
        else if (c < 0x66) return null;
      }
      out.push(t.trim()); o++;
      if (o < d.length && d[o] >= 0x66 && d[o] !== 0xFF && d[o] !== 0x7F && d[o] !== 0x9F) o++;   // an icon
    }
    return out[1] && out[255] === 'Empty' ? out : null;
  }
  function ff6pnames() {
    if (ff6pNames) return ff6pNames;
    var d = rd(0x1A26D4, 0x1000);                                  // where the field keeps it: cheap, every tick
    if (d && d[0] === 0x23 && d[3] === 0x44) ff6pNames = ff6pList(d, 0);
    if (ff6pNames || ff6pWait-- > 0) return ff6pNames;
    ff6pWait = ff6pScans++ ? 30 : 1;                               // the wider search: again next tick (memory read for the
    d = rd(0x100000, 0x100000);                                    // first time can come a tick late), then twice a minute
    if (!d) return null;
    for (var o = 0; o + 0x1000 < d.length && !ff6pNames; o++) {
      if (d[o] !== 0x23 || d[o + 1] !== 0x42 || d[o + 2] !== 0x4B || d[o + 3] !== 0x44 || d[o + 4] !== 0xFF) continue;
      ff6pNames = ff6pList(d, o);
    }
    return ff6pNames;
  }
  function ff6p() {
    var B = 0x2E000, ch = rd(B + 0x1600, 37 * 16), g = rd(B + 0x1860, 3), it = rd(B + 0x1869, 0x200), es = rd(B + 0x1A69, 4),
      sp = rd(B + 0x1A6E, 54 * 12);
    if (!ch || !g || !it || !es) return null;
    var party = [];
    for (var k = 0; k < 16; k++) {
      var b = k * 37;
      if (ch[b] === 0xFF) continue;
      var c = { n: ff6pname(ch, b + 2), job: k >= 14 ? 'guest' : '', lv: ch[b + 8],
        hp: u16(ch, b + 9), maxHp: Math.min(u16(ch, b + 0x0B) & 0x3FFF, 9999),
        mp: u16(ch, b + 0x0D), maxMp: Math.min(u16(ch, b + 0x0F) & 0x3FFF, 999) };
      if (c.n === null || !sane(c)) return { ok: false };
      party.push(ff6magic(c, k, ch[b + 0x1E], sp && sp.subarray(k * 54, k * 54 + 54), FF6_SPELL));
    }
    if (!party.length || gil(g) < 0) return { ok: false };
    var kinds = 0;
    for (var i = 0; i < 256; i++) if (it[i] !== 0xFF && it[0x100 + i]) kinds++;
    var have = [];
    for (var j = 0; j < 27; j++) have.push(!!(es[j >> 3] >> (j & 7) & 1));
    return { ok: true, title: 'Characters met', party: party, gil: gil(g), money: 'GP', kinds: kinds, collect: { Espers: have }, esperAt: FF6_ESPER_AT,
      bag: ff6bag(it, ff6pnames()) };
  }

  // ---------------------------------------------------------------- Final Fantasy Origins (PS1, USA)
  // Each game loads its own program, so only one of the two blocks below is valid at a time.
  // Final Fantasy I: four characters of 0x50 bytes from 0xBDE54: +00 name (8; A-Z from 0xA1, a-z from 0xBB, FF ends),
  // +08 class (FF1_GBA_CLASS), +0A level, +0C experience (u32), +10 HP, +12 most HP, +14 spell charges now for levels
  // 1-8, +1C most charges. 0xBE070: gil (u32).
  // Final Fantasy II: four characters of 0x76 bytes from 0xAF5EA: +00 name (8; A-Z from 0x0A, a-z from 0x24, FF ends),
  // +08 HP, +0A most HP, +0C MP, +0E most MP. An empty slot has no name. 0xAF7C4: gil (u32).
  function oname(b, o, A, a) {
    var s = '';
    for (var i = 0; i < 8; i++) {
      var c = b[o + i];
      if (c === 0xFF) break;
      if (c >= A && c < A + 26) s += String.fromCharCode(65 + c - A);
      else if (c >= a && c < a + 26) s += String.fromCharCode(97 + c - a);
      else return null;
    }
    return s;
  }
  function orig1() {
    var b = rd(0xBDE54, 0x220);
    if (!b) return null;
    var party = [];
    for (var i = 0; i < 4; i++) {
      var o = i * 0x50, n = oname(b, o, 0xA1, 0xBB), ch = [];
      for (var l = 0; l < 8; l++) if (b[o + 0x1C + l]) ch.push(b[o + 0x14 + l] + '/' + b[o + 0x1C + l]);
      var c = { n: n, job: FF1_GBA_CLASS[b[o + 8]] + (ch.length ? ' · charges ' + ch.join(' ') : ''), lv: b[o + 0x0A],
        hp: u16(b, o + 0x10), maxHp: u16(b, o + 0x12), mp: 0, maxMp: 0 };
      if (!n || !FF1_GBA_CLASS[b[o + 8]] || b[o + 9] || !sane(c) || c.lv > 50) return null;
      for (var q = 0; q < 8; q++) if (b[o + 0x14 + q] > b[o + 0x1C + q] || b[o + 0x1C + q] > 9) return null;
      party.push(c);
    }
    var v = u32(b, 0x21C);
    return v <= 999999 ? { ok: true, part: 0, party: party, gil: v } : null;
  }
  function orig2() {
    var b = rd(0xAF5EA, 0x1DE);
    if (!b) return null;
    var party = [];
    for (var i = 0; i < 4; i++) {
      var o = i * 0x76, n = oname(b, o, 0x0A, 0x24);
      if (n === '' && i) continue;
      var c = { n: n, lv: null, hp: u16(b, o + 8), maxHp: u16(b, o + 0x0A), mp: u16(b, o + 0x0C), maxMp: u16(b, o + 0x0E) };
      if (!n || !sane(c)) return null;
      party.push(c);
    }
    var v = u32(b, 0x1DA);
    return v <= 999999 ? { ok: true, part: 1, party: party, gil: v } : null;
  }
  function origins() {
    if (!rd(0xBDE54, 4)) return null;
    return orig1() || orig2() || { ok: false };
  }

  // ---------------------------------------------------------------- Final Fantasy Tactics (PS1, USA)
  // 0x57F74: the roster, 20 units of 0x100 bytes (16-19 hold guests). +01 the slot's own number (FF empty), +02 job,
  // +16 level, +17 Brave, +18 Faith, +BE name (A-Z from 0x0A, a-z from 0x24, FE ends). HP and MP are worked out from
  // job and gear, so they are not kept here. 0x577CC (0x7A8 before the roster): War Funds (u32).
  // Jobs, each written into a unit and read on the Formation screen: 0x4A-0x5D the twenty jobs anyone can take, in the
  // order below; the special characters' own jobs seen so far are in FFT_SPECIAL. Others show no job.
  var FFT_JOB = ['Squire', 'Chemist', 'Knight', 'Archer', 'Monk', 'Priest', 'Wizard', 'Time Mage', 'Summoner', 'Thief',
    'Mediator', 'Oracle', 'Geomancer', 'Lancer', 'Samurai', 'Ninja', 'Calculator', 'Bard', 'Dancer', 'Mime'];
  var FFT_SPECIAL = { 0x16: 'Engineer', 0x1A: 'Hell Knight', 0x1E: 'Holy Knight', 0x1F: 'Temple Knight', 0x29: 'Heaven Knight',
    0x48: 'Holy Dragon', 0x60: 'Red Chocobo', 0x91: 'Steel Giant' };
  function fftjob(j) { return j >= 0x4A && j <= 0x5D ? FFT_JOB[j - 0x4A] : FFT_SPECIAL[j] || ''; }
  function fftname(b, o) {
    var s = '';
    for (var i = 0; i < 16; i++) {
      var c = b[o + i];
      if (c === 0xFE) break;
      if (c >= 0x0A && c <= 0x23) s += String.fromCharCode(55 + c);
      else if (c >= 0x24 && c <= 0x3D) s += String.fromCharCode(c + 61);
      else if (c <= 9) s += c;
      else if (c === 0xFA) s += ' ';
      else return null;
    }
    return s || null;
  }
  function fft() {
    var b = rd(0x57F74, 0x1400), f = rd(0x577CC, 4);
    if (!b || !f) return null;
    var party = [], n = 0;
    for (var k = 0; k < 20; k++) {
      var o = k * 0x100, slot = b[o + 1];
      if (slot === 0xFF) continue;
      var name = fftname(b, o + 0xBE), lv = b[o + 0x16], br = b[o + 0x17], fa = b[o + 0x18];
      if (slot !== k || !name || lv < 1 || lv > 99 || br > 100 || fa > 100) return { ok: false };
      var jb = fftjob(b[o + 2]);
      party.push({ n: name, lv: lv, hp: null, job: (jb ? jb + ' · ' : '') + 'Brave ' + br + ' · Faith ' + fa + (k >= 16 ? ' · guest' : '') });
      if (k < 16) n++;
    }
    var funds = u32(f, 0);
    if (!party.length || b[1] !== 0 || funds > 99999999) return { ok: false };
    return { ok: true, title: 'Units', party: party, gil: funds, money: 'War Funds', counts: [['Units', n, 16]] };
  }

  // ---------------------------------------------------------------- Final Fantasy III (DS, USA)
  // DS main RAM at 0. 0x993D9: the four heroes, 0x2EC bytes each: +00 name (ASCII, 0 ends), +0D who (0-3), +0E level,
  // +17 HP (u32), +1B most HP (u32), +FB job (FF3DS_JOB; each number written into a hero and read on the menu).
  // 0x9AC90: gil (u32). Magic is spell charges per level, so no MP is shown.
  var FF3DS_JOB = ['Freelancer', 'Onion Knight', 'Warrior', 'Monk', 'White Mage', 'Black Mage', 'Red Mage', 'Ranger', 'Knight',
    'Thief', 'Scholar', 'Geomancer', 'Dragoon', 'Viking', 'Dark Knight', 'Evoker', 'Bard', 'Black Belt', 'Devout', 'Magus',
    'Summoner', 'Sage', 'Ninja'];
  function ascii(b, o, n) {                                         // null when it is not a name
    var s = '';
    for (var i = 0; i < n; i++) {
      var c = b[o + i];
      if (c === 0) break;
      if (c < 0x20 || c > 0x7E) return null;
      s += String.fromCharCode(c);
    }
    return s || null;
  }
  function ff3ds() {
    var b = rd(0x993D9, 0x2EC * 4), g = rd(0x9AC90, 4);
    if (!b || !g) return null;
    var party = [];
    for (var k = 0; k < 4; k++) {
      var o = k * 0x2EC, n = ascii(b, o, 13), hp = u32(b, o + 0x17), mx = u32(b, o + 0x1B);
      var c = { n: n, job: FF3DS_JOB[b[o + 0xFB]], lv: b[o + 0x0E], hp: hp, maxHp: mx, mp: 0, maxMp: 0 };
      if (!n || b[o + 0x0D] > 3 || !c.job || !sane(c)) return { ok: false };
      party.push(c);
    }
    var v = u32(g, 0);
    return v <= 9999999 ? { ok: true, party: party, gil: v } : { ok: false };
  }

  // ---------------------------------------------------------------- Final Fantasy Crystal Chronicles: Echoes of Time (DS, USA)
  // DS main RAM at 0. 0x123060: the party, 0x23C bytes each (up to 4 here; an empty one has no name): +00 HP (u32),
  // +16 MP, +18 most MP, +5B level, +5C name (UTF-16, 0 ends). Most HP is worked out from gear, so it is not shown.
  // 0x123788: gil (u32).
  function utf16(b, o, n) {                                         // null when it is not a name
    var s = '';
    for (var i = 0; i < n; i++) {
      var c = b[o + i * 2] | b[o + i * 2 + 1] << 8;
      if (c === 0) break;
      if (c < 0x20 || (c > 0x7E && c < 0xA0) || c > 0x17F) return null;
      s += String.fromCharCode(c);
    }
    return s;
  }
  function eot() {
    var b = rd(0x123060, 0x23C * 4), g = rd(0x123788, 4);
    if (!b || !g) return null;
    var party = [];
    for (var k = 0; k < 4; k++) {
      var o = k * 0x23C, n = utf16(b, o + 0x5C, 16);
      if (n === '' && k) break;
      var c = { n: n, lv: b[o + 0x5B], hp: u32(b, o), mp: u16(b, o + 0x16), maxMp: u16(b, o + 0x18) };
      if (!n || c.lv < 1 || c.lv > 99 || c.hp > 9999 || c.mp > c.maxMp || c.maxMp > 9999) return { ok: false };
      party.push(c);
    }
    var v = u32(g, 0);
    return v <= 99999999 ? { ok: true, party: party, gil: v } : { ok: false };
  }

  // ---------------------------------------------------------------- Final Fantasy Fables: Chocobo Tales (DS, USA)
  // DS main RAM at 0. 0xA33C0: the save data from +38 on, laid out as in the cartridge save (+00-37 stay 0); the game's
  // own screens read it. +38 play time in seconds (u32, as last saved), +3C the player's name (UTF-16, 0 ends), +DC the
  // Pop-Up Duel cards held, one bit each in 16 bytes (122 cards; clearing a byte took 8 off the Cards screen). The
  // title screen keeps the name CHOCO there with no time, so a game shows once it has been saved.
  function fables() {
    var b = rd(0xA33C0, 0xEC);
    if (!b) return null;
    for (var i = 0; i < 0x38; i++) if (b[i]) return { ok: false };
    var n = utf16(b, 0x3C, 8), t = u32(b, 0x38), cards = 0;
    if (!n || t < 1 || t > 360000000) return { ok: false };
    for (var j = 0xDC; j < 0xEC; j++) for (var x = b[j]; x; x >>= 1) cards += x & 1;
    var hm = Math.floor(t / 3600) + ':' + ('0' + Math.floor(t / 60) % 60).slice(-2);
    return { ok: true, title: 'Player', party: [{ n: n, job: 'play time ' + hm + ' (as last saved)' }], counts: [['Pop-Up Duel cards', cards, 122]] };
  }

  // ---------------------------------------------------------------- Final Fantasy: The 4 Heroes of Light (DS, USA)
  // DS main RAM at 0. 0xDC6B0 holds the save data as laid out on the cartridge. 0xDC782: the heroes, 0x128 bytes each
  // (here Yunita, Brandt, Jusqua, Aire): +00 HP, +02 most HP (each written and read beside the name on the field),
  // +0A name (UTF-16, 0 ends). 0xDE18C: gold (u32; written and read in the gold box of the X menu).
  function heroes() {
    var b = rd(0xDC782, 0x128 * 4), g = rd(0xDE18C, 4);
    if (!b || !g) return null;
    var party = [];
    for (var k = 0; k < 4; k++) {
      var o = k * 0x128, n = utf16(b, o + 0x0A, 8);
      var c = { n: n, lv: null, hp: u16(b, o), maxHp: u16(b, o + 2), mp: 0, maxMp: 0 };
      if (!n || !sane(c)) return { ok: false };
      party.push(c);
    }
    var v = u32(g, 0);
    return v <= 99999999 ? { ok: true, title: 'Heroes', party: party, gil: v, money: 'gold' } : { ok: false };
  }

  // ---------------------------------------------------------------- Final Fantasy Tactics A2: Grimoire of the Rift (DS, USA)
  // DS main RAM at 0. 0x12B0B8: the clan's name in the game's letters (A-Z from 0x02, a-z from 0x1C, 0 ends).
  // 0x12B0CC: the clan's units in roster order, 0x11C bytes each (an empty one has level 0): +00 a name the player typed
  // (Luso's; the others keep stray bytes there, so it counts only when it reads as letters), +59 who it is (A2NAME), +6E level, +88 HP, +8A most HP, +8C MP, +8E most MP (levels,
  // HP and MP matched each unit's page; HP written and read there). 0x12D6FC: gil (u32), 0x12D700: clan points (u32),
  // 0x12D704: the four clan talents (Negotiation, Aptitude, Teamwork, Adaptability).
  var A2NAME = { 1: 'Luso', 2: 'Cid', 3: 'Adelle', 4: 'Hurdy', 5: 'Vaan', 6: 'Penelo', 9: 'Illua', 18: 'Ewen', 19: 'Lennart' };
  function a2text(b, o, n) {                                        // null when it is not a name
    var s = '';
    for (var i = 0; i < n; i++) {
      var c = b[o + i];
      if (c === 0) break;
      if (c >= 0x02 && c <= 0x1B) s += String.fromCharCode(c + 63);
      else if (c >= 0x1C && c <= 0x35) s += String.fromCharCode(c + 69);
      else return null;
    }
    return s;
  }
  function a2() {
    var b = rd(0x12B0B8, 0x14 + 0x11C * 24), g = rd(0x12D6FC, 12);
    if (!b || !g) return null;
    var clan = a2text(b, 0, 0x14), party = [];
    if (!clan) return { ok: false };
    for (var k = 0; k < 24; k++) {
      var o = 0x14 + k * 0x11C, lv = b[o + 0x6E];
      if (!lv && k) break;
      var typed = a2text(b, o, 0x10);
      var c = { n: typed || A2NAME[b[o + 0x59]] || 'Clan member', lv: lv, hp: u16(b, o + 0x88), maxHp: u16(b, o + 0x8A),
        mp: u16(b, o + 0x8C), maxMp: u16(b, o + 0x8E) };
      if (!sane(c)) return { ok: false };
      party.push(c);
    }
    var v = u32(g, 0), cp = u32(g, 4);
    if (v > 99999999 || cp > 99999999) return { ok: false };
    return { ok: true, title: 'Clan ' + clan, party: party, gil: v,
      counts: [['Clan points', cp, 0], ['Negotiation', g[8], 0], ['Aptitude', g[9], 0], ['Teamwork', g[10], 0], ['Adaptability', g[11], 0]] };
  }

  // ---------------------------------------------------------------- Final Fantasy XII: Revenant Wings (DS, USA)
  // DS main RAM at 0. 0x73618: gil (u32; the value on the load screen), 0x73624: the clan's name (ASCII, 0 ends),
  // 0x73644: the leaders who have joined, in the order the status pages show them (u16 each, 0 ends; RWNAME).
  // Levels and HP are worked out from experience and gear, so they are not shown.
  var RWNAME = { 1: 'Vaan', 2: 'Penelo', 3: 'Balthier', 4: 'Fran', 5: 'Kytes', 6: 'Filo', 7: 'Llyud', 8: 'Basch', 9: 'Ashe' };
  function rw() {
    var b = rd(0x73618, 0x50);
    if (!b) return null;
    var clan = ascii(b, 0x0C, 16), party = [];
    if (!clan) return { ok: false };
    for (var k = 0; k < 12; k++) {
      var w = u16(b, 0x2C + k * 2);
      if (!w) break;
      if (!RWNAME[w]) return { ok: false };
      party.push({ n: RWNAME[w] });
    }
    var v = u32(b, 0);
    if (!party.length || v > 99999999) return { ok: false };
    return { ok: true, title: 'Clan ' + clan + ': leaders', party: party, gil: v };
  }

  // ---------------------------------------------------------------- Final Fantasy Crystal Chronicles: Ring of Fates (DS, USA)
  // DS main RAM at 0. 0x12F19C: the party, 0x9A4 bytes each (up to 4; an empty one has no name): +00 HP, +0A SP,
  // +0C most SP, +0E level, +984 name (ASCII, 0 ends). Levels match the load screen and HP the field. Most HP is
  // worked out from gear, so it is not shown. 0x131820: gil (u32; written and read on the START menu).
  function rof() {
    var b = rd(0x12F19C, 0x9A4 * 4), g = rd(0x131820, 4);
    if (!b || !g) return null;
    var party = [];
    for (var k = 0; k < 4; k++) {
      var o = k * 0x9A4, n = ascii(b, o + 0x984, 16);
      if (!n && k) break;
      var c = { n: n, lv: u16(b, o + 0x0E), hp: u16(b, o) }, sp = u16(b, o + 0x0A), msp = u16(b, o + 0x0C);
      if (!n || c.lv < 1 || c.lv > 99 || c.hp > 9999 || sp > msp || msp > 9999) return { ok: false };
      c.job = 'SP ' + sp + ' / ' + msp;
      party.push(c);
    }
    var v = u32(g, 0);
    return v <= 99999999 ? { ok: true, party: party, gil: v } : { ok: false };
  }

  // ---------------------------------------------------------------- Final Fantasy IV (DS, USA)
  // DS main RAM at 0. 0xD6140: one record per character, 0x1C0 bytes each, by number (FF4DS_WHO): +04 level, +0E most
  // HP, +10 HP, +18 MP, +1C most MP (level, HP, most HP and MP written and read on the X menu; most MP matched it).
  // 0xD60D0: who is in the party, 0x14 bytes a place (+00 number, +01 level then), as of the last save or quicksave: the game rewrites
  // it when saving, and the X menu does not read it. 0xD8288: gil (u32; written and read on the X menu).
  var FF4DS_WHO = [['Cecil', 'Dark Knight'], ['Cecil', 'Paladin'], ['Kain', 'Dragoon'], ['Rosa', 'White Mage'], ['Rydia', 'Summoner'],
    ['Rydia', 'Summoner'], ['Tellah', 'Sage'], ['Porom', 'White Mage'], ['Palom', 'Black Mage'], ['Edward', 'Bard'], ['Yang', 'Monk'],
    ['Cid', 'Engineer'], ['Edge', 'Ninja'], ['FuSoYa', 'Lunarian'], ['Golbez', '']];
  function ff4ds() {
    var p = rd(0xD60D0, 0x14 * 5), b = rd(0xD6140, 0x1C0 * 15), g = rd(0xD8288, 4);
    if (!p || !b || !g) return null;
    var party = [], seen = {};
    for (var k = 0; k < 5; k++) {
      var w = p[k * 0x14];
      if (w >= FF4DS_WHO.length) break;
      if (seen[w] || !p[k * 0x14 + 1]) return { ok: false };      // the title screen has zeros here
      seen[w] = 1;
      var o = w * 0x1C0;
      var c = { n: FF4DS_WHO[w][0], job: FF4DS_WHO[w][1], lv: b[o + 4], hp: u16(b, o + 0x10), maxHp: u16(b, o + 0x0E),
        mp: u16(b, o + 0x18), maxMp: u16(b, o + 0x1C) };
      if (!sane(c)) return { ok: false };
      party.push(c);
    }
    var v = u32(g, 0);
    if (!party.length || v > 9999999) return { ok: false };
    return { ok: true, title: 'Party (as last saved)', party: party, gil: v };
  }

  FF.LIVE = { 1: ff4, 2: ff6, 3: ffmq, 4: ff1, 5: dos, 6: ff4a, 7: ff5a, 8: ff6a, 9: ffta, 10: ff7, 11: ff8, 12: ff9, 13: ff5p, 14: origins, 15: fft, 16: ff6p, 17: ff4c, 18: ff3ds, 19: eot, 20: fables, 21: heroes, 22: a2, 23: rw, 24: rof, 25: ff4ds };
})();
