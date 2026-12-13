(function () {
// The Crash pack (Crash Bandicoot, Crash Bandicoot 2: Cortex Strikes Back, Crash Bandicoot 3: Warped; PS1, USA): the HERE and LEVELS pages, read live from the
// game. GPL-3.0-or-later. Addresses and level lists are in data.js (CRASH).
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store;
var G = null, live = null, open = -1, hideDone = store('hidedone') === '1';
var UNIT = 0x100;

// ---------------------------------------------------------------- reading memory
function u32(o) { var m = S.mem(o, 4); return m.length < 4 ? 0 : (m[0] | m[1] << 8 | m[2] << 16 | m[3] << 24) >>> 0; }
function bits(o, n) { var m = S.mem(o, n); return m.length < n ? new Uint8Array(n) : m; }   // a little-endian bitfield
function bit(b, k) { return k >= 0 && (k >> 3) < b.length && !!(b[k >> 3] & (1 << (k & 7))); }
function count(b) { var c = 0; for (var i = 0; i < b.length; i++) for (var v = b[i]; v; v &= v - 1) c++; return c; }
function fixed(v) { return v % UNIT === 0 && v <= 99 * UNIT ? v / UNIT : -1; }   // the games' x << 8 counters

function readLive() {
  if (!G) return null;
  var L = { here: -1, bad: false };
  if (G.kind === 1) {
    L.state = u32(G.state); L.unlocked = u32(G.unlocked);
    if (L.state === G.onTitle || L.unlocked === 0) return null;          // title screen, or no game started
    L.lid = u32(G.lid); L.pool1 = bits(G.pool1, 4); L.pool2 = bits(G.pool2, 4);
    L.lives = fixed(u32(G.lives)); L.masks = fixed(u32(G.masks)); L.fruit = fixed(u32(G.fruit));
    L.here = levelIndex(L.lid);
    L.boxes = L.state === G.playing && L.here >= 0 ? fixed(u32(G.boxes)) : -1;
    // in a level, the Crash object holds the live counters (the globals catch up when the level ends)
    var p = u32(G.crash);
    if (L.state === G.playing && L.here >= 0 && p >= 0x80000000 && p < 0x801ffe00) {
      var f = function (n) { return fixed(u32(p - 0x80000000 + G.crashFields + 4 * n)); };
      var lv = f(1), fr = f(0), tok = [f(6), f(7), f(8)];
      if (lv >= 0 && fr >= 0 && fr < 100 && tok.every(function (t) { return t >= 0 && t <= 3; })) {
        L.lives = lv; L.fruit = fr; L.tokens = { Cortex: tok[0], Brio: tok[1], Tawna: tok[2] };
      }
    }
    if (L.lives < 0 || L.masks < 0 || L.fruit < 0 || L.unlocked > 60) L.bad = true;
  } else if (G.kind === 2) {
    var lv2 = u32(G.level);
    L.lid = lv2 >>> 8;
    if (L.lid === G.titleLid || lv2 === 0) return null;
    L.gems = bits(G.gems, 8); L.crystals = bits(G.crystals, 8);
    L.lives = fixed(u32(G.lives)); L.masks = -2; L.fruit = fixed(u32(G.fruit));   // -2: the game keeps no mask count here
    L.here = levelIndex(L.lid);
    L.boxes = L.here >= 0 ? fixed(u32(G.boxes)) : -1;
    if ((lv2 & 0xff) || L.lives < 0 || L.fruit < 0 || count(L.gems) > G.max.gems || count(L.crystals) > G.max.crystals) L.bad = true;
  } else {
    var lv3 = u32(G.level);
    L.lid = lv3 >>> 8;
    if (L.lid === G.titleLid || L.lid === G.introLid || lv3 === 0) return null;
    L.state = u32(G.state);
    L.gems = bits(G.gems, 8); L.crystals = bits(G.crystals, 6); L.done = bits(G.completed, 8);
    L.sapphire = bits(G.sapphire, 8); L.gold = bits(G.gold, 8); L.powers = u32(G.powers);
    L.lives = fixed(u32(G.lives)); L.masks = fixed(u32(G.masks)); L.fruit = fixed(u32(G.fruit));
    L.here = levelIndex(L.lid);
    if (L.lives < 0 || L.masks < 0 || L.fruit < 0 || count(L.gems) > G.max.gems || count(L.crystals) > G.max.crystals) L.bad = true;
  }
  return L;
}
function levelIndex(lid) { for (var i = 0; i < G.levels.length; i++) if (G.levels[i][1] === lid) return i; return -1; }

// ---------------------------------------------------------------- one level
// { name, got: [[label, done, note]], needs: [text], done, line }
function gemBit1(node) { return node <= 30 ? [1, node] : node === 40 ? [2, 8] : node === 50 ? [2, 18] : null; }
function hasGem1(node) { var g = gemBit1(node); return !!g && bit(g[0] === 1 ? live.pool1 : live.pool2, g[1]); }
function hasColour1(c) { return bit(live.pool1, G.colours[c]); }
function hasColour3(c) { return bit(live.gems, G.colours[c]); }
function relic(lid) {
  var s = bit(live.sapphire, lid), g = bit(live.gold, lid);
  return s && g ? 'Platinum' : g ? 'Gold' : s ? 'Sapphire' : '';
}

function level1(i) {
  var d = G.levels[i], o = { i: i, name: d[0], got: [], needs: [], node: d[2] };
  o.locked = d[3] !== 'secret' && d[2] > live.unlocked;
  if (d[4]) {
    var has = hasGem1(d[2]);
    o.got.push([d[4] === 'clear' ? 'Clear gem: every box (' + d[6] + ')' : d[4] + ' gem: every box (' + d[6] + ')', has, d[4] === 'clear' ? '' : 'gem-' + d[4]]);
    d[5].forEach(function (c) { o.needs.push([c + ' gem path holds boxes', hasColour1(c)]); });
  }
  G.keys.forEach(function (k) { if (k[2] === d[0]) o.got.push([k[0] + ' (Cortex bonus): opens ' + k[1], bit(live.pool2, k[3])]); });
  if (d[7].length) o.bonus = d[7];
  o.done = o.got.length ? o.got.every(function (x) { return x[1]; }) : d[2] < live.unlocked;   // a boss: passed on the map
  o.line = o.got.length ? o.got.filter(function (x) { return x[1]; }).length + '/' + o.got.length : d[3] === 'boss' ? 'boss' : '';
  return o;
}
function level3(i) {
  var d = G.levels[i], o = { i: i, name: d[0], got: [], needs: [], lid: d[1] };
  if (d[4] === 'boss') {
    var p = -1; G.powerList.forEach(function (x, k) { if (x[1] === d[0]) p = k; });
    o.got.push(['Beaten', bit(live.done, d[1])]);
    if (p >= 0) o.got.push(['Power: ' + G.powerList[p][0], !!(live.powers & (1 << p))]);
  } else {
    if (d[4] === 'level') o.got.push(['Crystal', bit(live.crystals, d[1])]);
    o.got.push([d[4] === 'exit' && d[0] === 'Eggipus Rex' ? 'Clear gem: finish the level' : 'Clear gem: every box', bit(live.gems, d[1])]);
    if (d[5] === 1) {
      var k = G.pathGemBits[d[1]];
      o.got.push([d[0] === 'Future Frenzy' ? 'Second clear gem (secret entrance)' : 'Second clear gem (gem path)', k === undefined ? null : bit(live.gems, k)]);
    }
    if (d[5] === 2) o.got.push(['Second clear gem: first place in the race', null]);
    if (d[7]) o.got.push([d[7] + ' gem', hasColour3(d[7]), 'gem-' + d[7]]);
    var r = relic(d[1]);
    o.got.push(['Relic (time trial)' + (r ? ': ' + r : ''), r ? true : false, r ? 'relic-' + r : '']);
    if (d[4] !== 'exit') d[6].forEach(function (c) { o.needs.push([c + ' gem for the gem path', hasColour3(c)]); });
    d[8].forEach(function (c) { o.needs.push([c + ' gem path holds boxes', hasColour3(c)]); });
    if (d[4] === 'exit') o.needs.push(['Reached by a secret exit in ' + d[9] + (d[6].length ? ' (needs the ' + d[6].join(', ') + ' gem)' : ''), d[6].every(hasColour3)]);
    if (d[10]) o.needs.push([d[10] + ' relics open its pad in the secret warp room', relicCount() >= d[10]]);
    if (d[11]) o.needs.push([(d[7] ? d[7] + ' gem' : 'Its gem') + ': entered from the secret warp room with ' + d[11] + ' relics', relicCount() >= d[11]]);
  }
  var known = o.got.filter(function (x) { return x[1] !== null; });
  o.done = known.every(function (x) { return x[1]; }) && known.every(function (x) { return x[0].indexOf('Relic') !== 0 || x[2] === 'relic-Platinum'; });
  o.line = known.filter(function (x) { return x[1]; }).length + '/' + known.length + (d[4] !== 'boss' && relic(d[1]) ? ' · ' + relic(d[1]).toLowerCase() : '');
  return o;
}
function level2(i) {
  var d = G.levels[i], o = { i: i, name: d[0], got: [], needs: [], lid: d[1] };
  if (d[4] === 'level') o.got.push(['Crystal', bit(live.crystals, d[1])]);
  if (d[4] !== 'boss') o.got.push(['Clear gem', bit(live.gems, d[1])]);
  if (d[5]) o.got.push([d[5] + ' gem', hasColour3(d[5]), 'gem-' + d[5]]);
  if (d[6]) o.note = 'Reached by a secret exit in ' + d[6] + '.';
  o.done = o.got.every(function (x) { return x[1]; });
  o.line = o.got.length ? o.got.filter(function (x) { return x[1]; }).length + '/' + o.got.length : 'boss';
  return o;
}
function level(i) { return G.kind === 1 ? level1(i) : G.kind === 2 ? level2(i) : level3(i); }
function relicCount() { var c = 0; for (var i = 0; i < live.sapphire.length; i++) { var v = live.sapphire[i] | live.gold[i]; for (; v; v &= v - 1) c++; } return c; }

// ---------------------------------------------------------------- shared bits
function waiting() { return '<div class="dim">Waiting for the game... (this fills in once you are playing, not on the title screen)</div>'; }
function badNote() {
  return live && live.bad ? '<div class="warn">These numbers don\'t look right. The pack knows the USA disc; another release keeps things elsewhere.</div>' : '';
}
function mark(x) { return x === null ? '? ' : x ? '✓ ' : '○ '; }
function detail(o) {
  var h = '';
  if (o.locked) h += '<div class="dim">Not reached yet on the map.</div>';
  if (o.note) h += '<div class="dim">' + esc(o.note) + '</div>';
  if (o.got.length) h += '<ul class="cr-got">' + o.got.map(function (x) {
    return '<li class="' + (x[1] ? 'cr-yes' : 'cr-no') + (x[2] ? ' cr-' + x[2] : '') + '">' + mark(x[1]) + esc(x[0]) +
      (x[1] === null ? ' <span class="dim">(not tracked yet)</span>' : '') + '</li>'; }).join('') + '</ul>';
  if (o.needs.length) h += '<div class="dim">Needs:</div><ul class="cr-got">' + o.needs.map(function (x) {
    return '<li class="' + (x[1] ? 'cr-yes' : 'cr-no') + '">' + (x[1] ? '✓ ' : '○ ') + esc(x[0]) + '</li>'; }).join('') + '</ul>';
  if (o.bonus) h += '<div class="dim">Bonus rounds: ' + esc(o.bonus.join(', ')) + ' (three tokens of one face)</div>';
  if (!h) h = '<div class="dim">Nothing to collect here.</div>';
  return h;
}
function totals() {
  var L = live, h = '<div class="card"><div class="top"><b>' + esc(G.short) + '</b>';
  if (G.kind === 1) {
    var gems = 0; G.levels.forEach(function (d) { if (d[4] && hasGem1(d[2])) gems++; });
    var keys = G.keys.filter(function (k) { return bit(L.pool2, k[3]); }).length;
    var col = Object.keys(G.colours).filter(hasColour1);
    h += '<span>' + gems + ' / ' + G.max.gems + ' gems</span></div><div class="dim">Coloured gems: ' + (col.length ? esc(col.join(', ')) : 'none') +
      ' · Keys ' + keys + ' / ' + G.max.keys;
  } else if (G.kind === 2) {
    var cl = Object.keys(G.colours).filter(hasColour3);
    h += '<span>' + count(L.crystals) + ' / ' + G.max.crystals + ' crystals</span></div><div class="dim">Gems ' + count(L.gems) + ' / ' + G.max.gems +
      ' · Coloured gems: ' + (cl.length ? esc(cl.join(', ')) : 'none');
  } else {
    var pw = G.powerList.filter(function (x, k) { return L.powers & (1 << k); }).map(function (x) { return x[0]; });
    var r = { Sapphire: 0, Gold: 0, Platinum: 0 }, rc = 0;
    G.levels.forEach(function (d) { var t = relic(d[1]); if (t) { r[t]++; rc++; } });
    h += '<span>' + count(L.crystals) + ' / ' + G.max.crystals + ' crystals</span></div><div class="dim">Gems ' + count(L.gems) + ' / ' + G.max.gems +
      ' · Relics ' + rc + ' / ' + G.max.relics + (rc ? ' (' + r.Sapphire + ' sapphire, ' + r.Gold + ' gold, ' + r.Platinum + ' platinum)' : '') +
      '<br>Powers: ' + (pw.length ? esc(pw.join(', ')) : 'none yet');
  }
  return h + ' · Lives ' + (L.lives < 0 ? '?' : L.lives) + (L.masks === -2 ? '' : ' · Aku Aku ' + (L.masks < 0 ? '?' : L.masks)) + ' · Wumpa ' + (L.fruit < 0 ? '?' : L.fruit) +
    (G.kind === 2 ? '<br>The gem count includes some levels\' second gems, which the level list does not show yet.' : '') + '</div></div>';
}

// ---------------------------------------------------------------- HERE
function hereHtml() {
  if (!live) return waiting();
  var h = badNote() + totals();
  if (live.here < 0) {
    if (G.kind === 1 && live.lid === G.map) return h + '<div class="dim">On the island map.</div>';
    if (G.kind !== 1 && live.lid === G.warp) return h + '<div class="dim">In the warp room.</div>';
    return h + '<div class="dim">Not in a level the pack knows.</div>';
  }
  var o = level(live.here), extra = '';
  if (G.kind === 1 && live.boxes >= 0 && G.levels[live.here][6]) {
    var max = G.levels[live.here][6];
    extra = '<div class="wrow"><span>Boxes ' + live.boxes + ' / ' + max + '</span><i class="meter"><b style="width:' +
      Math.min(100, Math.round(live.boxes * 100 / max)) + '%"></b></i></div>' +
      (o.got.length && !o.got[0][1] ? '<div class="dim">The gem is given for every box broken in one go, without losing a life.</div>' : '');
  }
  if (G.kind === 2 && live.boxes >= 0) extra = '<div class="dim">Boxes broken in this level: ' + live.boxes + '</div>';
  if (G.kind === 1 && live.tokens) {
    var t = live.tokens, tk = ['Tawna', 'Brio', 'Cortex'].filter(function (k) { return t[k]; }).map(function (k) { return k + ' ' + t[k] + '/3'; });
    if (tk.length) extra += '<div class="dim">Tokens: ' + esc(tk.join(' · ')) + '</div>';
  }
  return h + '<div class="card"><div class="top"><b>' + esc(o.name) + '</b><span>' + (o.done ? 'all done ✓' : '') + '</span></div>' + extra + detail(o) + '</div>';
}

// ---------------------------------------------------------------- LEVELS
function groupOf(i) {
  var d = G.levels[i];
  if (G.kind !== 1) return d[3] - 1;
  var g = 0; G.islands.forEach(function (x, k) { if (d[2] >= x[1]) g = k; }); return g;
}
function groupName(g) { return G.kind === 1 ? G.islands[g][0] : G.rooms[g]; }
function levelsHtml() {
  if (!live) return waiting();
  var h = badNote() + totals() + '<div class="ticks"><span id="cr-all" class="pill' + (hideDone ? '' : ' on') + '">ALL</span>' +
    '<span id="cr-left" class="pill' + (hideDone ? ' on' : '') + '">NOT DONE</span></div>', g = -1, shown = 0;
  for (var i = 0; i < G.levels.length; i++) {
    var o = level(i);
    if (hideDone && o.done) continue;
    if (groupOf(i) !== g) { g = groupOf(i); h += '<h3>' + esc(groupName(g)) + '</h3>'; }
    shown++;
    var dots = o.got.map(function (x) { return '<i class="cr-dot' + (x[1] ? ' on' : x[1] === null ? ' unk' : '') + (x[2] ? ' cr-' + x[2] : '') + '"></i>'; }).join('');
    h += '<div class="card cr-l' + (i === live.here ? ' cr-here' : '') + (o.locked ? ' cr-locked' : '') + '" data-l="' + i + '"><div class="top"><b>' + esc(o.name) +
      '</b><span>' + (o.done ? '✓' : esc(o.line)) + '</span></div>' + (open === i ? detail(o) : dots ? '<div>' + dots + '</div>' : '') + '</div>';
  }
  if (!shown) h += '<div class="dim">Everything is done.</div>';
  return h + '<div class="dim">Tap a level for what is left in it.</div>';
}

window.PACK = {
  name: 'Crash Companion',
  pages: [{ id: 'here', label: 'HERE' }, { id: 'levels', label: 'LEVELS', short: 'ALL' }],
  cover: {
    norom: 'Choose your Crash Bandicoot, Crash Bandicoot 2 or Crash Bandicoot 3: Warped disc (PS1, USA) to begin.',
    badrom: 'That disc is not Crash Bandicoot, Crash Bandicoot 2 or Crash Bandicoot 3: Warped (PS1, USA).'
  },
  disclaimer: 'Fan-made and not affiliated with Sony Interactive Entertainment, Naughty Dog or Activision. No game files are included: you use your own.',
  setGame: function (g) {
    G = CRASH[g] || null; live = null; open = -1;
    return G ? { title: G.title, short: G.short } : null;
  },
  update: function () {
    live = readLive();
    return live && live.here >= 0 && !live.bad ? G.levels[live.here][0] : '';
  },
  html: function (p) { return !G ? '' : p === 'here' ? hereHtml() : p === 'levels' ? levelsHtml() : ''; },
  click: function (p, e) {
    if (p !== 'levels') return false;
    if (e.target.id === 'cr-all' || e.target.id === 'cr-left') {
      hideDone = e.target.id === 'cr-left'; store('hidedone', hideDone ? '1' : '0'); return true;
    }
    var c = e.target.closest('[data-l]');
    if (!c) return false;
    var k = +c.getAttribute('data-l');
    open = open === k ? -1 : k;
    return true;
  }
};
})();
