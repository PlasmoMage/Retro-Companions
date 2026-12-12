// The one app's library: the games in the ROM folder, and the settings for the folders and box art. window.Lib is
// LibraryActivity's bridge; a controller drives the page through LIB.key(). GPL-3.0-or-later.
(function () {
'use strict';
var L = window.Lib, $ = function (id) { return document.getElementById(id); };
var st = null, v = 0, view = 'games', selKey = null;
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function btn(k, label, extra) { return '<button class="nav' + (extra || '') + '" data-k="' + k + '">' + label + '</button>'; }
function tile(g) {
  return '<button class="tile nav" data-k="g' + g.i + '" data-i="' + g.i + '"><div class="art">' +
    (g.art ? '<img src="' + esc(g.art) + '" alt="">' : '<i>' + esc(g.t.replace(/\s*\(.*$/, '')) + '</i>') +
    '</div><span>' + esc(g.t) + '</span></button>';
}

function gamesHtml() {
  var h = st.msg ? '<div class="card warn">' + esc(st.msg) + '</div>' : '';
  if (!st.romFolder) return h + '<h3>Welcome</h3><div class="card"><p>Pick the folder that holds your ROMs. The app lists the NES games in it ' +
    '(files ending in .nes, in it and up to four folders down) and remembers the folder.</p>' + btn('roms', 'CHOOSE ROM FOLDER') +
    '<p class="dim">No games come with the app: you play your own. Saves stay inside the app until you choose a save folder in SETTINGS.</p></div>';
  if (!st.games.length) return h + '<div class="card"><p>' + (st.scanning ? 'Looking for games in ' + esc(st.romFolder) + '...' :
    'No NES ROMs (.nes files) in ' + esc(st.romFolder) + '.') + '</p>' + (st.scanning ? '' : btn('roms', 'CHOOSE ANOTHER FOLDER') + ' ' + btn('rescan', 'LOOK AGAIN')) + '</div>';
  var recent = st.games.filter(function (g) { return g.r >= 0; }).sort(function (a, b) { return a.r - b.r; });
  if (recent.length) h += '<h3 data-sec>Recently played</h3><div class="grid">' + recent.map(tile).join('') + '</div>';
  var by = {};
  st.games.forEach(function (g) { (by[g.label] = by[g.label] || []).push(g); });
  Object.keys(by).sort().forEach(function (s) {
    h += '<h3 data-sec>' + esc(s) + ' &middot; ' + by[s].length + (by[s].length === 1 ? ' game' : ' games') + '</h3><div class="grid">' + by[s].map(tile).join('') + '</div>';
  });
  return h;
}

function settingsHtml() {
  return '<div class="row">' + btn('close', '&lsaquo; BACK') + '<b>SETTINGS</b></div>' +
    '<h3>ROM folder</h3><div class="card"><p>' + (st.romFolder ? esc(st.romFolder) : 'None chosen yet.') + '</p>' +
    '<div class="row">' + btn('roms', st.romFolder ? 'CHANGE' : 'CHOOSE') + (st.romFolder ? btn('rescan', 'LOOK FOR NEW GAMES') : '') + '</div>' +
    '<p class="dim">NES games: files ending in .nes, in the folder and up to four folders down. A folder named cheats is left out.</p></div>' +
    '<h3>Save folder</h3><div class="card"><p>' + (st.saveFolder ? esc(st.saveFolder) : 'None: saves stay inside the app.') + '</p>' +
    '<div class="row">' + btn('saves', st.saveFolder ? 'CHANGE' : 'CHOOSE SAVE FOLDER') + (st.saveFolder ? btn('appsaves', 'KEEP SAVES IN THE APP ONLY') : '') + '</div>' +
    '<p class="dim">Each game\'s battery save (NAME.srm, the same file RetroArch uses) and its save states (states/NAME/) are copied to this ' +
    'folder as soon as they are made. When a game starts, whichever copy is newer, the folder\'s or the app\'s, is used. ' +
    'So a folder synced with Syncthing or the like carries your saves between devices. NAME is the ROM\'s file name.</p></div>' +
    '<h3>Box art</h3><div class="card"><div class="row">' + btn('art', st.boxArt ? 'ON' : 'OFF', st.boxArt ? ' on' : '') + '</div>' +
    '<p class="dim">Pictures come from thumbnails.libretro.com (the libretro-thumbnails project), found by the ROM\'s file name, so No-Intro names ' +
    'such as "Mega Man 2 (USA).nes" work best. Only the game names are sent, and only while this is on.</p></div>' +
    '<h3>RetroAchievements</h3><div class="card dim">Sign in from a game: &#9881; then ACHIEVEMENTS. Softcore only, since save states stay available.</div>' +
    '<h3>Controls</h3><div class="card dim">D-pad or stick: move. A: play the game. START or Y: settings. B: back. L1 and R1: jump between lists.<br>' +
    'In a game, swipe from the left edge or press R3 for the companion page (on the Retroid Pocket Duo it has the second screen).</div>' +
    '<h3>About</h3><div class="card dim">' + esc(st.name) + ' ' + esc(st.version) + '. Free software under the GNU GPL, version 3 or later, with no warranty. ' +
    'Source code, full credits and every licence: github.com/PlasmoMage/Retro-Companions. NES emulator: FCEUmm (GPL-2.0-or-later). ' +
    'RetroAchievements through rcheevos (MIT). Written with AI assistance (Claude). Game names are trademarks of their owners.</div>';
}

function render() {
  $('name').textContent = st.name;
  $('status').textContent = st.scanning ? 'looking for games...' : st.romFolder ? st.games.length + (st.games.length === 1 ? ' game' : ' games') : '';
  $('set').style.display = view === 'games' ? '' : 'none';
  var m = $('main'), top = m.scrollTop;
  m.innerHTML = view === 'games' ? gamesHtml() : settingsHtml();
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
  else if (k === 'close') { view = 'games'; selKey = null; $('main').scrollTop = 0; render(); }
  else if (k === 'roms') L.pickRoms();
  else if (k === 'saves') L.pickSaves();
  else if (k === 'appsaves') L.appSaves();
  else if (k === 'rescan') L.rescan();
  else if (k === 'art') L.setBoxArt(!st.boxArt);
  else if (k.charAt(0) === 'g') L.play(+el.getAttribute('data-i'));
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
