(function () {
// The Mega Man Legends pack (Legends 1 and 2 and The Misadventures of Tron Bonne, PS1, USA; Mega Man 64, N64, USA): the
// STATUS page.
// GPL-3.0-or-later. What the game keeps where is in data.js (MML); the shell (assets/shell.js) does everything else; see
// docs/TEMPLATE.md.
'use strict';
var S = window.SHELL, esc = S.esc, mem = S.mem;
var G = null, live = null;

// Little-endian on the PS1; big-endian on the N64 (ram.be).
function u16(a) { var b = mem(a, 2); if (b.length < 2) return undefined; return G.ram.be ? b[0] << 8 | b[1] : b[0] | b[1] << 8; }
function u32(a) {
  var b = mem(a, 4); if (b.length < 4) return undefined;
  return G.ram.be ? b[0] * 16777216 + (b[1] << 16 | b[2] << 8 | b[3]) : (b[0] | b[1] << 8 | b[2] << 16) + b[3] * 16777216;
}

// What a game doesn't keep plainly (data.js leaves it out) stays undefined here and off the page.
function readLive() {
  var R = G && G.ram;
  if (!R) return null;
  var t = u32(R.time);
  if (t === undefined) return null;
  var L = { time: t };
  if (R.life !== undefined) L.life = u16(R.life);
  if (R.maxLife !== undefined) L.maxLife = u16(R.maxLife);
  if (R.zenny !== undefined) { var z = u32(R.zenny); L.zenny = z === undefined ? undefined : z * R.zennyScale; }
  return L;
}

function meter(cur, max) {                                   // segmented, as packs/mm draws it (the shared part of style.css)
  var n = 16, on = max ? Math.round(Math.max(0, Math.min(cur, max)) * n / max) : 0, h = '<i class="sbbar life">';
  for (var i = 0; i < n; i++) h += '<b' + (i < on ? ' class="on"' : '') + '></b>';
  return h + '</i>';
}
function clock(n) {
  var s = Math.floor(n / G.ram.fps), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h + ':' + (m < 10 ? '0' : '') + m + ':' + (s % 60 < 10 ? '0' : '') + s % 60;
}
function money(z) { return String(z).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

function statusHtml() {
  var L = live, h = '';
  if (!G.ram) return '<div class="card"><div class="top"><b>' + esc(G.title) + '</b></div></div>' +
    '<h3>Not read yet</h3><div class="dim">' + esc(G.notYet) + '</div>';
  if (!L) return '<div class="dim">Waiting for the game...</div>';
  h += '<div class="sbstrip">' + esc(G.title) + '</div>';
  if (L.life !== undefined) h += '<div class="sblife"><b>LIFE ' + L.life + (L.maxLife !== undefined ? ' / ' + L.maxLife : '') + '</b>' + (L.maxLife !== undefined ? meter(L.life, L.maxLife) : '') + '</div>';
  h += '<div class="mlstats">' +
    (L.zenny !== undefined ? '<div><em>Zenny</em><b class="z">' + money(L.zenny) + '</b></div>' : '') +
    '<div><em>Play time</em><b>' + clock(L.time) + '</b></div></div>';
  if (G.notYet) h += '<h3>Not read yet</h3><div class="dim">' + esc(G.notYet) + '</div>';
  return h;
}

window.PACK = {
  name: 'Mega Man Legends',
  pages: [{ id: 'status', label: 'STATUS', short: 'DIG', icon: 'status' }],
  cover: {
    norom: 'Choose your Mega Man Legends game (PS1, USA: Legends, Legends 2 or The Misadventures of Tron Bonne; N64, USA: Mega Man 64) to begin.',
    badrom: 'That game is not one of those this page knows (PS1, USA: Mega Man Legends 1 and 2, Tron Bonne; N64, USA: Mega Man 64).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom, Sony or Nintendo. No game files are included: you use your own.',
  setGame: function (g) { G = MML.GAMES[g] || null; live = null; return G ? { title: G.title, short: G.short } : null; },
  update: function () {
    live = readLive();
    return !live ? '' : live.life === undefined ? clock(live.time) : 'Life ' + live.life + (live.maxLife !== undefined ? ' / ' + live.maxLife : '');
  },
  html: function (p) { return !G ? '' : p === 'status' ? statusHtml() : ''; },
  click: function () { return false; }
};
})();
