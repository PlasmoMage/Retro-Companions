(function () {
// Zelda pack (Retro Companions): the pages. GPL-3.0-or-later. First made for the Zelda GBC Companion (apps/zelda-gbc/assets/app.js):
// three tabs, drawn as the one app's pack pages (plain elements, no SVG: the hearts are CSS in style.css).
// What each game keeps in memory, and how it is read, is in data.js (ZG).
'use strict';
var S = window.SHELL, esc = S.esc;
var gameId = 0, G = null, live = null;

// ---------------------------------------------------------------- drawing helpers
function heart(q) { return '<i class="zh"><b class="q' + q + '"></b></i>'; }          // q = quarters filled, 0-4
function hearts(qs, max) { var h = ''; for (var i = 0; i < max; i++) h += heart(Math.max(0, Math.min(4, qs - i * 4))); return '<div class="zhearts">' + h + '</div>'; }
function meter(v, max) { return '<i class="zmeter"><b style="width:' + (max ? Math.round(Math.min(1, v / max) * 100) : 0) + '%"></b></i>'; }
function pill(p) { return '<span class="zpill' + (p.on ? ' on' : '') + '">' + esc(p.n) + (p.v ? ' <em>' + esc(p.v) + '</em>' : '') + '</span>'; }
function waiting() { return '<div class="card"><div class="zbig">Waiting for a file</div><div class="dim">Start or continue a game: this page fills in as soon as you are playing.</div></div>'; }
function wrap(h) { return '<div class="zg zg' + gameId + '">' + h + '</div>'; }        // the game's colour (style.css)

// ---------------------------------------------------------------- tabs
// dungeons won: the game's own count where it keeps one (L.won), else the ticked rows that count
function won(L) { return L.won != null ? L.won : L.dungeons.filter(function (d, k) { return d.done && !G.dungeons[k][5]; }).length; }
function statusHtml(L) {
  if (!L || !L.ok) return waiting() + tipsHtml();
  var money = L.money || { n: 'rupees', v: L.rupees };
  var h = '<div class="card"><div class="zlife">' + (L.life ? '<span class="zbig">' + (L.life.q % 4 ? (L.life.q / 4).toFixed(2).replace(/0$/, '') : String(L.life.q / 4)) + ' / ' + L.life.max + '</span>' +
    '<span class="dim">hearts</span>' : '') + '<span style="margin-left:auto" class="zbig">' + money.v + '</span><span class="dim">' + esc(money.n) + '</span></div>' +
    (L.life ? hearts(L.life.q, L.life.max) : '') +
    (L.bars || []).map(function (b) { return '<div class="zcount"><div class="t"><span>' + esc(b.n) + '</span></div>' + meter(b.v, b.max) + '</div>'; }).join('');
  if (L.buttons) h += '<div class="zbtns"><div><i>B</i>' + esc(L.buttons[0] || 'nothing') + '</div><div><i>A</i>' + esc(L.buttons[1] || 'nothing') + '</div></div>';
  h += '</div>';
  if (G.showPrizes) h += '<h3>' + esc(G.prize) + 's <span class="zr">' + won(L) + ' / 8</span></h3><div class="zchips">' +
    G.dungeons.map(function (d, k) { return d[1] && !d[5] ? pill({ n: d[1], on: L.dungeons[k].done }) : ''; }).join('') + '</div>';
  h += '<h3>Items</h3><div class="zchips">' + L.items.map(pill).join('') + '</div>';
  if (L.keys) h += '<h3>Key items</h3><div class="zchips">' + L.keys.map(pill).join('') + '</div>';
  (L.chips || []).forEach(function (c) { h += '<h3>' + esc(c.n) + '</h3><div class="zchips">' + c.items.map(pill).join('') + '</div>'; });
  if (L.notes && L.notes.length) h += '<h3>Right now</h3><div class="dim">' + L.notes.map(esc).join('<br>') + '</div>';
  return h;
}
function dunHtml(L) {
  var ok = L && L.ok, done = ok ? won(L) : 0;
  var total = G.prizeTotal || G.dungeons.filter(function (d) { return !d[5]; }).length;
  var h = '<h3>' + esc(G.prize) + 's <span class="zr">' + (ok ? done + ' / ' + total : '') + '</span></h3>';
  if (!ok) h += '<div class="dim" style="margin-bottom:8px">Start a file to tick these off as you go.</div>';
  G.dungeons.forEach(function (d, k) {
    var s = ok ? L.dungeons[k] : null, flags = '';
    if (s && !G.noFlags) {
      flags = [['Map', s.map], ['Compass', s.compass], [G.beak, s.beak], [G.bossKey, s.bossKey]].filter(function (f) { return f[0]; })
        .map(function (f) { return '<span' + (f[1] ? ' class="on"' : '') + '>' + esc(f[0]) + '</span>'; }).join('') +
        (s.keys == null ? '' : '<span' + (s.keys ? ' class="on"' : '') + '>' + s.keys + ' small key' + (s.keys === 1 ? '' : 's') + '</span>');
    }
    h += '<div class="card zdun' + (s && s.done ? ' done' : '') + (s && s.here ? ' here' : '') + '"><span class="n">' + esc(d[6] || (k + 1)) + '</span>' +
      '<b>' + esc(d[0]) + (s && s.here ? ' <span class="dim">(you are here)</span>' : '') + '</b>' +
      '<span class="p">' + (d[1] ? esc(G.prize) + ': ' + esc(d[1]) + (s && s.done ? ' ✓' : '') : '') + '</span>' +
      '<span class="dim">' + [d[2] && 'Item: ' + d[2], d[3] && 'Boss: ' + d[3], d[4] && 'Opened with the ' + d[4]].filter(Boolean).map(esc).join(' · ') + '</span>' +
      (flags ? '<span></span><div class="zflags">' + flags + '</div>' : '') + '</div>';
  });
  if (G.finalNote) h += '<div class="dim">' + esc(G.finalNote) + '</div>';
  return h;
}
function questHtml(L) {
  var ok = L && L.ok, h = '';
  if (!ok) h += waiting();
  if (ok) L.counters.forEach(function (c) {
    h += '<div class="zcount"><div class="t"><span>' + esc(c.n) + '</span><b>' + c.v + ' / ' + c.max + '</b></div>' + meter(c.v, c.max) +
      (c.note ? '<div class="dim">' + esc(c.note) + '</div>' : '') + '</div>';
  });
  if (G.trade) {
    var at = ok ? L.trade.at : -1;
    h += '<h3>Trading sequence <span class="zr">' + (ok ? (at ? at + ' / ' + G.trade.length : 'not started') : '') + '</span></h3><div class="ztrade">' +
      G.trade.map(function (t, k) { var n = k + 1; return '<span class="' + (n < at ? 'past' : n === at ? 'cur' : '') + '">' + n + '. ' + esc(t) + '</span>'; }).join('') + '</div>';
    if (ok && at && L.trade.away) h += '<div class="dim">Handed over: the next item is on its way.</div>';
  }
  if (ok) (L.lists || []).forEach(function (l) {
    h += '<h3>' + esc(l.n) + '</h3><div class="zlist">' + l.items.map(function (x) { return '<div class="' + (x.on ? 'on' : '') + '">' + (x.on ? '✓ ' : '· ') + esc(x.n) + (x.v ? ' <span class="dim">' + esc(x.v) + '</span>' : '') + '</div>'; }).join('') + '</div>';
  });
  return h + tipsHtml();
}
function tipsHtml() { return '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }

window.PACK = {
  name: 'Zelda',
  pages: [{ id: 'status', label: 'STATUS', short: 'ST' }, { id: 'dun', label: 'DUNGEONS', short: 'DUN' }, { id: 'quest', label: 'QUESTS', short: 'QST' }],
  cover: {
    norom: "Choose your Zelda ROM to begin: The Legend of Zelda or Zelda II (NES), A Link to the Past (SNES or GBA), The Minish Cap (GBA), Link's Awakening (Game Boy), Link's Awakening DX, Oracle of Ages or Oracle of Seasons (Game Boy Color), Phantom Hourglass or Spirit Tracks (DS). USA versions.",
    badrom: 'That file is not one of the Zeldas this pack reads (USA versions; USA/Europe for Link\'s Awakening DX).'
  },
  disclaimer: 'Fan-made and not affiliated with Nintendo. No game files are included: you use your own.',
  setGame: function (g) {
    gameId = g; G = ZG.GAMES[g] || null; live = null;
    return G ? { title: G.title, short: G.short } : null;
  },
  update: function () {
    if (!G) return '';
    try { live = G.read(); } catch (e) { live = null; }
    return live && live.ok && live.place ? live.place : '';
  },
  html: function (p) {
    if (!G) return '';
    return wrap(p === 'status' ? statusHtml(live) : p === 'dun' ? dunHtml(live) : p === 'quest' ? questHtml(live) : '');
  },
  click: function () { return false; }
};
})();
