(function () {
// The Castlevania pack (the classic games in classic.js; Symphony of the Night in sotn.js; Harmony of Dissonance, Circle of the Moon, Aria of Sorrow for the GBA; Dawn of Sorrow, Portrait of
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
  if (G.kind === 'classic') return readClassic();
  if (G.kind === 'sotn') return readSotn();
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


// ---------------------------------------------------------------- the classic games (kind 'classic', classic.js)
function bcd(v) { return (v >> 4) * 10 + (v & 15); }
function bcdN(at, n) { var b = bytes(at, n), v = 0; for (var i = n - 1; i >= 0; i--) v = v * 100 + bcd(b[i]); return v; }
function readClassic() {
  var L = {}, g = G;
  // hp: [addr, max] (one byte), or [addr, addr of the max, 2] (two bytes each)
  if (g.hp) { L.hp = g.hp[2] === 2 ? u16(g.hp[0]) : u8(g.hp[0]); L.hpMax = g.hp[2] === 2 ? u16(g.hp[1]) : g.hp[1]; }
  // hearts: [addr, 'bcd', bytes], [addr, 'dec'], or [units addr, 'tiles', tens addr, tile of 0] (the HUD's own digit tiles)
  if (g.hearts) L.hearts = g.hearts[1] === 'bcd' ? bcdN(g.hearts[0], g.hearts[2] || 1) :
    g.hearts[1] === 'tiles' ? Math.max(0, u8(g.hearts[2]) - g.hearts[3]) * 10 + Math.max(0, u8(g.hearts[0]) - g.hearts[3]) : u8(g.hearts[0]);
  if (g.lives) L.lives = Math.max(0, u8(g.lives[0]) + g.lives[1]);
  // time: [addr, BCD bytes], [addr, 2, 'bin'] (16-bit), or [addr, 2, 'mmss'] (seconds then minutes, BCD; shown as m:ss)
  if (g.time) L.time = g.time[2] === 'bin' ? u16(g.time[0]) : g.time[2] === 'mmss' ?
    bcd(u8(g.time[0] + 1)) + ':' + (u8(g.time[0]) >> 4) + (u8(g.time[0]) & 15) : bcdN(g.time[0], g.time[1]);
  var slot = g.active !== undefined ? u8(g.active) & 1 : 0;
  if (g.slots !== undefined) { L.chars = [u8(g.slots), u8(g.slots + 1)]; L.slot = slot; }
  if (g.sub) L.sub = u8(g.sub[0] + (g.sub[2] === 'slot' ? slot : 0));
  if (g.whip) L.whip = u8(g.whip[0]);
  if (g.stage) { L.stage = u8(g.stage.at); if (g.stage.also) L.stageAlso = g.stage.also.map(u8); }
  if (g.who) L.who = u8(g.who[0]);
  if (g.exp) L.exp = bcdN(g.exp[0], g.exp[1]);
  if (g.level !== undefined) L.level = u8(g.level);
  if (g.clock) { var c = g.clock; L.day = bcd(u8(c.day)); L.hour = u8(c.hour); L.min = u8(c.min); L.night = u8(c.night) & 1; }
  // in a game: a life bar above zero, or (no bar mapped) a clock that runs, or a timer above zero
  L.started = g.hp ? L.hp > 0 && L.hp <= (L.hpMax || 255) : g.clock ? (L.hour | L.min) > 0 && bcd(L.hour) < 24 && bcd(L.min) < 60 :
    !!L.time && L.time !== '0:00';
  return L;
}
function stageName(v) {
  var st = G.stage;
  if (st.label) return st.label(v, live && live.stageAlso);
  return st.names[v] !== undefined ? st.prefix + st.names[v] : '';
}
function classicStatus() {
  var L = live, h = '';
  if (!L || !L.started) return wait();
  var who = G.hero;
  if (G.who && G.who[1][L.who]) who = G.who[1][L.who];
  if (L.chars) who = G.chars[L.chars[L.slot]] || G.hero;
  h += '<div class="card"><div class="top"><b>' + esc(who) + (L.level !== undefined ? ' · Lv ' + L.level : '') + '</b><span>' +
    (G.stage ? esc(stageName(L.stage)) : '') + '</span></div></div>';
  if (L.hp !== undefined) h += bar('Life', L.hp, L.hpMax);
  var p = [];
  if (L.hearts !== undefined) p.push(['♥ ' + L.hearts, true]);
  if (L.lives !== undefined) p.push(['Lives ' + L.lives, true]);
  if (L.time !== undefined) p.push(['Time ' + L.time, true]);
  if (L.exp !== undefined) p.push(['EXP ' + L.exp, true]);
  if (L.day !== undefined) p.push(['Day ' + (L.day + 1), true], [(L.night ? 'Night' : 'Day') + ' · ' + (L.hour >> 4) + (L.hour & 15) + ':' + (L.min >> 4) + (L.min & 15), true]);
  h += pills(p);
  var eq = [];
  if (G.whip) eq.push(['Whip: ' + (G.whip[1][L.whip] || '—'), true]);
  if (G.sub) eq.push(['Sub-weapon: ' + (G.sub[1][L.sub] || 'none'), !!G.sub[1][L.sub]]);
  if (eq.length) h += '<h3>In hand</h3>' + pills(eq);
  if (L.chars) {
    var partner = L.chars[1] === 0xFF ? null : G.chars[L.chars[1]];
    h += '<h3>Partner</h3>' + pills([[partner || 'Trevor walks alone', !!partner]]);
  }
  if (G.crystal) {
    var cr = (u8(G.crystal[0]) >> 5) & 3;
    h += '<h3>Crystal</h3>' + pills([[G.crystal[1][cr], cr > 0]]);
  }
  return h;
}
function classicOwned() {
  return G.owned.map(function (o) {
    var b = u8(o.at);
    return [o.label, o.names.map(function (n, i) {
      var on = !!(b & (1 << i)), c = o.counts && o.counts[i] !== undefined ? bcd(u8(o.counts[i])) : null;
      return [n, on, on && c !== null ? '×' + c : ''];
    })];
  });
}
function classicCollect() {
  if (!live || !live.started) return wait();
  if (G.owned) return classicOwned().map(function (c) { return section(c[0], c[1]); }).join('');
  if (G.blocks) {
    var at = G.blocks.of(live.stage, G);
    return section('Reached', G.blocks.names.map(function (n, i) { return [n, i + 1 <= at, i + 1 === at ? '◀ here' : '']; })) +
      '<div class="dim">' + (G.blocks.word || 'A block') + ' counts once you are in it; the one you are in is marked.</div>';
  }
  return '<div class="card"><div class="top"><b>' + esc(stageName(live.stage)) + '</b><span>you are here</span></div></div>' +
    '<div class="dim">The paths split and meet again in this game, so the page shows where you are rather than a list.</div>';
}
function classicExtras() {
  if (!live || !live.started) return wait();
  if (G.owned) {
    var h = '<h3>Still to find</h3>', any = false;
    classicOwned().forEach(function (c) {
      var miss = c[1].filter(function (x) { return !x[1]; });
      if (!miss.length) return;
      any = true; h += '<div class="dim">' + esc(c[0]) + ' (' + miss.length + ')</div>' + pills(miss);
    });
    return any ? h : h + '<div class="dim">Everything is yours.</div>';
  }
  return '<div class="dim">This game keeps no collection beyond what STATUS shows: the stage, the whip and the sub-weapon.</div>';
}

// ---------------------------------------------------------------- Symphony of the Night (kind 'sotn', sotn.js)
function i32(o) { return u32(o) | 0; }
function readSotn() {
  var L = { st: [] };
  for (var i = 0; i < 14; i++) L.st.push(i32(G.stats + i * 4));
  L.lv = i32(G.lv); L.exp = i32(G.exp); L.gold = i32(G.gold); L.rooms = u16(G.rooms);
  L.eq = G.slots.map(function (s, i) { return i32(G.equip + i * 4); });
  var top = G.relics.list[G.relics.list.length - 1][0];
  L.rel = bytes(G.relics.at, top + 1);
  L.started = L.st[1] > 0 && L.st[1] < 10000 && L.lv > 0 && L.lv < 100;
  return L;
}
function sotnRelics() { return G.relics.list.map(function (r) { return [r[1], live.rel[r[0]] > 0]; }); }
function sotnStatus() {
  var L = live, s = L.st, h = '';
  if (!L.started) return wait();
  h += '<div class="card"><div class="top"><b>Alucard · Lv ' + L.lv + '</b><span>Rooms ' + L.rooms + '</span></div></div>';
  h += bar('HP', s[0], s[1]) + bar('MP', s[4], s[5]) + bar('Hearts', s[2], s[3]);
  var nm = ['STR', 'CON', 'INT', 'LCK'];
  h += pills(nm.map(function (n, i) { return [n + ' ' + s[6 + i] + (s[10 + i] ? (s[10 + i] > 0 ? ' +' : ' ') + s[10 + i] : ''), true]; }));
  h += pills([['EXP ' + L.exp, true], ['Gold ' + L.gold, true]]);
  h += '<h3>Equipment</h3><div class="list">' + G.slots.map(function (slot, i) {
    var id = L.eq[i], list = i < 2 ? G.hand : G.wear, n = list[id];
    if (n === undefined) n = 'Item ' + id;
    return '<div class="wrow' + (n ? '' : ' off') + '"><span>' + esc(slot) + '</span><em>' + esc(n || (i < 2 ? 'Empty hand' : '—')) + '</em></div>';
  }).join('') + '</div>';
  var fam = G.familiars.filter(function (f) { return live.rel[f[0]] > 0; });
  h += '<h3>Familiars</h3>' + pills(fam.length ? fam.map(function (f) { return [f[1], true]; }) : [['No card relic yet', false]]);
  return h;
}
function sotnCollect() {
  if (!live || !live.started) return wait();
  return section('Relics', sotnRelics()) +
    section('Familiars', G.familiars.map(function (f) { return [f[1], live.rel[f[0]] > 0]; })) +
    '<div class="dim">Rooms seen: ' + live.rooms + ' (the ROOMS count of the menu).</div>';
}
function sotnExtras() {
  if (!live || !live.started) return wait();
  var miss = sotnRelics().filter(function (x) { return !x[1]; });
  return '<h3>Relics still to find (' + miss.length + ')</h3>' + (miss.length ? pills(miss) : '<div class="dim">Every relic is yours.</div>');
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
    norom: 'Choose your Castlevania ROM to begin: Castlevania, Simon\'s Quest or Dracula\'s Curse (NES), Super Castlevania IV or Dracula X (SNES), Bloodlines (Genesis), The Adventure, Belmont\'s Revenge or Legends (Game Boy), Chronicles or Symphony of the Night (PS1), Harmony of Dissonance, Circle of the Moon or Aria of Sorrow (GBA), or Dawn of Sorrow, Portrait of Ruin or Order of Ecclesia (DS). USA releases.',
    badrom: 'That file is not one of the Castlevania games this app knows (USA releases).'
  },
  disclaimer: 'Fan-made and not affiliated with Konami, Nintendo, Sega or Sony. No game files are included: you use your own.',
  setGame: function (g) { G = CV.GAMES[g] || null; live = null; return G ? { title: G.title, short: G.short } : null; },
  update: function () {
    live = readLive();
    if (!live || !live.started) return '';
    if (G.kind === 'sotn') return 'Lv ' + live.lv + ' · ' + live.rooms + (live.rooms === 1 ? ' room' : ' rooms');
    if (G.kind === 'classic') return G.stage ? stageName(live.stage) : G.clock ? (live.night ? 'Night' : 'Day') : '';
    return G.area && G.area[1][live.area] ? G.area[1][live.area] : '';
  },
  html: function (p) {
    if (G && G.kind === 'sotn') return p === 'status' ? sotnStatus() : p === 'collect' ? sotnCollect() : p === 'extras' ? sotnExtras() : p === 'help' ? helpHtml() : '';
    if (G && G.kind === 'classic') return p === 'status' ? classicStatus() : p === 'collect' ? classicCollect() : p === 'extras' ? classicExtras() : p === 'help' ? helpHtml() : '';
    return !G ? '' : p === 'status' ? statusHtml() : p === 'collect' ? collectHtml() : p === 'extras' ? extrasHtml() : p === 'help' ? helpHtml() : ''; },
  click: function () { return false; }
};
})();
