(function () {
// The Castlevania pack (Harmony of Dissonance, Circle of the Moon, Aria of Sorrow for the GBA; Dawn of Sorrow, Portrait of
// Ruin, Order of Ecclesia for the DS; USA releases): the STATUS, COLLECT, EXTRAS and HELP pages. GPL-3.0-or-later.
// Addresses and lists are in data.js (CV) and names.js (CVDATA). The shell (assets/shell.js) does the rest; see docs/TEMPLATE.md.
'use strict';
var S = window.SHELL, esc = S.esc, mem = S.mem;
var G = null, live = null;

// ---------------------------------------------------------------- reading memory
function u8(o) { var m = mem(o, 1); return m.length ? m[0] : 0; }
function u16(o) { var m = mem(o, 2); return m.length < 2 ? 0 : m[0] | m[1] << 8; }
function u32(o) { var m = mem(o, 4); return m.length < 4 ? 0 : (m[0] | m[1] << 8 | m[2] << 16 | m[3] << 24) >>> 0; }
function bytes(o, n) { var m = mem(o, n); return m.length < n ? new Uint8Array(n) : m; }
function bit(b, i) { return !!(b[i >> 3] & (1 << (i & 7))); }        // bit i of a little-endian bitfield
function nib(b, i) { return (b[i >> 1] >> ((i & 1) * 4)) & 15; }      // 4-bit counts, low nibble first

function readLive() {
  if (!G) return null;
  var L = { state: u8(G.state[0]), hp: u16(G.hp[0]) };
  L.inGame = L.state === G.state[1] || (G.kind === 'por' && L.state === 7);  // PoR: 7 is the pause screen
  if (G.hp[1] !== undefined) L.hpMax = u16(G.hp[1]);
  L.mp = u16(G.mp[0]); if (G.mp[1] !== undefined) L.mpMax = u16(G.mp[1]);
  if (G.hearts) { L.hearts = u16(G.hearts[0]); if (G.hearts[1] !== undefined) L.heartsMax = u16(G.hearts[1]); }
  if (G.lv !== undefined) L.lv = G.kind === 'hod' || G.kind === 'aos' ? u8(G.lv) : u16(G.lv);
  if (G.exp !== undefined) L.exp = u32(G.exp);
  if (G.gold !== undefined) L.gold = u32(G.gold);
  if (G.time !== undefined) L.time = u32(G.time);
  if (G.area) L.area = u8(G.area[0]);
  var B = bytes(G.bosses.at, G.bosses.size);
  L.bosses = G.bosses.list.map(function (b) { return bit(B, b[0]); });
  L.started = L.inGame && (L.hpMax || L.hp) > 0;
  return L;
}

// ---------------------------------------------------------------- building blocks
function meter(cur, max) { var pct = max ? Math.max(0, Math.min(100, Math.round(cur * 100 / max))) : 0; return '<i class="meter"><b style="width:' + pct + '%"></b></i>'; }
function bar(label, cur, max) {
  return '<div class="card"><div class="top"><b>' + label + ' ' + cur + (max !== undefined ? ' / ' + max : '') + '</b><span></span></div>' +
    (max !== undefined ? meter(cur, max) : '') + '</div>';
}
function clock(f) { var s = Math.floor(f / 60), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; s %= 60; return h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
function pills(items) {   // items: [[name, on, extra]]
  return '<div class="ticks">' + items.map(function (x) { return '<span class="pill' + (x[1] ? ' on' : '') + '">' + esc(x[0]) + (x[2] ? ' ' + esc(x[2]) : '') + '</span>'; }).join('') + '</div>';
}
function section(label, items) {
  var n = 0; items.forEach(function (x) { if (x[1]) n++; });
  return '<h3>' + esc(label) + ' ' + n + ' / ' + items.length + '</h3>' + pills(items);
}
function wait() { return '<div class="dim">Start or load a game: this page fills in once ' + esc(G.hero) + ' is on screen.</div>'; }

// a list of [index, name] counted by 4-bit counts from `at`; `shift` moves the index
function nibItems(at, list, len) {
  var b = bytes(at, len);
  return list.map(function (x) { var c = nib(b, x[0]); return [x[1], c > 0, c > 1 ? '×' + c : '']; });
}
function bitItems(at, size, names) { var b = bytes(at, size); return names.map(function (n, i) { return [n, bit(b, i)]; }); }

// every collection the game has, as [label, items]
function collections() {
  var out = [];
  if (G.kind === 'dos') G.souls.groups.forEach(function (g) { out.push([g[0], nibItems(G.souls.at, g[1], 62)]); });
  if (G.kind === 'aos') G.souls.forEach(function (g) { out.push([g[0], nibItems(0x8000 + g[1], g[2], 28)]); });
  if (G.kind === 'por') G.skills.groups.forEach(function (g) { out.push([g[0], nibItems(G.skills.at, g[1], 0x38)]); });
  if (G.kind === 'ooe') {
    var top = G.glyphs.groups.reduce(function (m, g) { return Math.max(m, g[1][g[1].length - 1][0]); }, 0);
    var b = bytes(G.glyphs.at, top + 1);
    G.glyphs.groups.forEach(function (g) {
      out.push([g[0], g[1].map(function (x) { var v = b[x[0]]; return [x[1], !!(v & 0x1F)]; })]);
    });
  }
  if (G.kind === 'hod') G.bits.forEach(function (x) { out.push([x.label, bitItems(x.at, x.size, x.names)]); });
  if (G.kind === 'cotm') {
    var c = bytes(G.cards.at, 20);
    out.push(['Action cards', G.cards.action.map(function (n, i) { return [n, c[10 + i] > 0]; })]);
    out.push(['Attribute cards', G.cards.attribute.map(function (n, i) { return [n, c[i] > 0]; })]);
  }
  return out;
}

// ---------------------------------------------------------------- STATUS
function statusHtml() {
  var L = live, h = '';
  if (!L || !L.started) return wait();
  h += '<div class="card"><div class="top"><b>' + esc(G.hero) + (L.lv !== undefined ? ' · Lv ' + L.lv : '') + '</b><span>' +
    (L.time !== undefined ? esc(clock(L.time)) : '') + '</span></div></div>';
  h += bar('HP', L.hp, L.hpMax) + bar('MP', L.mp, L.mpMax);
  if (L.hearts !== undefined) h += bar('Hearts', L.hearts, L.heartsMax);
  var p = [];
  if (L.exp !== undefined) p.push(['EXP ' + L.exp, true]);
  if (L.gold !== undefined) p.push(['Gold ' + L.gold, true]);
  if (p.length) h += pills(p);
  if (G.kind === 'dos') {
    var eq = G.equip.map(u16), lab = ['Red', 'Blue', 'Yellow'], parts = [];
    G.souls.groups.slice(0, 3).forEach(function (g, t) {
      var first = g[1][0][0], hit = g[1].filter(function (x) { return x[0] === first + eq[t]; })[0];
      var own = hit && nib(bytes(G.souls.at, 62), hit[0]) > 0;
      parts.push([lab[t] + ': ' + (own ? hit[1] : '—'), own]);
    });
    h += '<h3>Souls worn</h3>' + pills(parts);
  }
  var bs = G.bosses.list.map(function (b, i) { return [b[1], L.bosses[i]]; });
  h += section('Bosses beaten', bs);
  return h;
}

// ---------------------------------------------------------------- COLLECT
function collectHtml() {
  if (!live || !live.started) return wait();
  return collections().map(function (c) { return section(c[0], c[1]); }).join('');
}

// ---------------------------------------------------------------- EXTRAS
var QS = { por: [[8, 'done'], [4, 'ready to hand in'], [2, 'taken'], [1, 'offered']], ooe: [[7, 'done'], [3, 'ready to hand in'], [1, 'taken']] };
function questRows(kind, vals, names) {
  var n = 0, h = '<div class="list">';
  names.forEach(function (name, i) {
    var v = vals[i], st = '';
    QS[kind].some(function (q) { if ((v & q[0]) === q[0]) { st = q[1]; return true; } return false; });
    if (st === 'done') n++;
    h += '<div class="wrow' + (st ? '' : ' off') + '"><span>' + (st === 'done' ? '✓ ' : '') + esc(name) + '</span><em>' + esc(st || 'not yet') + '</em></div>';
  });
  return '<h3>Quests ' + n + ' / ' + names.length + '</h3>' + h + '</div>';
}
function extrasHtml() {
  if (!live || !live.started) return wait();
  var h = '';
  if (G.kind === 'por') {
    var q = bytes(G.quests.at, G.quests.names.length);
    h += questRows('por', G.quests.names.map(function (n, i) { return q[i]; }), G.quests.names);
  }
  if (G.kind === 'ooe') {
    var ev = bytes(G.villagers.at, 12);
    h += section('Villagers rescued', G.villagers.list.map(function (v) { return [v[1], bit(ev, v[0])]; }));
    var qb = bytes(G.quests.at, 18);
    h += questRows('ooe', G.quests.names.map(function (n, i) { return nib(qb, i); }), G.quests.names);
  }
  if (G.kind === 'hod') G.extras.forEach(function (x) { h += section(x.label, bitItems(x.at, x.size, x.names)); });
  if (G.kind === 'cotm') {
    var m = bytes(G.magic.at, 8), u = bytes(G.maxups.at, 3);
    h += section('Magic items', G.magic.names.map(function (n, i) { return [n, m[i] > 0, i === 7 && m[i] > 1 ? '×' + m[i] : '']; }));
    h += '<h3>Max ups found</h3>' + pills(G.maxups.names.map(function (n, i) { return [n, u[i] > 0, '×' + u[i]]; }));
  }
  if (G.kind === 'dos' || G.kind === 'aos') {
    h += '<h3>Souls still to find</h3>';
    var any = false;
    collections().forEach(function (c) {
      var miss = c[1].filter(function (x) { return !x[1]; });
      if (!miss.length) return;
      any = true;
      h += '<div class="dim">' + esc(c[0]) + ' (' + miss.length + ')</div>' + pills(miss);
    });
    if (!any) h += '<div class="dim">Every soul is yours.</div>';
  }
  return h;
}

// ---------------------------------------------------------------- HELP
function helpHtml() {
  var h = '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  if (G.ds) h += '<h3>Two screens</h3><div class="dim">The lower screen takes touch: tap or drag on it. On a phone with one display, ⚙ chooses how the two screens sit.</div>';
  return h;
}

window.PACK = {
  name: 'Castlevania Companion',
  pages: [{ id: 'status', label: 'STATUS', short: 'STAT', icon: 'status' }, { id: 'collect', label: 'COLLECT', short: 'ITEMS', icon: 'items' },
          { id: 'extras', label: 'EXTRAS', short: 'MORE', icon: 'guide' }, { id: 'help', label: 'HELP', icon: 'help' }],
  cover: {
    norom: 'Choose your Castlevania ROM to begin: Harmony of Dissonance, Circle of the Moon or Aria of Sorrow (GBA), or Dawn of Sorrow, Portrait of Ruin or Order of Ecclesia (DS). USA releases.',
    badrom: 'That file is not one of the six Castlevania games this app knows (USA releases).'
  },
  disclaimer: 'Fan-made and not affiliated with Konami or Nintendo. No game files are included: you use your own.',
  setGame: function (g) { G = CV.GAMES[g] || null; live = null; return G ? { title: G.title, short: G.short } : null; },
  update: function () {
    live = readLive();
    if (!live || !live.started) return '';
    return G.area && G.area[1][live.area] ? G.area[1][live.area] : '';
  },
  html: function (p) { return !G ? '' : p === 'status' ? statusHtml() : p === 'collect' ? collectHtml() : p === 'extras' ? extrasHtml() : p === 'help' ? helpHtml() : ''; },
  click: function () { return false; }
};
})();
