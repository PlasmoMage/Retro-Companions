// The one app's pack sandbox. A companion pack's scripts run here,
// in a Web Worker, never in the page: no DOM, no Native bridge, no window of the app. Before they load, every way out of
// the worker is taken away (fetch, XMLHttpRequest, WebSocket, importScripts, nested workers, storage), on top of the
// Content-Security-Policy and the app refusing every request that is not one of the pack's own files.
// The pack talks to the page (packhost.js) only through the messages below; the page treats them as untrusted too.
// It gets the same window.PACK / window.SHELL interface as the per-series apps (docs/TEMPLATE.md), so their packs run as
// they are. GPL-3.0-or-later.
(function () {
'use strict';
var G = self, load = G.importScripts, post = G.postMessage.bind(G);

// ---------------------------------------------------------------- shut every door before any pack code runs
['fetch', 'importScripts', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'Worker', 'SharedWorker', 'WebTransport',
 'BroadcastChannel', 'indexedDB', 'caches', 'CacheStorage', 'IDBFactory', 'FileReaderSync', 'RTCPeerConnection',
 'webkitRTCPeerConnection', 'RTCDataChannel', 'WebSocketStream', 'Request', 'navigator', 'close', 'postMessage'].forEach(function (k) {
  for (var o = G; o; o = Object.getPrototypeOf(o)) {
    var d = Object.getOwnPropertyDescriptor(o, k);
    if (d && d.configurable) try { delete o[k]; } catch (e) { }
  }
  try { Object.defineProperty(G, k, { value: undefined, writable: false, configurable: false }); } catch (e) { }
});

// ---------------------------------------------------------------- what the pack gets
var mem8 = new Uint8Array(0), rom8 = new Uint8Array(0), store = {}, ticks = {}, gameId = 0, dirty = false, wantPage = '', pendingWrites = [];
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function hex(v, n) { var s = (v >>> 0).toString(16).toUpperCase(); while (s.length < n) s = '0' + s; return s; }
function hexToBytes(h) { var out = new Uint8Array((h || '').length >> 1); for (var i = 0; i < out.length; i++) out[i] = parseInt(h.substr(i * 2, 2), 16); return out; }
function diffBytes(a, b, base) { var out = [], n = Math.min(a.length, b.length); for (var i = 0; i < n; i++) if (a[i] !== b[i]) out.push({ addr: base + i, from: a[i], to: b[i] }); return out; }
/** Read-only views of one tick's copy of memory (or of the ROM): u8/u16/u32, bytes(off, len). u16 and u32 read the way
 *  the system's CPU does: little-endian, except on the Genesis, the N64, the GameCube and the Wii (the 68000, the VR4300, the Gekko and the Broadway are big-endian; init's
 *  big). */
var big = false;
/** With a big address space (the DS; init's sparse), the 4 KB pages the pack reads are noted, and only those are copied
 *  in the next tick (packhost.js): a page read for the first time shows its contents a tick later. */
var sparse = false, readPages = {}, readCount = 0;
function touch(a, n) {
  if (!sparse) return;
  a = a >>> 0; n = Math.max(1, Math.min(n | 0, 1 << 20));
  for (var p = a >>> 12, e = (a + n - 1) >>> 12; p <= e && readCount < 256; p++) if (!readPages[p]) { readPages[p] = 1; readCount++; }
}
function view(get, track) {
  return {
    u8: function (a) { if (track) touch(a, 1); return get()[a] || 0; },
    u16: function (a) { if (track) touch(a, 2); var m = get(); return (big ? m[a] << 8 | m[a + 1] : m[a] | m[a + 1] << 8) >>> 0; },
    u32: function (a) {
      if (track) touch(a, 4);
      var m = get();
      return (big ? m[a] << 24 | m[a + 1] << 16 | m[a + 2] << 8 | m[a + 3] : m[a] | m[a + 1] << 8 | m[a + 2] << 16 | m[a + 3] << 24) >>> 0;
    },
    bytes: function (a, n) { if (track) touch(a, n); return get().slice(a, a + n); },
    get length() { return get().length; }
  };
}
var memView = view(function () { return mem8; }, true), romView = view(function () { return rom8; }, false);
function storeFn(k, v) {
  k = String(k);
  if (v === undefined) return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null;
  store[k] = v === null ? null : String(v);
  post({ t: 'store', k: k, v: store[k] });
}
function tickKey() { return 'ticks-' + gameId; }
function loadTicks() { try { ticks = JSON.parse(storeFn(tickKey()) || '{}') || {}; } catch (e) { ticks = {}; } }
function ticked(k) { return !!ticks[k]; }
function tickBtn(k, label) { return '<button data-t="' + esc(k) + '"' + (ticked(k) ? ' class="on"' : '') + '>' + esc(label) + '</button>'; }
function count(prefix, n) { var c = 0; for (var i = 1; i <= n; i++) if (ticked(prefix + i)) c++; return c; }

G.SHELL = {
  esc: esc, hex: hex, hexToBytes: hexToBytes, diffBytes: diffBytes, store: storeFn, ticked: ticked, tickBtn: tickBtn, count: count,
  /** len bytes of this tick's memory copy from off (the same offsets as RetroAchievements; docs/TEMPLATE.md). */
  mem: function (off, len) { touch(off, len); return mem8.slice(off, off + len); },
  rom: function (off, len) { return rom8.slice(off, off + len); },
  render: function () { dirty = true; },
  /** Asks to write bytes at off; only done if pack.json says writesMemory and the player agreed (packhost.js, LinkActivity). */
  write: function (off, bytes) {
    if (pendingWrites.length < 8 && off >= 0 && bytes && bytes.length > 0 && bytes.length <= 256)
      pendingWrites.push({ off: off >>> 0, data: Array.prototype.slice.call(bytes, 0, 256).map(function (b) { return b & 255; }) });
  }
};
G.window = G;

// A tapped element as the page described it ([{tag, id, cls, attrs}], innermost first), with the bits of the DOM a
// pack's click() uses: id, tagName, className, classList.contains, getAttribute, dataset, parentElement, closest(sel).
function node(chain, i) {
  var d = chain[i]; if (!d) return null;
  var attrs = d.attrs || {}, data = {};
  Object.keys(attrs).forEach(function (k) { if (k.indexOf('data-') === 0) data[k.slice(5).replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); })] = attrs[k]; });
  var cls = String(d.cls || '');
  var n = {
    id: String(d.id || ''), tagName: String(d.tag || '').toUpperCase(), className: cls, dataset: data,
    classList: { contains: function (c) { return (' ' + cls + ' ').indexOf(' ' + c + ' ') >= 0; } },
    getAttribute: function (k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : k === 'id' ? n.id || null : k === 'class' ? cls || null : null; },
    hasAttribute: function (k) { return n.getAttribute(k) !== null; },
    matches: function (sel) { return String(sel).split(',').some(function (s) { return matchOne(n, s.trim()); }); },
    closest: function (sel) { for (var j = i; j < chain.length; j++) { var m = node(chain, j); if (m.matches(sel)) return m; } return null; }
  };
  Object.defineProperty(n, 'parentElement', { get: function () { return node(chain, i + 1); } });
  return n;
}
// tag, #id, .class and [attr] / [attr="value"], combined (button.on[data-x]); no combinators
function matchOne(n, s) {
  var re = /([a-zA-Z][\w-]*)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]/g, m, any = false, last = 0;
  while ((m = re.exec(s))) {
    if (m.index !== last) return false;
    last = re.lastIndex; any = true;
    if (m[1] && n.tagName !== m[1].toUpperCase()) return false;
    if (m[2] && n.id !== m[2]) return false;
    if (m[3] && !n.classList.contains(m[3])) return false;
    if (m[4] && (m[5] === undefined ? !n.hasAttribute(m[4]) : n.getAttribute(m[4]) !== m[5])) return false;
  }
  return any && last === s.length;
}

