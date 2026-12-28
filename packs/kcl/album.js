// The Kirby album: four pages for every Kirby game, as a sticker album. GPL-3.0-or-later. Kept in packs/kirby and
// copied to packs/kcl by tools/kirby_stickers.py: edit it here.
//   ALBUM       the stickers of one set on the left page, the picked one large on the right
//   WORLDS      the game's worlds as postcards, a stage's card, and that stage's tasks
//   MISSING     the stickers not got yet as silhouettes; pick one for a hint
//   PROGRESS    a ring with the game's percentage (or the album's), and a bar per set
// A game gives KA a model (KA.page(model, page)):
//   { pct: the game's own percentage or null, waiting: true while a live game has no file open,
//     sets: [{ name, shape, items: [{ name, key: tick key (ticked by hand) or none (read live), have, max (default 1),
//             hint }] }],
//     worlds: [{ name, look, stages: [{ name, clear: true / false / null, tasks: [{ name, done, key }] }] }] (optional),
//     tips: [text] }
// shape is one of tools/kirby_stickers.py's drawings; look is a postcard's colours (LOOKS below).
(function () {
  'use strict';
  var S = window.SHELL, esc = S.esc;
  var st = { set: 0, item: 0, world: 0, stage: 0, miss: true, hints: false, pick: '' };

  var PAGES = [{ id: 'album', label: 'ALBUM', short: 'ALBUM' }, { id: 'worlds', label: 'WORLDS', short: 'MAP' },
    { id: 'missing', label: 'MISSING', short: 'MISS' }, { id: 'done', label: 'PROGRESS', short: 'DONE' }];
  var LOOKS = { grass: 1, sand: 1, sea: 1, ice: 1, fire: 1, sky: 1, cave: 1, castle: 1, space: 1, city: 1, sweet: 1, dark: 1 };

  function have(it) { return it.key ? (S.ticked(it.key) ? it.max || 1 : 0) : it.have || 0; }
  function full(it) { return have(it) >= (it.max || 1); }
  function sticker(shape, sil, big) { return '<i class="kst kst-' + esc(shape) + (sil ? ' ksil' : '') + (big ? ' kbigst' : '') + '"></i>'; }
  function tally(set) { var n = 0; set.items.forEach(function (it) { if (full(it)) n++; }); return n; }
  function clamp(v, n) { return Math.max(0, Math.min(n - 1, v | 0)); }
  function tickButton(key, on, a, b) { return '<button class="kastick' + (on ? ' on' : '') + '" data-t="' + esc(key) + '">' + (on ? b : a) + '</button>'; }
  function waitNote(M) { return M.waiting ? '<div class="kanote">Waiting for Kirby: open a file and start playing, and the stickers read from your save fill in.</div>' : ''; }

  // ---------------------------------------------------------------- COLLECTION
  function album(M) {
    if (!M.sets.length) return '<div class="kanote">No stickers for this game.</div>';
    st.set = clamp(st.set, M.sets.length);
    var set = M.sets[st.set];
    st.item = clamp(st.item, set.items.length);
    var tabs = '<div class="kasets">' + M.sets.map(function (s, i) {
      return '<button class="kaset' + (i === st.set ? ' on' : '') + '" data-ka="set:' + i + '">' + esc(s.name) + ' <small>' + tally(s) + '/' + s.items.length + '</small></button>';
    }).join('') + '</div>';
    var grid = '<div class="kagrid">' + set.items.map(function (it, i) {
      var h = have(it), wait = M.waiting && !it.key, cls = wait ? ' wait' : full(it) ? ' got' : h ? ' part' : '';
      return '<button class="kaslot' + cls + (i === st.item ? ' sel' : '') + '" data-ka="it:' + i + '">' +
        (wait ? '<b class="kaq">?</b>' : h ? sticker(set.shape) : '') + (h && !full(it) ? '<em>' + h + '/' + it.max + '</em>' : '') +
        '<span>' + esc(it.name) + '</span></button>';
    }).join('') + '</div>';
    var it = set.items[st.item], h = have(it), got = full(it), wait = M.waiting && !it.key;
    var right = '<div class="kaban">' + esc(it.name) + '</div><div class="kastage">' + (h ? sticker(set.shape, false, true) : sticker(set.shape, true, true)) + '</div>' +
      '<div class="karib' + (got ? ' got' : '') + '">' + (wait ? 'Waiting for your save' : got ? 'Collected' : h ? h + ' of ' + it.max : 'Not yet') + '</div>' +
      '<div class="kacnt">' + tally(set) + ' / ' + set.items.length + ' in this set</div>' +
      (it.key ? tickButton(it.key, got, 'STICK IT IN', 'PEEL IT OFF') : '<div class="kasrc">Read from your save</div>') +
      (!got && it.hint ? '<div class="kahint">' + esc(it.hint) + '</div>' : '');
    return waitNote(M) + '<div class="kabook"><div class="kaleaf">' + tabs + grid + '</div><div class="kaleaf kar">' + right + '</div></div>';
  }

  // ---------------------------------------------------------------- WORLDS
  function stageDone(sg) {
    if (sg.clear === true || sg.clear === false) return sg.clear;
    return sg.tasks.length ? sg.tasks.every(function (t) { return t.key ? S.ticked(t.key) : t.done; }) : null;
  }
  function worlds(M) {
    var W = M.worlds || [];
    if (!W.length) return '<div class="kanote">This game has no world map in the album: its sets are on COLLECTION.</div>';
    st.world = clamp(st.world, W.length);
    var w = W[st.world];
    st.stage = clamp(st.stage, w.stages.length);
    var cards = '<div class="kaposts">' + W.map(function (x, i) {
      var c = x.stages.filter(function (s) { return stageDone(s) === true; }).length;
      return '<button class="kapost k-' + (LOOKS[x.look] ? x.look : 'grass') + (i === st.world ? ' on' : '') + '" data-ka="w:' + i + '"><span class="kascene"></span>' +
        '<b>' + esc(x.name) + '</b><small>' + c + ' / ' + x.stages.length + '</small></button>';
    }).join('') + '</div>';
    var route = '<div class="karoute">' + W.map(function (x, i) {
      var all = x.stages.length && x.stages.every(function (s) { return stageDone(s) === true; });
      return '<i class="' + (all ? 'done' : '') + (i === st.world ? ' on' : '') + '"></i>';
    }).join('') + '</div>';
    var cleared = w.stages.filter(function (s) { return stageDone(s) === true; }).length;
    var chips = w.stages.length > 1 ? '<div class="kachips">' + w.stages.map(function (s, i) {
      var d = stageDone(s);
      return '<button class="kachip' + (d ? ' done' : '') + (i === st.stage ? ' on' : '') + '" data-ka="st:' + i + '">' + esc(s.short || String(i + 1)) + '</button>';
    }).join('') + '</div>' : '';
    var sg = w.stages[st.stage], d = stageDone(sg), nt = sg.tasks.length,
      nd = sg.tasks.filter(function (t) { return t.key ? S.ticked(t.key) : t.done; }).length;
    var card = '<div class="kapc"><div class="kaphoto k-' + (LOOKS[w.look] ? w.look : 'grass') + '"><span class="kascene"></span></div>' +
      '<div class="kapcr"><div class="kapct">' + esc(sg.name) + '</div>' +
      '<div class="kaok' + (d ? ' yes' : '') + '">' + (M.waiting && !sg.hand ? 'Waiting for your save' : d ? '&#10003; ' + (sg.clear === true ? 'Cleared' : 'All done') : d === false && sg.clear === false ? 'Not cleared yet' : 'To do') + '</div>' +
      (nt ? '<div class="kaflag">Tasks ' + nd + ' / ' + nt + '</div>' : '') + '</div></div>';
    var tasks = nt ? '<div class="kanb"><div class="kanbt">' + esc(sg.name) + '</div>' + sg.tasks.map(function (t) {
      var on = t.key ? S.ticked(t.key) : t.done;
      return t.key ? '<button class="katask' + (on ? ' on' : '') + '" data-t="' + esc(t.key) + '"><b class="kabox"></b>' + esc(t.name) + '</button>' :
        '<div class="katask' + (on ? ' on' : '') + '"><b class="kabox"></b>' + esc(t.name) + '</div>';
    }).join('') + '<div class="kastamp k-' + (LOOKS[w.look] ? w.look : 'grass') + '"><span class="kascene"></span></div></div>' : '';
    return waitNote(M) + cards + route + '<div class="kaflag kacl">' + cleared + ' / ' + w.stages.length + ' stages cleared</div>' + chips + card + tasks;
  }

  // ---------------------------------------------------------------- MISSING
  function missing(M) {
    var list = [], left = '';
    M.sets.forEach(function (set, si) {
      var items = set.items.map(function (it, ii) { return { it: it, ii: ii }; }).filter(function (x) { return !st.miss || !full(x.it); });
      if (M.waiting) items = items.filter(function (x) { return x.it.key; });
      if (!items.length) return;
      left += '<div class="kasub">' + esc(set.name) + '</div><div class="kasils">' + items.map(function (x) {
        var k = si + ':' + x.ii, got = full(x.it);
        list.push(k);
        return '<button class="kasil' + (st.pick === k ? ' sel' : '') + (got ? ' got' : '') + '" data-ka="pk:' + k + '">' + sticker(set.shape, !got) +
          '<span>' + esc(x.it.name) + '</span>' + (st.hints && !got && x.it.hint ? '<small>' + esc(x.it.hint) + '</small>' : '') + '</button>';
      }).join('') + '</div>';
    });
    if (!left) left = '<div class="kayay">' + sticker('star') + '<b>Nothing missing!</b><span>Every sticker in this album is stuck in.</span></div>';
    var pick = st.pick && list.indexOf(st.pick) >= 0 ? st.pick.split(':') : null, info;
    if (pick) {
      var set = M.sets[+pick[0]], it = set.items[+pick[1]];
      info = '<div class="kapick"><div class="kaban">' + esc(it.name) + '</div><div class="kastage">' + sticker(set.shape, !full(it), true) + '</div>' +
        '<div class="kasrc">' + esc(set.name) + '</div>' + (it.hint ? '<div class="kahint">' + esc(it.hint) + '</div>' : '') +
        (it.key ? tickButton(it.key, full(it), 'STICK IT IN', 'PEEL IT OFF') : '') + '</div>';
    } else info = '<div class="kacall">Pick a silhouette for a hint</div>';
    var opts = '<button class="katog' + (st.miss ? ' on' : '') + '" data-ka="opt:miss"><b class="kabox"></b>Still missing</button>' +
      '<button class="katog' + (st.hints ? ' on' : '') + '" data-ka="opt:hints"><b class="kabox"></b>Show hints</button>';
    return waitNote(M) + '<div class="kabook"><div class="kaleaf">' + left + '</div><div class="kaleaf kar">' + opts + '<hr class="karule">' + info + '</div></div>';
  }

  // ---------------------------------------------------------------- COMPLETION
  function done(M) {
    var got = 0, all = 0;
    M.sets.forEach(function (s) { got += tally(s); all += s.items.length; });
    var own = M.pct !== null && M.pct !== undefined && !M.waiting, p = own ? M.pct : all ? Math.round(got * 100 / all) : 0;
    var ring = '<div class="karing" style="--p:' + Math.max(0, Math.min(100, p)) + '"><div><b>' + p + '%</b><span>' + (own ? 'the game\'s own count' : 'collected') + '</span></div></div>' +
      '<div class="kasrc">' + got + ' / ' + all + ' stickers in the album</div>';
    var bars = M.sets.map(function (s) {
      var n = tally(s), m = s.items.length;
      return '<div class="kabar">' + sticker(s.shape) + '<span>' + esc(s.name) + '</span><i class="kmeter"><b style="width:' + (m ? Math.round(n * 100 / m) : 0) + '%"></b></i><em>' + n + '/' + m + '</em></div>';
    }).join('');
    var tips = M.tips && M.tips.length ? '<div class="kanote katips"><div class="kanbt">Tips</div><ul>' + M.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' : '';
    return waitNote(M) + '<div class="kabook"><div class="kaleaf kac">' + ring + '</div><div class="kaleaf kar">' + bars + '</div></div>' + tips;
  }

  // ---------------------------------------------------------------- hand-ticked lists as sets and worlds
  // A game's lists ([title, key, names, shape, hints]) become sets whose stickers are ticked by hand (tick keys key1,
  // key2 ...: the same keys as the CHECKLIST page had, so ticks carry over). A list with key 'l' (levels, stages or
  // areas) also becomes the worlds: one postcard each, with one task, cleared, ticked with the same key.
  var SHAPES = [[/boss|battle/i, 'crown'], [/friend|helper|ally|allies/i, 'paw'], [/sub-game|rainbow run|mode/i, 'pad'], [/mirror/i, 'mirror'],
    [/drop/i, 'drop'], [/treasure|chest|cave/i, 'chest'], [/game|extra/i, 'medal'], [/level|stage|area|world|story/i, 'flag']];
  function shapeFor(title) { for (var i = 0; i < SHAPES.length; i++) if (SHAPES[i][0].test(title)) return SHAPES[i][1]; return 'star'; }
  var LOOKW = [[/ice|snow|frozen|shiver|winter|frost|white wafers/i, 'ice'], [/volcano|fire|magma|hot|explosion|burn/i, 'fire'],
    [/ocean|sea|ripple|coast|water|aqua|island|bay|bubbl|onion/i, 'sea'], [/sand|canyon|desert|dune|wasteland|rock/i, 'sand'],
    [/cloud|sky|float|rainbow|sun|celestial/i, 'sky'], [/castle|royal|fortress|building|mansion|tower|palace|lololo|dedede/i, 'castle'],
    [/cave|cavern|ruin|remain|mountain|mt\.|old/i, 'cave'], [/space|nebula|galaxy|planet|dimension|star|constellation|dark|necro|another/i, 'space'],
    [/city|road|engine|machine|lab|ark|grounds|resort|town|noon/i, 'city'], [/cake|candy|cookie|treat|lollipop|sweet|dinner|raisin|nutty|jam|gourmet|cabbage|carrot|radish|peppermint|mustard|olive/i, 'sweet']];
  function look(name) { for (var i = 0; i < LOOKW.length; i++) if (LOOKW[i][0].test(name)) return LOOKW[i][1]; return 'grass'; }
  function bare(n) { return String(n).replace(/^\d+\s+/, ''); }
  function hand(G) {
    var sets = [], worlds = [];
    (G.lists || []).forEach(function (l) {
      var hints = l[4] || [];
      sets.push({ name: l[0], shape: l[3] || shapeFor(l[0]), items: l[2].map(function (n, k) { return { name: bare(n), key: l[1] + (k + 1), hint: hints[k] || '' }; }) });
      if (l[1] === 'l' && !G.worlds) l[2].forEach(function (n, k) {
        worlds.push({ name: bare(n), look: look(n), stages: [{ name: bare(n), hand: true, clear: null, tasks: [{ name: /area/i.test(l[0]) ? 'Explored' : 'Cleared', key: l[1] + (k + 1) }] }] });
      });
    });
    return { sets: sets, worlds: worlds };
  }

  function click(e) {
    var n = e.target && e.target.closest('[data-ka]');
    if (!n) return;
    var a = n.getAttribute('data-ka').split(':');
    if (a[0] === 'set') { st.set = +a[1]; st.item = 0; }
    else if (a[0] === 'it') st.item = +a[1];
    else if (a[0] === 'w') { st.world = +a[1]; st.stage = 0; }
    else if (a[0] === 'st') st.stage = +a[1];
    else if (a[0] === 'pk') st.pick = a[1] + ':' + a[2];
    else if (a[0] === 'opt') st[a[1]] = !st[a[1]];
  }

  window.KA = {
    pages: PAGES,
    reset: function () { st = { set: 0, item: 0, world: 0, stage: 0, miss: true, hints: false, pick: '' }; },
    page: function (M, p) {
      var h = p === 'album' ? album(M) : p === 'worlds' ? worlds(M) : p === 'missing' ? missing(M) : p === 'done' ? done(M) : '';
      return '<div class="ka">' + h + '</div>';
    },
    click: click, hand: hand, look: look, shapeFor: shapeFor
  };
})();
