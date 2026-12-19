(function () {
// The Mega Man Star Force pack (Pegasus, Leo and Dragon, DS, USA): the STATUS page. GPL-3.0-or-later.
// What the game keeps where is in data.js (MMSF); the shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
'use strict';
var S = window.SHELL, esc = S.esc, mem = S.mem;
var G = null, live = null;

function readLive() {
  var R = G && G.ram;
  if (!R) return null;
  var b = mem(R.hp, R.level - R.hp + 1), t = mem(R.time, 4);
  if (b.length < R.level - R.hp + 1 || t.length < 4) return null;
  var u16 = function (a) { return b[a - R.hp] | b[a - R.hp + 1] << 8; };
  return { hp: u16(R.hp), maxHp: u16(R.maxHp), level: b[R.level - R.hp], time: (t[0] | t[1] << 8 | t[2] << 16) + t[3] * 16777216 };
}

function meter(cur, max) { var pct = max ? Math.max(0, Math.min(100, Math.round(cur * 100 / max))) : 0; return '<i class="meter"><b style="width:' + pct + '%"></b></i>'; }
function clock(f) {
  // the SAVE screen shows hours and minutes; seconds are added here
  var s = Math.floor(f / 60), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h + ':' + (m < 10 ? '0' : '') + m + '\'' + (s % 60 < 10 ? '0' : '') + s % 60;
}

function statusHtml() {
  var L = live, h = '';
  if (!L) return '<div class="dim">Waiting for the game...</div>';
  h += '<div class="card"><div class="top"><b>HP ' + L.hp + ' / ' + L.maxHp + '</b><span>' + esc(G.short) + '</span></div>' +
    meter(L.hp, L.maxHp) + '</div>';
  h += '<div class="sfstats">' +
    '<div><em>Level</em><b class="lv">' + L.level + '</b></div>' +
    '<div><em>Play time</em><b>' + clock(L.time) + '</b></div></div>';
  if (G.notYet) h += '<h3>Not read yet</h3><div class="dim">' + esc(G.notYet) + '</div>';
  return h;
}

window.PACK = {
  name: 'Mega Man Star Force',
  pages: [{ id: 'status', label: 'STATUS', short: 'GEO', icon: 'status' }],
  cover: {
    norom: 'Choose your Mega Man Star Force ROM (DS, USA: Pegasus, Leo or Dragon) to begin.',
    badrom: 'That file is not one of the Mega Man Star Force games this page knows (DS, USA: Pegasus, Leo, Dragon).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom or Nintendo. No game files are included: you use your own.',
  setGame: function (g) { G = MMSF.GAMES[g] || null; live = null; return G ? { title: G.title, short: G.short } : null; },
  update: function () { live = readLive(); return live ? 'HP ' + live.hp + ' / ' + live.maxHp : ''; },
  html: function (p) { return !G ? '' : p === 'status' ? statusHtml() : ''; },
  click: function () { return false; }
};
})();
