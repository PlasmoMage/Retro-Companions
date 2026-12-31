(function () {
// The companion page's shell: start screen, save states, achievements, settings, debug, the tab bar and the loop.
// GPL-3.0-or-later. From Lufia II Dual by Zu Reviews. Nothing here knows the game: the pack (packs/NAME/game.js) sets
// window.PACK and draws its own pages. See docs/TEMPLATE.md for what a pack provides.
'use strict';
var N = window.Native, $ = function (id) { return document.getElementById(id); };
function each(sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); }
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function setHtml(el, h) { if (el._h !== h) { el.innerHTML = h; el._h = h; } }
function hex(v, n) { var s = (v >>> 0).toString(16).toUpperCase(); while (s.length < n) s = '0' + s; return s; }
function hexToBytes(h) {
  var out = new Uint8Array((h || '').length >> 1);
  for (var i = 0; i < out.length; i++) out[i] = parseInt(h.substr(i * 2, 2), 16);
  return out;
}
function diffBytes(a, b, base) {
  var out = [], n = Math.min(a.length, b.length);
  for (var i = 0; i < n; i++) if (a[i] !== b[i]) out.push({ addr: base + i, from: a[i], to: b[i] });
  return out;
}
/** len bytes of the game's address space from offset off (SNES work RAM: 7E0000 = 0; NES and GBA: native/l2core.h), as a
 *  Uint8Array; empty while no game runs. */
function mem(off, len) { return hexToBytes(N.mem(off.toString(16) + ':' + len)); }

var P = null, page = '', sub = 'main', gameId = 0, hasGame = false;

// ---------------------------------------------------------------- checklists: data-t buttons tick and untick, kept per game
var ticks = {};
function tickKey() { return 'ticks-x' + gameId; }
function loadTicks() { try { ticks = JSON.parse(store(tickKey()) || '{}') || {}; } catch (e) { ticks = {}; } }
function saveTicks() { store(tickKey(), JSON.stringify(ticks)); }
function ticked(k) { return !!ticks[k]; }
function tickBtn(k, label) { return '<button data-t="' + esc(k) + '"' + (ticked(k) ? ' class="on"' : '') + '>' + esc(label) + '</button>'; }
function count(prefix, n) { var c = 0; for (var i = 1; i <= n; i++) if (ticked(prefix + i)) c++; return c; }
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-t]');
  if (!b || (P && P.ownTicks)) return;                                // the one app's packs keep their own ticks (packworker.js)
  var k = b.getAttribute('data-t');
  if (ticks[k]) delete ticks[k]; else ticks[k] = 1;
  saveTicks(); render(true);
});

// What a pack may use. Set before the pack's scripts run (index.html loads this file first).
window.SHELL = { N: N, $: $, each: each, store: store, esc: esc, setHtml: setHtml, mem: mem, hex: hex, hexToBytes: hexToBytes,
  diffBytes: diffBytes, ticked: ticked, tickBtn: tickBtn, count: count, render: function (f) { render(f); }, start: start,
  show: function (p) { if ($('p-' + p)) show(p); }, page: function () { return page; } };
/** RetroAchievements pictures: the one app's page may load nothing from outside, so the app fetches them (LinkActivity.serve). */
function raImg(u) {
  var m = /^https:\/\/media\.retroachievements\.org\/(.*)$/.exec(u || '');
  return m && location.host === 'appassets.androidplatform.net' ? '/ra/' + m[1] : u;
}

