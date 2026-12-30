(function () {
// Zelda pack (Retro Companions): the pages. GPL-3.0-or-later. First made for the Zelda GBC Companion (apps/zelda-gbc/assets/app.js).
// Three tabs in the Adventurer's Slate layout (pack 0.7): GEAR (item cards and the picked item's detail), ATLAS (an
// illustrated board of the dungeons, with one pinned) and QUESTS (the game's quests as steps). Plain elements, no SVG:
// the hearts, item icons and board are CSS in style.css. What each game keeps in memory, and how it is read, is in
// data.js (ZG); this file only draws it.
'use strict';
var S = window.SHELL, esc = S.esc;
var gameId = 0, G = null, live = null;

// ---------------------------------------------------------------- drawing helpers
function heart(q) { return '<i class="zh"><b class="q' + q + '"></b></i>'; }          // q = quarters filled, 0-4
function hearts(qs, max) { var h = ''; for (var i = 0; i < max; i++) h += heart(Math.max(0, Math.min(4, qs - i * 4))); return '<div class="zhearts">' + h + '</div>'; }
function meter(v, max) { return '<i class="zmeter"><b style="width:' + (max ? Math.round(Math.min(1, v / max) * 100) : 0) + '%"></b></i>'; }
function waiting() { return '<div class="card"><div class="zbig">Waiting for a file</div><div class="dim">Start or continue a game: this page fills in as soon as you are playing.</div></div>'; }
function wrap(h) { return '<div class="zg zg' + gameId + '">' + h + '</div>'; }        // the game's colour (style.css)
function head(t, sub, right) { return '<h3>' + esc(t) + (sub ? ' <em>' + esc(sub) + '</em>' : '') + (right ? '<span class="zr">' + esc(right) + '</span>' : '') + '</h3>'; }
function key(k) { return 'zelda.' + gameId + '.' + k; }                                // a choice kept per game
function pick(k, v) { return v === undefined ? S.store(key(k)) : S.store(key(k), String(v)); }

// The icon for an item, from words in its English name (hand-written). Drawn in style.css; a name with none of the
// words gets the plain gem. Order matters: "Swordsman's Scroll" is a scroll, "Seed Shooter" a bow.
var KINDS = [['scroll', /scroll|book|letter|chart|map|slate|card|plaque|medal|trophy| sea$|realm/i], ['shield', /shield/i],
  ['sword', /sword|blade/i], ['bow', /\bbow\b|arrow|sling|shooter/i], ['bomb', /bomb/i], ['boomerang', /boomerang/i],
  ['hook', /hook|whip|rope|chain/i], ['rod', /\brod\b|wand|cane|staff|pacci/i], ['flame', /lamp|candle|lantern|fire|ember/i],
  ['key', /\bkey\b/i], ['bottle', /bottle|potion|medicine|juice|powder|jar|toadstool|mushroom|satchel|food/i],
  ['note', /ocarina|flute|harp|recorder|song|tune|ballad|mambo|whistle|bell/i], ['feather', /feather|cape/i],
  ['boots', /boots|flippers|suit/i], ['ring', /ring|bracelet|glove|mitts/i], ['tunic', /mail|tunic/i],
  ['tool', /shovel|hammer|raft|ladder|net\b/i]];
function kind(n) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i][1].test(n)) return KINDS[i][0]; return 'gem'; }
function icon(n) { return '<i class="zi zi-' + kind(n) + '"></i>'; }

// dungeons won: the game's own count where it keeps one (L.won), else the ticked rows that count
function won(L) { return L.won != null ? L.won : L.dungeons.filter(function (d, k) { return d.done && !G.dungeons[k][5]; }).length; }
function total() { return G.prizeTotal || G.dungeons.filter(function (d) { return !d[5]; }).length; }
function cleared(L) { return L.dungeons.filter(function (d) { return d.done; }).length; }     // every dungeon, optional ones too
function progress(L) { return cleared(L) + ' of ' + G.dungeons.length + ' cleared · ' + won(L) + ' of ' + total() + ' ' + G.prize.toLowerCase() + 's'; }

