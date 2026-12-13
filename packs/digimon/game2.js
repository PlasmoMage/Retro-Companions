(function () {
// The Digimon World 2 pages of the Digimon pack (PS1, USA): TEAM and BAG, read live from the game. GPL-3.0-or-later.
// Addresses and names are in data2.js (DIGIMON2); game.js hands game 2 to these.
'use strict';
var S = window.SHELL, esc = S.esc, D = DIGIMON2, live = null;

function mem(o, n) { var m = S.mem(o, n); return m.length < n ? new Uint8Array(n) : m; }
function u16(m, i) { return m[i] | m[i + 1] << 8; }
function u32(m, i) { return (m[i] | m[i + 1] << 8 | m[i + 2] << 16 | m[i + 3] << 24) >>> 0; }
// the game's own letters: 0-9 digits, then A-Z, then a-z; 0xfd a space
function text(m, at, max) {
  var s = '';
  for (var i = at; i < at + max && i < m.length; i++) {
    var c = m[i];
    if (c === 0xff) break;
    s += c < 10 ? String.fromCharCode(48 + c) : c < 0x24 ? String.fromCharCode(55 + c) : c < 0x3e ? String.fromCharCode(61 + c) :
      c === 0xfd ? ' ' : c === 0x49 ? '-' : c === 0x55 ? '.' : '?';
  }
  return s;
}

function readLive() {
  var L = {}, b = mem(D.beetle, 8);
  L.bits = u32(mem(D.bits, 4), 0);
  L.hp = u16(b, 0); L.hpMax = u16(b, 2); L.ep = u16(b, 4); L.epMax = u16(b, 6);
  if (!L.hpMax) return null;                                       // title screen, or no game started
  var pl = mem(D.place, 24); L.place = pl[0] && pl[0] <= 22 ? text(pl, 1, pl[0]).replace(/(\S)(B?\d+F)$/, '$1 $2') : '';   // the game writes 'Boot Domain1F'
  L.team = [];
  var p = mem(D.party, D.partySize * 3);
  for (var k = 0; k < 3; k++) {
    var o = k * D.partySize, sp = p[o + 1], lv = p[o + 0xd];
    if (!lv || !D.species[sp]) continue;                           // an empty place
    L.team.push({ kind: D.species[sp], level: lv, exp: u32(p, o + 0x10), hpMax: u16(p, o + 0x14), hp: u16(p, o + 0x16),
      mpMax: u16(p, o + 0x18), mp: u16(p, o + 0x1a), atk: u16(p, o + 0x1c), def: u16(p, o + 0x1e), spd: u16(p, o + 0x20),
      name: text(p, o + 0x4c, 10) });
  }
  L.bag = {}; L.bagUsed = 0;
  var g = mem(D.bag, D.bagSlots * 2);
  for (var i = 0; i < D.bagSlots; i++) { var id = u16(g, i * 2); if (id) { L.bagUsed++; L.bag[id] = (L.bag[id] || 0) + 1; } }
  L.parts = [];
  var q = mem(D.parts, D.partSlots * 2);
  for (i = 0; i < D.partSlots; i++) { id = u16(q, i * 2); if (id) L.parts.push(id); }
  L.bad = L.hp > L.hpMax || L.ep > L.epMax || L.bits > 9999999 || L.team.some(function (t) { return t.hp > t.hpMax || t.mp > t.mpMax || t.level > 99; }) ||
    Object.keys(L.bag).some(function (id) { return !D.items[id]; });
  return L;
}

function waiting() { return '<div class="dim">Waiting for the game... (this fills in once you are playing, not on the title screen)</div>'; }
function badNote() {
  return live && live.bad ? '<div class="warn">These numbers don\'t look right. The pack knows the USA disc; another release keeps things elsewhere.</div>' : '';
}
function pct(a, b) { return b ? Math.max(0, Math.min(100, Math.round(a * 100 / b))) : 0; }
function bar(label, a, b) { return '<div class="wrow"><span>' + label + ' ' + a + ' / ' + b + '</span><i class="meter"><b style="width:' + pct(a, b) + '%"></b></i></div>'; }
function beetle() {
  var L = live;
  return '<div class="card"><div class="top"><b>Digi-Beetle</b><span>' + L.bits + ' bits</span></div>' + bar('HP', L.hp, L.hpMax) + bar('EP', L.ep, L.epMax) +
    '<div class="dim">' + (L.place ? esc(L.place) : 'Not in a domain') + '</div></div>';
}

function teamHtml() {
  if (!live) return waiting();
  var h = badNote() + beetle();
  if (!live.team.length) return h + '<div class="dim">No Digimon in the Digi-Beetle.</div>';
  live.team.forEach(function (t) {
    h += '<div class="card"><div class="top"><b>' + esc(t.name || t.kind) + '</b><span>' + esc(t.kind) + ' · level ' + t.level + '</span></div>' +
      bar('HP', t.hp, t.hpMax) + bar('MP', t.mp, t.mpMax) +
      '<div class="dg-stats"><div><span class="dim">Attack</span> <b>' + t.atk + '</b></div><div><span class="dim">Defense</span> <b>' + t.def + '</b></div>' +
      '<div><span class="dim">Speed</span> <b>' + t.spd + '</b></div><div><span class="dim">EXP</span> <b>' + t.exp + '</b></div></div></div>';
  });
  return h;
}

function bagHtml() {
  if (!live) return waiting();
  var ids = Object.keys(live.bag).map(Number).sort(function (a, b) { return a - b; });
  var h = badNote() + '<div class="card"><div class="top"><b>Items</b><span>' + live.bagUsed + ' / ' + D.bagSlots + '</span></div>' +
    (ids.length ? '<ul class="dg-list dg-cols">' + ids.map(function (id) {
      return '<li>' + esc(D.items[id] || 'item ' + id) + (live.bag[id] > 1 ? ' <span class="dim">×' + live.bag[id] + '</span>' : '') + '</li>'; }).join('') + '</ul>'
      : '<div class="dim">Empty.</div>') + '</div>';
  h += '<div class="card"><div class="top"><b>Digi-Beetle parts</b><span>' + live.parts.length + '</span></div>' +
    (live.parts.length ? '<ul class="dg-list dg-cols">' + live.parts.map(function (id) { return '<li>' + esc(D.items[id] || 'part ' + id) + '</li>'; }).join('') + '</ul>'
      : '<div class="dim">None fitted.</div>') + '</div>';
  return h;
}

window.DW2 = {
  pages: [{ id: 'team', label: 'TEAM' }, { id: 'bag', label: 'BAG' }],
  title: { title: D.title, short: D.short },
  reset: function () { live = null; },
  update: function () { live = readLive(); return live && !live.bad ? live.place : ''; },
  html: function (p) { return p === 'team' ? teamHtml() : p === 'bag' ? bagHtml() : ''; }
};
})();
