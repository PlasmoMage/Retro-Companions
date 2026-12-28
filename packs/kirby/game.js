(function () {
// Kirby pack (Kirby Companion): the pages, as a sticker album (album.js: COLLECTION, WORLDS, MISSING, COMPLETION).
// GPL-3.0-or-later. Dream Land 3, Nightmare in Dream Land and Kirby 64 are read live (data.js, KB); their stickers from
// the save fill in by themselves. Everything else is ticked by hand, and the ticks are kept per game.
'use strict';
var S = window.SHELL;
var G = null, live = null;

function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

/** The album model for the game, from its live reading (L, or null) and its hand-ticked lists. */
function model(L) {
  var H = KA.hand(G), wait = !!G.live && !(L && L.ok), M = { pct: null, waiting: wait, sets: [], worlds: [], tips: G.tips };
  if (G.album) G.album(L && L.ok ? L : null, M, H); else { M.sets = H.sets; M.worlds = H.worlds; }
  if (L && L.ok && typeof L.pct === 'number') M.pct = L.pct;
  return M;
}

// ---------------------------------------------------------------- how each live game fills the album
KB.GAMES[5].album = function (L, M, H) {                               // Kirby's Dream Land 3
  var lv = KB.DL3_LEVELS, looks = ['grass', 'sea', 'sand', 'sky', 'ice', 'space'];
  var hearts = [], bosses = [], worlds = [];
  lv.forEach(function (l, i) {
    var stages = [];
    if (i < 5) range(6).forEach(function (s) {
      var got = L ? L.levels[i].hearts[s] : false;
      hearts.push({ name: l[0] + ' ' + (s + 1), have: got ? 1 : 0, hint: l[0] + ', stage ' + (s + 1) + ': help whoever in the stage needs something before you reach the goal.' });
      stages.push({ name: l[0] + ' ' + (s + 1), short: String(s + 1), clear: null, tasks: [{ name: 'Get the Heart Star', done: got }] });
    });
    var boss = i < 5 ? { name: l[1], have: L && L.levels[i].beaten ? 1 : 0, hint: 'The boss at the end of ' + l[0] + '.' } :
      { name: l[1], key: 'b6', hint: 'Only with all 30 Heart Stars: the Hyper Zone opens after King Dedede.' };
    bosses.push(boss);
    stages.push({ name: l[1], short: 'Boss', clear: null, hand: i === 5, tasks: [i < 5 ? { name: 'Beat ' + l[1], done: !!boss.have } : { name: 'Beat ' + l[1], key: 'b6' }] });
    worlds.push({ name: l[0], look: looks[i], stages: stages });
  });
  M.sets = [{ name: 'Heart Stars', shape: 'heart', items: hearts }, { name: 'Bosses', shape: 'crown', items: bosses }].concat(H.sets.slice(1));
  M.worlds = worlds;
};
KB.GAMES[6].album = function (L, M, H) {                               // Kirby: Nightmare in Dream Land
  var lv = KB.NIDL_LEVELS, looks = ['grass', 'sea', 'castle', 'sky', 'cave', 'sea', 'ice'];
  var norm = [], extra = [], worlds = [];
  lv.forEach(function (l, i) {
    var stages = [];
    range(l[1]).forEach(function (s) {
      var v = L ? L.levels[i].stages[s] : { n: false, x: false };
      norm.push({ name: l[0] + ' ' + (s + 1), have: v.n ? 1 : 0, hint: 'Door ' + (s + 1) + ' of ' + l[0] + '\'s hub. The save counts it once Kirby is back in the hub.' });
      extra.push({ name: l[0] + ' ' + (s + 1), have: v.x ? 1 : 0, hint: 'The same door in the Extra game, which opens once the game is finished.' });
      stages.push({ name: l[0] + ' ' + (s + 1), short: String(s + 1), clear: v.n, tasks: [{ name: 'Clear the stage', done: v.n }, { name: 'Clear it in the Extra game', done: v.x }] });
    });
    worlds.push({ name: l[0], look: looks[i], stages: stages });
  });
  M.sets = [{ name: 'Stages', shape: 'flag', items: norm }, { name: 'Extra game', shape: 'star', items: extra }].concat(H.sets);
  M.worlds = worlds;
};
KB.GAMES[8].album = function (L, M, H) {                               // Kirby 64: The Crystal Shards
  var lv = KB.K64_LEVELS, looks = ['grass', 'sand', 'sea', 'fire', 'ice', 'sky'];
  var shards = [], worlds = [];
  lv.forEach(function (l, i) {
    var stages = [];
    range(l[2]).forEach(function (s) {
      var n = L ? L.levels[i].stages[s] : 0;
      shards.push({ name: l[0] + ' ' + (s + 1), have: n, max: 3, hint: l[0] + ', stage ' + (s + 1) + ': three shards hide in each stage; some need two copy abilities mixed, or a friend\'s help.' });
      stages.push({ name: l[0] + ' ' + (s + 1), short: String(s + 1), clear: null,
        tasks: [{ name: '1st Crystal Shard', done: n >= 1 }, { name: '2nd Crystal Shard', done: n >= 2 }, { name: '3rd Crystal Shard', done: n >= 3 }] });
    });
    stages.push({ name: l[1], short: 'Boss', clear: null, hand: true, tasks: [{ name: 'Beat ' + l[1], key: 'b' + (i + 1) }] });
    worlds.push({ name: l[0], look: looks[i], stages: stages });
  });
  worlds.push({ name: 'Dark Star', look: 'space', stages: [{ name: 'Dark Star', clear: null, hand: true, tasks: [{ name: 'Beat 0² (with every shard)', key: 'b7' }] }] });
  M.sets = [{ name: 'Crystal Shards', shape: 'shard', items: shards }].concat(H.sets);
  M.worlds = worlds;
};

window.PACK = {
  name: 'Kirby',
  pages: KA.pages,
  cover: {
    norom: "Choose your Kirby ROM to begin: Kirby's Adventure (NES), Kirby's Dream Land or Kirby's Dream Land 2 (Game Boy), Kirby Super Star or Kirby's Dream Land 3 (SNES), Kirby: Nightmare in Dream Land or Kirby & The Amazing Mirror (GBA), Kirby 64: The Crystal Shards (N64), Canvas Curse, Squeak Squad, Super Star Ultra or Mass Attack (DS). USA versions.",
    badrom: 'That file is not one of the Kirby games this pack knows (USA versions).'
  },
  disclaimer: 'Fan-made and not affiliated with Nintendo or HAL Laboratory. No game files are included: you use your own.',
  setGame: function (g) {
    G = KB.GAMES[g] || null; live = null; KA.reset();
    return G ? { title: G.title, short: G.short } : null;
  },
  update: function () {
    if (!G || !G.read) return '';
    try { live = G.read(); } catch (e) { live = null; }
    return '';
  },
  html: function (p) { return G ? KA.page(model(live), p) : ''; },
  click: function (p, e) { KA.click(e); return true; }
};
})();
