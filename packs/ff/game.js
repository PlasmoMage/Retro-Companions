(function () {
// The Final Fantasy pack's pages, in three layouts after the Crystal Menu concepts (pack 1.2). GPL-3.0-or-later.
// Game facts are in data.js (FF), live readers in live.js (RAM.md). The shell (assets/shell.js) does everything else.
//   Party Menu (navy):        PARTY, the game's magic (ESPERS, SUMMONS, MATERIA ...), ITEMS, JOURNAL; tabs down the left
//   Explorer's Journal (parchment): ROUTE, KEY ITEMS, NOTES
//   Job Workbench (teal):     JOBS, the game's other lists, PARTY, JOURNAL
// setGame tells the shell the tab names, whether the tabs go down the left (rail) and the theme's mood for the game.
// What the game keeps is read from it and shown, not ticked; the rest is ticked by hand, with the same tick keys as
// before (p0.c1 party, p0.k0.1 lists, p0.m1 story places; new: p0.o1 the optional things).
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store, ticked = S.ticked, count = S.count;
var G = null, gid = 0, part = 0, openPlace = -1, live = null, lay = 'party';
var grp = {}, sel = {}, mem = 0;
var showBoss = store('ff-showboss') === '1';

var LAYOUT = { 1: 'party', 2: 'party', 3: 'party', 6: 'party', 8: 'party', 10: 'party', 11: 'party', 12: 'party', 16: 'party', 17: 'party', 25: 'party',
  4: 'journal', 5: 'journal', 14: 'journal', 19: 'journal', 20: 'journal', 21: 'journal', 24: 'journal',
  7: 'workbench', 9: 'workbench', 13: 'workbench', 15: 'workbench', 18: 'workbench', 22: 'workbench', 23: 'workbench' };
// the second tab: the game's own word for its magic (Party Menu), or for its lists that are not jobs (Job Workbench)
var SECOND = { 1: 'SUMMONS', 2: 'ESPERS', 3: 'CRYSTALS', 6: 'SUMMONS', 8: 'ESPERS', 10: 'MATERIA', 11: 'GFS', 12: 'EIDOLONS',
  16: 'ESPERS', 17: 'SUMMONS', 25: 'SUMMONS', 9: 'TOTEMA', 15: 'STONES', 18: 'CRYSTALS', 19: 'TRIBES' };
var MAGIC = /summon|esper|materia|enemy skill|limit|^gfs|^magic|eidolon|^crystals$|^coins$/i;
// the page ids stay the same; what each shows depends on the layout
var VIEWS = { party: ['party', 'magic', 'items', 'story'], journal: ['route', 'keys', 'notes', ''], workbench: ['jobs', 'abil', 'party', 'story'] };
var IDS = ['one', 'two', 'three', 'four'];
var ABIL = { 7: 1, 13: 1 };                                     // games whose ABILITIES page lists each member's abilities, from the game
var LABEL = { party: 'PARTY', items: 'ITEMS', story: 'JOURNAL', route: 'ROUTE', keys: 'KEY ITEMS', notes: 'NOTES', jobs: 'JOBS', abil: 'ABILITIES' };

function P() { return G.parts[part]; }
function pre() { return 'p' + part + '.'; }
function done(k) { return ticked(pre() + 'm' + (k + 1)); }
function nextPlace() { var pl = P().places; for (var k = 0; k < pl.length; k++) if (!done(k)) return k; return -1; }
function L() { return live && live.ok && (live.part == null || live.part === part) ? live : null; }
function view(pg) { return VIEWS[lay][IDS.indexOf(pg)] || ''; }
function ico(n) { return '<i class="ffi ffi-' + n + '"></i>'; }

// a small picture for a job or character, from the job's name (drawn in style.css; no character art)
function jobIcon(j) {
  j = (j || '').toLowerCase();
  if (/freelancer|bare|onion/.test(j)) return 'star';
  return /blue mage|scholar|sage|summon/.test(j) ? 'book' : /black|wizard|red mage|sorcer|time|illusion|mage|magus|witch/.test(j) ? 'hat' :
    /white|cleric|devout|priest|healer|chemist|alchem|geomancer|oracle/.test(j) ? 'wand' : /monk|black belt|brawl|fist|karateka/.test(j) ? 'fist' :
    /thief|ninja|assassin|rogue/.test(j) ? 'dagger' : /dragoon|lancer|lance/.test(j) ? 'spear' : /archer|ranger|hunter|sniper|gunner|fusilier/.test(j) ? 'bow' :
    /machin|engineer|tinker|gadget|gun/.test(j) ? 'gear' : /bard|dancer|minstrel|mime/.test(j) ? 'note' :
    /knight|paladin|warrior|fighter|soldier|squire|samurai|templar|gladiator|viking|dark|berserk|defender|swordsman/.test(j) ? 'shield' :
    /guest|partner/.test(j) ? 'star' : 'crystal';
}
function bar(kind, v, max) {
  if (v == null) return '';
  var pc = max ? Math.max(0, Math.min(100, Math.round(100 * v / max))) : 100;
  return '<div class="ffbar ffbar-' + kind + '"><em>' + kind.toUpperCase() + '</em><span>' + v + (max != null ? ' / ' + max : '') + '</span>' +
    '<i class="meter"><b style="width:' + pc + '%"></b></i></div>';
}

// ---------------------------------------------------------------- the game's lists, as groups of items
function groups(which) {
  var p = P(), l = L(), out = [];
  p.collect.forEach(function (c, j) {
    var mg = MAGIC.test(c.name), job = /job/i.test(c.name);
    var take = which === 'magic' ? mg : which === 'items' ? !mg : which === 'jobs' ? job : which === 'abil' ? !job : true;
    if (!take) return;
    var got = l && l.collect && l.collect[c.name], key = pre() + 'k' + j + '.', by = wearers(l);
    out.push({ name: c.name, note: c.note, live: !!got, items: c.items.map(function (x, i) {
      return { n: x, got: got ? !!got[i] : ticked(key + (i + 1)), key: got ? null : key + (i + 1), by: by[c.name + ':' + i] };
    }) });
  });
  if (l && (which === 'items' || which === 'keys')) (l.lists || []).forEach(function (x) {
    out.push({ name: x.n, live: true, items: x.items.map(function (y) { return { n: y.n, got: !!y.on, key: null }; }) });
  });
  if (which === 'keys' || which === 'items') {                   // story and key items first, as the concept's Key Items page
    var first = out.filter(function (g) { return /story|key/i.test(g.name); });
    out = first.concat(out.filter(function (g) { return first.indexOf(g) < 0; }));
  }
  return out;
}
function wearers(l) {                                           // who wears each esper, by list and place in it (FF VI)
  var by = {};
  if (l && l.esperAt) l.party.forEach(function (c) {
    var at = c.magic && c.magic.esper >= 0 && l.esperAt[c.magic.esper];
    if (at) (by[at[0] + ':' + at[1]] = by[at[0] + ':' + at[1]] || []).push(c.n);
  });
  return by;
}
function nGot(g) { return g.items.filter(function (x) { return x.got; }).length; }
function whereIs(name) {                                         // a list item named among the things of a story place
  var n = name.toLowerCase(), pl = P().places;
  for (var k = 0; k < pl.length; k++) if (pl[k][2].some(function (t) { var s = t.toLowerCase(); return s.indexOf(n) >= 0 || n.indexOf(s) >= 0; })) return pl[k][0];
  return '';
}
function pills(v, gs, gi) {
  if (gs.length < 2) return '';
  return '<div class="ffpills">' + gs.map(function (g, k) {
    return '<button data-grp="' + v + ':' + k + '"' + (k === gi ? ' class="on"' : '') + '>' + esc(g.name.replace(/^Jobs: /, '')) + ' <small>' + nGot(g) + '/' + g.items.length + '</small></button>';
  }).join('') + '</div>';
}
// a list on the left and the chosen item on the right, as in the concepts (one above the other where narrow)
function picker(v, gs, icon, title) {
  if (!gs.length) return '<div class="card dim">Nothing to list here for this game.</div>';
  var gi = Math.min(grp[v] || 0, gs.length - 1), g = gs[gi], si = Math.min(sel[v + gi] || 0, g.items.length - 1), it = g.items[si];
  var h = '<div class="card ffpanel"><div class="ffhead">' + ico(icon) + '<b>' + esc(title || g.name) + '</b><span>' + nGot(g) + ' / ' + g.items.length +
    (g.live ? ' &middot; from the game' : '') + '</span></div>' + pills(v, gs, gi) + '<div class="ffsplit"><div class="fflist">';
  g.items.forEach(function (x, i) {
    h += '<button data-sel="' + v + ':' + gi + ':' + i + '" class="ffli' + (i === si ? ' sel' : '') + (x.got ? ' got' : '') + '"><i class="ffck"></i><span>' + esc(x.n) + '</span></button>';
  });
  var where = whereIs(it.n);
  h += '</div><div class="ffdetail"><div class="ffbig">' + ico(icon) + '<b>' + esc(it.n) + '</b></div>' +
    (where ? '<div class="ffline">' + ico('pin') + '<span>' + esc(where) + '</span></div>' : '') +
    (it.by ? '<div class="ffline">' + ico('party') + '<span>Worn by ' + esc(it.by.join(', ')) + '</span></div>' : '') +
    '<div class="ffstate' + (it.got ? ' got' : '') + '">' + (it.got ? (g.live ? 'Have it (from the game)' : 'Have it') : 'Not yet') + '</div>' +
    (it.key ? '<div class="row"><button data-t="' + esc(it.key) + '"' + (it.got ? ' class="on"' : '') + '>' + (it.got ? 'HAVE IT' : 'MARK AS FOUND') + '</button></div>' : '') +
    (g.note ? '<div class="dim">' + esc(g.note) + '</div>' : '') + '</div></div></div>';
  return h;
}

function partBar() {
  if (G.parts.length < 2) return '';
  return '<div class="row">' + G.parts.map(function (x, k) {
    return '<button data-part="' + k + '"' + (k === part ? ' class="on"' : '') + '>' + esc(G.partNames[k]) + '</button>';
  }).join('') + '</div>';
}
function liveNote() {
  if (live && live.ok && live.part != null && live.part !== part) return '<div class="warn">The game running is ' + esc(G.partNames[live.part]) + ': pick it above.</div>';
  if (FF.LIVE[gid] && !L()) return '<div class="warn">Start or continue a game: the party and gil fill in from the game.</div>';
  return '';
}

// ---------------------------------------------------------------- PARTY: who is in the party, HP and MP, and the roster
function partyCard(l) {
  var h = '<div class="card ffpanel"><div class="ffhead">' + ico('party') + '<b>' + esc(l.title || 'Party') + '</b><span>from the game</span></div>';
  l.party.forEach(function (c) {
    h += '<div class="ffmember">' + ico(jobIcon(c.job)) + '<div class="ffname"><b>' + esc(c.n) + '</b>' + (c.job ? '<small>' + esc(c.job) + '</small>' : '') + '</div>' +
      (c.lv != null ? '<span class="fflv">Lv ' + c.lv + '</span>' : '') + '<div class="ffbars">' + bar('hp', c.hp, c.maxHp) + (c.maxMp ? bar('mp', c.mp, c.maxMp) : '') + '</div></div>';
  });
  return h + '</div>';
}
function moneyCard(l) {
  if (!l) return '';
  var more = (l.kinds != null ? [l.kinds + (l.kinds === 1 ? ' kind' : ' kinds') + ' of item in the bag'] : [])
    .concat((l.counts || []).map(function (x) { return esc(x[0]) + ' ' + x[1] + (x[2] ? ' / ' + x[2] : ''); }));
  if (l.gil == null && !more.length) return '';
  return '<div class="card ffmoney">' + (l.gil != null ? ico('coin') + '<b>' + l.gil + '</b> ' + esc(l.money || 'gil') : '') +
    (more.length ? '<span class="dim">' + more.join(' &middot; ') + '</span>' : '') + '</div>';
}
function rosterCard() {
  var p = P(), h = '<div class="card ffpanel"><div class="ffhead">' + ico('party') + '<b>Roster</b><span>' + count(pre() + 'c', p.party.length) + ' / ' + p.party.length + ' joined</span></div><div class="ffchecks">';
  p.party.forEach(function (c, k) {
    var key = pre() + 'c' + (k + 1);
    h += '<button data-t="' + esc(key) + '" class="ffli' + (ticked(key) ? ' got' : '') + '"><i class="ffck"></i><span>' + esc(c[0]) + (c[1] ? '<small>' + esc(c[1]) + '</small>' : '') + '</span></button>';
  });
  return h + '</div></div>';
}
function partyHtml() {
  var l = L();
  return partBar() + liveNote() + (l ? partyCard(l) + moneyCard(l) : '') + rosterCard();
}

// ---------------------------------------------------------------- the story: next destination, a route strip, the path
function strip() {
  var pl = P().places, nx = nextPlace(), at = nx < 0 ? pl.length - 1 : nx, from = Math.max(0, Math.min(at - 1, pl.length - 3)), h = '<div class="ffroute">';
  for (var k = from; k < Math.min(pl.length, from + 3); k++) h += '<span class="' + (k === nx ? 'now' : done(k) ? 'done' : '') + '"><i></i><b>' + esc(pl[k][0]) + '</b></span>';
  return h + '</div>';
}
function nextCard(label) {
  var pl = P().places, nx = nextPlace();
  if (!pl.length) return '<div class="card dim">The story path for this game is not written up yet.</div>';
  if (nx < 0) return '<div class="card ffpanel"><div class="ffhead">' + ico('route') + '<b>' + label + '</b></div>' + strip() + '<div class="ffstate got">Every place on the path is done.</div></div>';
  var x = pl[nx];
  return '<div class="card ffpanel"><div class="ffhead">' + ico('route') + '<b>' + label + '</b><span>' + (nx) + ' / ' + pl.length + ' done</span></div>' +
    '<div class="ffnext"><small>Next destination</small><b>' + esc(x[0]) + '</b></div>' + strip() +
    '<div class="dim">' + esc(x[1]) + '</div>' + (x[3] ? '<div class="ffline">' + ico('star') + '<span>Boss: ' + esc(x[3]) + '</span></div>' : '') +
    (x[2].length ? '<div class="ffline">' + ico('key') + '<span>' + x[2].map(esc).join(' &middot; ') + '</span></div>' : '') +
    '<div class="row"><button data-t="' + pre() + 'm' + (nx + 1) + '" class="ffcheckbtn"><i class="ffck"></i>MARK AS DONE</button></div></div>';
}
function pathCard() {
  var pl = P().places;
  if (!pl.length) return '';
  var nx = nextPlace(), h = '<h3>Story path</h3><div class="list ffpath">';
  pl.forEach(function (x, k) {
    var d = done(k);
    h += '<button data-place="' + k + '" class="ffli' + (d ? ' got' : '') + (k === nx ? ' sel' : '') + '"><i class="ffck"></i><span>' + esc(x[0]) +
      '<small>' + (x[3] ? 'Boss: ' + esc(x[3]) : 'No boss') + (x[2].length ? ' &middot; ' + x[2].length + ' to get' : '') + '</small></span></button>';
    if (openPlace === k) {
      h += '<div class="card"><div class="dim">' + esc(x[1]) + '</div><div class="row" style="margin-top:6px"><button data-t="' + pre() + 'm' + (k + 1) + '"' + (d ? ' class="on"' : '') + '>' + (d ? 'DONE' : 'MARK AS DONE') + '</button></div>';
      if (x[2].length) h += '<div class="dim">Here:</div><ul>' + x[2].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
      h += '</div>';
    }
  });
  return h + '</div>' + (G.checked ? '' : '<div class="dim">Written from general knowledge of the game; not yet checked in play.</div>');
}
function optionalCard(title) {
  var m = P().missables;
  if (!m.length) return '';
  return '<div class="card ffpanel"><div class="ffhead">' + ico('check') + '<b>' + title + '</b><span>' + count(pre() + 'o', m.length) + ' / ' + m.length + '</span></div><div class="ffchecks one">' +
    m.map(function (t, i) { var k = pre() + 'o' + (i + 1); return '<button data-t="' + k + '" class="ffli wrap' + (ticked(k) ? ' got' : '') + '"><i class="ffck"></i><span>' + esc(t) + '</span></button>'; }).join('') + '</div></div>';
}
function bossCard() {
  var b = P().bosses;
  if (!b.length) return '';
  var h = '<div class="card ffpanel"><div class="ffhead">' + ico('star') + '<b>Bosses</b><span>' + b.length + '</span></div>';
  if (!showBoss) return h + '<div class="dim">Hidden in case you want to work them out.</div><div class="row"><button id="showboss">SHOW BOSS TIPS</button></div></div>';
  return h + '<div class="weak">' + b.map(function (x) { return '<span>' + esc(x[0]) + '<br><small class="dim">' + esc(x[1]) + '</small></span><em>' + esc(x[2]) + '</em>'; }).join('') + '</div>' +
    '<div class="row" style="margin-top:8px"><button id="showboss" class="on">HIDE BOSS TIPS</button></div></div>';
}
function tipsCard() {
  var t = P().tips;
  if (!t.length) return '';
  return '<div class="card ffpanel"><div class="ffhead">' + ico('notes') + '<b>Tips</b></div><ul class="ffnotes">' + t.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
}
function storyHtml() { return partBar() + nextCard('Story') + optionalCard('Optional') + bossCard() + tipsCard() + pathCard(); }

// ---------------------------------------------------------------- Explorer's Journal
function routeHtml() {
  var l = L();
  return partBar() + liveNote() + nextCard('Route') + (l ? partyCard(l) + moneyCard(l) : rosterCard()) + pathCard();
}
function notesHtml() { return partBar() + tipsCard() + optionalCard('Don\'t miss') + bossCard(); }

// ---------------------------------------------------------------- FF VI: each character's esper and spells, from the game
function chips(names) {
  return '<div class="ffchips">' + names.map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('') + '</div>';
}
function who(list) {                                             // the member shown, and a button for the next one
  var m = list[mem % list.length];
  return { m: m, next: list.length > 1 ? '<div class="row"><button data-mem="1">NEXT MEMBER &rsaquo;</button></div>' : '' };
}
function bagCard(l) {                                            // the bag as the game keeps it, in its order (VI)
  if (!l || !l.bag) return '';
  var h = '<div class="card ffpanel"><div class="ffhead">' + ico('flask') + '<b>Bag</b><span>' + l.bag.length + (l.bag.length === 1 ? ' kind' : ' kinds') + ' &middot; from the game</span></div>';
  if (!l.bag.length) return h + '<div class="dim">Nothing in the bag.</div></div>';
  return h + '<div class="ffchips ffbag">' + l.bag.map(function (x) { return '<span>' + esc(x.n) + ' <b>' + x.c + '</b></span>'; }).join('') + '</div></div>';
}
function magicCard(l) {
  var list = l ? l.party.filter(function (c) { return c.magic && c.magic.total; }) : [];
  if (!list.length) return '';
  var w = who(list), m = w.m, g = m.magic, at = g.esper >= 0 && l.esperAt && l.esperAt[g.esper], e = '';
  if (at) P().collect.forEach(function (c) { if (c.name === at[0]) e = c.items[at[1]] || ''; });
  var h = '<div class="card ffpanel"><div class="ffhead">' + ico('book') + '<b>Magic learned</b><span>from the game</span></div>' +
    '<div class="ffbig">' + ico(jobIcon(m.job)) + '<b>' + esc(m.n) + '</b></div>' +
    '<div class="ffline">' + ico('esper') + '<span>' + (e ? 'Esper: ' + esc(e) : 'No esper worn') + '</span></div>' +
    '<div class="ffline">' + ico('star') + '<span>' + g.learned.length + ' / ' + g.total + ' spells learned</span></div>';
  if (g.partial.length) h += '<h3>Learning now</h3><div class="ffbars">' + g.partial.map(function (x) {
    return '<div class="ffbar ffbar-mp"><em>' + esc(x.n) + '</em><span>' + x.pc + '%</span><i class="meter"><b style="width:' + x.pc + '%"></b></i></div>';
  }).join('') + '</div>';
  if (g.learned.length) h += '<h3>Learned</h3>' + chips(g.learned);
  return h + w.next + '</div>';
}

// ---------------------------------------------------------------- FF V: each member's abilities, from the game
function abilHtml() {
  var l = L(), list = l ? l.party.filter(function (c) { return c.learned; }) : [], h = partBar() + liveNote();
  if (!list.length) return h + '<div class="card dim">Start or continue a game: each member\'s learned and set abilities fill in from the game.</div>';
  var w = who(list), m = w.m;
  h += '<div class="card ffpanel"><div class="ffhead">' + ico('sparkle') + '<b>Abilities</b><span>' + (m.count != null ? m.count + ' learned &middot; ' : '') + 'from the game</span></div>' +
    '<div class="ffbig">' + ico(jobIcon(m.job)) + '<b>' + esc(m.n) + '</b></div>' + (m.job ? '<div class="ffline">' + ico(jobIcon(m.job)) + '<span>' + esc(m.job) + '</span></div>' : '') +
    '<h3>Set now</h3>' + (m.eq.length ? chips(m.eq) : '<div class="dim">Nothing set.</div>');
  [['c', 'Commands'], ['m', 'Magic'], ['s', 'Support']].forEach(function (k) {
    var n = m.learned.filter(function (x) { return x.k === k[0]; }).map(function (x) { return x.n; });
    if (n.length) h += '<h3>' + k[1] + ' <small class="dim">' + n.length + '</small></h3>' + chips(n);
  });
  return h + w.next + '</div>';
}

// ---------------------------------------------------------------- Job Workbench
function jobsHtml() {
  var gs = groups('jobs'), l = L(), h = partBar() + liveNote();
  if (!gs.length) return h + '<div class="card dim">This game has no job list here.</div>';
  var gi = Math.min(grp.jobs || 0, gs.length - 1), g = gs[gi], used = {}, m = l && l.party.length ? l.party[mem % l.party.length] : null;
  (l ? l.party : []).forEach(function (c) { if (c.job) used[c.job.toLowerCase()] = 1; });
  function jl(n) {                                               // the shown member's level in a job, when the game gives it
    var k = m && m.jobs && l.jobNames ? l.jobNames.indexOf(n.replace(/ \(GBA\)$/, '')) : -1;
    return k >= 0 ? m.jobs[k] : null;
  }
  h += '<div class="card ffpanel"><div class="ffhead">' + ico('anvil') + '<b>Jobs</b><span>' + nGot(g) + ' / ' + g.items.length + '</span></div>' + pills('jobs', gs, gi) + '<div class="ffsplit"><div class="ffjobs">';
  g.items.forEach(function (x) {
    var use = !!(m ? m.job && m.job.toLowerCase() === x.n.replace(/ \(GBA\)$/, '').toLowerCase() : used[x.n.toLowerCase()]), j = jl(x.n);
    var cls = 'fftile' + (x.got ? ' got' : '') + (use ? ' use' : '') + (j && j.max && j.lv >= j.max ? ' master' : '');
    var lab = '<span>' + esc(x.n) + (j && j.max ? '<small>' + (j.lv >= j.max ? 'Mastered' : 'Lv ' + j.lv) + '</small>' : '') + '</span>';
    h += x.key ? '<button data-t="' + esc(x.key) + '" class="' + cls + '">' + ico(jobIcon(x.n)) + lab + '</button>'
      : '<div class="' + cls + '">' + ico(jobIcon(x.n)) + lab + '</div>';
  });
  h += '</div><div class="ffdetail">';
  if (m) {
    var cj = m.job && jl(m.job), nm = m.jobs ? m.jobs.filter(function (j) { return j.max && j.lv >= j.max; }).length : 0;
    h += '<div class="ffbig">' + ico(jobIcon(m.job)) + '<b>' + esc(m.n) + '</b></div>' + (m.job ? '<div class="ffline">' + ico(jobIcon(m.job)) + '<span>' + esc(m.job) + '</span></div>' : '') +
      (m.lv != null ? '<div class="ffline">' + ico('star') + '<span>Level ' + m.lv + '</span></div>' : '') +
      (cj && cj.max ? '<div class="ffline">' + ico('anvil') + '<span>Job level ' + cj.lv + ' / ' + cj.max + (cj.lv >= cj.max ? ' &middot; mastered' : ' &middot; ' + cj.abp + ' ABP') + '</span></div>' : '') +
      (m.jobs ? '<div class="ffline">' + ico('crystal') + '<span>' + nm + ' / ' + m.jobs.filter(function (j) { return j.max; }).length + ' jobs mastered</span></div>' : '') +
      bar('hp', m.hp, m.maxHp) + (m.maxMp ? bar('mp', m.mp, m.maxMp) : '') +
      (l.party.length > 1 ? '<div class="row"><button data-mem="1">NEXT MEMBER &rsaquo;</button></div>' : '');
  } else h += '<div class="dim">Tap a job you have to tick it. ' + (FF.LIVE[gid] ? 'Start or continue a game to see who wears which job (gold).' : '') + '</div>';
  return h + '</div></div>' + (g.note ? '<div class="dim">' + esc(g.note) + '</div>' : '') + '</div>';
}

// ---------------------------------------------------------------- the pages
function magicTitle() { return { ESPERS: 'Espers', SUMMONS: 'Summons', CRYSTALS: 'Crystals', MATERIA: 'Materia', GFS: 'GFs', EIDOLONS: 'Eidolons', TOTEMA: 'Totema', STONES: 'Zodiac Stones', TRIBES: 'Tribes' }[SECOND[gid]] || ''; }
function html(pg) {
  var v = view(pg), l = L();
  return v === 'party' ? partyHtml() : v === 'story' ? storyHtml() : v === 'route' ? routeHtml() : v === 'notes' ? notesHtml() : v === 'jobs' ? jobsHtml() :
    v === 'magic' ? partBar() + liveNote() + picker('magic', groups('magic'), 'esper', magicTitle()) + magicCard(l) :
    v === 'items' ? partBar() + liveNote() + moneyCard(l) + picker('items', groups('items'), 'flask', 'Items') + bagCard(l) :
    v === 'keys' ? partBar() + liveNote() + picker('keys', groups('keys'), 'key', 'Key Items') :
    v === 'abil' && ABIL[gid] ? abilHtml() :
    v === 'abil' ? partBar() + liveNote() + picker('abil', groups('abil'), 'sparkle', magicTitle()) : '';
}
function tabs() {
  var t = {}, p = G.parts[0];
  IDS.forEach(function (id, k) {
    var v = VIEWS[lay][k], name = LABEL[v] || '';
    if (v === 'magic' || v === 'abil') { var gs = p.collect.filter(function (c) { return v === 'magic' ? MAGIC.test(c.name) : !/job/i.test(c.name); }); name = gs.length ? SECOND[gid] || 'MORE' : ''; }
    if (v === 'abil' && ABIL[gid]) name = 'ABILITIES';
    if (v === 'keys') name = p.collect.length ? SECOND[gid] || 'KEY ITEMS' : '';
    if (v === 'jobs' && !p.collect.some(function (c) { return /job/i.test(c.name); })) name = '';
    if (v === 'story' && !p.places.length && !p.tips.length && !p.bosses.length) name = '';
    t[id] = name;
  });
  return t;
}

window.PACK = {
  name: 'FF Companion',
  pages: [{ id: 'one', label: 'PARTY' }, { id: 'two', label: 'MAGIC' }, { id: 'three', label: 'ITEMS' }, { id: 'four', label: 'JOURNAL' }],
  cover: {
    norom: 'Choose your Final Fantasy ROM, disc or DS game to begin (USA versions).',
    badrom: 'That file is not one of the Final Fantasy games this app plays (USA versions).'
  },
  disclaimer: 'Fan-made and not affiliated with Square Enix or Nintendo. No game files are included: you use your own.',
  setGame: function (g) {
    G = FF.GAMES[g] || null; gid = g; openPlace = -1; live = null; grp = {}; sel = {}; mem = 0;
    if (!G) return null;
    part = Math.min(+(store('ff-part' + g) || 0), G.parts.length - 1);
    lay = LAYOUT[g] || 'party';
    return { title: G.title, short: G.short, tabs: tabs(), rail: lay === 'party', mood: lay === 'party' ? '' : lay };
  },
  update: function () {                                          // the title bar shows the next story place
    if (FF.LIVE[gid]) { try { live = FF.LIVE[gid](); } catch (e) { live = null; } }
    var k = G ? nextPlace() : -1;
    return k >= 0 ? (G.parts.length > 1 ? G.partNames[part] + ' · ' : '') + P().places[k][0] : '';
  },
  html: function (pg) { return G ? html(pg) : ''; },
  click: function (pg, e) {
    var b = e.target.closest('[data-part]');
    if (b) { part = +b.getAttribute('data-part'); store('ff-part' + gid, String(part)); openPlace = -1; grp = {}; sel = {}; return true; }
    b = e.target.closest('[data-grp]');
    if (b) { var a = b.getAttribute('data-grp').split(':'); grp[a[0]] = +a[1]; return true; }
    b = e.target.closest('[data-sel]');
    if (b) { var s = b.getAttribute('data-sel').split(':'); sel[s[0] + s[1]] = +s[2]; return true; }
    b = e.target.closest('[data-mem]');
    if (b) { mem++; return true; }
    b = e.target.closest('[data-place]');
    if (b) { var k = +b.getAttribute('data-place'); openPlace = openPlace === k ? -1 : k; return true; }
    if (e.target.id === 'showboss') { showBoss = !showBoss; store('ff-showboss', showBoss ? '1' : '0'); return true; }
    return false;
  }
};
})();
