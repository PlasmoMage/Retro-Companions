(function () {
// Metroid pack (Metroid Companion): the pages. GPL-3.0-or-later. STATUS reads the game live (data.js, MT); BOSSES is
// ticked by hand (the bosses, and for Metroid II the items, which are not read yet).
'use strict';
var S = window.SHELL, esc = S.esc;
var gameId = 0, G = null, live = null;

function pill(p) { return '<span class="tpill' + (p.on ? ' on' : '') + (p.off ? ' off' : '') + '">' + esc(p.n) + '</span>'; }
function meter(v, max) { return '<i class="tmeter"><b style="width:' + (max ? Math.round(Math.min(1, v / max) * 100) : 0) + '%"></b></i>'; }
function waiting() { return '<div class="card"><div class="tbig">Waiting for Samus</div><div class="dim">Start or continue a game: this page fills in as soon as you are playing.</div></div>'; }
function tanks(L) { var h = ''; for (var i = 0; i < L.tanks; i++) h += '<i class="ttank' + (i < L.full ? ' on' : '') + '"></i>'; return h; }

function statusHtml(L) {
  if (!L || !L.ok) return waiting();
  var h = '<div class="card"><div class="tlife"><span class="dim">ENERGY</span><span class="tbig">' + L.energy + '</span>' +
    '<span class="ttanks">' + tanks(L) + '</span></div>' +
    '<div class="dim">' + L.tanks + ' energy tank' + (L.tanks === 1 ? '' : 's') + (L.max ? ' · ' + L.max + ' energy in all' : '') +
    (L.reserve ? ' · reserve tanks: ' + L.reserve / 100 : '') + '</div>';
  L.ammo.forEach(function (a) {
    h += '<div class="tcount"><div class="t"><span>' + esc(a.n) + '</span><b>' + a.v + (a.max != null ? ' / ' + a.max : '') + '</b></div>' + (a.max ? meter(a.v, a.max) : '') + '</div>';
  });
  if (L.metroids != null) h += '<div class="tcount"><div class="t"><span>Metroids left</span><b>' + L.metroids + '</b></div></div>';
  h += '</div>';
  if (L.items) h += '<h3>Equipment</h3><div class="tchips">' + L.items.map(pill).join('') + '</div>';
  if (L.beams) h += '<h3>Beams</h3><div class="tchips">' + L.beams.map(pill).join('') + '</div>';
  if (G.collect) h += '<div class="dim">Metroid II\u2019s items are ticked by hand on the BOSSES page for now.</div>';
  if ([].concat(L.items || [], L.beams || []).some(function (x) { return x.off; })) h += '<div class="dim">Dimmed: collected but switched off on the pause screen.</div>';
  return h;
}
function ticks(title, key, list) {
  var h = '<h3>' + esc(title) + ' <span class="tr">' + S.count(key, list.length) + ' / ' + list.length + '</span></h3><div class="ticks">';
  list.forEach(function (x, k) { h += S.tickBtn(key + (k + 1), x); });
  return h + '</div>';
}
function bossHtml() {
  var h = '<div class="dim">Tick these as you go: the game does not show them on its status bar.</div>' + ticks('Bosses', 'b', G.bosses);
  if (G.collect) h += ticks('Items', 'i', G.collect);
  if (G.places) h += ticks('Areas reached', 'p', G.places);
  return h + '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
}

window.PACK = {
  name: 'Metroid',
  pages: [{ id: 'status', label: 'STATUS', short: 'ST' }, { id: 'boss', label: 'BOSSES', short: 'BOSS', icon: 'list' }],
  cover: {
    norom: 'Choose your Metroid ROM to begin: Metroid (NES), Metroid II: Return of Samus (Game Boy) or Super Metroid (SNES). USA versions.',
    badrom: 'That file is not one of the Metroid games this pack reads (USA versions).'
  },
  disclaimer: 'Fan-made and not affiliated with Nintendo. No game files are included: you use your own.',
  setGame: function (g) {
    gameId = g; G = MT.GAMES[g] || null; live = null;
    return G ? { title: G.title, short: G.short } : null;
  },
  update: function () {
    if (!G) return '';
    try { live = G.read(); } catch (e) { live = null; }
    return '';
  },
  html: function (p) {
    if (!G) return '';
    return '<div class="tg">' + (p === 'status' ? statusHtml(live) : p === 'boss' ? bossHtml() : '') + '</div>';
  },
  click: function () { return false; }
};
})();
