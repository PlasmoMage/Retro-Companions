(function () {
// The Mega Man Star Force pack (Star Force 1-3, every version, DS, USA): the STATUS page. GPL-3.0-or-later.
// What the game keeps where is in data.js (MMSF); the shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
'use strict';
var S = window.SHELL, esc = S.esc, mem = S.mem;
var G = null, live = null;

// What a version doesn't keep plainly (data.js leaves it out) stays undefined here and off the page.
function readLive() {
  var R = G && G.ram;
  if (!R) return null;
  var t = mem(R.time, 4);
  if (t.length < 4) return null;
  var L = { time: (t[0] | t[1] << 8 | t[2] << 16) + t[3] * 16777216 };
  var u16 = function (a) { var b = mem(a, 2); return b.length < 2 ? undefined : b[0] | b[1] << 8; };
  if (R.hp !== undefined) L.hp = u16(R.hp);
  if (R.maxHp !== undefined) L.maxHp = u16(R.maxHp);
  if (R.level !== undefined) { var v = mem(R.level, 1); L.level = v.length ? v[0] : undefined; }
  return L;
}

function meter(cur, max) {                                   // segmented, as packs/mm draws it (the shared part of style.css)
  var n = 16, on = max ? Math.round(Math.max(0, Math.min(cur, max)) * n / max) : 0, h = '<i class="sbbar life">';
  for (var i = 0; i < n; i++) h += '<b' + (i < on ? ' class="on"' : '') + '></b>';
  return h + '</i>';
}
function clock(f) {
  // the SAVE screen shows hours and minutes; seconds are added here
  var s = Math.floor(f / 60), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h + ':' + (m < 10 ? '0' : '') + m + '\'' + (s % 60 < 10 ? '0' : '') + s % 60;
}

function statusHtml() {
  var L = live, h = '';
  if (!L) return '<div class="dim">Waiting for the game...</div>';
  h += '<div class="ntop"><b>' + esc(G.short) + ' TERMINAL</b>' + (L.hp !== undefined ? '<span>HP ' + L.hp + (L.maxHp !== undefined ? ' / ' + L.maxHp : '') + '</span>' : '') + '</div>';
  if (L.hp !== undefined && L.maxHp !== undefined) h += meter(L.hp, L.maxHp);
  h += '<div class="sfstats">' +
    (L.level !== undefined ? '<div><em>Level</em><b class="lv">' + L.level + '</b></div>' : '') +
    '<div><em>Play time</em><b>' + clock(L.time) + '</b></div></div>';
  if (G.notYet) h += '<h3>Not read yet</h3><div class="dim">' + esc(G.notYet) + '</div>';
  return h;
}

window.PACK = {
  name: 'Mega Man Star Force',
  pages: [{ id: 'status', label: 'STATUS', short: 'GEO', icon: 'status' }],
  cover: {
    norom: 'Choose your Mega Man Star Force ROM (DS, USA: Star Force 1, 2 or 3, any version) to begin.',
    badrom: 'That file is not one of the Mega Man Star Force games this page knows (DS, USA: Star Force 1-3).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom or Nintendo. No game files are included: you use your own.',
  setGame: function (g) { G = MMSF.GAMES[g] || null; live = null; return G ? { title: G.title, short: G.short } : null; },
  update: function () {
    live = readLive();
    return !live ? '' : live.hp === undefined ? clock(live.time) : 'HP ' + live.hp + (live.maxHp !== undefined ? ' / ' + live.maxHp : '');
  },
  html: function (p) { return !G ? '' : p === 'status' ? statusHtml() : ''; },
  click: function () { return false; }
};
})();
