// Shows the companion page in a desktop browser with a stand-in for the app's Native bridge, fed from a memory dump made by
// tests/probe.c (ram:FILE). Needs Playwright.
// usage: node tests/page_preview.js <game 1|2|3> <ram dump> <out.png> [tab] [width] [height] [poke OFF:HEX ...]
// PREVIEW_SCALE=2 renders at twice the CSS size (a phone-like pixel density).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [game, dump, out, tab = 'status', w = '540', h = '960', ...pokes] = process.argv.slice(2);
  const ram = Array.from(fs.readFileSync(dump));
  for (const p of pokes) { const [o, hex] = p.split(':'); for (let i = 0; i < hex.length / 2; i++) ram[parseInt(o, 16) + i] = parseInt(hex.substr(2 * i, 2), 16); }
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.PREVIEW_SCALE || 1) });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.addInitScript(({ game, ram }) => {
    const hx = v => (v < 16 ? '0' : '') + v.toString(16);
    window.Native = {
      problem: () => '', game: () => game, haveRoms: () => '1,1,1', version: () => 'preview', romName: () => 'preview',
      mem: spec => spec.split(',').map(p => { const [o, n] = p.split(':'); let s = ''; for (let i = 0; i < +(n || 1); i++) s += hx(ram[parseInt(o, 16) + i] || 0); return s; }).join(''),
      fastForward: () => false, toggleFastForward: () => false, raStatus: () => '{"login":0,"game":0}', raPoll: () => '', raList: () => '[]',
      colorMode: () => 1, filter: () => 0, ffSpeed: () => 4, ambient: () => true, labelButtons: () => true, diag: () => 'preview',
      slots: () => '0,0,0,0,0,0,0,0', setColorMode() {}, setFilter() {}, setFfSpeed() {}, setAmbient() {}, setLabelButtons() {}, switchGame() {}, begin() {}, pickRom() {}
    };
  }, { game: +game, ram });
  await pg.goto('file://' + path.resolve(__dirname, '../assets/index.html'));
  await pg.waitForTimeout(400);
  await pg.click(`nav [data-p="${tab}"]`);
  await pg.waitForTimeout(900);
  await pg.screenshot({ path: out, fullPage: false });
  const sw = await pg.evaluate(() => [document.documentElement.scrollWidth, document.querySelector('.page.on').scrollHeight]);
  console.log('width', sw[0], 'page height', sw[1], errs.length ? errs : 'no errors');
  await b.close();
})();
