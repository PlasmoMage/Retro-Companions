// The one app's own page while no game pack is loaded (docs/PLAN_ONE_APP.md, step 1): which game runs, and that it
// has no companion pack yet. Game packs replace it in step 2. GPL-3.0-or-later.
(function () {
'use strict';
var S = window.SHELL, N = S.N, esc = S.esc, info = {};
function stem(f) { var d = f.lastIndexOf('.'); return d > 0 ? f.slice(0, d) : f; }
window.PACK = {
  name: 'Retro Companions',
  pages: [{ id: 'game', label: 'GAME' }],
  cover: { error: 'The emulator stopped. Go back to the library and pick the game again.' },
  disclaimer: 'Fan-made and not affiliated with any game company. No games are included: you play your own ROMs.',
  setGame: function () {
    try { info = JSON.parse(N.gameInfo()); } catch (e) { info = {}; }
    var t = stem(info.file || 'Game');
    return { title: t, short: t.replace(/\s*\(.*$/, '') };
  },
  update: function () { return ''; },
  html: function () {
    var err = window.PACK_ERROR ? '<p class="warn">The companion pack for this game could not start: ' + esc(window.PACK_ERROR) + '</p>' : '';
    return err + '<h3>' + esc(info.label || '') + '</h3><div class="card"><div class="top"><b>' + esc(stem(info.file || '')) + '</b></div>' +
      '<div class="dim">' + esc(info.file || '') + '<br>CRC32 ' + esc(info.crc || '?') + (info.system === 'nes' ? ' (without the iNES header, as No-Intro lists it)' : '') + '</div></div>' +
      (err ? '' : '<h3>Companion</h3><p class="dim">There is no companion pack for this game yet. When there is one, it opens here by ' +
      'itself. How to make one: github.com/PlasmoMage/Retro-Companions, docs/TEMPLATE.md.</p>') +
      '<h3>Here now</h3><ul class="dim"><li>STATES (top right): 8 save-state slots.</li><li>&#9881; ACHIEVEMENTS: RetroAchievements.</li>' +
      '<li>&#9881; CHEATS: type codes.</li><li>&#9881; BACK TO LIBRARY: pick another game.</li></ul>';
  }
};
})();
