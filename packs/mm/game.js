(function () {
// The Mega Man pack (Mega Man 1-6 for the NES, USA): the INVENTORY, MAP and HELP pages. GPL-3.0-or-later.
// Game facts and RAM addresses are in data.js (MM). The shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
'use strict';
var S = window.SHELL, esc = S.esc, mem = S.mem, store = S.store;
var G = null, live = null, openStage = -1;
var showWeak = store('showweak') === '1';

// ---------------------------------------------------------------- live reading
// Every address the pack reads is below 0x800 (NES work RAM), so it is read in one go each update.
function readLive() {
  var R = G && G.ram;
  if (!R) return null;
  var m = mem(0, 0x800);
  if (m.length < 0x800) return null;
  var at = function (a) { return m[a]; };
  // w = [energy address or null, owned address, owned bit]; bit 0 means "owned unless the byte is 0x80" (MM6)
  var wpn = function (w) {
    var o = at(w[1]);
    return { own: w[2] ? !!(o & w[2]) : o !== 0x80, energy: w[0] === null ? -1 : at(w[0]) & 0x1F };
  };
  var L = { hp: at(R.hp) & 0x1F, lives: Math.max(0, at(R.lives) + (R.livesShown || 0)), stage: at(R.stage) };
  L.tanks = R.tanks.map(function (t) { return at(t[1]); });
  L.weapons = R.weapons.map(wpn);
  L.more = R.more.map(function (x) { return wpn(x.slice(1)); });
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
  return L;
}
function beaten(k) { return !!(live && live.weapons[k] && live.weapons[k].own); }
function nBeaten() { var n = 0; G.bosses.forEach(function (b, k) { if (beaten(k)) n++; }); return n; }
// MM3's Doc Robot stages: done once the castle is open (phase 0x12 or later), or by their bit in phase 9
function docDone(i) {
  if (!live || live.phase === undefined) return false;
  if (live.phase >= 0x12) return true;
  return live.phase === 9 && !!(live.done & G.ram.doneBits[G.docRobot[i]]);
}
function stageName(L) {
  var R = G.ram;
  if (L.stage < G.bosses.length) return G.bosses[L.stage][0] + '\'s stage';
  if (R.stageNames && R.stageNames[L.stage]) return R.stageNames[L.stage];
  return R.fortress && L.stage >= R.fortress[0] ? R.fortress[1] : '';
}
function hereBoss() { return live && live.stage < G.bosses.length ? live.stage : -1; }

function full() { return G.ram.full || 28; }                             // a full bar: 28 points, 27 in MM6
function meter(cur, max) { var pct = max ? Math.max(0, Math.min(100, Math.round(cur * 100 / max))) : 0; return '<i class="meter"><b style="width:' + pct + '%"></b></i>'; }
function wrow(name, w) { return '<div class="wrow' + (w.own ? '' : ' off') + '"><span>' + esc(name) + '</span>' + (!w.own ? '<em>not yet</em>' : w.energy < 0 ? '<em>got it</em>' : meter(w.energy, full())) + '</div>'; }

// ---------------------------------------------------------------- INVENTORY
function invHtml() {
  var L = live, R = G.ram, h = '';
  if (!L) return '<div class="dim">Waiting for the game...</div>';
  if (L.bossHp >= 0) {
    var k = hereBoss();
    h += '<div class="card boss"><div class="top"><b>' + esc(k >= 0 ? G.bosses[k][0] : 'Boss') + ' ' + L.bossHp + ' / ' + full() + '</b>' +
      (k >= 0 && showWeak ? '<span>weak to ' + esc(G.bosses[k][2]) + '</span>' : '<span></span>') + '</div>' + meter(L.bossHp, full()) + '</div>';
  }
  h += '<div class="card"><div class="top"><b>Life ' + L.hp + ' / ' + full() + '</b><span>Lives ' + L.lives + '</span></div>' + meter(L.hp, full()) + '</div>';
  if (R.tanks.length) {
    h += '<div class="ticks">';
    R.tanks.forEach(function (t, i) { h += '<span class="pill' + (L.tanks[i] ? ' on' : '') + '">' + esc(t[0]) + ' ' + L.tanks[i] + '</span>'; });
    h += '</div>';
  }
  h += '<h3>Weapons ' + nBeaten() + ' / ' + G.bosses.length + '</h3>';
  G.bosses.forEach(function (b, k) { h += wrow(b[1], L.weapons[k]); });
  h += '<h3>' + esc(G.moreLabel || 'Helpers') + '</h3>';
  R.more.forEach(function (x, i) { h += wrow(x[0], L.more[i]); });
  if (R.plates) {
    var nl = R.plates[1].length, n = 0; for (var i = 0; i < nl; i++) if (L.plates & (1 << i)) n++;
    h += '<h3>Beat plates ' + n + ' / ' + nl + '</h3><div class="ticks">';
    R.plates[1].split('').forEach(function (c, i) { h += '<span class="pill' + (L.plates & (1 << i) ? ' on' : '') + '">' + c + '</span>'; });
    h += '</div>';
  }
  return h;
}

// ---------------------------------------------------------------- MAP: stage select
function mapHtml() {
  var here = hereBoss(), h = '<h3>Stage select ' + nBeaten() + ' / ' + G.bosses.length + ' beaten</h3><div class="list">';
  G.bosses.forEach(function (b, k) {
    var done = beaten(k), extra = (G.gives && G.gives[k]) || [], found = (G.found && G.found[k]) || [];
    var sub = 'gives ' + b[1] + (extra.length ? ' and ' + extra.join(', ') : '') + (showWeak ? ' · weak to ' + b[2] : '');
    h += '<button data-stage="' + k + '"' + (done ? ' class="on"' : '') + '>' + (done ? '✓ ' : '') + (here === k ? '▶ ' : '') + esc(b[0]) +
      (here === k ? ' (you are here)' : '') + '<small>' + esc(sub) + '</small></button>';
    if (openStage === k) {
      h += '<div class="card"><div class="dim">' + (done ? 'Beaten: you have the ' + esc(b[1]) + '.' : 'Not beaten yet.') + '</div>';
      if (extra.length) h += '<div class="dim">Beating ' + esc(b[0]) + ' also gives: ' + esc(extra.join(', ')) + '.</div>';
      if (found.length) h += '<div class="dim">In this stage:</div><ul>' + found.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      h += '</div>';
    }
  });
  h += '</div>';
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
  var h = '<h3>Weaknesses</h3>';
  if (!showWeak) h += '<div class="dim">Hidden in case you want to work them out.</div><div class="row"><button id="showweak">SHOW WEAKNESSES</button></div>';
  else h += '<div class="weak">' + G.bosses.map(function (b) { return '<span>' + esc(b[0]) + '</span><em>' + esc(b[2]) + '</em>'; }).join('') + '</div>' +
    '<div class="row" style="margin-top:8px"><button id="showweak" class="on">HIDE WEAKNESSES</button></div>';
  return h + '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
}

window.PACK = {
  name: 'Mega Man Companion',
  pages: [{ id: 'inv', label: 'INVENTORY', short: 'ITEMS' }, { id: 'map', label: 'MAP' }, { id: 'help', label: 'HELP' }],
  cover: {
    norom: 'Choose your Mega Man 1-6 ROM (NES, USA) to begin.',
    badrom: 'That file is not Mega Man 1, 2, 3, 4 or 5 for the NES (USA).'
  },
  disclaimer: 'Fan-made and not affiliated with Capcom or Nintendo. No game files are included: you use your own.',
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
