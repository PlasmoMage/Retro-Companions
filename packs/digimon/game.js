(function () {
// The Digimon World pack (PS1, USA): the PARTNER, CITY and CHESTS pages, read live from the game. GPL-3.0-or-later.
// Addresses and lists are in data.js (DIGIMON).
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store, D = DIGIMON;
var on = false, live = null, hideDone = store('hidedone') === '1';
var AREAS = ['Mansion', 'Ice Sanctuary', 'Lava Cave', 'Great Canyon', "Leomon's Cave", 'Toy Mansion', 'Ogre Fortress',
  'Secret Beach Cave', 'Factorial Town', 'Mt. Infinity', 'Tropical Jungle', 'Mt. Panorama', 'Dragon Eye Lake', 'Back Dimension'];

// ---------------------------------------------------------------- reading memory
function mem(o, n) { var m = S.mem(o, n); return m.length < n ? new Uint8Array(n) : m; }
function u16(m, i) { return m[i] | m[i + 1] << 8; }
function u32(o) { var m = mem(o, 4); return (m[0] | m[1] << 8 | m[2] << 16 | m[3] << 24) >>> 0; }
function bit(b, k) { return !!(b[k >> 3] & (1 << (k & 7))); }

function readLive() {
  var st = mem(D.stats, 0x14), L = {};
  L.stats = [u16(st, 0), u16(st, 2), u16(st, 4), u16(st, 6)];
  L.hp = u16(st, 0x10); L.mp = u16(st, 0x12);
  L.bits = u32(D.bits);
  if (!L.hp && !L.mp && !L.stats.some(function (x) { return x; })) return null;   // title screen, or no partner yet
  L.trig = mem(D.triggers, 100);
  L.prosperity = mem(D.prosperity, 1)[0];
  var ids = mem(D.bagIds, 10), ns = mem(D.bagCounts, 10);
  L.bag = [];
  for (var i = 0; i < 10; i++) if (ids[i] !== 0xff) L.bag.push([ids[i], ns[i]]);
  var c = mem(D.cards, D.maxCards / 2); L.cards = 0;
  for (i = 0; i < c.length; i++) L.cards += (c[i] & 15 ? 1 : 0) + (c[i] >> 4 ? 1 : 0);
  L.recruits = D.recruits.filter(function (r) { return bit(L.trig, r[1]); }).length;
  L.chests = D.chests.filter(function (r) { return bit(L.trig, r[1]); }).length;
  L.bad = L.stats.concat([L.hp, L.mp]).some(function (x) { return x > 9999; }) || L.bits > 999999 || L.prosperity > 100 ||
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
  var L = live, names = ['Offense', 'Defense', 'Speed', 'Brains'];
  var h = badNote() + '<div class="card"><div class="top"><b>Partner</b><span>HP ' + L.hp + ' · MP ' + L.mp + '</span></div>' +
    '<div class="dg-stats">' + names.map(function (n, i) { return '<div><span class="dim">' + n + '</span> <b>' + L.stats[i] + '</b></div>'; }).join('') +
    '</div><div class="dim">HP and MP here are your partner\'s maximum, not what is left in a fight.</div></div>';
  h += '<div class="card"><div class="top"><b>Bag</b><span>' + L.bag.length + ' / 10</span></div>';
  h += L.bag.length ? '<ul class="dg-list">' + L.bag.map(function (b) {
    return '<li>' + esc(D.items[b[0]] || 'item ' + b[0]) + ' <span class="dim">×' + b[1] + '</span></li>'; }).join('') + '</ul>' : '<div class="dim">Empty.</div>';
  return h + '</div>' + totals();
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

window.PACK = {
  name: 'Digimon World Companion',
  pages: [{ id: 'partner', label: 'PARTNER' }, { id: 'city', label: 'CITY' }, { id: 'chests', label: 'CHESTS' }],
  cover: {
    norom: 'Choose your Digimon World disc (PS1, USA) to begin.',
    badrom: 'That disc is not Digimon World (PS1, USA).'
  },
  disclaimer: 'Fan-made and not affiliated with Bandai Namco Entertainment. No game files are included: you use your own.',
  setGame: function (g) { on = g === 1; live = null; return on ? { title: D.title, short: D.short } : null; },
  update: function () { live = on ? readLive() : null; return ''; },
  html: function (p) { return !on ? '' : p === 'partner' ? partnerHtml() : p === 'city' ? cityHtml() : p === 'chests' ? chestsHtml() : ''; },
  click: function (p, e) {
    if (e.target.id === 'dg-all' || e.target.id === 'dg-left') {
      hideDone = e.target.id === 'dg-left'; store('hidedone', hideDone ? '1' : '0'); return true;
    }
    return false;
  }
};
})();
