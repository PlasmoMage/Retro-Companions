(function () {
// The Zelda Checklists pack: one QUESTS page, ticked by hand, in the Adventurer's Slate layout (pack 0.2): the game's
// sections down the left, the picked one's steps beside them (below them on a narrow page). Every game here is a
// checklist game ("system": "checklist"): no ROM, nothing read live. GPL-3.0-or-later. The lists are in data.js (ZCL);
// see docs/TEMPLATE.md. Tick keys are unchanged from pack 0.1 (section key + number).
'use strict';
var S = window.SHELL, esc = S.esc;
var G = null, gid = 0;

function pickKey() { return 'zcl.' + gid + '.sec'; }
function listHtml() {
  var sel = S.store(pickKey()), x = G.sections.filter(function (s) { return s.key === sel; })[0] || G.sections[0];
  var done = 0, all = 0;
  G.sections.forEach(function (s) { done += S.count(s.key, s.items.length); all += s.items.length; });
  var h = '<h3>Quests <em>Adventure Log</em><span class="zcr">' + done + ' / ' + all + '</span></h3><div class="zcqs"><div class="zccats">' +
    G.sections.map(function (s) {
      return '<button class="zccat' + (s === x ? ' sel' : '') + '" data-zs="' + esc(s.key) + '"><i class="zcf"></i><span>' + esc(s.name) + '</span><small>' +
        S.count(s.key, s.items.length) + '/' + s.items.length + '</small></button>';
    }).join('') + '</div>';
  h += '<div class="card zcqd"><div class="zcqt"><i class="zcf"></i>' + esc(x.name) + '</div><div class="zcqsub">' + S.count(x.key, x.items.length) + ' of ' +
    x.items.length + ' ticked · played on a console or a PC</div><div class="zcsub">Steps</div><div class="zcsteps' + (x.items.length > 10 ? ' two' : '') + '">' +
    x.items.map(function (it, k) { return S.tickBtn(x.key + (k + 1), it); }).join('') + '</div></div></div>';
  if (G.note) h += '<div class="dim">' + esc(G.note) + '</div>';
  return h;
}

window.PACK = {
  name: 'Zelda Checklists',
  pages: [{ id: 'list', label: 'QUESTS', short: 'QST', icon: 'list' }],
  cover: { norom: 'These games need no ROM: open one from the library\u2019s checklists.', badrom: 'This pack has no ROM games.' },
  disclaimer: 'Fan-made and not affiliated with Nintendo. No game files are included.',
  setGame: function (g) { gid = g; G = ZCL.GAMES[g] || null; return G ? { title: G.title, short: G.short } : null; },
  update: function () { return ''; },
  html: function (p) { return G && p === 'list' ? listHtml() : ''; },
  click: function (p, e) {
    var t = e.target.closest('[data-zs]');
    if (t) { S.store(pickKey(), t.dataset.zs); return true; }
    return false;
  }
};
})();
