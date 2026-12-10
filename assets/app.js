(function () {
// MMX Companion: the companion page. GPL-3.0-or-later. Shell parts (start screen, states, achievements, settings, debug) are
// from Lufia II Dual by Zu Reviews; game data is in mmx.js.
'use strict';
var N = window.Native, $ = function (id) { return document.getElementById(id); };
function each(sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); }
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function setHtml(el, h) { if (el._h !== h) { el.innerHTML = h; el._h = h; } }
function mem(off, len) { return MMX.hexToBytes(N.mem(off.toString(16) + ':' + len)); }

var page = 'inv', sub = 'main', gameId = 0, G = null;
var showWeak = store('showweak') === '1';

// ---------------------------------------------------------------- checklists (tap to tick; filled from the game once ram is mapped)
var ticks = {};
function tickKey() { return 'ticks-x' + gameId; }
function loadTicks() { try { ticks = JSON.parse(store(tickKey()) || '{}') || {}; } catch (e) { ticks = {}; } }
function saveTicks() { store(tickKey(), JSON.stringify(ticks)); }
function ticked(k) { return !!ticks[k]; }
function tickBtn(k, label) { return '<button data-t="' + esc(k) + '"' + (ticked(k) ? ' class="on"' : '') + '>' + esc(label) + '</button>'; }
function count(prefix, n) { var c = 0; for (var i = 1; i <= n; i++) if (ticked(prefix + i)) c++; return c; }
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-t]');
  if (!b) return;
  var k = b.getAttribute('data-t');
  if (ticks[k]) delete ticks[k]; else ticks[k] = 1;
  saveTicks(); render(true);
});