// ---------------------------------------------------------------- GEAR
function groups(L) {
  var g = [{ n: 'Items', items: L.items || [] }];
  if (L.keys && L.keys.length) g.push({ n: 'Key items', items: L.keys });
  (L.chips || []).forEach(function (c) { g.push({ n: c.n, items: c.items }); });
  return g;
}
// which button an item is on (B or A), where the game shows the two: "Sword" on B is the Wooden Sword too
function onButton(L, n) {
  if (!L.buttons) return '';
  for (var i = 0; i < 2; i++) { var b = L.buttons[i]; if (b && (n === b || n.slice(-b.length - 1) === ' ' + b)) return i ? 'A' : 'B'; }
  return '';
}
function vitals(L) {
  var money = L.money || { n: 'rupees', v: L.rupees };
  var h = '<div class="card zvit"><div class="zlife">' + (L.life ? '<span class="zbig">' + (L.life.q % 4 ? (L.life.q / 4).toFixed(2).replace(/0$/, '') : String(L.life.q / 4)) + ' / ' + L.life.max + '</span>' +
    '<span class="dim">hearts</span>' : '') + '<span style="margin-left:auto" class="zbig">' + money.v + '</span><span class="dim">' + esc(money.n) + '</span></div>' +
    (L.life ? hearts(L.life.q, L.life.max) : '') +
    (L.bars || []).map(function (b) { return '<div class="zcount"><div class="t"><span>' + esc(b.n) + '</span><b>' + b.v + ' / ' + b.max + '</b></div>' + meter(b.v, b.max) + '</div>'; }).join('');
  if (L.notes && L.notes.length) h += '<div class="znote">' + L.notes.map(esc).join('<br>') + '</div>';
  return h + '</div>';
}
function detail(L, gr, it) {
  var b = onButton(L, it.n), have = gr.items.filter(function (x) { return x.on; }).length;
  var h = '<div class="card zdet"><div class="zdet-h">' + icon(it.n) + '<div><b>' + esc(it.n) + '</b><div>' +
    '<span class="zbadge' + (it.on ? ' on' : '') + '">' + (b ? 'Equipped · ' + b : it.on ? 'In the bag' : 'Not found yet') + '</span></div></div></div>';
  if (it.v) h += '<div class="zrow"><span>' + (/\//.test(it.v) ? 'Carrying' : 'Holds') + '</span><b>' + esc(it.v) + '</b></div>';
  h += '<div class="zrow"><span>' + esc(gr.n) + '</span><b>' + have + ' of ' + gr.items.length + '</b></div>';
  if (L.buttons) h += '<div class="zsub">On the buttons</div><div class="zbtns"><div><i>B</i>' + esc(L.buttons[0] || 'nothing') + '</div><div><i>A</i>' + esc(L.buttons[1] || 'nothing') + '</div></div>';
  return h + '</div>';
}
function gearHtml(L) {
  if (!L || !L.ok) return head('Gear', 'Equipment') + waiting() + tipsHtml();
  var gs = groups(L), sel = (pick('gear') || '').split('.'), sg = +sel[0], si = +sel[1];
  if (!(gs[sg] && gs[sg].items[si])) {                          // nothing picked yet: the first item on a button, else the first in the bag
    sg = 0; si = Math.max(0, gs[0].items.findIndex(function (x) { return onButton(L, x.n); }));
    if (!onButton(L, (gs[0].items[si] || {}).n || '')) si = Math.max(0, gs[0].items.findIndex(function (x) { return x.on; }));
  }
  var h = head('Gear', 'Equipment') + vitals(L);
  gs.forEach(function (gr, g) {
    if (!gr.items.length) return;
    var have = gr.items.filter(function (x) { return x.on; }).length;
    var cards = '<div class="zgear">' + gr.items.map(function (x, i) {
      var b = onButton(L, x.n);
      return '<button class="zgc' + (x.on ? '' : ' off') + (g === sg && i === si ? ' sel' : '') + '" data-zi="' + g + '.' + i + '">' +
        (b ? '<span class="zeq">' + b + '</span>' : '') + icon(x.n) + esc(x.n) + (x.v ? '<small>' + esc(x.v) + '</small>' : '') + '</button>';
    }).join('') + '</div>';
    h += head(gr.n, '', have + ' / ' + gr.items.length) + (g === sg && gr.items[si] ? '<div class="zsplit">' + cards + detail(L, gr, gr.items[si]) + '</div>' : cards);
  });
  return h;
}

// ---------------------------------------------------------------- ATLAS
// The board is an illustration, not the game's map: the dungeons are set out in order along a trail.
var PTS = [[13, 72], [26, 46], [41, 68], [50, 40], [38, 17], [60, 16], [71, 44], [58, 78], [79, 84], [89, 60], [86, 26], [22, 20], [9, 42]];
var TREES = [[8, 52], [12, 57], [62, 56], [66, 60], [92, 40], [30, 86], [34, 82], [74, 22]];
function focus(L) {
  var p = +pick('pin');
  if (pick('pin') != null && pick('pin') !== '' && G.dungeons[p]) return { k: p, why: 'Pinned' };
  if (!L || !L.ok) return { k: 0, why: 'First up' };
  var here = L.dungeons.findIndex(function (d) { return d.here; });
  if (here >= 0) return { k: here, why: 'You are here' };
  var next = L.dungeons.findIndex(function (d, k) { return !d.done && !G.dungeons[k][5]; });
  if (next < 0) next = L.dungeons.findIndex(function (d) { return !d.done; });
  return next >= 0 ? { k: next, why: 'Next up' } : { k: G.dungeons.length - 1, why: 'The last one' };
}
function flagsOf(s) {
  if (!s || G.noFlags) return '';
  return [['Map', s.map], ['Compass', s.compass], [G.beak, s.beak], [G.bossKey, s.bossKey]].filter(function (f) { return f[0]; })
    .map(function (f) { return '<span' + (f[1] ? ' class="on"' : '') + '>' + esc(f[0]) + '</span>'; }).join('') +
    (s.keys == null ? '' : '<span' + (s.keys ? ' class="on"' : '') + '>' + s.keys + ' small key' + (s.keys === 1 ? '' : 's') + '</span>');
}
function board(L, f) {
  var ok = L && L.ok, n = Math.min(G.dungeons.length, PTS.length), h = '<div class="zboard"><i class="zmt a"></i><i class="zmt b"></i><i class="zmt c"></i><i class="zlake"></i>' +
    TREES.map(function (t) { return '<i class="ztree" style="left:' + t[0] + '%;top:' + t[1] + '%"></i>'; }).join('');
  for (var k = 0; k + 1 < n; k++) {                              // the trail: percent of the board's width, 16:10
    var a = PTS[k], b = PTS[k + 1], dx = b[0] - a[0], dy = (b[1] - a[1]) * 0.625;
    h += '<i class="ztrail" style="left:' + a[0] + '%;top:' + a[1] + '%;width:' + Math.hypot(dx, dy).toFixed(1) + '%;transform:rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(1) + 'deg)"></i>';
  }
  for (k = 0; k < n; k++) {
    var s = ok ? L.dungeons[k] : null, d = G.dungeons[k];
    var cls = (s && s.here ? ' here' : s && s.done ? ' done' : '') + (k === f.k ? ' sel' : '');
    var at = 'left:' + PTS[k][0] + '%;top:' + PTS[k][1] + '%';
    h += '<button class="zpin' + cls + '" data-zd="' + k + '" style="' + at + '"><i></i><b>' + esc(String(d[6] || (k + 1)).slice(0, 3)) + '</b></button>' +
      (k === f.k || (s && s.here) ? '<span class="zplab" style="' + at + '">' + esc(d[0]) + '</span>' : '');
  }
  return h + '<span class="zillu">Illustrative map</span></div>';
}
function pinned(L, f) {
  var d = G.dungeons[f.k], s = L && L.ok ? L.dungeons[f.k] : null, fl = flagsOf(s);
  return '<div class="card zpinned"><div class="zsub"><i class="zflag"></i>' + esc(f.why) + '</div><div class="zpt">' + esc(d[0]) + '</div>' +
    (d[1] ? '<div class="zrow"><span>' + esc(G.prize) + '</span><b>' + esc(d[1]) + (s && s.done ? ' ✓' : '') + '</b></div>' : '') +
    (d[2] ? '<div class="zrow"><span>Item</span><b>' + esc(d[2]) + '</b></div>' : '') + (d[3] ? '<div class="zrow"><span>Boss</span><b>' + esc(d[3]) + '</b></div>' : '') +
    (d[4] ? '<div class="zrow"><span>Opened with</span><b>' + esc(d[4]) + '</b></div>' : '') +
    (fl ? '<div class="zflags">' + fl + '</div>' : '') +
    '<div class="zhint">' + (f.why === 'Pinned' ? 'Tap it again to unpin.' : 'Tap a marker to pin it.') + '</div></div>';
}
function atlasHtml(L) {
  var ok = L && L.ok, f = focus(L);
  var h = head('Atlas', ok && L.place ? L.place : G.title, ok ? cleared(L) + ' / ' + G.dungeons.length : '') + '<div class="zatlas">' + board(L, f) + pinned(L, f) + '</div>';
  h += head(G.prize + 's', '', ok ? won(L) + ' / ' + total() : '');
  if (!ok) h += '<div class="dim" style="margin-bottom:8px">Start a file to tick these off as you go.</div>';
  G.dungeons.forEach(function (d, k) {
    var s = ok ? L.dungeons[k] : null, fl = flagsOf(s);
    h += '<div class="card zdun' + (s && s.done ? ' done' : '') + (s && s.here ? ' here' : '') + '"><span class="n' + (String(d[6] || '').length > 2 ? ' l' : '') + '">' + esc(d[6] || (k + 1)) + '</span>' +
      '<b>' + esc(d[0]) + (s && s.here ? ' <span class="dim">(you are here)</span>' : '') + '</b>' +
      '<span class="p">' + (d[1] ? esc(G.prize) + ': ' + esc(d[1]) + (s && s.done ? ' ✓' : '') : '') + '</span>' +
      '<span class="dim">' + [d[2] && 'Item: ' + d[2], d[3] && 'Boss: ' + d[3], d[4] && 'Opened with the ' + d[4]].filter(Boolean).map(esc).join(' · ') + '</span>' +
      (fl ? '<span></span><div class="zflags">' + fl + '</div>' : '') + '</div>';
  });
  if (G.finalNote) h += '<div class="dim">' + esc(G.finalNote) + '</div>';
  return h;
}

