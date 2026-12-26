(function () {
// Metroid pack (Metroid Companion): the pages. GPL-3.0-or-later. STATUS reads the game live (data.js, MT); BOSSES is
// ticked by hand (the bosses, and the items no game keeps where they can be read yet).
'use strict';
var S = window.SHELL, esc = S.esc;
var gameId = 0, G = null, live = null;

function pill(p) { return '<span class="tpill' + (p.on ? ' on' : '') + (p.off ? ' off' : '') + '">' + esc(p.n) + '</span>'; }
function meter(v, max) { return '<i class="tmeter"><b style="width:' + (max ? Math.round(Math.min(1, v / max) * 100) : 0) + '%"></b></i>'; }
function waiting() { return '<div class="card"><div class="tbig">Waiting for Samus</div><div class="dim">Start or continue a game: this page fills in as soon as you are playing.</div></div>'; }
function tanks(L) { var h = ''; for (var i = 0; i < L.tanks; i++) h += '<i class="ttank' + (i < L.full ? ' on' : '') + '"></i>'; return h; }

function statusHtml(L) {
  if (!L || !L.ok) return waiting();
  if (L.score != null) return pinHtml(L);
  var h = '<div class="card"><div class="tlife"><span class="dim">ENERGY</span><span class="tbig">' + L.energy + '</span>' +
    '<span class="ttanks">' + tanks(L) + '</span></div>' +
    '<div class="dim">' + L.tanks + ' energy tank' + (L.tanks === 1 ? '' : 's') + (L.max ? ' · ' + L.max + ' energy in all' : '') +
    (L.reserve ? ' · reserve tanks: ' + L.reserve / 100 : '') + '</div>';
  L.ammo.forEach(function (a) {
    h += '<div class="tcount"><div class="t"><span>' + esc(a.n) + '</span><b>' + a.v + (a.max != null ? ' / ' + a.max : '') + '</b></div>' + (a.max ? meter(a.v, a.max) : '') + '</div>';
  });
  if (L.metroids != null) h += '<div class="tcount"><div class="t"><span>Metroids left</span><b>' + L.metroids + '</b></div></div>';
  h += '</div>';
  var groups = L.groups || [['Equipment', L.items], ['Beams', L.beams]];
  groups.forEach(function (g) { if (g[1]) h += '<h3>' + esc(g[0]) + '</h3><div class="tchips">' + g[1].map(pill).join('') + '</div>'; });
  if (L.beamNote) h += '<div class="dim">' + esc(L.beamNote) + '</div>';
  if (groups.some(function (g) { return (g[1] || []).some(function (x) { return x.off; }); }))
    h += '<div class="dim">' + esc(G.offNote || 'Dimmed: collected but switched off on the pause screen.') + '</div>';
  if (G.liveNote) h += '<div class="dim">' + esc(G.liveNote) + '</div>';
  return h;
}
function pinHtml(L) {
  var h = '<div class="card"><div class="tlife"><span class="dim">SCORE</span><span class="tbig">' + L.score.toLocaleString('en-US') + '</span></div>' +
    '<div class="tcount"><div class="t"><span>Balls left after this one</span><b>' + L.balls + '</b></div></div></div>';
  if (G.liveNote) h += '<div class="dim">' + esc(G.liveNote) + '</div>';
  return h;
}
function ticks(title, key, list) {
  var h = '<h3>' + esc(title) + ' <span class="tr">' + S.count(key, list.length) + ' / ' + list.length + '</span></h3><div class="ticks">';
  list.forEach(function (x, k) { h += S.tickBtn(key + (k + 1), x); });
  return h + '</div>';
}
function bossHtml() {
  var h = '<div class="dim">Tick these as you go: the game does not show them on its status bar.</div>' + (G.bosses.length ? ticks('Bosses', 'b', G.bosses) : '');
  if (G.places) h += ticks(G.placesName || 'Areas reached', 'p', G.places);
  (G.hand || []).forEach(function (x) { h += ticks(x[0], x[1], x[2]); });
  return h + '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
}

window.PACK = {
  name: 'Metroid',
  pages: [{ id: 'status', label: 'STATUS', short: 'ST' }, { id: 'boss', label: 'BOSSES', short: 'BOSS', icon: 'list' }],
  cover: {
    norom: 'Choose your Metroid ROM to begin: Metroid (NES), Metroid II: Return of Samus (Game Boy), Super Metroid (SNES), Metroid Fusion or Zero Mission (GBA), Metroid Prime Hunters or Metroid Prime Pinball (DS). USA versions.',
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
