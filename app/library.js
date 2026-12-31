// The one app's library: the games in the ROM folder, and the settings for the folders and box art. window.Lib is
// LibraryActivity's bridge; a controller drives the page through LIB.key(). GPL-3.0-or-later.
(function () {
'use strict';
var L = window.Lib, $ = function (id) { return document.getElementById(id); };
var st = null, v = 0, view = 'games', selKey = null;
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
/** The themes, as in shell.js (THEMES): the same choice for the library and the companion page, kept by the app. */
var THEMES = [['gothic', 'GOTHIC CLASSIC', '#5a0a0e,#151417,#f0d58a,#4b2a6b'], ['pixel', 'RETRO PIXEL', '#1f4fe0,#0b1640,#f7df7a,#1aa34a'],
  ['neon', 'ARCADE NEON', '#00e5ff,#1a0a2e,#ff2bd6,#ffe14d'], ['grimoire', 'ARCANE GRIMOIRE', '#5a1020,#f3e2bf,#d9a441,#0e3b2a'],
  ['slate', 'MODERN SLATE', '#0f9e9e,#1b232b,#aebfd0,#19d3c5'], ['sticker', 'STICKER ALBUM', '#f6dbe3,#fffaf0,#ffe48a,#c2255c'],
  ['hunter', 'HUNTER CONSOLE', '#08131f,#0e2136,#2bc4f5,#ffc21a'], ['crystal', 'CRYSTAL MENU', '#13153a,#1b1e4b,#b8bde0,#cdc6f8'],
  ['visor', 'VISOR HUD', '#061218,#0a1d24,#5fe3f3,#ff4d5a'],
  ['adventurer', "ADVENTURER'S SLATE", '#dde2d8,#22302c,#5fd8e4,#c9b47a'],
  ['weyard', 'WEYARD ATLAS', '#172a42,#eedfbb,#b5852e,#9a2617']];
// a franchise app offers only Modern Slate and its own theme (Lib.themes: the offered ids; absent or empty: all)
THEMES = (function (l) { return l.length ? THEMES.filter(function (x) { return l.indexOf(x[0]) >= 0; }) : THEMES; })(L.themes ? String(L.themes() || '').split(',').filter(Boolean) : []);
function theme() { var t = L.theme ? L.theme() : ''; return THEMES.some(function (x) { return x[0] === t; }) ? t : 'slate'; }
function applyTheme() { document.documentElement.setAttribute('data-theme', theme()); }
applyTheme();
function swatch(c) {
  var l = c.split(','), g = l.map(function (x, i) { return x + ' ' + (i * 100 / l.length) + '% ' + ((i + 1) * 100 / l.length) + '%'; });
  return '<span class="sw" style="background:linear-gradient(90deg,' + g.join(',') + ')"></span>';
}
function themesHtml() {
  var th = theme();
  return '<h3>Theme</h3><div class="card"><div class="row" id="themes">' + THEMES.map(function (x) { return btn('th:' + x[0], swatch(x[2]) + x[1], x[0] === th ? ' on' : ''); }).join('') +
    '</div><p class="dim">How the library and the companion page look. Text and numbers stay in a plain face in every theme.</p></div>';
}
function btn(k, label, extra) { return '<button class="nav' + (extra || '') + '" data-k="' + k + '">' + label + '</button>'; }
function tile(g) {
  return '<button class="tile nav" data-k="g' + g.i + '" data-i="' + g.i + '"><div class="art">' +
    (g.art ? '<img src="' + esc(g.art) + '" alt="">' : '<i>' + esc(g.t.replace(/\s*\(.*$/, '')) + '</i>') +
    '</div><span>' + esc(g.t) + '</span></button>';
}

/** A checklist game (no ROM): opens its pack's pages with no game running. */
function listTile(c, i) {
  return '<button class="tile nav" data-k="c' + i + '" data-c="' + i + '"><div class="art"><i>' + esc(c.name.replace(/\s*\(.*$/, '')) +
    '</i></div><span>' + esc(c.name) + (c.label || c.year ? ' &middot; ' + esc([c.label, c.year || ''].filter(Boolean).join(', ')) : '') + '</span></button>';
}
function listsHtml() {
  var l = st.lists || [];
  if (!l.length) return '';
  return '<h3 data-sec>Checklists, no ROM needed &middot; ' + l.length + (l.length === 1 ? ' game' : ' games') + '</h3>' +
    '<div class="grid">' + l.map(listTile).join('') + '</div>' +
    '<p class="dim">For games you play elsewhere (on a console or a PC): the companion pages open with no game running, and your ticks are kept per game.</p>';
}
function has(sys) { return (st.systems || []).some(function (x) { return x.sys === sys; }); }
var EMU = { nes: 'FCEUmm for NES (GPL-2.0-or-later)', snes: 'bsnes for SNES (GPL-3.0)', gba: 'mGBA for GBA (MPL-2.0, &copy; Jeffrey Pfau)',
  nds: 'melonDS for DS (GPL-3.0, with FreeBIOS)', md: 'clownmdemu for Genesis (AGPL-3.0)', psx: 'PCSX ReARMed for PS1 (GPL-2.0-or-later)',
  gb: 'SameBoy for Game Boy and Game Boy Color (MIT, &copy; Lior Halphon)',
  n64: 'Mupen64Plus-Next for N64 (GPL-2.0-or-later) with paraLLEl-RDP and paraLLEl-RSP (MIT, &copy; Hans-Kristian Arntzen; drawn with Vulkan)',
  psp: 'PPSSPP for PSP (GPL-2.0-or-later, &copy; Henrik Rydg&aring;rd and contributors; drawn with Vulkan)',
  gc: 'Dolphin for GameCube and Wii (GPL-2.0-or-later, &copy; the Dolphin Emulator Project; its libretro port; drawn with Vulkan)' };
function emulators() {
  var l = (st.systems || []).map(function (x) { return EMU[x.sys === 'wii' ? 'gc' : x.sys]; }).filter(function (e, i, a) { return e && a.indexOf(e) === i; });
  return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l.join('');
}

/** "NES (.nes), Genesis (.md, .gen, .bin) and SNES (.sfc, .smc)": what the app plays, from the app. */
function kinds(withExts) {
  var l = (st.systems || []).map(function (x) { return esc(x.label) + (withExts ? ' (' + esc(x.exts) + ')' : ''); });
  return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l.join('');
}
function gamesHtml() {
  var h = st.msg ? '<div class="card warn">' + esc(st.msg) + '</div>' : '';
  if (st.packUpdates) h += '<div class="card row"><span>' + st.packUpdates + (st.packUpdates === 1 ? ' companion pack has an update.' : ' companion packs have updates.') +
    '</span>' + btn('packs', 'PACKS') + '</div>';
  if (!st.romFolder) return h + (st.tagline ? '<p class="dim">' + esc(st.name) + ': ' + esc(st.tagline) + '.</p>' : '') + '<h3>Welcome</h3><div class="card"><p>Pick the folder that holds your ROMs. The app lists the ' + kinds(false) + ' games in it ' +
    '(' + kinds(true) + ' files, in it and up to four folders down) and remembers the folder.</p>' + btn('roms', 'CHOOSE ROM FOLDER') +
    '<p class="dim">No games come with the app: you play your own. Saves stay inside the app until you choose a save folder in SETTINGS.</p></div>' + listsHtml();
  if (!st.games.length) return h + '<div class="card"><p>' + (st.scanning ? 'Looking for games in ' + esc(st.romFolder) + '...' :
    'No ' + kinds(true) + ' ROMs in ' + esc(st.romFolder) + '.') + '</p>' + (st.scanning ? '' : btn('roms', 'CHOOSE ANOTHER FOLDER') + ' ' + btn('rescan', 'LOOK AGAIN')) + '</div>' + listsHtml();
  var recent = st.games.filter(function (g) { return g.r >= 0; }).sort(function (a, b) { return a.r - b.r; });
  if (recent.length) h += '<h3 data-sec>Recently played</h3><div class="grid">' + recent.map(tile).join('') + '</div>';
  var by = {};
  st.games.forEach(function (g) { (by[g.label] = by[g.label] || []).push(g); });
  Object.keys(by).sort().forEach(function (s) {
    h += '<h3 data-sec>' + esc(s) + ' &middot; ' + by[s].length + (by[s].length === 1 ? ' game' : ' games') + '</h3><div class="grid">' + by[s].map(tile).join('') + '</div>';
  });
  return h + listsHtml();
}

function biosHtml() {
  if (!st.bios) return '';
  var h = '<h3>PS1 BIOS (optional)</h3><div class="card">';
  if (!st.bios.length) h += '<p>None: PS1 games use the emulator\'s built-in BIOS.</p>';
  st.bios.forEach(function (b) {
    h += '<p>' + esc(b.region) + ': ' + esc(b.version || 'BIOS') + '</p><div class="row">' + btn('biosrm:' + b.code, 'REMOVE ' + esc(b.region.toUpperCase())) + '</div>';
  });
  return h + '<div class="row">' + btn('bios', 'ADD A BIOS FILE') + '</div>' +
    '<p class="dim">The built-in BIOS plays most games. A BIOS dumped from your own PlayStation (a 512 KB file such as SCPH-1001.BIN) ' +
    'can help the few that need it. A game uses the BIOS of its own region if you added one, otherwise the built-in one. ' +
    'The app comes with no BIOS and downloads none. Save states made with one BIOS may not load with another.</p></div>';
}
function settingsHtml() {
  return '<div class="row">' + btn('close', '&lsaquo; BACK') + '<b>SETTINGS</b></div>' +
    '<h3>ROM folder</h3><div class="card"><p>' + (st.romFolder ? esc(st.romFolder) : 'None chosen yet.') + '</p>' +
    '<div class="row">' + btn('roms', st.romFolder ? 'CHANGE' : 'CHOOSE') + (st.romFolder ? btn('rescan', 'LOOK FOR NEW GAMES') : '') + '</div>' +
    '<p class="dim">Games: ' + kinds(true) + ' files, in the folder and up to four folders down. A folder named cheats is left out. ' + (has('psx') ?
    'A .bin file that is a disc track (Game.bin next to Game.cue, or Game (Track 2).bin beside a .cue) is not listed as a Genesis game: the .cue is listed (as a PS1 disc) and its tracks come with it. ' +
    'PS1 discs: .chd (best: one file, compressed), .cue with its .bin tracks in the same folder, or .pbp. No BIOS file is needed (see PS1 BIOS below). ' +
    'A game on several discs: name them "Game (Disc 1).chd", "Game (Disc 2).chd" in one folder, or list them in Game.m3u; it shows as one game, and you change discs in its settings.' : '') + '</p></div>' +
    '<h3>Save folder</h3><div class="card"><p>' + (st.saveFolder ? esc(st.saveFolder) : 'None: saves stay inside the app.') + '</p>' +
    '<div class="row">' + btn('saves', st.saveFolder ? 'CHANGE' : 'CHOOSE SAVE FOLDER') + (st.saveFolder ? btn('appsaves', 'KEEP SAVES IN THE APP ONLY') : '') + '</div>' +
    '<p class="dim">Each game\'s battery save (NAME.srm, the same file RetroArch uses) and its save states (states/NAME/) are copied to this ' +
    'folder as soon as they are made. When a game starts, whichever copy is newer, the folder\'s or the app\'s, is used. ' +
    'So a folder synced with Syncthing or the like carries your saves between devices. NAME is the ROM\'s file name.</p></div>' +
    biosHtml() + themesHtml() +
    '<h3>Box art</h3><div class="card"><div class="row">' + btn('art', st.boxArt ? 'ON' : 'OFF', st.boxArt ? ' on' : '') + '</div>' +
    '<p class="dim">Pictures come from thumbnails.libretro.com (the libretro-thumbnails project), found by the ROM\'s file name, so No-Intro names ' +
    'such as "Mega Man 2 (USA).nes" work best. Only the game names are sent, and only while this is on.</p></div>' +
    '<h3>Companion packs</h3><div class="card"><div class="row">' + btn('packs', 'PACKS') + '</div><p class="dim">The page beside each game comes from ' +
    'a companion pack. Some are built in; more, and updates, come from the catalog on GitHub.</p></div>' +
    '<h3>RetroAchievements</h3><div class="card dim">Sign in from a game: &#9881; then ACHIEVEMENTS. Softcore only, since save states stay available.' +
    (has('psx') ? ' PS1 games are recognised from .chd, .cue/.bin and .iso discs, not .pbp.' : '') + '</div>' +
    '<h3>Controls</h3><div class="card dim">D-pad or stick: move. A: play the game. START or Y: settings. B: back. L1 and R1: jump between lists.<br>' +
    'In a game, swipe from the left edge or press R3 for the companion page (on the Retroid Pocket Duo it has the second screen).</div>' +
    '<h3>About</h3><div class="card dim">' + esc(st.name) + ' ' + esc(st.version) + (st.tagline ? ' (' + esc(st.tagline) + ')' : '') +
    (st.franchise ? ', made from Retro Companions with only this series\' packs' : '') + '. Free software under the GNU GPL, version 3 or later, with no warranty. ' +
    'Source code, full credits and every licence: github.com/PlasmoMage/Retro-Companions. Emulators: ' + emulators() + '. ' +
    'RetroAchievements through rcheevos (MIT). Written with AI assistance (Claude). Game names are trademarks of their owners.</div>';
}

function ago(ms) {
  if (!ms) return 'never';
  var m = Math.round((Date.now() - ms) / 60000);
  return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago';
}
function kb(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
var packArmed = '';
function packsHtml() {
  var p = {}; try { p = JSON.parse(L.packs()); } catch (e) { }
  var h = '<div class="row">' + btn('close', '&lsaquo; BACK') + '<b>COMPANION PACKS</b></div>';
  if (st.msg) h += '<div class="card warn">' + esc(st.msg) + '</div>';
  h += '<div class="card"><div class="row">' + btn('pcheck', 'LOOK FOR PACKS NOW') + btn('pauto', p.auto ? 'DAILY: ON' : 'DAILY: OFF', p.auto ? ' on' : '') + '</div>' +
    '<p class="dim">Catalog checked ' + ago(p.checked) + (p.error ? ' (' + esc(p.error) + ')' : '') + '. The catalog is catalog.json in ' +
    'github.com/PlasmoMage/Retro-Companions; packs download from its releases, and each one is checked against the catalog\'s sha256 ' +
    'before it is installed. Nothing about you or your games is sent. DAILY looks once a day when the library opens.</p></div>';
  var l = p.list || [];
  if (!l.length) h += '<p class="dim">No packs yet.</p>';
  l.forEach(function (k) {
    var where = k.downloaded ? 'downloaded ' + k.downloaded + (k.builtIn ? ' (built in: ' + k.builtIn + ')' : '') : k.builtIn ? 'built in ' + k.builtIn : 'not installed';
    h += '<div class="card"><div class="row"><b>' + esc(k.name) + '</b><span class="dim">' + esc(where) + (k.catalog ? ' &middot; catalog ' + esc(k.catalog) : '') + '</span></div>';
    if (k.games) h += '<div class="dim">' + esc(k.games) + '</div>';
    if (k.about) h += '<div class="dim">' + esc(k.about) + '</div>';
    if (k.writes) h += '<p class="warn">This pack can change the game\'s memory (like a cheat), only while you allow it: ' +
      (k.writeOk === 'yes' ? 'allowed.' : k.writeOk === 'no' ? 'not allowed.' : 'you are asked when the game starts.') + '</p>';
    h += '<div class="row">';
    if (k.catalog && k.tooOld) h += '<span class="dim">Version ' + esc(k.catalog) + ' needs a newer version of this app.</span>';
    else if (k.catalog && k.newer) h += btn('pget:' + k.id, (k.playing ? 'UPDATE TO ' : 'INSTALL ') + esc(k.catalog) + ' (' + kb(k.size) + ')');
    if (k.downloaded) h += btn('pdel:' + k.id, packArmed === k.id ? 'TAP AGAIN TO REMOVE' : k.builtIn ? 'REMOVE DOWNLOAD' : 'REMOVE', packArmed === k.id ? ' on' : '');
    if (k.writes) h += btn('pw:' + k.id, k.writeOk === 'yes' ? 'WRITES: ALLOWED' : 'WRITES: NOT ALLOWED', k.writeOk === 'yes' ? ' on' : '');
    h += '</div></div>';
  });
  return h + '<p class="dim">How to make a pack: docs/TEMPLATE.md in the repository. A pack runs walled off from the app: no internet, ' +
    'a read-only copy of the game\'s memory, and its own settings only.</p>';
}

function render() {
  $('name').textContent = st.name;
  document.title = st.name;
  $('status').textContent = st.scanning ? 'looking for games...' : st.romFolder ? st.games.length + (st.games.length === 1 ? ' game' : ' games') : '';
  $('set').style.display = view === 'games' ? '' : 'none';
  var m = $('main'), top = m.scrollTop;
  m.innerHTML = view === 'games' ? gamesHtml() : view === 'packs' ? packsHtml() : settingsHtml();
  m.scrollTop = top;
  $('busy').style.display = st.busy ? 'flex' : 'none';
  $('busy').textContent = st.busy;
  var el = selKey && document.querySelector('[data-k="' + selKey + '"]');
  select(el || navs()[view === 'games' && navs().length > 1 ? 1 : 0], false);
}
function poll() {
  var s = L.state(v);
  if (!s) return;
  try { st = JSON.parse(s); } catch (e) { return; }
  v = st.v;
  render();
}

// ---------------------------------------------------------------- the controller's highlight
function navs() { return Array.prototype.filter.call(document.querySelectorAll('.nav'), function (e) { return e.offsetParent !== null; }); }
var cur = null, pad = false;
function select(el, scroll) {
  if (cur) cur.classList.remove('sel');
  cur = el || null;
  if (!cur) { selKey = null; return; }
  selKey = cur.getAttribute('data-k');
  if (pad) cur.classList.add('sel');
  if (scroll !== false) cur.scrollIntoView({ block: 'nearest' });
}
function move(dir) {
  var all = navs();
  if (!cur || all.indexOf(cur) < 0) { select(all[0]); return; }
  var a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = null, bs = 1e9;
  all.forEach(function (e) {
    if (e === cur) return;
    var b = e.getBoundingClientRect(), dx = b.left + b.width / 2 - ax, dy = b.top + b.height / 2 - ay;
    var p = dir === 'right' ? dx : dir === 'left' ? -dx : dir === 'down' ? dy : -dy, q = dir === 'left' || dir === 'right' ? dy : dx;
    if (p < 4) return;
    if ((dir === 'left' || dir === 'right') && Math.abs(q) > Math.max(a.height, b.height) / 2) return;   // same row only
    var s = p + 2 * Math.abs(q);
    if (s < bs) { bs = s; best = e; }
  });
  if (best) select(best);
}
function jump(d) {                                  // L1/R1: the first game of the previous or next list
  var secs = Array.prototype.slice.call(document.querySelectorAll('[data-sec]'));
  if (!secs.length) return;
  var i = 0, cy = cur ? cur.getBoundingClientRect().top : 0;
  secs.forEach(function (s, k) { if (s.getBoundingClientRect().top <= cy) i = k; });
  i = Math.max(0, Math.min(secs.length - 1, i + d));
  var g = secs[i].nextElementSibling && secs[i].nextElementSibling.querySelector('.nav');
  if (g) select(g);
}
function act(k, el) {
  if (k === 'set') { view = 'settings'; selKey = null; $('main').scrollTop = 0; render(); }
  else if (k === 'close') { view = view === 'packs' ? 'settings' : 'games'; selKey = view === 'settings' ? 'packs' : null; $('main').scrollTop = 0; render(); }
  else if (k === 'packs') { view = 'packs'; selKey = null; packArmed = ''; $('main').scrollTop = 0; render(); }
  else if (k.indexOf('th:') === 0) { L.setTheme(k.slice(3)); applyTheme(); render(); }
  else if (k === 'pcheck') L.checkPacks();
  else if (k === 'pauto') L.setPackAuto(!/ON$/.test(el.textContent));
  else if (k.indexOf('pget:') === 0) L.installPack(k.slice(5));
  else if (k.indexOf('pdel:') === 0) { var id = k.slice(5); if (packArmed !== id) { packArmed = id; render(); } else { packArmed = ''; L.removePack(id); } }
  else if (k.indexOf('pw:') === 0) L.setPackWrites(k.slice(3), !el.classList.contains('on'));
  else if (k === 'roms') L.pickRoms();
  else if (k === 'saves') L.pickSaves();
  else if (k === 'appsaves') L.appSaves();
  else if (k === 'bios') L.pickBios();
  else if (k.indexOf('biosrm:') === 0) L.removeBios(k.slice(7));
  else if (k === 'rescan') L.rescan();
  else if (k === 'art') L.setBoxArt(!st.boxArt);
  else if (k.charAt(0) === 'g') L.play(+el.getAttribute('data-i'));
  else if (k.charAt(0) === 'c' && el.hasAttribute('data-c')) L.openList(+el.getAttribute('data-c'));
}
document.addEventListener('click', function (e) {
  var el = e.target.closest('.nav');
  if (!el || !st || st.busy) return;
  pad = false; select(el, false);
  if (st.msg) L.clearMsg();
  act(el.getAttribute('data-k'), el);
});
window.LIB = { key: function (k) {
  if (!st || st.busy) return;
  var dir = k === 'up' || k === 'down' || k === 'left' || k === 'right';
  if (!pad) {                                       // the first press after touch shows the highlight where it is
    pad = true;
    if (cur) { cur.classList.add('sel'); if (dir) { cur.scrollIntoView({ block: 'nearest' }); return; } }
  }
  if (dir) move(k);
  else if (k === 'pageup') jump(-1);
  else if (k === 'pagedown') jump(1);
  else if (k === 'a') { if (cur) { if (st.msg) L.clearMsg(); act(cur.getAttribute('data-k'), cur); } }
  else if (k === 'menu') act(view === 'games' ? 'set' : 'close');
  else if (k === 'b' || k === 'back') { if (view !== 'games') act('close'); else if (k === 'back') L.back(); }
} };
setInterval(poll, 400);
poll();
})();