// ---------------------------------------------------------------- the pack's pages and the title bar
var title = null, lastTitle = null;
function setTitle(stage) {                                           // the full name, or the short one on a small pane (CSS)
  var t = title ? title.title + '|' + stage : '';
  if (t === lastTitle) return;
  lastTitle = t;
  setHtml($('gname'), title ? '<span class="full">' + esc(title.title) + '</span><span class="short">' + esc(title.short || title.title) + '</span>' + (stage ? ' · ' + esc(stage) : '') : esc(P.name));
}
function render(force) {
  if (!hasGame || !P) return;
  P.pages.forEach(function (pg) {
    var el = $(pg.id);
    if (force) el._h = null;
    if (page === pg.id) setHtml(el, P.html(pg.id));
  });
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
    (s.lerr ? '<p class="bad">' + esc(s.lerr) + '</p>' : '') + '<button data-ra="login">SIGN IN</button>';
  var h = '<div class="row"><b>' + esc(s.name || s.user) + '</b><button data-ra="logout">SIGN OUT</button></div>';
  if (s.game === 0) return h + '<p class="dim">No game loaded yet.</p>';
  if (s.game === 1) return h + '<p class="dim">Loading achievements...</p>';
  if (s.game === 3) return h + '<p class="bad">' + esc(s.gerr || 'Could not load this game.') + '</p>';
  h += '<h3>' + esc(s.title) + '</h3><div class="dim">' + s.unlocked + ' / ' + s.count + ' achievements &middot; ' + s.ptsu + ' / ' + s.pts + ' points</div>';
  (raList || []).forEach(function (b) {
    h += '<h3>' + esc(b.b) + '</h3>';
    b.a.forEach(function (a) {
      h += '<div class="ra' + (a.u ? '' : ' lk') + '"><img src="' + esc(raImg(a.img)) + '" alt=""><div><b>' + esc(a.t) + '</b>' + esc(a.d) + (a.pr ? ' &middot; ' + esc(a.pr) : '') + '</div><span>' + (+a.p) + '</span></div>';
    });
  });
  return h;
}
// ---------------------------------------------------------------- cheats (the one app: typed codes, kept per game by the app)
function library() { return !!(N.library && N.library()); }
/** The one app with a checklist game open: no emulator, so no states, fast-forward, achievements or cheats (index.html .emu). */
var CHECK = !!(N.checklist && N.checklist());
if (CHECK) document.body.classList.add('checklist');
var cheatArmed = -1;
/** The cheat file part of CHEATS: a RetroArch .cht found in the ROM folder or picked, one switch per cheat. */
function cheatFileHtml() {
  var f = null;
  try { f = N.cheatFile ? JSON.parse(N.cheatFile()) : null; } catch (e) { }
  var h = '<h3>Cheat file</h3>';
  if (!f || !f.list) {
    h += f && f.src === 'off' ? '<p class="dim">The cheat file was removed for this game, so the one in the ROM folder is no longer loaded by itself. Load a file to use one again.</p>' :
      '<p class="dim">No cheat file for this game. A RetroArch cheat file (.cht) in your ROM folder as <b>' + esc(N.cheatFileHint()) +
      '</b> is found when the game starts; or load one from anywhere.</p>';
    return h + '<div class="row"><button data-c="fpick">LOAD A CHEAT FILE</button></div>';
  }
  var on = 0, ok = 0;
  f.list.forEach(function (c) { if (c.on) on++; if (c.ok) ok++; });
  h += '<div class="dim">' + esc(f.label) + (f.src === 'auto' ? ' (from the ROM folder)' : '') + ' &middot; ' + f.list.length + ' cheats, ' + on + ' on' +
    (ok < f.list.length ? ', ' + (f.list.length - ok) + ' not supported' : '') + '</div>' +
    '<div class="row"><button data-c="fpick">LOAD ANOTHER FILE</button><button data-c="foff">ALL OFF</button>' +
    '<button data-c="fdel"' + (cheatArmed === 'fdel' ? ' class="on">TAP AGAIN TO REMOVE' : '>REMOVE FILE') + '</button></div>';
  f.list.forEach(function (c, i) {
    h += '<div class="cht">' + (c.ok ? '<button data-c="fon" data-i="' + i + '"' + (c.on ? ' class="on">ON' : '>OFF') + '</button>' : '<button disabled>&ndash;</button>') +
      '<span>' + esc(c.d) + '<small>' + esc(c.ok ? (c.c !== c.d ? c.c : '') : c.why) + '</small></span></div>';
  });
  return h;
}
var CHEAT_HELP = {
  nes: 'Game Genie codes (SXIOPO, 8 letters too) and raw codes (0075:09, or 0075?05:09 to change 05 only). Join codes with + to make one cheat. ',
  md: 'Game Genie codes (ABCD-EFGH) and Pro Action Replay codes (FF0010:09 sets one byte of work RAM, FF0010:0009 two; a ROM address patches the ROM). Join codes with + to make one cheat. ',
  snes: 'Game Genie codes (DD32-6DAD) and Pro Action Replay codes (7E0DCF0F or 7E0DCF:0F; work RAM is set every frame, a ROM address patches the ROM). Join codes with + to make one cheat. ',
  gba: 'GameShark and Action Replay codes (lines of XXXXXXXX YYYYYYYY) and CodeBreaker codes (XXXXXXXX YYYY). Type a code\'s lines one after another, with spaces between. ',
  nds: 'Action Replay DS codes (lines of XXXXXXXX YYYYYYYY, up to 64). Type a code\'s lines one after another, with spaces between. ',
  psx: 'GameShark codes (lines of XXXXXXXX YYYY, such as 800F0010 03E7). Type a code\'s lines one after another, with spaces between. ',
  gb: 'GameShark codes (01VVLLHH: 01FF16D0 shows FF at D016 whenever the game reads it) and Game Genie codes (ABC-DEF or ABC-DEF-GHI). Join codes with + to make one cheat. '
};
function cheatsHtml() {
  var l = [];
  try { l = JSON.parse(N.cheatList()); } catch (e) { }
  var h = N.cheated() ? '<p class="warn">A cheat was used this session: achievements are off until the game is started again from the library.</p>' : '';
  h += cheatFileHtml() + '<h3>Typed codes</h3><div class="row"><button data-c="add">ADD A CODE</button></div>' +
    '<p class="dim">' + (CHEAT_HELP[N.system ? N.system() : 'nes'] || CHEAT_HELP.nes) +
    'Once a cheat is used, achievements stay off until the game is started again from the library. ' +
    'A cheat can also change what the companion page shows (lives stuck at 9, say).</p>';
  if (!l.length) return h + '<p class="dim">No typed codes for this game.</p>';
  l.forEach(function (c, i) {
    h += '<div class="card"><div class="top"><b>' + esc(c.d || c.c) + '</b><span>' + (c.d ? esc(c.c) : '') + '</span></div><div class="row" style="margin:6px 0 0">' +
      '<button data-c="on" data-i="' + i + '"' + (c.on ? ' class="on"' : '') + '>' + (c.on ? 'ON' : 'OFF') + '</button>' +
      '<button data-c="del" data-i="' + i + '"' + (cheatArmed === i ? ' class="on"' : '') + '>' + (cheatArmed === i ? 'TAP AGAIN TO REMOVE' : 'REMOVE') + '</button></div></div>';
  });
  return h;
}
$('cheats').onclick = function (e) {
  var b = e.target.closest('[data-c]');
  if (!b) return;
  var c = b.getAttribute('data-c'), i = +b.getAttribute('data-i');
  if (c === 'add') N.cheatPrompt();
  else if (c === 'on') N.cheatSwitch(i, !b.classList.contains('on'));
  else if (c === 'del') { if (cheatArmed !== i) { cheatArmed = i; } else { cheatArmed = -1; N.cheatRemove(i); } }
  else if (c === 'fon') N.cheatFileSwitch(i, !b.classList.contains('on'));
  else if (c === 'fpick') N.cheatFilePick();
  else if (c === 'foff') N.cheatFileAllOff();
  else if (c === 'fdel') { if (cheatArmed !== 'fdel') { cheatArmed = 'fdel'; } else { cheatArmed = -1; N.cheatFileRemove(); } }
  if (c !== 'del' && c !== 'fdel') cheatArmed = -1;
  setHtml($('cheats'), cheatsHtml());
};
window.onCheats = function () { if (sub === 'cheats') setHtml($('cheats'), cheatsHtml()); };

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
  t.innerHTML = (e.img ? '<img src="' + esc(raImg(e.img)) + '" alt="">' : '') + '<div><b>' + esc(e.title) + '</b><br>' + esc(e.sub) + '</div>';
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
function applyFont() { document.documentElement.className = store('font') || ''; }   // '' = clear (Roboto), f-pixel = the old pixel font
applyFont();
/** The themes (themes.css): id, name, and the colours of its swatch. The app keeps the choice for both the page and the
 *  library (Native.theme, from the app's pack.json "theme" until the player picks one); a pack can't change it. */
