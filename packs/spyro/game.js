(function () {
// The Spyro pack (Spyro the Dragon, Spyro 2: Ripto's Rage!, Spyro: Year of the Dragon; PS1, USA): the HERE and LEVELS
// pages, read live from the game. GPL-3.0-or-later. Addresses and level lists are in data.js (SPYRO).
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store;
var G = null, live = null, open = -1, hideDone = store('hidedone') === '1';

// ---------------------------------------------------------------- reading memory
function u8(o) { var m = S.mem(o, 1); return m.length ? m[0] : 0; }
function u32(o) { var m = S.mem(o, 4); return m.length < 4 ? 0 : (m[0] | m[1] << 8 | m[2] << 16 | m[3] << 24) >>> 0; }
function bytes(o, n) { var m = S.mem(o, n); return m.length < n ? new Uint8Array(n) : m; }
function words(o, n) { var b = bytes(o, n * 4), out = []; for (var i = 0; i < n; i++) out.push((b[4 * i] | b[4 * i + 1] << 8 | b[4 * i + 2] << 16 | b[4 * i + 3] << 24) >>> 0); return out; }

// The level's index in G.levels for the id the game keeps, or -1.
function indexOf(id) {
  if (G.kind === 1) { var w = Math.floor(id / 10), n = id % 10; return w >= 1 && w <= 6 && n <= 5 ? (w - 1) * 6 + n : -1; }
  if (G.kind === 2) return id < G.levels.length ? id : -1;
  var w3 = Math.floor(id / 10), n3 = id % 10;
  return w3 >= 1 && w3 <= 4 && n3 <= 8 ? (w3 - 1) * 9 + n3 : id === 50 ? 36 : -1;
}
// Spyro 1 lists levels by id; the tables are by index, which the list's order matches.
function levelAt(i) { return G.levels[i]; }

function readLive() {
  if (!G) return null;
  var n = G.levels.length, L = { level: -1, bad: false };
  // still booting, on the title screen or in the attract mode: wait
  if (G.kind === 1 && u32(G.loaded[0]) !== G.loaded[1]) return null;
  if (G.kind !== 1 && (u8(G.status) === 11 || u8(G.demo) === 1)) return null;
  if (G.kind === 3 && u32(G.reset) === 0) return null;
  L.gems = words(G.gems, n);
  L.totalGems = u32(G.totalGems); L.lives = u32(G.lives); L.sparx = u32(G.sparx);
  L.level = indexOf(u8(G.level));
  if (G.kind === 1) {
    L.dragons = words(G.dragons, n); L.eggs = words(G.eggs, n);
    L.totalDragons = u32(G.totalDragons); L.totalEggs = u32(G.totalEggs);
  } else if (G.kind === 2) {
    L.tal = bytes(G.talismans, n); L.orbs = bytes(G.orbs, n); L.skill = bytes(G.skill, 0x11);
    L.totalOrbs = u8(G.totalOrbs); L.totalTal = u8(G.totalTalismans);
    var t = bytes(G.tokens, 40); L.tokens = 0; for (var k = 0; k < 10; k++) if (t[4 * k]) L.tokens++;
  } else {
    L.eggBits = bytes(G.eggs, n); L.skill = bytes(G.skill, G.max.skill); L.totalEggs = u32(G.totalEggs);
  }
  // numbers outside what the game can hold mean another release of the disc (or not in a game yet)
  for (var i = 0; i < n; i++) if (L.gems[i] > Math.max(levelAt(i)[G.kind === 1 ? 2 : 1], 0)) L.bad = true;
  if (L.totalGems > G.max.gems) L.bad = true;
  if (G.kind === 1) for (var j = 0; j < n; j++) if (L.dragons[j] > levelAt(j)[3] || L.eggs[j] > levelAt(j)[4]) L.bad = true;
  if (G.kind === 3 && L.totalEggs > G.max.eggs) L.bad = true;
  return L;
}

// ---------------------------------------------------------------- one level
// { name, gems, gemsMax, got: [[label, done]], parts: [[label, have, of]] , done }
function level(i) {
  var d = levelAt(i), L = live, o = { i: i, got: [], parts: [] };
  if (G.kind === 1) {
    o.name = d[1]; o.gemsMax = d[2];
    if (d[3]) o.parts.push(['Dragons', L.dragons[i], d[3]]);
    if (d[4]) o.parts.push(['Eggs', L.eggs[i], d[4]]);
    o.names = d[5];
  } else if (G.kind === 2) {
    o.name = d[0]; o.gemsMax = d[1];
    if (d[2]) o.got.push(['Talisman', L.tal[i] !== 0]);
    d[3].forEach(function (t, b) { o.got.push(['Orb: ' + t, !!(L.orbs[i] & (1 << b))]); });
    d[4].forEach(function (s) { o.got.push(['Skill point: ' + s[1], L.skill[s[0]] !== 0]); });
  } else {
    o.name = d[0]; o.gemsMax = d[1];
    d[2].forEach(function (e, b) { o.got.push([e[1] + ' (' + e[0] + ')', !!(L.eggBits[i] & (1 << b)), 'egg']); });
    d[3].forEach(function (s) { o.got.push(['Skill point: ' + s[1], L.skill[s[0]] > 2]); });
  }
  o.gems = L.gems[i];
  o.done = o.gems >= o.gemsMax && o.got.every(function (x) { return x[1]; }) && o.parts.every(function (p) { return p[1] >= p[2]; });
  return o;
}
function summary(o) {
  var s = [];
  if (o.gemsMax) s.push(o.gems + '/' + o.gemsMax);
  o.parts.forEach(function (p) { s.push(p[0].toLowerCase() + ' ' + p[1] + '/' + p[2]); });
  var eggs = o.got.filter(function (x) { return x[2] === 'egg'; });
  if (eggs.length) s.push('eggs ' + eggs.filter(function (x) { return x[1]; }).length + '/' + eggs.length);
  if (G.kind === 2) {
    var orbs = o.got.filter(function (x) { return x[0].indexOf('Orb') === 0; }), tal = o.got.filter(function (x) { return x[0] === 'Talisman'; });
    if (tal.length) s.push(tal[0][1] ? 'talisman' : 'no talisman');
    if (orbs.length) s.push('orbs ' + orbs.filter(function (x) { return x[1]; }).length + '/' + orbs.length);
  }
  return s.join(' · ');
}

// ---------------------------------------------------------------- shared bits
function meter(cur, max) { var pct = max ? Math.max(0, Math.min(100, Math.round(cur * 100 / max))) : 0; return '<i class="meter"><b style="width:' + pct + '%"></b></i>'; }
function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function sparx(v) { return ['gone', 'green', 'blue', 'gold'][v] || String(v); }
function waiting() { return '<div class="dim">Waiting for the game... (this fills in once you are playing, not on the title screen or the demo)</div>'; }
function badNote() {
  return live && live.bad ? '<div class="warn">These numbers don\'t look right. The pack knows the USA disc' +
    (G.kind === 3 ? ' (the Greatest Hits release, v1.1)' : '') + '; another release keeps things elsewhere.</div>' : '';
}
function detail(o) {
  var h = '';
  if (o.gemsMax) h += '<div class="wrow"><span>Gems ' + o.gems + ' / ' + o.gemsMax + '</span>' + meter(o.gems, o.gemsMax) + '</div>' +
    (o.gems < o.gemsMax ? '<div class="dim">' + (o.gemsMax - o.gems) + ' gems left here.</div>' : '');
  o.parts.forEach(function (p) { h += '<div class="wrow"><span>' + p[0] + ' ' + p[1] + ' / ' + p[2] + '</span>' + meter(p[1], p[2]) + '</div>'; });
  if (o.names && o.names.length && o.parts.length && o.parts[0][1] < o.parts[0][2]) h += '<div class="dim">Dragons here: ' + esc(o.names.join(', ')) + '</div>';
  if (o.got.length) h += '<ul class="sp-got">' + o.got.map(function (x) {
    return '<li class="' + (x[1] ? 'sp-yes' : 'sp-no') + '">' + (x[1] ? '✓ ' : '○ ') + esc(x[0]) + '</li>'; }).join('') + '</ul>';
  if (!h) h = '<div class="dim">Nothing to collect here.</div>';
  return h;
}
function totals() {
  var L = live, M = G.max, h = '<div class="card"><div class="top"><b>' + esc(G.short) + '</b><span>' + num(L.totalGems) + ' / ' + num(M.gems) + ' gems</span></div>';
  if (G.kind === 1) h += '<div class="dim">Dragons ' + L.totalDragons + ' / ' + M.dragons + ' · Eggs ' + L.totalEggs + ' / ' + M.eggs;
  else if (G.kind === 2) {
    var sp = 0; for (var k = 0; k < 0x11; k++) if (k !== 4 && L.skill[k]) sp++;
    h += '<div class="dim">Orbs ' + L.totalOrbs + ' / ' + M.orbs + ' · Talismans ' + L.totalTal + ' / ' + M.talismans + ' · Skill points ' + sp + ' / ' + M.skill + ' · Tokens ' + L.tokens + ' / ' + M.tokens;
  } else {
    var sp3 = 0; for (var j = 0; j < M.skill; j++) if (L.skill[j] > 2) sp3++;
    h += '<div class="dim">Eggs ' + L.totalEggs + ' / ' + M.eggs + ' · Skill points ' + sp3 + ' / ' + M.skill;
  }
  return h + ' · Lives ' + L.lives + ' · Sparx ' + sparx(L.sparx) + '</div></div>';
}

// ---------------------------------------------------------------- HERE
function hereHtml() {
  if (!live) return waiting();
  var h = badNote() + totals();
  if (live.level < 0) return h + '<div class="dim">Not in a level the pack knows.</div>';
  var o = level(live.level);
  return h + '<div class="card"><div class="top"><b>' + esc(o.name) + '</b><span>' + (o.done ? 'all done ✓' : '') + '</span></div>' + detail(o) + '</div>';
}

// ---------------------------------------------------------------- LEVELS
function worldOf(i) {
  if (G.kind === 1) return Math.floor(i / 6);
  var w = 0; G.worlds.forEach(function (x, k) { if (i >= x[1]) w = k; }); return w;
}
function worldName(w) { return G.kind === 1 ? G.worlds[w] : G.worlds[w][0]; }
function levelsHtml() {
  if (!live) return waiting();
  var h = badNote() + totals() + '<div class="ticks"><span id="sp-all" class="pill' + (hideDone ? '' : ' on') + '">ALL</span>' +
    '<span id="sp-left" class="pill' + (hideDone ? ' on' : '') + '">NOT DONE</span></div>', w = -1, shown = 0;
  for (var i = 0; i < G.levels.length; i++) {
    var o = level(i);
    if (hideDone && o.done) continue;
    if (worldOf(i) !== w) { w = worldOf(i); h += '<h3>' + esc(worldName(w)) + '</h3>'; }
    shown++;
    h += '<div class="card sp-l' + (i === live.level ? ' sp-here' : '') + '" data-l="' + i + '"><div class="top"><b>' + esc(o.name) + '</b><span>' +
      (o.done ? '✓' : esc(summary(o))) + '</span></div>' + (open === i ? detail(o) : o.gemsMax ? meter(o.gems, o.gemsMax) : '') + '</div>';
  }
  if (!shown) h += '<div class="dim">Everything is done.</div>';
  return h + '<div class="dim">Tap a level for what is left in it.</div>';
}

window.PACK = {
  name: 'Spyro Companion',
  pages: [{ id: 'here', label: 'HERE' }, { id: 'levels', label: 'LEVELS', short: 'ALL' }],
  cover: {
    norom: 'Choose your Spyro the Dragon, Spyro 2 or Spyro: Year of the Dragon disc (PS1, USA) to begin.',
    badrom: 'That disc is not Spyro the Dragon, Spyro 2 or Spyro: Year of the Dragon (PS1, USA).'
  },
  disclaimer: 'Fan-made and not affiliated with Sony Interactive Entertainment, Insomniac Games or Activision. No game files are included: you use your own.',
  setGame: function (g) {
    G = SPYRO[g] || null; live = null; open = -1;
    return G ? { title: G.title, short: G.short } : null;
  },
  update: function () {
    live = readLive();
    return live && live.level >= 0 && !live.bad ? level(live.level).name : '';
  },
  html: function (p) { return !G ? '' : p === 'here' ? hereHtml() : p === 'levels' ? levelsHtml() : ''; },
  click: function (p, e) {
    if (p !== 'levels') return false;
    if (e.target.id === 'sp-all' || e.target.id === 'sp-left') {
      hideDone = e.target.id === 'sp-left'; store('hidedone', hideDone ? '1' : '0'); return true;
    }
    var c = e.target.closest('[data-l]');
    if (!c) return false;
    var k = +c.getAttribute('data-l');
    open = open === k ? -1 : k;
    return true;
  }
};
})();
