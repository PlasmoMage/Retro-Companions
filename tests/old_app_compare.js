// Checks that a pack shows the same in a franchise app (or Retro Companions) as in the per-series app it replaces: the
// old app's page, taken from its released APK (its own shell, with the pack's scripts in the page), and the new app's
// page (the pack in a Web Worker, its HTML cleaned by packhost.js), both fed the same memory and ROM. Every page of every
// game is compared by its text and by which of its buttons and pills are on, then after tapping its first few buttons.
// Memory: all zeros, then random bytes (fixed seeds), so every read the pack makes gets a value; the ROM is random too.
// Needs Playwright, the old APK's assets unzipped (unzip OLD.apk 'assets/*' -d DIR) and the new app staged
// (tools/build_app.sh franchises/NAME.json stages out/stage/franchise-NAME). GPL-3.0-or-later.
// usage: node tests/old_app_compare.js OLDDIR/assets NEWSTAGE/assets PACKID [game ...] [--seeds=3] [--taps=3]
//   SHOW=1 prints the start of each page as compared
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ORIGIN = 'https://appassets.androidplatform.net', OLD = 'https://old.test';
const CSP = "default-src 'none'; script-src 'self'; worker-src 'self'; child-src 'self'; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data:; font-src 'self' data:; connect-src 'none'; frame-src 'none'; object-src 'none'; media-src 'none'; " +
  "manifest-src 'none'; base-uri 'none'; form-action 'none'";
const APP_FILES = ['index.html', 'shell.js', 'fonts.css', 'themes.css', 'game.js', 'packhost.js', 'packworker.js'];
const MIME = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json' };
const SPACE = { snes: 0x20000, nes: 0x10000, gba: 0x48000, nds: 0x400000, md: 0x10000, psx: 0x200000, gb: 0x16000 };

function rand(seed, n) {                                         // xorshift32: the same bytes every run
  const b = Buffer.alloc(n); let x = seed * 2654435761 >>> 0 || 1;
  for (let i = 0; i < n; i++) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; b[i] = x & 255; }
  return b;
}

