// Renders one page of the Castlevania pack in the one app's page, from a memory dump made by tests/probe.c ("ram FILE"),
// for the dual-screen pictures in docs/screenshots. GBA and DS games: the address space follows the game's system. The page is served the way tests/pack_preview.js serves it (the app's
// files under /app/, the pack's under /pack/, the same Content-Security-Policy) with a stand-in for the Native bridge.
// Stage the app first: PACK_DIR=app PACK=app tools/stage_pack.sh. Needs Playwright.
// usage: node packs/castlevania/tests/page_preview.js GAMEID RAMDUMP OUT.png [page] [width] [height] [--click=SELECTOR ...]
// PREVIEW_SCALE=2 renders at twice the CSS size (the bottom screen is 620x540 CSS px at 2x = 1240x1080; the DS games'
// page is the drawer on the 1920x1080 top screen, 42% of it: 403x540 CSS px at 2x = 806x1080). The pack reads no ROM.
// Copied from packs/mmbn/tests/page_preview.js (after tests/pack_preview.js and TLOZ-GBC's; GPL-3.0-or-later).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ORIGIN = 'https://appassets.androidplatform.net';
const APP_FILES = ['index.html', 'shell.js', 'fonts.css', 'themes.css', 'game.js', 'packhost.js', 'packworker.js'];
const CSP = "default-src 'none'; script-src 'self'; worker-src 'self'; child-src 'self'; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data:; font-src 'self' data:; connect-src 'none'; frame-src 'none'; object-src 'none'; media-src 'none'; " +
  "manifest-src 'none'; base-uri 'none'; form-action 'none'";
const MIME = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json', png: 'image/png' };
(async () => {
  const args = process.argv.slice(2), clicks = args.filter(a => a.startsWith('--click=')).map(a => a.slice(8));
  const [game, dump, out, tab = 'status', w = '620', h = '540'] = args.filter(a => !a.startsWith('--'));
  const packDir = path.resolve(__dirname, '..'), app = path.resolve(__dirname, '../../../out/stage/app/assets');
  const pj = JSON.parse(fs.readFileSync(path.join(packDir, 'pack.json'), 'utf8'));
  const rom = '';
  const g0 = pj.games.find(x => x.id === +game) || pj.games[0];
  const ram = Buffer.alloc({ gba: 0x48000, nds: 0x400000 }[g0.system]);        // as Sys.space: GBA IWRAM + EWRAM, DS main RAM
  fs.readFileSync(dump).copy(ram, 0, 0, ram.length);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.PREVIEW_SCALE || 1) });
  const errs = [], refused = [];
  await ctx.route('**/*', route => {
    const u = new URL(route.request().url());
    let file = null;
    if (u.origin === ORIGIN && route.request().method() === 'GET') {
      if (u.pathname.startsWith('/app/') && APP_FILES.includes(u.pathname.slice(5))) file = path.join(app, u.pathname.slice(5));
      else if (u.pathname.startsWith('/pack/') && /^[A-Za-z0-9_.\-]+$/.test(u.pathname.slice(6))) file = path.join(packDir, u.pathname.slice(6));
    }
    const headers = { 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff' };
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) { if (u.origin !== ORIGIN) refused.push(u.href); return route.fulfill({ status: 403, headers, body: '' }); }
    return route.fulfill({ status: 200, headers: { ...headers, 'Content-Type': MIME[file.split('.').pop()] || 'application/octet-stream' }, body: fs.readFileSync(file) });
  });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  pj.style = fs.existsSync(path.join(packDir, 'style.css'));
  await pg.addInitScript(({ pj, game, ramB64, rom }) => {
    const f = () => false, z = () => 0, nop = () => {}, store = {};
    const g = pj.games.find(x => x.id === game) || pj.games[0], sys = g.system, label = sys === 'nds' ? 'DS' : 'GBA';
    const ramBin = atob(ramB64), romBin = atob(rom), b64 = (bin, off, len) => btoa(bin.substr(off, len));
    window.Native = {
      problem: () => '', game: () => game, system: () => sys, systemLabel: () => label, memSize: () => ramBin.length, library: () => true,
      gameInfo: () => JSON.stringify({ file: g.name + '.' + sys, name: g.name, crc: '', serial: '', code: g.code || '', header: g.header || '', system: sys, label }),
      packInfo: () => JSON.stringify({ id: pj.id, name: pj.name, version: pj.version || '', game, tickHz: pj.tickHz || 6, writes: false, writeOk: false,
        builtIn: true, scripts: pj.scripts || ['game.js'], style: !!pj.style, system: sys, romAll: pj.rom === 'all', romSize: romBin.length, space: ramBin.length }),
      packStore: () => JSON.stringify(store), packStorePut: (k, v) => { if (v === null) delete store[k]; else store[k] = v; },
      packWrite: f, packSetWrites: nop, openPage: nop,
      memB64: () => ramB64, romB64: () => b64(romBin, 0, 4 << 20),
      memPagesB64: l => { const p = l ? l.split(',').map(Number) : []; return btoa(p.map(i => ramBin.substr(i * 4096, 4096)).join('')); },
      romPartB64: (off, len) => b64(romBin, off, Math.min(len, 1 << 20)),
      cheatList: () => '[]', cheated: f, cheatPrompt: nop, version: () => 'preview', romName: () => g.name + '.' + sys, diag: () => 'preview',
      importProgress: z, mem: () => '', fastForward: f, toggleFastForward: f, ffSpeed: () => 4, ffMusic: f, ambient: () => true, split: () => 3,
      filter: z, labelButtons: f, raStatus: () => '{"login":0,"game":0}', raPoll: () => '', raList: () => '[]', slots: () => '0,0,0,0,0,0,0,0',
      cover: nop, setFilter: nop, setFfSpeed: nop, setFfMusic: nop, setAmbient: nop, setSplit: nop, setLabelButtons: nop, begin: nop, pickRom: nop
    };
  }, { pj, game: +game, ramB64: ram.toString('base64'), rom });
  await pg.goto(ORIGIN + '/app/index.html');
  await pg.waitForTimeout(1500);
  await pg.click(`nav [data-p="pk-${tab}"]`);
  await pg.waitForTimeout(1200);
  for (const c of clicks) { await pg.click(`#pk-${tab} ${c}`); await pg.waitForTimeout(700); }
  await pg.screenshot({ path: out });
  const sw = await pg.evaluate(() => document.documentElement.scrollWidth);
  console.log(out, '| title', JSON.stringify(await pg.$eval('#gname', e => e.textContent)), '| width', sw,
    '| errors', errs.length ? errs : 'none', '| refused', refused.length ? refused : 'none');
  await b.close();
  process.exit(errs.length || refused.length ? 1 : 0);
})();
