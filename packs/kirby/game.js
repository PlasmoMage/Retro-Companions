(function () {
// Kirby pack (Kirby Companion): the pages. GPL-3.0-or-later. STATUS reads Kirby's Dream Land 3 live (data.js, KB);
// CHECKLIST is ticked by hand for every game (the games this pack cannot read yet keep their progress there).
'use strict';
var S = window.SHELL, esc = S.esc;
var G = null, live = null;

function pill(on, n) { return '<span class="kpill' + (on ? ' on' : '') + '">' + esc(n) + '</span>'; }
function meter(v, max) { return '<i class="kmeter"><b style="width:' + (max ? Math.round(Math.min(1, v / max) * 100) : 0) + '%"></b></i>'; }
function waiting() { return '<div class="card"><div class="kbig">Waiting for Kirby</div><div class="dim">Open a file and start playing: this page fills in as soon as a file is open.</div></div>'; }
function handOnly() {
  return '<div class="card"><div class="kbig">' + esc(G.title) + '</div><div class="dim">This game is not read live yet: keep track of it on the CHECKLIST page, which remembers your ticks.</div></div>' + tipsHtml();
}
function tipsHtml() { return '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }

function nidlHtml(L) {
  var h = '<div class="card"><div class="klife"><span class="dim">FILE ' + L.file + '</span><span class="kbig">' + L.pct + ' %</span></div>' +
    '<div class="kcount"><div class="t"><span>Stages cleared</span><b>' + L.cleared + ' / ' + L.all + '</b></div>' + meter(L.cleared, L.all) + '</div>' +
    '<div class="kcount"><div class="t"><span>Extra game</span><b>' + L.xpct + ' %</b></div>' + (L.xcleared ? meter(L.xcleared, L.all) : '') + '</div></div>';
  L.levels.forEach(function (v, i) {
    var got = v.stages.filter(function (s) { return s.n; }).length, xg = v.stages.filter(function (s) { return s.x; }).length;
    h += '<h3>' + (i + 1) + ' ' + esc(v.name) + ' <span class="kr">' + got + ' / ' + v.stages.length + '</span></h3>';
    h += '<div class="kchips">' + v.stages.map(function (s, k) { return pill(s.n, 'Stage ' + (k + 1)); }).join('') + '</div>';
    if (xg) h += '<div class="kchips">' + v.stages.map(function (s, k) { return pill(s.x, 'Extra ' + (k + 1)); }).join('') + '</div>';
  });
  return h + '<div class="dim">Read from the open file\'s save, which the game writes each time Kirby is back in a hub.</div>';
}
function k64Html(L) {
  var h = '<div class="card"><div class="klife"><span class="dim">FILE ' + L.file + '</span><span class="kbig">' + L.pct + ' %</span></div>' +
    '<div class="kcount"><div class="t"><span>Crystal Shards in stages</span><b>' + L.got + ' / ' + L.all + '</b></div>' + meter(L.got, L.all) + '</div>' +
    '<div class="kcount"><div class="t"><span>Level reached</span><b>' + L.level + '</b></div></div></div>';
  L.levels.forEach(function (v, i) {
    var n = v.stages.reduce(function (a, b) { return a + b; }, 0);
    h += '<h3>' + (i + 1) + ' ' + esc(v.name) + ' <span class="kr">' + (v.open ? n + ' / ' + v.stages.length * 3 : 'not reached yet') + '</span></h3>';
    if (v.open) h += '<div class="kchips">' + v.stages.map(function (c, k) { return pill(c === 3, 'Stage ' + (k + 1) + ': ' + c + ' / 3'); }).join('') + '</div>';
  });
  return h + '<div class="dim">Read from the open file\'s save, as the game last wrote it.</div>';
}
function statusHtml(L) {
  if (!G.live) return handOnly();
  if (!L || !L.ok) return waiting();
  if (L.nidl) return nidlHtml(L);
  if (L.k64) return k64Html(L);
  var h = '<div class="card"><div class="klife"><span class="dim">FILE</span><span class="kbig">' + L.pct + ' %</span></div>' +
    '<div class="kcount"><div class="t"><span>Heart Stars</span><b>' + L.hearts + ' / 30</b></div>' + meter(L.hearts, 30) + '</div>' +
    '<div class="kcount"><div class="t"><span>Levels open</span><b>' + L.open + ' / 6</b></div></div></div>';
  L.levels.forEach(function (v, i) {
    var got = v.hearts ? v.hearts.filter(Boolean).length : 0;
    h += '<h3>' + (i + 1) + ' ' + esc(v.name) + ' <span class="kr">' + (!v.open ? 'not open yet' : v.hearts ? got + ' / 6' : 'open') + '</span></h3>';
    if (v.hearts) h += '<div class="kchips">' + v.hearts.map(function (x, s) { return pill(x, 'Stage ' + (s + 1)); }).join('') + '</div>';
    if (v.beaten) h += '<div class="dim">' + esc(v.boss) + ' beaten.</div>';
  });
  return h + '<div class="dim">Read from the open file. Bosses count as beaten once the next level is open.</div>';
}
function ticks(title, key, list) {
  var h = '<h3>' + esc(title) + ' <span class="kr">' + S.count(key, list.length) + ' / ' + list.length + '</span></h3><div class="ticks">';
  list.forEach(function (x, k) { h += S.tickBtn(key + (k + 1), x); });
  return h + '</div>';
}
function listHtml() {
  var h = '<div class="dim">Tick these as you go.</div>';
  G.lists.forEach(function (x) { h += ticks(x[0], x[1], x[2]); });
  return h + (G.live ? tipsHtml() : '');
}

window.PACK = {
  name: 'Kirby',
  pages: [{ id: 'status', label: 'STATUS', short: 'ST' }, { id: 'list', label: 'CHECKLIST', short: 'LIST', icon: 'list' }],
  cover: {
    norom: "Choose your Kirby ROM to begin: Kirby's Adventure (NES), Kirby's Dream Land or Kirby's Dream Land 2 (Game Boy), Kirby Super Star or Kirby's Dream Land 3 (SNES), Kirby: Nightmare in Dream Land or Kirby & The Amazing Mirror (GBA), Kirby 64: The Crystal Shards (N64), Canvas Curse, Squeak Squad, Super Star Ultra or Mass Attack (DS). USA versions.",
    badrom: 'That file is not one of the Kirby games this pack knows (USA versions).'
  },
  disclaimer: 'Fan-made and not affiliated with Nintendo or HAL Laboratory. No game files are included: you use your own.',
  setGame: function (g) {
    G = KB.GAMES[g] || null; live = null;
    return G ? { title: G.title, short: G.short } : null;
  },
  update: function () {
    if (!G || !G.read) return '';
    try { live = G.read(); } catch (e) { live = null; }
    return '';
  },
  html: function (p) {
    if (!G) return '';
    return '<div class="kg">' + (p === 'status' ? statusHtml(live) : p === 'list' ? listHtml() : '') + '</div>';
  },
  click: function () { return false; }
};
})();
