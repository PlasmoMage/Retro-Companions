(function () {
// The Mega Man pack (Mega Man 1-6 for the NES and Mega Man I-V for the Game Boy, USA): the Stage Board: STAGES, WEAPONS and NOTES. GPL-3.0-or-later.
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
// a helper's name, or [name as Mega Man, name as Bass] (null: that character has none)
function moreName(x) { return typeof x[0] === 'string' ? x[0] : x[0][live ? live.who : 0]; }

// ---------------------------------------------------------------- the Stage Board's drawings
// One small icon per weapon, chosen from words in its name; plain shapes drawn for this pack (style.css), nothing from the games.
var ICONS = {flame: 1, ice: 1, drop: 1, leaf: 1, gear: 1, star: 1, bomb: 1, fan: 1, bolt: 1, blade: 1, missile: 1, fist: 1, shield: 1, magnet: 1, wave: 1, drill: 1, clock: 1, gem: 1, orb: 1, plus: 1};   // the shapes are in style.css (.sbi-NAME)
var WORDS = [['ice|freez|blizzard', 'ice'], ['fire|flame|scorch|burner|pharaoh', 'flame'], ['bubble|water|rain|salt|balloon|oil|dive', 'drop'],
  ['leaf|plant', 'leaf'], ['metal blade|top spin|wheel|coil|rolling', 'gear'], ['star|astro', 'star'], ['bomb|mine|crash', 'bomb'],
  ['air|wind|tornado|gyro', 'fan'], ['thunder|spark|electric|lightning|bolt|shock', 'bolt'], ['magnet', 'magnet'],
  ['snake|wave', 'wave'], ['drill|digger', 'drill'], ['time|stopper|gravity|black hole', 'clock'], ['crystal|power stone', 'gem'],
  ['blade|sword|slash|tomahawk|spear|claw|boomerang|cutter|slasher', 'blade'], ['missile|sniper|cannon|laser|shot|flash', 'missile'],
  ['knuckle|arm|crusher|kick|dash|grab|crush', 'fist'], ['shield|barrier|wrap|junk|skull', 'shield']];
function iconFor(name) {
  var n = String(name).toLowerCase();
  for (var i = 0; i < WORDS.length; i++) if (new RegExp(WORDS[i][0]).test(n)) return WORDS[i][1];
  return 'orb';
}
function svg(kind) { return '<i class="sbic sbi-' + (ICONS[kind] ? kind : 'orb') + '"></i>'; }
// a meter in segments (14 on a full bar, two of the game's points each; ten on the Game Boy, which shows a percentage)
function bar(cur, max, cls) {
  var n = G.ram.percent ? 10 : Math.min(max, 14), on = max ? Math.round(Math.max(0, Math.min(cur, max)) * n / max) : 0, h = '<i class="sbbar' + (cls ? ' ' + cls : '') + '">';
  for (var i = 0; i < n; i++) h += '<b' + (i < on ? ' class="on"' : '') + '></b>';
  return h + '</i>';
}
// the stage picked on the board (tapped), else the one you are in, else the first not beaten
function picked() {
  if (openStage >= 0 && openStage < G.bosses.length) return openStage;
  var k = hereBoss(); if (k >= 0) return k;
  for (var i = 0; i < G.bosses.length; i++) if (!beaten(i)) return i;
  return 0;
}
function strip(text, sub) { return '<div class="sbstrip"><b>' + esc(text) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>'; }
function weakBox(k) {
  if (!weak(k)) return '<div class="sbweak"><small>WEAKNESS</small><span class="dim">Not listed for this game.</span></div>';
  if (!showWeak) return '<div class="sbweak"><small>WEAKNESS</small><button id="showweak">TAP TO REVEAL</button></div>';
  return '<div class="sbweak"><small>WEAKNESS</small>' + svg(iconFor(weak(k))) + '<b>' + esc(weak(k)) + '</b></div>';
}

// ---------------------------------------------------------------- STAGES: the board
function stagesHtml() {
  var here = hereBoss(), sel = picked(), b = G.bosses[sel], h = '<div class="sbwrap"><div class="sbmain">';
  (G.groups || [['', G.bosses.map(function (x, k) { return k; })]]).forEach(function (grp) {
    if (grp[0]) h += '<h3>' + esc(grp[0]) + ' ' + grp[1].filter(beaten).length + ' / ' + grp[1].length + '</h3>';
    h += '<div class="sbgrid">';
    grp[1].forEach(function (k) {
      var x = G.bosses[k], done = beaten(k);
      h += '<button class="tile sbtile' + (done ? ' done' : '') + (k === sel ? ' sel' : '') + (k === here ? ' here' : '') + '" data-stage="' + k + '">' +
        svg(iconFor(x[1])) + '<span>' + esc(x[0]) + '</span>' + (done ? '<i class="sbok">✓</i>' : '') + (k === here ? '<i class="sbhere">▶</i>' : '') + '</button>';
    });
    h += '</div>';
  });
  h += '</div><div class="sbside">' + strip(b[0], sel === here ? 'you are here' : beaten(sel) ? 'beaten' : '');
  var extra = (G.gives && G.gives[sel]) || [];
  h += '<div class="sbgives"><small>GIVES</small>' + svg(iconFor(b[1])) + '<b>' + esc(b[1]) + '</b>' + (extra.length ? '<span>and ' + esc(extra.join(', ')) + '</span>' : '') + '</div>';
  h += weakBox(sel);
  if (manual()) h += '<div class="row">' + tickBtn('b' + sel, beaten(sel) ? 'BEATEN' : 'MARK AS BEATEN') + '</div>';
  h += '<div class="sbcount"><b>' + nBeaten() + '</b> / ' + G.bosses.length + ' cleared</div></div></div>';
  if (G.docRobot) {
    var open = live && live.phase !== undefined && live.phase >= 9;
    h += '<h3>Doc Robot stages</h3>' + (open ? '' : '<div class="dim">These open once all eight Robot Masters are beaten.</div>') + '<div class="ticks">';
    G.docRobot.forEach(function (k, i) { h += '<span class="pill' + (docDone(i) ? ' on' : '') + '">' + esc(G.bosses[k][0].replace(' Man', '')) + '</span>'; });
    h += '</div>';
  }
  if (G.ram.fortress) {
    var f = live && live.stage >= G.ram.fortress[0];
    h += '<h3>After the ' + (G.bosses.length === 6 ? 'six' : 'eight') + '</h3><div class="dim">' + esc(G.ram.fortress[1]) + (f ? ': you are here.' : ': once the stages above are done.') + '</div>';
  }
  if (!live && !manual()) h += '<div class="dim">Waiting for the game: the board ticks itself once it is running.</div>';
  return h;
}

// ---------------------------------------------------------------- WEAPONS
function tanks(name, n) {
  var h = '<div class="sbtank"><b>' + esc(name) + ' ×' + (n < 10 ? '0' : '') + n + '</b><span>', l = String(name).charAt(0);
  for (var i = 0; i < Math.min(n, 4); i++) h += '<i>' + esc(l) + '</i>';
  return h + '</span></div>';
}
function wline(name, w) {
  return '<div class="sbw' + (w.own ? '' : ' off') + '">' + svg(iconFor(name)) + '<span>' + esc(name) + '</span>' +
    (!w.own ? '<em>not yet</em>' : w.energy < 0 ? '<em>got it</em>' : bar(w.energy, full())) + '</div>';
}
function weaponsHtml() {
  var L = live, R = G.ram, h = '';
  if (!L) return '<div class="dim">Waiting for the game...</div>';
  if (L.bossHp >= 0) {
    var k = hereBoss();
    h += '<div class="sbboss">' + strip(k >= 0 ? G.bosses[k][0] : 'Boss', L.bossHp + ' / ' + full()) + bar(L.bossHp, full(), 'boss') + '</div>';
  }
  h += '<div class="sbwrap side1st"><div class="sbmain"><div class="sbw buster">' + svg('orb') + '<span>' + esc(R.who ? R.who[1][L.who] + ' Buster' : 'Mega Buster') + '</span></div>';
  if (manual()) {
    h += '<div class="ticks">'; G.bosses.forEach(function (b, k) { h += tickBtn('b' + k, b[1]); }); h += '</div>';
    h += '<div class="dim">Life and lives are read from the game; tap a weapon once its boss is beaten (or on the board). Ticks are kept for each game.</div>';
  } else G.bosses.forEach(function (b, k) { h += wline(b[1], L.weapons[k]); });
  if (R.more.length) h += '<h3>' + esc(G.moreLabel || 'Helpers') + '</h3>';
  R.more.forEach(function (x, i) { var n = moreName(x); if (n) h += wline(n, L.more[i]); });
  h += '</div><div class="sbside">';
  R.tanks.forEach(function (t, i) { h += tanks(t[0], L.tanks[i]); });
  h += '<div class="sblife"><small>LIFE</small><b>' + pts(L.hp) + '</b>' + bar(L.hp, full(), 'life') + '</div>';
  (R.counts || []).forEach(function (c, i) { h += '<div class="sbcount"><b>' + L.counts[i] + '</b> ' + esc(c[0]) + '</div>'; });
  if ((R.flags || []).length) { h += '<div class="ticks">'; R.flags.forEach(function (f, i) { h += '<span class="pill' + (L.flags[i] ? ' on' : '') + '">' + esc(f[0]) + '</span>'; }); h += '</div>'; }
  if (R.plates) {
    var nl = R.plates[1].length, n = 0; for (var i = 0; i < nl; i++) if (L.plates & (1 << i)) n++;
    h += '<div class="sbplates"><small>' + esc((G.platesLabel || 'Beat plates').toUpperCase()) + ' ' + n + ' / ' + nl + '</small><div class="ticks">';
    (G.plateNames || R.plates[1].split('')).forEach(function (c, i) { h += '<span class="pill' + (L.plates & (1 << i) ? ' on' : '') + '">' + c + '</span>'; });
    h += '</div></div>';
  }
  return h + '</div></div>';
}

// ---------------------------------------------------------------- NOTES
function notesHtml() {
  var k = picked(), b = G.bosses[k], found = (G.found && G.found[k]) || [], extra = (G.gives && G.gives[k]) || [], h = '<div class="sbwrap"><div class="sbmain">';
  h += '<div class="sbnote">' + svg(iconFor(b[1])) + '<b>' + esc(b[0]) + '</b><span>pick another on STAGES</span></div>';
  if (found.length || extra.length) {
    h += '<div class="sbchk">';
    found.forEach(function (x, i) { h += tickBtn('f' + k + '-' + i, x); });
    if (extra.length) h += '<div class="dim">Beating ' + esc(b[0]) + ' also gives ' + esc(extra.join(', ')) + '.</div>';
    h += '</div>';
  } else h += '<div class="dim">Nothing else to pick up in this stage.</div>';
  h += weakBox(k) + '</div><div class="sbside"><div class="sblives"><small>LIVES</small>' + svg('orb') + '<b>1-UP ×' + (live ? live.lives : '?') + '</b></div>';
  if (G.bosses.some(function (x) { return x[2]; })) h += '<div class="row"><button id="showweak"' + (showWeak ? ' class="on"' : '') + '>' + (showWeak ? 'HIDE WEAKNESSES' : 'SHOW ALL WEAKNESSES') + '</button></div>';
  h += '</div></div>';
  if (showWeak) {
    var listed = G.bosses.filter(function (x) { return x[2]; });
    if (listed.length) h += '<h3>Weaknesses</h3><div class="weak">' + listed.map(function (x) { return '<span>' + esc(x[0]) + '</span><em>' + esc(x[2]) + '</em>'; }).join('') + '</div>';
  }
  return h + '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
}

window.PACK = {
  name: 'Mega Man Companion',
  pages: [{ id: 'stages', label: 'STAGES' }, { id: 'weapons', label: 'WEAPONS', short: 'ARMS' }, { id: 'notes', label: 'NOTES' }],
  cover: {
    norom: 'Choose your Mega Man ROM (USA: Mega Man 1-6 for the NES, I-V for the Game Boy, 7 for the SNES, Mega Man & Bass for the GBA, the Mega Man 8 disc for the PS1 or Mega Man Powered Up for the PSP) to begin.',
    badrom: 'That file is not one of the Mega Man games this page knows (USA: 1-6 NES, I-V Game Boy, 7 SNES, Mega Man & Bass GBA, 8 PS1, Powered Up PSP).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom, Nintendo or Sony. No game files are included: you use your own.',
  setGame: function (g) { G = MM.GAMES[g] || null; live = null; openStage = -1; return G ? { title: G.title, short: G.short } : null; },
  update: function () { live = readLive(); return live ? stageName(live) : ''; },
  html: function (p) { return !G ? '' : p === 'stages' ? stagesHtml() : p === 'weapons' ? weaponsHtml() : p === 'notes' ? notesHtml() : ''; },
  click: function (p, e) {
    var b = e.target.closest('[data-stage]');
    if (b) { openStage = +b.getAttribute('data-stage'); return true; }
    if (e.target.id === 'showweak') { showWeak = !showWeak; store('showweak', showWeak ? '1' : '0'); return true; }
    return false;
  }
};
})();
