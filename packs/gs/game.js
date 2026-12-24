(function () {
// The Golden Sun pack: the DJINN, MAP and HELP pages, laid out like the Mega Man X pack's. GPL-3.0-or-later.
// Game facts are in data.js (GS). The shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
// While a game runs, the pages read it (addresses in packs/gs/RAM.md): Djinn and whether each is set, the party, field
// Psynergy items, summon tablets (The Lost Age), and enemy HP in battle (the GBA games). The story path ticks itself where
// something read from the game shows you got that far; anything else is ticked by hand, kept per game.
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store, ticked = S.ticked, tickBtn = S.tickBtn, count = S.count;
var G = null, openPlace = -1, L = null;
var showWhere = store('gs-showwhere') === '1', showBoss = store('gs-showboss') === '1';
var EL = GS.ELEMENTS, ABBR = ['Ve', 'Me', 'Ma', 'Ju'];

// ---------------------------------------------------------------- reading the game
function bytes(o, n) { var m = S.mem(o, n); return m.length < n ? null : m; }
function u16(m, o) { return m[o] | m[o + 1] << 8; }
function u32(m, o) { return (m[o] | m[o + 1] << 8 | m[o + 2] << 16 | m[o + 3] << 24) >>> 0; }

// One read per tick into L, or null when no game (or no save file) is running:
//   L.party[slot] = { name, lv, hp, hpMax, pp, ppMax, joined, items: {id: 1}, psy: {id: 1} }
//   L.own[e][bit], L.set[e][bit]  Djinn owned, and set (not on standby); bits as G.djinnBit gives them
//   L.tablets[k]  summon tablets (The Lost Age); L.foes [{ name, hp, hpMax }] in battle (GBA)
function readGba(R) {
  var head = bytes(0x8000, 1), fl = bytes(R.flags, 0x40), mp = bytes(R.map, 2), ch = bytes(R.chars, 8 * 0x14C);
  if (!head || !fl || !mp || !ch || !head[0] || !u16(mp, 0)) return null;
  var r = { party: [], own: [], set: [], foes: [] };
  for (var e = 0; e < 4; e++) { r.own.push([]); r.set.push([]); }
  for (var c = 0; c < 8; c++) {
    var o = c * 0x14C, name = '';
    for (var k = 0; k < 15 && ch[o + k]; k++) name += String.fromCharCode(ch[o + k]);
    var p = { name: name, lv: ch[o + 0x0F], hpMax: u16(ch, o + 0x34), ppMax: u16(ch, o + 0x36), hp: u16(ch, o + 0x38), pp: u16(ch, o + 0x3A),
      joined: !!(fl[0] & 1 << c), items: {}, psy: {} };
    for (k = 0; k < 15; k++) { var it = u16(ch, o + 0xD8 + k * 2); if (it) p.items[it & 0x1FF] = 1; }
    for (k = 0; k < 32; k++) { var ps = u32(ch, o + 0x58 + k * 4); if (ps) p.psy[ps & 0x3FF] = 1; }
    if (p.joined) for (e = 0; e < 4; e++) {
      var sb = u32(ch, o + 0x108 + e * 4);
      for (k = 0; k < 20; k++) if (sb & 1 << k) r.set[e][k] = true;
    }
    r.party.push(p);
  }
  // Djinn owned: story flags 0x30 + element * 20 + the Djinni's bit
  for (e = 0; e < 4; e++) for (k = 0; k < 20; k++) { var f = 0x30 + e * 20 + k; if (fl[f >> 3] & 1 << (f & 7)) r.own[e][k] = true; }
  if (R.tablets) {
    var sm = bytes(R.summons, 4);
    r.tablets = []; for (k = 0; k < 13; k++) r.tablets.push(!!(sm && u32(sm, 0) & 1 << (R.tablets + k)));
  }
  if (u16(mp, 0) === 0x1FE) {                      // the battle "map"
    var fo = bytes(R.foes, 6 * 0x14C);
    for (c = 0; fo && c < 6; c++) {
      o = c * 0x14C; name = '';
      for (k = 0; k < 15 && fo[o + k]; k++) name += String.fromCharCode(fo[o + k]);
      if (name && u16(fo, o + 0x34)) r.foes.push({ name: name, hp: u16(fo, o + 0x38), hpMax: u16(fo, o + 0x34) });
    }
  }
  return r;
}
function readDs(R) {
  var ch = bytes(R.chars, 8 * 0x15C), pl = bytes(R.party, 8);
  if (!ch || !pl || !ch[0] || !ch[0x28]) return null;
  var r = { party: [], own: [], set: [], foes: [] }, inParty = {};
  for (var e = 0; e < 4; e++) { r.own.push([]); r.set.push([]); }
  for (var k = 0; k < 8 && pl[k] < 8; k++) inParty[pl[k]] = true;           // the party's order, 0xFF after the last
  for (var c = 0; c < 8; c++) {
    var o = c * 0x15C, name = '';
    for (k = 0; k < 16 && u16(ch, o + k * 2); k++) name += String.fromCharCode(u16(ch, o + k * 2));
    var p = { name: name, lv: ch[o + 0x28], hpMax: u16(ch, o + 0x4E), ppMax: u16(ch, o + 0x50), hp: u16(ch, o + 0x52), pp: u16(ch, o + 0x54),
      joined: !!inParty[c], items: {}, psy: {} };
    for (k = 0; k < 15; k++) { var it = u16(ch, o + 0xB0 + k * 2); if (it) p.items[it & 0x1FF] = 1; }
    if (p.joined) for (k = 0; k < Math.min(ch[o + 0xE0], 12); k++) {    // Djinn: number (element * 32 + id), +0x80 when set
      var d = ch[o + 0xD4 + k], el = (d & 0x7F) >> 5;
      r.own[el][d & 0x1F] = true; if (d & 0x80) r.set[el][d & 0x1F] = true;
    }
    r.party.push(p);
  }
  return r;
}
function readLive() { return !G || !G.live ? null : G.live.sys === 'nds' ? readDs(G.live) : readGba(G.live); }

// What the party holds or knows, for a psy entry's { i: item } or { p: Psynergy } (joined characters only)
function hasRead(rd) {
  if (!L || !rd) return false;
  return L.party.some(function (p) { return p.joined && (rd.i !== undefined ? p.items[rd.i] : p.psy[rd.p]); });
}
function djOwn(e, i) { var b = G.djinnBit(e, i); return L ? !!L.own[e][b] : ticked(dkey(e) + (i + 1)); }
function djSet(e, i) { var b = G.djinnBit(e, i); return !!(L && L.set[e][b]); }
function haveDjinn(e) { var n = 0; G.djinn[EL[e]].forEach(function (d, i) { if (djOwn(e, i)) n++; }); return n; }
// Djinn not set (on standby or recovering): what summons are called with. Without a game, all ticked ones count.
function standby(e) { var n = 0; G.djinn[EL[e]].forEach(function (d, i) { if (djOwn(e, i) && !(L && djSet(e, i))) n++; }); return n; }
function joined(k) { return L ? L.party[G.party[k][3]].joined : ticked('c' + (k + 1)); }
function psyHave(k) { var p = G.psy[k]; return L && p[3] ? hasRead(p[3]) : ticked('p' + (k + 1)); }

// ---------------------------------------------------------------- the story path: ticked by hand, or seen in the game
// A place counts as done when you tick it, or when something there (a Djinni, a Psynergy item, someone joining, a
// summon tablet) is read from the game; a party member joining or a Psynergy item also marks every earlier place on
// the main path, as the story can only have got there through them. The last place on the path (the final boss) is only
// ever ticked by hand: its Djinni or chest can be had before the end.
function thingSeen(t) {
  if (!L) return null;                                        // null: not something read (or no game)
  var j = /^(.+?) joins?\b/.exec(t);
  if (j) {
    var names = j[1].split(/,\s*|\s+and\s+/), any = false;
    names.forEach(function (n) { G.party.forEach(function (c, k) { if (c[0] === n && joined(k)) any = true; }); });
    return { seen: any, story: true };
  }
  for (var k = 0; k < G.psy.length; k++) {
    var p = G.psy[k];
    if (p[3] && (t === p[0] || t.indexOf(p[0] + ' ') === 0)) return { seen: hasRead(p[3]), story: true };
  }
  var tb = /^(\w+) tablet/.exec(t);
  if (tb && L.tablets) {
    var n = 0;
    for (k = 0; k < G.summons.length; k++) if (/^Tablet/.test(G.summons[k][2])) { if (G.summons[k][0] === tb[1]) return { seen: !!L.tablets[n], story: false }; n++; }
  }
  var w = /^(\w+)/.exec(t);
  for (var e = 0; w && e < 4; e++) {
    var list = G.djinn[EL[e]];
    for (var i = 0; i < list.length; i++) if (list[i][0] === w[1]) return { seen: djOwn(e, i), story: false };
  }
  return null;
}
var autoDone = [];                                            // per place: true when read from the game
function workOutStory() {
  autoDone = G.places.map(function () { return false; });
  if (!L) return;
  var last = -1, fin = -1;
  G.places.forEach(function (x, k) { if (!/optional/i.test(x[0])) fin = k; });
  G.places.forEach(function (x, k) {
    if (k === fin) return;
    x[2].forEach(function (t) {
      var s = thingSeen(t);
      if (s && s.seen) { autoDone[k] = true; if (s.story && !/optional/i.test(x[0])) last = Math.max(last, k); }
    });
  });
  for (var k = 0; k < last; k++) if (!/optional/i.test(G.places[k][0])) autoDone[k] = true;
}
function done(k) { return autoDone[k] || ticked('m' + (k + 1)); }
function nextPlace() { for (var k = 0; k < G.places.length; k++) if (!done(k) && !/optional/i.test(G.places[k][0])) return k; return -1; }
function dkey(e) { return 'd' + e + '.'; }                       // Djinn tick keys: d0.1 is the first Venus Djinni
function costText(c) { return c ? c.map(function (n, e) { return n ? n + ' ' + ABBR[e] : ''; }).filter(Boolean).join(' + ') : '?'; }
function affordable(c) { return !!c && c.every(function (n, e) { return standby(e) >= n; }); }

function head() {
  var h = '';
  if (!G.playable) h += '<div class="warn">' + esc(G.system) + ' games need the base app\'s ' + esc(G.system) + ' core, which is not built yet. This is a preview of the page.</div>';
  return h;
}
function bar(v, max) { return '<i class="meter"><b style="width:' + (max ? Math.min(100, Math.round(v * 100 / max)) : 0) + '%"></b></i>'; }

// ---------------------------------------------------------------- DJINN: battle, party, Djinn by element, summons, Psynergy
function djinnHtml() {
  var h = head(), total = 0, all = 0;
  if (L && L.foes.length) {
    h += '<h3>Battle</h3>';
    L.foes.forEach(function (f) { h += '<div class="card"><div class="top"><b>' + esc(f.name) + '</b><span>' + f.hp + ' / ' + f.hpMax + ' HP</span></div>' + bar(f.hp, f.hpMax) + '</div>'; });
  }
  if (!L) h += '<div class="dim">No game is running: tap to tick what you have. Ticks are kept for each game, and the game\'s own memory takes over while it runs.</div>';
  EL.forEach(function (n, e) { total += haveDjinn(e); all += G.djinn[n].length; });
  h += '<div class="card"><div class="top"><b>Djinn ' + total + ' / ' + all + '</b><span>' + EL.map(function (n, e) { return ABBR[e] + ' ' + haveDjinn(e); }).join(' &middot; ') + '</span></div>' +
    bar(total, all) + (L ? '<div class="dim">On standby: ' + EL.map(function (n, e) { return ABBR[e] + ' ' + standby(e); }).join(' &middot; ') + '</div>' : '') + '</div>';
  EL.forEach(function (n, e) {
    var list = G.djinn[n], key = dkey(e);
    h += '<h3><span class="el el-' + n + '"></span>' + n + ' ' + haveDjinn(e) + ' / ' + list.length + '</h3><div class="ticks">';
    list.forEach(function (d, i) {
      if (!L) { h += tickBtn(key + (i + 1), d[0]); return; }
      var own = djOwn(e, i);
      h += '<span class="pill' + (own ? ' on' : '') + '">' + esc(d[0]) + (own && !djSet(e, i) ? ' <small>standby</small>' : '') + '</span>';
    });
    h += '</div>';
    if (showWhere) h += '<ul class="where">' + list.map(function (d, i) { return '<li>' + (djOwn(e, i) ? '✓ ' : '') + '<b>' + esc(d[0]) + '</b>: ' + esc(d[1]) + '</li>'; }).join('') + '</ul>';
  });
  h += '<div class="row" style="margin-top:8px"><button id="showwhere"' + (showWhere ? ' class="on">HIDE WHERE THEY ARE' : '>SHOW WHERE THEY ARE') + '</button></div>';

  h += '<h3>Summons</h3><div class="ticks">';
  var tablets = [];
  G.summons.forEach(function (s, k) {
    if (/^Tablet/.test(s[2])) { tablets.push([s, k]); return; }
    h += '<span class="pill' + (affordable(s[1]) ? ' on' : '') + '">' + esc(s[0]) + (s[1] ? ' <small>' + costText(s[1]) + '</small>' : '') + '</span>';
  });
  h += '</div><div class="dim">Lit when enough Djinn of each element are on standby to call it' + (L ? ' (Djinn still recovering after a summon count too)' : '') + '.</div>';
  if (tablets.length) {
    var tab = function (j) { return L && L.tablets ? !!L.tablets[j] : ticked('s' + (j + 1)); };
    var nt = 0; tablets.forEach(function (t, j) { if (tab(j)) nt++; });
    h += '<h3>Summon tablets ' + nt + ' / ' + tablets.length + '</h3><div class="ticks">';
    tablets.forEach(function (t, j) { h += L && L.tablets ? '<span class="pill' + (tab(j) ? ' on' : '') + '">' + esc(t[0][0]) + '</span>' : tickBtn('s' + (j + 1), t[0][0]); });
    h += '</div><ul class="where">' + tablets.map(function (t, j) {
      var s = t[0], ok = tab(j) && affordable(s[1]);
      return '<li>' + (ok ? '✓ ' : '') + '<b>' + esc(s[0]) + '</b> (' + costText(s[1]) + '): ' + esc(s[2].replace(/^Tablet:? ?/, '') || 'found as a tablet') + '</li>';
    }).join('') + '</ul>';
  }
  if (G.summonNote) h += '<div class="dim">' + esc(G.summonNote) + '</div>';

  var nj = 0; G.party.forEach(function (c, k) { if (joined(k)) nj++; });
  h += '<h3>Party ' + nj + ' / ' + G.party.length + '</h3>';
  if (L) {
    G.party.forEach(function (c, k) {
      var p = L.party[c[3]];
      if (!p.joined) { h += '<div class="wrow off"><span class="pill">' + esc(c[0]) + '</span><em>' + esc(c[1]) + ' &middot; joins: ' + esc(c[2]) + '</em></div>'; return; }
      h += '<div class="card"><div class="top"><b><span class="el el-' + c[1] + '"></span>' + esc(p.name || c[0]) + '</b><span>Lv ' + p.lv + ' &middot; HP ' + p.hp + '/' + p.hpMax + ' &middot; PP ' + p.pp + '/' + p.ppMax + '</span></div>' + bar(p.hp, p.hpMax) + '</div>';
    });
  } else {
    h += '<div class="ticks">';
    G.party.forEach(function (c, k) { h += tickBtn('c' + (k + 1), c[0]); });
    h += '</div><div class="dim">' + G.party.map(function (c) { return esc(c[0]) + ' (' + esc(c[1]) + '): ' + esc(c[2]); }).join(' &middot; ') + '</div>';
  }

  var np = 0; G.psy.forEach(function (p, k) { if (psyHave(k)) np++; });
  h += '<h3>Field Psynergy ' + np + ' / ' + G.psy.length + '</h3>';
  G.psy.forEach(function (p, k) {
    var on = psyHave(k), btn = L && p[3] ? '<span class="pill' + (on ? ' on' : '') + '">' + esc(p[0]) + '</span>' : tickBtn('p' + (k + 1), p[0]);
    h += '<div class="wrow' + (on ? '' : ' off') + '">' + btn + '<em>' + esc(p[1]) + ' &middot; ' + esc(p[2]) + '</em></div>';
  });
  if (L && G.psy.some(function (p) { return !p[3]; })) h += '<div class="dim">Items with a button aren\'t read from the game yet: tick them by hand.</div>';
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
      h += '<div class="card"><div class="dim">' + esc(x[1]) + '</div><div class="row" style="margin-top:6px">' +
        (autoDone[k] ? '<span class="pill on">DONE (read from the game)</span>' : tickBtn('m' + (k + 1), d ? 'DONE' : 'MARK AS DONE')) + '</div>';
      if (things.length) h += '<div class="dim">Here:</div><ul>' + things.map(function (t) { var s = thingSeen(t); return '<li>' + (s && s.seen ? '✓ ' : '') + esc(t) + '</li>'; }).join('') + '</ul>';
      h += '</div>';
    }
  });
  h += '</div>';
  h += '<div class="dim">' + (L ? 'Places tick themselves from the Djinn, Psynergy items, summon tablets and party read from the game; tick the rest by hand.' : 'Tick places by hand, or start the game: places then tick themselves from what is read from it.') + '</div>';
  if (!G.checked) h += '<div class="dim">The story text is written from general knowledge of the game and the Golden Sun wiki.</div>';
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
  setGame: function (g) { G = GS.GAMES[g] || null; openPlace = -1; L = null; autoDone = []; return G ? { title: G.title, short: G.short } : null; },
  update: function () {                                                  // the title bar shows the next story place
    if (!G) return '';
    L = readLive(); workOutStory();
    var k = nextPlace(); return k >= 0 ? G.places[k][0] : '';
  },
  html: function (pg) { if (G && !autoDone.length) workOutStory(); return pg === 'djinn' ? djinnHtml() : pg === 'map' ? mapHtml() : pg === 'help' ? helpHtml() : ''; },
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