// ---------------------------------------------------------------- QUESTS
function cats(L) {
  var ok = L && L.ok, c = [];
  c.push({ id: 'main', n: 'Main Quest', ic: 'Sword', t: 'Main Quest', sub: ok ? progress(L) : 'Every dungeon, in order',
    steps: G.dungeons.map(function (d, k) { var s = ok ? L.dungeons[k] : null; return { n: d[0] + (d[1] ? ' · ' + d[1] : ''), on: s && s.done, cur: s && s.here }; }) });
  if (ok && L.counters && L.counters.length) c.push({ id: 'col', n: 'Collection', ic: 'gem', t: 'Collection', sub: 'Counted from the file', rows: L.counters });
  if (G.trade) {
    var at = ok ? L.trade.at : 0;
    c.push({ id: 'trade', n: 'Trading Sequence', ic: 'bottle', t: 'Trading Sequence', sub: !ok ? 'Item by item' : at ? 'Item ' + at + ' of ' + G.trade.length + (L.trade.away ? ': handed over, the next is on its way' : ' in hand') : 'Not started',
      steps: G.trade.map(function (t, k) { return { n: t, on: k + 1 < at, cur: k + 1 === at }; }) });
  }
  if (ok) {
    var byName = {};
    (L.lists || []).forEach(function (l) {
      var m = /^(.*?): (.*)$/.exec(l.n), name = m ? m[1] : l.n;
      if (!byName[name]) { byName[name] = { id: 'l.' + name, n: name, ic: 'scroll', t: name, secs: [] }; c.push(byName[name]); }
      byName[name].secs.push({ n: m ? m[2] : '', items: l.items });
    });
    c.forEach(function (x) {
      if (!x.secs) return;
      var all = [].concat.apply([], x.secs.map(function (s) { return s.items; })), got = all.filter(function (i) { return i.on; }).length;
      x.sub = got + ' of ' + all.length; x.count = got + '/' + all.length;
    });
  }
  c.push({ id: 'notes', n: 'Field Notes', ic: 'scroll', t: 'Field Notes', sub: 'Tips for this game', notes: (ok && L.notes) || [], tips: G.tips });
  c.forEach(function (x) {
    if (x.steps && ok) x.count = x.steps.filter(function (s) { return s.on; }).length + '/' + x.steps.length;
    if (x.rows) x.count = x.rows.length;
  });
  return c;
}
function step(s) { return '<div class="zstep' + (s.on ? ' on' : '') + (s.cur ? ' cur' : '') + '"><i class="zbox"></i><span>' + esc(s.n) + (s.v ? ' <span class="dim">' + esc(s.v) + '</span>' : '') + '</span></div>'; }
function questDetail(x) {
  var h = '<div class="card zqd"><div class="zqt"><i class="zflag"></i>' + esc(x.t) + '</div><div class="zqsub">' + esc(x.sub || '') + '</div>';
  if (x.steps) h += '<div class="zsub">Steps</div><div class="zsteps' + (x.steps.length > 10 ? ' two' : '') + '">' + x.steps.map(step).join('') + '</div>';
  if (x.rows) h += x.rows.map(function (c) {
    return '<div class="zcount"><div class="t"><span>' + esc(c.n) + '</span><b>' + c.v + ' / ' + c.max + '</b></div>' + meter(c.v, c.max) + (c.note ? '<div class="dim">' + esc(c.note) + '</div>' : '') + '</div>';
  }).join('');
  if (x.secs) x.secs.forEach(function (s) {
    var n = s.items.length;
    h += (s.n ? '<div class="zsub">' + esc(s.n) + '</div>' : '') + '<div class="zsteps' + (n > 10 ? ' two' : '') + '">' + s.items.map(step).join('') + '</div>';
  });
  if (x.notes) h += (x.notes.length ? '<div class="zsub">Right now</div>' + x.notes.map(function (n) { return '<div class="zstep cur"><i class="zflag"></i><span>' + esc(n) + '</span></div>'; }).join('') : '') +
    '<div class="zsub">Tips</div><ul class="ztips">' + x.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  return h + '</div>';
}
function questHtml(L) {
  var c = cats(L), id = pick('quest'), x = c.filter(function (q) { return q.id === id; })[0] || c[0];
  var h = head('Quests', 'Adventure Log') + (L && L.ok ? '' : waiting()) + '<div class="zqs"><div class="zcats">' + c.map(function (q) {
    return '<button class="zcat' + (q === x ? ' sel' : '') + '" data-zq="' + esc(q.id) + '">' + icon(q.ic) + '<span>' + esc(q.n) + '</span>' + (q.count != null ? '<small>' + esc(String(q.count)) + '</small>' : '') + '</button>';
  }).join('') + '</div>' + questDetail(x) + '</div>';
  return h;
}
function tipsHtml() { return '<h3>Tips</h3><ul class="ztips">' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }

