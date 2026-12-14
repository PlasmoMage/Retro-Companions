(function () {
// The Resident Evil pack (Resident Evil 2, Leon's disc; PS1, USA): the HERE and ITEMS pages, read live from the game.
// GPL-3.0-or-later. Addresses and item names are in data.js (RE).
'use strict';
var S = window.SHELL, esc = S.esc;
var G = null, live = null;

// ---------------------------------------------------------------- reading memory
function u8(o) { var m = S.mem(o, 1); return m.length < 1 ? 0 : m[0]; }
function s16(o) { var m = S.mem(o, 2); return m.length < 2 ? 0 : (m[0] | m[1] << 8) << 16 >> 16; }

function readLive() {
  if (!G) return null;
  var L = { bad: false, items: [] };
  var m = S.mem(G.items, 4 * (G.special + 1)), any = false;
  for (var i = 0; i <= G.special; i++) {
    var id = m.length > 4 * i ? m[4 * i] : 0, n = m.length > 4 * i + 1 ? m[4 * i + 1] : 0;
    L.items.push([id, n]);
    if (id) any = true;
    if (id && !RE.names[id]) L.bad = true;
  }
  L.health = s16(G.health); L.stage = u8(G.stage); L.room = u8(G.room);
  if (!any && L.health === 0) return null;                  // the title screen: nothing set yet
  if (L.health > 200 || L.health < -200 || L.stage >= G.rooms.length || L.room >= G.rooms[L.stage]) L.bad = true;
  return L;
}

function hex2(n) { return (n < 16 ? '0' : '') + n.toString(16).toUpperCase(); }
function roomCode() { return (live.stage + 1) + hex2(live.room); }   // ROOM1010 -> 101
function place() { return live.stage < G.areas.length ? G.areas[live.stage] : '?'; }
function condition(h) { for (var i = 0; i < G.condition.length; i++) if (h >= G.condition[i][0]) return G.condition[i]; return G.condition[G.condition.length - 1]; }
function itemName(id) { return RE.names[id] || 'Item ' + id; }
function countText(id, n) {
  if (id < 2 || id > 30) return '';
  return RE.endless[id] ? '∞' : n + (RE.percent[id] ? '%' : '');
}

// ---------------------------------------------------------------- shared bits
function waiting() { return '<div class="dim">Waiting for the game... (this fills in once you are playing, not on the title screen)</div>'; }
function badNote() {
  return live && live.bad ? '<div class="warn">These numbers don\'t look right. The pack knows the USA disc; another release keeps things elsewhere.</div>' : '';
}
function conditionCard() {
  var c = condition(live.health), h = Math.max(0, live.health);
  return '<div class="card"><div class="top"><b>' + esc(G.short) + '</b><span class="re-' + c[2] + '">' + esc(c[1]) + '</span></div>' +
    '<div class="wrow"><span>Health ' + h + ' / 200</span><i class="meter re-m-' + c[2] + '"><b style="width:' + Math.min(100, Math.round(h / 2)) + '%"></b></i></div>' +
    '<div class="dim">Fine above 100 · Caution 41-100 (yellow), 21-40 (orange) · Danger 20 or less</div></div>';
}
function placeCard() {
  return '<div class="card"><div class="top"><b>' + esc(place()) + '</b><span>room ' + roomCode() + '</span></div>' +
    '<div class="dim">The disc\'s room file: ROOM' + roomCode() + '0.RDT</div></div>';
}
function slotHtml(it, label) {
  var id = it[0], c = id ? countText(id, it[1]) : '';
  return '<div class="re-slot' + (id ? '' : ' re-empty') + '"><span class="re-k">' + esc(label) + '</span><b>' + (id ? esc(itemName(id)) : 'empty') +
    '</b>' + (c ? '<span class="re-n">' + esc(c) + '</span>' : '') + '</div>';
}

// ---------------------------------------------------------------- pages
function hereHtml() {
  if (!live) return waiting();
  var held = live.items.slice(0, G.slots).filter(function (x) { return x[0]; }).map(function (x) {
    var c = countText(x[0], x[1]); return esc(itemName(x[0])) + (c ? ' <span class="dim">' + esc(c) + '</span>' : ''); });
  return badNote() + conditionCard() + placeCard() +
    '<div class="card"><div class="top"><b>Carrying</b><span>' + held.length + ' / ' + G.slots + '</span></div>' +
    '<div>' + (held.length ? held.join(' · ') : '<span class="dim">nothing</span>') + '</div></div>';
}
function itemsHtml() {
  if (!live) return waiting();
  var h = badNote() + '<div class="re-grid">';
  for (var i = 0; i < G.slots; i++) h += slotHtml(live.items[i], String(i + 1));
  h += '</div>';
  var sp = live.items[G.special];
  h += '<h3>Special</h3><div class="re-grid">' + slotHtml(sp, '★') + '</div>';
  var extra = live.items.slice(G.slots, G.special).filter(function (x) { return x[0]; });
  if (extra.length) h += '<div class="dim">Also held in slots past the eighth: ' + esc(extra.map(function (x) { return itemName(x[0]); }).join(', ')) + '</div>';
  return h + '<div class="dim">In the order of the status screen: left to right, top to bottom. The item box isn\'t read yet.</div>';
}

window.PACK = {
  name: 'Resident Evil Companion',
  pages: [{ id: 'here', label: 'HERE' }, { id: 'items', label: 'ITEMS' }],
  cover: {
    norom: 'Choose your Resident Evil 2 disc (Leon, PS1, USA) to begin.',
    badrom: 'That disc is not Resident Evil 2, Leon\'s disc (PS1, USA).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom. No game files are included: you use your own.',
  setGame: function (g) {
    G = RE[g] || null; live = null;
    return G ? { title: G.title, short: G.short } : null;
  },
  update: function () {
    live = readLive();
    return live && !live.bad ? place() + ' · ' + condition(live.health)[1] : '';
  },
  html: function (p) { return !G ? '' : p === 'here' ? hereHtml() : p === 'items' ? itemsHtml() : ''; },
  click: function () { return false; }
};
})();
