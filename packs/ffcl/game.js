(function () {
// The Final Fantasy Checklists pack: one LIST page, ticked by hand. Every game here is a checklist game ("system":
// "checklist"): no ROM, nothing read live. GPL-3.0-or-later. The lists are in data.js (FFCL); see docs/TEMPLATE.md.
'use strict';
var S = window.SHELL, esc = S.esc;
var G = null;

function listHtml() {
  var h = '<div class="dim">Played on a console or a PC: tick what you have done.</div>';
  G.sections.forEach(function (s) {
    h += '<h3>' + esc(s.name) + ' ' + S.count(s.key, s.items.length) + ' / ' + s.items.length + '</h3><div class="ticks">';
    s.items.forEach(function (x, k) { h += S.tickBtn(s.key + (k + 1), x); });
    h += '</div>';
  });
  if (G.note) h += '<div class="dim">' + esc(G.note) + '</div>';
  return h;
}

window.PACK = {
  name: 'Final Fantasy Checklists',
  pages: [{ id: 'list', label: 'LIST', short: 'LIST', icon: 'list' }],
  cover: { norom: 'These games need no ROM: open one from the library\u2019s checklists.', badrom: 'This pack has no ROM games.' },
  disclaimer: 'Fan-made and not affiliated with Square Enix. No game files are included.',
  setGame: function (g) { G = FFCL.GAMES[g] || null; return G ? { title: G.title, short: G.short } : null; },
  update: function () { return ''; },
  html: function (p) { return G && p === 'list' ? listHtml() : ''; },
  click: function () { return false; }
};
})();