window.PACK = {
  name: 'Zelda',
  pages: [{ id: 'status', label: 'GEAR', short: 'GEAR', icon: 'items' }, { id: 'dun', label: 'ATLAS', short: 'MAP', icon: 'map' },
    { id: 'quest', label: 'QUESTS', short: 'QST', icon: 'list' }],
  cover: {
    norom: "Choose your Zelda ROM to begin: The Legend of Zelda or Zelda II (NES), A Link to the Past (SNES or GBA), The Minish Cap (GBA), Link's Awakening (Game Boy), Link's Awakening DX, Oracle of Ages or Oracle of Seasons (Game Boy Color), Phantom Hourglass or Spirit Tracks (DS). USA versions.",
    badrom: 'That file is not one of the Zeldas this pack reads (USA versions; USA/Europe for Link\'s Awakening DX).'
  },
  disclaimer: 'Fan-made and not affiliated with Nintendo. No game files are included: you use your own.',
  setGame: function (g) {
    gameId = g; G = ZG.GAMES[g] || null; live = null;
    return G ? { title: G.title, short: G.short } : null;
  },
  update: function () {
    if (!G) return '';
    try { live = G.read(); } catch (e) { live = null; }
    return live && live.ok && live.place ? live.place : '';
  },
  html: function (p) {
    if (!G) return '';
    return wrap(p === 'status' ? gearHtml(live) : p === 'dun' ? atlasHtml(live) : p === 'quest' ? questHtml(live) : '');
  },
  click: function (p, e) {
    var t = e.target.closest('[data-zi]');
    if (t) { pick('gear', t.dataset.zi); return true; }
    t = e.target.closest('[data-zd]');
    if (t) { pick('pin', pick('pin') === t.dataset.zd ? '' : t.dataset.zd); return true; }
    t = e.target.closest('[data-zq]');
    if (t) { pick('quest', t.dataset.zq); return true; }
    return false;
  }
};
})();
