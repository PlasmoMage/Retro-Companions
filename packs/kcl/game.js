(function () {
// The Kirby Checklists pack: the Kirby album (album.js: COLLECTION, WORLDS, MISSING, COMPLETION) for the Kirby games
// the app doesn't play. Every game here is a checklist game ("system": "checklist"): no ROM, nothing read live, all
// ticked by hand. GPL-3.0-or-later. The lists are in data.js (KCL).
'use strict';
var G = null;
window.PACK = {
  name: 'Kirby Checklists',
  pages: KA.pages,
  cover: { norom: 'These games need no ROM: open one from the library\u2019s checklists.', badrom: 'This pack has no ROM games.' },
  disclaimer: 'Fan-made and not affiliated with Nintendo or HAL Laboratory. No game files are included.',
  setGame: function (g) { G = KCL.GAMES[g] || null; KA.reset(); return G ? { title: G.title, short: G.short } : null; },
  update: function () { return ''; },
  html: function (p) {
    if (!G) return '';
    var H = KA.hand(G), tips = G.note ? G.tips.concat([G.note]) : G.tips;
    return KA.page({ pct: null, waiting: false, sets: H.sets, worlds: H.worlds, tips: tips }, p);
  },
  click: function (p, e) { KA.click(e); return true; }
};
})();