var THEMES = [['gothic', 'GOTHIC CLASSIC', '#5a0a0e,#151417,#f0d58a,#4b2a6b'], ['pixel', 'RETRO PIXEL', '#1f4fe0,#0b1640,#f7df7a,#1aa34a'],
  ['neon', 'ARCADE NEON', '#00e5ff,#1a0a2e,#ff2bd6,#ffe14d'], ['grimoire', 'ARCANE GRIMOIRE', '#5a1020,#f3e2bf,#d9a441,#0e3b2a'],
  ['slate', 'MODERN SLATE', '#0f9e9e,#1b232b,#aebfd0,#19d3c5'], ['sticker', 'STICKER ALBUM', '#f6dbe3,#fffaf0,#ffe48a,#c2255c'],
  ['hunter', 'HUNTER CONSOLE', '#08131f,#0e2136,#2bc4f5,#ffc21a'], ['crystal', 'CRYSTAL MENU', '#13153a,#1b1e4b,#b8bde0,#cdc6f8'],
  ['visor', 'VISOR HUD', '#061218,#0a1d24,#5fe3f3,#ff4d5a'],
  ['adventurer', "ADVENTURER'S SLATE", '#dde2d8,#22302c,#5fd8e4,#c9b47a'],
  ['weyard', 'WEYARD ATLAS', '#172a42,#eedfbb,#b5852e,#9a2617']];
