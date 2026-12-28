(function () {
// The Mega Man ZX pack (Mega Man ZX and ZX Advent, DS, USA): the Biometal pages: BIOMETAL and STATUS. GPL-3.0-or-later.
// What each game keeps where is in data.js (MMZX); the shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
'use strict';
var S = window.SHELL, esc = S.esc, mem = S.mem;
var G = null, live = null, places = null;

// ---------------------------------------------------------------- place names, from your ROM
// Both games write menu text a byte per letter, the letter's code - 0x20; 0xFE ends a string, 0xFD or 0xFF the list.
function readPlaces() {
  var P = G.places, b = S.rom ? S.rom(P.at, 0x800) : null, out = [], cur = '';
  if (!b || b.length < 0x100) return null;
  for (var i = 0; i < b.length && out.length < P.count; i++) {
    var c = b[i];
    if (c === 0xFE || c === 0xFD || c === 0xFF) { out.push(cur); cur = ''; if (c !== 0xFE) break; }
    else if (c > 0 && c < 0x5F) cur += String.fromCharCode(c + 0x20);
    else if (c === 0) cur += ' ';
    else return null;
  }
  return out.length === P.count && out.every(function (n) { return /[A-Za-z]/.test(n); }) ? out : null;
}
function here(L) {                                           // { label, name } for where you are, or null
  if (!places) places = readPlaces() || [];
  if (L.letter !== undefined) {
    if (L.letter < 0x61 || L.letter > 0x7A || !L.sub) return null;
    var label = String.fromCharCode(L.letter - 32) + '-' + L.sub, name = '';
    places.forEach(function (p) { var m = /^Area (\S+) (.+)$/.exec(p); if (m && m[1] === label) name = m[2]; });
    return { label: 'Area ' + label, name: name };
  }
  if (L.place !== undefined) {
    if (!L.place || L.place > G.places.count) return null;
    return { label: places[L.place - 1] || 'Place ' + L.place, name: '' };
  }
  return null;
}

// ---------------------------------------------------------------- live reading
// Each game's addresses but play time lie within 0x100 bytes: read that span and the play time once per update.
function span(R) {
  var a = [];
  Object.keys(R).forEach(function (k) { if (k !== 'time') a.push(R[k], R[k] + 4); });   // owned lies apart: read on its own
  var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a);
  return [lo, hi - lo];
}
function readLive() {
  var R = G && G.ram;
  if (!R) return null;
  if (!G.span) G.span = span(R);
  var lo = G.span[0], b = mem(lo, G.span[1]), t = mem(R.time, 4);
  if (b.length < G.span[1] || t.length < 4) return null;
  var u8 = function (a) { return b[a - lo]; };
  var u32 = function (a) { return (b[a - lo] | b[a - lo + 1] << 8 | b[a - lo + 2] << 16) + b[a - lo + 3] * 16777216; };
  var L = { life: u8(R.life), maxLife: u8(R.maxLife), lives: u8(R.lives), crystals: u32(R.crystals),
    time: (t[0] | t[1] << 8 | t[2] << 16) + t[3] * 16777216 };
  if (R.tankBits !== undefined) {
    var bits = u8(R.tankBits);
    L.tanks = [0, 1, 2, 3].map(function (k) { return bits & 1 << k ? Math.min(32, u8(R.tanks + k)) : -1; });
  }
  if (R.model !== undefined) L.model = u8(R.model);
  if (R.areaLetter !== undefined) { L.letter = u8(R.areaLetter); L.sub = u8(R.areaSub) >> 4; }
  if (R.place !== undefined) L.place = u8(R.place);
  var O = G.owned;
  if (O) {
    var o = mem(O.at, O.len);
    if (o.length === O.len) L.owned = O.bits.map(function (any) { return any.some(function (p) { return o[p[0]] & p[1]; }); });
  }
  return L;
}

function clock(f) {
  var s = Math.floor(f / 60), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h + ':' + (m < 10 ? '0' : '') + m + '\'' + (s % 60 < 10 ? '0' : '') + s % 60;
}
function model(v) { return v === G.human ? 'None' : G.models[v >> 1] || '?'; }

function bar(cur, max, cls) {
  var n = 16, on = max ? Math.round(Math.max(0, Math.min(cur, max)) * n / max) : 0, h = '<i class="sbbar' + (cls ? ' ' + cls : '') + '">';
  for (var i = 0; i < n; i++) h += '<b' + (i < on ? ' class="on"' : '') + '></b>';
  return h + '</i>';
}
function head(L) {
  return '<div class="zdhead"><div class="zdtag zx"><b>' + esc(G.short) + '</b><span>NDS</span></div><div class="zdfig"><small>LIFE</small><b>' + L.life + ' / ' + (L.maxLife || 16) + '</b></div>' +
    '<div class="zdfig"><small>LIVES</small><b>×' + L.lives + '</b></div></div>';
}

// ---------------------------------------------------------------- BIOMETAL
function bioHtml() {
  var L = live, h = '';
  if (!L) return '<div class="dim">Waiting for the game...</div>';
  var cur = L.model !== undefined && L.model !== G.human ? L.model >> 1 : -1;
  var many = (G.models || []).length > 8;   // ZX Advent's fifteen forms: two columns, no emblem
  h += head(L) + '<div class="zxwrap' + (many ? ' many' : '') + '">' + (many ? '' : '<div class="zxemblem' + (cur >= 0 ? ' on' : '') + '"><i></i><i></i></div>') + '<div class="zxlist' + (many ? ' many' : '') + '"><small class="zdlabel">' + (G.owned && G.models.length > 8 ? 'A-TRANS FORMS' : 'BIOMETAL') + '</small>';
  var own = L.owned, n = own ? own.filter(Boolean).length : 0;
  if (own) h += '<small class="zxcount">' + n + ' / ' + own.length + ' OWNED</small>';
  (G.models || []).forEach(function (m, i) {
    var no = own && !own[i] && i !== cur;
    h += '<div class="zxmodel' + (i === cur ? ' on' : '') + (no ? ' off' : '') + '"><i></i><span>' + esc(m) + '</span>' +
      (i === cur ? '<em>in use</em>' : no ? '<em>not yet</em>' : '') + '</div>';
  });
  h += '</div></div>';
  if (L.model !== undefined && cur < 0) h += '<div class="dim">No biometal in use: you are playing as the hero alone.</div>';
  var k = (G.kit || [])[cur >= 0 ? cur : 0];
  if (k && (cur >= 0 || L.model === undefined)) h += '<div class="zdock zx"><small class="zdlabel">INSPECTOR · ' + esc(G.models[cur >= 0 ? cur : 0].toUpperCase()) + '</small><div class="ticks">' +
    k.map(function (x) { return '<span class="pill on">' + esc(x) + '</span>'; }).join('') + '</div></div>';
  if (L.model === undefined) h += '<div class="dim">The form in use is not read in this game yet.</div>';
  return h;
}

// ---------------------------------------------------------------- MAP
// ZX: a tile per area. The game numbers its areas A = 1 ... G = 7, I = 9, X = 16 (0x0214FC6A), so A to O, then X. Each
// tile carries the Transerver's stop in that area, if it has one; yours is lit with the sub-area you are in.
// ZX Advent: the Rough Map's places in the ROM's order, grouped by name (Train1 ... Train4 is one area of four).
function tile(title, tag, chips, on, sub) {
  return '<div class="zmarea' + (on ? ' here' : '') + '"><div class="zmhead"><b>' + esc(title) + '</b><small>' + esc(tag) + '</small></div>' +
    (chips.length ? '<div class="zmrooms">' + chips.join('') + '</div>' : '') + (sub ? '<div class="zmsub">' + esc(sub) + '</div>' : '') + '</div>';
}
function chip(text, on) { return '<span class="zmroom' + (on ? ' on' : '') + '">' + (on ? '<i>▶</i>' : '') + esc(text) + '</span>'; }
function mapHtml() {
  var L = live;
  if (!places) places = readPlaces() || [];
  var w = L ? here(L) : null, h = '<div class="zmtop"><b>' + (G.places.kind === 'trans' ? 'AREA MAP' : 'ROUGH MAP') + '</b><span>' +
    esc(w ? w.label + (w.name ? ' · ' + w.name : '') : L ? 'On the move' : 'Waiting for the game...') + '</span></div><div class="zmgrid">';
  if (!places.length) return h + '</div><div class="dim">The place names are read from your ROM; they could not be read from this one.</div>';
  if (G.places.kind === 'trans') {
    var stops = {};
    places.forEach(function (p) { var m = /^Area ([A-Z])-(\d+) (.+)$/.exec(p); if (m) stops[m[1]] = { sub: m[2], name: m[3] }; });
    var cur = L && L.letter >= 0x61 && L.letter <= 0x7A ? String.fromCharCode(L.letter - 32) : '';
    'ABCDEFGHIJKLMNOX'.split('').forEach(function (c) {
      var st = stops[c], on = c === cur, chips = [];
      if (on) chips.push(chip(c + '-' + L.sub, true));
      if (st && !(on && String(L.sub) === st.sub)) chips.push(chip(c + '-' + st.sub + ' Transerver', false));
      else if (st) chips[0] = chip(c + '-' + st.sub + ' Transerver', true);
      h += tile(st ? st.name : 'Area ' + c, 'AREA ' + c, chips, on, '');
    });
    return h + '</div><div class="dim">The game\'s areas, A to O and X, by the letters on its own area signs. Names are the Transerver\'s, ' +
      'read from your ROM; areas it does not stop in have none. Which sub-areas each area has, and the paths between them, are not drawn yet.</div>';
  }
  var groups = [];
  places.forEach(function (p, i) {
    var m = /^(.*?)(\d+)$/.exec(p), base = m ? m[1].trim() : p, last = groups[groups.length - 1];
    if (!last || last.name !== base) { last = { name: base, rooms: [] }; groups.push(last); }
    last.rooms.push({ no: i + 1, label: m ? m[2] : p });
  });
  groups.forEach(function (g) {
    var on = L && g.rooms.some(function (r) { return r.no === L.place; });
    h += tile(g.name, g.rooms.length > 1 ? g.rooms.length + ' PARTS' : '', g.rooms.length > 1 ? g.rooms.map(function (r) { return chip(g.name.split(' ').pop() + ' ' + r.label, L && r.no === L.place); }) : on ? [chip('Here', true)] : [], on, '');
  });
  return h + '</div><div class="dim">Every place on the Rough Map, by its names read from your ROM, in the game\'s own order. The paths between them are not drawn yet.</div>';
}

// ---------------------------------------------------------------- STATUS
function statusHtml() {
  var L = live, h = '';
  if (!L) return '<div class="dim">Waiting for the game...</div>';
  var w = here(L);
  h += head(L);
  if (w) h += '<div class="zdock zx"><small class="zdlabel">WHERE YOU ARE</small><div class="zdtitle">' + esc(w.label) + '</div>' +
    (w.name ? '<span class="zdno">' + esc(w.name) + '</span>' : '') + '</div>';
  h += '<div class="zdock zx"><small class="zdlabel">HUNTER LOG</small><div class="zdtitle">' + esc(G.title) + '</div>' + bar(L.life, L.maxLife || 16, 'life') +
    '<div class="zdgrid"><div><small>E-CRYSTALS</small><b>' + L.crystals + '</b></div><div><small>PLAY TIME</small><b>' + clock(L.time) + '</b></div></div></div>';
  if (L.tanks) {
    var got = L.tanks.filter(function (t) { return t >= 0; }).length;
    h += '<div class="zdock zx"><small class="zdlabel">SUB TANKS ' + got + ' / 4</small>' + (got ? L.tanks.map(function (t, i) {
      return '<div class="zdtank' + (t < 0 ? ' off' : '') + '"><i>' + (i + 1) + '</i>' + (t < 0 ? '<em>not yet</em>' : bar(t, 32) + '<span>' + t + ' / 32</span>') + '</div>';
    }).join('') : '<div class="dim">None found yet.</div>') + '</div>';
  }
  if (G.notYet) h += '<h3>Not read yet</h3><div class="dim">' + esc(G.notYet) + '</div>';
  return h;
}

window.PACK = {
  name: 'Mega Man ZX',
  pages: [{ id: 'bio', label: 'BIOMETAL', short: 'BIO', icon: 'status' }, { id: 'status', label: 'STATUS', short: 'LOG', icon: 'items' }, { id: 'map', label: 'MAP', icon: 'map' }],
  cover: {
    norom: 'Choose your Mega Man ZX ROM (DS, USA: ZX or ZX Advent) to begin.',
    badrom: 'That file is not one of the Mega Man ZX games this page knows (DS, USA: ZX, ZX Advent).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom or Nintendo. No game files are included: you use your own.',
  setGame: function (g) { G = MMZX.GAMES[g] || null; live = null; places = null; return G ? { title: G.title, short: G.short } : null; },
  update: function () { live = readLive(); return live ? 'Life ' + live.life + ' / ' + (live.maxLife || 16) : ''; },
  html: function (p) { return !G ? '' : p === 'bio' ? bioHtml() : p === 'status' ? statusHtml() : p === 'map' ? mapHtml() : ''; },
  click: function () { return false; }
};
})();
