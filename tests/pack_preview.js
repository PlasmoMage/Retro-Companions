// Runs a companion pack in the one app's page in a desktop browser, served the way the app serves it
// (LinkActivity.serve: /app/ the page's files, /pack/ the pack's, the same Content-Security-Policy, every other request
// refused), with a stand-in for the Native bridge fed from a memory dump (tests/probe.c "ram FILE", or "-" for zeros).
// Screenshots each of the pack's pages, and fails if any request left the page's origin, if anything ran as script from
// the pack's HTML, or if the page had errors. Stage the app first (tools/build_app.sh, or PACK_DIR=app PACK=app
// tools/stage_pack.sh). Needs Playwright.
// A checklist game (pack.json "checklist": true, "system": "checklist") runs as LinkActivity runs it: no game, no memory,
// no ROM, Native.checklist() true (RAMDUMP is ignored; give "-").
// usage: node tests/pack_preview.js PACKDIR GAMEID RAMDUMP|- OUTDIR [width] [height] [--hostile] [--rom=FILE] [--tap=PAGE:SELECTOR ...]
//   --rom: the file the pack reads as the ROM (first 4 MB); --tap: after PAGE's screenshot, tap SELECTOR in it and screenshot again
//   PREVIEW_SERIES=1: run as a per-series app (no library): the gear page then offers EXPORT SAVES (checked, gear-export.png)
//   PREVIEW_SCALE=2 renders at twice the CSS size (for the dual-screen mock-ups: 620x540 makes a 1240x1080 page)
//   PREVIEW_THEMES=slate,visor: the themes a franchise app offers (Native.themes; default all)
//   PREVIEW_THEME=gothic|pixel|neon|grimoire|slate|sticker|hunter|crystal|visor|adventurer|weyard: the page's theme (assets/themes.css; default slate). Every page is also
//   checked for text or boxes cut off (wider than their box, unless they end in "..." on purpose) and the tab labels.
//   --hostile: also taps the hostile test pack's buttons (tests/hostile_pack) and checks writes and the 5-second watchdog
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ORIGIN = 'https://appassets.androidplatform.net';
const APP_FILES = ['index.html', 'shell.js', 'fonts.css', 'themes.css', 'game.js', 'packhost.js', 'packworker.js'];
const CSP = "default-src 'none'; script-src 'self'; worker-src 'self'; child-src 'self'; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data:; font-src 'self' data:; connect-src 'none'; frame-src 'none'; object-src 'none'; media-src 'none'; " +
  "manifest-src 'none'; base-uri 'none'; form-action 'none'";