// a franchise app offers only Modern Slate and its own theme (Native.themes: the offered ids; absent or empty: all)
THEMES = (function (l) { return l.length ? THEMES.filter(function (x) { return l.indexOf(x[0]) >= 0; }) : THEMES; })(N.themes ? String(N.themes() || '').split(',').filter(Boolean) : []);
function theme() {
  var t = N.theme ? N.theme() : store('theme');
  return THEMES.some(function (x) { return x[0] === t; }) ? t : 'slate';
}
function applyTheme() { document.documentElement.setAttribute('data-theme', theme()); }
applyTheme();
function swatch(c) {
  var l = c.split(','), g = l.map(function (x, i) { return x + ' ' + (i * 100 / l.length) + '% ' + ((i + 1) * 100 / l.length) + '%'; });
  return '<span class="sw" style="background:linear-gradient(90deg,' + g.join(',') + ')"></span>';
}
function gear() {
  each('#p-gear > div', function (d) { d.hidden = d.id !== 'g-' + sub; });
  if (sub === 'ra') { raPull(true); setHtml($('ra'), raHtml()); return; }
  if (sub === 'cheats') { cheatArmed = -1; setHtml($('cheats'), cheatsHtml()); return; }
  if (sub !== 'main') return;
  var f = N.filter();
  each('#filters button', function (b, i) { b.classList.toggle('on', i === f); b.onclick = function () { N.setFilter(i); gear(); }; });
  var sp = N.ffSpeed();
  each('#speeds button', function (b) { var v = parseInt(b.textContent, 10); b.classList.toggle('on', v === sp); b.onclick = function () { N.setFfSpeed(v); gear(); }; });
  $('ffmusic').classList.toggle('on', N.ffMusic());
  $('amb').classList.toggle('on', N.ambient());
  var spl = N.split ? N.split() : 1;
  each('#split button', function (b) { var v = +b.getAttribute('data-v'); b.classList.toggle('on', v === spl); b.onclick = function () { N.setSplit(v); gear(); }; });
  var ds = !!(N.ds && N.ds());
  $('dsset').hidden = !ds;
  if (ds) each('#dslayout button', function (b) { var v = +b.getAttribute('data-v'); b.classList.toggle('on', v === N.dsLayout()); b.onclick = function () { N.setDsLayout(v); gear(); }; });
  var dk = null; try { dk = N.discs ? JSON.parse(N.discs() || 'null') : null; } catch (e) { }
  $('discset').hidden = !(dk && dk.list && dk.list.length > 1);
  if (dk && dk.list) {
    setHtml($('discs'), dk.list.map(function (n, i) { return '<button data-v="' + i + '" title="' + esc(n) + '">DISC ' + (i + 1) + '</button>'; }).join(''));
    each('#discs button', function (b) { var v = +b.getAttribute('data-v'); b.classList.toggle('on', v === dk.in); b.onclick = function () { if (v !== dk.in) { N.setDisc(v); setTimeout(gear, 400); } }; });
  }
  var th = theme();
  setHtml($('themeset'), THEMES.map(function (x) { return '<button data-th="' + x[0] + '"' + (x[0] === th ? ' class="on"' : '') + '>' + swatch(x[2]) + x[1] + '</button>'; }).join(''));
  each('#themeset button', function (b) { b.onclick = function () { var t = b.getAttribute('data-th'); if (N.setTheme) N.setTheme(t); else store('theme', t); applyTheme(); gear(); }; });
  each('#fontset button', function (b) { var f = b.getAttribute('data-f'); b.classList.toggle('on', f === (store('font') || '')); b.onclick = function () { store('font', f); applyFont(); gear(); }; });
  if (N.systemLabel) $('map-pos').textContent = 'MATCH ' + N.systemLabel() + ' POSITIONS';
  var md = !!(N.system && N.system() === 'md');                         // the Genesis is always mapped by position
  $('map-row').style.display = md ? 'none' : ''; $('map-md').style.display = md ? '' : 'none';
  $('map-label').classList.toggle('on', N.labelButtons()); $('map-pos').classList.toggle('on', !N.labelButtons());
  $('about').textContent = N.romName() + '\n' + (library() ? (N.appName ? N.appName() : 'Retro Companions') : P.name) + ' ' + N.version() + (P.about ? '\n' + P.about : '');
  var mp = P.pages.filter(function (pg) { return pg.menu; });                  // pages kept in this menu, not on the bar
  setHtml($('packmenu'), mp.map(function (pg) { return '<button class="wide" data-pm="' + esc(pg.id) + '">' + esc(pg.label) + (pg.line ? '<small>' + esc(pg.line) + '</small>' : '') + '</button>'; }).join(''));
  each('#packmenu [data-pm]', function (b) { b.onclick = function () { show(b.getAttribute('data-pm')); }; });
  if (P.gear) P.gear($('packset'));
  $('exportset').hidden = library() || CHECK || !N.exportSaves;
  if (library()) {
    $('cheat-btn').style.display = '';
    var on = 0; try { JSON.parse(N.cheatList()).forEach(function (c) { if (c.on) on++; }); } catch (e) { }
    try { var cf = JSON.parse(N.cheatFile()); if (cf && cf.list) cf.list.forEach(function (c) { if (c.on) on++; }); } catch (e) { }
    $('cheat-line').textContent = on ? on + ' switched on' + (N.cheated() ? ' · achievements off' : '') : 'Cheat files and typed codes';
    $('change').textContent = 'BACK TO LIBRARY';
  }
  if (CHECK) return;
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
  if (P.clearTicks) P.clearTicks(); else { ticks = {}; saveTicks(); }
};
$('change').onclick = $('pick').onclick = function () { N.pickRom(); };
$('go').onclick = function () { N.begin(); };
$('export').onclick = function () { $('export-line').textContent = ''; N.exportSaves(); };
/** LinkActivity calls this when an export ends: how many games' saves were copied, or what went wrong. */
window.exportDone = function (text) { $('export-line').textContent = text; };

