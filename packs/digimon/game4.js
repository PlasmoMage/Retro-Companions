(function () {
// The Digimon Digital Card Battle pages of the Digimon pack (PS1, USA): TAMER and CARDS, read live from the game.
// GPL-3.0-or-later. Addresses and names are in data4.js (DIGIMON4); game.js hands game 4 to these, and lends them its
// ALL / NOT DONE filter (window.DG).
'use strict';
var S = window.SHELL, esc = S.esc, D = DIGIMON4, live = null;

function mem(o, n) { var m = S.mem(o, n); return m.length < n ? new Uint8Array(n) : m; }
function u16(m, i) { return m[i] | m[i + 1] << 8; }
function s16(m, i) { var v = u16(m, i); return v > 32767 ? v - 65536 : v; }
function u32(m, i) { return (m[i] | m[i + 1] << 8 | m[i + 2] << 16 | m[i + 3] << 24) >>> 0; }
function ascii(m, at, max) {
  var s = '';
  for (var i = at; i < at + max && m[i]; i++) s += m[i] >= 32 && m[i] < 127 ? String.fromCharCode(m[i]) : '?';
  return s.trim();
}

function readLive() {
  var ptr = u32(mem(D.profilePtr, 4), 0);
  if (ptr < 0x80010000 || ptr > 0x801fd000) return null;          // the game has not made the profile yet
  var p = mem(ptr - 0x80000000, D.profileSize), L = {};
  if (u16(p, 0x16) !== D.profileSize) return null;
  L.name = ascii(p, D.name, 13);
  if (!L.name) return null;                                        // before the name is entered
  L.completion = s16(p, D.completion);
  L.wins = u16(p, D.battleWins); L.losses = u16(p, D.battleLosses);
  L.vWins = u16(p, D.versusWins); L.vLosses = u16(p, D.versusLosses);
  var rk = u32(p, D.ranks);
  L.ranks = [D.tamerRanks[rk & 7], D.collectorRanks[rk >> 3 & 7], D.battleRanks[rk >> 6 & 7]];
  L.fused = s16(p, D.fused);
  L.partners = [];
  for (var k = 0; k < 3; k++) {
    var b = D.partners + k * D.partnerSize;
    if (!p[b + 0x288]) continue;                                   // no partner in this place yet
    L.partners.push({ name: ascii(p, b + 3, 0x16) || D.cards_names[p[b + 0x288]] || '?', level: p[b + 0x289] << 24 >> 24,
      exp: s16(p, b + 0x28a) });
  }
  if (!L.partners.length) return null;                             // the title screen keeps a blank profile
  L.cardN = []; L.cards = 0; L.copies = 0;
  for (var i = 0; i < D.cards_names.length; i++) {
    var n = p[D.collection + i] & 7;
    L.cardN.push(n); if (n) { L.cards++; L.copies += n; }
  }
  L.bad = L.completion < 0 || L.completion > D.completionMax || L.cardN.some(function (n) { return n > 6; }) ||
    L.partners.some(function (t) { return t.level < 1 || t.level > 99; });
  return L;
}

function waiting() { return '<div class="dim">Waiting for the game... (this fills in once you have chosen your starter deck)</div>'; }
function badNote() {
  return live && live.bad ? '<div class="warn">These numbers don\'t look right. The pack knows the USA disc; another release keeps things elsewhere.</div>' : '';
}
function pct(a, b) { return b ? Math.max(0, Math.min(100, Math.round(a * 100 / b))) : 0; }
function stat(label, v) { return '<div><span class="dim">' + label + '</span> <b>' + v + '</b></div>'; }

function tamerHtml() {
  if (!live) return waiting();
  var L = live, total = D.cards_names.length;
  var h = badNote() + '<div class="card"><div class="top"><b>' + esc(L.name) + '</b><span>' + esc(L.ranks[0]) + '</span></div>' +
    '<div class="wrow"><span>Completion ' + L.completion + ' / ' + D.completionMax + '</span><i class="meter"><b style="width:' +
    pct(L.completion, D.completionMax) + '%"></b></i></div>' +
    '<div class="wrow"><span>Cards ' + L.cards + ' / ' + total + '</span><i class="meter"><b style="width:' + pct(L.cards, total) + '%"></b></i></div>' +
    '<div class="dg-stats">' + stat('Battles won', L.wins) + stat('Lost', L.losses) + stat('Versus won', L.vWins) + stat('Lost', L.vLosses) +
    stat('Cards held', L.copies) + stat('Made by fusion', L.fused) + '</div>' +
    '<div class="dim">' + esc(L.ranks[1]) + ' · ' + esc(L.ranks[2]) + '</div></div>';
  h += '<div class="card"><div class="top"><b>Partners</b><span>' + L.partners.length + ' / 3</span></div>' +
    (L.partners.length ? '<ul class="dg-list">' + L.partners.map(function (t) {
      return '<li>' + esc(t.name) + ' <span class="dim">· level ' + t.level + ' · ' + t.exp + ' EXP</span></li>'; }).join('') + '</ul>'
      : '<div class="dim">No partner yet.</div>') + '</div>';
  return h;
}

function cardsHtml() {
  if (!live) return waiting();
  var G = window.DG, hide = G.hideDone(), h = '';
  D.cards_names.forEach(function (n, i) {
    if (hide && live.cardN[i]) return;
    h += live.cardN[i] ? '<li class="dg-yes">✓ ' + esc(n) + (live.cardN[i] > 1 ? ' <span class="dim">×' + live.cardN[i] + '</span>' : '') + '</li>'
      : G.row(n, false);
  });
  return badNote() + G.filter() + '<div class="card"><div class="top"><b>Cards</b><span>' + live.cards + ' / ' + D.cards_names.length + '</span></div>' +
    (h ? '<ul class="dg-list dg-cols">' + h + '</ul>' : '<div class="dim">Every card is in your collection.</div>') + '</div>';
}

window.DW4 = {
  pages: [{ id: 'tamer', label: 'TAMER' }, { id: 'cards', label: 'CARDS' }],
  title: { title: D.title, short: D.short },
  reset: function () { live = null; },
  update: function () { live = readLive(); return live && !live.bad ? live.ranks[0] : ''; },
  html: function (p) { return p === 'tamer' ? tamerHtml() : p === 'cards' ? cardsHtml() : ''; }
};
})();
