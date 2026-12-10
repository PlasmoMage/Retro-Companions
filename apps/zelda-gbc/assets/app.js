(function () {
// Zelda GBC Companion: the companion page. GPL-3.0-or-later. Shell parts (start screen, states, achievements, settings, debug)
// are from MMX Companion and Lufia II Dual by Zu Reviews; what each game keeps in memory is in games.js.
'use strict';
var N = window.Native, $ = function (id) { return document.getElementById(id); };
function each(sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); }
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function setHtml(el, h) { if (el._h !== h) { el.innerHTML = h; el._h = h; } }
function mem(off, len) { return ZG.bytes(N.mem(off.toString(16) + ':' + len)); }

var page = 'status', sub = 'main', gameId = 0, G = null, live = null, openTip = false;

// ---------------------------------------------------------------- drawing helpers
function heart(q) {                                   // q = quarters filled, 0-4, drawn as four quarter pieces
  var path = 'M10 17 L2 9 C-1 6 1 1 5 1 C7.5 1 9 2.5 10 4 C11 2.5 12.5 1 15 1 C19 1 21 6 18 9 Z';
  var fill = '', quads = [[0, 0], [10, 0], [0, 9], [10, 9]];
  for (var i = 0; i < q; i++) fill += '<rect x="' + quads[i][0] + '" y="' + quads[i][1] + '" width="10" height="9"/>';
  return '<svg viewBox="0 0 20 18"><path d="' + path + '" fill="#3a2226" stroke="#7a3b44"/>' +
    (q ? '<clipPath id="h' + q + '"><path d="' + path + '"/></clipPath><g clip-path="url(#h' + q + ')" fill="#ff4f5e">' + fill + '</g>' : '') + '</svg>';
}
function hearts(qs, max) { var h = ''; for (var i = 0; i < max; i++) h += heart(Math.max(0, Math.min(4, qs - i * 4))); return '<div class="hearts">' + h + '</div>'; }
function meter(v, max) { return '<i class="meter"><b style="width:' + (max ? Math.round(Math.min(1, v / max) * 100) : 0) + '%"></b></i>'; }
function pill(p) { return '<span class="pill' + (p.on ? ' on' : '') + '">' + esc(p.n) + (p.v ? ' <em>' + esc(p.v) + '</em>' : '') + '</span>'; }
function waiting() { return '<div class="card"><div class="big">Waiting for a file</div><div class="dim">Start or continue a game: this page fills in as soon as you are playing.</div></div>'; }

// ---------------------------------------------------------------- tabs
function statusHtml(L) {
  if (!L || !L.ok) return waiting() + tipsHtml();
  var h = '<div class="card"><div class="life"><span class="big">' + (L.life.q / 4).toFixed(L.life.q % 4 ? 2 : 0).replace(/\.?0+$/, '') + ' / ' + L.life.max + '</span>' +
    '<span class="dim">hearts</span><span style="margin-left:auto" class="big">' + L.rupees + '</span><span class="dim">rupees</span></div>' + hearts(L.life.q, L.life.max);
  if (L.buttons) h += '<div class="btns"><div><i>B</i>' + esc(L.buttons[0] || 'nothing') + '</div><div><i>A</i>' + esc(L.buttons[1] || 'nothing') + '</div></div>';
  h += '</div>';
  if (G.showPrizes) h += '<h3>' + esc(G.prize) + 's <span>' + L.dungeons.filter(function (d, k) { return d.done && !G.dungeons[k][5]; }).length + ' / 8</span></h3><div class="chips">' +
    G.dungeons.map(function (d, k) { return d[1] && !d[5] ? pill({ n: d[1], on: L.dungeons[k].done }) : ''; }).join('') + '</div>';
  h += '<h3>Items</h3><div class="chips">' + L.items.map(pill).join('') + '</div>';
  if (L.keys) h += '<h3>Key items</h3><div class="chips">' + L.keys.map(pill).join('') + '</div>';
  (L.chips || []).forEach(function (c) { h += '<h3>' + esc(c.n) + '</h3><div class="chips">' + c.items.map(pill).join('') + '</div>'; });
  if (L.notes && L.notes.length) h += '<h3>Right now</h3><div class="dim">' + L.notes.map(esc).join('<br>') + '</div>';
  return h;
}
function dunHtml(L) {
  var ok = L && L.ok, done = ok ? L.dungeons.filter(function (d, k) { return d.done && !G.dungeons[k][5]; }).length : 0;
  var total = G.dungeons.filter(function (d) { return !d[5]; }).length;
  var h = '<h3>' + esc(G.prize) + 's <span>' + (ok ? done + ' / ' + total : '') + '</span></h3>';
  if (!ok) h += '<div class="dim" style="margin-bottom:8px">Start a file to tick these off as you go.</div>';
  G.dungeons.forEach(function (d, k) {
    var s = ok ? L.dungeons[k] : null, flags = '';
    if (s) {
      flags = [['Map', s.map], ['Compass', s.compass], [G.beak, s.beak], [G.bossKey, s.bossKey]].filter(function (f) { return f[0]; })
        .map(function (f) { return '<span' + (f[1] ? ' class="on"' : '') + '>' + esc(f[0]) + '</span>'; }).join('') +
        '<span' + (s.keys ? ' class="on"' : '') + '>' + s.keys + ' small key' + (s.keys === 1 ? '' : 's') + '</span>';
    }
    h += '<div class="card dun' + (s && s.done ? ' done' : '') + (s && s.here ? ' here' : '') + '"><span class="n">' + esc(d[6] || (k + 1)) + '</span>' +
      '<b>' + esc(d[0]) + (s && s.here ? ' <span class="dim">(you are here)</span>' : '') + '</b>' +
      '<span class="p">' + (d[1] ? esc(G.prize) + ': ' + esc(d[1]) + (s && s.done ? ' ✓' : '') : '') + '</span>' +
      '<span class="dim">' + [d[2] && 'Item: ' + d[2], d[3] && 'Boss: ' + d[3], d[4] && 'Opened with the ' + d[4]].filter(Boolean).map(esc).join(' · ') + '</span>' +
      (flags ? '<span></span><div class="flags">' + flags + '</div>' : '') + '</div>';
  });
  if (G.finalNote) h += '<div class="dim">' + esc(G.finalNote) + '</div>';
  return h;
}
function questHtml(L) {
  var ok = L && L.ok, h = '';
  if (!ok) h += waiting();
  if (ok) L.counters.forEach(function (c) {
    h += '<div class="count"><div class="t"><span>' + esc(c.n) + '</span><b>' + c.v + ' / ' + c.max + '</b></div>' + meter(c.v, c.max) +
      (c.note ? '<div class="dim">' + esc(c.note) + '</div>' : '') + '</div>';
  });
  if (G.trade) {
    var at = ok ? L.trade.at : -1;
    h += '<h3>Trading sequence <span>' + (ok ? (at ? at + ' / ' + G.trade.length : 'not started') : '') + '</span></h3><div class="trade">' +
      G.trade.map(function (t, k) { var n = k + 1; return '<span class="' + (n < at ? 'past' : n === at ? 'cur' : '') + '">' + n + '. ' + esc(t) + '</span>'; }).join('') + '</div>';
    if (ok && at && L.trade.away) h += '<div class="dim">Handed over: the next item is on its way.</div>';
  }
  if (ok) (L.lists || []).forEach(function (l) {
    h += '<h3>' + esc(l.n) + '</h3><div class="list">' + l.items.map(function (x) { return '<div class="' + (x.on ? 'on' : '') + '">' + (x.on ? '✓ ' : '· ') + esc(x.n) + (x.v ? ' <span class="dim">' + esc(x.v) + '</span>' : '') + '</div>'; }).join('') + '</div>';
  });
  return h + tipsHtml();
}
function tipsHtml() { return '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }

function render(force) {
  if (!G) return;
  if (force) { $('status')._h = $('dun')._h = $('quest')._h = null; }
  if (page === 'status') setHtml($('status'), statusHtml(live));
  if (page === 'dun') setHtml($('dun'), dunHtml(live));
  if (page === 'quest') setHtml($('quest'), questHtml(live));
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
function gamesRow(el, cover) {
  var have = (N.haveRoms() || '0,0,0').split(',');
  setHtml(el, [1, 2, 3].map(function (g) {
    var on = have[g - 1] === '1';
    if (cover && !on) return '';
    return '<button data-game="' + g + '"' + (g === gameId && !cover ? ' class="on"' : '') + (on ? '' : ' disabled') + '>' + esc(ZG.NAMES[g]) + '</button>';
  }).join(''));
}
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-game]');
  if (!b || b.disabled) return;
  var g = +b.getAttribute('data-game');
  if (g !== gameId || N.problem()) { N.switchGame(g); if (N.problem() === 'start') N.begin(); }
});
function gear() {
  each('#p-gear > div', function (d) { d.hidden = d.id !== 'g-' + sub; });
  if (sub === 'ra') { raPull(true); setHtml($('ra'), raHtml()); return; }
  if (sub !== 'main') return;
  gamesRow($('games'), false);
  var c = N.colorMode();
  each('#colors button', function (b, i) { b.classList.toggle('on', i === c); b.onclick = function () { N.setColorMode(i); gear(); }; });
  var f = N.filter();
  each('#filters button', function (b, i) { b.classList.toggle('on', i === f); b.onclick = function () { N.setFilter(i); gear(); }; });
  var sp = N.ffSpeed();
  each('#speeds button', function (b) { var v = parseInt(b.textContent, 10); b.classList.toggle('on', v === sp); b.onclick = function () { N.setFfSpeed(v); gear(); }; });
  $('amb').classList.toggle('on', N.ambient());
  $('map-label').classList.toggle('on', N.labelButtons()); $('map-pos').classList.toggle('on', !N.labelButtons());
  $('about').textContent = N.romName() + '\nZelda GBC Companion ' + N.version();
  raPull(true);
  $('ra-line').textContent = raSt && raSt.login === 2 ? 'RetroAchievements: ' + (raSt.name || raSt.user) + (raSt.game === 2 ? ' · ' + raSt.unlocked + '/' + raSt.count : '') : 'RetroAchievements: signed out';
}
each('[data-g]', function (b) { b.onclick = function () { sub = b.getAttribute('data-g'); gear(); $('p-gear').scrollTop = 0; }; });
$('amb').onclick = function () { N.setAmbient(!N.ambient()); gear(); };
$('map-label').onclick = function () { N.setLabelButtons(true); gear(); };
$('map-pos').onclick = function () { N.setLabelButtons(false); gear(); };
$('change').onclick = $('pick').onclick = function () { N.pickRom(); };
$('go').onclick = function () { N.begin(); };

