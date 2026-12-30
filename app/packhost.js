// The one app's pack host, in the page. The companion pack for the loaded game runs in a
// Web Worker (packworker.js); this file is the only thing that talks to it. Each tick (pack.json tickHz) it hands the
// worker one copy of the game's memory, and shows the HTML it sends back once it has been cleaned: only plain elements
// and attributes survive, so nothing the pack writes can run as script in the page, load anything from outside the
// pack, or reach the app's bridge. The pack gets its own settings and, if pack.json says writesMemory and the player
// agreed, writes through Native.packWrite, which checks them again. Everything from the worker is treated as untrusted.
// With no pack for the game, game.js (the app's own GAME page) stays. GPL-3.0-or-later.
(function () {
'use strict';
var N = window.Native, S = window.SHELL;
var info = null;
try { info = N.packInfo && N.packInfo() ? JSON.parse(N.packInfo()) : null; } catch (e) { info = null; }
if (!info) { S.start(); return; }

function b64bytes(s) { var b = atob(s || ''), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
function hex2(v) { return (v < 16 ? '0' : '') + v.toString(16); }

// ---------------------------------------------------------------- cleaning the pack's HTML
var TAGS = {};
('div span p b i em strong small br hr h1 h2 h3 h4 h5 h6 ul ol li dl dt dd table thead tbody tfoot tr td th caption colgroup col ' +
 'button img section article header footer label pre code sup sub u s mark details summary abbr figure figcaption blockquote q time ' +
 'meter progress nav aside').split(' ').forEach(function (t) { TAGS[t] = 1; });
var ATTRS = { 'class': 1, id: 1, style: 1, title: 1, alt: 1, colspan: 1, rowspan: 1, width: 1, height: 1, open: 1, disabled: 1, role: 1,
  value: 1, max: 1, min: 1, low: 1, high: 1, optimum: 1, datetime: 1, type: 1, src: 1 };
var IMG = /^data:image\/(png|gif|jpeg|webp);base64,[A-Za-z0-9+\/=\s]+$/;
function cleanSrc(v) {
  v = String(v).trim();
  if (IMG.test(v)) return v;
  if (/^[A-Za-z0-9_\-][A-Za-z0-9_.\-\/]*$/.test(v) && v.split('/').every(function (p) { return p && p !== '.' && p !== '..'; })) return '/pack/' + v;
  return null;
}
function clean(el) {
  for (var c = el.firstChild; c; ) {
    var next = c.nextSibling;
    if (c.nodeType === 3) { c = next; continue; }                        // text
    if (c.nodeType !== 1 || !TAGS[c.localName] || c.namespaceURI !== 'http://www.w3.org/1999/xhtml') { el.removeChild(c); c = next; continue; }
    for (var i = c.attributes.length - 1; i >= 0; i--) {
      var a = c.attributes[i], n = a.name.toLowerCase(), keep = ATTRS[n] || /^data-[a-z0-9\-]+$/.test(n) || /^aria-[a-z]+$/.test(n);
      if (keep && n === 'src') { var s = c.localName === 'img' ? cleanSrc(a.value) : null; if (s) c.setAttribute('src', s); else keep = false; }
      else if (keep && n === 'id') c.setAttribute('id', 'pi-' + a.value);       // no clashes with the app's own elements
      else if (keep && n === 'type' && a.value !== 'button') keep = false;
      if (!keep) c.removeAttribute(a.name);
    }
    clean(c);
    c = next;
  }
}
function sanitize(html) {
  if (typeof html !== 'string') return '';
  if (html.length > 512 * 1024) return '<p class="warn">This page is too big to show.</p>';
  var t = document.createElement('template');                            // inert: nothing in it loads or runs
  t.innerHTML = html;
  clean(t.content);
  return t.innerHTML;
}
/** The tapped element and its parents up to the page, described for the pack's click() (no DOM objects leave the page). */
function chain(target, stop) {
  var out = [];
  for (var e = target; e && e !== stop && out.length < 16; e = e.parentElement) {
    var attrs = {};
    for (var i = 0; i < e.attributes.length; i++) { var a = e.attributes[i]; if (/^(data-|aria-)/.test(a.name) || a.name === 'title' || a.name === 'value') attrs[a.name] = a.value; }
    var id = e.id && e.id.indexOf('pi-') === 0 ? e.id.slice(3) : '';
    out.push({ tag: e.localName, id: id, cls: typeof e.className === 'string' ? e.className : '', attrs: attrs });
  }
  return out;
}

// ---------------------------------------------------------------- the worker
var W = new Worker('/app/packworker.js'), ready = null, busySince = 0, dead = '', cache = {}, stage = '', page = '', lastOpen = 0;
if (info.style) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/pack/style.css'; document.head.appendChild(l); }
function send(m, transfer) { if (dead) return; busySince = busySince || Date.now(); W.postMessage(m, transfer || []); }
function fail(msg) {
  if (dead) return;
  dead = msg; W.terminate();
  if (!ready) { window.PACK_ERROR = msg; S.start(); return; }                // the app's GAME page says what went wrong
  var h = '<p class="warn">The companion pack stopped: ' + S.esc(msg) + '</p><p class="dim">Go back to the library and start the game again.</p>';
  ready.pages.forEach(function (p) { cache[p.id] = h; });
  S.render(true);
}
W.onerror = function (e) { e.preventDefault(); fail(e.message || 'script error'); };
W.onmessage = function (ev) {
  var m = ev.data;
  if (!m || typeof m !== 'object' || typeof m.t !== 'string' || dead) return;
  if (m.t === 'store') { if (typeof m.k === 'string') N.packStorePut(m.k, typeof m.v === 'string' ? m.v : null); return; }
  busySince = 0;
  if (m.t === 'err') { fail(String(m.msg)); return; }
  if (m.t === 'ready' && !ready) { start(m); return; }
  if (m.t !== 'frame' || !ready) return;
  stage = typeof m.stage === 'string' ? m.stage.slice(0, 120) : '';
  if (typeof m.page === 'string' && pageIds[m.page]) cache[m.page] = sanitize(m.html);
  if (sparse && Array.isArray(m.pages)) wanted = m.pages.filter(function (x) { return x === (x | 0) && x >= 0 && x < pageCount; }).slice(0, 256);
  if (Array.isArray(m.writes) && m.writes.length && info.writes) {
    var spec = m.writes.slice(0, 8).map(function (w) {
      if (!w || !Array.isArray(w.data)) return '';
      return ((w.off >>> 0).toString(16)) + ':' + w.data.slice(0, 256).map(function (b) { return hex2(b & 255); }).join('');
    }).filter(Boolean).join(';');
    if (spec) N.packWrite(spec);
  }
  if (typeof m.show === 'string' && pageIds[m.show] && m.show !== page) S.show('pk-' + m.show);
  if (m.open && N.openPage && Date.now() - lastOpen > 10000) { lastOpen = Date.now(); N.openPage(); }
  S.render(false);
};
var pageIds = {};
function start(m) {
  if (!Array.isArray(m.pages) || !m.pages.length) { fail('the pack has no pages'); return; }
  ready = m;
  var pages = m.pages.filter(function (p) { return /^[A-Za-z0-9_\-]{1,24}$/.test(p.id) && !pageIds[p.id] && (pageIds[p.id] = 1); })
    .map(function (p) { return { id: 'pk-' + p.id, label: String(p.label).slice(0, 16), short: String(p.short || '').slice(0, 8), icon: String(p.icon || '').slice(0, 12),
      menu: p.menu === true, line: String(p.line || '').slice(0, 60) }; });   // icon: shell.js ICONS only; menu: opened from the gear menu
  window.PACK = {
    name: info.name,
    pages: pages,
    disclaimer: String(m.disclaimer || '').slice(0, 400) || 'Fan-made. No game files are included: you play your own.',
    ownTicks: true,
    about: 'Companion pack: ' + info.name + (info.version ? ' ' + info.version : '') + (info.builtIn ? ' (built in)' : ''),
    setGame: function () {
      var t = m.title && m.title.title ? m.title : { title: info.name, short: '' };
      var tabs = {}, raw = m.title && m.title.tabs || {};
      Object.keys(raw).forEach(function (k) {                          // the pack's page ids, as this side names them
        if (!pageIds[k]) return;
        var v = raw[k];
        tabs['pk-' + k] = typeof v === 'string' ? String(v).slice(0, 16) : v && typeof v === 'object' ? { label: String(v.label || '').slice(0, 16), short: String(v.short || '').slice(0, 8) } : '';
      });
      return { title: String(t.title).slice(0, 80), short: String(t.short || '').slice(0, 30), tabs: tabs, rail: !!(m.title && m.title.rail === true),
        mood: m.title && /^[a-z]{1,16}$/.test(m.title.mood || '') ? m.title.mood : '' };
    },
    update: function () { return stage; },
    html: function (pid) {
      var p = pid.slice(3);
      if (p !== page) { page = p; send({ t: 'render', page: p }); }
      return cache[p] !== undefined ? cache[p] : '<div class="dim">...</div>';
    },
    click: function (pid, e) { send({ t: 'click', page: pid.slice(3), chain: chain(e.target, e.currentTarget) }); return false; },
    clearTicks: function () { send({ t: 'clearTicks' }); },
    gear: function (el) {                                              // ⚙: which pack, and its write permission
      el.innerHTML = '';
      var d = document.createElement('div'); d.className = 'dim'; d.textContent = this.about; el.appendChild(d);
      if (!info.writes) return;
      var ok = JSON.parse(N.packInfo() || '{}').writeOk, b = document.createElement('button');
      b.textContent = ok ? 'MAY CHANGE THE GAME: ALLOWED' : 'MAY CHANGE THE GAME: NOT ALLOWED';
      if (ok) b.className = 'on';
      b.onclick = function () { N.packSetWrites(!ok); window.PACK.gear(el); };
      var r = document.createElement('div'); r.className = 'row'; r.appendChild(b); el.appendChild(r);
    }
  };
  S.start();
  setInterval(tick, Math.round(1000 / Math.max(1, Math.min(30, info.tickHz | 0 || 6))));
}
// The DS has 4 MB of main RAM: too much to copy every tick. There the worker says which 4 KB pages the pack read, and
// only those are copied the next tick (the whole of it once, at the start).
var PAGE = 4096, space = info.space | 0, sparse = space > 0x100000, pageCount = Math.ceil(space / PAGE), wanted = null;
function tick() {
  if (dead || !ready) return;
  if (busySince) { if (Date.now() - busySince > 5000) fail('it did not answer for 5 seconds'); return; }
  if (N.problem()) return;
  if (sparse && wanted) {
    var d = b64bytes(N.memPagesB64(wanted.join(',')));
    if (d.length !== wanted.length * PAGE) return;
    send({ t: 'tick', pages: wanted, data: d.buffer, page: page }, [d.buffer]);
    return;
  }
  var m = b64bytes(N.memB64());
  if (!m.length) return;
  if (sparse) wanted = [];
  send({ t: 'tick', mem: m.buffer, page: page }, [m.buffer]);
}
/** The ROM for the pack: its first 4 MB, or with pack.json "rom": "all", all of it (up to 32 MB), 1 MB at a time. */
function romBytes() {
  if (!info.romAll) return b64bytes(N.romB64());
  var size = Math.min(info.romSize || 0, 32 << 20), out = new Uint8Array(size);
  for (var off = 0; off < size; off += 1 << 20) {
    var part = b64bytes(N.romPartB64(off, Math.min(1 << 20, size - off)));
    if (!part.length) return out.subarray(0, off);
    out.set(part, off);
  }
  return out;
}

var store = {};
try { store = JSON.parse(N.packStore()) || {}; } catch (e) { store = {}; }
var rom = romBytes();
send({ t: 'init', game: info.game | 0, big: info.system === 'md' || info.system === 'n64' || info.system === 'gc' || info.system === 'wii', sparse: sparse, space: space, store: store, rom: rom.buffer,
  scripts: (info.scripts || []).map(function (s) { return '/pack/' + s; }) }, [rom.buffer]);
setTimeout(function () { if (!ready) fail('it did not start within 10 seconds'); }, 10000);
})();
