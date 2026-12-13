(function () {
// The Digimon World 3 pages of the Digimon pack (PS1, USA): PARTY, BAG and CARDS, read live from the game.
// GPL-3.0-or-later. Addresses and names are in data3.js (DIGIMON3); game.js hands game 3 to these, and lends them its
// ALL / NOT DONE filter (window.DG).
'use strict';
var S = window.SHELL, esc = S.esc, D = DIGIMON3, live = null;
var STATS = ['Strength', 'Defense', 'Spirit', 'Wisdom', 'Speed', 'Charisma'];
// the game's own letters (its font table): 4-13 digits, 14-39 A-Z, 40-65 a-z; 1 then a code is a sign
var SIGNS = { 1: ' ', 4: ',', 5: '.', 7: ':', 9: '?', 10: '!', 15: '/', 19: "'", 21: '(', 22: ')', 25: '+', 26: '-', 28: '=', 43: '&' };

function mem(o, n) { var m = S.mem(o, n); return m.length < n ? new Uint8Array(n) : m; }
function s16(m, i) { var v = m[i] | m[i + 1] << 8; return v > 32767 ? v - 65536 : v; }
function s32(m, i) { return m[i] | m[i + 1] << 8 | m[i + 2] << 16 | m[i + 3] << 24; }
function text(m, at, max) {
  var s = '';
  for (var i = at; i < at + max; i++) {
    var c = m[i];
    if (!c) break;
    if (c === 1) { s += SIGNS[m[++i]] || '?'; continue; }
    s += c >= 4 && c < 14 ? String.fromCharCode(44 + c) : c >= 14 && c < 40 ? String.fromCharCode(51 + c) :
      c >= 40 && c < 66 ? String.fromCharCode(57 + c) : '?';
  }
  return s.trim();
}

function readLive() {
  var g = mem(D.game, D.progress + 0xa0), L = {};
  L.progress = s32(g, D.progress);
  L.money = s32(g, D.money);
  L.name = text(g, D.name, 24);
  if (L.progress < 3 || !L.name) return null;                     // the title screen, or before the partners come
  var f = s32(g, D.lastField) & 0xffff;
  L.place = D.areas[f] || '';
  L.party = [];
  for (var k = 0; k < 3; k++) {
    var p = s32(g, D.party + 4 * k);
    if (p < 0 || p > 7) continue;
    var b = D.partners + p * D.partnerSize + 0xc, st = [];
    for (var j = 0; j < 12; j++) st.push(s16(g, b + 0x1c + 2 * j));
    L.party.push({ name: text(g, b, 24), exp: s32(g, b + 0x18), level: st[0], tp: st[1], hp: st[2], hpMax: st[3], mp: st[4], mpMax: st[5],
      battle: st.slice(6) });
  }
  L.items = []; L.equipped = 0;
  for (var i = 1; i < D.itemCount; i++) {
    var n = g[D.items + i], e = g[D.equipped + i];
    if (n || e) L.items.push([i, n, e]);
  }
  L.cardN = []; L.cards = 0;
  for (i = 0; i < D.cardCount; i++) { L.cardN.push(g[D.cards + i]); if (g[D.cards + i]) L.cards++; }
  L.bad = L.money < 0 || L.money > 9999999 || L.progress > 0x2d || !L.party.length ||
    L.party.some(function (t) { return t.level < 1 || t.level > 99 || t.hp > t.hpMax || t.mp > t.mpMax || t.hp < 0; }) ||
    L.items.some(function (x) { return x[1] > 99; }) || L.cardN.some(function (c) { return c > 9; });
  return L;
}

function waiting() { return '<div class="dim">Waiting for the game... (this fills in once you have your partners)</div>'; }
function badNote() {
  return live && live.bad ? '<div class="warn">These numbers don\'t look right. The pack knows the USA disc; another release keeps things elsewhere.</div>' : '';
}
function pct(a, b) { return b ? Math.max(0, Math.min(100, Math.round(a * 100 / b))) : 0; }
function bar(label, a, b) { return '<div class="wrow"><span>' + label + ' ' + a + ' / ' + b + '</span><i class="meter"><b style="width:' + pct(a, b) + '%"></b></i></div>'; }
function player() {
  var L = live, story = D.story[L.progress];
  return '<div class="card"><div class="top"><b>' + esc(L.name) + '</b><span>' + L.money + ' bits</span></div>' +
    '<div class="dim">' + (L.place ? esc(L.place) : 'Not in the field') + '</div>' +
    (story ? '<div class="dim">Story: ' + esc(story) + '</div>' : '') + '</div>';
}

function partyHtml() {
  if (!live) return waiting();
  var h = badNote() + player();
  live.party.forEach(function (t) {
    h += '<div class="card"><div class="top"><b>' + esc(t.name) + '</b><span>level ' + t.level + '</span></div>' +
      bar('HP', t.hp, t.hpMax) + bar('MP', t.mp, t.mpMax) + '<div class="dg-stats">' +
      t.battle.map(function (v, j) { return '<div><span class="dim">' + STATS[j] + '</span> <b>' + v + '</b></div>'; }).join('') +
      '<div><span class="dim">EXP</span> <b>' + t.exp + '</b></div><div><span class="dim">TP</span> <b>' + t.tp + '</b></div></div></div>';
  });
  return h;
}

function bagHtml() {
  if (!live) return waiting();
  var h = badNote() + '<div class="card"><div class="top"><b>Items</b><span>' + live.items.length + ' kinds</span></div>';
  if (!live.items.length) return h + '<div class="dim">Nothing yet.</div></div>';
  return h + '<ul class="dg-list dg-cols">' + live.items.map(function (x) {
    return '<li>' + esc(D.items_names[x[0]] || 'item ' + x[0]) + (x[1] > 1 ? ' <span class="dim">×' + x[1] + '</span>' : '') +
      (x[2] ? ' <span class="dim">(' + x[2] + ' worn)</span>' : '') + '</li>';
  }).join('') + '</ul></div>';
}

function cardsHtml() {
  if (!live) return waiting();
  var G = window.DG, hide = G.hideDone(), total = 0, h = '';
  D.cards_names.forEach(function (n, i) {
    if (!n) return;
    total++;
    if (hide && live.cardN[i]) return;
    h += live.cardN[i] ? '<li class="dg-yes">✓ ' + esc(n) + (live.cardN[i] > 1 ? ' <span class="dim">×' + live.cardN[i] + '</span>' : '') + '</li>'
      : G.row(n, false);
  });
  return badNote() + G.filter() + '<div class="card"><div class="top"><b>Cards</b><span>' + live.cards + ' / ' + total + '</span></div>' +
    (h ? '<ul class="dg-list dg-cols">' + h + '</ul>' : '<div class="dim">Every card is in your collection.</div>') + '</div>';
}

window.DW3 = {
  pages: [{ id: 'party', label: 'PARTY' }, { id: 'bag', label: 'BAG' }, { id: 'cards', label: 'CARDS' }],
  title: { title: D.title, short: D.short },
  reset: function () { live = null; },
  update: function () { live = readLive(); return live && !live.bad ? live.place : ''; },
  html: function (p) { return p === 'party' ? partyHtml() : p === 'bag' ? bagHtml() : p === 'cards' ? cardsHtml() : ''; }
};
})();
