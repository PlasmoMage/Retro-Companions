(function () {
// The Mega Man pack (Mega Man 1-6 for the NES and Mega Man I-V for the Game Boy, USA): the INVENTORY, MAP and HELP pages. GPL-3.0-or-later.
// Game facts and RAM addresses are in data.js (MM). The shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
'use strict';
var S = window.SHELL, esc = S.esc, mem = S.mem, store = S.store, ticked = S.ticked, tickBtn = S.tickBtn;
var G = null, live = null, openStage = -1;
var showWeak = store('showweak') === '1';

// ---------------------------------------------------------------- live reading
// NES: every address the pack reads is below 0x800 (work RAM), read in one go each update. Game Boy: ram.ranges lists the
// [first address, length] pieces of the address space the game's entry uses (0xC000-0xDFFF is work RAM).
function readLive() {
  var R = G && G.ram;
  if (!R) return null;
  var parts = (R.ranges || [[0, 0x800]]).map(function (r) { var b = mem(r[0], r[1]); return b.length < r[1] ? null : [r[0], r[1], b]; });
  if (parts.some(function (p) { return !p; })) return null;
  var at = function (a) {
    for (var i = 0; i < parts.length; i++) if (a >= parts[i][0] && a < parts[i][0] + parts[i][1]) return parts[i][2][a - parts[i][0]];
    return 0;
  };
  var mask = R.mask === undefined ? 0x1F : R.mask;                           // NES: energy in the low 5 bits
  // w = [energy address or null, owned address, owned bit]; bit 0 means "owned unless the byte is 0x80" (MM6)
  var wpn = function (w) {
    var o = at(w[1]);
    return { own: w[2] ? !!(o & w[2]) : o !== 0x80, energy: w[0] === null ? -1 : at(w[0]) & mask };
  };
  var L = { hp: at(R.hp) & mask, lives: Math.max(0, at(R.lives) + (R.livesShown || 0)), stage: R.stage === undefined ? -1 : at(R.stage) };
  L.tanks = R.tanks.map(function (t) { return at(t[1]); });
  L.weapons = R.weapons.map(wpn);
  L.more = R.more.map(function (x) { return wpn(x.slice(1)); });
  L.flags = (R.flags || []).map(function (f) { return !!(at(f[1]) & f[2]); });         // [name, address, bit]
  L.counts = (R.counts || []).map(function (c) { return at(c[1]) + (c[2] ? at(c[2]) * 256 : 0); });   // [name, low, high]
  L.bossHp = -1;                                                              // -1: no boss bar on screen
  if (R.boss) {
    var b = at(R.boss.hp) & 0x1F;
    if (R.boss.flag !== undefined ? at(R.boss.flag) : at(R.boss.hp)) L.bossHp = b;
  }
  if (R.plates) {                                                            // a byte with one bit per letter, or [address, bit] per letter
    if (typeof R.plates[0] === 'number') L.plates = at(R.plates[0]);
    else { L.plates = 0; R.plates[0].forEach(function (p, i) { if (at(p[0]) & p[1]) L.plates |= 1 << i; }); }
  }
  if (R.phase !== undefined) { L.phase = at(R.phase); L.done = at(R.done); }
  L.who = R.who ? (at(R.who[0]) ? 1 : 0) : 0;                                // Mega Man & Bass: 0 Mega Man, 1 Bass
  return L;
}
// a game with no weapon addresses (ram.weapons empty: Powered Up) has its bosses ticked by hand on the MAP tab
function manual() { return !!G && !G.ram.weapons.length; }
function beaten(k) { return manual() ? ticked('b' + k) : !!(live && live.weapons[k] && live.weapons[k].own); }
function nBeaten() { var n = 0; G.bosses.forEach(function (b, k) { if (beaten(k)) n++; }); return n; }
// MM3's Doc Robot stages: done once the castle is open (phase 0x12 or later), or by their bit in phase 9
function docDone(i) {
  if (!live || live.phase === undefined) return false;
  if (live.phase >= 0x12) return true;
  return live.phase === 9 && !!(live.done & G.ram.doneBits[G.docRobot[i]]);
}
function stageName(L) {
  var R = G.ram;
  if (L.stage < 0) return '';                                                 // the Game Boy games: no stage number read
  if (L.stage < G.bosses.length) return G.bosses[L.stage][0] + '\'s stage';
  if (R.stageNames && R.stageNames[L.stage]) return R.stageNames[L.stage];
  return R.fortress && L.stage >= R.fortress[0] ? R.fortress[1] : '';
}
function hereBoss() { return live && live.stage >= 0 && live.stage < G.bosses.length ? live.stage : -1; }
function weak(k) { return G.bosses[k][2] || ''; }               // null: not listed for this game

function full() { return G.ram.full || 28; }                             // a full bar: 28 points, 27 in MM6, 0x98 on the Game Boy
// how a bar reads: points (NES), or a percentage where the game's own scale isn't one the player sees (Game Boy)
function pts(v) { return G.ram.percent ? Math.round(Math.max(0, Math.min(v, full())) * 100 / full()) + '%' : v + ' / ' + full(); }
function meter(cur, max) { var pct = max ? Math.max(0, Math.min(100, Math.round(cur * 100 / max))) : 0; return '<i class="meter"><b style="width:' + pct + '%"></b></i>'; }
// a helper's name, or [name as Mega Man, name as Bass] (null: that character has none)
function moreName(x) { return typeof x[0] === 'string' ? x[0] : x[0][live ? live.who : 0]; }
function wrow(name, w) { return '<div class="wrow' + (w.own ? '' : ' off') + '"><span>' + esc(name) + '</span>' + (!w.own ? '<em>not yet</em>' : w.energy < 0 ? '<em>got it</em>' : meter(w.energy, full())) + '</div>'; }

// ---------------------------------------------------------------- INVENTORY
function invHtml() {
  var L = live, R = G.ram, h = '';
  if (!L) return '<div class="dim">Waiting for the game...</div>';
  if (L.bossHp >= 0) {
    var k = hereBoss();
    h += '<div class="card boss"><div class="top"><b>' + esc(k >= 0 ? G.bosses[k][0] : 'Boss') + ' ' + L.bossHp + ' / ' + full() + '</b>' +
      (k >= 0 && showWeak && weak(k) ? '<span>weak to ' + esc(weak(k)) + '</span>' : '<span></span>') + '</div>' + meter(L.bossHp, full()) + '</div>';
  }
  h += '<div class="card"><div class="top"><b>Life ' + pts(L.hp) + '</b><span>' + (R.who ? esc(R.who[1][L.who]) + ' · ' : '') + 'Lives ' + L.lives + '</span></div>' + meter(L.hp, full()) + '</div>';
  if (R.tanks.length || (R.counts || []).length) {
    h += '<div class="ticks">';
    R.tanks.forEach(function (t, i) { h += '<span class="pill' + (L.tanks[i] ? ' on' : '') + '">' + esc(t[0]) + ' ' + L.tanks[i] + '</span>'; });
    (R.flags || []).forEach(function (f, i) { h += '<span class="pill' + (L.flags[i] ? ' on' : '') + '">' + esc(f[0]) + '</span>'; });
    (R.counts || []).forEach(function (c, i) { h += '<span class="pill' + (L.counts[i] ? ' on' : '') + '">' + esc(c[0]) + ' ' + L.counts[i] + '</span>'; });
    h += '</div>';
  }
  h += '<h3>Weapons ' + nBeaten() + ' / ' + G.bosses.length + '</h3>';
  if (manual()) {
    h += '<div class="ticks">'; G.bosses.forEach(function (b, k) { h += tickBtn('b' + k, b[1]); }); h += '</div>';
    h += '<div class="dim">Life and lives are read from the game; tap a weapon once its boss is beaten (or on the MAP tab). Ticks are kept for each game.</div>';
  } else G.bosses.forEach(function (b, k) { h += wrow(b[1], L.weapons[k]); });
  if (R.more.length) h += '<h3>' + esc(G.moreLabel || 'Helpers') + '</h3>';
  R.more.forEach(function (x, i) { var n = moreName(x); if (n) h += wrow(n, L.more[i]); });
  if (R.plates) {
    var nl = R.plates[1].length, n = 0; for (var i = 0; i < nl; i++) if (L.plates & (1 << i)) n++;
    h += '<h3>' + esc(G.platesLabel || 'Beat plates') + ' ' + n + ' / ' + nl + '</h3><div class="ticks">';
    (G.plateNames || R.plates[1].split('')).forEach(function (c, i) { h += '<span class="pill' + (L.plates & (1 << i) ? ' on' : '') + '">' + c + '</span>'; });
    h += '</div>';
  }
  return h;
}

// ---------------------------------------------------------------- MAP: stage select
function mapHtml() {
  var here = hereBoss(), h = '';
  // the Game Boy games: two sets of four, the second after the first fortress (groups: [heading, [boss index ...]])
  (G.groups || [['Stage select', G.bosses.map(function (b, k) { return k; })]]).forEach(function (grp) {
  var nb = grp[1].filter(beaten).length;
  h += '<h3>' + esc(grp[0]) + ' ' + nb + ' / ' + grp[1].length + ' beaten</h3><div class="list">';
  grp[1].forEach(function (k) {
    var b = G.bosses[k];
    var done = beaten(k), extra = (G.gives && G.gives[k]) || [], found = (G.found && G.found[k]) || [];
    var sub = 'gives ' + b[1] + (extra.length ? ' and ' + extra.join(', ') : '') + (showWeak && weak(k) ? ' · weak to ' + weak(k) : '');
    h += '<button data-stage="' + k + '"' + (done ? ' class="on"' : '') + '>' + (done ? '✓ ' : '') + (here === k ? '▶ ' : '') + esc(b[0]) +
      (here === k ? ' (you are here)' : '') + '<small>' + esc(sub) + '</small></button>';
    if (openStage === k) {
      h += '<div class="card">' + (manual() ? '<div class="row">' + tickBtn('b' + k, done ? 'BEATEN' : 'MARK AS BEATEN') + '</div>' :
        '<div class="dim">' + (done ? 'Beaten: you have the ' + esc(b[1]) + '.' : 'Not beaten yet.') + '</div>');
      if (extra.length) h += '<div class="dim">Beating ' + esc(b[0]) + ' also gives: ' + esc(extra.join(', ')) + '.</div>';
      if (found.length) h += '<div class="dim">In this stage:</div><ul>' + found.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      h += '</div>';
    }
  });
  h += '</div>';
  });
  if (G.docRobot) {
    var open = live && live.phase !== undefined && live.phase >= 9;
    h += '<h3>Doc Robot stages</h3>';
    if (!open) h += '<div class="dim">These open once all eight Robot Masters are beaten.</div>';
    h += '<div class="ticks">';
    G.docRobot.forEach(function (k, i) { h += '<span class="pill' + (docDone(i) ? ' on' : '') + '">' + esc(G.bosses[k][0].replace(' Man', '')) + '</span>'; });
    h += '</div>';
  }
  if (G.ram.fortress) {
    var f = live && live.stage >= G.ram.fortress[0];
    h += '<h3>After the eight</h3><div class="dim">' + esc(G.ram.fortress[1]) + (f ? ': you are here.' : ': once the stages above are done.') + '</div>';
  }
  return h;
}

// ---------------------------------------------------------------- HELP
function helpHtml() {
  var h = '<h3>Weaknesses</h3>', listed = G.bosses.filter(function (b) { return b[2]; });
  if (!listed.length) h += '<div class="dim">Not listed for this game yet.</div>';
  else if (!showWeak) h += '<div class="dim">Hidden in case you want to work them out.</div><div class="row"><button id="showweak">SHOW WEAKNESSES</button></div>';
  else h += '<div class="weak">' + listed.map(function (b) { return '<span>' + esc(b[0]) + '</span><em>' + esc(b[2]) + '</em>'; }).join('') + '</div>' +
    '<div class="row" style="margin-top:8px"><button id="showweak" class="on">HIDE WEAKNESSES</button></div>';
  return h + '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
}

window.PACK = {
  name: 'Mega Man Companion',
  pages: [{ id: 'inv', label: 'INVENTORY', short: 'ITEMS' }, { id: 'map', label: 'MAP' }, { id: 'help', label: 'HELP' }],
  cover: {
    norom: 'Choose your Mega Man ROM (USA: Mega Man 1-6 for the NES, I-V for the Game Boy, 7 for the SNES, Mega Man & Bass for the GBA, the Mega Man 8 disc for the PS1 or Mega Man Powered Up for the PSP) to begin.',
    badrom: 'That file is not one of the Mega Man games this page knows (USA: 1-6 NES, I-V Game Boy, 7 SNES, Mega Man & Bass GBA, 8 PS1, Powered Up PSP).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom, Nintendo or Sony. No game files are included: you use your own.',
  setGame: function (g) { G = MM.GAMES[g] || null; live = null; openStage = -1; return G ? { title: G.title, short: G.short } : null; },
  update: function () { live = readLive(); return live ? stageName(live) : ''; },
  html: function (p) { return !G ? '' : p === 'inv' ? invHtml() : p === 'map' ? mapHtml() : p === 'help' ? helpHtml() : ''; },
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
