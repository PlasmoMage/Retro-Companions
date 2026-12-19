(function () {
// The Mega Man ZX pack (Mega Man ZX and ZX Advent, DS, USA): the STATUS page. GPL-3.0-or-later.
// What each game keeps where is in data.js (MMZX); the shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
'use strict';
var S = window.SHELL, esc = S.esc, mem = S.mem;
var G = null, live = null;

// ---------------------------------------------------------------- live reading
// Each game's addresses but play time lie within 0x100 bytes: read that span and the play time once per update.
function span(R) {
  var a = [];
  Object.keys(R).forEach(function (k) { if (k !== 'time') a.push(R[k], R[k] + 4); });
  var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a);
  return [lo, hi - lo];
}
function readLive() {
  var R = G && G.ram;
  if (!R) return null;
  if (!G.span) G.span = span(R);
  var lo = G.span[0], b = mem(lo, G.span[1]), t = mem(R.time, 4);
  if (b.length < G.span[1] || t.length < 4) return null;
  var u8 = function (a) { return b[a - lo]; };
  var u32 = function (a) { return (b[a - lo] | b[a - lo + 1] << 8 | b[a - lo + 2] << 16) + b[a - lo + 3] * 16777216; };
  var L = { life: u8(R.life), maxLife: u8(R.maxLife), lives: u8(R.lives), crystals: u32(R.crystals),
    time: (t[0] | t[1] << 8 | t[2] << 16) + t[3] * 16777216 };
  if (R.tankBits !== undefined) {
    var bits = u8(R.tankBits);
    L.tanks = [0, 1, 2, 3].map(function (k) { return bits & 1 << k ? Math.min(32, u8(R.tanks + k)) : -1; });
  }
  if (R.model !== undefined) L.model = u8(R.model);
  return L;
}

function meter(cur, max) { var pct = max ? Math.max(0, Math.min(100, Math.round(cur * 100 / max))) : 0; return '<i class="meter"><b style="width:' + pct + '%"></b></i>'; }
function clock(f) {
  var s = Math.floor(f / 60), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h + ':' + (m < 10 ? '0' : '') + m + '\'' + (s % 60 < 10 ? '0' : '') + s % 60;
}
function model(v) { return v === G.human ? 'None' : G.models[v >> 1] || '?'; }

// ---------------------------------------------------------------- STATUS
function statusHtml() {
  var L = live, h = '';
  if (!L) return '<div class="dim">Waiting for the game...</div>';
  var max = L.maxLife || 16;
  h += '<div class="card"><div class="top"><b>Life ' + L.life + ' / ' + max + '</b><span>Lives \u00d7' + L.lives + '</span></div>' +
    meter(L.life, max) + '</div>';
  h += '<div class="zstats">' +
    (L.model !== undefined ? '<div><em>Biometal</em><b class="model">' + esc(model(L.model)) + '</b></div>' : '') +
    '<div><em>E-Crystals</em><b>' + L.crystals + '</b></div>' +
    '<div><em>Play time</em><b>' + clock(L.time) + '</b></div></div>';
  if (L.tanks) {
    h += '<h3>Sub Tanks</h3>';
    if (!L.tanks.some(function (t) { return t >= 0; })) h += '<div class="dim">None found yet.</div>';
    else h += L.tanks.map(function (t, i) {
      if (t < 0) return '<div class="wrow off"><span>Sub Tank ' + (i + 1) + '</span><em>not yet</em></div>';
      return '<div class="wrow"><span>Sub Tank ' + (i + 1) + '</span>' + meter(t, 32) + '</div>';
    }).join('');
  }
  if (G.notYet) h += '<h3>Not read yet</h3><div class="dim">' + esc(G.notYet) + '</div>';
  return h;
}

window.PACK = {
  name: 'Mega Man ZX',
  pages: [{ id: 'status', label: 'STATUS', short: 'ZX', icon: 'status' }],
  cover: {
    norom: 'Choose your Mega Man ZX ROM (DS, USA: ZX or ZX Advent) to begin.',
    badrom: 'That file is not one of the Mega Man ZX games this page knows (DS, USA: ZX, ZX Advent).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom or Nintendo. No game files are included: you use your own.',
  setGame: function (g) { G = MMZX.GAMES[g] || null; live = null; return G ? { title: G.title, short: G.short } : null; },
  update: function () { live = readLive(); return live ? 'Life ' + live.life + ' / ' + (live.maxLife || 16) : ''; },
  html: function (p) { return !G ? '' : p === 'status' ? statusHtml() : ''; },
  click: function () { return false; }
};
})();
