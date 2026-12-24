// Final Fantasy pack: what is read from the running game. GPL-3.0-or-later.
// Every address here was found with tests/probe.c in the USA games, by poking a byte and watching the game's own menus
// change (RAM.md says how each one was checked). Offsets are the one app's (RetroAchievements') layout: SNES work RAM
// 7E0000 = 0, the NES CPU's address space, GBA IWRAM at 0 and EWRAM at 0x8000. Names are written by hand.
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
    return { ok: true, title: 'Characters met', party: party, gil: gil(g), kinds: kinds, collect: { Espers: have } };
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
  function ff5a() {
    var p = rd(0x15ABC, 0x64 * 4), g = rd(0x160D4, 4);
    if (!p || !g) return null;
    var party = [];
    for (var i = 0; i < 4; i++) {
      var b = i * 0x64;
      var c = { n: FF5_WHO[p[b] & 7], job: FF5_JOB[p[b + 1]], lv: p[b + 2],
        hp: u16(p, b + 8), maxHp: u16(p, b + 0x0A), mp: u16(p, b + 0x0C), maxMp: u16(p, b + 0x0E) };
      if (!c.n || !c.job || !sane(c)) return { ok: false };
      party.push(c);
    }
    var v = u32(g, 0);
    if (v > 9999999) return { ok: false };
    return { ok: true, party: party, gil: v };
  }

  // ---------------------------------------------------------------- Final Fantasy VI Advance (GBA)
  // The SNES game's block, 0x8000 higher: 0x9600 the 16 characters (37 bytes each, as above), 0x9850 one byte each for
  // the party they are in (low 3 bits: party 1-3, 0 none; bits 3-4: the slot), 0x9860 gil (3 bytes). Names use the
  // GBA's letters (A-Z from 0x20, a-z from 0x3A). Not read: the espers (the GBA keeps them elsewhere) and the bag.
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
  function ff6a() {
    var ch = rd(0x9600, 37 * 16), pt = rd(0x9850, 16), g = rd(0x9860, 3);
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
      party.push(c);
    }
    if (!party.length || gil(g) < 0) return { ok: false };
    party.sort(function (a, b) { return a.at - b.at; });
    return { ok: true, party: party, gil: gil(g) };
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

  FF.LIVE = { 1: ff4, 2: ff6, 3: ffmq, 4: ff1, 5: dos, 6: ff4a, 7: ff5a, 8: ff6a, 9: ffta };
})();