// ---------------------------------------------------------------- messages from the page
var P = null, stage = '';
function html(page) { try { return page && P.html ? String(P.html(page) || '') : ''; } catch (e) { return '<p class="warn">' + esc('Pack error: ' + e.message) + '</p>'; } }
function frame(page, extra) {
  var o = { t: 'frame', stage: stage, page: page, html: html(page), writes: pendingWrites };
  if (sparse) o.pages = Object.keys(readPages).map(Number);
  pendingWrites = []; dirty = false;
  for (var k in extra || {}) o[k] = extra[k];
  post(o);
}
var onMsg = function (ev) {
  var m = ev.data || {};
  // setGame's tabs: { page id: '' (hidden), a label, or { label, short } } as plain strings, at most 8
  function tabsOf(t) {
    var out = {}, n = 0;
    if (!t || typeof t !== 'object') return out;
    Object.keys(t).forEach(function (k) {
      if (n >= 8 || !/^[A-Za-z0-9_\-]{1,24}$/.test(k)) return;
      var v = t[k]; n++;
      out[k] = typeof v === 'string' ? v.slice(0, 16) : v && typeof v === 'object' ? { label: String(v.label || '').slice(0, 16), short: String(v.short || '').slice(0, 8) } : '';
    });
    return out;
  }
  try {
    if (m.t === 'init') {
      store = m.store || {}; gameId = m.game | 0; big = m.big === true; sparse = m.sparse === true;
      if (sparse) mem8 = new Uint8Array(Math.max(0, Math.min(m.space | 0, 96 << 20)));
      if (m.rom) rom8 = new Uint8Array(m.rom);
      load.apply(G, m.scripts);                    // the pack's own files only (/pack/...), then importScripts is gone
      load = null;
      P = G.PACK;
      if (!P || typeof P.html !== 'function' || !Array.isArray(P.pages)) throw new Error('the pack does not set window.PACK');
      loadTicks();
      var title = P.setGame ? P.setGame(gameId) : null;
      post({ t: 'ready', name: String(P.name || ''), disclaimer: String(P.disclaimer || ''),
        pages: P.pages.slice(0, 8).map(function (p) { return { id: String(p.id), label: String(p.label || p.id), short: p.short ? String(p.short) : '', icon: p.icon ? String(p.icon) : '',
          menu: p.menu === true, line: p.line ? String(p.line) : '' }; }),
        title: title ? { title: String(title.title || ''), short: String(title.short || ''), tabs: tabsOf(title.tabs), rail: title.rail === true,
          mood: typeof title.mood === 'string' && /^[a-z]{1,16}$/.test(title.mood) ? title.mood : '' } : null });
    } else if (!P) {
      return;
    } else if (m.t === 'tick') {
      if (m.mem) mem8 = new Uint8Array(m.mem);
      else if (sparse && Array.isArray(m.pages) && m.data) {
        var d = new Uint8Array(m.data);
        m.pages.forEach(function (pg, i) { if (pg * 4096 + 4096 <= mem8.length) mem8.set(d.subarray(i * 4096, i * 4096 + 4096), pg * 4096); });
      }
      readPages = {}; readCount = 0;
      var r = P.update ? P.update(memView, romView) : '', extra = {};
      if (r && typeof r === 'object') { if (r.page) extra.show = String(r.page); if (r.open) extra.open = true; r = r.stage || r.title || ''; }
      stage = r ? String(r) : '';
      wantPage = m.page;
      frame(m.page, extra);
    } else if (m.t === 'render') {
      wantPage = m.page; frame(m.page);
    } else if (m.t === 'click') {
      var e = { target: node(m.chain || [], 0) }, t = e.target && e.target.closest('[data-t]');
      if (t) { var k = t.getAttribute('data-t'); if (ticks[k]) delete ticks[k]; else ticks[k] = 1; storeFn(tickKey(), JSON.stringify(ticks)); }
      if (e.target && P.click) P.click(m.page, e);
      frame(m.page);
    } else if (m.t === 'clearTicks') {
      ticks = {}; storeFn(tickKey(), '{}'); frame(wantPage);
    }
  } catch (x) {
    post({ t: 'err', msg: String(x && x.message || x) });
  }
};
// Added before any pack code runs, so it is first in line and the pack can't remove it (it has no reference to it); the
// pack can't send messages of its own either (postMessage is gone).
G.addEventListener('message', onMsg);
})();