var snapshot = null;
function debug() {
  $('diag').textContent = N.diag();
  var a = parseInt($('addr').value, 16) || 0, b = mem(a, 128), out = '';
  for (var i = 0; i < b.length; i += 8)
    out += ZG.hex(a + i, 4) + '  ' + b.slice(i, i + 8).map(function (v) { return ZG.hex(v, 2); }).join(' ') + '\n';
  $('memview').textContent = out;
}
$('snap').onclick = function () { snapshot = mem(0, 0x8100); $('diffview').textContent = snapshot.length ? 'Snapshot taken.' : 'Game not running.'; };
$('diff').onclick = function () {
  if (!snapshot) { $('diffview').textContent = 'Take a snapshot first.'; return; }
  var d = ZG.diffBytes(snapshot, mem(0, 0x8100), 0);
  $('diffview').textContent = d.length + ' bytes changed\n' + d.slice(0, 300).map(function (x) { return ZG.hex(x.addr, 4) + ' ' + ZG.hex(x.from, 2) + '>' + ZG.hex(x.to, 2); }).join('\n');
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

$('stbtn').onclick = function () { if (N.problem()) return; N.stateMenu(true); statesUI(); $('states').style.display = 'block'; };

var COVER = {
  norom: "Choose your Link's Awakening DX, Oracle of Ages or Oracle of Seasons ROM (Game Boy Color, USA) to begin.",
  badrom: 'That file is not one of the three Game Boy Color Zeldas (USA, or USA/Europe for Link\'s Awakening DX).',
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
    $('pick').textContent = p === 'start' ? 'ADD A GAME' : 'CHOOSE ROM';
    $('ver').textContent = 'version ' + N.version();
    if (p !== 'loading') gamesRow($('cgames'), true);
    return;
  }
  var g = N.game();
  if (g !== gameId) {
    gameId = g; G = ZG.GAMES[g] || null; live = null;
    if (G) { document.documentElement.style.setProperty('--ac', G.color); $('gname').textContent = G.title; }
    render(true);
  }
  if (!G) return;
  try { live = G.read(N); } catch (e) { live = null; }
  $('gname').innerHTML = esc(G.title) + (live && live.ok && live.place ? ' <small>' + esc(live.place) + '</small>' : '');
  raEvents();
  $('ff').classList.toggle('on', N.fastForward());
  if (++n % 4 === 0) {
    render(false);
    if (page === 'gear' && sub === 'ra') { raPull(false); setHtml($('ra'), raHtml()); }
    if (page === 'gear' && sub === 'debug') debug();
  }
}
setInterval(tick, 150);
tick();
})();
