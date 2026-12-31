// Shows the one app's pages in a desktop browser with stand-ins for its bridges: the library (window.Lib) and the game
// page in library mode (window.Native), including the CHEATS screen. Stage the app first (PACK_DIR=app PACK=app
// tools/stage_pack.sh). Needs Playwright. Writes PNGs into OUTDIR and prints any page errors.
// Also a franchise app's library (tools/build_app.sh franchises/NAME.json): fewer systems, its tagline, and a checklist
// game (no ROM) in its own section.
// usage: node tests/library_preview.js OUTDIR [width] [height]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [out, w = '1280', h = '720'] = process.argv.slice(2);
  const A = path.resolve(__dirname, '../out/stage/app/assets');
  const b = await chromium.launch();
  let bad = 0;
  async function page(init, arg, file) {
    const pg = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
    const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.addInitScript(init, arg);
    await pg.goto('file://' + path.join(A, file));
    await pg.waitForTimeout(600);
    return { pg, errs };
  }
  async function shot(p, name) {
    await p.pg.screenshot({ path: path.join(out, name + '.png') });
    console.log(name, p.errs.length ? p.errs : 'no errors');
    if (p.errs.length) bad++;
  }

  // ---- the library
  const libInit = ({ games, romFolder, franchise, theme }) => {
    window.__theme = theme || 'slate';
    const st = { v: 2, name: 'Retro Companions', version: '0.9', romFolder, saveFolder: '', boxArt: true, scanning: false, busy: '', msg: '', games,
      systems: [{ sys: 'nes', label: 'NES', exts: '.nes' }, { sys: 'md', label: 'Genesis', exts: '.md, .gen, .bin' }, { sys: 'snes', label: 'SNES', exts: '.sfc, .smc' },
        { sys: 'gba', label: 'GBA', exts: '.gba' }, { sys: 'nds', label: 'DS', exts: '.nds' }, { sys: 'gb', label: 'GB', exts: '.gb, .gbc' }, { sys: 'psx', label: 'PS1', exts: '.chd, .cue, .pbp, .m3u' }],
      bios: [{ code: 'us', region: 'USA', version: 'System ROM Version 4.1 12/16/97 A' }], lists: [] };
    if (franchise) {                    // franchises/metroid.json: NES, SNES, GBA, DS and Game Boy, and a checklist game from packs/example
      Object.assign(st, { name: 'Metroid Companion', version: '0.1', tagline: 'Fan-made and unofficial', franchise: true, bios: null,
        systems: st.systems.filter(x => ['nes', 'snes', 'gba', 'nds', 'gb'].includes(x.sys)),
        lists: [{ pack: 'example', packName: 'Example Companion', game: 2, name: 'Your Newer Game', label: 'Switch', year: 2023 }] });
    }
    window.calls = [];
    window.Lib = {
      state: v => v === st.v ? '' : JSON.stringify(st),
      play: i => { calls.push('play ' + i); st.busy = 'Loading ' + st.games[i].t + '...'; st.v++; },
      pickRoms: () => calls.push('roms'), pickSaves: () => calls.push('saves'), appSaves: () => calls.push('appsaves'),
      pickBios: () => calls.push('bios'), removeBios: c => { calls.push('removeBios ' + c); st.bios = st.bios.filter(b => b.code !== c); st.v++; },
      theme: () => window.__theme, setTheme: t => { window.__theme = t; calls.push('theme ' + t); },
      openList: i => calls.push('openList ' + i), rescan: () => calls.push('rescan'), setBoxArt: on => { st.boxArt = on; st.v++; }, back: () => calls.push('back'), clearMsg: () => { st.msg = ''; st.v++; },
      packs: () => JSON.stringify(packs), checkPacks: () => { calls.push('checkPacks'); packs.checked = Date.now(); st.v++; },
      installPack: id => { calls.push('install ' + id); const k = packs.list.find(x => x.id === id); k.downloaded = k.playing = k.catalog; k.newer = false;
        st.msg = k.name + ' ' + k.catalog + ' is installed. It opens by itself with its games.'; st.packUpdates = 0; st.v++; },
      removePack: id => { calls.push('remove ' + id); const k = packs.list.find(x => x.id === id); k.downloaded = ''; k.playing = k.builtIn; k.newer = true; st.v++; },
      setPackAuto: on => { packs.auto = on; st.v++; }, setPackWrites: (id, on) => { packs.list.find(x => x.id === id).writeOk = on ? 'yes' : 'no'; st.v++; }
    };
    st.packUpdates = 1;
    const packs = { auto: true, checked: Date.now() - 3 * 3600e3, error: '', list: [
      { id: 'ff', name: 'FF Companion', builtIn: '0.3', downloaded: '', playing: '0.3', catalog: '0.3', newer: false, tooOld: false, size: 14413,
        games: 'Final Fantasy (NES, USA)', about: 'Party, story path place by place, boss tips.', writes: false, writeOk: 'ask' },
      { id: 'mm', name: 'Mega Man Companion', builtIn: '0.3', downloaded: '', playing: '0.3', catalog: '0.4', newer: true, tooOld: false, size: 7765,
        games: 'Mega Man (NES, USA), Mega Man 2 (NES, USA)', about: 'Mega Man 1-6, read live from the game.', writes: false, writeOk: 'ask' },
      { id: 'sf', name: 'Shining Force Companion', builtIn: '0.1', downloaded: '', playing: '0.1', catalog: '', newer: false, tooOld: false, size: 9000,
        games: 'Shining Force (Genesis, USA), Shining Force II (Genesis, USA)', about: 'The Force, items, caravan and Deals, read live.', writes: false, writeOk: 'ask' },
      { id: 'mmx', name: 'MMX Companion', builtIn: '1.4', downloaded: '', playing: '1.4', catalog: '1.4', newer: false, tooOld: false, size: 12000,
        games: 'Mega Man X, Mega Man X2, Mega Man X3', about: 'Mega Man X, X2 and X3 (SNES, USA), read live from the game.', writes: false, writeOk: 'ask' },
      { id: 'smb3-helper', name: 'SMB3 Helper', builtIn: '', downloaded: '', playing: '', catalog: '1.0', newer: true, tooOld: false, size: 40960,
        games: 'Super Mario Bros. 3 (NES, USA)', about: 'Warp whistles and card match helper.', writes: true, writeOk: 'ask' }] };
  };
  const names = ['Mega Man (USA)', 'Mega Man 2 (USA)', 'Mega Man 3 (USA)', 'Final Fantasy (USA)', 'Castlevania (USA) (Rev 1)',
    'Super Mario Bros. 3 (USA) (Rev 1)', 'The Legend of Zelda (USA)', 'Kirby\'s Adventure (USA)', 'Metroid (USA)', 'Duck Tales (USA)'];
  const games = names.map((t, i) => ({ i, t, s: 'nes', label: 'NES', art: '', r: i === 1 ? 0 : i === 3 ? 1 : -1 }))
    .concat(['Sonic The Hedgehog (USA, Europe)', 'Shining Force II (USA)', 'Streets of Rage 2 (USA)'].map((t, k) =>
      ({ i: names.length + k, t, s: 'md', label: 'Genesis', art: '', r: k === 0 ? 2 : -1 })))
    .concat([['Mega Man X (USA)', 'snes', 'SNES'], ['Final Fantasy III (USA)', 'snes', 'SNES'], ['Mega Man Battle Network 3 - Blue (USA)', 'gba', 'GBA'],
      ['Golden Sun (USA, Europe)', 'gba', 'GBA'], ['Castlevania - Dawn of Sorrow (USA)', 'nds', 'DS'], ['Spyro the Dragon (USA)', 'psx', 'PS1'],
      ['Legend of Zelda, The - Link\'s Awakening DX (USA, Europe) (Rev 2)', 'gb', 'GBC'], ['Kirby\'s Dream Land (USA, Europe)', 'gb', 'GB']].map(([t, s, label], k) =>
      ({ i: names.length + 3 + k, t, s, label, art: '', r: k === 2 ? 3 : -1 })));

  let p = await page(libInit, { games: [], romFolder: '' }, 'library.html');
  await shot(p, 'library-welcome');
  await p.pg.close();

  p = await page(libInit, { games, romFolder: 'Roms/NES' }, 'library.html');
  await shot(p, 'library-games');
  // controller: right twice, down once, then A starts that game
  for (const k of ['right', 'right', 'right', 'down', 'a']) await p.pg.evaluate(k => LIB.key(k), k);
  await p.pg.waitForTimeout(500);
  await shot(p, 'library-loading');
  console.log('calls', JSON.stringify(await p.pg.evaluate(() => calls)));
  await p.pg.close();

  p = await page(libInit, { games, romFolder: 'Roms/NES' }, 'library.html');
  await p.pg.evaluate(() => LIB.key('menu'));
  await p.pg.waitForTimeout(500);
  await shot(p, 'library-settings');
  await p.pg.$eval('[data-k="biosrm:us"]', e => e.scrollIntoView());
  await shot(p, 'library-bios');
  await p.pg.click('[data-k="biosrm:us"]'); await p.pg.waitForTimeout(300);
  await p.pg.click('[data-k="bios"]'); await p.pg.waitForTimeout(100);
  await p.pg.$eval('[data-k="bios"]', e => e.scrollIntoView());
  await shot(p, 'library-bios-none');
  console.log('bios calls:', await p.pg.evaluate(() => calls.join(', ')));
  await p.pg.click('[data-k="packs"]');
  await p.pg.waitForTimeout(300);
  await shot(p, 'library-packs');
  await p.pg.click('[data-k="pget:mm"]');
  await p.pg.waitForTimeout(600);
  await p.pg.click('[data-k="pdel:mm"]');
  await p.pg.waitForTimeout(300);
  await shot(p, 'library-packs-installed');
  console.log('calls', JSON.stringify(await p.pg.evaluate(() => calls)));
  await p.pg.close();

  // ---- each theme (assets/themes.css): the games and the settings' THEME row, where a tap changes the theme at once
  for (const t of ['gothic', 'pixel', 'neon', 'grimoire', 'slate', 'sticker', 'hunter', 'crystal', 'visor', 'adventurer', 'weyard']) {
    p = await page(libInit, { games, romFolder: 'Roms/NES', theme: t }, 'library.html');
    await shot(p, 'theme-' + t + '-games');
    await p.pg.evaluate(() => LIB.key('menu')); await p.pg.waitForTimeout(300);
    await p.pg.$eval('#themes', e => e.scrollIntoView({ block: 'center' }));
    await shot(p, 'theme-' + t + '-settings');
    const other = t === 'neon' ? 'gothic' : 'neon';
    await p.pg.click('[data-k="th:' + other + '"]'); await p.pg.waitForTimeout(200);
    const now = await p.pg.evaluate(() => [document.documentElement.getAttribute('data-theme'), document.querySelector('#themes .on').getAttribute('data-k')]);
    console.log('theme', t, '| tap', other, '->', now.join(' '));
    if (now[0] !== other || now[1] !== 'th:' + other) { console.log('the theme did not change'); bad++; }
    await p.pg.close();
  }

  // ---- a franchise app: only its systems, its tagline, and the checklist section (tapped: opens game 0 of the list)
  const few = games.filter(g => ['nes', 'snes', 'gba', 'nds', 'gb'].includes(g.s)).slice(-6).map((g, i) => Object.assign({}, g, { i }));
  p = await page(libInit, { games: [], romFolder: '', franchise: true }, 'library.html');
  await shot(p, 'franchise-welcome');
  await p.pg.close();
  p = await page(libInit, { games: few, romFolder: 'Roms', franchise: true }, 'library.html');
  await shot(p, 'franchise-games');
  await p.pg.click('[data-k="c0"]'); await p.pg.waitForTimeout(200);
  for (const k of ['pagedown', 'pagedown', 'pagedown', 'a']) await p.pg.evaluate(k => LIB.key(k), k);   // R1 to the last list, then A
  await p.pg.waitForTimeout(200);
  console.log('franchise calls', JSON.stringify(await p.pg.evaluate(() => calls)));
  await p.pg.evaluate(() => LIB.key('menu')); await p.pg.waitForTimeout(400);
  await p.pg.$eval('main', e => { e.scrollTop = e.scrollHeight; });
  await shot(p, 'franchise-settings');
  await p.pg.close();

  // ---- the game page, library mode, on the CHEATS screen
  const gameInit = () => {
    const f = () => false, z = () => 0, nop = () => {};
    let cheats = [{ d: 'Infinite lives', c: 'SZKZGZ', on: true }, { d: '', c: '0075:09', on: false }];
    let cfile = { src: 'auto', label: 'Mega Man 2 (USA).cht', list: [
      { d: 'Infinite energy', c: 'AVVXLPSZ', ok: true, on: false },
      { d: 'Infinite weapon energy', c: '009A:1C', ok: true, on: true },
      { d: 'Faster Mega Man', c: '', ok: false, why: 'not supported (RetroArch\'s own cheat type)', on: false }] };
    window.Native = {
      problem: () => '', game: () => 1, system: () => 'nes', systemLabel: () => 'NES', memSize: () => 0x10000, library: () => true,
      gameInfo: () => JSON.stringify({ file: 'Mega Man 2 (USA).nes', name: 'Mega Man 2 (USA)', crc: '0FCFC04D', system: 'nes', label: 'NES' }),
      cheatList: () => JSON.stringify(cheats), cheatSwitch: (i, on) => { cheats[i].on = on; }, cheatRemove: i => { cheats.splice(i, 1); },
      cheatPrompt: nop, cheated: () => true,
      cheatFile: () => JSON.stringify(cfile), cheatFileHint: () => 'cheats/Mega Man 2 (USA).cht',
      cheatFileSwitch: (i, on) => { cfile.list[i].on = on; }, cheatFileAllOff: () => { cfile.list.forEach(c => { c.on = false; }); },
      cheatFileRemove: () => { cfile = { src: 'off' }; }, cheatFilePick: nop,
      version: () => '0.1', romName: () => 'Mega Man 2 (USA).nes', diag: () => 'preview', importProgress: z, mem: () => '',
      fastForward: f, toggleFastForward: f, ffSpeed: () => 4, ffMusic: f, ambient: f, split: () => 3, filter: z, labelButtons: f,
      raStatus: () => '{"login":0,"game":0}', raPoll: () => '', raList: () => '[]', slots: () => '0,0,0,0,0,0,0,0', cover: nop,
      setFilter: nop, setFfSpeed: nop, setFfMusic: nop, setAmbient: nop, setSplit: nop, setLabelButtons: nop, begin: nop, pickRom: nop
    };
  };
  p = await page(gameInit, {}, 'index.html');
  await shot(p, 'game-page');
  await p.pg.click('nav [data-p="gear"]');
  await p.pg.waitForTimeout(300);
  await shot(p, 'game-settings');
  await p.pg.click('#cheat-btn');
  await p.pg.waitForTimeout(300);
  await p.pg.click('[data-c="on"][data-i="1"]');
  await p.pg.waitForTimeout(300);
  await shot(p, 'game-cheats');
  await p.pg.click('[data-c="fon"][data-i="0"]');
  await p.pg.waitForTimeout(300);
  await shot(p, 'game-cheats-file-on');
  await p.pg.click('[data-c="fdel"]');
  await p.pg.waitForTimeout(200);
  await p.pg.click('[data-c="fdel"]');
  await p.pg.waitForTimeout(300);
  await shot(p, 'game-cheats-file-removed');
  await p.pg.close();

  // ---- a Genesis game: the buttons note instead of the label/position choice, and the Genesis cheat help
  p = await page(gameInit, {}, 'index.html');
  await p.pg.evaluate(() => { Native.system = () => 'md'; Native.systemLabel = () => 'Genesis'; });
  await p.pg.click('nav [data-p="gear"]');
  await p.pg.waitForTimeout(300);
  await shot(p, 'genesis-settings');
  await p.pg.click('#cheat-btn');
  await p.pg.waitForTimeout(300);
  await shot(p, 'genesis-cheats');
  await p.pg.close();

  // ---- the GAME page with no pack, when the catalog has one
  const offerInit = () => {
    const f = () => false, z = () => 0, nop = () => {};
    let state = '';
    window.Native = {
      problem: () => '', game: () => 1, system: () => 'nes', systemLabel: () => 'NES', memSize: () => 0x10000, library: () => true,
      gameInfo: () => JSON.stringify({ file: 'Super Mario Bros. 3 (USA) (Rev 1).nes', name: 'Super Mario Bros. 3 (USA) (Rev 1)', crc: '0B742B33', system: 'nes', label: 'NES' }),
      packOffer: () => JSON.stringify({ id: 'smb3-helper', name: 'SMB3 Helper', version: '1.0', size: 40960, writes: true, about: 'Warp whistles and card match helper.' }),
      packInstall: () => { state = 'working'; setTimeout(() => { state = 'the download doesn\'t match the catalog\'s checksum (sha256)'; }, 300); },
      packInstallState: () => state,
      cheatList: () => '[]', cheatFile: () => 'null', cheated: f,
      version: () => '0.4', romName: () => 'x.nes', diag: () => 'preview', importProgress: z, mem: () => '',
      fastForward: f, toggleFastForward: f, ffSpeed: () => 4, ffMusic: f, ambient: f, split: () => 3, filter: z, labelButtons: f,
      raStatus: () => '{"login":0,"game":0}', raPoll: () => '', raList: () => '[]', slots: () => '0,0,0,0,0,0,0,0', cover: nop,
      setFilter: nop, setFfSpeed: nop, setFfMusic: nop, setAmbient: nop, setSplit: nop, setLabelButtons: nop, begin: nop, pickRom: nop
    };
  };
  p = await page(offerInit, {}, 'index.html');
  await shot(p, 'game-offer');
  await p.pg.click('[data-c="get"]');
  await p.pg.waitForTimeout(1500);
  await shot(p, 'game-offer-failed');
  await p.pg.close();
  await b.close();
  process.exit(bad ? 1 : 0);
})();