var snapshot = null;
function debug() {
  $('diag').textContent = N.diag();
  var a = parseInt($('addr').value, 16) || 0, b = mem(a, 96), out = '';
  for (var i = 0; i < b.length; i += 8)
    out += hex(a + i, memSize() > 0xFFFFF ? 6 : 5) + '  ' + Array.from(b.slice(i, i + 8), function (v) { return hex(v, 2); }).join(' ') + '\n';
  $('memview').textContent = out;
}
function memSize() { return N.memSize ? N.memSize() : 0x20000; }
$('snap').onclick = function () { snapshot = mem(0, memSize()); $('diffview').textContent = snapshot.length ? 'Snapshot taken.' : 'Game not running.'; };
$('diff').onclick = function () {
  if (!snapshot) { $('diffview').textContent = 'Take a snapshot first.'; return; }
  var d = diffBytes(snapshot, mem(0, memSize()), 0);
  $('diffview').textContent = d.length + ' bytes changed\n' + d.slice(0, 300).map(function (x) { return hex(x.addr, memSize() > 0xFFFFF ? 6 : 5) + ' ' + hex(x.from, 2) + '>' + hex(x.to, 2); }).join('\n');
};
$('dump').onclick = function () { var f = N.dumpRam(); $('diffview').textContent = f ? 'Saved ' + f : 'Could not save.'; };

