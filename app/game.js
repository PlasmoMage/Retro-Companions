// The one app's own page while no game pack is loaded: which game runs, and that it
// has no companion pack yet, or that the catalog has one to install. A game's pack replaces it. GPL-3.0-or-later.
(function () {
'use strict';
var S = window.SHELL, N = S.N, esc = S.esc, info = {};
function stem(f) { var d = f.lastIndexOf('.'); return d > 0 ? f.slice(0, d) : f; }
function kb(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
/** No pack here: the catalog's pack for this game, if the library has seen one (SETTINGS → PACKS). */
function offerHtml() {
  var o = null, state = N.packInstallState ? N.packInstallState() : '';
  try { o = N.packOffer ? JSON.parse(N.packOffer() || 'null') : null; } catch (e) { }
  if (!o) return '<h3>Companion</h3><p class="dim">There is no companion pack for this game yet. When there is one, it opens here by ' +
    'itself (the library looks for new packs in SETTINGS &rarr; PACKS). How to make one: github.com/PlasmoMage/Retro-Companions, docs/TEMPLATE.md.</p>';
  return '<h3>Companion</h3><div class="card"><div class="top"><b>' + esc(o.name) + ' ' + esc(o.version) + '</b></div>' +
    '<p class="dim">The pack catalog has a companion pack for this game' + (o.about ? ': ' + esc(o.about) : '.') + '</p>' +
    (o.writes ? '<p class="warn">It can change the game\'s memory (like a cheat), but only if you allow it.</p>' : '') +
    (state === 'working' ? '<p>Downloading...</p>' : '<button class="wide" data-c="get">INSTALL (' + kb(o.size) + ')</button>') +
    (state && state !== 'working' ? '<p class="warn">Not installed: ' + esc(state) + '.</p>' : '') +
    '<p class="dim">It is checked against the catalog\'s sha256 before it is installed, then opens here by itself.</p></div>';
}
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
  click: function (pg, e) {
    var b = e.target.closest && e.target.closest('[data-c="get"]');
    if (!b) return false;
    N.packInstall();
    return true;
  },
  html: function () {
    var err = window.PACK_ERROR ? '<p class="warn">The companion pack for this game could not start: ' + esc(window.PACK_ERROR) + '</p>' : '';
    return err + '<h3>' + esc(info.label || '') + '</h3><div class="card"><div class="top"><b>' + esc(stem(info.file || '')) + '</b></div>' +
      '<div class="dim">' + esc(info.file || '') + '<br>CRC32 ' + esc(info.crc || '?') + (info.system === 'nes' ? ' (without the iNES header, as No-Intro lists it)' : info.system === 'snes' ? ' (without a copier header)' : '') +
      (info.code ? '<br>Game code ' + esc(info.code) : '') + (info.header ? '<br>Header title ' + esc(info.header) : '') +
      (info.sum ? '<br>Global checksum ' + esc(info.sum) + ', Color flag ' + (info.cgb === 192 ? 'C0 (Color only)' : info.cgb === 128 ? '80 (both)' : '00 (Game Boy)') : '') +
      (info.serial ? '<br>Serial ' + esc(info.serial) + ' (from the ROM\'s header; packs can match on it)' : '') + '</div></div>' +
      (err ? '' : offerHtml()) +
      '<h3>Here now</h3><ul class="dim"><li>STATES (top right): 8 save-state slots.</li><li>&#9881; ACHIEVEMENTS: RetroAchievements.</li>' +
      '<li>&#9881; CHEATS: type codes or load a cheat file.</li><li>&#9881; BACK TO LIBRARY: pick another game.</li></ul>';
  }
};
})();
