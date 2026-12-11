(function () {
// The Golden Sun pack: the DJINN, MAP and HELP pages, laid out like the Mega Man X pack's. GPL-3.0-or-later.
// Game facts are in data.js (GS). The shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
// Nothing is read from the game's memory yet (see packs/gs/RAM.md): every page is a checklist you tick by hand, kept per game.
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store, ticked = S.ticked, tickBtn = S.tickBtn, count = S.count;
var G = null, openPlace = -1;
var showWhere = store('gs-showwhere') === '1', showBoss = store('gs-showboss') === '1';
var EL = GS.ELEMENTS, ABBR = ['Ve', 'Me', 'Ma', 'Ju'];

function done(k) { return ticked('m' + (k + 1)); }
function nextPlace() { for (var k = 0; k < G.places.length; k++) if (!done(k)) return k; return -1; }
function dkey(e) { return 'd' + e + '.'; }                       // Djinn tick keys: d0.1 is the first Venus Djinni
function have(e) { return count(dkey(e), G.djinn[EL[e]].length) + (G.transfer && ticked('tr') ? 7 : 0); }
function costText(c) { return c ? c.map(function (n, e) { return n ? n + ' ' + ABBR[e] : ''; }).filter(Boolean).join(' + ') : '?'; }
function affordable(c) { return !!c && c.every(function (n, e) { return have(e) >= n; }); }

function head() {
  var h = '';
  if (!G.playable) h += '<div class="warn">' + esc(G.system) + ' games need the base app\'s ' + esc(G.system) + ' core, which is not built yet. This is a preview of the page.</div>';
  return h;
}

// ---------------------------------------------------------------- DJINN: party, Djinn by element, summons, field Psynergy
function djinnHtml() {
  var h = head(), total = 0, all = 0;
  h += '<div class="warn">Live reading is not wired up yet: tap to tick what you have. Ticks are kept for each game.</div>';
  EL.forEach(function (n, e) { total += count(dkey(e), G.djinn[n].length); all += G.djinn[n].length; });
  h += '<div class="card"><div class="top"><b>Djinn ' + total + ' / ' + all + '</b><span>' + EL.map(function (n, e) { return ABBR[e] + ' ' + count(dkey(e), G.djinn[n].length); }).join(' &middot; ') + '</span></div>' +
    '<i class="meter"><b style="width:' + (all ? Math.round(total * 100 / all) : 0) + '%"></b></i></div>';
  if (G.transfer) h += '<div class="row">' + tickBtn('tr', 'GOLDEN SUN DJINN') + '</div><div class="dim">' + esc(G.transfer) + ' Tick to count them (7 of each element) for summons.</div>';
  EL.forEach(function (n, e) {
    var list = G.djinn[n], key = dkey(e);
    h += '<h3><span class="el el-' + n + '"></span>' + n + ' ' + count(key, list.length) + ' / ' + list.length + '</h3><div class="ticks">';
    list.forEach(function (d, i) { h += tickBtn(key + (i + 1), d[0]); });
    h += '</div>';
    if (showWhere) h += '<ul class="where">' + list.map(function (d, i) { return '<li>' + (ticked(key + (i + 1)) ? '✓ ' : '') + '<b>' + esc(d[0]) + '</b>: ' + esc(d[1]) + '</li>'; }).join('') + '</ul>';
  });
  h += '<div class="row" style="margin-top:8px"><button id="showwhere"' + (showWhere ? ' class="on">HIDE WHERE THEY ARE' : '>SHOW WHERE THEY ARE') + '</button></div>';

  h += '<h3>Summons</h3><div class="ticks">';
  var tablets = [];
  G.summons.forEach(function (s, k) {
    if (/^Tablet/.test(s[2])) { tablets.push([s, k]); return; }
    h += '<span class="pill' + (affordable(s[1]) ? ' on' : '') + '">' + esc(s[0]) + (s[1] ? ' <small>' + costText(s[1]) + '</small>' : '') + '</span>';
  });
  h += '</div><div class="dim">Lit when you have enough Djinn of each element to call it (all on standby).</div>';
  if (tablets.length) {
    h += '<h3>Summon tablets ' + count('s', tablets.length) + ' / ' + tablets.length + '</h3><div class="ticks">';
    tablets.forEach(function (t, j) { h += tickBtn('s' + (j + 1), t[0][0]); });
    h += '</div><ul class="where">' + tablets.map(function (t, j) {
      var s = t[0], ok = ticked('s' + (j + 1)) && affordable(s[1]);
      return '<li>' + (ok ? '✓ ' : '') + '<b>' + esc(s[0]) + '</b> (' + costText(s[1]) + '): ' + esc(s[2].replace(/^Tablet:? ?/, '') || 'found as a tablet') + '</li>';
    }).join('') + '</ul>';
  }
  if (G.summonNote) h += '<div class="dim">' + esc(G.summonNote) + '</div>';

  h += '<h3>Party ' + count('c', G.party.length) + ' / ' + G.party.length + '</h3><div class="ticks">';
  G.party.forEach(function (c, k) { h += tickBtn('c' + (k + 1), c[0]); });
  h += '</div><div class="dim">' + G.party.map(function (c) { return esc(c[0]) + ' (' + esc(c[1]) + '): ' + esc(c[2]); }).join(' &middot; ') + '</div>';

  h += '<h3>Field Psynergy ' + count('p', G.psy.length) + ' / ' + G.psy.length + '</h3>';
  G.psy.forEach(function (p, k) {
    var on = ticked('p' + (k + 1));
    h += '<div class="wrow' + (on ? '' : ' off') + '">' + tickBtn('p' + (k + 1), p[0]) + '<em>' + esc(p[1]) + ' &middot; ' + esc(p[2]) + '</em></div>';
  });
  return h;
}

// ---------------------------------------------------------------- MAP: the story path, place by place
function mapHtml() {
  var h = head(), pl = G.places;
  var nd = 0; pl.forEach(function (x, k) { if (done(k)) nd++; });
  var nx = nextPlace();
  h += '<h3>Story path ' + nd + ' / ' + pl.length + ' done</h3><div class="list">';
  pl.forEach(function (x, k) {
    var d = done(k), here = k === nx, things = x[2];
    h += '<button data-place="' + k + '"' + (d ? ' class="on"' : '') + '>' + (d ? '✓ ' : '') + (here ? '▶ ' : '') + esc(x[0]) + (here ? ' (next)' : '') +
      '<small>' + (x[3] ? 'Boss: ' + esc(x[3]) : 'No boss') + (things.length ? ' &middot; ' + things.length + ' to get' : '') + '</small></button>';
    if (openPlace === k) {
      h += '<div class="card"><div class="dim">' + esc(x[1]) + '</div><div class="row" style="margin-top:6px">' + tickBtn('m' + (k + 1), d ? 'DONE' : 'MARK AS DONE') + '</div>';
      if (things.length) h += '<div class="dim">Here:</div><ul>' + things.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
      h += '</div>';
    }
  });
  h += '</div>';
  if (!G.checked) h += '<div class="dim">Written from general knowledge of the game and the Golden Sun wiki; not yet checked in play.</div>';
  return h;
}

// ---------------------------------------------------------------- HELP: boss tips (hidden until asked for), missables, tips
function helpHtml() {
  var h = head() + '<h3>Bosses</h3>';
  if (!showBoss) h += '<div class="dim">Hidden in case you want to work them out.</div><div class="row"><button id="showboss">SHOW BOSS TIPS</button></div>';
  else {
    h += '<div class="weak">' + G.bosses.map(function (b) { return '<span>' + esc(b[0]) + '<br><small class="dim">' + esc(b[1]) + '</small></span><em>' + esc(b[2]) + '</em>'; }).join('') + '</div>';
    h += '<div class="row" style="margin-top:8px"><button id="showboss" class="on">HIDE BOSS TIPS</button></div>';
  }
  if (G.missables.length) h += '<h3>Don\'t miss</h3><ul>' + G.missables.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  if (G.tips.length) h += '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  return h;
}

window.PACK = {
  name: 'GS Companion',
  pages: [{ id: 'djinn', label: 'DJINN', short: 'DJ' }, { id: 'map', label: 'MAP' }, { id: 'help', label: 'HELP' }],
  cover: {
    norom: 'Choose your Golden Sun, The Lost Age (GBA) or Dark Dawn (DS) ROM to begin.',
    badrom: 'That file is not Golden Sun, Golden Sun: The Lost Age or Golden Sun: Dark Dawn.'
  },
  disclaimer: 'Fan-made and not affiliated with Camelot or Nintendo. No game files are included: you use your own.',
  setGame: function (g) { G = GS.GAMES[g] || null; openPlace = -1; return G ? { title: G.title, short: G.short } : null; },
  update: function () { var k = G ? nextPlace() : -1; return k >= 0 ? G.places[k][0] : ''; },   // the title bar shows the next story place
  html: function (pg) { return pg === 'djinn' ? djinnHtml() : pg === 'map' ? mapHtml() : pg === 'help' ? helpHtml() : ''; },
  click: function (pg, e) {
    if (pg === 'map') {
      var b = e.target.closest('[data-place]');
      if (!b) return false;
      var k = +b.getAttribute('data-place');
      openPlace = openPlace === k ? -1 : k;
      return true;
    }
    if (pg === 'djinn' && e.target.id === 'showwhere') { showWhere = !showWhere; store('gs-showwhere', showWhere ? '1' : '0'); return true; }
    if (pg === 'help' && e.target.id === 'showboss') { showBoss = !showBoss; store('gs-showboss', showBoss ? '1' : '0'); return true; }
    return false;
  }
};
})();
