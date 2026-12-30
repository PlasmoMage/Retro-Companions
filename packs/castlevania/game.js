(function () {
// The Castlevania pack (the classic games in classic.js; Symphony of the Night in sotn.js; Harmony of Dissonance, Circle of the Moon, Aria of Sorrow for the GBA; Dawn of Sorrow, Portrait of
// Ruin, Order of Ecclesia for the DS; USA releases). GPL-3.0-or-later. Three layouts, after the user's concept images:
// the Armoury Cabinet (Symphony of the Night, Harmony of Dissonance, Circle of the Moon and the classic games: LOADOUT,
// RELICS and SUPPLIES drawers), the Hunter's Fieldbook (Order of Ecclesia, Dawn and Aria of Sorrow, Portrait of Ruin:
// HUNTER, GLYPHS / SOULS / SKILLS, BESTIARY and QUESTS ribbons) and Symphony of the Night's Castle Cross-section
// (MAP: the explored map, explore, waypoints, coverage); Order of Ecclesia's and Portrait of Ruin's Fieldbooks have a MAP too. Every picture is drawn with CSS shapes here and in style.css: no game art.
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
  // OoE: 021516D0 is 1 in play, 3 on the pause menu (and the file menus, where 021516D8 is not 3), 2 on the title screen
  // (021516D8 0x0B) and, as pack 0.1 saw, in the first minutes of a new game
  if (G.kind === 'ooe') { var sub = u8(G.state[0] + 8); L.inGame = L.state === 1 || (L.state === 3 && sub === 3) || (L.state === 2 && sub !== 0x0B); }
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

// ---------------------------------------------------------------- EXTRAS
var QS = { por: [[8, 'done'], [4, 'ready to hand in'], [2, 'taken'], [1, 'offered']], ooe: [[1, 'done'], [4, 'ready to hand in'], [2, 'taken']] };  // OoE: the villager page's blue, green and yellow marks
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
  L.pct = Math.floor(L.rooms * 1000 / G.roomsFull) / 10; L.area = u8(G.area); L.place = G.places[L.area] || '';
  L.inverted = L.area >= 32 && L.area < 64;
  L.eq = G.slots.map(function (s, i) { return i32(G.equip + i * 4); });
  var top = G.relics.list[G.relics.list.length - 1][0];
  L.rel = bytes(G.relics.at, top + 1);
  L.hand = bytes(G.bag.hand, G.hand.length); L.wear = bytes(G.bag.wear, G.wear.length);
  L.started = L.st[1] > 0 && L.st[1] < 10000 && L.lv > 0 && L.lv < 100;
  return L;
}
// ---------------------------------------------------------------- HELP
function helpHtml() {
  var h = '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  if (G.ds) h += '<h3>Two screens</h3><div class="dim">The lower screen takes touch: tap or drag on it. On a phone with one display, ⚙ chooses how the two screens sit.</div>';
  return h;
}

// ================================================================ the three layouts
var lay = 'cabinet', xsTab = 'map';
function layoutOf(g) { return g.kind === 'ooe' || g.kind === 'dos' || g.kind === 'aos' || g.kind === 'por' ? 'fieldbook' : 'cabinet'; }

// the vitals strip above the cabinet and the book: level, HP, MP, hearts, gold
function gauge(label, cur, max, cls) {
  return '<div class="cvg ' + (cls || '') + '"><span>' + esc(label) + '</span><b>' + cur + (max !== undefined ? '<small>/' + max + '</small>' : '') + '</b>' +
    (max !== undefined ? meter(cur, max) : '') + '</div>';
}
function vitals() {
  var L = live, v = [];
  if (G.kind === 'sotn') {
    var s = L.st;
    v.push(gauge('LV', L.lv), gauge('HP', s[0], s[1], 'hp'), gauge('MP', s[4], s[5], 'mp'), gauge('♥', s[2], s[3], 'ht'), gauge('GOLD', L.gold));
  } else if (G.kind === 'classic') {
    if (L.level !== undefined) v.push(gauge('LV', L.level));
    if (L.hp !== undefined) v.push(gauge('LIFE', L.hp, L.hpMax, 'hp'));
    if (L.hearts !== undefined) v.push(gauge('♥', L.hearts));
    if (L.lives !== undefined) v.push(gauge('REST', L.lives));
    if (L.time !== undefined) v.push(gauge('TIME', L.time));
    if (L.exp !== undefined) v.push(gauge('EXP', L.exp));
  } else {
    if (L.lv !== undefined) v.push(gauge('LV', L.lv));
    v.push(gauge('HP', L.hp, L.hpMax, 'hp'), gauge('MP', L.mp, L.mpMax, 'mp'));
    if (L.hearts !== undefined) v.push(gauge('♥', L.hearts, L.heartsMax, 'ht'));
    if (L.gold !== undefined) v.push(gauge('GOLD', L.gold));
  }
  return '<div class="cvit">' + v.join('') + '</div>';
}

// ---------------------------------------------------------------- Armoury Cabinet
function cabinet(title, sub, body) {
  return vitals() + '<div class="cab"><div class="cab-head"><i class="cab-knob"></i><b>' + esc(title) + '</b><span>' + esc(sub || '') +
    '</span><i class="cab-knob"></i></div><div class="cab-body">' + body + '</div></div>';
}
function drawer(label, n, body) {
  return '<div class="cdr"><div class="cdr-front"><span>' + esc(label) + '</span>' + (n ? '<em>' + esc(n) + '</em>' : '') +
    '<i class="cdr-pull"></i></div><div class="cdr-in">' + body + '</div></div>';
}
// a slot plaque: kind draws a small CSS shape (blade, shield, helm, mail, cloak, ring, whip, flask, book, card)
function plaque(slot, name, kind, on) {
  return '<div class="cpl' + (on ? ' on' : '') + '"><i class="csh csh-' + kind + '"></i><span>' + esc(slot) + '</span><b>' + esc(name) + '</b></div>';
}
function tokens(items, desc) {   // items: [name, on, extra, line]
  return '<div class="ctoks">' + items.map(function (x) {
    return '<div class="ctok' + (x[1] ? ' on' : '') + '"><i class="ctok-gem"></i><b>' + esc(x[0]) + (x[2] ? ' <small>' + esc(x[2]) + '</small>' : '') + '</b>' +
      (x[3] ? '<span>' + esc(x[3]) + '</span>' : '') + '</div>';
  }).join('') + '</div>';
}
var SLOT_SHAPE = ['blade', 'shield', 'helm', 'mail', 'cloak', 'ring', 'ring'];
function sotnLoadout() {
  var L = live, s = L.st, plates = G.slots.map(function (slot, i) {
    var id = L.eq[i], list = i < 2 ? G.hand : G.wear, n = list[id];
    if (n === undefined) n = 'Item ' + id;
    var shape = SLOT_SHAPE[i];
    if (i < 2 && /shield/i.test(n)) shape = 'shield'; else if (i < 2 && n && !/hand/i.test(n)) shape = 'blade';
    return plaque(slot, n || (i < 2 ? 'Empty hand' : '—'), shape, !!n && !/^Empty/.test(n));
  }).join('');
  var nm = ['STR', 'CON', 'INT', 'LCK'];
  var stats = '<div class="cstats">' + nm.map(function (n, i) {
    return '<div><span>' + n + '</span><b>' + s[6 + i] + '</b>' + (s[10 + i] ? '<small>' + (s[10 + i] > 0 ? '+' : '') + s[10 + i] + '</small>' : '') + '</div>';
  }).join('') + '</div>';
  var fam = G.familiars.map(function (f) { return [f[1], L.rel[f[0]] > 0]; });
  return cabinet('Alucard', (L.place ? L.place + ' · ' : '') + 'EXP ' + L.exp + ' · ' + L.pct.toFixed(1) + '%',
    drawer('Loadout', '7 slots', '<div class="cpls">' + plates + '</div>') + drawer('Attributes', '', stats) +
    drawer('Familiars', fam.filter(function (x) { return x[1]; }).length + ' / 5', pills(fam)));
}
function sotnRelicsDrawer() {
  var all = G.relics.list.map(function (r) { return [r[1], live.rel[r[0]] > 0, '', G.relics.desc[r[0]], r[0]]; });
  var pow = all.filter(function (x) { return x[4] < 18; }), card = all.filter(function (x) { return x[4] >= 18 && x[4] < 25; }),
    vlad = all.filter(function (x) { return x[4] >= 25; });
  function cnt(a) { return a.filter(function (x) { return x[1]; }).length + ' / ' + a.length; }
  return cabinet('Relics', cnt(all) + ' found', drawer('Powers', cnt(pow), tokens(pow)) + drawer('Familiar cards', cnt(card), tokens(card)) +
    drawer('Dracula\u2019s remains', cnt(vlad), tokens(vlad)));
}
function sotnBag(which) {
  var list = which === 'hand' ? G.hand : G.wear, c = which === 'hand' ? live.hand : live.wear, out = [];
  list.forEach(function (n, i) { if (n && !/^Empty/.test(n) && c[i] > 0) out.push([n, c[i]]); });
  return out;
}
function sotnSupplies() {
  var hand = sotnBag('hand'), wear = sotnBag('wear');
  var heal = ['Potion', 'High potion', 'Elixir', 'Manna prism', 'Heart Refresh', 'Antivenom', 'Uncurse'].map(function (n) {
    var i = G.hand.indexOf(n), c = i >= 0 ? live.hand[i] : 0; return [n, c > 0, '×' + c];
  });
  function rows(a) {
    return a.length ? '<div class="cbag">' + a.map(function (x) { return '<div><span>' + esc(x[0]) + '</span><b>×' + x[1] + '</b></div>'; }).join('') + '</div>'
      : '<div class="dim">Nothing here yet.</div>';
  }
  return cabinet('Supplies', hand.length + wear.length + ' kinds carried',
    drawer('Remedies', '', pills(heal)) + drawer('Hand items', hand.length + ' kinds', rows(hand)) +
    drawer('Armour and accessories', wear.length + ' kinds', rows(wear)) +
    '<div class="dim">Counted from the game\u2019s own inventory; the pieces Alucard is wearing are not counted.</div>');
}
// the GBA games and the classic games in the cabinet
function gbaLoadout() {
  var L = live, body = '';
  if (L.exp !== undefined || L.time !== undefined) body += pills([].concat(L.exp !== undefined ? [['EXP ' + L.exp, true]] : [], L.time !== undefined ? [['Time ' + clock(L.time), true]] : []));
  if (G.kind === 'cotm') {
    var c = bytes(G.cards.at, 20), a = G.cards.action.filter(function (n, i) { return c[10 + i] > 0; }), t = G.cards.attribute.filter(function (n, i) { return c[i] > 0; });
    body += drawer('DSS cards', (a.length + t.length) + ' / 20', '<div class="cpls">' + plaque('Action', a.length + ' of 10', 'card', a.length > 0) + plaque('Attribute', t.length + ' of 10', 'card', t.length > 0) + '</div>');
  }
  var bs = G.bosses.list.map(function (b, i) { return [b[1], L.bosses[i]]; });
  body += drawer('Bosses beaten', bs.filter(function (x) { return x[1]; }).length + ' / ' + bs.length, pills(bs));
  return cabinet(G.hero, G.short, body);
}
function gbaRelics() {
  return cabinet('Relics', G.short, collections().map(function (c) {
    return drawer(c[0], c[1].filter(function (x) { return x[1]; }).length + ' / ' + c[1].length, tokens(c[1]));
  }).join(''));
}
function gbaSupplies() { return cabinet('Supplies', G.short, '<div class="cab-plain">' + extrasHtml() + '</div>'); }
function classicLoadout() {
  var L = live, who = G.hero, b = '';
  if (G.who && G.who[1][L.who]) who = G.who[1][L.who];
  if (L.chars) who = G.chars[L.chars[L.slot]] || G.hero;
  var pl = [];
  if (G.whip) pl.push(plaque('Whip', G.whip[1][L.whip] || '—', 'whip', !!G.whip[1][L.whip]));
  if (G.sub) pl.push(plaque('Sub-weapon', G.sub[1][L.sub] || 'none', 'flask', !!G.sub[1][L.sub]));
  if (L.chars) { var partner = L.chars[1] === 0xFF ? null : G.chars[L.chars[1]]; pl.push(plaque('Partner', partner || 'none', 'cloak', !!partner)); }
  if (G.crystal) { var cr = (u8(G.crystal[0]) >> 5) & 3; pl.push(plaque('Crystal', G.crystal[1][cr], 'ring', cr > 0)); }
  if (pl.length) b += drawer('In hand', '', '<div class="cpls">' + pl.join('') + '</div>');
  if (L.day !== undefined) b += drawer('The clock', '', pills([['Day ' + (L.day + 1), true], [(L.night ? 'Night' : 'Day') + ' · ' + (L.hour >> 4) + (L.hour & 15) + ':' + (L.min >> 4) + (L.min & 15), true]]));
  return cabinet(who, G.stage ? stageName(L.stage) : G.short, b || '<div class="dim">This game keeps only life and hearts.</div>');
}
function classicRelics() {
  if (G.owned) return cabinet('Relics', G.short, classicOwned().map(function (c) {
    return drawer(c[0], c[1].filter(function (x) { return x[1]; }).length + ' / ' + c[1].length, tokens(c[1]));
  }).join(''));
  return cabinet('The way', G.short, '<div class="cab-plain">' + classicCollect() + '</div>');
}
function classicSupplies() { return cabinet('Still to find', G.short, '<div class="cab-plain">' + classicExtras() + '</div>'); }

// ---------------------------------------------------------------- Hunter's Fieldbook
function book(title, sub, body) {
  return vitals() + '<div class="fb"><div class="fb-head"><b>' + esc(title) + '</b><span>' + esc(sub || '') + '</span><i class="fb-ribbon"></i></div>' + body + '</div>';
}
function entries(items, stamp) {   // items: [name, on, extra]
  return '<div class="fbes">' + items.map(function (x) {
    return '<div class="fbe' + (x[1] ? ' on' : '') + '"><b>' + esc(x[0]) + (x[2] ? ' <small>' + esc(x[2]) + '</small>' : '') + '</b><em>' +
      (x[1] ? stamp : 'not yet') + '</em></div>';
  }).join('') + '</div>';
}
function leaf(label, items, stamp) {
  var n = items.filter(function (x) { return x[1]; }).length;
  return '<div class="fbl"><div class="fbl-tab">' + esc(label) + '<span>' + n + ' / ' + items.length + '</span></div>' + entries(items, stamp) + '</div>';
}
function hunterPage() {
  var L = live, b = '<div class="fbl"><div class="fbl-tab">Field notes</div><div class="fbnotes">';
  if (G.area && G.area[1][L.area]) b += '<div><span>Where</span><b>' + esc(G.area[1][L.area]) + '</b></div>';
  if (L.time !== undefined) b += '<div><span>Time</span><b>' + esc(clock(L.time)) + '</b></div>';
  if (L.exp !== undefined) b += '<div><span>EXP</span><b>' + L.exp + '</b></div>';
  if (G.kind === 'dos') {
    var eq = G.equip.map(u16), lab = ['Red', 'Blue', 'Yellow'];
    G.souls.groups.slice(0, 3).forEach(function (g, t) {
      var first = g[1][0][0], hit = g[1].filter(function (x) { return x[0] === first + eq[t]; })[0];
      var own = hit && nib(bytes(G.souls.at, 62), hit[0]) > 0;
      b += '<div><span>' + lab[t] + ' soul</span><b>' + esc(own ? hit[1] : '—') + '</b></div>';
    });
  }
  b += '</div></div>';
  var done = L.bosses.filter(Boolean).length;
  b += '<div class="fbl"><div class="fbl-tab">Progress<span>' + done + ' / ' + L.bosses.length + ' bosses</span></div>' + meter(done, L.bosses.length) + '</div>';
  return book(G.hero, G.short, b);
}
var COLL_WORD = { ooe: 'Glyphs', dos: 'Souls', aos: 'Souls', por: 'Skills' };
function collectBook() {
  var w = COLL_WORD[G.kind];
  return book(w, G.short, collections().map(function (c) { return leaf(c[0], c[1], G.kind === 'por' ? 'learned' : 'absorbed'); }).join(''));
}
function bestiaryBook() {
  var bs = G.bosses.list.map(function (b, i) { return [b[1], live.bosses[i]]; });
  if (G.enemies) {
    var eb = bytes(G.enemies.at, (G.enemies.list.length + 7) >> 3);
    var en = G.enemies.list.map(function (n, i) { return [n, bit(eb, i)]; });
    var seen = en.filter(function (x) { return x[1]; }).length;
    return book('Bestiary', 'the Enemies guide', leaf('Bosses beaten', bs, 'recorded') + leaf('Enemies', en, 'recorded') +
      '<div class="dim">' + seen + ' of ' + en.length + ' entries: the guide shows ' + (Math.floor(seen * 10000 / en.length) / 100).toFixed(2) + '%.</div>');
  }
  return book('Bestiary', 'the great foes', leaf('Bosses', bs, 'recorded') +
    '<div class="dim">The game\u2019s own enemy list is not read yet: this leaf records the bosses you have beaten.</div>');
}
function requestsBook() {
  var title = G.kind === 'ooe' || G.kind === 'por' ? 'Quests' : 'Still to find';
  return book(title, G.short, '<div class="fb-plain">' + extrasHtml() + '</div>');
}

// ---------------------------------------------------------------- Castle Cross-section (Symphony of the Night)
function wayOpen(w) {
  return w[1].some(function (r) {
    if (r === 'glasses') { var i = G.wear.indexOf('Holy glasses'); return live.wear[i] > 0 || live.eq[2] === i; }
    return live.rel[r] > 0;
  }) && (w[1].length < 5 || w[1].every(function (r) { return live.rel[r] > 0; }));
}
// an original schematic: a row of towers and halls, one for each waypoint, its windows lit once the way is open
var TOWERS = [[58, 'spire'], [40, 'hall'], [72, 'spire'], [48, 'hall'], [30, 'low'], [64, 'spire'], [44, 'hall'], [86, 'keep'], [54, 'spire']];
function castleDrawing() {
  return '<div class="xs-draw">' + G.waypoints.map(function (w, i) {
    var t = TOWERS[i % TOWERS.length], open = wayOpen(w);
    return '<div class="xs-t xs-' + t[1] + (open ? ' lit' : '') + '" style="height:' + t[0] + '%"><i class="xs-roof"></i><i class="xs-win"></i><i class="xs-win"></i><em>' + (i + 1) + '</em></div>';
  }).join('') + '<div class="xs-ground"></div></div>';
}
function castlePage() {
  var L = live, tabs = [['map', 'Map'], ['explore', 'Explore'], ['way', 'Waypoints'], ['cover', 'Coverage']], b = '';
  b += '<div class="xs-tabs">' + tabs.map(function (t) { return '<button data-xs="' + t[0] + '" class="' + (xsTab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
  if (xsTab === 'map') return vitals() + '<div class="xs">' + b + sotnMap() + '</div>';
  b += castleDrawing();
  var has = function (r) { return L.rel[r] > 0; };
  if (xsTab === 'explore') {
    var forms = [['Bat', has(0)], ['Wolf', has(4)], ['Mist', has(7)]];
    var moves = [['Double jump (Leap Stone)', has(13)], ['High jump (Gravity Boots)', has(12)], ['Blue doors (Jewel of Open)', has(16)],
      ['Deep water (Holy Symbol)', has(14)], ['Ferry (Merman Statue)', has(17)]];
    var next = G.waypoints.filter(function (w) { return !wayOpen(w); })[0];
    b += '<div class="xs-card"><h3>Forms</h3>' + pills(forms) + '<h3>Ways through</h3>' + pills(moves) +
      '<h3>Next</h3><div class="dim">' + (next ? esc(next[0]) + ': ' + esc(next[2]) : 'Every way is open.') + '</div>' +
      '<h3>Where</h3><div class="dim">' + (L.place ? esc(L.place) + (L.inverted ? ' (inverted castle)' : '') : 'Between areas') +
      ' · ' + L.rooms + ' rooms seen (' + L.pct.toFixed(1) + '%).</div></div>';
  } else if (xsTab === 'way') {
    b += '<div class="xs-card"><div class="xs-ways">' + G.waypoints.map(function (w, i) {
      var open = wayOpen(w);
      return '<div class="xs-w' + (open ? ' on' : '') + '"><i class="xs-lamp"></i><em>' + (i + 1) + '</em><b>' + esc(w[0]) + '</b><span>' + esc(w[2]) + '</span></div>';
    }).join('') + '</div></div>';
  } else {
    var rel = G.relics.list.filter(function (r) { return has(r[0]); }).length, vl = [25, 26, 27, 28, 29].filter(has).length;
    var kinds = sotnBag('hand').length + sotnBag('wear').length, ways = G.waypoints.filter(wayOpen).length;
    b += '<div class="xs-card"><div class="xs-big"><b>' + L.pct.toFixed(1) + '%</b><span>' + L.rooms + ' rooms seen; each castle has 942' +
      (L.inverted ? ' · now in the inverted castle' : '') + '</span></div>' +
      '<div class="xs-rows">' + [['Relics', rel, G.relics.list.length], ['Dracula\u2019s remains', vl, 5], ['Ways open', ways, G.waypoints.length]].map(function (r) {
        return '<div><span>' + r[0] + '</span><b>' + r[1] + ' / ' + r[2] + '</b>' + meter(r[1], r[2]) + '</div>';
      }).join('') + '<div><span>Kinds of item carried</span><b>' + kinds + '</b></div></div>' +
      '<div class="dim">The percentage is the one the file screen shows: each castle has 942 rooms, so both together reach 200.6%.</div></div>';
  }
  return vitals() + '<div class="xs">' + b + '</div>';
}

// ---------------------------------------------------------------- MAP: the rooms explored, from the game's own map memory
// Only cells the game has marked are drawn (the layout itself stays in the game). A grid of <i> cells placed by CSS grid.
var mapCastle = -1, oeArea = -1, oeHere = -1, oePrev = null;
function mapGrid(w, h, cells, cls) {   // cells: [column, row, class], 1-based
  return '<div class="cvmap' + (cls ? ' ' + cls : '') + '" style="aspect-ratio:' + w + '/' + h + ';max-width:' + (w * 16) + 'px;grid-template-columns:repeat(' + w +
    ',1fr);grid-template-rows:repeat(' + h + ',1fr)">' + cells.map(function (c) {
      return '<i class="' + c[2] + '" style="grid-area:' + c[1] + '/' + c[0] + '"></i>';
    }).join('') + '</div>';
}
function sotnCastle(k) {   // the visited cells of castle k, as [x, y]
  var M = G.map, c = M.castles[k], b = bytes(M.at + c[1] * 16, M.rows * 16), out = [];
  for (var r = 0; r < M.rows; r++) for (var x = M.cols[0]; x <= M.cols[1]; x++) {
    if ((b[r * 16 + (x >> 2)] >> (2 * (3 - (x & 3)))) & 1) out.push([x, c[2] + r]);
  }
  return out;
}
function sotnMap() {
  var M = G.map, L = live, now = L.inverted ? 1 : 0, k = mapCastle < 0 ? now : mapCastle, c = M.castles[k];
  var seen = [sotnCastle(0), sotnCastle(1)], px = u8(M.x), py = u8(M.y), w = M.cols[1] - M.cols[0] + 1;
  var cells = seen[k].map(function (p) { return [p[0] - M.cols[0] + 1, p[1] - c[2] + 1, 'v']; });
  var here = k === now && px >= M.cols[0] && px <= M.cols[1] && py >= c[2] && py < c[2] + M.rows;
  if (here) cells.push([px - M.cols[0] + 1, py - c[2] + 1, 'here']);
  var b = '<div class="map-pick">' + M.castles.map(function (cs, i) {
    return '<button data-mc="' + i + '" class="' + (i === k ? 'on' : '') + '">' + esc(cs[0]) + '<small>' + seen[i].length + ' rooms</small></button>';
  }).join('') + '</div>';
  b += mapGrid(w, M.rows, cells, 'map-sotn');
  b += '<div class="map-key"><span><i class="v"></i>explored</span>' + (here ? '<span><i class="here"></i>you are here</span>' : '') + '</div>';
  b += '<div class="dim">' + (k === now ? (L.place ? esc(L.place) + ' · ' : '') : 'You are in the ' + (now ? 'inverted castle' : 'castle') + ' · ') +
    seen[k].length + ' rooms of 942 here (' + (Math.floor(seen[k].length * 1000 / 942) / 10).toFixed(1) + '%). The map fills in as you explore, as the pause map does.</div>';
  return b;
}
// Order of Ecclesia and Portrait of Ruin: each area's cells in reading order (ooemap.js, pormap.js); 2 bits a cell
function oeTable() { return CV[G.mapTable]; }
function oeKey() { return G.kind === 'por' ? 'cvPorArea' : 'cvOoeArea'; }
function oeAreas() {
  var T = oeTable();
  if (!T._cells) T._cells = T.map(function (a) {
    var out = [];
    a[2].split(' ').forEach(function (row) {
      var p = row.split(':'), r = +p[0];
      p[1].split(',').forEach(function (run) { var q = run.split('-'), s = +q[0], e = q.length > 1 ? +q[1] : s; for (var x = s; x <= e; x++) out.push([x, r]); });
    });
    return out;
  });
  return T._cells;
}
function oeBits() { var A = oeTable(), cells = oeAreas(), end = 0; A.forEach(function (a, i) { end = Math.max(end, a[1] + cells[i].length); }); return bytes(G.mapBits, end * 2 + 7 >> 3); }
function oeOn(b, n) { return (b[n >> 2] >> ((n & 3) * 2)) & 3; }
// watch the bits: a cell that lights up is where the hero has just gone, and its area becomes the one shown
function oeWatch() {
  var b = oeBits(), A = oeTable(), cells = oeAreas();
  if (oePrev && oePrev.length === b.length) {
    var lit = [];
    for (var i = 0; i < b.length; i++) if (b[i] & ~oePrev[i]) {
      for (var j = 0; j < 4; j++) { var n = i * 4 + j; if (oeOn(b, n) && !oeOn(oePrev, n)) lit.push(n); }
    }
    if (lit.length && lit.length <= 8) {   // more at once is a file being loaded, not a room entered
      var n = lit[lit.length - 1];
      for (var a = 0; a < A.length; a++) if (n >= A[a][1] && n < A[a][1] + cells[a].length) { oeArea = a; oeHere = n; S.store(oeKey(), String(a)); }
    }
  }
  oePrev = new Uint8Array(b);
}
function oeMap() {
  var A = oeTable(), cells = oeAreas(), b = oeBits(), total = 0, all = 0;
  if (oeArea < 0) oeArea = +(S.store(oeKey()) || 0) || 0;
  var counts = A.map(function (a, i) { var n = 0; cells[i].forEach(function (c, j) { if (oeOn(b, a[1] + j)) n++; }); total += n; all += cells[i].length; return n; });
  var k = oeArea, area = A[k], cs = cells[k];
  var x0 = 99, x1 = 0, y0 = 99, y1 = 0;
  cs.forEach(function (c) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); y0 = Math.min(y0, c[1]); y1 = Math.max(y1, c[1]); });
  var lit = [];
  cs.forEach(function (c, j) {   // both bits: a room visited (filled in); the low bit alone: on the map, drawn as an outline
    var v = oeOn(b, area[1] + j);
    if (v) lit.push([c[0] - x0 + 1, c[1] - y0 + 1, (v === 1 ? 'v seen' : 'v') + (area[1] + j === oeHere ? ' here' : '')]);
  });
  var pct = function (n, d) { return (Math.floor(n * 1000 / d) / 10).toFixed(1) + '%'; };
  var n = A.length, step = '<span class="map-step"><button data-oa="' + ((k + n - 1) % n) + '">‹</button><button data-oa="' + ((k + 1) % n) + '">›</button></span>';
  var h = '<div class="fbl"><div class="fbl-tab">' + esc(area[0]) + '<span>' + counts[k] + ' / ' + cs.length + ' · ' + pct(counts[k], cs.length) + '</span>' + step + '</div>' +
    mapGrid(x1 - x0 + 1, y1 - y0 + 1, lit, 'map-oe') +
    '<div class="map-key"><span><i class="v"></i>explored</span><span><i class="v seen"></i>on the map, not yet entered</span>' + (oeHere >= area[1] && oeHere < area[1] + cs.length ? '<span><i class="v here"></i>last room entered</span>' : '') + '</div></div>';
  h += '<div class="fbl"><div class="fbl-tab">Areas<span>' + total + ' / ' + all + ' cells · ' + pct(total, all) + '</span></div><div class="map-areas">' +
    A.map(function (a, i) {
      return '<button data-oa="' + i + '" class="' + (i === k ? 'on' : '') + (counts[i] === cells[i].length ? ' full' : '') + '"><b>' + esc(a[0]) + '</b><span>' +
        (counts[i] ? pct(counts[i], cells[i].length) : '—') + '</span>' + meter(counts[i], cells[i].length) + '</button>';
    }).join('') + '</div><div class="dim">The map follows you: the area where a room was last marked is shown. Tap an area to look at it.</div></div>';
  return book('Map', 'the explored rooms', h);
}

// The GBA games (gbamap.js): one bit a cell, the rooms of each castle listed; only explored cells are drawn
var gSet = -1, gHere = null, gPrev = null;
function gRooms() {
  var M = G.grid;
  if (!M._cells) {
    var all = [];
    M._cells = M.sets.map(function (s) {
      var out = [];
      s[2].split(' ').forEach(function (row) {
        var p = row.split(':'), r = +p[0];
        p[1].split(',').forEach(function (run) { var q = run.split('-'), a = +q[0], e = q.length > 1 ? +q[1] : a; for (var x = a; x <= e; x++) out.push([x, r]); });
      });
      all = all.concat(out);
      return out;
    });
    M._box = all.reduce(function (b, c) { return [Math.min(b[0], c[0]), Math.max(b[1], c[0]), Math.min(b[2], c[1]), Math.max(b[3], c[1])]; }, [99, 0, 99, 0]);
  }
  return M._cells;
}
function gLit() {   // for each castle, one flag a room: explored or not
  var M = G.grid, rooms = gRooms();
  if (M.kind === 'bits') {
    var b = bytes(M.at, M.bytes);
    return rooms.map(function (cs) { return cs.map(function (c) { var i = c[1] * M.width + c[0]; return (b[i >> 3] >> (i & 7)) & 1; }); });
  }
  var h = [bytes(M.at, M.words[0] * 4), bytes(M.right, M.words[1] * 4)];
  return rooms.map(function (cs, k) {
    var odd = M.sets[k][1];
    return cs.map(function (c) {
      var half = c[0] >> 5, q = 2 * c[1] - odd;
      if (q < 0 || q >= M.words[half]) return 0;
      return (h[half][q * 4 + ((c[0] & 31) >> 3)] >> (c[0] & 7)) & 1;
    });
  });
}
// a cell that lights up is where the hero has just gone: it is marked, and its castle becomes the one shown
function gWatch() {
  var lit = gLit(), flat = [].concat.apply([], lit);
  if (gPrev && gPrev.length === flat.length) {
    var at = [], n = 0;
    lit.forEach(function (cs, k) { cs.forEach(function (v, j) { if (v && !gPrev[n]) at.push([k, j]); n++; }); });
    if (at.length && at.length <= 8) { var a = at[at.length - 1]; gHere = [a[0], gRooms()[a[0]][a[1]]]; gSet = a[0]; }   // more at once is a file loading
  }
  gPrev = flat;
}
function gMap() {
  var M = G.grid, rooms = gRooms(), lit = gLit(), box = M._box, k = gSet < 0 ? 0 : gSet;
  var counts = lit.map(function (l) { return l.filter(Boolean).length; });
  var pct = function (n) { return (Math.floor(n * 1000 / M.total) / 10).toFixed(1) + '%'; };
  var cells = [];
  rooms[k].forEach(function (c, j) {
    if (!lit[k][j]) return;
    var here = gHere && gHere[0] === k && gHere[1] === c;
    cells.push([c[0] - box[0] + 1, c[1] - box[2] + 1, here ? 'v here' : 'v']);
  });
  var b = '';
  if (rooms.length > 1) b += '<div class="map-pick">' + M.sets.map(function (s, i) {
    return '<button data-gs="' + i + '" class="' + (i === k ? 'on' : '') + '">' + esc(s[0]) + '<small>' + counts[i] + ' rooms · ' + pct(counts[i]) + '</small></button>';
  }).join('') + '</div>';
  b += mapGrid(box[1] - box[0] + 1, box[3] - box[2] + 1, cells, 'map-gba');
  b += '<div class="map-key"><span><i class="v"></i>explored</span>' + (gHere && gHere[0] === k ? '<span><i class="v here"></i>last room entered</span>' : '') + '</div>';
  var all = counts.reduce(function (a, c) { return a + c; }, 0);
  b += '<div class="dim">' + counts[k] + ' of ' + rooms[k].length + ' rooms explored in ' + (rooms.length > 1 ? esc(M.sets[k][0]) : 'the castle') + ' (' + pct(counts[k]) + ')' +
    (rooms.length > 1 ? '; both castles ' + pct(all) + ', as the map screen counts them' : '') + '. The map fills in as you explore, as the pause map does.</div>';
  return lay === 'cabinet' ? cabinet('Map', G.short, b) : book('Map', 'the explored rooms', b);
}

// ---------------------------------------------------------------- pages
function page(p) {
  if (!G) return '';
  if (p === 'help') return helpHtml();
  if (!live || !live.started) return wait();
  var k = G.kind;
  if (k === 'sotn') return p === 'status' ? sotnLoadout() : p === 'collect' ? sotnRelicsDrawer() : p === 'extras' ? sotnSupplies() : p === 'castle' ? castlePage() : '';
  if (k === 'classic') return p === 'status' ? classicLoadout() : p === 'collect' ? classicRelics() : p === 'extras' ? classicSupplies() : '';
  if (lay === 'cabinet') return p === 'status' ? gbaLoadout() : p === 'collect' ? gbaRelics() : p === 'extras' ? gbaSupplies() : p === 'castle' && G.grid ? gMap() : '';
  return p === 'status' ? hunterPage() : p === 'collect' ? collectBook() : p === 'castle' ? bestiaryBook() : p === 'extras' ? requestsBook() :
    p === 'atlas' && G.mapBits ? oeMap() : p === 'atlas' && G.grid ? gMap() : '';
}
function tabsFor(g) {
  if (layoutOf(g) === 'fieldbook') return { status: { label: 'HUNTER', short: 'HUNT' }, collect: { label: COLL_WORD[g.kind].toUpperCase(), short: COLL_WORD[g.kind].slice(0, 4).toUpperCase() },
    castle: { label: 'BESTIARY', short: 'BEAST' }, atlas: g.mapBits || g.grid ? { label: 'MAP', short: 'MAP' } : '',
    extras: g.kind === 'ooe' || g.kind === 'por' ? { label: 'QUESTS', short: 'QUEST' } : { label: 'MISSING', short: 'MISS' } };
  return { status: { label: 'LOADOUT', short: 'LOAD' }, collect: { label: 'RELICS', short: 'REL' }, extras: { label: 'SUPPLIES', short: 'SUPP' },
    castle: g.kind === 'sotn' || g.grid ? { label: 'MAP', short: 'MAP' } : '', atlas: '' };
}

window.PACK = {
  name: 'Castlevania Companion',
  pages: [{ id: 'status', label: 'STATUS', short: 'STAT', icon: 'status' }, { id: 'collect', label: 'COLLECT', short: 'ITEMS', icon: 'items' },
          { id: 'castle', label: 'CASTLE', short: 'MAP', icon: 'map' }, { id: 'atlas', label: 'MAP', icon: 'map' },
          { id: 'extras', label: 'EXTRAS', short: 'MORE', icon: 'guide' },
          { id: 'help', label: 'HELP', icon: 'help', menu: true, line: 'What each page reads, game by game' }],
  cover: {
    norom: 'Choose your Castlevania ROM to begin: Castlevania, Simon\'s Quest or Dracula\'s Curse (NES), Super Castlevania IV or Dracula X (SNES), Bloodlines (Genesis), The Adventure, Belmont\'s Revenge or Legends (Game Boy), Chronicles or Symphony of the Night (PS1), Harmony of Dissonance, Circle of the Moon or Aria of Sorrow (GBA), or Dawn of Sorrow, Portrait of Ruin or Order of Ecclesia (DS). USA releases.',
    badrom: 'That file is not one of the Castlevania games this app knows (USA releases).'
  },
  disclaimer: 'Fan-made and not affiliated with Konami, Nintendo, Sega or Sony. No game files are included: you use your own.',
  setGame: function (g) {
    G = CV.GAMES[g] || null; live = null; xsTab = 'map'; mapCastle = -1; oeArea = -1; oeHere = -1; oePrev = null; gSet = -1; gHere = null; gPrev = null;
    if (!G) return null;
    lay = layoutOf(G);
    return { title: G.title, short: G.short, tabs: tabsFor(G), mood: lay };
  },
  update: function () {
    live = readLive();
    if (!live || !live.started) return '';
    if (G.mapBits) oeWatch();
    if (G.grid) gWatch();
    if (G.kind === 'sotn') return (live.place ? live.place + ' · ' : '') + live.pct.toFixed(1) + '%';
    if (G.kind === 'classic') return G.stage ? stageName(live.stage) : G.clock ? (live.night ? 'Night' : 'Day') : '';
    return G.area && G.area[1][live.area] ? G.area[1][live.area] : '';
  },
  html: page,
  click: function (p, e) {
    var b = e.target.closest('[data-xs]');
    if (b) { xsTab = b.getAttribute('data-xs'); return true; }
    b = e.target.closest('[data-mc]');
    if (b) { var k = +b.getAttribute('data-mc'); mapCastle = k === (live && live.inverted ? 1 : 0) ? -1 : k; return true; }  // the castle you are in follows you
    b = e.target.closest('[data-gs]');
    if (b) { gSet = +b.getAttribute('data-gs'); return true; }
    b = e.target.closest('[data-oa]');
    if (b) { oeArea = +b.getAttribute('data-oa'); S.store(oeKey(), String(oeArea)); return true; }
    return false;
  }
};
})();
