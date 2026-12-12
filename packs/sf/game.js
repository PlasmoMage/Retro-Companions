(function () {
// The Shining Force pack (Shining Force and Shining Force II for the Genesis, USA): the FORCE and ITEMS pages, read live
// from the game. GPL-3.0-or-later. Addresses are in data.js (SF); names come from the player's ROM.
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store;
var G = null, gid = 0, live = null, names = null, open = -1;
var partyOnly = store('partyonly') === '1';

// ---------------------------------------------------------------- names, from the ROM
// A table is a run of [length][text] entries. The text may hold a line break (9 or 13), shown as a space.
function text(b) {
  var s = '';
  for (var i = 0; i < b.length; i++) { var c = b[i]; if (c === 0) break; s += c >= 0x20 && c < 0x7F ? String.fromCharCode(c) : ' '; }
  return s.replace(/\s+/g, ' ').trim();
}
function table(at, count) {
  var out = [], b = S.rom(at, 4096), p = 0;
  for (var i = 0; i < count && p < b.length; i++) {
    var n = b[p];
    if (n === 0xFF || n === 0 || p + 1 + n > b.length) break;
    out.push(text(b.subarray(p + 1, p + 1 + n)));
    p += 1 + n;
  }
  return out;
}
function readNames() {
  var R = G.rom, items = table(R.items, R.itemCount);
  // the tables are where the USA ROM has them; another revision would show numbers instead of wrong names
  if (!items.length || items[0].indexOf(R.itemFirst) !== 0) return { items: [], classes: [], spells: [], ok: false };
  return { items: items, classes: table(R.classes, R.classCount), spells: table(R.spells, R.spellCount), ok: true };
}
function itemName(i) { return (names && names.items[i]) || 'Item ' + i; }
function className(i) { return (names && names.classes[i]) || 'Class ' + i; }
function spellName(i) { return (names && names.spells[i]) || 'Spell ' + i; }

// ---------------------------------------------------------------- live reading
function readLive() {
  if (!G) return null;
  var m = S.mem(0, 0x10000);
  if (m.length < 0x10000) return null;
  var u8 = function (a) { return m[a]; };
  var u16 = function (a) { return m[a] << 8 | m[a + 1]; };
  var u32 = function (a) { return (u16(a) * 65536) + u16(a + 2); };
  var flag = function (n) { return !!(m[G.flags + (n >> 3)] & (0x80 >> (n & 7))); };
  var E = G.e, L = { gold: u32(G.gold), members: [], deals: [], caravan: [] };
  var inParty = {};
  if (G.party !== undefined) for (var s = 0; s < G.partySlots; s++) { var pm = u8(G.party + s); if (pm !== 0xFF) inParty[pm & 0x3F] = true; }
  for (var i = 0; i < G.count; i++) {
    var joined = G.joined !== undefined ? ((u32(G.joined) >>> i) & 1) === 1 : flag(G.joinedFlag + i);
    if (!joined) continue;
    var a = G.members + i * G.size, it = [], sp = [];
    for (var k = 0; k < 4; k++) {
      var v = E.itemBytes === 2 ? u16(a + E.items + 2 * k) : u8(a + E.items + k), idx = v & G.item.mask;
      if (idx !== G.item.none) it.push({ id: idx, eq: !!(v & G.item.equipped), broken: !!(v & G.item.broken) });
      var sb = u8(a + E.spells + k);
      if ((sb & 0x3F) !== G.spellNone) sp.push({ id: sb & 0x3F, lv: (sb >> 6) + 1 });
    }
    var st = u16(a + E.status), sts = [];
    G.status.forEach(function (x) { if (st & x[0]) sts.push(x[1]); });
    L.members.push({
      i: i, name: text(m.subarray(a + E.name, a + E.name + E.nameLen)) || '?', cls: u8(a + E.cls), level: u8(a + E.level),
      hp: u16(a + E.hp), hpMax: u16(a + E.hpMax), mp: u8(a + E.mp), mpMax: u8(a + E.mpMax), exp: u8(a + E.exp),
      att: u8(a + E.att), def: u8(a + E.def), agi: u8(a + E.agi), mov: u8(a + E.mov),
      party: G.party !== undefined ? !!inParty[i] : flag(G.partyFlag + i),
      items: it, spells: sp, status: sts
    });
  }
  for (var d = 0; d < G.dealsBytes * 2; d++) {
    var n = d & 1 ? u8(G.deals + (d >> 1)) & 15 : u8(G.deals + (d >> 1)) >> 4;
    if (n) L.deals.push({ id: d, n: n });
  }
  if (G.caravan !== undefined) {
    var cn = Math.min(u16(G.caravanCount), G.caravanMax);
    for (var c = 0; c < cn; c++) { var ci = u8(G.caravan + c) & G.item.mask; if (ci !== G.item.none) L.caravan.push(ci); }
  }
  if (G.chapter !== undefined) L.chapter = u8(G.chapter);
  if (G.seconds !== undefined) L.seconds = u32(G.seconds);
  // nothing joined yet (title screen, or the save isn't loaded): show the waiting note instead of an empty list
  return L.members.length ? L : null;
}

// ---------------------------------------------------------------- shared bits
function meter(cur, max) { var pct = max ? Math.max(0, Math.min(100, Math.round(cur * 100 / max))) : 0; return '<i class="meter"><b style="width:' + pct + '%"></b></i>'; }
function time(s) { var h = Math.floor(s / 3600), mi = Math.floor(s / 60) % 60; return h + ':' + (mi < 10 ? '0' : '') + mi; }
function gold(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function where(L) { return L.chapter >= 1 && L.chapter <= 8 ? 'Chapter ' + L.chapter : L.seconds !== undefined ? 'Play time ' + time(L.seconds) : ''; }
function waiting() { return '<div class="dim">Waiting for the game... (the Force shows once a game is started or loaded)</div>'; }
function namesNote() { return names && !names.ok ? '<div class="warn">This ROM\'s name tables are not where the USA version has them, so items, classes and spells show as numbers.</div>' : ''; }

// ---------------------------------------------------------------- FORCE
function memberHtml(p) {
  var h = '<div class="card sf-m" data-m="' + p.i + '"><div class="top"><b>' + esc(p.name) + '</b><span>' + esc(className(p.cls)) + ' · Lv ' + p.level + '</span></div>' +
    '<div class="sf-bars"><span>HP ' + p.hp + '/' + p.hpMax + '</span>' + meter(p.hp, p.hpMax) +
    (p.mpMax ? '<span>MP ' + p.mp + '/' + p.mpMax + '</span>' + meter(p.mp, p.mpMax) : '') + '</div>';
  if (p.status.length) h += '<div class="warn">' + esc(p.status.join(', ')) + '</div>';
  if (open === p.i) {
    h += '<div class="sf-stats">' + [['ATT', p.att], ['DEF', p.def], ['AGI', p.agi], ['MOV', p.mov], ['EXP', p.exp]].map(function (x) {
      return '<span>' + x[0] + ' ' + x[1] + '</span>'; }).join(' · ') + '</div>';
    if (G.statsAre === 'base') h += '<div class="dim">Base stats, before equipment.</div>';
    h += '<div class="dim">Items</div>' + (p.items.length ? '<ul>' + p.items.map(function (x) {
      return '<li>' + esc(itemName(x.id)) + (x.eq ? ' <em>(equipped)</em>' : '') + (x.broken ? ' <em>(broken)</em>' : '') + '</li>';
    }).join('') + '</ul>' : '<div class="dim">none</div>');
    if (p.spells.length) h += '<div class="dim">Magic</div><ul>' + p.spells.map(function (x) { return '<li>' + esc(spellName(x.id)) + ' level ' + x.lv + '</li>'; }).join('') + '</ul>';
  }
  return h + '</div>';
}
function forceHtml() {
  var L = live;
  if (!L) return waiting();
  var shown = L.members.filter(function (p) { return !partyOnly || p.party; }), nParty = L.members.filter(function (p) { return p.party; }).length;
  var h = namesNote() + '<div class="card"><div class="top"><b>' + esc(where(L)) + '</b><span>' + gold(L.gold) + ' gold</span></div>' +
    '<div class="dim">' + L.members.length + ' in the Force, ' + nParty + ' in the battle party</div></div>' +
    '<div class="ticks"><span id="sf-all" class="pill' + (partyOnly ? '' : ' on') + '">ALL</span><span id="sf-party" class="pill' + (partyOnly ? ' on' : '') + '">BATTLE PARTY</span></div>';
  shown.forEach(function (p) { h += memberHtml(p); });
  return h + '<div class="dim">Tap someone for stats, items and magic.</div>';
}

// ---------------------------------------------------------------- ITEMS
function itemsHtml() {
  var L = live;
  if (!L) return waiting();
  var h = namesNote() + '<div class="card"><div class="top"><b>Gold</b><span>' + gold(L.gold) + '</span></div></div>';
  if (G.caravan !== undefined) {
    h += '<h3>Caravan ' + L.caravan.length + ' / ' + G.caravanMax + '</h3>';
    if (!L.caravan.length) h += '<div class="dim">Empty.</div>';
    else {
      var cnt = {}, order = [];
      L.caravan.forEach(function (i) { if (!cnt[i]) { cnt[i] = 0; order.push(i); } cnt[i]++; });
      order.sort(function (a, b) { return a - b; });
      h += '<ul>' + order.map(function (i) { return '<li>' + esc(itemName(i)) + (cnt[i] > 1 ? ' ×' + cnt[i] : '') + '</li>'; }).join('') + '</ul>';
    }
  }
  h += '<h3>Held by the Force</h3><ul>';
  L.members.forEach(function (p) {
    if (p.items.length) h += '<li><b>' + esc(p.name) + '</b>: ' + p.items.map(function (x) { return esc(itemName(x.id)) + (x.eq ? '*' : '') + (x.broken ? ' (broken)' : ''); }).join(', ') + '</li>';
  });
  h += '</ul><div class="dim">* equipped</div>';
  h += '<h3>Deals</h3>';
  h += L.deals.length ? '<ul>' + L.deals.map(function (x) { return '<li>' + esc(itemName(x.id)) + (x.n > 1 ? ' ×' + x.n : '') + '</li>'; }).join('') + '</ul>' +
    '<div class="dim">Rare items you sold: shops offer them under DEALS.</div>' : '<div class="dim">Nothing in Deals yet. Rare items you sell show up here.</div>';
  return h;
}

window.PACK = {
  name: 'Shining Force Companion',
  pages: [{ id: 'force', label: 'FORCE' }, { id: 'items', label: 'ITEMS' }],
  cover: {
    norom: 'Choose your Shining Force or Shining Force II ROM (Genesis, USA) to begin.',
    badrom: 'That file is not Shining Force or Shining Force II for the Genesis (USA).'
  },
  disclaimer: 'Fan-made and not affiliated with Sega or Sonic! Software Planning. No game files are included: you use your own.',
  setGame: function (g) {
    G = SF.GAMES[g] || null; gid = g; live = null; open = -1; names = null;
    return G ? { title: G.title, short: G.short } : null;
  },
  update: function () {
    if (G && !names) names = readNames();
    live = readLive();
    return live ? where(live) : '';
  },
  html: function (p) { return !G ? '' : p === 'force' ? forceHtml() : p === 'items' ? itemsHtml() : ''; },
  click: function (p, e) {
    if (p !== 'force') return false;
    if (e.target.id === 'sf-all' || e.target.id === 'sf-party') {
      partyOnly = e.target.id === 'sf-party'; store('partyonly', partyOnly ? '1' : '0'); return true;
    }
    var c = e.target.closest('[data-m]');
    if (!c) return false;
    var k = +c.getAttribute('data-m');
    open = open === k ? -1 : k;
    return true;
  }
};
})();