const MIME = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json', png: 'image/png' };
function cleanPath(p) {
  if (!p || p.length > 200 || !/^[A-Za-z0-9_.\-/]+$/.test(p)) return null;
  return p.split('/').every(x => x && x !== '.' && x !== '..') ? p : null;
}
(async () => {
  const args = process.argv.slice(2), hostile = args.includes('--hostile');
  const romArg = args.find(a => a.startsWith('--rom=')), taps = args.filter(a => a.startsWith('--tap=')).map(a => a.slice(6));
  const [packDir, game, dump, out, w = '960', h = '540'] = args.filter(a => !a.startsWith('--'));
  const pj = JSON.parse(fs.readFileSync(path.join(packDir, 'pack.json'), 'utf8'));
  const romFile = romArg ? fs.readFileSync(romArg.slice(6)) : Buffer.alloc(0);   // "rom": "all" gets up to 32 MB, else 4 MB
  const rom = romFile.subarray(0, pj.rom === 'all' ? 32 << 20 : 4 << 20).toString('base64');
  const app = path.resolve(__dirname, '../out/stage/app/assets');
  const SPACE = { snes: 0x60000, nes: 0x10000, gba: 0x60800, nds: 0x400000, md: 0x10000, psx: 0x200000, gb: 0x16000, n64: 0x800000, psp: 0x2000000, gc: 0x1800000, wii: 0x5800000, checklist: 0 };
  const g0 = pj.games.find(x => x.id === +game) || pj.games[0], space = SPACE[g0.system || 'snes'];
  const ram = Buffer.alloc(space);                                           // the system's address space, as Sys.space
  if (dump !== '-') fs.readFileSync(dump).copy(ram, 0, 0, space);
  let used = space;                                                          // trailing zero pages are not sent to the page
  while (used > 0 && !ram.subarray(Math.max(0, used - 4096), used).some(x => x)) used = Math.max(0, used - 4096);   // (a Wii space is 88 MB)
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.PREVIEW_SCALE || 1) });
  const refused = [], errs = [], writes = [];
  await ctx.route('**/*', route => {
    const u = new URL(route.request().url());
    let file = null;
    if (u.origin === ORIGIN && route.request().method() === 'GET') {
      if (u.pathname.startsWith('/app/') && APP_FILES.includes(u.pathname.slice(5))) file = path.join(app, u.pathname.slice(5));
      else if (u.pathname.startsWith('/pack/')) { const p = cleanPath(u.pathname.slice(6)); if (p) file = path.join(packDir, p); }
    }
    const headers = { 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff' };
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      if (u.origin !== ORIGIN) refused.push(u.href);
      return route.fulfill({ status: 403, headers, body: '' });
    }
    return route.fulfill({ status: 200, headers: { ...headers, 'Content-Type': MIME[file.split('.').pop()] || 'application/octet-stream' }, body: fs.readFileSync(file) });
  });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  pg.on('websocket', ws => refused.push('websocket ' + ws.url()));
  await pg.exposeFunction('__write', s => writes.push(s));
  pj.style = fs.existsSync(path.join(packDir, 'style.css'));                 // as Packs.java: the file's presence
  const series = !!process.env.PREVIEW_SERIES;
  await pg.addInitScript(({ pj, game, ramB64, rom, theme, themes, series, space }) => {
    const f = () => false, z = () => 0, nop = () => {};
    const store = window.__store = {};
    let allow = true;
    const g = pj.games.find(x => x.id === game) || pj.games[0];               // the chosen game's entry
    const sys = g.system || 'snes', list = sys === 'checklist', label = list ? g.label || '' : { md: 'Genesis', nds: 'DS', psx: 'PS1', n64: 'N64', psp: 'PSP', gc: 'GameCube', wii: 'Wii' }[sys] || sys.toUpperCase();
    const ramBin = atob(ramB64), romBin = atob(rom), zero = '\0'.repeat(4096);
    const b64 = (bin, off, len) => btoa(bin.substr(off, len));
    window.__pageReads = [];
    const disc = { in: 0, list: ['Test (USA) (Disc 1)', 'Test (USA) (Disc 2)'] };
    window.Native = {
      problem: () => '', game: () => game, system: () => sys, systemLabel: () => label, memSize: () => space, library: () => !series,
      checklist: () => list, appName: () => 'Retro Companions',
      gameInfo: () => JSON.stringify({ file: 'Test (USA).' + sys, name: 'Test (USA)', crc: g.crc32 || '', serial: g.serial || '', code: g.code || '',
        header: g.header || '', system: sys, label }),
      packInfo: () => JSON.stringify({ id: pj.id, name: pj.name, version: pj.version || '', game, tickHz: pj.tickHz || 6, writes: !!pj.writesMemory,
        writeOk: allow, builtIn: true, scripts: pj.scripts || ['game.js'], style: !!pj.style, system: sys, romAll: pj.rom === 'all',
        romSize: list ? 0 : romBin.length, space, checklist: list }),
      packStore: () => JSON.stringify(store), packStorePut: (k, v) => { if (v === null) delete store[k]; else store[k] = v; },
      packWrite: s => { window.__write(s); return pj.writesMemory && allow; }, packSetWrites: v => { allow = v; }, openPage: nop,
      memB64: () => list ? '' : ramBin.length === space ? ramB64 : btoa(ramBin + '\0'.repeat(space - ramBin.length)), romB64: () => list ? '' : b64(romBin, 0, 4 << 20),
      memPagesB64: l => { const p = l ? l.split(',').map(Number) : []; window.__pageReads.push(p.length); return btoa(p.map(i => (ramBin.substr(i * 4096, 4096) + zero).slice(0, 4096)).join('')); },
      romPartB64: (off, len) => pj.rom === 'all' ? b64(romBin, off, Math.min(len, 1 << 20)) : '',
      cheatList: () => '[]', cheated: f, cheatPrompt: nop, version: () => '0.1', romName: () => 'Test (USA).nes', diag: () => 'preview',
      importProgress: z, mem: () => '', fastForward: f, toggleFastForward: f, ffSpeed: () => 4, ffMusic: f, ambient: f, split: () => 3,
      filter: z, labelButtons: f, raStatus: () => '{"login":0,"game":0}', raPoll: () => '', raList: () => '[]', slots: () => '0,0,0,0,0,0,0,0',
      discs: () => sys === 'psx' ? JSON.stringify(disc) : '', setDisc: i => { disc.in = i; },   // PS1: a two-disc set
      theme: () => theme, setTheme: t => { theme = t; }, themes: () => themes,
      exportSaves: series ? () => setTimeout(() => window.exportDone('Copied the saves of 3 games.'), 50) : undefined,
      cover: nop, setFilter: nop, setFfSpeed: nop, setFfMusic: nop, setAmbient: nop, setSplit: nop, setLabelButtons: nop, begin: nop, pickRom: nop
    };
  }, { pj, game: +game, ramB64: ram.subarray(0, used).toString('base64'), space, rom, theme: process.env.PREVIEW_THEME || 'slate', themes: process.env.PREVIEW_THEMES || '', series });
  await pg.goto(ORIGIN + '/app/index.html');
  await pg.waitForTimeout(1500);
  const tabs = await pg.$$eval('nav [data-p]', bs => bs.filter(x => !x.hidden).map(x => x.getAttribute('data-p')).filter(p => p !== 'gear'));   // a pack may hide tabs for a game
  const cut = [];
  const cutOff = sel => pg.$$eval(sel, roots => {                 // boxes whose content is wider than they are, but not "..." on purpose
    const o = [];
    roots.forEach(r => [r].concat(Array.from(r.querySelectorAll('*'))).forEach(e => {
      if (!e.offsetParent && e !== r) return;
      const cs = getComputedStyle(e);
      if (cs.display === 'inline' || cs.textOverflow === 'ellipsis' || e.closest('pre')) return;
      if (e.scrollWidth > e.clientWidth + 1) o.push((e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ').join('.') : '')) +
        ' "' + (e.textContent || '').trim().slice(0, 30) + '" ' + e.scrollWidth + '>' + e.clientWidth);
    }));
    return o;
  });
  for (const t of tabs) {
    await pg.click(`nav [data-p="${t}"]`);
    await pg.waitForTimeout(700);
    await pg.screenshot({ path: path.join(out, t + '.png') });
    for (const c of await cutOff('#p-' + t)) cut.push(t + ': ' + c);
    for (const [i, tp] of taps.filter(x => x.split(':')[0] === t).entries()) {
      await pg.click(`#${t} ${tp.slice(t.length + 1)}`); await pg.waitForTimeout(500);
      await pg.screenshot({ path: path.join(out, t + '-tap' + (i + 1) + '.png') });
    }
    if (!hostile && await pg.$(`#${t} button`)) {                // a tap goes to the pack and the page answers with new HTML
      const before = await pg.$eval('#' + t, e => e.innerHTML);
      await pg.click(`#${t} button`); await pg.waitForTimeout(500);
      const changed = before !== await pg.$eval('#' + t, e => e.innerHTML);
      console.log('tap on', t, changed ? 'changed the page' : 'changed nothing');
      await pg.screenshot({ path: path.join(out, t + '-tapped.png') });
    }
  }
  await pg.click('nav [data-p="gear"]'); await pg.waitForTimeout(300);
  const menuPages = await pg.$$eval('#packmenu [data-pm]', bs => bs.map(x => x.getAttribute('data-pm')));   // pages opened from the gear menu
  for (const t of menuPages) {
    await pg.click('nav [data-p="gear"]'); await pg.waitForTimeout(300);
    await pg.click(`#packmenu [data-pm="${t}"]`); await pg.waitForTimeout(700);
    await pg.screenshot({ path: path.join(out, t + '.png') });
    for (const c of await cutOff('#p-' + t)) cut.push(t + ': ' + c);
  }
  console.log('pages', tabs.join(' '), menuPages.length ? '| in the gear menu: ' + menuPages.join(' ') : '', '| title', JSON.stringify(await pg.$eval('#gname', e => e.textContent)));
  if (hostile) {
    await pg.click('nav [data-p="pk-main"]'); await pg.waitForTimeout(400);
    await pg.click('[data-write]'); await pg.waitForTimeout(600);
    console.log('attempts in the worker:\n  ' + (await pg.$eval('#pk-main pre', e => e.textContent)).split('\n').join('\n  '));
    console.log('cleaned HTML:', (await pg.$eval('#pk-main', e => e.innerHTML)).replace(/<pre>[\s\S]*<\/pre>/, '').slice(0, 900));
    await pg.click('[data-loop]');
    await pg.waitForTimeout(6500);
    await pg.screenshot({ path: path.join(out, 'after-hang.png') });
    console.log('after hanging:', (await pg.$eval('#pk-main', e => e.textContent)).slice(0, 120));
  }
  await pg.click('nav [data-p="gear"]'); await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(out, 'gear.png') });
  if (series || await pg.$('#exportset:not([hidden])')) {        // a per-series app offers EXPORT SAVES; the one app must not
    const shown = await pg.$eval('#exportset', e => !e.hidden);
    if (shown !== series) errs.push('EXPORT SAVES is ' + (shown ? 'shown in the one app' : 'missing in a per-series app'));
    if (shown) {
      await pg.click('#export'); await pg.waitForTimeout(300);
      const line = await pg.$eval('#export-line', e => e.textContent);
      console.log('export saves:', line || '(nothing)');
      if (!line) errs.push('EXPORT SAVES showed no result');
      await pg.screenshot({ path: path.join(out, 'gear-export.png') });
    }
  }
  for (const c of await cutOff('#p-gear')) cut.push('gear: ' + c);
  if (await pg.$('#themeset button')) {                         // the THEME row: shown, and a tap applies the theme at once
    await pg.$eval('#themeset', e => e.scrollIntoView({ block: 'center' })); await pg.waitForTimeout(200);
    await pg.screenshot({ path: path.join(out, 'gear-theme.png') });
    const before = await pg.evaluate(() => document.documentElement.getAttribute('data-theme'));
    const offered = await pg.$$eval('#themeset button', bs => bs.map(b => b.getAttribute('data-th')));   // a franchise app offers two
    const other = offered.find(t => t !== before);
    await pg.click(`#themeset [data-th="${other}"]`); await pg.waitForTimeout(200);
    const after = await pg.evaluate(() => [document.documentElement.getAttribute('data-theme'), document.querySelector('#themeset .on').getAttribute('data-th'), Native.theme()]);
    console.log('theme row:', (await pg.$$eval('#themeset button', bs => bs.map(b => b.textContent))).join(', '), '| tap', other, '->', after.join(' '));
    if (after.some(x => x !== other)) errs.push('the theme did not change on a tap');
    await pg.click(`#themeset [data-th="${before}"]`); await pg.waitForTimeout(200);
  }
  for (const c of await cutOff('nav')) cut.push('tabs: ' + c);
  console.log('theme', JSON.stringify(await pg.evaluate(() => document.documentElement.getAttribute('data-theme'))),
    '| cut off:', cut.length ? '\n  ' + cut.slice(0, 20).join('\n  ') + (cut.length > 20 ? '\n  (' + cut.length + ' in all)' : '') : 'none');
  const shown = await pg.$$eval('#top button, #g-main > button, #g-main > .emu, #g-main [data-g="debug"]',
    bs => bs.filter(b => b.offsetParent !== null).map(b => b.id || b.getAttribute('data-g') || b.className));
  console.log('game controls shown:', shown.length ? shown.join(' ') : 'none');
  if (await pg.$('#discset:not([hidden])')) {                 // PS1: swap to disc 2
    await pg.click('#discs button[data-v="1"]'); await pg.waitForTimeout(700);
    console.log('discs:', await pg.$$eval('#discs button', bs => bs.map(b => b.textContent + (b.classList.contains('on') ? '*' : '')).join(' ')));
    await pg.screenshot({ path: path.join(out, 'gear-disc2.png') });
  }
  const pwned = await pg.evaluate(() => window.__pwned || 0);
  const pr = await pg.evaluate(() => window.__pageReads);
  if (pr.length) console.log('Page copies per tick (DS, PS1):', pr.slice(0, 12).join(' '), '(' + pr.length + ' ticks)');
  console.log('pack settings kept:', JSON.stringify(await pg.evaluate(() => window.__store)));
  console.log('writes asked:', JSON.stringify(writes));
  console.log('refused requests to other hosts:', refused.length ? refused : 'none');
  console.log('page errors:', errs.length ? errs : 'none', '| script ran from pack HTML:', pwned ? 'YES ' + pwned : 'no');
  await b.close();
  // a request that reached the route was refused there; any to another host means the pack got something out of the worker
  process.exit(errs.length || pwned || (!hostile && refused.length) ? 1 : 0);
})();