// ---------------------------------------------------------------- live reading (games whose ram is mapped in mmx.js)
var live = null;
function bits(v) { var n = 0; while (v) { n += v & 1; v >>= 1; } return n; }
function readLive() {
  var R = G && G.ram;
  if (!R) return null;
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
    (L.boss >= 0 && showWeak ? '<span>weak to ' + esc(G.bosses[L.boss][2]) + '</span>' : '<span></span>') + '</div>' + meter(L.bossHp, G.ram.bossFull) + '</div>';
  h += '<div class="card"><div class="top"><b>Life ' + L.hp + ' / ' + L.maxHp + '</b><span>Lives ' + L.lives + '</span></div>' + meter(L.hp, L.maxHp) + '</div>';
  h += '<h3>Heart Tanks ' + L.hearts + ' / ' + G.hearts + '</h3><div class="ticks">';
  if (G.ram.found) G.bosses.forEach(function (b) { var f = L.found[b[0]]; h += '<span class="pill' + (f && f[0] ? ' on' : '') + '">\u2665 ' + esc(b[0].split(' ').pop()) + '</span>'; });
  else for (var i = 0; i < G.hearts; i++) h += '<span class="pill' + (i < L.hearts ? ' on' : '') + '">\u2665</span>';
  h += '</div><h3>Sub Tanks ' + L.subs.filter(function (t) { return t.own; }).length + ' / ' + G.subtanks + '</h3><div class="ticks">';
  L.subs.forEach(function (t, k) { h += '<span class="pill' + (t.own ? ' on' : '') + '">S' + (k + 1) + (t.own ? ' ' + t.fill : '') + '</span>'; });
  h += '</div><h3>Armor</h3><div class="ticks">';
  G.armor.forEach(function (a, k) { h += '<span class="pill' + (L.armor[k] ? ' on' : '') + '">' + esc(a) + '</span>'; });
  h += '</div><h3>Weapons</h3>';
  G.bosses.forEach(function (b, k) {
    var w = L.weapons[k];
    h += '<div class="wrow' + (w && w.own ? '' : ' off') + '"><span>' + esc(b[1]) + '</span>' + (w && w.own ? meter(w.energy, G.ram.weaponFull) : '<em>not yet</em>') + '</div>';
  });
  (G.ram.moreWeapons || []).forEach(function (m, k) {
    var w = L.more[k];
    h += '<div class="wrow' + (w.own ? '' : ' off') + '"><span>' + esc(m[0]) + '</span>' + (w.own ? meter(w.energy, G.ram.weaponFull) : '<em>not yet</em>') + '</div>';
  });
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
function beaten(k) { return live ? !!(live.weapons[k] && live.weapons[k].own) : ticked('b' + k); }

function invHtml() {
  if (live) return liveInvHtml(live);
  var h = '';
  if (!G.ram) h += '<div class="warn">Live reading is not wired up yet: tap to tick what you have. Ticks are kept for each game.</div>';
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
var lastTitle = null;
function setTitle(stage) {                                           // the full name, or the short one on a small pane (CSS)
  var t = G.title + '|' + stage;
  if (t === lastTitle) return;
  lastTitle = t;
  setHtml($('gname'), '<span class="full">' + esc(G.title) + '</span><span class="short">' + esc(G.short || G.title) + '</span>' + (stage ? ' · ' + esc(stage) : ''));
}
function hunted(k) { return !!(live && live.hunters && live.hunters.some(function (x) { return x.stage > 0 && G.ram.stageBoss[x.stage] === k; })); }
function mapHtml() {
  var nb = 0; G.bosses.forEach(function (b, k) { if (beaten(k)) nb++; });
  var h = '<h3>Stage select ' + nb + ' / 8 beaten</h3><div class="list">';
  G.bosses.forEach(function (b, k) {
    var done = beaten(k), items = G.where && G.where[b[0]];
    var here = live && live.boss === k;
    h += '<button data-stage="' + k + '"' + (done ? ' class="on"' : '') + '>' + (done ? '✓ ' : '') + (here ? '▶ ' : '') + esc(b[0]) + (here ? ' (you are here)' : '') + (hunted(k) ? ' \u00b7 X-Hunter here' : '') +
      '<small>' + esc(b[3]) + ' &middot; weak to ' + esc(b[2]) + (items ? ' &middot; ' + (live && live.found[b[0]] ? live.found[b[0]].filter(Boolean).length + ' / ' : '') + items.length + ' item' + (items.length > 1 ? 's' : '') : '') + '</small></button>';
    if (openStage === k) {
      h += '<div class="card">' + (live ? '<div class="dim">' + (done ? 'Beaten: you have its weapon.' : 'Not beaten yet.') + '</div>' : '<div class="row">' + tickBtn('b' + k, done ? 'BEATEN' : 'MARK AS BEATEN') + '</div>');
      if (items) h += '<div class="dim">In this stage' + (G.whereVerify ? ' (not yet checked in the game)' : '') + ':</div><ul>' + items.map(function (x, i) { var f = live && live.found[b[0]]; return '<li>' + (f ? (f[i] ? '\u2713 ' : '\u2610 ') : '') + esc(x) + (f && f[i] ? ' <span class="dim">(have it)</span>' : '') + '</li>'; }).join('') + '</ul>';
      else h += '<div class="dim">Item locations for this game are not written up yet.</div>';
      h += '</div>';
    }
  });
  return h + '</div><div class="dim">A drawn map of each stage, with your position and the items on it, comes once the game\'s memory is mapped.</div>';
}
$('map').onclick = function (e) {
  var b = e.target.closest('[data-stage]');
  if (!b) return;
  var k = +b.getAttribute('data-stage');
  openStage = openStage === k ? -1 : k;
  render(true);
};

function helpHtml() {
  var h = '<h3>Weaknesses</h3>';
  if (!showWeak) return h + '<div class="dim">Hidden in case you want to work them out.</div><div class="row"><button id="showweak">SHOW WEAKNESSES</button></div>' + tipsHtml();
  h += '<div class="weak">' + G.bosses.map(function (b) { return '<span>' + esc(b[0]) + '</span><em>' + esc(b[2]) + '</em>'; }).join('') + '</div>';
  h += '<div class="row" style="margin-top:8px"><button id="showweak" class="on">HIDE WEAKNESSES</button></div>';
  return h + tipsHtml();
}
function tipsHtml() { return '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }
$('help').onclick = function (e) {
  if (e.target.id !== 'showweak') return;
  showWeak = !showWeak; store('showweak', showWeak ? '1' : '0'); render(true);
};

function render(force) {
  if (!G) return;
  if (force) { $('inv')._h = $('map')._h = $('help')._h = null; }
  if (page === 'inv') setHtml($('inv'), invHtml());
  if (page === 'map') setHtml($('map'), mapHtml());
  if (page === 'help') setHtml($('help'), helpHtml());
}

// ---------------------------------------------------------------- RetroAchievements
var raSt = null, raList = null, raAt = 0, raUnlocked = -1, toasts = [], toasting = false;
function raPull(force) {
  var now = Date.now();
  if (!force && now - raAt < 1000) return;
  raAt = now;
  try { raSt = JSON.parse(N.raStatus()); } catch (e) { raSt = null; return; }
  if (raSt.game !== 2) { raList = null; raUnlocked = -1; return; }
  if (!raList || raSt.unlocked !== raUnlocked) { try { raList = JSON.parse(N.raList()); } catch (e) { raList = []; } raUnlocked = raSt.unlocked; }
}
function raHtml() {
  var s = raSt;
  if (!s) return '<p class="dim">RetroAchievements is not available.</p>';
  if (s.login === 1) return '<p class="dim">Signing in...</p>';
  if (s.login !== 2) return '<p class="dim">Sign in with your retroachievements.org account. Softcore only, since save states stay available. Your password is sent once and not kept; only a login token is stored on this device.</p>' +
    (s.lerr ? '<p style="color:#ff8f86">' + esc(s.lerr) + '</p>' : '') + '<button data-ra="login">SIGN IN</button>';
  var h = '<div class="row"><b>' + esc(s.name || s.user) + '</b><button data-ra="logout">SIGN OUT</button></div>';
  if (s.game === 0) return h + '<p class="dim">No game loaded yet.</p>';
  if (s.game === 1) return h + '<p class="dim">Loading achievements...</p>';
  if (s.game === 3) return h + '<p style="color:#ff8f86">' + esc(s.gerr || 'Could not load this game.') + '</p>';
  h += '<h3>' + esc(s.title) + '</h3><div class="dim">' + s.unlocked + ' / ' + s.count + ' achievements &middot; ' + s.ptsu + ' / ' + s.pts + ' points</div>';
  (raList || []).forEach(function (b) {
    h += '<h3>' + esc(b.b) + '</h3>';
    b.a.forEach(function (a) {
      h += '<div class="ra' + (a.u ? '' : ' lk') + '"><img src="' + esc(a.img) + '" alt=""><div><b>' + esc(a.t) + '</b>' + esc(a.d) + (a.pr ? ' &middot; ' + esc(a.pr) : '') + '</div><span>' + (+a.p) + '</span></div>';
    });
  });
  return h;
}
$('ra').onclick = function (e) {
  var b = e.target.closest('[data-ra]');
  if (!b) return;
  if (b.getAttribute('data-ra') === 'login') N.raPrompt(); else N.raLogout();
  raPull(true); setHtml($('ra'), raHtml());
};
function toastNext() {
  var t = $('toast');
  if (!toasts.length) { toasting = false; return; }
  toasting = true;
  var e = toasts.shift();
  t.innerHTML = (e.img ? '<img src="' + esc(e.img) + '" alt="">' : '') + '<div><b>' + esc(e.title) + '</b><br>' + esc(e.sub) + '</div>';
  t.className = 'show';
  setTimeout(function () { t.className = ''; setTimeout(toastNext, 400); }, 5000);
}
function raEvents() {
  for (var i = 0; i < 6; i++) {
    var r = N.raPoll();
    if (!r) break;
    var e;
    try { e = JSON.parse(r); } catch (x) { continue; }
    if (e.t === 'ach') toasts.push({ title: 'Achievement unlocked: ' + e.title, sub: e.desc + ' (' + e.pts + ' pts)', img: e.img });
    else if (e.t === 'done') toasts.push({ title: 'All achievements earned!', sub: 'Game mastered.' });
    else if (e.t === 'game') { raPull(true); if (raSt) toasts.push({ title: raSt.title, sub: raSt.unlocked + ' / ' + raSt.count + ' achievements', img: raSt.img }); }
    else if (e.t === 'err') toasts.push({ title: 'RetroAchievements error', sub: e.msg });
    else if (e.t === 'off') toasts.push({ title: 'RetroAchievements offline', sub: 'Unlocks are sent when the connection is back.' });
  }
  if (toasts.length && !toasting) toastNext();
}

// ---------------------------------------------------------------- settings and debug
function gear() {
  each('#p-gear > div', function (d) { d.hidden = d.id !== 'g-' + sub; });
  if (sub === 'ra') { raPull(true); setHtml($('ra'), raHtml()); return; }
  if (sub !== 'main') return;
  var f = N.filter();
  each('#filters button', function (b, i) { b.classList.toggle('on', i === f); b.onclick = function () { N.setFilter(i); gear(); }; });
  var sp = N.ffSpeed();
  each('#speeds button', function (b) { var v = parseInt(b.textContent, 10); b.classList.toggle('on', v === sp); b.onclick = function () { N.setFfSpeed(v); gear(); }; });
  $('ffmusic').classList.toggle('on', N.ffMusic());
  $('amb').classList.toggle('on', N.ambient());
  var spl = N.split ? N.split() : 1;
  each('#split button', function (b, i) { b.classList.toggle('on', i === spl); b.onclick = function () { N.setSplit(i); gear(); }; });
  $('map-label').classList.toggle('on', N.labelButtons()); $('map-pos').classList.toggle('on', !N.labelButtons());
  $('about').textContent = N.romName() + '\nMMX Companion ' + N.version();
  raPull(true);
  $('ra-line').textContent = raSt && raSt.login === 2 ? 'RetroAchievements: ' + (raSt.name || raSt.user) + (raSt.game === 2 ? ' · ' + raSt.unlocked + '/' + raSt.count : '') : 'RetroAchievements: signed out';
}
each('[data-g]', function (b) { b.onclick = function () { sub = b.getAttribute('data-g'); gear(); $('p-gear').scrollTop = 0; }; });
$('ffmusic').onclick = function () { N.setFfMusic(!N.ffMusic()); gear(); };
$('amb').onclick = function () { N.setAmbient(!N.ambient()); gear(); };
$('map-label').onclick = function () { N.setLabelButtons(true); gear(); };
$('map-pos').onclick = function () { N.setLabelButtons(false); gear(); };
var resetArmed = false;
$('reset').onclick = function () {
  if (!resetArmed) { resetArmed = true; this.textContent = 'TAP AGAIN TO CLEAR'; this.classList.add('on'); return; }
  resetArmed = false; this.textContent = "CLEAR THIS GAME'S TICKS"; this.classList.remove('on');
  ticks = {}; saveTicks();
};
$('change').onclick = $('pick').onclick = function () { N.pickRom(); };
$('go').onclick = function () { N.begin(); };

var snapshot = null;
function debug() {
  $('diag').textContent = N.diag();
  var a = parseInt($('addr').value, 16) || 0, b = mem(a, 96), out = '';
  for (var i = 0; i < b.length; i += 8)
    out += MMX.hex(a + i, 5) + '  ' + Array.from(b.slice(i, i + 8), function (v) { return MMX.hex(v, 2); }).join(' ') + '\n';
  $('memview').textContent = out;
}
$('snap').onclick = function () { snapshot = mem(0, 0x20000); $('diffview').textContent = snapshot.length ? 'Snapshot taken.' : 'Game not running.'; };
$('diff').onclick = function () {
  if (!snapshot) { $('diffview').textContent = 'Take a snapshot first.'; return; }
  var d = MMX.diffBytes(snapshot, mem(0, 0x20000), 0);
  $('diffview').textContent = d.length + ' bytes changed\n' + d.slice(0, 300).map(function (x) { return MMX.hex(x.addr, 5) + ' ' + MMX.hex(x.from, 2) + '>' + MMX.hex(x.to, 2); }).join('\n');
};
$('dump').onclick = function () { var f = N.dumpRam(); $('diffview').textContent = f ? 'Saved ' + f : 'Could not save.'; };

// ---------------------------------------------------------------- tabs, buttons, the loop
function show(p) {
  if (p === 'gear') sub = 'main';
  page = p;
  each('.page', function (s) { s.classList.toggle('on', s.id === 'p-' + p); });
  each('nav [data-p]', function (b) { b.classList.toggle('on', b.getAttribute('data-p') === p); });
  if (p === 'gear') gear();
  $('p-' + p).scrollTop = 0;
  render(true);
}
each('nav [data-p]', function (b) { b.onclick = function () { show(b.getAttribute('data-p')); }; });
window.onRom = function () { gameId = 0; tick(); };

$('ff').onclick = function () { this.classList.toggle('on', N.toggleFastForward()); };
function statesUI() {
  var s = $('states'), times = N.slots().split(',');
  s.innerHTML = '';
  var close = document.createElement('button'); close.textContent = 'BACK TO GAME';
  close.onclick = function () { s.style.display = 'none'; N.stateMenu(false); };
  s.appendChild(close);
  var h = document.createElement('h3'); h.textContent = 'Save states'; s.appendChild(h);
  times.forEach(function (t, i) {
    var row = document.createElement('div'); row.className = 'slot';
    var data = +t ? N.slotImage(i + 1) : '', pic = document.createElement(data ? 'img' : 'div');
    if (data) pic.src = 'data:image/png;base64,' + data; else pic.className = 'nopic';
    row.appendChild(pic);
    var label = document.createElement('span');
    label.textContent = (i + 1) + '. ' + (+t ? new Date(+t).toLocaleString() : 'empty');
    row.appendChild(label);
    [['SAVE', true], ['LOAD', !!+t]].forEach(function (a) {
      if (!a[1]) return;
      var b = document.createElement('button'), armed = false; b.textContent = a[0];
      b.onclick = function () {                       // two taps: the first asks
        if (!armed && (a[0] === 'LOAD' || +t)) { armed = true; b.textContent = a[0] + '? TAP AGAIN'; b.classList.add('on'); return; }
        if (a[0] === 'SAVE') N.saveSlot(i + 1); else N.loadSlot(i + 1);
        s.style.display = 'none'; N.stateMenu(false);
      };
      row.appendChild(b);
    });
    s.appendChild(row);
  });
}
$('stbtn').onclick = function () { if (N.problem()) return; N.stateMenu(true); statesUI(); $('states').style.display = 'block'; };

var COVER = {
  norom: 'Choose your Mega Man X, X2 or X3 ROM (SNES, USA) to begin.',
  badrom: 'That file is not Mega Man X, X2 or X3 for the SNES (USA).',
  start: 'Press START or A to continue.',
  loading: 'Loading...',
  error: 'The emulator stopped. Choose the ROM again or restart the app.'
};
var n = 0;
function tick() {
  var p = N.problem();
  $('cover').style.display = p ? 'flex' : 'none';
  if (p) {
    $('msg').textContent = COVER[p] || p;
    $('go').style.display = p === 'start' ? '' : 'none';
    $('pick').style.display = p === 'loading' ? 'none' : '';
    $('pick').textContent = p === 'start' ? 'CHANGE GAME' : 'CHOOSE ROM';
    $('ver').textContent = 'version ' + N.version();
    return;
  }
  var g = N.game();
  if (g !== gameId) { gameId = g; G = MMX.GAMES[g] || null; loadTicks(); openStage = -1; if (G) setTitle(''); render(true); }
  live = readLive();
  if (G) setTitle(live ? stageName(live) : '');
  raEvents();
  $('ff').classList.toggle('on', N.fastForward());
  if (++n % 5 === 0) {
    render(false);
    if (page === 'gear' && sub === 'ra') { raPull(false); setHtml($('ra'), raHtml()); }
    if (page === 'gear' && sub === 'debug') debug();
  }
}
setInterval(tick, 150);
tick();
})();