// ---------------------------------------------------------------- tabs, buttons, the loop
function show(p) {
  if (p === 'gear') sub = 'main';
  page = p;
  each('.page', function (s) { s.classList.toggle('on', s.id === 'p-' + p); });
  var inMenu = P && P.pages.some(function (pg) { return pg.menu && pg.id === p; });  // a menu page lights the gear
  each('nav [data-p]', function (b) { b.classList.toggle('on', b.getAttribute('data-p') === p || (inMenu && b.getAttribute('data-p') === 'gear')); });
  if (p === 'gear') gear();
  $('p-' + p).scrollTop = 0;
  render(true);
}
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
  norom: 'Choose your ROM to begin.',
  badrom: 'That file is not one of the games this app plays.',
  start: 'Press START or A to continue.',
  loading: 'Loading...',
  importing: 'Copying the ROM...',
  error: 'The emulator stopped. Choose the ROM again or restart the app.'
};
var n = 0, coverShown = false;
function tick() {
  var p = N.problem();
  if (!!p !== coverShown) { coverShown = !!p; if (N.cover) N.cover(coverShown); }   // swipe mode keeps the page open for it
  $('cover').style.display = p ? 'flex' : 'none';
  if (p) {
    $('msg').textContent = (COVER[p] || p) + (p === 'importing' && N.importProgress() > 0 ? ' ' + N.importProgress() + '%' : '');
    $('go').style.display = p === 'start' ? '' : 'none';
    $('pick').style.display = p === 'loading' || p === 'importing' ? 'none' : '';
    $('pick').textContent = library() ? 'LIBRARY' : p === 'start' ? 'CHANGE GAME' : 'CHOOSE ROM';
    $('ver').textContent = 'version ' + N.version();
    return;
  }
  var g = N.game();
  if (g !== gameId) { gameId = g; title = P.setGame(g); hasGame = !!title; loadTicks(); lastTitle = null; applyTabs(title); render(true); }
  setTitle(hasGame ? P.update() || '' : '');
  if (!CHECK) raEvents();
  $('ff').classList.toggle('on', N.fastForward());
  if (++n % 5 === 0) {
    render(false);
    if (page === 'gear' && sub === 'ra' && !CHECK) { raPull(false); setHtml($('ra'), raHtml()); }
    if (page === 'gear' && sub === 'debug') debug();
  }
}
/** What setGame may add for its game (docs/TEMPLATE.md): tabs, { page id: a label, { label, short, icon }, or '' to
 *  hide that tab }; rail: true for the tabs as a menu down the left of the page where the screen is wide enough; and
 *  mood: a word a theme may use for a variant of itself (themes.css: Crystal Menu's journal and workbench). */
function tabHtml(pg) {
  var ic = ICONS.indexOf(pg.icon) >= 0 ? '<i class="ic ic-' + pg.icon + '"></i>' : '';  // optional, from the built-in set
  return ic + (pg.short ? '<span class="full">' + esc(pg.label) + '</span><span class="short">' + esc(pg.short) + '</span>' : '<span>' + esc(pg.label) + '</span>');
}
function applyTabs(t) {
  var tabs = t && t.tabs || {}, first = null, gone = false;
  P.pages.forEach(function (pg) {
    var b = document.querySelector('nav [data-p="' + pg.id + '"]'), v = tabs[pg.id];
    if (!b) return;
    var o = v == null ? pg : typeof v === 'string' ? (v ? { label: v, icon: pg.icon } : null) : { label: v.label, short: v.short, icon: v.icon || pg.icon };
    b.hidden = !o || !!pg.menu;
    if (!o) { if (page === pg.id) gone = true; return; }
    if (pg.menu) return;
    if (first === null) first = pg.id;
    var h = tabHtml(o);
    if (b._t !== h) { b.innerHTML = h; b._t = h; }
  });
  document.body.classList.toggle('rail', !!(t && t.rail));
  if (t && t.mood) document.documentElement.setAttribute('data-mood', t.mood); else document.documentElement.removeAttribute('data-mood');
  if (gone && first) show(first);
}
/** Called by index.html once the pack's scripts have run: builds the pack's tabs, then starts the loop. */
/** The tab icons a pack may name per page ({"icon": "status"}); drawn by the theme (themes.css, tools/theme_icons.py). */
var ICONS = ['status', 'items', 'guide', 'help', 'map', 'list'];
function start() {
  P = window.PACK;
  document.title = $('cover-name').textContent = P.name;
  $('disclaimer').textContent = P.disclaimer || 'Fan-made. No game files are included: you use your own.';
  for (var k in P.cover || {}) COVER[k] = P.cover[k];
  var gearSec = $('p-gear'), gearBtn = document.querySelector('nav [data-p=gear]');
  P.pages.forEach(function (pg) {
    var sec = document.createElement('section'); sec.className = 'page'; sec.id = 'p-' + pg.id;
    var div = document.createElement('div'); div.id = pg.id; sec.appendChild(div);
    sec.onclick = function (e) { if (P.click && P.click(pg.id, e)) render(true); };
    gearSec.parentNode.insertBefore(sec, gearSec);
    var b = document.createElement('button'); b.setAttribute('data-p', pg.id);
    b.innerHTML = tabHtml(pg);
    if (pg.menu) b.hidden = true;                                           // opened from the gear menu instead
    gearBtn.parentNode.insertBefore(b, gearBtn);
  });
  each('nav [data-p]', function (b) { b.onclick = function () { show(b.getAttribute('data-p')); }; });
  setHtml($('gname'), esc(P.name));
  show(P.pages.filter(function (pg) { return !pg.menu; })[0].id);
  setInterval(tick, 150);
  tick();
}
})();
