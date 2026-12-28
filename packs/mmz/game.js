(function () {
// The Mega Man Zero pack (Mega Man Zero 1-4, GBA, USA): the Resistance docket: STATUS and LOADOUT. GPL-3.0-or-later.
// What each game keeps where is in data.js (MMZ); the shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
'use strict';
var S = window.SHELL, esc = S.esc, mem = S.mem;
var G = null, live = null, areas = null;

// ---------------------------------------------------------------- area names, decoded from your ROM (Zero 2-4)
// The games' text code: 0 space, 0x01-0x0A digits, 0x0B-0x24 A-Z, 0x25-0x3E a-z, a few marks, 0xFC a new line and 0xFF
// the end of a string. Bytes the page does not know (colour codes and the like) are left out.
var MARK = { 0xD0: '\'', 0xD6: '-', 0xD9: ':', 0xDD: '?', 0xE2: '.', 0xE3: ':', 0xE5: '.' };
function romBytes(off, len) { var r = S.rom ? S.rom(off, len) : null; return r && r.length >= len ? r : null; }
// count strings from off, each as its lines
function zStrings(off, count) {
  var b = romBytes(off, 0x1000), out = [], line = '', lines = [], i = 0;
  if (!b) return null;
  while (out.length < count && i < b.length) {
    var c = b[i++];
    if (c === 0xFF || c === 0xFC) { lines.push(line.trim()); line = ''; if (c === 0xFF) { out.push(lines); lines = []; } }
    else if (c === 0) line += ' ';
    else if (c <= 0x0A) line += String.fromCharCode(47 + c);
    else if (c <= 0x24) line += String.fromCharCode(54 + c);
    else if (c <= 0x3E) line += String.fromCharCode(60 + c);
    else if (MARK[c]) line += MARK[c];
  }
  return out.length === count ? out : null;
}
// A card's line "AREA: X" or "A:X" -> "X"
function after(l) { var k = (l || '').indexOf(':'); return k < 0 ? '' : l.slice(k + 1).trim(); }
// The game's areas in mission order: [{ no, name, boss, task }], or null if the ROM can't be read
function readAreas() {
  var A = G.areas, list = [], k;
  if (A.opening) list.push({ no: 1, name: A.opening });
  if (A.names) {
    var n = zStrings(A.names, A.count);
    if (!n) return null;
    for (k = 0; k < n.length; k++) list.push({ no: A.first + k, name: n[k][0] });
  }
  if (A.cards) {
    var c = zStrings(A.cards, A.ncards);
    if (!c) return null;
    c.forEach(function (lines, j) {
      var area = after(lines[0]), boss = after(lines[1]), task = after(lines[2]);
      var at = A.names ? list.filter(function (x) { return x.name === area && !x.boss; })[0] : null;
      if (!at && !A.names) { at = { no: A.first + j, name: area }; list.push(at); }
      if (at) { if (boss && boss !== '???') at.boss = boss; if (task) at.task = task; }
    });
  }
  return list.every(function (x) { return x.name && /[A-Za-z]/.test(x.name); }) ? list : null;
}

// ---------------------------------------------------------------- live reading
// Each game's addresses lie within a few KB of EWRAM: read that span once per update.
function span(R) {
  var a = [];
  Object.keys(R).forEach(function (k) {
    var v = R[k];
    if (typeof v === 'number') a.push(v);
    else if (Array.isArray(v)) a.push(v[0], v[0] + (v[1] || 1));
    else if (v && typeof v === 'object') Object.keys(v).forEach(function (j) { a.push(v[j]); });
  });
  var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a) + 4;
  return [lo, hi - lo];
}
function readLive() {
  var R = G && G.ram;
  if (!R) return null;
  if (!G.span) G.span = span(R);
  var lo = G.span[0], b = mem(lo, G.span[1]);
  if (b.length < G.span[1]) return null;
  var u8 = function (a) { return b[a - lo]; };
  var u16 = function (a) { return b[a - lo] | b[a - lo + 1] << 8; };
  var u32 = function (a) { return (u16(a) + u16(a + 2) * 65536) >>> 0; };
  var bits = function (a, n) { var v = 0; for (var i = 0; i < n; i++) v += b[a - lo + i] * Math.pow(256, i); return v; };
  var L = { life: u8(R.life), lives: u8(R.lives), rank: u8(R.rank), crystals: u16(R.crystals), time: u32(R.time) };
  L.maxLife = R.maxLife ? u8(R.maxLife) : 0;
  L.tanks = [];
  // Zero 1: a count, then a fill byte per tank; Zero 3 and 4: a fill byte per tank, 0xFF for one not found
  if (R.tanks !== undefined) for (var k = 0; k < 4; k++) {
    var f = u8(R.tanks + k);
    L.tanks.push(R.tankCount !== undefined ? (k < u8(R.tankCount) ? f : -2) : f === 0xFF ? -2 : f);
  }
  if (R.weapons) {
    var own = u8(R.weapons.own);
    L.weapons = G.weapons.map(function (w, i) { return { own: !!(own & 1 << i), lv: Math.min(w[1], u8(R.weapons.lv + i) + 1) }; });
  }
  if (R.ex) L.ex = bits(R.ex[0], R.ex[1]);
  // Cyber-elves as one list, each 0 (not found), 1 (found) or 3 (found and used): Zero 1 keeps two bit fields,
  // Zero 3 a byte per elf (bit 0 found, bit 1 used)
  var nElves = G.elves ? G.elves.reduce(function (n, t) { return n + t[1].length; }, 0) : 0;
  if (R.elfBits) {
    var half = R.elfBits[1] / 2;
    L.elfList = [];
    for (var e = 0; e < nElves; e++) {
      var bit = e + 1, f = u8(R.elfBits[0] + (bit >> 3)) >> (bit & 7) & 1, a = u8(R.elfBits[0] + half + (bit >> 3)) >> (bit & 7) & 1;
      L.elfList.push(f ? (a ? 1 : 3) : 0);
    }
  }
  if (R.elfList) { L.elfList = []; for (var q = 0; q < R.elfList[1]; q++) L.elfList.push(u8(R.elfList[0] + q)); }
  if (R.elf) L.elf = { carried: u8(R.elf.carried) !== 0xFF, lv: [0, 1, 2].map(function (i) { return u8(R.elf.lv + i); }), max: u8(R.elf.max) };
  if (R.mission !== undefined) L.mission = u8(R.mission);
  if (R.offered) {
    var n = Math.min(u8(R.offered.count), R.offered.count - R.offered.list);
    L.offered = [];
    for (var o = 0; o < n; o++) L.offered.push(u8(R.offered.list + o));
  }
  return L;
}

function clock(f) {
  var s = Math.floor(f / 60), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h + ':' + (m < 10 ? '0' : '') + m + '\'' + (s % 60 < 10 ? '0' : '') + s % 60;
}
function rank(v) { return MMZ.RANKS[v] || '?'; }
function stars(n, max) { var s = ''; for (var i = 0; i < max; i++) s += i < n ? '\u2605' : '\u2606'; return s; }

// ---------------------------------------------------------------- the docket's parts
function bar(cur, max, cls) {
  var n = 16, on = max ? Math.round(Math.max(0, Math.min(cur, max)) * n / max) : 0, h = '<i class="sbbar' + (cls ? ' ' + cls : '') + '">';
  for (var i = 0; i < n; i++) h += '<b' + (i < on ? ' class="on"' : '') + '></b>';
  return h + '</i>';
}
function head(L) {
  return '<div class="zdhead"><div class="zdtag"><b>ZERO</b><span>GBA</span></div><div class="zdfig"><small>LIFE</small><b>' + L.life + (L.maxLife ? ' / ' + L.maxLife : '') + '</b></div>' +
    '<div class="zdfig"><small>RANK</small><b class="zdrank">' + rank(L.rank) + '</b></div></div>';
}

// ---------------------------------------------------------------- STATUS: the Resistance docket
function statusHtml() {
  var L = live, h = '';
  if (!L) return '<div class="dim">Waiting for the game...</div>';
  var max = L.maxLife || 32;
  h += head(L) + (G.missions ? missionHtml(L) : G.areas ? areaHtml(L) : '') + '<div class="zdock"><small class="zdlabel">RESISTANCE DOCKET</small><div class="zdtitle">' + esc(G.title) + '</div>' + bar(L.life, max, 'life') +
    '<div class="zdgrid"><div><small>LIVES</small><b>×' + L.lives + '</b></div><div><small>E-CRYSTALS</small><b>' + L.crystals + '</b></div>' +
    '<div><small>PLAY TIME</small><b>' + clock(L.time) + '</b></div></div></div>';
  var got = L.tanks.filter(function (t) { return t !== -2; }).length;
  if (G.ram.tanks !== undefined) {
    h += '<div class="zdock"><small class="zdlabel">SUB TANKS ' + got + ' / 4</small>';
    h += got ? L.tanks.map(function (t, i) {
      return '<div class="zdtank' + (t === -2 ? ' off' : '') + '"><i>' + (i + 1) + '</i>' + (t === -2 ? '<em>not yet</em>' : bar(t, 32) + '<span>' + t + ' / 32</span>') + '</div>';
    }).join('') : '<div class="dim">None found yet.</div>';
    h += '</div>';
  }
  return h;
}

// The mission Zero is on, the ones Ciel offers at the base, and the whole docket with the current one lit.
function missionHtml(L) {
  var M = G.missions, m = L.mission, name = function (i) { return M[i] || 'Mission ' + i; };
  var h = '<div class="zdock"><small class="zdlabel">' + (m ? 'CURRENT MISSION' : 'BETWEEN MISSIONS') + '</small>' +
    '<div class="zdtitle">' + esc(name(m)) + '</div>' + (m ? '<span class="zdno">No. ' + (m < 10 ? '0' : '') + m + ' of ' + (M.length - 1) + '</span>' : '');
  var off = (L.offered || []).filter(function (i) { return i > 0 && i < M.length; });
  if (off.length) h += '<small class="zdlabel">CIEL OFFERS</small><div class="zdoffer">' +
    off.map(function (i) { return '<span class="pill' + (i === m ? ' on' : '') + '">' + esc(name(i)) + '</span>'; }).join('') + '</div>';
  h += '</div><div class="zdock"><small class="zdlabel">MISSION DOCKET</small><ol class="zdlist">';
  for (var i = 1; i < M.length; i++) h += '<li' + (i === m ? ' class="now"' : '') + '><i>' + (i < 10 ? '0' : '') + i + '</i><span>' + esc(M[i]) + '</span>' + (i === m ? '<em>NOW</em>' : '') + '</li>';
  return h + '</ol></div>';
}

// Zero 2-4: the area Zero is in (or the base), and every area in mission order with the current one lit.
function areaHtml(L) {
  if (!areas) areas = readAreas() || [];
  var A = G.areas, m = L.mission, atBase = m === A.base, cur = areas.filter(function (x) { return x.no === m; })[0];
  var h = '<div class="zdock"><small class="zdlabel">' + (atBase ? 'BETWEEN MISSIONS' : 'CURRENT AREA') + '</small>' +
    '<div class="zdtitle">' + esc(atBase ? A.baseName : cur ? cur.name : 'Area ' + m) + '</div>';
  if (cur && cur.task) h += '<span class="zdno">' + esc(cur.task) + (cur.boss ? ' · ' + esc(cur.boss) : '') + '</span>';
  else if (!atBase && m) h += '<span class="zdno">No. ' + (m < 10 ? '0' : '') + m + '</span>';
  h += '</div>';
  return h;
}

// ---------------------------------------------------------------- MAP
// A tile per stop: the base (or the Caravan) first, then each area or mission in the game's own order, with the one
// Zero is in lit. Zero 1 uses its mission docket (written by hand); Zero 2-4 the area names read from the ROM.
function ztile(no, title, sub, on) {
  return '<div class="zmarea' + (on ? ' here' : '') + '"><div class="zmhead"><b>' + esc(title) + '</b><small>' + esc(no) + '</small></div>' +
    (sub ? '<div class="zmsub">' + esc(sub) + '</div>' : '') + (on ? '<span class="zmroom on"><i>▶</i>ZERO IS HERE</span>' : '') + '</div>';
}
function two(n) { return (n < 10 ? '0' : '') + n; }
function mapHtml() {
  var L = live, m = L ? L.mission : -1, h, tiles = '', where = '';
  if (G.missions) {
    var M = G.missions;
    tiles += ztile('BASE', M[0], '', L && m === 0);
    for (var i = 1; i < M.length; i++) tiles += ztile('NO. ' + two(i), M[i], '', m === i);
    where = !L ? 'Waiting for the game...' : m === 0 ? M[0] : M[m] || 'Mission ' + m;
  } else {
    if (!areas) areas = readAreas() || [];
    var A = G.areas, cur = areas.filter(function (x) { return x.no === m; })[0];
    tiles += ztile('BASE', A.baseName, 'Between missions', m === A.base);
    areas.forEach(function (x) { tiles += ztile('NO. ' + two(x.no), x.name, [x.task, x.boss].filter(Boolean).join(' · '), x.no === m); });
    where = !L ? 'Waiting for the game...' : m === A.base ? A.baseName : cur ? cur.name : m ? 'Area ' + m : 'On the move';
    if (!areas.length) return '<div class="zmtop"><b>AREA MAP</b><span>' + esc(where) + '</span></div><div class="dim">The area names are read from your ROM; they could not be read from this one.</div>';
  }
  h = '<div class="zmtop"><b>' + (G.missions ? 'MISSION MAP' : 'AREA MAP') + '</b><span>' + esc(where) + '</span></div><div class="zmgrid">' + tiles + '</div>';
  return h + '<div class="dim">' + (G.missions ? 'Every mission in the game\'s order, the one Zero is on lit. Names written by hand.' :
    'Every area in the game\'s mission order, as your ROM names it, the one Zero is in lit.') +
    ' Each is a mission of its own, sent to from ' + (G.areas && G.areas.baseName === 'Caravan' ? 'the caravan' : 'the base') +
    ' by the Trans Server, so there are no paths between them to draw. Which are cleared is not read yet.</div>';
}

// ---------------------------------------------------------------- GEAR
function gearHtml() {
  var L = live, h = '';
  if (!L) return '<div class="dim">Waiting for the game...</div>';
  h += head(L);
  if (L.weapons) {
    h += '<h3>Weapons</h3>';
    h += L.weapons.map(function (w, i) {
      var name = G.weapons[i][0];
      return '<div class="wrow zdw' + (w.own ? '' : ' off') + '"><span>' + esc(name) + '</span><em>' +
        (w.own ? '<span class="stars" title="Level ' + w.lv + ' of ' + G.weapons[i][1] + '">' + stars(w.lv, G.weapons[i][1]) + '</span> Lv ' + w.lv : 'not yet') + '</em></div>';
    }).join('');
  }
  if (G.ex) {
    var n = 0; G.ex.forEach(function (x, i) { if (L.ex & Math.pow(2, i)) n++; });
    h += '<h3>EX skills <span class="dim">' + n + ' / ' + G.ex.length + '</span></h3><div class="ticks">';
    h += G.ex.map(function (x, i) { return '<span class="pill' + (L.ex & Math.pow(2, i) ? ' on' : '') + '">' + esc(x) + '</span>'; }).join('');
    h += '</div>';
  }
  if (L.elfList) {
    var have = L.elfList.filter(function (v) { return v & 1; }).length, used = L.elfList.filter(function (v) { return (v & 3) === 3; }).length;
    h += '<h3>Cyber-elves <span class="dim">' + have + ' / ' + L.elfList.length + (used ? ', ' + used + ' used' : '') + '</span></h3>';
    var at = 0;
    G.elves.forEach(function (t) {
      var part = L.elfList.slice(at, at + t[1].length), got = part.filter(function (v) { return v & 1; }).length;
      h += '<div class="dim">' + t[0] + ' ' + got + ' / ' + t[1].length + '</div><div class="ticks">' + t[1].map(function (x, i) {
        var v = part[i];
        return '<span class="pill' + (v & 1 ? (v & 2 ? ' used' : ' on') : '') + '"' + ((v & 3) === 3 ? ' title="used"' : '') + '>' + esc(x) + '</span>';
      }).join('') + '</div>';
      at += t[1].length;
    });
  }
  if (L.elf) {
    h += '<h3>Cyber-elf</h3>';
    if (!L.elf.carried) h += '<div class="dim">No elf carried yet.</div>';
    else h += ['Nurse', 'Animal', 'Hacker'].map(function (t, i) { return '<div class="wrow"><span>' + t + '</span><em>Lv ' + L.elf.lv[i] + '</em></div>'; }).join('') +
      '<div class="dim">Total ' + (L.elf.lv[0] + L.elf.lv[1] + L.elf.lv[2]) + ' of ' + L.elf.max + '.</div>';
  }
  if (G.notYet) h += '<h3>Not read yet</h3><div class="dim">' + esc(G.notYet) + '</div>';
  return h;
}

window.PACK = {
  name: 'Mega Man Zero',
  pages: [{ id: 'status', label: 'STATUS', short: 'ZERO', icon: 'status' }, { id: 'equip', label: 'LOADOUT', short: 'GEAR', icon: 'items' }, { id: 'map', label: 'MAP', icon: 'map' }],
  cover: {
    norom: 'Choose your Mega Man Zero ROM (GBA, USA: Zero, Zero 2, Zero 3 or Zero 4) to begin.',
    badrom: 'That file is not one of the Mega Man Zero games this page knows (GBA, USA: Zero 1-4).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom or Nintendo. No game files are included: you use your own.',
  setGame: function (g) { G = MMZ.GAMES[g] || null; live = null; areas = null; return G ? { title: G.title, short: G.short } : null; },
  update: function () { live = readLive(); return live ? 'Level ' + rank(live.rank) : ''; },
  html: function (p) { return !G ? '' : p === 'status' ? statusHtml() : p === 'equip' ? gearHtml() : p === 'map' ? mapHtml() : ''; },
  click: function () { return false; }
};
})();
