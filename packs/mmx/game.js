(function () {
// The Mega Man X pack (X1, X2, X3 for the SNES, X4-X6 for the PS1 and Maverick Hunter X for the PSP, USA): the INVENTORY, MAP and HELP pages. GPL-3.0-or-later.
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
function meter(cur, max) { var pct = max ? Math.max(0, Math.min(100, Math.round(cur * 100 / max))) : 0; return '<i class="meter"><b style="width:' + pct + '%"></b></i>'; }
function liveInvHtml(L) {
  var h = '';
  if (L.bossHp >= 0) h += '<div class="card boss"><div class="top"><b>' + esc(L.boss >= 0 ? G.bosses[L.boss][0] : 'Boss') + ' ' + L.bossHp + ' / ' + G.ram.bossFull + '</b>' +
    (L.boss >= 0 && showWeak && G.bosses[L.boss][2] ? '<span>weak to ' + esc(weak(G.bosses[L.boss])) + '</span>' : '<span></span>') + '</div>' + meter(L.bossHp, G.ram.bossFull) + '</div>';
  h += '<div class="card"><div class="top"><b>' + (L.who ? esc(L.who) + ' \u00b7 ' : '') + 'Life ' + L.hp + ' / ' + L.maxHp + '</b><span>Lives ' + L.lives + '</span></div>' + meter(L.hp, L.maxHp) + '</div>';
  h += '<h3>Heart Tanks ' + L.hearts + ' / ' + G.hearts + '</h3><div class="ticks">';
  if (G.ram.found) G.bosses.forEach(function (b) { var f = L.found[b[0]]; h += '<span class="pill' + (f && f[0] ? ' on' : '') + '">\u2665 ' + esc(b[0].split(' ').pop()) + '</span>'; });
  else for (var i = 0; i < G.hearts; i++) h += '<span class="pill' + (i < L.hearts ? ' on' : '') + '">\u2665</span>';
  h += '</div><h3>Sub Tanks ' + L.subs.filter(function (t) { return t.own; }).length + ' / ' + G.subtanks + '</h3><div class="ticks">';
  L.subs.forEach(function (t, k) { h += '<span class="pill' + (t.own ? ' on' : '') + '">S' + (k + 1) + (t.own && t.fill !== null ? ' ' + t.fill + (G.ram.subFull ? '/' + G.ram.subFull : '') : '') + '</span>'; });
  h += '</div>';
  if (L.suit) h += '<h3>Armor</h3><div class="ticks"><span class="pill on">' + esc(L.suit) + '</span></div>';
  if (!L.zero && G.armor.length) {
    h += '<h3>Armor</h3><div class="ticks">';
    G.armor.forEach(function (a, k) { h += '<span class="pill' + (L.armor[k] ? ' on' : '') + '">' + esc(a) + '</span>'; });
    h += '</div>';
  }
  h += '<h3>' + (L.zero ? 'Techniques' : 'Weapons') + '</h3>';
  G.bosses.forEach(function (b, k) {
    var w = L.weapons[k], name = L.zero ? (b[4] || 'From ' + b[0]) : b[1];
    h += '<div class="wrow' + (w && w.own ? '' : ' off') + '"><span>' + esc(name) + '</span>' + (w && w.own ? (w.bar === false ? '<em>learned</em>' : meter(w.energy, G.ram.weaponFull)) : '<em>not yet</em>') + '</div>';
  });
  (G.ram.moreWeapons || []).forEach(function (m, k) {
    var w = L.more[k];
    h += '<div class="wrow' + (w.own ? '' : ' off') + '"><span>' + esc(m[0]) + '</span>' + (w.own ? meter(w.energy, G.ram.weaponFull) : '<em>not yet</em>') + '</div>';
  });
  if (L.counts && L.counts.length) {
    h += '<div class="ticks">' + G.ram.counts.map(function (c, k) { return '<span class="pill on">' + esc(c[0]) + ' ' + L.counts[k] + '</span>'; }).join('') + '</div>';
  }
  if (L.story.length) {
    h += '<h3>Story</h3>';
    G.ram.story.forEach(function (e, k) {
      var x = L.story[k], b = x.where ? G.ram.stageBoss[x.where] : -1;
      h += '<div class="wrow"><span>' + esc(e.name) + '</span><em>' + esc(x.text) + (b >= 0 ? ' (' + esc(G.bosses[b][0]) + '\'s stage)' : '') + '</em></div>';
    });
  }
  if (L.hunters) {
    var nz = L.hunters.filter(function (x) { return x.beaten; }).length;
    h += '<h3>X-Hunters beaten ' + nz + ' / 3 (Zero\'s parts)</h3>';
    var out = L.hunters.filter(function (x) { return x.stage > 0; });
    h += out.length ? '<div class="dim">' + out.map(function (x) { var k = G.ram.stageBoss[x.stage]; return 'An X-Hunter is waiting in ' + esc(k >= 0 ? G.bosses[k][0] + '\'s stage' : 'stage ' + x.stage); }).join('<br>') + '</div>'
      : '<div class="dim">' + (nz === 3 ? 'All three beaten.' : 'None out right now.') + '</div>';
  }
  if (G.extras.length) {
    h += '<h3>Extras</h3><div class="ticks">';
    G.extras.forEach(function (x, k) { h += k < L.extras.length ? '<span class="pill' + (L.extras[k] ? ' on' : '') + '">' + esc(x) + '</span>' : tickBtn('x' + k, x); });
    h += '</div>';
  }
  return h;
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

function invHtml() {
  if (live) return liveInvHtml(live);
  var h = '';
  if (!G.ram) h += '<div class="warn">Live reading is not wired up yet: tap to tick what you have. Ticks are kept for each game.</div>';
  else if (live) h += '<div class="card"><div class="top"><b>Life ' + live.hp + ' / ' + live.maxHp + '</b><span>Lives ' + live.lives + '</span></div>' + meter(live.hp, live.maxHp) + '</div>' +
    '<div class="dim">Life and lives are read from the game. Tap to tick the rest; ticks are kept for each game.</div>';
  var nh = count('h', G.hearts);
  h += '<h3>Heart Tanks ' + nh + ' / ' + G.hearts + '</h3><div class="ticks">';
  for (var i = 1; i <= G.hearts; i++) h += tickBtn('h' + i, '♥' + i);
  h += '</div><h3>Sub Tanks ' + count('s', G.subtanks) + ' / ' + G.subtanks + '</h3><div class="ticks">';
  for (i = 1; i <= G.subtanks; i++) h += tickBtn('s' + i, 'S' + i);
  h += '</div><h3>Armor</h3><div class="ticks">';
  G.armor.forEach(function (a, k) { h += tickBtn('a' + k, a); });
  h += '</div><h3>Weapons</h3><div class="ticks">';
  G.bosses.forEach(function (b, k) { h += tickBtn('b' + k, b[1]); });
  h += '</div><div class="dim">A weapon is ticked when its boss is beaten (MAP tab).</div>';
  if (G.extras.length) { h += '<h3>Extras</h3><div class="ticks">'; G.extras.forEach(function (x, k) { h += tickBtn('x' + k, x); }); h += '</div>'; }
  return h;
}

var openStage = -1;
function hunted(k) { return !!(live && live.hunters && live.hunters.some(function (x) { return x.stage > 0 && G.ram.stageBoss[x.stage] === k; })); }
function mapHtml() {
  var nb = 0; G.bosses.forEach(function (b, k) { if (beaten(k)) nb++; });
  var h = '<h3>Stage select ' + nb + ' / 8 beaten</h3><div class="list">';
  G.bosses.forEach(function (b, k) {
    var done = beaten(k), items = G.where && G.where[b[0]];
    var here = live && live.boss === k;
    h += '<button data-stage="' + k + '"' + (done ? ' class="on"' : '') + '>' + (done ? '✓ ' : '') + (here ? '▶ ' : '') + esc(b[0]) + (here ? ' (you are here)' : '') + (hunted(k) ? ' \u00b7 X-Hunter here' : '') +
      '<small>' + [b[3] ? esc(b[3]) : '', b[2] ? 'weak to ' + esc(weak(b)) : ''].filter(Boolean).join(' &middot; ') + (items ? ' &middot; ' + (live && live.found[b[0]] ? live.found[b[0]].filter(Boolean).length + ' / ' : '') + items.length + ' item' + (items.length > 1 ? 's' : '') : '') + '</small></button>';
    if (openStage === k) {
      h += '<div class="card">' + (live ? '<div class="dim">' + (done ? 'Beaten: you have its weapon.' : 'Not beaten yet.') + '</div>' : '<div class="row">' + tickBtn('b' + k, done ? 'BEATEN' : 'MARK AS BEATEN') + '</div>');
      if (items) h += '<div class="dim">In this stage' + (G.whereVerify ? ' (not yet checked in the game)' : '') + ':</div><ul>' + items.map(function (x, i) { var f = live && live.found[b[0]]; return '<li>' + (f ? (f[i] ? '\u2713 ' : '\u2610 ') : '') + esc(x) + (f && f[i] ? ' <span class="dim">(have it)</span>' : '') + '</li>'; }).join('') + '</ul>';
      else h += '<div class="dim">Item locations for this game are not written up yet.</div>';
      h += '</div>';
    }
  });
  return h + '</div><div class="dim">A drawn map of each stage, with your position and the items on it, comes once the game\'s memory is mapped.</div>';
}

function helpHtml() {
  var h = '<h3>Weaknesses</h3>';
  if (!G.bosses.some(function (b) { return b[2]; })) return h + '<div class="dim">Not written up for this game yet.</div>' + tipsHtml();
  if (!showWeak) return h + '<div class="dim">Hidden in case you want to work them out.</div><div class="row"><button id="showweak">SHOW WEAKNESSES</button></div>' + tipsHtml();
  if (!G.bosses.some(function (b) { return b[2]; })) return h + '<div class="dim">Not written up for this game yet.</div>' + tipsHtml();
  h += '<div class="weak">' + G.bosses.map(function (b) { return '<span>' + esc(b[0]) + '</span><em>' + esc(weak(b)) + '</em>'; }).join('') + '</div>';
  h += '<div class="row" style="margin-top:8px"><button id="showweak" class="on">HIDE WEAKNESSES</button></div>';
  return h + tipsHtml();
}
function tipsHtml() { return '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }

window.PACK = {
  name: 'MMX Companion',
  pages: [{ id: 'inv', label: 'INVENTORY', short: 'ITEMS' }, { id: 'map', label: 'MAP' }, { id: 'help', label: 'HELP' }],
  cover: {
    norom: 'Choose your Mega Man X, X2 or X3 ROM (SNES, USA), your Mega Man X4, X5 or X6 disc (PS1, USA) or your Maverick Hunter X disc image (PSP, USA) to begin.',
    badrom: 'That file is not Mega Man X, X2 or X3 for the SNES (USA), Mega Man X4, X5 or X6 for the PS1 (USA) or Maverick Hunter X for the PSP (USA).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom, Nintendo or Sony. No game files are included: you use your own.',
  setGame: function (g) { G = MMX.GAMES[g] || null; live = null; openStage = -1; return G ? { title: G.title, short: G.short } : null; },
  update: function () { live = readLive(); return live ? stageName(live) : ''; },
  html: function (p) { return p === 'inv' ? invHtml() : p === 'map' ? mapHtml() : p === 'help' ? helpHtml() : ''; },
  click: function (p, e) {
    if (p === 'map') {
      var b = e.target.closest('[data-stage]');
      if (!b) return false;
      var k = +b.getAttribute('data-stage');
      openStage = openStage === k ? -1 : k;
      return true;
    }
    if (p === 'help' && e.target.id === 'showweak') { showWeak = !showWeak; store('showweak', showWeak ? '1' : '0'); return true; }
    return false;
  }
};
})();
