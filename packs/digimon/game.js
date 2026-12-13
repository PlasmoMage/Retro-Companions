(function () {
// The Digimon pack (PS1, USA): Digimon World's PARTNER, CITY, CHESTS and CARDS pages; Digimon World 2's and 3's and Digital Card Battle's are in game2.js, game3.js and game4.js, read live from the game. GPL-3.0-or-later.
// Addresses and lists are in data.js (DIGIMON).
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store, D = DIGIMON;
var on = false, other = null, live = null, hideDone = store('hidedone') === '1';
var AREAS = ['Mansion', 'Ice Sanctuary', 'Lava Cave', 'Great Canyon', "Leomon's Cave", 'Toy Mansion', 'Ogre Fortress',
  'Secret Beach Cave', 'Factorial Town', 'Mt. Infinity', 'Tropical Jungle', 'Mt. Panorama', 'Dragon Eye Lake', 'Back Dimension'];

// ---------------------------------------------------------------- reading memory
function mem(o, n) { var m = S.mem(o, n); return m.length < n ? new Uint8Array(n) : m; }
function u16(m, i) { return m[i] | m[i + 1] << 8; }
function u32(o) { var m = mem(o, 4); return (m[0] | m[1] << 8 | m[2] << 16 | m[3] << 24) >>> 0; }
function bit(b, k) { return !!(b[k >> 3] & (1 << (k & 7))); }
function s16(m, i) { var v = u16(m, i); return v >= 0x8000 ? v - 0x10000 : v; }
function nameOf(id) {                                // the game's own name for Digimon number id, or ''
  if (id < 1 || id > 120) return '';
  var m = mem(D.names + id * D.nameSize, 20), s = '';
  for (var i = 0; i < m.length && m[i]; i++) { if (m[i] < 32 || m[i] > 126) return ''; s += String.fromCharCode(m[i]); }
  return s;
}

function readLive() {
  var st = mem(D.stats, 0x18), L = {};
  L.stats = [u16(st, 0), u16(st, 2), u16(st, 4), u16(st, 6)];
  L.hp = u16(st, 0x10); L.mp = u16(st, 0x12); L.hpNow = u16(st, 0x14); L.mpNow = u16(st, 0x16);
  L.bits = u32(D.bits);
  if (!L.hp && !L.mp && !L.stats.some(function (x) { return x; })) return null;   // title screen, or no partner yet
  L.kind = nameOf(mem(D.kind, 1)[0]); L.lives = mem(D.lives, 1)[0];
  var cr = mem(D.care, 0x24);
  L.discipline = s16(cr, 0); L.happiness = s16(cr, 2); L.weight = u16(cr, 0x1a); L.age = u16(cr, 0x22);
  L.trig = mem(D.triggers, 100);
  L.prosperity = mem(D.prosperity, 1)[0];
  var ids = mem(D.bagIds, 10), ns = mem(D.bagCounts, 10);
  L.bag = [];
  for (var i = 0; i < 10; i++) if (ids[i] !== 0xff) L.bag.push([ids[i], ns[i]]);
  var c = mem(D.cards, D.maxCards / 2); L.cardN = []; L.cards = 0;
  for (i = 0; i < c.length; i++) L.cardN.push(c[i] & 15, c[i] >> 4);
  L.cardN.forEach(function (n) { if (n) L.cards++; });
  L.recruits = D.recruits.filter(function (r) { return bit(L.trig, r[1]); }).length;
  L.chests = D.chests.filter(function (r) { return bit(L.trig, r[1]); }).length;
  L.bad = L.stats.concat([L.hp, L.mp]).some(function (x) { return x > 9999; }) || L.hpNow > L.hp || L.mpNow > L.mp || L.lives > 9 || L.bits > 999999 || L.prosperity > 100 ||
    L.bag.some(function (b) { return b[0] >= D.items.length; });
  return L;
}

// ---------------------------------------------------------------- shared bits
function waiting() { return '<div class="dim">Waiting for the game... (this fills in once you are playing with a partner, not on the title screen)</div>'; }
function badNote() {
  return live && live.bad ? '<div class="warn">These numbers don\'t look right. The pack knows the USA disc; another release keeps things elsewhere.</div>' : '';
}
function totals() {
  var L = live;
  return '<div class="card"><div class="top"><b>File City</b><span>Prosperity ' + (L.prosperity > 100 ? '?' : L.prosperity) + '</span></div>' +
    '<div class="dim">Recruited ' + L.recruits + ' / ' + D.recruits.length + ' · Chests ' + L.chests + ' / ' + D.chests.length +
    ' · Cards ' + L.cards + ' / ' + D.maxCards + ' · ' + L.bits + ' bits</div></div>';
}
function filter(id) {
  return '<div class="ticks"><span id="dg-all" class="pill' + (hideDone ? '' : ' on') + '">ALL</span>' +
    '<span id="dg-left" class="pill' + (hideDone ? ' on' : '') + '">NOT DONE</span></div>';
}
function row(name, done) { return '<li class="' + (done ? 'dg-yes' : 'dg-no') + '">' + (done ? '✓ ' : '○ ') + esc(name) + '</li>'; }

// ---------------------------------------------------------------- PARTNER
function partnerHtml() {
  if (!live) return waiting();
  var L = live, names = ['Offense', 'Defense', 'Speed', 'Brains'], hearts = '';
  for (var i = 0; i < Math.min(L.lives, 9); i++) hearts += '♥';
  var h = badNote() + '<div class="card"><div class="top"><b>' + esc(L.kind || 'Partner') + '</b><span>' + (hearts ? '<span class="dg-life">' + hearts + '</span>' : 'no lives left') + '</span></div>' +
    '<div class="wrow"><span>HP ' + L.hpNow + ' / ' + L.hp + '</span><i class="meter"><b style="width:' + pct(L.hpNow, L.hp) + '%"></b></i></div>' +
    '<div class="wrow"><span>MP ' + L.mpNow + ' / ' + L.mp + '</span><i class="meter"><b style="width:' + pct(L.mpNow, L.mp) + '%"></b></i></div>' +
    '<div class="dg-stats">' + names.map(function (n, i) { return '<div><span class="dim">' + n + '</span> <b>' + L.stats[i] + '</b></div>'; }).join('') +
    '<div><span class="dim">Age</span> <b>' + L.age + '</b> <span class="dim">' + (L.age === 1 ? 'day' : 'days') + '</span></div>' +
    '<div><span class="dim">Weight</span> <b>' + L.weight + '</b></div>' +
    '<div><span class="dim">Happiness</span> <b>' + L.happiness + '</b></div><div><span class="dim">Discipline</span> <b>' + L.discipline + '</b></div>' +
    '</div></div>';
  h += '<div class="card"><div class="top"><b>Bag</b><span>' + L.bag.length + ' / 10</span></div>';
  h += L.bag.length ? '<ul class="dg-list">' + L.bag.map(function (b) {
    return '<li>' + esc(D.items[b[0]] || 'item ' + b[0]) + ' <span class="dim">×' + b[1] + '</span></li>'; }).join('') + '</ul>' : '<div class="dim">Empty.</div>';
  return h + '</div>' + totals();
}
function pct(a, b) { return b ? Math.max(0, Math.min(100, Math.round(a * 100 / b))) : 0; }

// ---------------------------------------------------------------- CARDS
function cardsHtml() {
  if (!live) return waiting();
  var list = D.cardNames.map(function (n, i) { return [n, live.cardN[i]]; }).filter(function (c) { return !hideDone || !c[1]; });
  return badNote() + totals() + filter() + '<div class="card"><div class="top"><b>Cards</b><span>' + live.cards + ' / ' + D.maxCards + '</span></div>' +
    (list.length ? '<ul class="dg-list dg-cols">' + list.map(function (c) {
      return '<li class="' + (c[1] ? 'dg-yes' : 'dg-no') + '">' + (c[1] ? '✓ ' : '○ ') + esc(c[0]) + (c[1] > 1 ? ' <span class="dim">×' + c[1] + '</span>' : '') + '</li>'; }).join('') + '</ul>'
      : '<div class="dim">Every card is collected.</div>') + '</div>';
}

// ---------------------------------------------------------------- CITY
function cityHtml() {
  if (!live) return waiting();
  var list = D.recruits.filter(function (r) { return !hideDone || !bit(live.trig, r[1]); });
  return badNote() + totals() + filter() + '<div class="card"><div class="top"><b>Recruited to File City</b><span>' + live.recruits + ' / ' +
    D.recruits.length + '</span></div>' + (list.length ? '<ul class="dg-list dg-cols">' + list.map(function (r) { return row(r[0], bit(live.trig, r[1])); }).join('') + '</ul>'
      : '<div class="dim">Everyone on the list is in the city.</div>') + '</div>' +
    '<div class="dim">The list is the Digimon you can recruit; each one raises the city\'s prosperity.</div>';
}

// ---------------------------------------------------------------- CHESTS
function areaOf(name) { for (var i = 0; i < AREAS.length; i++) if (name.indexOf(AREAS[i]) === 0) return AREAS[i]; return 'Elsewhere'; }
function chestsHtml() {
  if (!live) return waiting();
  var groups = {}, order = [];
  D.chests.forEach(function (c) {
    var a = areaOf(c[0]);
    if (!groups[a]) { groups[a] = []; order.push(a); }
    groups[a].push(c);
  });
  var h = badNote() + totals() + filter(), shown = 0;
  order.forEach(function (a) {
    var g = groups[a], got = g.filter(function (c) { return bit(live.trig, c[1]); }).length;
    if (hideDone && got === g.length) return;
    shown++;
    h += '<div class="card"><div class="top"><b>' + esc(a) + '</b><span>' + (got === g.length ? '✓' : got + '/' + g.length) + '</span></div><ul class="dg-list">' +
      g.filter(function (c) { return !hideDone || !bit(live.trig, c[1]); }).map(function (c) {
        var n = c[0].indexOf(a) === 0 && c[0] !== a ? c[0].slice(a.length).trim() || c[0] : c[0];
        return row(n, bit(live.trig, c[1])); }).join('') + '</ul></div>';
  });
  if (!shown) h += '<div class="dim">Every chest is open.</div>';
  return h;
}

// the ALL / NOT DONE filter, lent to game3.js and game4.js
window.DG = { filter: filter, row: row, hideDone: function () { return hideDone; } };

var PAGES1 = [{ id: 'partner', label: 'PARTNER' }, { id: 'city', label: 'CITY' }, { id: 'chests', label: 'CHESTS' }, { id: 'cards', label: 'CARDS' }];

window.PACK = {
  name: 'Digimon Companion',
  pages: PAGES1,
  cover: {
    norom: 'Choose your Digimon World (1, 2 or 3) or Digimon Digital Card Battle disc (PS1, USA) to begin.',
    badrom: 'That disc is not Digimon World 1, 2 or 3 or Digimon Digital Card Battle (PS1, USA).'
  },
  disclaimer: 'Fan-made and not affiliated with Bandai Namco Entertainment. No game files are included: you use your own.',
  setGame: function (g) {
    on = g === 1; other = g === 2 ? window.DW2 : g === 3 ? window.DW3 : g === 4 ? window.DW4 : null; live = null;
    if (other) { window.PACK.pages = other.pages; other.reset(); return other.title; }
    window.PACK.pages = PAGES1;
    return on ? { title: D.title, short: D.short } : null;
  },
  update: function () { if (other) return other.update(); live = on ? readLive() : null; return ''; },
  html: function (p) { return other ? other.html(p) : !on ? '' : p === 'partner' ? partnerHtml() : p === 'city' ? cityHtml() : p === 'chests' ? chestsHtml() : p === 'cards' ? cardsHtml() : ''; },
  click: function (p, e) {
    if (e.target.id === 'dg-all' || e.target.id === 'dg-left') {
      hideDone = e.target.id === 'dg-left'; store('hidedone', hideDone ? '1' : '0'); return true;
    }
    return false;
  }
};
})();