(async () => {
  const args = process.argv.slice(2), opt = k => (args.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
  const [oldDir, newDir, id, ...gs] = args.filter(a => !a.startsWith('--'));
  const seeds = +(opt('seeds') || 3), taps = +(opt('taps') || 3);
  const packDir = path.join(newDir, 'packs', id), pj = JSON.parse(fs.readFileSync(path.join(packDir, 'pack.json'), 'utf8'));
  pj.style = fs.existsSync(path.join(packDir, 'style.css'));
  const games = gs.length ? gs.map(Number) : pj.games.filter(g => g.system !== 'checklist').map(g => g.id);
  const b = await chromium.launch();
  let bad = 0, compared = 0;

  async function open(kind, game, ram, rom) {
    const ctx = await b.newContext({ viewport: { width: 620, height: 540 } });
    const errs = [];
    await ctx.route('**/*', route => {
      const u = new URL(route.request().url()); let file = null;
      if (kind === 'old' && u.origin === OLD) file = path.join(oldDir, path.basename(u.pathname));
      if (kind === 'new' && u.origin === ORIGIN) {
        if (u.pathname.startsWith('/app/') && APP_FILES.includes(u.pathname.slice(5))) file = path.join(newDir, u.pathname.slice(5));
        else if (u.pathname.startsWith('/pack/') && /^[A-Za-z0-9_.\-]+$/.test(u.pathname.slice(6))) file = path.join(packDir, u.pathname.slice(6));
      }
      const headers = kind === 'new' ? { 'Content-Security-Policy': CSP } : {};
      if (!file || !fs.existsSync(file)) return route.fulfill({ status: 404, headers, body: '' });
      return route.fulfill({ status: 200, headers: { ...headers, 'Content-Type': MIME[file.split('.').pop()] || 'application/octet-stream' }, body: fs.readFileSync(file) });
    });
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errs.push(e.message));
    pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await pg.addInitScript(({ kind, pj, game, ramB64, romB64 }) => {
      const f = () => false, z = () => 0, nop = () => {}, store = {};
      const g = pj.games.find(x => x.id === game), sys = g.system || 'snes', label = { md: 'Genesis', nds: 'DS', psx: 'PS1' }[sys] || sys.toUpperCase();
      const ram = atob(ramB64), rom = atob(romB64);
      const hex = (s, off, len) => { let h = ''; for (let i = off; i < Math.min(off + len, s.length); i++) h += (s.charCodeAt(i) | 256).toString(16).slice(1); return h; };
      const N = {
        problem: () => '', game: () => game, system: () => sys, systemLabel: () => label, memSize: () => ram.length, version: () => 'compare',
        romName: () => 'Test (USA)', diag: () => '', importProgress: z, fastForward: f, toggleFastForward: f, ffSpeed: () => 4, ffMusic: f,
        ambient: f, split: () => 3, filter: z, labelButtons: f, raStatus: () => '{"login":0,"game":0}', raPoll: () => '', raList: () => '[]',
        slots: () => '0,0,0,0,0,0,0,0', cheatList: () => '[]', cheated: f, cheatFile: () => 'null', discs: () => '', ds: f, dsLayout: z, theme: () => 'slate',
        cover: nop, setFilter: nop, setFfSpeed: nop, setFfMusic: nop, setAmbient: nop, setSplit: nop, setLabelButtons: nop, begin: nop, pickRom: nop,
        stateMenu: nop, setTheme: nop
      };
      if (kind === 'old') {                                       // the per-series app: the pack reads through mem() and rom()
        Object.assign(N, { library: f, mem: q => { const [o, n] = q.split(':'); return hex(ram, parseInt(o, 16), +n); },
          rom: (off, len) => btoa(rom.substr(off, len)) });
      } else {                                                    // the one app's pack host (LinkActivity's bridge)
        Object.assign(N, { library: () => true, checklist: f, appName: () => 'Mega Man Companion', mem: () => '',
          gameInfo: () => JSON.stringify({ file: 'Test (USA).' + sys, name: 'Test (USA)', crc: g.crc32 || '', code: g.code || '', header: g.header || '', system: sys, label }),
          packInfo: () => JSON.stringify({ id: pj.id, name: pj.name, version: pj.version, game, tickHz: pj.tickHz || 6, writes: false, writeOk: false,
            builtIn: true, scripts: pj.scripts, style: pj.style, system: sys, romAll: pj.rom === 'all', romSize: rom.length, space: ram.length, checklist: false }),
          packStore: () => JSON.stringify(store), packStorePut: (k, v) => { if (v === null) delete store[k]; else store[k] = v; },
          packWrite: f, packSetWrites: nop, openPage: nop, memB64: () => ramB64, romB64: () => btoa(rom.substr(0, 4 << 20)),
          memPagesB64: l => btoa((l ? l.split(',').map(Number) : []).map(i => ram.substr(i * 4096, 4096)).join('')),
          romPartB64: (off, len) => pj.rom === 'all' ? btoa(rom.substr(off, Math.min(len, 1 << 20))) : '' });
      }
      window.Native = N;
    }, { kind, pj, game, ramB64: ram.toString('base64'), romB64: rom.toString('base64') });
    await pg.goto(kind === 'old' ? OLD + '/index.html' : ORIGIN + '/app/index.html');
    await pg.waitForTimeout(1200);
    return { ctx, pg, errs };
  }
  // a page as text, plus which buttons and pills are on, with the ids the one app prefixes (pi-) taken off
  const snap = (p, sel) => p.pg.$eval(sel, e => e.innerText.replace(/\s+/g, ' ').trim() + ' | on: ' +
    Array.from(e.querySelectorAll('.on')).map(x => x.textContent.trim().slice(0, 20)).join(','));

  for (const game of games) {
    const sys = (pj.games.find(g => g.id === game).system) || 'snes';
    for (let s = 0; s <= seeds; s++) {
      const ram = s ? rand(s * 7 + game, SPACE[sys]) : Buffer.alloc(SPACE[sys]);
      const rom = pj.rom === 'all' ? rand(1000 + s, 8 << 20) : Buffer.alloc(0);
      const o = await open('old', game, ram, rom), n = await open('new', game, ram, rom);
      const oldTabs = await o.pg.$$eval('nav [data-p]', x => x.map(b => b.getAttribute('data-p')).filter(p => p !== 'gear'));
      const newTabs = await n.pg.$$eval('nav [data-p]', x => x.map(b => b.getAttribute('data-p')).filter(p => p !== 'gear'));
      const diffs = [];
      if (oldTabs.map(t => 'pk-' + t).join() !== newTabs.join()) diffs.push('tabs: ' + oldTabs.join(' ') + ' / ' + newTabs.join(' '));
      const ot = await o.pg.$eval('#gname', e => e.textContent), nt = await n.pg.$eval('#gname', e => e.textContent);
      if (ot !== nt) diffs.push('title: ' + JSON.stringify(ot) + ' / ' + JSON.stringify(nt));
      for (const t of oldTabs) {
        await o.pg.click(`nav [data-p="${t}"]`); await n.pg.click(`nav [data-p="pk-${t}"]`);
        await o.pg.waitForTimeout(500); await n.pg.waitForTimeout(900);
        for (let k = 0; k <= taps; k++) {
          const a = await snap(o, '#' + t), c = await snap(n, '#pk-' + t);
          compared++;
          if (process.env.SHOW) console.log('   ', t, k, a.slice(0, 160));
          if (a !== c) { diffs.push(t + (k ? ' after ' + k + ' taps' : '') + ':\n      old ' + a.slice(0, 300) + '\n      new ' + c.slice(0, 300)); break; }
          if (k === taps) break;
          const nb = await o.pg.$$(`#${t} button`);                 // tap the k-th button in both (the same one)
          if (nb.length <= k) break;
          await nb[k].click(); const nn = await n.pg.$$(`#pk-${t} button`); if (nn.length <= k) { diffs.push(t + ': button ' + k + ' missing in the new app'); break; }
          await nn[k].click(); await o.pg.waitForTimeout(400); await n.pg.waitForTimeout(800);
        }
      }
      const errs = o.errs.map(e => 'old: ' + e).concat(n.errs.map(e => 'new: ' + e));
      console.log(`${id} game ${game} ${s ? 'random ' + s : 'zeros'}: ${oldTabs.length} pages, ${diffs.length || errs.length ? 'DIFFERENT' : 'the same'}` +
        (diffs.length ? '\n  ' + diffs.join('\n  ') : '') + (errs.length ? '\n  errors: ' + errs.join('; ') : ''));
      if (diffs.length || errs.length) bad++;
      await o.ctx.close(); await n.ctx.close();
    }
  }
  console.log(`${id}: ${compared} page views compared, ${bad ? bad + ' runs differ' : 'all the same as the old app'}`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
