(function () {
// The Mega Man Battle Network pack (BN1 to BN6, every version; GBA, USA): the FOLDER, LIBRARY, NAVIS and GUIDE pages.
// GPL-3.0-or-later. Where things are is in data.js (MMBN) and bn3quests.js; the shell (assets/shell.js) does the rest.
// Chip names, codes, damage and Program Advance recipes are read from the ROM you load, so nothing of the game is copied here.
'use strict';
var S = window.SHELL, esc = S.esc, mem = S.mem, store = S.store;
var G = null, gid = 0, chips = null, pas = null, live = null, romTried = 0, packAll = null, map = null, mapSide = null;
var showWeak = store('bn-showweak') === '1', libClass = 'std', missingOnly = false, openChip = -1;
var CODES = MMBN.CODES, ELEMENTS = MMBN.ELEMENTS;

// ---------------------------------------------------------------- reading the ROM (once per game)
function romBytes(off, len) {
  if (S.rom) { var r = S.rom(off, len); return r && r.length ? r : null; }   // the one app: pack.json "rom": "all"
  var s = S.N && S.N.rom ? S.N.rom(off, len) : '';                            // a per-series app
  if (!s) return null;
  var b = atob(s), u = new Uint8Array(b.length);
  for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return u;
}
function u16(b, o) { return b[o] | b[o + 1] << 8; }
function u32(b, o) { return (b[o] | b[o + 1] << 8 | b[o + 2] << 16) + b[o + 3] * 16777216; }

// ---------------------------------------------------------------- chip pictures, decoded from your ROM into a small PNG
// The game keeps each picture as 4-bit 8x8 tiles with a 16-colour palette (see data.js). The page has no canvas, so it
// writes a palette PNG itself: 4 bits a pixel, the image data in stored (uncompressed) deflate blocks.
var CRC = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function pngChunk(out, type, data) {
  var n = data.length, i, c = 0xFFFFFFFF, td = [];
  out.push(n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255);
  for (i = 0; i < 4; i++) td.push(type.charCodeAt(i));
  for (i = 0; i < n; i++) td.push(data[i]);
  for (i = 0; i < td.length; i++) { out.push(td[i]); c = CRC[(c ^ td[i]) & 255] ^ (c >>> 8); }
  c = (c ^ 0xFFFFFFFF) >>> 0;
  out.push(c >>> 24 & 255, c >>> 16 & 255, c >>> 8 & 255, c & 255);
}
function png4(w, h, px, rgb) {                                // px: palette index per pixel, rows top to bottom
  var raw = [], x, y, i, out = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
  for (y = 0; y < h; y++) { raw.push(0); for (x = 0; x < w; x += 2) raw.push(px[y * w + x] << 4 | (x + 1 < w ? px[y * w + x + 1] : 0)); }
  var z = [0x78, 0x01], a = 1, b2 = 0, p = 0;
  while (p < raw.length) {                                    // stored blocks of at most 65535 bytes
    var len = Math.min(65535, raw.length - p), last = p + len >= raw.length ? 1 : 0;
    z.push(last, len & 255, len >> 8, ~len & 255, ~len >> 8 & 255);
    for (i = 0; i < len; i++) { z.push(raw[p + i]); a = (a + raw[p + i]) % 65521; b2 = (b2 + a) % 65521; }
    p += len;
  }
  z.push(b2 >> 8, b2 & 255, a >> 8, a & 255);
  pngChunk(out, 'IHDR', [0, 0, w >> 8, w & 255, 0, 0, h >> 8, h & 255, 4, 3, 0, 0, 0]);
  pngChunk(out, 'PLTE', rgb);
  pngChunk(out, 'IDAT', z);
  pngChunk(out, 'IEND', []);
  var s = ''; for (i = 0; i < out.length; i++) s += String.fromCharCode(out[i]);
  return 'data:image/png;base64,' + btoa(s);
}
var pics = {};                                                // chip id -> data URL, or '' when it can't be read
function chipPic(id) {
  if (pics[id] !== undefined) return pics[id];
  var c = chips && chips[id], P = G.rom.pic;
  pics[id] = '';
  if (!c || c.pic === undefined || !P) return '';
  var tw = P.w, th = P.h, g = romBytes(c.pic, tw * th * 32), pl = romBytes(c.pal, 32);
  if (!g || !pl || g.length < tw * th * 32 || pl.length < 32) return '';
  var rgb = [], px = new Array(tw * th * 64), i, t, x, y;
  for (i = 0; i < 16; i++) { var v = u16(pl, 2 * i); rgb.push((v & 31) * 255 / 31 | 0, (v >> 5 & 31) * 255 / 31 | 0, (v >> 10 & 31) * 255 / 31 | 0); }
  for (t = 0; t < tw * th; t++) for (y = 0; y < 8; y++) for (x = 0; x < 8; x++) {
    var by = g[t * 32 + y * 4 + (x >> 1)];
    px[((t / tw | 0) * 8 + y) * tw * 8 + (t % tw) * 8 + x] = x & 1 ? by >> 4 : by & 15;   // the left pixel is the low nibble
  }
  return (pics[id] = png4(tw * 8, th * 8, px, rgb));
}
function picBox(id, el) {
  var u = chipPic(id);
  return u ? '<div class="nicon pic"><img class="npic" alt="" src="' + u + '"></div>' : '<div class="nicon el' + (el || 0) + '"><i class="sbic sbi-' + ELIC[el || 0] + '"></i></div>';
}
function decode(b, p) {                                       // one string in the game's own character set
  var T = G.text, s = '', end = T.term || 0xE7;
  for (var n = 0; n < 40 && p < b.length && b[p] !== end; n++, p++) {
    var c = b[p];
    if (c === 0) s += ' ';
    else if (c >= T.d0 && c < T.d0 + 10) s += String.fromCharCode(48 + c - T.d0);
    else if (c >= T.A && c < T.A + 26) s += String.fromCharCode(65 + c - T.A);
    else if (c >= T.a && c < T.a + 26) s += String.fromCharCode(97 + c - T.a);
    else if (T.glyph[c] !== undefined) s += T.glyph[c];
    else return null;                                         // not a chip name
  }
  return s;
}
function readNames() {                                        // chip id -> name, from one or two text tables
  var base = G.rom.names, b = romBytes(base, 0x6000);
  if (!b) return null;
  var names = [], t = 0, n = u16(b, 0) >> 1, i;
  for (i = 0; i < n; i++) names[i] = decode(b, u16(b, 2 * i));
  var last = u16(b, 2 * n - 2);                               // the second table starts after the first one's last string
  while (last < b.length && b[last] !== (G.text.term || 0xE7)) last++;
  t = (last + 4) & ~3;
  var n2 = u16(b, t) >> 1;
  if (n2 > 1 && n2 < 512 && t + 2 * n2 < b.length) for (i = 0; i < n2; i++) names[256 + i] = decode(b, t + u16(b, t + 2 * i));
  return names;
}
function readChips() {
  var R = G.rom, names = readNames(), b = romBytes(R.chips, R.count * R.rec);
  if (!names || !b) return null;
  var list = [];
  for (var id = 0; id < R.count; id++) {
    var o = id * R.rec, c = { id: id, name: names[id] };
    if (!c.name || !/[A-Za-z]/.test(c.name)) continue;
    if (G.gen === 1) {
      c.codes = Array.prototype.slice.call(b, o, o + 5); c.el = b[o + 5]; c.navi = b[o + 6] === 0x40; c.lib = b[o + 9];
      c.dmg = u16(b, o + 12); c.mb = 0; c.cls = 'std';
    } else if (G.gen >= 4) {
      var e4 = b[o + 4];
      c.codes = Array.prototype.slice.call(b, o, o + 4); c.el = [0, 2, 3, 1, 4][e4] || 0; c.dmg = u16(b, o + 0x1A); c.lib = u16(b, o + 0x1C);
      c.mb = G.gen === 4 ? b[o + 6] : b[o + 8];
      var k4 = G.gen === 4 ? b[o + 8] : b[o + 7];
      c.cls = ['std', 'mega', 'giga', null, 'pa'][k4] || null;
      c.navi = c.cls !== 'std' && !!(b[o + 9] & 0x04);
    } else {
      c.codes = Array.prototype.slice.call(b, o, o + 6); c.el = b[o + 6]; c.mb = b[o + 10]; c.dmg = u16(b, o + 12); c.lib = u16(b, o + 14);
      c.navi = (b[o + 11] & 0x44) === 0x44;
      var k = b[o + 19];
      c.cls = G.gen === 2 ? 'std' : !(k & 0x80) ? 'std' : (k & 0xC3) === 0x81 ? 'mega' : (k & 0xC3) === 0x82 ? 'giga' : (k & 0xC0) === 0x80 && !(k & 3) ? 'pa' : null;
    }
    if (R.pic) {                                              // ROM pointers (0x08xxxxxx) to the picture and its palette
      var pg = u32(b, o + R.pic.gfx), pp = u32(b, o + R.pic.pal);
      if (pg >= 0x08000000 && pg < 0x0A000000 && pp >= 0x08000000 && pp < 0x0A000000) { c.pic = pg - 0x08000000; c.pal = pp - 0x08000000; }
    }
    c.codes = c.codes.filter(function (x) { return x < 27; });
    c.inLib = c.cls && c.cls !== 'pa' && c.lib >= 1 && c.lib <= R.maxLib;
    list[id] = c;
  }
  return list;
}
function readPAs() {                                          // [{ result: id, recipes: [[[id, code], ...], ...] }]
  var R = G.rom, out = {}, order = [];
  function add(res, rec) { if (!out[res]) { out[res] = []; order.push(res); } out[res].push(rec); }
  (R.pa || []).forEach(function (t) {
    var b = romBytes(t[0], 0x1000), p = 0, i;
    if (!b) return;
    if (G.gen === 1) {
      var n = t[1];
      while (p + 2 * n + 2 <= b.length && b[p] !== 0xFF) {
        var rec = []; for (i = 0; i < n; i++) rec.push([b[p + 2 * i], b[p + 2 * i + 1]]);
        add(u16(b, p + 2 * n), rec); p += 2 * n + 2;
      }
    } else {
      while (p + 4 <= b.length && b[p] !== 0xFF) {
        var cnt = b[p + 1], rec2 = [];
        if (cnt < 2 || cnt > 8) break;
        for (i = 0; i < cnt; i++) rec2.push([u16(b, p + 4 + 4 * i), u16(b, p + 6 + 4 * i)]);
        add(u16(b, p + 2), rec2); p += 4 + 4 * cnt;
      }
    }
  });
  return order.map(function (r) { return { result: r, recipes: out[r] }; });
}
function ensureRom() {                                       // the ROM may still be importing: try again at most once a second
  if (chips || Date.now() - romTried < 1000) return !!chips;
  romTried = Date.now();
  try { chips = readChips(); pas = chips ? readPAs() : null; } catch (e) { chips = null; }
  return !!chips;
}
// ---------------------------------------------------------------- the map: the game's own areas and rooms, from your ROM
// Each area (0x00-0x7F the real world, 0x80 up the Net) has rooms; a room's name is in the game's place-name table, and
// data.js (rom.map) says how the game picks the name for an area and a room. Rooms with the same name next to each other
// are one stop on the map.
function placeName(b, p, M) {
  var T = G.text, P = M.text, s = '', end = T.term || 0xE7;
  for (var n = 0; n < 40 && p < b.length && b[p] !== end; n++, p++) {
    var c = b[p];
    if (P.skip.indexOf(c) >= 0) continue;
    if (c === 0) s += ' ';
    else if (c >= T.d0 && c < T.d0 + 10) s += String.fromCharCode(48 + c - T.d0);
    else if (c >= T.A && c < T.A + 26) s += String.fromCharCode(65 + c - T.A);
    else if (c >= T.a && c < T.a + 26) s += String.fromCharCode(97 + c - T.a);
    else if (P.glyph[c] !== undefined) s += P.glyph[c];
    else return null;                                         // a test string, or not a name
  }
  s = s.replace(/^\s+|\s+$/g, '');
  return /[A-Za-z]/.test(s) ? s : null;
}
function readMap() {                                          // [{ id: area byte, net: bool, stops: [{ name, rooms: [room bytes] }] }]
  var M = G.rom.map, nb = romBytes(M.names, 0x3000);
  if (!M || !nb) return null;
  var count = u16(nb, 0) >> 1, names = [];
  function nm(i) { if (i >= count) return null; if (names[i] === undefined) names[i] = placeName(nb, u16(nb, 2 * i), M); return names[i]; }
  var areas = [], total = M.nreal + M.nnet, a, k, idx;
  var tab = M.kind === 'ptr' ? romBytes(M.ptr, 4 * total) : M.kind === 'grid' ? null : [romBytes(M.real, M.nreal), romBytes(M.net, M.nnet)];
  for (a = 0; a < total; a++) {
    var net = a >= M.nreal, id = net ? 0x80 + a - M.nreal : a, rooms = [];
    if (M.kind === 'grid') {
      var row = romBytes((net ? M.net : M.real) + 16 * (net ? a - M.nreal : a), 16) || [];
      for (k = 0; k < 16; k++) if (row[k]) rooms.push([k, row[k]]);
    } else if (M.kind === 'base') {
      var t = tab[net ? 1 : 0], j = net ? a - M.nreal : a;
      if (!t) return null;
      // Several areas can share one run of names (BN4's MeteorComp is Net 0x82-0x87): the run ends at the next
      // larger base, and the later sharers are marked so the page shows them only when you are in one.
      var b0 = t[j], b1 = b0 + 32, n2;
      for (n2 = j + 1; n2 < t.length; n2++) if (t[n2] > b0) { b1 = t[n2]; break; }
      if (n2 >= t.length && !net && tab[1]) b1 = tab[1][0];
      var dup = j > 0 && t[j - 1] === b0;
      for (k = 0; k < Math.min(32, b1 - b0); k++) { if (!nm(b0 + k)) break; rooms.push([k, b0 + k]); }
    } else {
      if (!tab) return null;
      var pa = u32(tab, 4 * a) - 0x08000000, rb = pa >= 0 && pa < 0x2000000 ? romBytes(pa, 16) : null;
      for (k = 0; rb && k < 16; k++) if (rb[k] !== 0xFF) rooms.push([k, rb[k]]);
    }
    var stops = [];
    rooms.forEach(function (r) {
      var n = nm(r[1]), last = stops[stops.length - 1];
      if (!n) return;
      if (last && last.name === n) last.rooms.push(r[0]); else stops.push({ name: n, rooms: [r[0]] });
    });
    if (stops.length) areas.push({ id: id, net: net, stops: stops, dup: M.kind === 'base' && dup });
  }
  return areas.length ? areas : null;
}
// The exits of every room (BN2-BN6), from the game's own exit tables (see data.js): { area id: [room: [[area, room]]] }
function exitOk(b, o) {
  if (o + 16 > b.length || b[o + 1] > 0x30 || b[o + 2] > 0x3F || b[o + 3] > 0x10) return false;
  for (var k = 4; k < 16; k += 4) {
    var v = u32(b, k + o); if (v >= 0x80000000) v -= 0x100000000;
    if (b[o + k] || b[o + k + 1] || v <= -0x4000000 || v >= 0x4000000) return false;
  }
  return true;
}
function exitTable(T) {
  var w = romBytes(T, 4 * 48), ps = [], o, p;
  if (!w) return null;
  for (o = 0; o < w.length; o += 4) {
    p = u32(w, o);
    var rom = p >= 0x08000000 && p < 0x0A000000;
    if (!(p === 0 || rom || (p >= 0x02000000 && p < 0x02040000))) break;
    if (rom && ps.length && p - 0x08000000 === T + o) break;
    ps.push(p);
    if (rom && p - 0x08000000 === T + o + 4) break;
  }
  var starts = [T];
  ps.forEach(function (q) { if (q >= 0x08000000) starts.push(q - 0x08000000); });
  return ps.map(function (q, room) {
    if (q < 0x08000000) return [];
    var a = q - 0x08000000, e = null, L = [], b = romBytes(a, 16 * 32);
    starts.forEach(function (x) { if (x > a && (e === null || x < e)) e = x; });
    for (var k = 0; b && k < 32 && (e === null || a + 16 * k < e) && exitOk(b, 16 * k); k++) {
      var d = [b[16 * k], b[16 * k + 1]], zero = true;
      for (var j = 0; j < 16; j++) if (b[16 * k + j]) zero = false;
      if (!zero && L.every(function (x) { return x[0] !== d[0] || x[1] !== d[1]; })) L.push(d);
    }
    return L;
  });
}
function readExits() {
  var M = G.rom.map, E = M && M.exits, out = {};
  if (!E) return null;
  [[E[0], M.nreal, 0], [E[1], M.nnet, 0x80]].forEach(function (t) {
    var fb = romBytes(t[0], 4 * t[1]);
    for (var i = 0; fb && i < t[1]; i++) {
      var F = (u32(fb, 4 * i) & ~1) - 0x08000000, code = F > 0 && F < 0x2000000 ? romBytes(F, 0x80) : null;
      for (var o = 0; code && o < 0x80; o += 2) {
        if ((code[o + 1] & 0xF8) !== 0x48) continue;                   // ldr rX, [pc, #imm]: the first is the exit table
        var lb = romBytes(((F + o + 4) & ~3) + code[o] * 4, 4), T = lb ? u32(lb, 0) - 0x08000000 : -1;
        var rooms = T > 0 && T < 0x2000000 ? exitTable(T) : null;
        if (rooms && rooms.some(function (L) { return L.length; })) out[t[2] + i] = rooms;
        break;
      }
    }
  });
  return out;
}
function linkMap(areas, ex) {                                 // each stop: the stops it leads to; each area: the areas it joins
  var at = {};
  areas.forEach(function (A) { A.stops.forEach(function (s) { s.rooms.forEach(function (r) { at[A.id + ':' + r] = { area: A, stop: s }; }); }); });
  areas.forEach(function (A) {
    var rooms = ex[A.id] || [], joins = [];
    A.stops.forEach(function (s) {
      var to = [];
      s.rooms.forEach(function (r) {
        (rooms[r] || []).forEach(function (d) {
          var w = at[d[0] + ':' + d[1]];
          if (!w || w.stop === s) return;
          var n = w.stop.name;
          if (to.indexOf(n) < 0) to.push(n);
          if (w.area !== A && joins.indexOf(w.area) < 0) joins.push(w.area);
        });
      });
      if (to.length) s.to = to;
    });
    A.joins = joins;
  });
  return areas;
}
function handMap() {                                          // BN1: the Net areas written in data.js
  return G.net.map(function (A) {
    var stops = [];
    for (var k = 0; k < A.rooms; k++) {
      var no = k + 1, to = (A.links || []).filter(function (l) { return l[0] === no || l[1] === no; })
        .map(function (l) { return A.name + ' ' + (l[0] === no ? l[1] : l[0]); });
      if (A.town && A.town[no]) to.unshift(A.town[no]);
      stops.push({ name: A.name + ' ' + no, rooms: [k], to: to });
    }
    return { id: A.id, net: true, stops: stops, title: A.name };
  });
}
function ensureMap() {
  if (!map && G.net) map = handMap();
  if (!map && G.rom.map && ensureRom()) {
    try { map = readMap(); } catch (e) { map = null; }
    if (map) try { var ex = readExits(); if (ex) linkMap(map, ex); } catch (e) { /* the map without paths */ }
  }
  return map;
}
function hereOf(L) {                                          // { area, stop } where MegaMan (or Lan) is now, or null
  if (!L || !L.place || !map) return null;
  for (var i = 0; i < map.length; i++) if (map[i].id === L.place[0]) {
    var st = map[i].stops.filter(function (s) { return s.rooms.indexOf(L.place[1]) >= 0; })[0];
    return st ? { area: map[i], stop: st } : null;
  }
  return null;
}
function areaCard(A, here, big) {
  var h = '<div class="narea' + (here && here.area === A ? ' here' : '') + (big ? ' big' : '') + '"><div class="nahead"><b>' + esc(A.title || A.stops[0].name) + '</b><small>' +
    (A.net ? 'NET ' : 'AREA ') + ('0' + A.id.toString(16).toUpperCase()).slice(-2) + '</small></div><div class="nrooms">';
  A.stops.forEach(function (s) {
    var on = here && here.stop === s;
    h += '<span class="nroom' + (on ? ' on' : '') + '">' + (on ? '<i>▶</i>' : '') + esc(s.name) + (s.rooms.length > 1 ? ' <small>×' + s.rooms.length + '</small>' : '') + '</span>';
  });
  h += '</div>';
  if (big && here && here.stop.to && here.stop.to.length) h += '<div class="nlead"><small>LEADS TO</small>' + here.stop.to.map(function (n) { return '<span class="nroom">' + esc(n) + '</span>'; }).join('') + '</div>';
  if (A.joins && A.joins.length) h += '<div class="njoin">↔ ' + A.joins.map(function (B) { return esc(B.title || B.stops[0].name); }).join(' · ') + '</div>';
  return h + '</div>';
}
function mapHtml() {
  if (!G.rom.map && !G.net) return '<div class="dim">' + esc(G.short) + ' shows no place names on its own screens, so there is no map for it yet.</div>';
  if (!ensureMap()) return '<div class="dim">Reading the places from the ROM…</div>';
  var here = live && live.valid ? hereOf(live) : null, net = mapSide !== null ? mapSide : here ? here.area.net : false;
  var h = '<div class="ntop"><b>NAVI MAP</b><span>' + (here ? esc(here.stop.name) : live && live.valid ? (G.net && live.place && !(live.place[0] & 0x80) ? 'Real world' : 'On the move') : 'No save loaded') + '</span></div>';
  if (here) h += '<div class="nyou"><small>YOU ARE HERE</small>' + areaCard(here.area, here, true) + '</div>';
  h += '<div class="row"><button data-side="0"' + (!net ? ' class="on"' : '') + '>REAL WORLD</button><button data-side="1"' + (net ? ' class="on"' : '') + '>THE NET</button></div>';
  if (!here && live && live.valid && live.place) h += '<div class="dim">' + (live.place[0] & 0x80 ? 'The Net' : 'The real world') + ', area ' + hex2(live.place[0]) + ' room ' + hex2(live.place[1]) + '</div>';
  h += '<div class="nmap">';
  map.forEach(function (A) { if (A.net === net && (!A.dup || here && here.area === A)) h += areaCard(A, here); });
  if (G.net) return h + '</div>' + (net ? '' : '<div class="dim">' + esc(G.short) + '\'s towns and buildings have no names on its screens, and are not named here yet.</div>') +
    '<div class="dim">The Net areas by the names and numbers of the maps by Mega Boy (Dr. Cossack\'s Lab), matched to the game\'s own area numbers. The marker follows you as you play.</div>';
  h += '</div><div class="dim">Areas and rooms as the game numbers them, with the names read from your ROM. Rooms of one name in a row are one stop (×2 …). ' +
    'The marker follows you as you play. ' + (map.some(function (A) { return A.joins; }) ? 'Where each room leads (LEADS TO) and which areas join (↔) are read from the game\'s own exits in your ROM; jacking in and out is not shown.' : 'Which area leads to which is not drawn yet.') + '</div>';
  return h;
}

function hex2(n) { return ('0' + n.toString(16).toUpperCase()).slice(-2); }
function chipName(id) { var c = chips && chips[id]; return c ? c.name : '#' + id; }

// ---------------------------------------------------------------- reading the game's memory
function where() {                                           // BN4-BN6: the addresses, shifted to where the save block is now
  var R = G.ram, B = R.block;
  if (!B) return R;
  var p = mem(B.table + 4 * B.entry, 4), a = p.length < 4 ? 0 : (p[0] | p[1] << 8 | p[2] << 16) + p[3] * 16777216;
  if (a < 0x02000000 || a >= 0x02040000) return null;        // not set up yet (title screen, or between scenes)
  var d = a - 0x02000000 + 0x8000 - B.rec, out = {};
  for (var k in R) out[k] = typeof R[k] === 'number' && k !== 'folders' && k !== 'packRec' && (B.fixed || []).indexOf(k) < 0 ? R[k] + d : R[k];
  return out;
}
function readLive() {
  var R = G && G.ram && chips ? where() : null;
  if (!R) return null;
  var st = mem(R.hp, 4), z = mem(R.zenny, 4);
  if (st.length < 4) return null;
  var L = { R: R, hp: u16(st, 0), maxHp: u16(st, 2), zenny: (z[0] | z[1] << 8 | z[2] << 16) + z[3] * 16777216 };
  if (R.frags) { var f = mem(R.frags, 2); L.frags = u16(f, 0); }
  if (R.place) { var pl = mem(R.place, 2); if (pl.length === 2) L.place = [pl[0], pl[1]]; }
  L.lib = mem(R.lib, 0x40);
  var step = R.fmt === 'u16' ? 0x78 : 0x3C, fb = mem(R.folder, step * R.folders);
  L.folders = [];
  for (var k = 0; k < R.folders; k++) {
    var list = [], good = 0, o = k * step;
    for (var j = 0; j < 30; j++) {
      var id, code;
      if (R.fmt === 'bb') { id = fb[o + 2 * j]; code = fb[o + 2 * j + 1]; }
      else if (R.fmt === 'p9') { var v = u16(fb, o + 2 * j); id = v & 0x1FF; code = v >> 9; }
      else { id = u16(fb, o + 4 * j); code = u16(fb, o + 4 * j + 2); }
      var c = chips[id];
      if (id > 0 && c && c.codes.indexOf(code) >= 0) good++;
      list.push([id, code]);
    }
    L.folders.push(good >= 25 ? list : null);
  }
  L.valid = !!L.folders[0] && L.maxHp > 0 && L.maxHp < 10000;
  return L;
}
function inLib(id) { return !!(live && live.lib.length && live.lib[id >> 3] & (0x80 >> (id & 7))); }
function packOf(id) {                                         // how many you own of each of the chip's codes (folder included)
  var R = live.R, o = id * R.packRec;
  return packAll && packAll.length >= o + 6 ? Array.prototype.slice.call(packAll, o, o + 6) : [];
}

// ---------------------------------------------------------------- shared bits of HTML
function meter(cur, max) { var pct = max ? Math.max(0, Math.min(100, Math.round(cur * 100 / max))) : 0; return '<i class="meter"><b style="width:' + pct + '%"></b></i>'; }
function code(c) { return c < 27 ? CODES[c] : '?'; }
function el(e) { return '<span class="el el' + e + '">' + esc(ELEMENTS[e] || '?') + '</span>'; }
function stats(c) {
  var s = [];
  if (c.dmg && c.dmg < 9999) s.push(c.dmg + ' dmg');
  if (c.el) s.push(el(c.el));
  if (c.mb) s.push(c.mb + ' MB');
  return s.join(' &middot; ');
}
function notReady() {
  if (!chips) return '<div class="dim">Reading the chip list from the ROM…</div>';
  return '<div class="dim">Load your save (or start a new game) to see your chips here.</div>';
}

// ---------------------------------------------------------------- FOLDER: HP, money, folders and the Program Advances in them
function libCounts() {
  var n = { std: [0, 0], mega: [0, 0], giga: [0, 0] }, seen = {};
  chips.forEach(function (c) {
    if (!c || !c.inLib) return;
    var key = c.cls + c.lib;
    if (!seen[key]) { seen[key] = { have: false }; n[c.cls][1]++; }
    if (inLib(c.id) && !seen[key].have) { seen[key].have = true; n[c.cls][0]++; }
  });
  return n;
}
function canMake(rec, folder) {
  var has = function (id, cd) { return folder.some(function (f) { return f[0] === id && f[1] === cd; }); };
  if (rec.every(function (x) { return x[1] === 26; })) {      // * in every slot: any one code shared by all (or * chips)
    for (var cd = 0; cd < 27; cd++) if (rec.every(function (x) { return folder.some(function (f) { return f[0] === x[0] && (f[1] === cd || f[1] === 26); }); })) return true;
    return false;
  }
  return rec.every(function (x) { return has(x[0], x[1]); });
}
function recipeText(rec) { return rec.map(function (x) { return esc(chipName(x[0])) + ' ' + code(x[1]); }).join(', '); }
var ELIC = ['orb', 'bolt', 'flame', 'drop', 'leaf'];          // element -> icon (packs/mm/style.css, copied by tools/mm_icons.py)
var selChip = null;                                            // [chip id, code] tapped in a folder
function terminal(L) {
  return '<div class="ntop"><b>NAVI TERMINAL</b><span>HP ' + L.hp + ' / ' + L.maxHp + '</span>' + nbar(L.hp, L.maxHp) + '</div>';
}
function nbar(cur, max) {
  var n = 10, on = max ? Math.round(Math.max(0, Math.min(cur, max)) * n / max) : 0, h = '<i class="sbbar nhp">';
  for (var i = 0; i < n; i++) h += '<b' + (i < on ? ' class="on"' : '') + '></b>';
  return h + '</i>';
}
function chipCard(id, cd) {
  var c = chips[id];
  if (!c) return '';
  return '<div class="nchip"><b>' + esc(c.name) + '</b>' + picBox(id, c.el) +
    (c.dmg && c.dmg < 9999 ? '<div class="nfact"><b>' + c.dmg + '</b> DMG</div>' : '') + '<div class="nfact">Code <b class="ncode">' + code(cd) + '</b></div>' +
    '<div class="nfact">' + esc(ELEMENTS[c.el] || 'None') + (c.mb ? ' · ' + c.mb + ' MB' : '') + '</div></div>';
}
function folderHtml() {
  if (!ensureRom() || !live || !live.valid) return notReady();
  var L = live, h = terminal(L);
  var n = libCounts();
  h += '<div class="nstat"><span>Zenny <b>' + L.zenny + '</b></span>' + (L.frags !== undefined ? '<span>BugFrags <b>' + L.frags + '</b></span>' : '') +
    '<span>Library <b>' + n.std[0] + ' / ' + n.std[1] + '</b></span>' + (n.mega[1] ? '<span>Mega <b>' + n.mega[0] + ' / ' + n.mega[1] + '</b></span>' : '') +
    (n.giga[1] ? '<span>Giga <b>' + n.giga[0] + ' / ' + n.giga[1] + '</b></span>' : '') + '</div>';
  L.folders.forEach(function (f, k) {
    if (!f) return;
    var runs = [];                                            // the same chip and code in a row shows once, with a count
    f.forEach(function (x) { var r = runs[runs.length - 1]; if (r && r.id === x[0] && r.code === x[1]) r.n++; else runs.push({ id: x[0], code: x[1], n: 1 }); });
    var sel = selChip && f.some(function (x) { return x[0] === selChip[0] && x[1] === selChip[1]; }) ? selChip : k === 0 ? [runs[0].id, runs[0].code] : null;
    h += '<div class="nwrap"><div class="nlist"><div class="nhead">' + (L.folders.length > 1 ? 'Folder ' + (k + 1) : 'Folder') + ' <b>' + f.length + ' / 30</b></div>';
    runs.forEach(function (x) {
      var c = chips[x.id], on = sel && sel[0] === x.id && sel[1] === x.code;
      h += '<button class="nrow' + (on ? ' on' : '') + (c && c.cls !== 'std' ? ' ' + c.cls : '') + '" data-chip="' + x.id + ':' + x.code + '"><i class="sbic sbi-' + ELIC[(c && c.el) || 0] + ' el' + ((c && c.el) || 0) + '"></i><span>' +
        esc(c ? c.name : '#' + x.id) + (x.n > 1 ? ' ×' + x.n : '') + '</span><b class="ncode">' + code(x.code) + '</b></button>';
    });
    h += '</div>' + (sel ? '<div class="nside">' + chipCard(sel[0], sel[1]) + '</div>' : '') + '</div>';
    if (pas && pas.length) {
      var ok = pas.filter(function (p) { return p.recipes.some(function (r) { return canMake(r, f); }); });
      h += '<div class="dim">Program Advances in this folder: ' + (ok.length ? ok.map(function (p) { return '<b>' + esc(chipName(p.result)) + '</b>'; }).join(', ') : 'none') + '</div>';
    }
  });
  return h;
}

// ---------------------------------------------------------------- LIBRARY: every chip, read from the ROM, ticked from the game's library
function libHtml() {
  if (!ensureRom()) return notReady();
  var h = '<div class="row">';
  if (G.gen >= 3) ['std', 'mega', 'giga'].forEach(function (k) { h += '<button data-cls="' + k + '"' + (libClass === k ? ' class="on"' : '') + '>' + { std: 'STANDARD', mega: 'MEGA', giga: 'GIGA' }[k] + '</button>'; });
  h += '<button id="missing"' + (missingOnly ? ' class="on"' : '') + '>MISSING ONLY</button></div>';
  var cls = G.gen >= 3 ? libClass : 'std', groups = {}, keys = [];
  packAll = live && live.valid ? mem(live.R.pack, Math.min(G.rom.count, G.gen >= 4 ? 321 : 512) * live.R.packRec) : null;   // one read for the whole page
  chips.forEach(function (c) {
    if (!c || !c.inLib || c.cls !== cls) return;
    if (!groups[c.lib]) { groups[c.lib] = []; keys.push(c.lib); }
    groups[c.lib].push(c);
  });
  keys.sort(function (a, b) { return a - b; });
  var first = keys.length ? keys[0] : 1, have = 0, shown = 0, body = '';
  keys.forEach(function (k) {
    var g = groups[k], got = g.filter(function (c) { return inLib(c.id); }), c = got[0] || g[0];
    if (got.length) have++;
    if (missingOnly && got.length) return;
    shown++;
    var num = ('00' + (k - first + 1)).slice(-3), pack = live && live.valid ? packOf(c.id) : [];
    var own = pack.slice(0, c.codes.length).reduce(function (a, v) { return a + (v > 0 && v < 100 ? v : 0); }, 0);
    var title = got.length ? c.name : g.map(function (x) { return x.name; }).join(' / ');
    body += '<button data-chip="' + c.id + '"' + (got.length ? ' class="on"' : '') + '>' + (got.length ? '✓ ' : '') + num + ' ' + esc(title) +
      ' <span class="codes">' + c.codes.map(function (cd, j) { return pack[j] > 0 && pack[j] < 100 ? '<b>' + code(cd) + '</b>' : code(cd); }).join(' ') + '</span>' +
      '<small>' + stats(c) + (own ? ' &middot; you own ' + own : '') + (g.length > 1 && !got.length ? ' &middot; one per version' : '') + '</small></button>';
    if (openChip === c.id) {
      body += '<div class="card">' + (chipPic(c.id) ? '<div class="nlibpic">' + picBox(c.id, c.el) + '</div>' : '') + (pack.length ? c.codes.map(function (cd, j) { return code(cd) + ' ×' + (pack[j] < 100 ? pack[j] : 0); }).join(' &middot; ') : '<span class="dim">Counts show once your save is loaded.</span>') +
        '<div class="dim">Codes in bold are ones you own.' + (c.navi ? ' A Navi chip.' : '') + '</div></div>';
    }
  });
  h += '<h3>' + (G.gen >= 3 ? { std: 'Standard', mega: 'Mega', giga: 'Giga' }[cls] + ' chips ' : 'Library ') + have + ' / ' + keys.length + '</h3>';
  if (!live || !live.valid) h += '<div class="dim">Ticks show once your save is loaded.</div>';
  h += '<div class="list lib">' + body + '</div>';
  if (missingOnly && !shown) h += '<div class="dim">Nothing missing here.</div>';
  return h;
}

// ---------------------------------------------------------------- NAVIS: every Navi chip, grouped by Navi, with element and weakness
function navisHtml() {
  if (!ensureRom()) return notReady();
  var groups = [], byKey = {}, last = null;
  var VER = / V\d$|[2-5]$|SP$|DS$|EX$/;
  chips.forEach(function (c) {                                // V2, V3 ... (BN1: 2, 3; BN4-6: SP, DS, EX) join their Navi's group
    if (!c || !c.navi || !c.inLib) return;
    var ver = VER.test(c.name), key = c.name.replace(VER, '').replace(/Mn$/, 'Man');
    var g = byKey[key] || (ver && last);                       // a V2 spelt unlike its V1 (KnightMn, KnghtMn V2) goes with the one before
    if (!g) { g = byKey[key] = { name: c.name.replace(/ V\d$|SP$|DS$|EX$/, ''), el: c.el, chips: [] }; groups.push(g); }
    g.chips.push(c); last = g;
  });
  var beaten = groups.filter(function (g) { return g.chips.some(function (c) { return inLib(c.id); }); }).length;
  var h = '<h3>Navis ' + beaten + ' / ' + groups.length + ' with a chip</h3>';
  h += '<div class="row"><button id="showweak"' + (showWeak ? ' class="on"' : '') + '>' + (showWeak ? 'HIDE WEAKNESSES' : 'SHOW WEAKNESSES') + '</button></div>';
  h += '<div class="list">';
  groups.forEach(function (g) {
    var w = MMBN.WEAK[g.el];
    h += '<div class="card"><div class="top"><b>' + esc(g.name) + '</b><span>' + el(g.el) + (showWeak ? ' &middot; ' + (w ? 'weak to ' + el(w) : 'no elemental weakness') : '') + '</span></div><div class="ticks">' +
      g.chips.map(function (c) { return '<span class="pill' + (inLib(c.id) ? ' on' : '') + '">' + esc(c.name) + '</span>'; }).join('') + '</div></div>';
  });
  h += '</div><div class="dim">Element from each Navi\'s chip in the ROM; a lit chip is in your library. Elements do double damage to the one they beat: Fire › Wood › Elec › Aqua › Fire.</div>';
  return h;
}

// ---------------------------------------------------------------- GUIDE: Program Advance recipes (BN1, BN2), BN3's one-time rewards, tips
function questsHtml() {
  var h = '';
  MMBN_BN3_QUESTS.forEach(function (q) {
    var b = q.items.map(function (x) { var v = mem(x[1], 1); return v.length ? !!(v[0] & x[2]) : false; });
    h += '<h3>' + esc(q.name) + ' ' + b.filter(Boolean).length + ' / ' + q.items.length + '</h3><div class="ticks">';
    q.items.forEach(function (x, i) { h += '<span class="pill' + (b[i] ? ' on' : '') + '">' + esc(x[0]) + '</span>'; });
    h += '</div>';
  });
  return h + '<div class="dim">Read live from your save: lit means collected or done.</div>';
}
function paHtml() {
  if (!pas || !pas.length) return '';
  var h = '<h3>Program Advances (' + pas.length + ')</h3><div class="pa">';
  pas.forEach(function (p) {
    h += '<div class="wrow"><span><b>' + esc(chipName(p.result)) + '</b></span><em>' + recipeText(p.recipes[0]) +
      (p.recipes.length > 1 ? '<br><small class="dim">or ' + p.recipes.slice(1, 4).map(recipeText).join('; ') + (p.recipes.length > 4 ? ' …' : '') + '</small>' : '') + '</em></div>';
  });
  return h + '</div><div class="dim">Recipes read from the ROM. Pick the chips in this order in one Custom screen.</div>';
}
function guideHtml() {
  if (!ensureRom()) return notReady();
  var h = '';
  if (G.quests) h += (live && live.valid ? questsHtml() : '<div class="dim">Mystery data and jobs show once your save is loaded.</div>');
  h += paHtml();
  if (G.gen >= 3) h += '<div class="dim">Program Advance recipes for ' + esc(G.short.split(' ')[0]) + ' are not read yet (the game keeps them packed).</div>';
  h += '<h3>Tips</h3><ul>' + (G.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  return h;
}

window.PACK = {
  name: 'MMBN Companion',
  pages: [{ id: 'fold', label: 'FOLDER', short: 'FLDR' }, { id: 'lib', label: 'LIBRARY', short: 'LIB' }, { id: 'navi', label: 'NAVIS' }, { id: 'map', label: 'MAP' }, { id: 'guide', label: 'LOG' }],
  cover: {
    norom: 'Choose your Mega Man Battle Network ROM (BN1 to BN6, any version; GBA, USA) to begin.',
    badrom: 'That file is not a Mega Man Battle Network game for the GBA (USA).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom or Nintendo. No game files are included: you use your own.',
  setGame: function (g) {
    G = MMBN.GAMES[g] || null; gid = g; chips = null; pics = {}; pas = null; live = null; romTried = 0; packAll = null; openChip = -1; libClass = 'std'; map = null; mapSide = null;
    return G ? { title: G.title, short: G.short } : null;
  },
  update: function () {
    if (!G) return '';
    ensureRom();
    live = readLive();
    return live && live.valid ? 'HP ' + live.hp + '/' + live.maxHp : '';
  },
  html: function (p) { return !G ? '' : p === 'fold' ? folderHtml() : p === 'lib' ? libHtml() : p === 'navi' ? navisHtml() : p === 'map' ? mapHtml() : p === 'guide' ? guideHtml() : ''; },
  click: function (p, e) {
    var t = e.target;
    if (p === 'fold') {
      var f = t.closest('[data-chip]');
      if (f) { var v = f.getAttribute('data-chip').split(':'); selChip = [+v[0], +v[1]]; return true; }
      return false;
    }
    if (p === 'lib') {
      var b = t.closest('[data-cls]');
      if (b) { libClass = b.getAttribute('data-cls'); openChip = -1; return true; }
      if (t.id === 'missing') { missingOnly = !missingOnly; return true; }
      var c = t.closest('[data-chip]');
      if (c) { var k = +c.getAttribute('data-chip'); openChip = openChip === k ? -1 : k; return true; }
    }
    if (p === 'map') { var sd = t.closest('[data-side]'); if (sd) { mapSide = sd.getAttribute('data-side') === '1'; return true; } return false; }
    if (p === 'navi' && t.id === 'showweak') { showWeak = !showWeak; store('bn-showweak', showWeak ? '1' : '0'); return true; }
    return false;
  }
};
})();
