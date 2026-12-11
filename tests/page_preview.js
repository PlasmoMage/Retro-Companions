// Shows a pack's companion page in a desktop browser with a stand-in for the app's Native bridge, fed from a memory dump
// made by tests/probe.c ("ram FILE"). Stage the pack first (PACK=name tools/stage_pack.sh). Needs Playwright.
// usage: node tests/page_preview.js <pack> <game id> <ram dump> <out.png> [page id] [width] [height] [click selector ...]
// Adapted from TLOZ-GBC's tests/page_preview.js (GPL-3.0-or-later).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [pack, game, dump, out, tab = '', w = '540', h = '960', ...clicks] = process.argv.slice(2);
  const ram = Array.from(fs.readFileSync(dump));
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.addInitScript(({ game, ram }) => {
    const hx = v => (v < 16 ? '0' : '') + v.toString(16);
    const f = () => false, z = () => 0, nop = () => {};
    window.Native = {
      problem: () => '', game: () => game, system: () => 'nes', systemLabel: () => 'NES', memSize: () => ram.length,
      version: () => 'preview', romName: () => 'preview', diag: () => 'preview', importProgress: z,
      mem: spec => { const [o, n] = spec.split(':'); let s = ''; for (let i = 0; i < +n; i++) s += hx(ram[parseInt(o, 16) + i] || 0); return s; },
      fastForward: f, toggleFastForward: f, ffSpeed: () => 4, ffMusic: f, ambient: f, split: () => 1, filter: z, labelButtons: f,
      raStatus: () => '{"login":0,"game":0}', raPoll: () => '', raList: () => '[]', slots: () => '0,0,0,0,0,0,0,0', cover: nop,
      setFilter: nop, setFfSpeed: nop, setFfMusic: nop, setAmbient: nop, setSplit: nop, setLabelButtons: nop, begin: nop, pickRom: nop
    };
  }, { game: +game, ram });
  await pg.goto('file://' + path.resolve(__dirname, '../out/stage', pack, 'assets/index.html'));
  await pg.waitForTimeout(400);
  if (tab) await pg.click(`nav [data-p="${tab}"]`);
  for (const c of clicks) { await pg.click(c); await pg.waitForTimeout(200); }
  await pg.waitForTimeout(900);
  await pg.screenshot({ path: out, fullPage: false });
  const sw = await pg.evaluate(() => [document.documentElement.scrollWidth, document.querySelector('.page.on').scrollHeight, document.getElementById('gname').textContent]);
  console.log('width', sw[0], 'page height', sw[1], 'title', JSON.stringify(sw[2]), errs.length ? errs : 'no errors');
  await b.close();
})();
