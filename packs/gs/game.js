(function () {
// The Golden Sun pack: the Weyard Field Atlas. GPL-3.0-or-later.
// Game facts are in data.js (GS); names of items, Psynergy and classes come from the player's own ROM (gstext.js); the
// area drawing from area-map.js. The shell (assets/shell.js) does everything else; see docs/TEMPLATE.md.
// While a game runs, the pages read it (addresses in packs/gs/RAM.md): the party (level, class, HP, PP, Attack, Defense,
// Agility, Luck, EXP, items, Psynergy, curse), coins, Djinn and whether each is set, summon tablets (The Lost Age), and
// the enemies in battle (the GBA games). The story path ticks itself where something read from the game shows you got
// that far; anything else is ticked by hand, kept per game.
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store, ticked = S.ticked, tickBtn = S.tickBtn;
var G = null, gameId = 0, openPlace = -1, L = null, element = 0, openMember = -1;
var battleActive = false, returnToBattle = false, pinnedPlace = -1, ddBlock = -1, beasts = {};
var showWhere = store('gs-showwhere') === '1', showBoss = store('gs-showboss') === '1';
var EL = GS.ELEMENTS, ABBR = ['Ve', 'Me', 'Ma', 'Ju'];
// The level tables (EXP each level starts at), per character 0x18C bytes apart, in the GBA games' ROMs: RAM.md.
var EXP_TABLE = { 1: 0x7A830, 2: 0xB12C8 };

// ---------------------------------------------------------------- reading the game
function bytes(o, n) { var m = S.mem(o, n); return m.length < n ? null : m; }
function u16(m, o) { return m[o] | m[o + 1] << 8; }
function u32(m, o) { return (m[o] | m[o + 1] << 8 | m[o + 2] << 16 | m[o + 3] << 24) >>> 0; }
function ascii(m, o, n) { var s = ''; for (var k = 0; k < n && m[o + k]; k++) s += String.fromCharCode(m[o + k]); return s; }
function romU32(o) { var r = GSText.rom(); return r && o + 4 <= r.length ? (r[o] | r[o + 1] << 8 | r[o + 2] << 16 | r[o + 3] << 24) >>> 0 : 0; }

// One read per tick into L, or null when no game (or no save file) is running:
//   L.party[slot] = { name, lv, hp, hpMax, pp, ppMax, atk, def, agi, luck, exp, cls, curse, joined,
//                     items: {id: 1}, bag: [{ id, eq, n }], psy: {id: 1}, psyList: [id] }
//   L.own[e][bit], L.set[e][bit]  Djinn owned, and set (not on standby); bits as G.djinnBit gives them
//   L.coins, L.front [slots in the battle line]; L.tablets[k] (The Lost Age); L.foes [{ name, lv, hp, hpMax, atk, def, agi }]
function readGba(R) {
  var fl = bytes(R.flags, 0x40), mp = bytes(R.map, 4), ch = bytes(R.chars, 8 * 0x14C), hd = bytes(0x8018, 0x240);
  if (!fl || !mp || !ch || !hd) return null;
  var display = bytes(0x60400, 2);                     // the display mode (I/O 0x04000000): 1 in battle, 0 in the field
  var mode = display ? u16(display, 0) & 7 : -1;
  var r = { party: [], own: [], set: [], foes: [], front: [], area: u16(mp, 0), door: u16(mp, 2), coins: u32(hd, 0x238) };
  r.place = r.area === 0x1FE ? '' : GSText.place(r.area, r.door);   // the game's own name for the area (gstext.js)
  var earlyOrder = R.map === 0x8420 && !fl[0] ? bytes(0x8458, 4) : null;
  for (var e = 0; e < 4; e++) { r.own.push([]); r.set.push([]); }
  for (var k = 0; k < 8 && hd[4 + k] < 8; k++) r.front.push(hd[4 + k]);     // 0x0200001C: the battle line, 0xFF after
  for (var c = 0; c < 8; c++) {
    var o = c * 0x14C;
    var p = { name: ascii(ch, o, 15), lv: ch[o + 0x0F], hpMax: u16(ch, o + 0x34), ppMax: u16(ch, o + 0x36), hp: u16(ch, o + 0x38), pp: u16(ch, o + 0x3A),
      atk: u16(ch, o + 0x3C), def: u16(ch, o + 0x3E), agi: u16(ch, o + 0x40), luck: ch[o + 0x42], exp: u32(ch, o + 0x124),
      cls: ch[o + 0x129], curse: !!ch[o + 0x130], slot: c, items: {}, bag: [], psy: {}, psyList: [] };
    p.joined = (!!(fl[0] & 1 << c) || !!(earlyOrder && earlyOrder[0] === c)) && !!p.name && !!p.hpMax;
    for (k = 0; k < 15; k++) {
      var it = u16(ch, o + 0xD8 + k * 2);
      if (it & 0x1FF) { p.items[it & 0x1FF] = 1; p.bag.push({ id: it & 0x1FF, eq: !!(it & 0x200), n: (it >> 11) + 1 }); }
    }
    for (k = 0; k < 32; k++) {
      var ps = u32(ch, o + 0x58 + k * 4) & 0x3FF;
      if (ps && !p.psy[ps]) { p.psy[ps] = 1; p.psyList.push(ps); }
    }
    if (p.joined) for (e = 0; e < 4; e++) {
      var sb = u32(ch, o + 0x108 + e * 4);
      for (k = 0; k < 20; k++) if (sb & 1 << k) r.set[e][k] = true;
    }
    r.party.push(p);
  }
  if (!r.front.length) r.party.forEach(function (p, i) { if (p.joined && r.front.length < 4) r.front.push(i); });
  // Djinn owned: story flags 0x30 + element * 20 + the Djinni's bit
  for (e = 0; e < 4; e++) for (k = 0; k < 20; k++) { var f = 0x30 + e * 20 + k; if (fl[f >> 3] & 1 << (f & 7)) r.own[e][k] = true; }
  if (R.tablets) {
    var sm = bytes(R.summons, 4);
    r.tablets = []; for (k = 0; k < 13; k++) r.tablets.push(!!(sm && u32(sm, 0) & 1 << (R.tablets + k)));
  }
  // Display mode 1 is a battle even while the field's map number is still there (early fights).
  r.inBattle = mode === 1 || (mode < 0 && r.area === 0x1FE);
  if (!r.inBattle && !r.party.some(function (p) { return p.joined; })) return null;
  if (r.inBattle) {
    var fo = bytes(R.foes, 6 * 0x14C);
    for (c = 0; fo && c < 6; c++) {
      o = c * 0x14C;
      var name = ascii(fo, o, 15), max = u16(fo, o + 0x34), hp = u16(fo, o + 0x38);
      if (!/^[ -~]+$/.test(name) || !max || hp > max) break;
      r.foes.push({ name: name, lv: fo[o + 0x0F], hp: hp, hpMax: max, atk: u16(fo, o + 0x3C), def: u16(fo, o + 0x3E), agi: u16(fo, o + 0x40) });
    }
  }
  return r;
}

// Dark Dawn: the characters are at a fixed place; the party block (8 bytes of party order, then Djinn per element, 4 ×
// 16-bit, with the coins 12 bytes before) moves, so it is found near 0207A000 by its shape: the order lists each member
// once (0xFF after the last) and the four Djinn counts add up to the Djinn the characters hold.
function findDdBlock(R, ch) {
  var held = 0, area = bytes(R.block, 0x400);
  if (!area) return -1;
  for (var c = 0; c < 8; c++) held += Math.min(ch[c * 0x15C + 0xE0], 72);
  function fits(i) {
    var seen = {}, n = 0;
    for (var k = 0; k < 8; k++) {
      var v = area[i + k];
      if (v === 0xFF) { for (; k < 8; k++) if (area[i + k] !== 0xFF) return false; break; }
      if (v > 7 || seen[v]) return false;
      seen[v] = 1; n++;
    }
    return n > 0 && u16(area, i + 8) + u16(area, i + 10) + u16(area, i + 12) + u16(area, i + 14) === held;
  }
  if (ddBlock >= 0 && ddBlock + 16 <= area.length && fits(ddBlock)) return ddBlock;
  for (var i = 12; i < area.length - 16; i++) if (fits(i)) return i;
  return -1;
}
function readDs(R) {
  var ch = bytes(R.chars, 8 * 0x15C);
  if (!ch || !ch[0] || !ch[0x28]) return null;
  ddBlock = findDdBlock(R, ch);
  var blk = ddBlock >= 0 ? bytes(R.block + ddBlock - 12, 20) : null;
  var r = { party: [], own: [], set: [], foes: [], front: [], coins: blk ? u32(blk, 0) : -1 }, inParty = {};
  for (var e = 0; e < 4; e++) { r.own.push([]); r.set.push([]); }
  for (var k = 0; blk && k < 8 && blk[12 + k] < 8; k++) { inParty[blk[12 + k]] = true; if (r.front.length < 4) r.front.push(blk[12 + k]); }
  for (var c = 0; c < 8; c++) {
    var o = c * 0x15C, name = '';
    for (k = 0; k < 16 && u16(ch, o + k * 2); k++) name += String.fromCharCode(u16(ch, o + k * 2));
    var p = { name: name, lv: ch[o + 0x28], hpMax: u16(ch, o + 0x4E), ppMax: u16(ch, o + 0x50), hp: u16(ch, o + 0x52), pp: u16(ch, o + 0x54),
      atk: u16(ch, o + 0x56), def: u16(ch, o + 0x58), agi: u16(ch, o + 0x5A), luck: ch[o + 0x5C], exp: u32(ch, o + 0x12C),
      cls: -1, curse: false, slot: c, joined: !!inParty[c], items: {}, bag: [], psy: {}, psyList: [] };
    for (k = 0; k < 15; k++) {
      var it = u16(ch, o + 0xB0 + k * 2);
      if (it & 0x1FF) { p.items[it & 0x1FF] = 1; p.bag.push({ id: it & 0x1FF, eq: !!(it & 0x200), n: (it >> 11) + 1 }); }
    }
    if (p.joined) for (k = 0; k < Math.min(ch[o + 0xE0], 12); k++) {    // Djinn: number (element * 32 + id), +0x80 when set
      var d = ch[o + 0xD4 + k], el = (d & 0x7F) >> 5;
      r.own[el][d & 0x1F] = true; if (d & 0x80) r.set[el][d & 0x1F] = true;
    }
    r.party.push(p);
  }
  return r.party.some(function (p) { return p.joined; }) ? r : null;
}
function readLive() { return !G || !G.live ? null : G.live.sys === 'nds' ? readDs(G.live) : readGba(G.live); }

// EXP still needed for the next level (GBA games; -1 when unknown)
function toNext(p) {
  var t = EXP_TABLE[gameId];
  if (!t || !GSText.ready() || !p.lv || p.lv >= 99) return -1;
  var need = romU32(t + p.slot * 0x18C + p.lv * 4);
  return need > p.exp ? need - p.exp : -1;
}

// What the party holds or knows, for a psy entry's { i: item } or { p: Psynergy } (joined characters only)
function hasRead(rd) {
  if (!L || !rd) return false;
  return L.party.some(function (p) { return p.joined && (rd.i !== undefined ? p.items[rd.i] : p.psy[rd.p]); });
}
function djOwn(e, i) { var b = G.djinnBit(e, i); return L ? !!L.own[e][b] : ticked(dkey(e) + (i + 1)); }
function djSet(e, i) { var b = G.djinnBit(e, i); return !!(L && L.set[e][b]); }
function haveDjinn(e) { var n = 0; G.djinn[EL[e]].forEach(function (d, i) { if (djOwn(e, i)) n++; }); return n; }
// Djinn not set (on standby or recovering): what summons are called with. Without a game, all ticked ones count.
function standby(e) { var n = 0; G.djinn[EL[e]].forEach(function (d, i) { if (djOwn(e, i) && !(L && djSet(e, i))) n++; }); return n; }
function joined(k) { return L ? L.party[G.party[k][3]].joined : ticked('c' + (k + 1)); }
function psyHave(k) { var p = G.psy[k]; return L && p[3] ? hasRead(p[3]) : ticked('p' + (k + 1)); }
function elementOf(slot) { for (var k = 0; k < G.party.length; k++) if (G.party[k][3] === slot) return G.party[k][1]; return ''; }

// ---------------------------------------------------------------- the story path: ticked by hand, or seen in the game
// A place counts as done when you tick it, or when something there (a Djinni, a Psynergy item, someone joining, a
// summon tablet) is read from the game; a party member joining or a Psynergy item also marks every earlier place on
// the main path, as the story can only have got there through them. The last place on the path (the final boss) is only
// ever ticked by hand: its Djinni or chest can be had before the end.
function thingSeen(t) {
  if (!L) return null;                                        // null: not something read (or no game)
  var j = /^(.+?) joins?\b/.exec(t);
  if (j) {
    var names = j[1].split(/,\s*|\s+and\s+/), any = false;
    names.forEach(function (n) { G.party.forEach(function (c, k) { if (c[0] === n && joined(k)) any = true; }); });
    return { seen: any, story: true };
  }
  for (var k = 0; k < G.psy.length; k++) {
    var p = G.psy[k];
    if (p[3] && (t === p[0] || t.indexOf(p[0] + ' ') === 0)) return { seen: hasRead(p[3]), story: true };
  }
  var tb = /^(\w+) tablet/.exec(t);
  if (tb && L.tablets) {
    var n = 0;
    for (k = 0; k < G.summons.length; k++) if (/^Tablet/.test(G.summons[k][2])) { if (G.summons[k][0] === tb[1]) return { seen: !!L.tablets[n], story: false }; n++; }
  }
  var w = /^(\w+)/.exec(t);
  for (var e = 0; w && e < 4; e++) {
    var list = G.djinn[EL[e]];
    for (var i = 0; i < list.length; i++) if (list[i][0] === w[1]) return { seen: djOwn(e, i), story: false };
  }
  return null;
}
var autoDone = [];                                            // per place: true when read from the game
function workOutStory() {
  autoDone = G.places.map(function () { return false; });
  if (!L) return;
  var last = -1, fin = -1;
  G.places.forEach(function (x, k) { if (!/optional/i.test(x[0])) fin = k; });
  G.places.forEach(function (x, k) {
    if (k === fin) return;
    x[2].forEach(function (t) {
      var s = thingSeen(t);
      if (s && s.seen) { autoDone[k] = true; if (s.story && !/optional/i.test(x[0])) last = Math.max(last, k); }
    });
  });
  for (var k = 0; k < last; k++) if (!/optional/i.test(G.places[k][0])) autoDone[k] = true;
}
function done(k) { return autoDone[k] || ticked('m' + (k + 1)); }
function nextPlace() { for (var k = 0; k < G.places.length; k++) if (!done(k) && !/optional/i.test(G.places[k][0])) return k; return -1; }
function dkey(e) { return 'd' + e + '.'; }                       // Djinn tick keys: d0.1 is the first Venus Djinni
function costText(c) { return c ? c.map(function (n, e) { return n ? n + ' ' + ABBR[e] : ''; }).filter(Boolean).join(' + ') : '?'; }
function affordable(c) { return !!c && c.every(function (n, e) { return standby(e) >= n; }); }

function head() {
  var h = '';
  if (!G.playable) h += '<div class="warn">' + esc(G.system) + ' games need the base app\'s ' + esc(G.system) + ' core, which is not built yet. This is a preview of the page.</div>';
  return h;
}
function bar(v, max, kind) { return '<i class="meter' + (kind ? ' gs-' + kind : '') + '"><b style="width:' + (max ? Math.min(100, Math.round(v * 100 / max)) : 0) + '%"></b></i>'; }
function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function dot(el) { return el ? '<span class="el el-' + el + '"></span>' : ''; }

function atlasPage(page, body) {
  var link = battleActive && page !== 'battle' ? '<button id="gs-return">Return to battle</button>' : '';
  var foot = L ? '<div class="gs-foot"><span>' + esc(L.place || G.title) + '</span>' + (L.coins >= 0 ? '<b>' + num(L.coins) + ' coins</b>' : '') + '</div>' : '';
  return '<div class="gs-atlas gs-' + page + '">' + (link ? '<div class="gs-heading">' + link + '</div>' : '') + head() + body + foot + '</div>';
}

function summonRows(summons) {
  return '<ul class="gs-summons">' + summons.map(function (s) {
    var enough = affordable(s[1]);
    return '<li><b>' + esc(s[0]) + '</b><small>' + esc(costText(s[1])) + ' · ' +
      (enough ? 'Ready' : 'Not yet') + '</small></li>';
  }).join('') + '</ul>';
}

// ---------------------------------------------------------------- PARTY: each member's card; tap for items and Psynergy
function memberCard(c, p, k) {
  var el = c ? c[1] : elementOf(p.slot), cls = p.cls >= 0 ? GSText.cls(p.cls) : '', nx = toNext(p);
  var badge = !p.hp && p.hpMax ? '<span class="pill gs-down">Down</span>' : p.curse ? '<span class="pill gs-curse">Cursed</span>' : '';
  var open = openMember === k;
  var h = '<button class="card gs-member' + (open ? ' on' : '') + '" data-member="' + k + '" aria-expanded="' + open + '">' +
    '<span class="top"><b>' + dot(el) + esc(p.name || (c && c[0]) || '?') + '</b><span>Lv ' + p.lv + (cls ? ' · ' + esc(cls) : '') + '</span>' + badge + '</span>' +
    '<span class="gs-gauge"><em>HP</em>' + bar(p.hp, p.hpMax, 'hp') + '<small>' + p.hp + ' / ' + p.hpMax + '</small></span>' +
    '<span class="gs-gauge"><em>PP</em>' + bar(p.pp, p.ppMax, 'pp') + '<small>' + p.pp + ' / ' + p.ppMax + '</small></span>' +
    '<span class="gs-stats"><span>ATK <b>' + p.atk + '</b></span><span>DEF <b>' + p.def + '</b></span><span>AGI <b>' + p.agi + '</b></span><span>LCK <b>' + p.luck + '</b></span></span>' +
    '<span class="gs-exp">EXP ' + num(p.exp) + (nx >= 0 ? ' · <b>' + num(nx) + '</b> to Lv ' + (p.lv + 1) : '') + '</span></button>';
  if (open) {
    h += '<div class="gs-detail">';
    if (GSText.ready()) {
      h += '<h3>Items</h3>' + (p.bag.length ? '<ul class="gs-bag">' + p.bag.map(function (b) {
        return '<li' + (b.eq ? ' class="eq"' : '') + '>' + (b.eq ? '<span class="pill on">E</span>' : '') + esc(GSText.item(b.id) || 'Item ' + b.id) + (b.n > 1 ? ' <small>×' + b.n + '</small>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="dim">Nothing held.</p>');
      h += '<h3>Psynergy</h3>' + (p.psyList.length ? '<p class="gs-psy">' + p.psyList.map(function (id) { return esc(GSText.psy(id) || '#' + id); }).join(' · ') + '</p>' : '<p class="dim">None yet.</p>');
    } else h += '<p class="dim">' + (G.live.sys === 'nds' ? 'Item and Psynergy names are read from the GBA games\' ROMs; Dark Dawn\'s aren\'t decoded yet.' :
      'Item and Psynergy names come from your ROM, which this app can\'t read here.') + ' ' + p.bag.length + ' items held, ' + p.bag.filter(function (b) { return b.eq; }).length + ' equipped.</p>';
    h += '</div>';
  }
  return h;
}
function partyHtml() {
  var h = '';
  if (L) {
    var shown = 0;
    G.party.forEach(function (c, k) {
      var p = L.party[c[3]];
      if (!p.joined) return;
      h += memberCard(c, p, k); shown++;
    });
    var missing = G.party.filter(function (c) { return !L.party[c[3]].joined; });
    if (missing.length) h += '<p class="dim">Still to join: ' + missing.map(function (c) { return esc(c[0]) + ' (' + esc(c[2]) + ')'; }).join(' · ') + '</p>';
    if (!shown) h += '<p class="dim">No one in the party yet.</p>';
    h += '<p class="dim">Tap a card for its items and Psynergy.</p>';
  } else {
    h += '<p class="dim">Start the game to see each member\'s level, HP, PP, stats and gear. Meanwhile, tick who has joined.</p><div class="ticks">';
    G.party.forEach(function (c, k) { h += tickBtn('c' + (k + 1), c[0]); });
    h += '</div><div class="dim">' + G.party.map(function (c) { return esc(c[0]) + ' (' + esc(c[1]) + '): ' + esc(c[2]); }).join(' &middot; ') + '</div>';
  }
  var np = 0; G.psy.forEach(function (p, k) { if (psyHave(k)) np++; });
  h += '<h3>Field Psynergy ' + np + ' / ' + G.psy.length + '</h3>';
  G.psy.forEach(function (p, k) {
    var on = psyHave(k), btn = L && p[3] ? '<span class="pill' + (on ? ' on' : '') + '">' + esc(p[0]) + '</span>' : tickBtn('p' + (k + 1), p[0]);
    h += '<div class="wrow' + (on ? '' : ' off') + '">' + btn + '<em>' + esc(p[1]) + ' &middot; ' + esc(p[2]) + '</em></div>';
  });
  if (L && G.psy.some(function (p) { return !p[3]; })) h += '<div class="dim">Items with a button aren\'t read from the game yet: tick them by hand.</div>';
  return h;
}

// ---------------------------------------------------------------- DJINN: per element, with the summons they pay for
function djinnHtml() {
  var name = EL[element], list = G.djinn[name], key = dkey(element);
  var h = '<div class="gs-elements">' + [0, 2, 3, 1].map(function (e) {
    return '<button data-element="' + e + '" aria-pressed="' + (e === element) + '"' +
      (e === element ? ' class="on"' : '') + '>' + dot(EL[e]) + EL[e] + '<small>' + haveDjinn(e) + ' / ' + G.djinn[EL[e]].length + '</small></button>';
  }).join('') + '</div><div class="gs-columns"><section class="gs-panel"><h3>' + name + ' Djinn</h3>';
  if (!L) h += '<p class="dim">Tap to track collected Djinn.</p>';
  h += '<ul class="gs-djinn-list">' + list.map(function (d, i) {
    var own = djOwn(element, i), set = djSet(element, i);
    var status = !own ? 'Not found' : set ? 'Set' : 'Standby';
    var item = L ? '<b>' + esc(d[0]) + '</b><span class="pill gs-st-' + status.replace(/ .*/, '').toLowerCase() + '">' + status + '</span>' : tickBtn(key + (i + 1), d[0]);
    return '<li class="' + (own ? '' : 'off') + '"><div>' + item + '</div>' + (showWhere ? '<p class="dim">' + esc(d[1]) + '</p>' : '') + '</li>';
  }).join('') + '</ul><button id="showwhere" aria-pressed="' + showWhere + '">' +
    (showWhere ? 'Hide where they are' : 'Show where they are') + '</button></section>';
  var elemental = G.summons.filter(function (s) { return !/^Tablet/.test(s[2]) && s[1] && s[1][element]; });
  h += '<section class="gs-panel"><h3>Summons</h3><p class="gs-standby">On standby: ' + [0, 1, 2, 3].map(function (e) { return dot(EL[e]) + standby(e); }).join(' ') + '</p>' + summonRows(elemental) +
    '<p class="dim">' + (L ? 'Standby counts include Djinn still recovering after a summon.' : 'Counted from your ticked Djinn.') + '</p></section></div>';

  var tablets = G.summons.filter(function (s) { return /^Tablet/.test(s[2]); });
  if (tablets.length) {
    h += '<section class="gs-panel"><h3>Summon tablets</h3><ul class="gs-djinn-list">';
    tablets.forEach(function (s, j) {
      var tracked = L && L.tablets;
      var owned = tracked ? tracked[j] : ticked('s' + (j + 1));
      h += '<li><div>' + (tracked ? '<b>' + esc(s[0]) + '</b><span class="pill' + (owned ? ' on' : '') + '">' + (owned ? 'Found' : 'Not found') + '</span>' :
        tickBtn('s' + (j + 1), s[0])) + '</div><p class="dim">' + esc(costText(s[1])) +
        (owned && affordable(s[1]) ? ' · Ready' : '') +
        (showWhere ? ' · ' + esc(s[2].replace(/^Tablet:? ?/, '')) : '') + '</p></li>';
    });
    h += '</ul></section>';
  }
  if (G.summonNote) h += '<p class="dim">' + esc(G.summonNote) + '</p>';
  return h;
}

// ---------------------------------------------------------------- FIELD MAP: the area drawn from the ROM, the story path
function mapHtml() {
  var pl = G.places, nx = nextPlace();
  var nd = pl.filter(function (_, k) { return done(k); }).length;
  var route = pl.map(function (_, k) { return k; }).filter(function (k) { return !/optional/i.test(pl[k][0]); });
  var at = nx < 0 ? route.length - 1 : route.indexOf(nx);
  var from = Math.max(0, Math.min(at - 1, route.length - 3));
  var liveMap = L && G.live.sys === 'gba' && !L.inBattle ? GSAreaMap.html(gameId, L.area, bytes, L.place) : '';
  var h = (liveMap || '<p class="gs-panel dim">' + (G.live.sys === 'nds' ? 'The area drawing is for the GBA games; Dark Dawn\'s story route is below.' :
    L && L.inBattle ? 'The area drawing comes back after the battle.' : L ? (L.place ? esc(L.place) + ': no drawing for this area.' : 'No drawing for this area (the world map, or a scene).') :
    'Start the game to see the area you are in. The story route is below.') + '</p>') +
    '<div class="gs-columns gs-map-grid"><section class="gs-panel gs-route"><h3>Story route</h3><ol>';
  route.slice(from, from + 3).forEach(function (k) {
    h += '<li><button data-place="' + k + '"' + (k === nx ? ' class="gs-next"' : '') + '><b>' + esc(pl[k][0]) +
      '</b><small>' + (done(k) ? 'Done' : k === nx ? 'Next stop' : 'Ahead') + '</small></button></li>';
  });
  h += '</ol><p class="dim">' + nd + ' / ' + pl.length + ' places done</p></section>' +
    '<section class="gs-panel gs-map-note"><h3>Next story stop</h3><b>' + (nx < 0 ? 'Story route complete' : esc(pl[nx][0])) +
    '</b><h3>Pinned to revisit</h3>' + (pl[pinnedPlace] ? '<button data-place="' + pinnedPlace + '">' +
      esc(pl[pinnedPlace][0]) + '</button>' : '<p class="dim">Open a place below to pin it.</p>') +
    '<button id="gs-map-hints" aria-pressed="' + showWhere + '">' + (showWhere ? 'Hide hints' : 'Show hints') +
    '</button></section></div>';
  var k = openPlace >= 0 ? openPlace : nx;
  if (pl[k]) {
    var x = pl[k];
    h += '<section class="gs-panel"><h3>' + esc(x[0]) + '</h3><div class="row">' +
      (autoDone[k] ? '<span class="pill on">Done in the game</span>' : tickBtn('m' + (k + 1), done(k) ? 'Done' : 'Mark as done')) +
      '<button data-pin="' + k + '">' + (pinnedPlace === k ? 'Remove pin' : 'Pin to revisit') + '</button></div>';
    if (showWhere) {
      h += '<p>' + esc(x[1]) + '</p>' + (x[3] ? '<p>Boss: ' + esc(x[3]) + '</p>' : '');
      if (x[2].length) h += '<ul>' + x[2].map(function (t) {
        var seen = thingSeen(t);
        return '<li>' + (seen && seen.seen ? '✓ ' : '') + esc(t) + '</li>';
      }).join('') + '</ul>';
    } else h += '<p class="dim">What is here is hidden: Show hints to see it.</p>';
    h += '</section>';
  }
  h += '<h3>All story stops</h3><div class="list gs-stops">';
  pl.forEach(function (x, k) {
    h += '<button data-place="' + k + '" aria-pressed="' + (openPlace === k) + '">' +
      (done(k) ? '✓ ' : '') + esc(x[0]) + (k === pinnedPlace ? ' · pinned' : '') + '</button>';
  });
  h += '</div>';
  h += '<div class="dim">' + (L ? 'Places tick themselves from the Djinn, Psynergy items, summon tablets and party read from the game; tick the rest by hand.' : 'Tick places by hand, or start the game: places then tick themselves from what is read from it.') + '</div>';
  if (!G.checked) h += '<div class="dim">The story text is written from general knowledge of the game and the Golden Sun wiki.</div>';
  return h;
}

// ---------------------------------------------------------------- BATTLE: opens by itself when a fight starts (GBA)
function baseName(n) { return n.replace(/\s*\d+$/, ''); }
function battleHtml() {
  if (!battleActive) return '<p class="gs-panel">Waiting for a battle. This page opens by itself when one starts, with the enemies\' HP and stats.</p>';
  var h = '<div class="gs-foes">';
  L.foes.forEach(function (f) {
    h += '<section class="gs-panel gs-foe' + (f.hp ? '' : ' off') + '"><div class="top"><b>' + esc(f.name) + '</b><span>Lv ' + f.lv + ' · HP ' +
      f.hp + ' / ' + f.hpMax + '</span></div>' + bar(f.hp, f.hpMax, 'hp') +
      '<div class="gs-stats"><span>ATK <b>' + f.atk + '</b></span><span>DEF <b>' + f.def + '</b></span><span>AGI <b>' + f.agi + '</b></span></div></section>';
  });
  if (!L.foes.length) h += '<p class="gs-panel">Waiting for the enemies.</p>';
  h += '</div>';
  // who is likely to move first: the fighters by Agility (the game adds a random spread each round)
  var line = L.front.map(function (s) { return L.party[s]; }).filter(function (p) { return p && p.joined; });
  var all = line.filter(function (p) { return p.hp; }).map(function (p) { return { n: p.name, a: p.agi, us: true }; })
    .concat(L.foes.filter(function (f) { return f.hp; }).map(function (f) { return { n: f.name, a: f.agi }; }));
  all.sort(function (a, b) { return b.a - a.a; });
  h += '<section class="gs-panel"><h3>Likely order</h3><ol class="gs-order">' + all.map(function (x) {
    return '<li class="' + (x.us ? 'us' : 'them') + '">' + esc(x.n) + ' <small>' + x.a + '</small></li>';
  }).join('') + '</ol><p class="dim">By Agility; the game adds a random spread each round.</p></section>';
  h += '<div class="gs-columns"><section class="gs-panel"><h3>Party</h3><table class="gs-party">' +
    '<thead><tr><th>Adept</th><th>HP</th><th>PP</th></tr></thead><tbody>';
  line.forEach(function (p) {
    h += '<tr' + (p.hp ? '' : ' class="off"') + '><th>' + dot(elementOf(p.slot)) + esc(p.name) + '</th><td>' + p.hp + ' / ' + p.hpMax +
      '</td><td>' + p.pp + ' / ' + p.ppMax + '</td></tr>';
  });
  h += '</tbody></table></section><section class="gs-panel"><h3>Summons ready</h3>';
  var tabletIndex = 0;
  var ready = G.summons.filter(function (s) {
    var got = !/^Tablet/.test(s[2]) || !!(L.tablets && L.tablets[tabletIndex++]);
    return got && affordable(s[1]);
  });
  return h + (ready.length ? summonRows(ready) : '<p class="dim">Not enough Djinn on standby for a summon.</p>') +
    '<p class="dim">Standby counts include Djinn still recovering.</p></section></div>';
}
// Every enemy met, kept per game (the bestiary)
function noteFoes() {
  if (!L || !L.foes.length) return;
  var changed = false;
  L.foes.forEach(function (f) {
    var n = baseName(f.name), b = beasts[n];
    if (!b) { beasts[n] = b = { lv: f.lv, hp: f.hpMax, atk: f.atk, def: f.def, agi: f.agi, met: 0 }; changed = true; }
  });
  if (!battleActive) { L.foes.forEach(function (f) { beasts[baseName(f.name)].met++; }); changed = true; }
  if (changed) store('gs-beasts-' + gameId, JSON.stringify(beasts));
}
function bestiaryHtml() {
  var names = Object.keys(beasts).sort();
  if (G.live.sys === 'nds') return '<p class="dim">Dark Dawn\'s battles aren\'t read yet, so its bestiary stays empty.</p>';
  if (!names.length) return '<p class="dim">Enemies are added here the first time you fight them, with their level, HP and stats.</p>';
  return '<h3>Enemies met ' + names.length + '</h3><table class="gs-party gs-beasts"><thead><tr><th>Enemy</th><th>Lv</th><th>HP</th><th>ATK</th><th>DEF</th><th>AGI</th></tr></thead><tbody>' +
    names.map(function (n) { var b = beasts[n]; return '<tr><th>' + esc(n) + '</th><td>' + b.lv + '</td><td>' + b.hp + '</td><td>' + b.atk + '</td><td>' + b.def + '</td><td>' + b.agi + '</td></tr>'; }).join('') +
    '</tbody></table><p class="dim">As met in battle; kept for this game on this device.</p>';
}

// ---------------------------------------------------------------- HELP: boss tips (hidden until asked for), missables, tips
function helpHtml() {
  var h = '<h3>Bosses</h3>';
  if (!showBoss) h += '<div class="dim">Hidden in case you want to work them out.</div><div class="row"><button id="showboss">SHOW BOSS TIPS</button></div>';
  else {
    h += '<div class="weak">' + G.bosses.map(function (b) { return '<span>' + esc(b[0]) + '<br><small class="dim">' + esc(b[1]) + '</small></span><em>' + esc(b[2]) + '</em>'; }).join('') + '</div>';
    h += '<div class="row" style="margin-top:8px"><button id="showboss" class="on">HIDE BOSS TIPS</button></div>';
  }
  if (G.missables.length) h += '<h3>Don\'t miss</h3><ul>' + G.missables.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  if (G.tips.length) h += '<h3>Tips</h3><ul>' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  return h;
}

window.PACK = {
  name: 'GS Companion',
  pages: [{ id: 'map', label: 'FIELD MAP', short: 'MAP', icon: 'map' },
    { id: 'party', label: 'PARTY', short: 'PTY', icon: 'status' },
    { id: 'djinn', label: 'DJINN', short: 'DJ', icon: 'items' },
    { id: 'battle', label: 'BATTLE', short: 'BTL', icon: 'list' },
    { id: 'beasts', label: 'BESTIARY', menu: true, line: 'Enemies met in battle' },
    { id: 'help', label: 'HELP', menu: true, line: 'Bosses, missables and tips' }],
  cover: {
    norom: 'Choose your Golden Sun, The Lost Age (GBA) or Dark Dawn (DS) ROM to begin.',
    badrom: 'That file is not Golden Sun, Golden Sun: The Lost Age or Golden Sun: Dark Dawn.'
  },
  disclaimer: 'Fan-made and not affiliated with Camelot or Nintendo. No game files are included: you use your own.',
  setGame: function (g) {
    G = GS.GAMES[g] || null;
    gameId = g; openPlace = -1; openMember = -1; element = 0; L = null; autoDone = []; ddBlock = -1;
    battleActive = returnToBattle = false;
    GSAreaMap.reset();
    GSText.setGame(g, S.rom);
    try { beasts = JSON.parse(store('gs-beasts-' + g) || '{}') || {}; } catch (e) { beasts = {}; }
    var savedPin = store('gs-pin-' + g);
    pinnedPlace = savedPin === null || savedPin === undefined || savedPin === '' ? -1 : +savedPin;
    if (!G) return null;
    var r = { title: G.title, short: G.short, rail: true };
    if (G.live.sys === 'nds') r.tabs = { battle: '' };             // Dark Dawn's battles aren't read yet
    return r;
  },
  update: function () {
    if (!G) return '';
    L = readLive(); workOutStory();
    var active = !!(L && L.inBattle);
    if (active) noteFoes();
    var showBattle = active && (!battleActive || returnToBattle);
    battleActive = active; returnToBattle = false;
    var next = nextPlace(), stage = next >= 0 ? G.places[next][0] : '';
    if (!showBattle) return stage;
    return { stage: stage, page: 'battle' };
  },
  html: function (pg) {
    if (!G) return '';
    if (!autoDone.length) workOutStory();
    var body = pg === 'map' ? mapHtml() : pg === 'party' ? partyHtml() : pg === 'djinn' ? djinnHtml() :
      pg === 'battle' ? battleHtml() : pg === 'beasts' ? bestiaryHtml() : pg === 'help' ? helpHtml() : '';
    return atlasPage(pg, body);
  },
  click: function (pg, e) {
    var target = e.target;
    if (target.id === 'gs-return') { returnToBattle = true; return true; }
    if (target.id === 'showwhere' || target.id === 'gs-map-hints') {
      showWhere = !showWhere;
      store('gs-showwhere', showWhere ? '1' : '0');
      return true;
    }
    var member = target.closest('[data-member]');
    if (pg === 'party' && member) { var m = +member.getAttribute('data-member'); openMember = openMember === m ? -1 : m; return true; }
    var place = target.closest('[data-place]');
    if (pg === 'map' && place) { openPlace = +place.getAttribute('data-place'); return true; }
    var pin = target.closest('[data-pin]');
    if (pg === 'map' && pin) {
      var k = +pin.getAttribute('data-pin');
      pinnedPlace = pinnedPlace === k ? -1 : k;
      store('gs-pin-' + gameId, String(pinnedPlace));
      return true;
    }
    var tab = target.closest('[data-element]');
    if (pg === 'djinn' && tab) { element = +tab.getAttribute('data-element'); return true; }
    if (pg === 'help' && target.id === 'showboss') {
      showBoss = !showBoss; store('gs-showboss', showBoss ? '1' : '0'); return true;
    }
    return false;
  }
};
})();
