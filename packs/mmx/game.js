(function () {
// The Mega Man X pack (X1, X2, X3 for the SNES, X4-X6 for the PS1 and Maverick Hunter X for the PSP, USA): the Hunter Console: STATUS, ARMOR and ROUTE. GPL-3.0-or-later.
// Game facts and RAM addresses are in data.js (MMX). The shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
'use strict';
var S = window.SHELL, esc = S.esc, mem = S.mem, store = S.store, ticked = S.ticked, tickBtn = S.tickBtn, count = S.count;
var G = null, live = null;
var showWeak = store('showweak') === '1';

// ---------------------------------------------------------------- live reading (games whose ram is mapped in data.js)
var live = null;
function bits(v) { var n = 0; while (v) { n += v & 1; v >>= 1; } return n; }
// PS1 games (X4-X6): the progress the game saves (ram.block) and the player object (ram.obj, life and weapon energy)
function readPsx(R) {
  var b = mem(R.block[0], R.block[1]), o = mem(R.obj[0], R.obj[1]);
  if (b.length < R.block[1] || o.length < R.obj[1]) return null;
  var at = function (a) { return a >= R.block[0] && a < R.block[0] + R.block[1] ? b[a - R.block[0]] : o[a - R.obj[0]]; };
  var zero = R.who ? at(R.who[0]) === 1 : false;
  var L = { hp: at(R.hp), maxHp: Array.isArray(R.maxHp) ? at(R.maxHp[zero ? 1 : 0]) : at(R.maxHp), lives: at(R.lives), hearts: bits(at(R.hearts[0]) & R.hearts[1]), zero: zero,
    who: R.who ? (R.who[1][at(R.who[0])] || R.who[1][0]) : '', stage: -1, bossHp: -1, boss: -1, found: {}, more: [], hunters: null, story: [] };
  L.suit = R.suit && !zero ? (R.suit[1][at(R.suit[0])] || '') : '';
  L.armor = zero || !R.armorBits ? [] : R.armorBits.map(function (m) { return !!(at(R.armor) & m); });
  L.subs = R.subtanks.map(function (t) { var own = !!(at(t[0]) & t[1]); return { own: own, fill: own && t[2] ? Math.max(0, at(t[2]) - 0x80) : null }; });
  L.counts = (R.counts || []).map(function (c) { return at(c[1]) + (c[2] ? at(c[2]) * 256 : 0); });
  L.extras = (R.extrasLive || []).map(function (e) { return !!(at(e[0]) & e[1]); });
  L.weapons = R.beatenBits.map(function (m, k) {
    var bar = !zero || (R.zeroEnergy || []).indexOf(k) >= 0;
    var e = R.energy + k * (R.energyStep || 1);
    return { own: !!(at(R.beaten) & m), energy: R.energyStep === 2 ? at(e) + at(e + 1) * 256 : at(e), bar: bar };
  });
  return L;
}
// Maverick Hunter X (PSP): the progress block at A27828 (bosses, Heart Tanks, armor and Hadouken, Sub Tanks, lives) and the weapon energy floats (little-endian)
function readMhx(R) {
  var b = mem(0xA27828, 16), hp = mem(R.hp, 1), e = mem(R.energy, 32), inStage = mem(R.inStage, 1);
  if (b.length < 16 || hp.length < 1 || inStage.length < 1) return null;
  var out = !inStage[0];                                                       // between stages: life and energy refill as a stage starts
  var at = function (a) { return b[a - 0xA27828]; };
  var f = function (k) { if (out) return R.weaponFull; if (e.length < 32) return 0; var dv = new DataView(new Uint8Array(e.slice(k * 4, k * 4 + 4)).buffer); return Math.max(0, Math.round(dv.getFloat32(0, true))); };
  var hearts = bits(at(R.hearts));
  var L = { hp: out ? 16 + 2 * hearts : hp[0], maxHp: 16 + 2 * hearts, lives: at(R.lives), hearts: hearts, stage: -1, boss: -1, bossHp: -1, found: {}, more: [], hunters: null, story: [] };
  L.extras = (R.extrasLive || []).map(function (e) { return !!(at(e[0]) & e[1]); });
  L.armor = R.armorBits.map(function (m) { return !!(at(R.armor) & m); });
  L.subs = [0, 1, 2, 3].map(function (i) { var v = at(R.subtanks + i); return { own: v !== 0xFF, fill: v === 0xFF ? null : Math.min(v, R.subFull) }; });
  L.weapons = [];
  R.weaponSlots.forEach(function (boss, i) { L.weapons[boss] = { own: !!(at(R.beaten) & (1 << i)), energy: f(i) }; });
  return L;
}
function readLive() {
  var R = G && G.ram;
  if (!R) return null;
  if (R.layout === 'psx') return readPsx(R);
  if (R.layout === 'mhx') return readMhx(R);
  var blk = R.block || [0x1F80, 0x20], hp = mem(R.hp, 1), b = mem(blk[0], blk[1]);   // the game's saved-progress bytes
  if (hp.length < 1 || b.length < blk[1]) return null;
  var st = mem(R.stage, 1), boss = mem(R.bossHp, 1), fight = mem(R.bossFight, 1);
  var at = function (a) { return b[a - blk[0]]; }, L = { hp: hp[0] & 0x7F, maxHp: at(R.maxHp), lives: at(R.lives), hearts: bits(at(R.hearts)) };
  L.stage = st.length ? st[0] : -1;
  L.bossHp = fight.length && fight[0] && boss.length ? boss[0] & 0x7F : -1;      // -1: no boss fight on
  L.extras = (R.extrasLive || []).map(function (e) { return e[2] ? (at(e[0]) & e[1]) === e[1] : !!(at(e[0]) & e[1]); });   // e[2]: every bit needed
  L.boss = R.stageBoss[L.stage] !== undefined ? R.stageBoss[L.stage] : -1;     // boss index of the stage you are in
  L.armor = R.armorBits.map(function (m) { return !!(at(R.armor) & m); });
  L.subs = [0, 1, 2, 3].map(function (i) { var v = at(R.subtanks + i); return { own: !!(v & 0x80), fill: v & 0x7F }; });
  L.found = {};                                                               // where[] items collected, per boss
  Object.keys(R.found || {}).forEach(function (n) { L.found[n] = R.found[n].map(function (f) { return !!(at(f[0]) & f[1]); }); });
  L.more = (R.moreWeapons || []).map(function (m) { var v = at(m[1]); return { own: !!(v & 0x40), energy: v & 0x3F }; });
  // X-Hunters (X2): 0 = not out yet, low 4 bits = the stage they wait in, bit 7 = beaten (that hunter's Zero part)
  L.hunters = R.hunters ? [0, 1, 2].map(function (i) { var v = at(R.hunters + i); return { beaten: !!(v & 0x80), stage: v & 0x80 ? -1 : v & 0x0F }; }) : null;
  // story[] (X3): each entry's first matching state wins; at: [address, shift] holds the stage it was met in (4 bits)
  L.story = (R.story || []).map(function (e) {
    var st = null;
    e.states.some(function (x) { if ((at(x[0]) & x[1]) === x[1]) { st = x[2]; return true; } return false; });
    var where = e.at ? (at(e.at[0]) >> e.at[1]) & 0x0F : 0;
    return { text: st || e.otherwise, where: where };
  });
  L.weapons = [];
  R.weaponSlots.forEach(function (boss, i) { var v = at(R.weapons + i * 2); L.weapons[boss] = { own: !!(v & 0x40), energy: v & 0x3F }; });
  return L;
}
function stageName(L) {
  if (L.stage === 0) return 'Opening stage';
  if (L.boss >= 0) return G.bosses[L.boss][0];
  if (G.ram.stageNames && G.ram.stageNames[L.stage]) return G.ram.stageNames[L.stage];
  var f = G.ram.fortress;                                                       // [first, last, name] of the stages after the eight
  return f && L.stage >= f[0] && L.stage <= f[1] ? f[2] : '';
}
function weak(b) {                                                             // as Zero: the technique from the boss whose weapon it is
  if (!(live && live.zero)) return b[2];
  var w = G.bosses.filter(function (x) { return x[1] === b[2] && x[4]; })[0];
  return w ? w[4] : b[2];
}
function beaten(k) { return live ? !!(live.weapons[k] && live.weapons[k].own) : ticked('b' + k); }

// ---------------------------------------------------------------- the Hunter Console's drawings
// Icons are plain shapes drawn for these packs (style.css, .sbi-NAME, copied from packs/mm by tools/mm_icons.py).
var WORDS = [['ice|freez|blizzard|frost|chill', 'ice'], ['fire|flame|scorch|burn|magma|rising', 'flame'], ['bubble|water|aqua|splash|torpedo', 'drop'],
  ['leaf|plant|tree', 'leaf'], ['blade|sword|saber|cutter|slash|tornado fang|boomerang|sickle|crescent|fang', 'blade'],
  ['star|light|shot|laser|ray|flash', 'star'], ['bomb|mine|burst|ball', 'bomb'], ['air|wind|storm|tornado|gale|twister|typhoon', 'fan'],
  ['electric|spark|thunder|lightning|bolt|shock|volt|tri-thunder', 'bolt'], ['magnet', 'magnet'], ['wave|snake|chain|wire', 'wave'],
  ['drill|parasite|bug|homing', 'missile'], ['shield|barrier|wall|guard|ground', 'shield'], ['crystal|gem|jewel', 'gem'],
  ['knuckle|punch|rush|crush|kick|dash|hammer|tusk', 'fist']];
function iconFor(name) { var n = String(name || '').toLowerCase(); for (var i = 0; i < WORDS.length; i++) if (new RegExp(WORDS[i][0]).test(n)) return WORDS[i][1]; return 'orb'; }
function ic(kind) { return '<i class="sbic sbi-' + kind + '"></i>'; }
function bar(cur, max, cls) {
  var n = 14, on = max ? Math.round(Math.max(0, Math.min(cur, max)) * n / max) : 0, h = '<i class="sbbar' + (cls ? ' ' + cls : '') + '">';
  for (var i = 0; i < n; i++) h += '<b' + (i < on ? ' class="on"' : '') + '></b>';
  return h + '</i>';
}
// the life ring: segments around a circle, lit up to life / max (conic gradients; no pictures)
function ring(cur, max) {
  var pct = max ? Math.max(0, Math.min(100, cur * 100 / max)) : 0;
  return '<div class="hcring" style="--p:' + pct.toFixed(1) + '"><div><small>LIFE</small><b>' + cur + '</b><span>/ ' + max + '</span></div></div>';
}
function strip(text, sub) { return '<div class="sbstrip hc"><b>' + esc(text) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>'; }
var openStage = -1, openPart = -1;
function hereStage() { return live && live.boss >= 0 ? live.boss : -1; }
function pickedStage() { if (openStage >= 0) return openStage; var k = hereStage(); if (k >= 0) return k; for (var i = 0; i < G.bosses.length; i++) if (!beaten(i)) return i; return 0; }
function hunted(k) { return !!(live && live.hunters && live.hunters.some(function (x) { return x.stage > 0 && G.ram.stageBoss[x.stage] === k; })); }
function nHearts() { return live ? live.hearts : count('h', G.hearts); }

// ---------------------------------------------------------------- STATUS
function statusHtml() {
  var L = live, h = '';
  if (!L) h += '<div class="' + (G.ram ? 'dim' : 'warn') + '">' + (G.ram ? 'Waiting for the game: until it runs, tap to tick what you have.' : 'Live reading is not wired up yet: tap to tick what you have. Ticks are kept for each game.') + '</div>';
  if (L && L.bossHp >= 0) h += '<div class="sbboss">' + strip(L.boss >= 0 ? G.bosses[L.boss][0] : 'Boss', L.bossHp + ' / ' + G.ram.bossFull) + bar(L.bossHp, G.ram.bossFull, 'boss') + '</div>';
  h += '<div class="hcstat"><div class="hcleft">' + (L ? ring(L.hp, L.maxHp) : ring(0, 0)) + '<div class="hcwho">' + (L && L.who ? esc(L.who) + ' · ' : '') + 'Lives ' + (L ? L.lives : '?') + '</div></div>';
  h += '<div class="hcmid"><div class="sbw buster">' + ic('orb') + '<span>' + (L && L.zero ? 'Z-Saber' : 'X-Buster') + '</span></div>';
  G.bosses.forEach(function (b, k) {
    var name = L && L.zero ? (b[4] || 'From ' + b[0]) : b[1];
    if (!L) { h += '<div class="hctick">' + tickBtn('b' + k, name) + '</div>'; return; }
    var w = L.weapons[k];
    h += '<div class="sbw' + (w && w.own ? '' : ' off') + '">' + ic(iconFor(name)) + '<span>' + esc(name) + '</span>' + (w && w.own ? (w.bar === false ? '<em>learned</em>' : bar(w.energy, G.ram.weaponFull)) : '<em>not yet</em>') + '</div>';
  });
  (L ? G.ram.moreWeapons || [] : []).forEach(function (m, k) {
    var w = L.more[k];
    h += '<div class="sbw' + (w.own ? '' : ' off') + '">' + ic(iconFor(m[0])) + '<span>' + esc(m[0]) + '</span>' + (w.own ? bar(w.energy, G.ram.weaponFull) : '<em>not yet</em>') + '</div>';
  });
  h += '</div><div class="hcside"><div class="hcbox"><small>SUB TANKS</small>';
  if (L) L.subs.forEach(function (t, k) {
    h += '<div class="hcsub' + (t.own ? '' : ' off') + '"><i>' + (k + 1) + '</i>' + (t.own ? (t.fill !== null && G.ram.subFull ? bar(t.fill, G.ram.subFull) + '<span>' + t.fill + ' / ' + G.ram.subFull + '</span>' : t.fill !== null ? '<span>filled ' + t.fill + '</span>' : '<span>got it</span>') : '<span>not yet</span>') + '</div>';
  });
  else { h += '<div class="ticks">'; for (var i = 1; i <= G.subtanks; i++) h += tickBtn('s' + i, 'S' + i); h += '</div>'; }
  h += '</div><div class="hcbox hcheart"><small>HEART TANKS</small><b>' + nHearts() + '</b><span>/ ' + G.hearts + '</span></div>';
  if (L && L.counts && L.counts.length) h += G.ram.counts.map(function (c, k) { return '<div class="hcbox"><small>' + esc(c[0].toUpperCase()) + '</small><b>' + L.counts[k] + '</b></div>'; }).join('');
  h += '</div></div>';
  if (!L) {
    h += '<h3>Heart Tanks</h3><div class="ticks">';
    for (i = 1; i <= G.hearts; i++) h += tickBtn('h' + i, '♥' + i);
    h += '</div>';
  }
  if (L && L.story.length) {
    h += '<h3>Story</h3>';
    G.ram.story.forEach(function (e, k) {
      var x = L.story[k], b = x.where ? G.ram.stageBoss[x.where] : -1;
      h += '<div class="wrow"><span>' + esc(e.name) + '</span><em>' + esc(x.text) + (b >= 0 ? ' (' + esc(G.bosses[b][0]) + '\'s stage)' : '') + '</em></div>';
    });
  }
  if (L && L.hunters) {
    var nz = L.hunters.filter(function (x) { return x.beaten; }).length, out = L.hunters.filter(function (x) { return x.stage > 0; });
    h += '<h3>X-Hunters beaten ' + nz + ' / 3 (Zero\'s parts)</h3><div class="dim">' + (out.length ? out.map(function (x) { var k = G.ram.stageBoss[x.stage]; return 'An X-Hunter is waiting in ' + esc(k >= 0 ? G.bosses[k][0] + '\'s stage' : 'stage ' + x.stage); }).join('<br>') : nz === 3 ? 'All three beaten.' : 'None out right now.') + '</div>';
  }
  return h;
}

// ---------------------------------------------------------------- ARMOR
// each part as a plate drawn in CSS, placed like a schematic: helmet on top, arms at the side, body in the middle, legs below
function partKind(name) { var n = name.toLowerCase(); return /helm|head/.test(n) ? 'head' : /arm/.test(n) ? 'arm' : /leg|foot/.test(n) ? 'leg' : /body|chest/.test(n) ? 'body' : 'chip'; }
function hasPart(k) { return live ? !!live.armor[k] : ticked('a' + k); }
function partWhere(name) {
  var short = name.split(' ')[0];
  return G.where ? Object.keys(G.where).filter(function (b) { return G.where[b].some(function (x) { return x.split(' ')[0] === short; }); })[0] || '' : '';
}
function armorHtml() {
  var L = live, h = '';
  if (L && L.zero) return '<div class="dim">You are playing as Zero: armor parts are X\'s.</div>' + extrasHtml();
  if (L && L.suit) h += '<div class="hcbox"><small>ARMOR WORN</small><b>' + esc(L.suit) + '</b></div>';
  if (!G.armor.length) return h + (h ? '' : '<div class="dim">This game has no armor parts to collect: its armor is chosen or built differently.</div>') + extrasHtml();
  var sel = openPart >= 0 && openPart < G.armor.length ? openPart : 0, got = G.armor.filter(function (a, k) { return hasPart(k); }).length;
  h += '<div class="sbwrap"><div class="hcframe"><div class="hcplan">';
  G.armor.forEach(function (a, k) {
    h += '<button class="hcpart p-' + partKind(a) + (hasPart(k) ? ' got' : '') + (k === sel ? ' sel' : '') + '" data-part="' + k + '"><i></i><span>' + esc(a.split(' ')[0]) + '</span></button>';
  });
  h += '</div><div class="hcgot">' + got + ' / ' + G.armor.length + ' parts</div></div><div class="sbside">';
  G.armor.forEach(function (a, k) {
    h += '<button class="hclist' + (k === sel ? ' on' : '') + '" data-part="' + k + '"><span>' + esc(a) + '</span><em>' + (hasPart(k) ? '✓' : '›') + '</em></button>';
  });
  var a = G.armor[sel], w = partWhere(a);
  h += '<div class="hcbox"><small>' + esc(a.toUpperCase()) + '</small><span>' + (hasPart(sel) ? 'You have it.' : 'Not yet.') + (w ? ' Its capsule is in ' + esc(w) + '\'s stage.' : '') + '</span>' +
    (L ? '' : '<div class="row">' + tickBtn('a' + sel, hasPart(sel) ? 'HAVE IT' : 'MARK AS FOUND') + '</div>') + '</div></div></div>';
  return h + extrasHtml();
}
function extrasHtml() {
  if (!G.extras.length) return '';
  var L = live, h = '<h3>Extras</h3><div class="ticks">';
  G.extras.forEach(function (x, k) { h += L && k < L.extras.length ? '<span class="pill' + (L.extras[k] ? ' on' : '') + '">' + esc(x) + '</span>' : tickBtn('x' + k, x); });
  return h + '</div>';
}

// ---------------------------------------------------------------- ROUTE
function routeHtml() {
  var sel = pickedStage(), here = hereStage(), b = G.bosses[sel], items = (G.where && G.where[b[0]]) || [], f = live && live.found[b[0]];
  var nb = 0; G.bosses.forEach(function (x, k) { if (beaten(k)) nb++; });
  var h = '<div class="sbwrap"><div class="sbmain"><div class="hccount">' + nb + ' / ' + G.bosses.length + ' Mavericks beaten</div>';
  G.bosses.forEach(function (x, k) {
    h += '<button class="hclist' + (k === sel ? ' on' : '') + (beaten(k) ? ' done' : '') + '" data-stage="' + k + '">' + ic(iconFor(x[1])) + '<span>' + esc(x[0]) + '</span><em>' +
      (k === here ? '▶' : '') + (hunted(k) ? ' X-Hunter' : '') + (beaten(k) ? ' ✓' : ' ›') + '</em></button>';
  });
  h += '</div><div class="sbside">' + strip(b[0], k2s(sel, here)) + (b[3] ? '<div class="dim">' + esc(b[3]) + '</div>' : '');
  if (items.length) {
    h += '<div class="hcitems">';
    items.forEach(function (x, i) {
      var have = f ? f[i] : null, kind = /heart/i.test(x) ? 'heart' : /sub/i.test(x) ? 'sub' : 'part';
      h += '<div class="hcitem' + (have ? ' got' : '') + '"><i class="hci-' + kind + '"></i><span>' + esc(x) + '</span><em>' + (have === null ? '' : have ? '☑' : '☐') + '</em></div>';
    });
    h += '</div>' + (G.whereVerify ? '<div class="dim">Not yet checked in the game.</div>' : '') + (f ? '' : '<div class="dim">Ticked from the game in Mega Man X, X2 and X3.</div>');
  } else h += '<div class="dim">Item places for this game are not written up yet.</div>';
  h += '<div class="sbweak"><small>WEAKNESS</small>' + (!b[2] ? '<span class="dim">Not written up for this game yet.</span>' : showWeak ? ic(iconFor(weak(b))) + '<b>' + esc(weak(b)) + '</b>' : '<button id="showweak">TAP TO REVEAL</button>') + '</div>';
  if (!live) h += '<div class="row">' + tickBtn('b' + sel, beaten(sel) ? 'BEATEN' : 'MARK AS BEATEN') + '</div>';
  h += '</div></div>';
  if (showWeak && G.bosses.some(function (x) { return x[2]; })) h += '<h3>Weaknesses</h3><div class="weak">' + G.bosses.map(function (x) { return '<span>' + esc(x[0]) + '</span><em>' + esc(weak(x)) + '</em>'; }).join('') + '</div><div class="row" style="margin-top:8px"><button id="showweak" class="on">HIDE WEAKNESSES</button></div>';
  return h + tipsHtml();
}
function k2s(k, here) { return k === here ? 'you are here' : beaten(k) ? 'beaten' : ''; }
function tipsHtml() { return '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }

window.PACK = {
  name: 'MMX Companion',
  pages: [{ id: 'status', label: 'STATUS' }, { id: 'armor', label: 'ARMOR' }, { id: 'route', label: 'ROUTE' }],
  cover: {
    norom: 'Choose your Mega Man X, X2 or X3 ROM (SNES, USA), your Mega Man X4, X5 or X6 disc (PS1, USA) or your Maverick Hunter X disc image (PSP, USA) to begin.',
    badrom: 'That file is not Mega Man X, X2 or X3 for the SNES (USA), Mega Man X4, X5 or X6 for the PS1 (USA) or Maverick Hunter X for the PSP (USA).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom, Nintendo or Sony. No game files are included: you use your own.',
  setGame: function (g) { G = MMX.GAMES[g] || null; live = null; openStage = -1; openPart = -1; return G ? { title: G.title, short: G.short } : null; },
  update: function () { live = readLive(); return live ? stageName(live) : ''; },
  html: function (p) { return !G ? '' : p === 'status' ? statusHtml() : p === 'armor' ? armorHtml() : p === 'route' ? routeHtml() : ''; },
  click: function (p, e) {
    var b = e.target.closest('[data-stage]'), a = e.target.closest('[data-part]');
    if (b) { openStage = +b.getAttribute('data-stage'); return true; }
    if (a) { openPart = +a.getAttribute('data-part'); return true; }
    if (e.target.id === 'showweak') { showWeak = !showWeak; store('showweak', showWeak ? '1' : '0'); return true; }
    return false;
  }
};
})();
