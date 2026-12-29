(function () {
// The Metroid Checklists pack, in the Exploration Atlas layout (after the user's concept image). Every game here is a
// checklist game ("system": "checklist"): no ROM, nothing read live; everything is ticked by hand. GPL-3.0-or-later.
// - ATLAS: the game's areas as a route of nodes, in the order data.js lists them; tap one for its card and tick it
//   reached.
// - SCANS (Prime, Prime 2, Prime 3, Prime Remastered): a count of the scans you have logged in each logbook category,
//   kept by you (+1 / -1).
// - The game's set of twelve or nine (ARTIFACTS, KEYS, CELLS, E.M.M.I.) as a grid of marks, with a card for the picked one.
// - LOG: every other list, by category, with its count and "mark next".
// The lists are in data.js (MTCL); tick keys are as before (section key + number), so earlier ticks carry over.
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store;
var gid = 0, G = null, sel = 0, art = 0, grp = 0;

// per game: the section shown as a grid of marks (its key and tab label), and the logbook categories it counts
var SET = { 1: ['c', 'ARTIFACTS', 'ARTIFACT OF '], 8: ['c', 'ARTIFACTS', 'ARTIFACT OF '], 2: ['t', 'KEYS', 'SKY TEMPLE KEY '],
  3: ['z', 'CELLS', 'ENERGY CELL '], 7: ['m', 'E.M.M.I.', ''], 9: ['k', 'KEYS', 'TELEPORTER KEY '] };
var SCANS = { 1: ['Pirate Data', 'Chozo Lore', 'Creatures', 'Research', 'Artifacts'], 8: ['Pirate Data', 'Chozo Lore', 'Creatures', 'Research', 'Artifacts'],
  2: ['Lore', 'Creatures', 'Research', 'Other'], 3: ['Lore', 'Creatures', 'Research', 'Other'] };
// simple marks for the grid, drawn in CSS (not the games' symbols)
var MARKS = ['y', 'dot', 'dots3', 'arc', 'bars', 'dia', 'tri', 'dots2', 'arc2', 'dots5', 'ring', 'chev'];

function sec(k) { return G.sections.filter(function (s) { return s.key === k; })[0]; }
function hatch() { return '<i class="xhatch"></i>'; }
function head(t, extra) { return '<div class="xhead"><b>' + esc(t) + '</b>' + hatch() + (extra ? '<span class="xr">' + extra + '</span>' : '') + '</div>'; }

// ------------------------------------------------------------------ ATLAS
function atlas() {
  var a = sec('a'); if (!a) return '';
  var n = a.items.length, cols = 3, pos = [];
  for (var i = 0; i < n; i++) { var r = Math.floor(i / cols), c = i % cols; if (r % 2) c = cols - 1 - c; pos.push([44 + c * 88, 30 + r * 66]); }
  sel = Math.min(sel, n - 1);
  var h = '<div class="card xatlas"><div class="xmap" style="height:' + (pos[n - 1][1] + 32) + 'px">';
  for (i = 1; i < n; i++) {
    var dx = pos[i][0] - pos[i - 1][0], dy = pos[i][1] - pos[i - 1][1];
    h += '<i class="xlink" style="left:' + pos[i - 1][0] + 'px;top:' + (pos[i - 1][1] - 1) + 'px;width:' + Math.round(Math.sqrt(dx * dx + dy * dy)) +
      'px;transform:rotate(' + Math.round(Math.atan2(dy, dx) * 180 / Math.PI) + 'deg)"></i><i class="xdot" style="left:' + (pos[i - 1][0] + dx / 2) + 'px;top:' + (pos[i - 1][1] + dy / 2) + 'px"></i>';
  }
  a.items.forEach(function (x, k) {
    h += '<button data-sel="' + k + '" class="xnode' + (k === sel ? ' on' : '') + (S.ticked('a' + (k + 1)) ? ' got' : '') + '" style="left:' + pos[k][0] + 'px;top:' + pos[k][1] + 'px">' + esc(x) + '</button>';
  });
  var got = S.ticked('a' + (sel + 1));
  h += '</div><div class="xcard"><div class="xtag">' + esc(a.items[sel].toUpperCase()) + '</div>' +
    '<div class="xstat"><i class="xflag' + (got ? ' on' : '') + '"></i><b>' + (got ? 'REACHED' : 'NOT YET') + '</b></div>' +
    S.tickBtn('a' + (sel + 1), got ? 'Reached' : 'Mark reached') + '<div class="xr2">' + S.count('a', n) + ' / ' + n + ' ' + esc(a.name.toLowerCase()) + ' reached</div></div></div>';
  return h;
}

// ------------------------------------------------------------------ SCANS (counts kept by you)
function scans() {
  var cats = SCANS[gid]; if (!cats) return '';
  grp = Math.min(grp, cats.length - 1);
  var v = function (k) { return +(store('mtcl-scan-' + gid + '-' + k) || 0); }, tot = 0;
  cats.forEach(function (c, k) { tot += v(k); });
  var h = '<div class="card xscan"><div class="xcats">';
  cats.forEach(function (c, k) { h += '<button data-grp="' + k + '" class="xcat' + (k === grp ? ' on' : '') + '"><i class="xmk xmk-' + MARKS[k * 3 % 12] + '"></i>' + esc(c.toUpperCase()) + '<b>' + v(k) + '</b></button>'; });
  h += '</div><div class="xcard"><small>SCANS RECORDED</small><div class="xbig">' + (v(grp) < 10 ? '0' : '') + v(grp) + '</div><div class="xr2">' + esc(cats[grp]) + '</div>' +
    '<button data-scan="1" class="xrec"><i class="xbox"></i>RECORD NEXT SCAN</button><button data-scan="-1" class="xless">One fewer</button></div></div>';
  return h + '<div class="dim">Your own count of the scans in your logbook: ' + tot + ' in all. The game keeps the real one on its logbook screen.</div>';
}

// ------------------------------------------------------------------ the set (artefacts, keys, cells, E.M.M.I.)
function set() {
  var st = SET[gid], s = st && sec(st[0]); if (!s) return '';
  var n = s.items.length; art = Math.min(art, n - 1);
  var h = '<div class="card xset"><div class="xgrid">';
  s.items.forEach(function (x, k) {
    h += '<button data-art="' + k + '" class="xart' + (S.ticked(s.key + (k + 1)) ? ' got' : '') + (k === art ? ' on' : '') + '"><i class="xmk xmk-' + MARKS[k % 12] + '"></i></button>';
  });
  var got = S.ticked(s.key + (art + 1)), name = /^\d+$/.test(s.items[art]) ? st[2] + s.items[art] : (st[2] + s.items[art]).toUpperCase();
  h += '</div><div class="xcard"><div class="xtag">' + S.count(s.key, n) + ' / ' + n + ' RECOVERED</div>' +
    '<div class="xpick"><i class="xmk xmk-' + MARKS[art % 12] + (got ? ' on' : '') + '"></i><b>' + esc(name) + '</b></div>' +
    S.tickBtn(s.key + (art + 1), got ? '\u2713 ACQUIRED' : 'MARK ACQUIRED') + '</div></div>';
  return h + '<div class="dim">' + esc(s.name) + ', ticked by hand. The marks are drawn for this page, not taken from the game.</div>';
}

// ------------------------------------------------------------------ LOG: every other list
function log() {
  var st = SET[gid], list = G.sections.filter(function (s) { return s.key !== 'a' && !(st && s.key === st[0]); });
  if (!list.length) return G.note ? '<div class="dim">' + esc(G.note) + '</div>' : '';
  var lg = Math.min(+(store('mtcl-log-' + gid) || 0), list.length - 1), s = list[lg], n = s.items.length, c = S.count(s.key, n), next = -1;
  for (var k = 0; k < n; k++) if (!S.ticked(s.key + (k + 1))) { next = k; break; }
  var h = '<div class="card xscan"><div class="xcats">';
  list.forEach(function (x, i) { h += '<button data-log="' + i + '" class="xcat' + (i === lg ? ' on' : '') + '">' + esc(x.name.toUpperCase()) + '<b>' + S.count(x.key, x.items.length) + '</b></button>'; });
  h += '</div><div class="xcard"><small>' + esc(s.name.toUpperCase()) + '</small><div class="xbig">' + (c < 10 ? '0' : '') + c + ' / ' + (n < 10 ? '0' : '') + n + '</div>' +
    (next >= 0 ? S.tickBtn(s.key + (next + 1), 'Mark next: ' + s.items[next]) : '<div class="xr2">All done.</div>') + '</div></div>';
  h += '<h3>' + esc(s.name) + '</h3><div class="ticks">';
  s.items.forEach(function (x, k) { h += S.tickBtn(s.key + (k + 1), x); });
  h += '</div>';
  if (G.note) h += '<div class="dim">' + esc(G.note) + '</div>';
  return h;
}

window.PACK = {
  name: 'Metroid Checklists',
  pages: [{ id: 'list', label: 'ATLAS', short: 'MAP', icon: 'map' }, { id: 'scan', label: 'SCANS', short: 'SCAN' },
    { id: 'set', label: 'ARTIFACTS', short: 'SET' }, { id: 'log', label: 'LOG', short: 'LOG', icon: 'list' }],
  cover: { norom: 'These games need no ROM: open one from the library\u2019s checklists.', badrom: 'This pack has no ROM games.' },
  disclaimer: 'Fan-made and not affiliated with Nintendo. No game files are included.',
  setGame: function (g) {
    gid = g; G = MTCL.GAMES[g] || null; sel = +(store('mtcl-sel-' + g) || 0); art = 0; grp = 0;
    if (!G) return null;
    var st = SET[g];
    return { title: G.title, short: G.short, rail: true, mood: 'atlas',
      tabs: { scan: SCANS[g] ? 'SCANS' : '', set: st ? { label: st[1], short: st[1].length > 6 ? 'SET' : st[1] } : '' } };
  },
  update: function () { var a = G && sec('a'); return a && a.items[sel] ? a.items[sel] : ''; },
  html: function (p) {
    if (!G) return '';
    return '<div class="xg">' + (p === 'list' ? atlas() : p === 'scan' ? scans() : p === 'set' ? set() : p === 'log' ? log() : '') + '</div>';
  },
  click: function (p, e) {
    var b = e.target.closest('[data-sel]');
    if (b) { sel = +b.getAttribute('data-sel'); store('mtcl-sel-' + gid, String(sel)); return true; }
    b = e.target.closest('[data-art]');
    if (b) { art = +b.getAttribute('data-art'); return true; }
    b = e.target.closest('[data-grp]');
    if (b) { grp = +b.getAttribute('data-grp'); return true; }
    b = e.target.closest('[data-log]');
    if (b) { store('mtcl-log-' + gid, b.getAttribute('data-log')); return true; }
    b = e.target.closest('[data-scan]');
    if (b) { var k = 'mtcl-scan-' + gid + '-' + grp; store(k, String(Math.max(0, +(store(k) || 0) + +b.getAttribute('data-scan')))); return true; }
    return false;
  }
};
})();
