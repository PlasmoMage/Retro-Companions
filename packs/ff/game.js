(function () {
// The Final Fantasy pack: the PARTY, MAP and HELP pages, laid out like the Mega Man X pack's. GPL-3.0-or-later.
// Game facts are in data.js (FF). The shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
// Games with a reader in live.js (RAM.md) show the party, gil and what else is read on PARTY. The rest is a checklist
// you tick by hand, kept per game.
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store, ticked = S.ticked, tickBtn = S.tickBtn, count = S.count;
var G = null, gid = 0, part = 0, openPlace = -1, live = null;
var showBoss = store('ff-showboss') === '1';

function P() { return G.parts[part]; }
function pre() { return 'p' + part + '.'; }                     // tick keys of this part (Dawn of Souls has two games in one)
function done(k) { return ticked(pre() + 'm' + (k + 1)); }
function nextPlace() { var pl = P().places; for (var k = 0; k < pl.length; k++) if (!done(k)) return k; return -1; }

function partBar() {
  if (G.parts.length < 2) return '';
  return '<div class="row">' + G.parts.map(function (x, k) {
    return '<button data-part="' + k + '"' + (k === part ? ' class="on"' : '') + '>' + esc(G.partNames[k]) + '</button>';
  }).join('') + '</div>';
}
function head() { return partBar(); }

// ---------------------------------------------------------------- PARTY: who has joined, and the game's collections
function partyHtml() {
  var p = P(), h = head(), k, L = live && live.ok ? live : null;
  if (L && L.part != null && L.part !== part) h += '<div class="warn">The game running is ' + esc(G.partNames[L.part]) + ': pick it above to see its party.</div>';
  else if (FF.LIVE[gid]) h += L ? liveHtml(L) : '<div class="warn">Start or continue a game: the party and gil fill in from the game. The lists below are ticked by hand.</div>';
  else h += '<div class="warn">Live reading is not wired up yet: tap to tick what you have. Ticks are kept for each game.</div>';
  h += '<h3>Party ' + count(pre() + 'c', p.party.length) + ' / ' + p.party.length + '</h3><div class="ticks">';
  for (k = 0; k < p.party.length; k++) h += tickBtn(pre() + 'c' + (k + 1), p.party[k][0]);
  h += '</div>';
  var notes = p.party.filter(function (c) { return c[1]; }).map(function (c) { return esc(c[0]) + ': ' + esc(c[1]); });
  if (notes.length) h += '<div class="dim">' + notes.join(' &middot; ') + '</div>';
  p.collect.forEach(function (c, j) {
    var key = pre() + 'k' + j + '.';
    var got = L && L.collect && L.collect[c.name];              // read from the game: shown, not ticked
    if (got) {
      var n = c.items.filter(function (x, i) { return got[i]; }).length;
      h += '<h3>' + esc(c.name) + ' ' + n + ' / ' + c.items.length + ' <small class="dim">from the game</small></h3><div class="ticks">' +
        c.items.map(function (x, i) { return '<button' + (got[i] ? ' class="on"' : '') + '>' + esc(x) + '</button>'; }).join('') + '</div>' +
        (c.note ? '<div class="dim">' + esc(c.note) + '</div>' : '');
      return;
    }
    h += '<h3>' + esc(c.name) + ' ' + count(key, c.items.length) + ' / ' + c.items.length + '</h3><div class="ticks">';
    c.items.forEach(function (x, i) { h += tickBtn(key + (i + 1), x); });
    h += '</div>' + (c.note ? '<div class="dim">' + esc(c.note) + '</div>' : '');
  });
  return h;
}

function liveHtml(L) {
  var h = '<h3>' + esc(L.title || 'Party now') + ' <small class="dim">from the game</small></h3>';
  L.party.forEach(function (c) {
    h += '<div class="card"><b>' + esc(c.n) + '</b>' + (c.job ? ' <span class="dim">' + esc(c.job) + '</span>' : '') +
      (c.lv != null ? '<span style="float:right">Lv ' + c.lv + '</span>' : '') + (c.hp != null ? '<div class="dim">HP ' + c.hp + (c.maxHp != null ? ' / ' + c.maxHp : '') + (c.maxMp ? ' &middot; MP ' + c.mp + ' / ' + c.maxMp : '') + '</div>' : '') + '</div>';
  });
  var more = (L.kinds != null ? [L.kinds + (L.kinds === 1 ? ' kind' : ' kinds') + ' of item in the bag'] : [])
    .concat((L.counts || []).map(function (x) { return esc(x[0]) + ' ' + x[1] + (x[2] ? ' / ' + x[2] : ''); }));
  if (L.gil != null) h += '<div class="card"><b>' + L.gil + '</b> ' + esc(L.money || 'gil') + (more.length ? ' <span class="dim">&middot; ' + more.join(' &middot; ') + '</span>' : '') + '</div>';
  else if (more.length) h += '<div class="card dim">' + more.join(' &middot; ') + '</div>';
  (L.lists || []).forEach(function (l) {
    h += '<h3>' + esc(l.n) + ' <small class="dim">from the game</small></h3><div class="ticks">' +
      l.items.map(function (x) { return '<button' + (x.on ? ' class="on"' : '') + '>' + esc(x.n) + '</button>'; }).join('') + '</div>';
  });
  return h;
}

// ---------------------------------------------------------------- MAP: the story path, place by place
function mapHtml() {
  var p = P(), h = head(), pl = p.places;
  if (!pl.length) return h + '<h3>Story path</h3><div class="dim">The story path for this game is not written up yet.</div>';
  var nd = 0; pl.forEach(function (x, k) { if (done(k)) nd++; });
  var nx = nextPlace();
  h += '<h3>Story path ' + nd + ' / ' + pl.length + ' done</h3><div class="list">';
  pl.forEach(function (x, k) {
    var d = done(k), here = k === nx, things = x[2];
    h += '<button data-place="' + k + '"' + (d ? ' class="on"' : '') + '>' + (d ? '✓ ' : '') + (here ? '▶ ' : '') + esc(x[0]) + (here ? ' (next)' : '') +
      '<small>' + (x[3] ? 'Boss: ' + esc(x[3]) : 'No boss') + (things.length ? ' &middot; ' + things.length + ' to get' : '') + '</small></button>';
    if (openPlace === k) {
      h += '<div class="card"><div class="dim">' + esc(x[1]) + '</div><div class="row" style="margin-top:6px">' + tickBtn(pre() + 'm' + (k + 1), d ? 'DONE' : 'MARK AS DONE') + '</div>';
      if (things.length) h += '<div class="dim">Here:</div><ul>' + things.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
      h += '</div>';
    }
  });
  h += '</div>';
  if (!G.checked) h += '<div class="dim">Written from general knowledge of the game; not yet checked in play.</div>';
  return h;
}

// ---------------------------------------------------------------- HELP: boss tips (hidden until asked for), missables, tips
function helpHtml() {
  var p = P(), h = head();
  if (p.bosses.length) {
    h += '<h3>Bosses</h3>';
    if (!showBoss) h += '<div class="dim">Hidden in case you want to work them out.</div><div class="row"><button id="showboss">SHOW BOSS TIPS</button></div>';
    else {
      h += '<div class="weak">' + p.bosses.map(function (b) { return '<span>' + esc(b[0]) + '<br><small class="dim">' + esc(b[1]) + '</small></span><em>' + esc(b[2]) + '</em>'; }).join('') + '</div>';
      h += '<div class="row" style="margin-top:8px"><button id="showboss" class="on">HIDE BOSS TIPS</button></div>';
    }
  }
  if (p.missables.length) h += '<h3>Don\'t miss</h3><ul>' + p.missables.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  if (p.tips.length) h += '<h3>Tips</h3><ul>' + p.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  return h;
}

window.PACK = {
  name: 'FF Companion',
  pages: [{ id: 'party', label: 'PARTY', short: 'PTY' }, { id: 'map', label: 'MAP' }, { id: 'help', label: 'HELP' }],
  cover: {
    norom: 'Choose your Final Fantasy ROM to begin: II, III or Mystic Quest (SNES), Final Fantasy (NES), or Dawn of Souls, IV, V, VI or Tactics Advance (GBA). USA versions.',
    badrom: 'That file is not one of the nine Final Fantasy games this app plays (USA versions).'
  },
  disclaimer: 'Fan-made and not affiliated with Square Enix or Nintendo. No game files are included: you use your own.',
  setGame: function (g) {
    G = FF.GAMES[g] || null; gid = g; openPlace = -1; live = null;
    part = G ? Math.min(+(store('ff-part' + g) || 0), G.parts.length - 1) : 0;
    return G ? { title: G.title, short: G.short } : null;
  },
  update: function () {                                          // the title bar shows the next story place
    if (FF.LIVE[gid]) { try { live = FF.LIVE[gid](); } catch (e) { live = null; } }
    var k = G ? nextPlace() : -1;
    return k >= 0 ? (G.parts.length > 1 ? G.partNames[part] + ' · ' : '') + P().places[k][0] : '';
  },
  html: function (pg) { return pg === 'party' ? partyHtml() : pg === 'map' ? mapHtml() : pg === 'help' ? helpHtml() : ''; },
  click: function (pg, e) {
    var b = e.target.closest('[data-part]');
    if (b) { part = +b.getAttribute('data-part'); store('ff-part' + gid, String(part)); openPlace = -1; return true; }
    if (pg === 'map') {
      b = e.target.closest('[data-place]');
      if (!b) return false;
      var k = +b.getAttribute('data-place');
      openPlace = openPlace === k ? -1 : k;
      return true;
    }
    if (pg === 'help' && e.target.id === 'showboss') { showBoss = !showBoss; store('ff-showboss', showBoss ? '1' : '0'); return true; }
    return false;
  }
};
})();
