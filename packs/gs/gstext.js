// Names from the player's own Golden Sun or Lost Age ROM, decoded while the app runs. GPL-3.0-or-later.
// Nothing here is copied from the games: the decoder below was worked out from the game's own text routine (the ARM
// code it copies to IWRAM 0x03003EEC before showing text), disassembled for this pack. See packs/gs/RAM.md, "Text".
//
// How the game keeps text: every string has a number (group << 8 | index). A group table gives, per group, where its bit
// stream starts and a table of byte lengths (0xFF = add 255 and keep going) that leads to the string. Each character is
// read with a Huffman tree chosen by the character before it (0 at the start): the tree is a run of bits, 0 a branch and
// 1 a leaf, read low bit first; the string's own bits pick the branches (1 = skip the left branch). The leaf's number n
// gives the character, 12 bits stored backwards just before the tree. Character 0 ends the string.
var GSText = (function () {
  'use strict';
  // Per game: where the decoder sits in the ROM (its two table addresses are the first two ROM pointers in it), and the
  // string numbers where the lists start (item n is ITEMS + n, Psynergy n is PSY + n, class n is CLASS + n).
  // Place names (the ones the game's own debug warp menu shows): the area table (8 bytes an area; byte 2 is the area's
  // group, signed), the place table (8 bytes an entry until a key of -1: 16-bit key, 16-bit flags, 32-bit name number),
  // and the string where the names start. An entry fits when its key is the area (flag 0x8000) or the group (no flag),
  // and its low 15 bits are the entrance or 0x7FFF (any). Read from the game's code at 0808B158 (Golden Sun) and
  // 080CA280 (The Lost Age); see RAM.md.
  var GAMES = {
    1: { code: 0x15430, items: 0x182, psy: 0x333, cls: 0x741, areas: 0x9F1A8, places: 0x9DDD8, names: 0x99B, count: 201 },
    2: { code: 0x3843C, items: 0x25F, psy: 0x5A7, cls: 0xB63, areas: 0xF17A8, places: 0xEF4A4, names: 0xE58, count: 325 }
  };
  var rom = null, cfg = null, trees = 0, groups = 0, cache = {};

  function u16(o) { return rom[o] | rom[o + 1] << 8; }
  function u32(o) { return (rom[o] | rom[o + 1] << 8 | rom[o + 2] << 16 | rom[o + 3] << 24) >>> 0; }
  function ptr(o) { var v = u32(o); return v >= 0x08000000 && v < 0x0A000000 ? v - 0x08000000 : -1; }

  // A bit reader over the ROM from byte a, low bit first.
  function reader(a) {
    var byte = 0, left = 0;
    return function () {
      if (!left) { if (a >= rom.length) throw new Error('past the ROM'); byte = rom[a++]; left = 8; }
      var b = byte & 1; byte >>= 1; left--; return b;
    };
  }

  function decode(id) {
    var g = groups + (id >> 8) * 8, data = ptr(g), lens = ptr(g + 4);
    if (data < 0 || lens < 0) return '';
    var a = data;
    for (var i = 0; i < (id & 0xFF); i++) { var n; do { n = rom[lens++]; a += n; } while (n === 0xFF); }
    var text = reader(a), out = '', prev = 0;
    for (var guard = 0; guard < 200; guard++) {
      var e = trees + (prev >> 8) * 8, base = ptr(e), offs = ptr(e + 4);
      if (base < 0 || offs < 0) return '';
      var node = base + u16(offs + (prev & 0xFF) * 2), tree = reader(node), leaves = 0;
      while (!tree()) {                              // a branch: the text's bit picks a side
        if (text()) {                                // the right side: skip the whole left side, counting its leaves
          for (var depth = 0; depth >= 0;) { if (tree()) { leaves++; depth--; } else depth++; }
        }
      }
      var p = node - (leaves + (leaves >> 1)), b1 = rom[p - 1], b2 = rom[p - 2];
      var c = leaves & 1 ? (b1 & 15) << 8 | b2 : b1 << 4 | b2 >> 4;
      if (!c) break;
      if (c >= 32 && c < 127) out += String.fromCharCode(c);     // control codes (colours, icons) are left out
      prev = c;
    }
    return out.trim();
  }

  // Use the game's ROM (S.rom, pack.json "rom": "all"); false when it isn't there or doesn't look right.
  function setGame(game, romRead) {
    rom = null; cfg = GAMES[game] || null; cache = {};
    if (!cfg || !romRead) return false;
    var whole = romRead(0, 0x2000000);
    if (!whole || whole.length < 0x400000) return false;
    rom = whole;
    var found = [];
    for (var k = 0; k < 0x200 && found.length < 2; k += 4) { var p = ptr(cfg.code + k); if (p >= 0) found.push(p); }
    if (found.length < 2) { rom = null; return false; }
    trees = found[0]; groups = found[1];
    try { if (!/^[ -~]{3,}$/.test(decode(cfg.items + 1))) rom = null; } catch (err) { rom = null; }   // the first weapon
    return !!rom;
  }
  function placeNumber(area, door) {
    if (area < 0 || area >= cfg.count) return -1;
    var group = rom[cfg.areas + area * 8 + 2] << 24 >> 24;
    for (var o = cfg.places, n = 0; n < 1024; o += 8, n++) {
      var key = u16(o) << 16 >> 16, flags = u16(o + 2);
      if (key === -1) return -1;
      var door15 = flags & 0x7FFF;
      if ((flags & 0x8000 ? key === area : key === group) && (door15 === 0x7FFF || door15 === door)) {
        var v = u32(o + 4);
        return v < 512 ? v : -1;
      }
    }
    return -1;
  }
  function text(id) {
    if (!rom) return '';
    if (cache[id] === undefined) { try { cache[id] = decode(id); } catch (err) { cache[id] = ''; } }
    return cache[id];
  }
  return {
    setGame: setGame,
    ready: function () { return !!rom; },
    item: function (n) { return cfg && n ? text(cfg.items + n) : ''; },
    psy: function (n) { return cfg && n ? text(cfg.psy + n) : ''; },
    cls: function (n) { return cfg ? text(cfg.cls + n) : ''; },
    place: function (area, door) { var n = cfg && rom ? placeNumber(area, door) : -1; return n >= 0 ? text(cfg.names + n) : ''; },
    rom: function () { return rom; }
  };
})();
