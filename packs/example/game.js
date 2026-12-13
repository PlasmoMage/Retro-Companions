(function () {
// A starting point for a new game pack: copy packs/example to packs/yourgame, then fill in pack.json and this file.
// It has two pages: a checklist you tick by hand, and a live page that shows bytes of work RAM. See docs/TEMPLATE.md.
// Game 2 is a checklist game (pack.json "checklist": true, "system": "checklist"): no ROM, the pages open with no game
// running, so only the ticks work there.
'use strict';
var S = window.SHELL, esc = S.esc;
var game = null;

// Facts about each game in pack.json, by its id. Keep game knowledge here (or in a data.js you list in "scripts").
var GAMES = {
  1: { title: 'Your Game', short: 'YG', items: ['First item', 'Second item', 'Third item'],
       ram: { lives: 0x0100, hp: 0x0101 } },  // work-RAM offsets (7E0000 = 0): find them with the DEBUG page's snapshot and diff
  2: { title: 'Your Newer Game', short: 'YNG', items: ['First area', 'Second area', 'Final boss'], checklist: true }   // no ram: nothing to read
};

function itemsHtml() {
  var h = '<h3>Items ' + S.count('i', game.items.length) + ' / ' + game.items.length + '</h3><div class="ticks">';
  game.items.forEach(function (x, k) { h += S.tickBtn('i' + (k + 1), x); });   // ticks are saved per game by the shell
  return h + '</div>';
}
function liveHtml() {
  if (game.checklist) return '<div class="dim">A checklist game: it is played elsewhere, so nothing is read live. Tick ITEMS by hand.</div>';
  var r = game.ram, lives = S.mem(r.lives, 1), hp = S.mem(r.hp, 1);
  if (!lives.length) return '<div class="dim">The game is not running.</div>';
  return '<div class="card"><div class="top"><b>HP ' + hp[0] + '</b><span>Lives ' + lives[0] + '</span></div></div>';
}

window.PACK = {
  name: 'Example Companion',
  pages: [{ id: 'items', label: 'ITEMS' }, { id: 'live', label: 'LIVE' }],
  cover: { norom: 'Choose your game ROM to begin.', badrom: 'That file is not the game this app plays.' },
  disclaimer: 'Fan-made. No game files are included: you use your own.',
  setGame: function (g) { game = GAMES[g] || null; return game ? { title: game.title, short: game.short } : null; },
  update: function () { return ''; },                          // text after the title, e.g. the stage you are in
  html: function (p) { return p === 'items' ? itemsHtml() : liveHtml(); },
  click: function (p, e) { return false; }                     // return true to redraw after a tap you handled
};
})();
