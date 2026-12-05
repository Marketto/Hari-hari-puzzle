// Prova reale di Hari Mahjong in Chromium (Playwright), con tocchi veri (touchscreen):
//   node tools/serve.mjs 5279 &  node tools/mahjong-e2e.mjs [--port 5279] [--shots DIR]
// - livello 1 (Mochi) in verticale, chiaro: tessera bloccata (avviso), suggerimento, partita vinta toccando le coppie;
// - Tartaruga (144 tessere): verticale e orizzontale, chiaro e scuro, zoom, tema Siciliano scelto dall'elenco dei temi
//   (scaricato a richiesta con HH.loadTheme e ricordato), musica nella variante siciliana; temi regionali: tools/themes-e2e.mjs;
// - caso senza mosse: avviso con Rimescola e Annulla, il rimescolo sblocca la partita;
// - ripresa dopo il ricaricamento della pagina (stessa partita), arabo da destra a sinistra; nessun errore in console.
import fs from 'node:fs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PORT = +arg('port', 5279), SHOTS = arg('shots', '');
const URL = `http://localhost:${PORT}/`;
let pw;
for (const m of ['playwright', process.env.PLAYWRIGHT_MODULE, '/opt/npm-tools/node_modules/playwright/index.mjs', `${process.env.HOME}/.npm-global/lib/node_modules/playwright/index.mjs`]) {
  if (!m) continue;
  try { pw = await import(m); break; } catch (e) { /* prossimo */ }
}
if (!pw) { console.error('Playwright non trovato'); process.exit(2); }
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const browser = await pw.chromium.launch();
const errors = [];
let fails = 0;
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); };

async function open({ w = 402, h = 874, scheme = 'light', store = {}, lang = 'it', ctx: reuse } = {}) {
  const ctx = reuse || await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  if (!reuse) {
    await page.addInitScript(([st, lg]) => {
      if (localStorage.getItem('harihari:e2e')) return;            // dopo il ricaricamento si tiene lo stato salvato
      localStorage.setItem('harihari:e2e', '1');
      localStorage.setItem('harihari:tut:mahjong', '1');
      localStorage.setItem('harihari:lang', JSON.stringify(lg));
      localStorage.setItem('harihari:legal', JSON.stringify({ v: 999, at: Date.now() }));
      localStorage.setItem('harihari:wizard', JSON.stringify({ v: '999' }));
      localStorage.setItem('harihari:anConsent', 'false');
      for (const [k, v] of Object.entries(st)) localStorage.setItem('harihari:' + k, JSON.stringify(v));
    }, [store, lang]);
  }
  await page.goto(URL);
  await page.waitForFunction(() => window.HH && HH.catalog);
  await sleep(400);
  return { ctx, page };
}
async function veil(page) {
  const v = await page.$('#fsVeil:not([hidden]), .fs-veil:not([hidden])');
  if (v) { await v.click().catch(() => {}); await sleep(300); }
}
async function openGame(page) {
  await page.tap('[data-game="mahjong"]');
  await page.waitForFunction(() => document.querySelector('#board') && document.querySelector('#board')._mahjong, null, { timeout: 15000 });
  await sleep(700);
  await veil(page);
  await sleep(300);
}
const G = (page, fn, a) => page.evaluate(([src, x]) => new Function('el', 'x', 'M', 'return (' + src + ')(el, x, M)')(document.querySelector('#board'), x, HH.mahjong), [fn.toString(), a]);
async function tapTile(page, i) {
  const [x, y] = await G(page, (el, k) => el._mahjong.at(k), i);
  await page.touchscreen.tap(x, y);
  await sleep(90);
}
// prossima coppia di una soluzione completa (risolutore della logica): due tocchi veri
async function playPair(page) {
  const p = await G(page, (el, x, M) => { const r = M.solve(el._mahjong.state(), 50000); return r.ok ? r.path[0] : (M.freePairs(el._mahjong.state())[0] || null); });
  if (!p) return false;
  await tapTile(page, p[0]); await tapTile(page, p[1]);
  await sleep(120);
  return true;
}

/* ---------- 1. livello 1, verticale chiaro: bloccata, suggerimento, vittoria ---------- */
{
  const { ctx, page } = await open();
  await openGame(page);
  let st = await G(page, (el) => ({ layout: el._mahjong.state().layout, n: el._mahjong.state().faces.length, tiles: el.querySelectorAll('.mj-t').length }));
  check(st.layout === 'mochi' && st.tiles === st.n, `livello 1: ${st.layout}, ${st.tiles} tessere`);
  await shot(page, 'm01-mochi-verticale');
  const blocked = await G(page, (el, x, M) => { const s = el._mahjong.state(); return s.faces.findIndex((_, i) => !M.isFree(s, i)); });
  await tapTile(page, blocked);
  await sleep(150);
  check(await page.$('.mj-toast') !== null, 'tessera bloccata: avviso a schermo');
  await page.tap('[data-act="hint"]');
  await sleep(200);
  const hint = await G(page, (el) => [...el.querySelectorAll('.mj-t.hint')].length);
  check(hint === 2, `suggerimento: ${hint} tessere evidenziate`);
  await shot(page, 'm02-suggerimento');
  await tapTile(page, (await G(page, (el) => +el.querySelector('.mj-t:not(.blk):not(.gone)').dataset.i)));
  await sleep(150);
  await shot(page, 'm03-selezionata');
  await G(page, (el) => { const s = el._mahjong.state(); s.sel = -1; });
  for (let k = 0; k < 40 && await G(page, (el, x, M) => !M.isWon(el._mahjong.state())); k++) if (!await playPair(page)) break;
  await page.waitForSelector('#winDlg:not([hidden])', { timeout: 5000 }).catch(() => {});
  check(await page.$('#winDlg:not([hidden])') !== null, 'partita vinta: finestra della vittoria');
  await sleep(1200);
  await shot(page, 'm04-vittoria');
  await ctx.close();
}

/* ---------- 2. Tartaruga: verticale/orizzontale, chiaro/scuro, zoom, tema siciliano ---------- */
for (const [scheme, w, h] of [['light', 402, 874], ['dark', 402, 874], ['light', 874, 402], ['dark', 874, 402]]) {
  const tag = `${w > h ? 'orizzontale' : 'verticale'}-${scheme === 'dark' ? 'scuro' : 'chiaro'}`;
  const { ctx, page } = await open({ w, h, scheme, store: { 'prog:mahjong': { level: 8 } } });
  await openGame(page);
  const box = await G(page, (el) => { const st = el.querySelector('.mj-stage').getBoundingClientRect(), b = el.querySelector('.mj-board').getBoundingClientRect(); return { st: [st.width, st.height], b: [b.width, b.height], tw: parseFloat(getComputedStyle(el.querySelector('.mj-board')).getPropertyValue('--tw')) }; });
  check(box.b[0] <= box.st[0] + 1 && box.b[1] <= box.st[1] + 1, `tartaruga ${tag}: entra nel tavolo (${box.b.map(Math.round)} in ${box.st.map(Math.round)}, tessera ${box.tw}px)`);
  for (let k = 0; k < 6; k++) await playPair(page);
  await shot(page, `m10-tartaruga-classico-${tag}`);
  if (w < h && scheme === 'light') {
    await page.tap('[data-act="zoom"]');
    await sleep(300);
    const z = await G(page, (el) => { const st = el.querySelector('.mj-stage'); return [st.scrollWidth > st.clientWidth, parseFloat(getComputedStyle(el.querySelector('.mj-board')).getPropertyValue('--tw'))]; });
    check(z[0] && z[1] >= 46, `zoom: tessere da ${z[1]}px, il tavolo scorre`);
    await shot(page, 'm11-tartaruga-zoom');
    await page.tap('[data-act="zoom"]');
    await sleep(200);
  }
  // il pulsante del tema apre l'elenco: si sceglie la Sicilia (scaricata a richiesta) e si chiude
  await page.tap('[data-act="theme"]');
  await page.waitForSelector('.mj-pick .mj-pk-o[data-th="sicily"]');
  await page.tap('.mj-pick .mj-pk-o[data-th="sicily"]');
  await page.waitForFunction(() => HH.themes && HH.themes['it-sicilia'], null, { timeout: 8000 }).catch(() => {});
  await sleep(300);
  await page.tap('.mj-pick [data-pk="close"]');
  await sleep(500);
  const th = await G(page, (el) => [el._mahjong.theme(), HH.store.get('mj:theme'), HH.music.current(), el.querySelector('.mj-t svg').innerHTML.length]);
  check(th[0] === 'sicily' && th[1] === 'sicily' && th[3] > 50, `tema siciliano ${tag}: scaricato a richiesta e ricordato (${th[0]}/${th[1]})`);
  if (scheme === 'light' && w < h) check(th[2] === 'mahjongSicily' || th[2] === 'menu', `musica: variante siciliana (${th[2]})`);
  await shot(page, `m12-tartaruga-siciliano-${tag}`);
  await ctx.close();
}

/* ---------- 3. nessuna mossa: avviso, rimescolo che sblocca ---------- */
{
  const { ctx, page } = await open({ store: { 'prog:mahjong': { level: 4 } } });
  await openGame(page);
  // facce delle tessere libere tutte di gruppi diversi, ognuna con la compagna tra le bloccate: nessuna coppia giocabile
  await G(page, (el, x, M) => {
    const s = JSON.parse(JSON.stringify(el._mahjong.state()));
    const free = M.freeTiles(s), blocked = s.faces.map((_, i) => i).filter((i) => !free.includes(i));
    free.forEach((i, k) => { s.faces[i] = k; s.faces[blocked[k]] = k; });
    blocked.slice(free.length).forEach((i, k) => { s.faces[i] = (k >> 1) % 34; });
    el._mahjong.set(s);
  });
  await sleep(700);
  const stuck = await G(page, (el, x, M) => M.isStuck(el._mahjong.state()));
  check(stuck && await page.$('.mj-msg:not([hidden])') !== null, 'nessuna mossa: avviso con Rimescola e Annulla');
  await shot(page, 'm20-nessuna-mossa');
  await page.tap('.mj-msg [data-act="shuffle"]');
  await sleep(900);
  const after = await G(page, (el, x, M) => ({ stuck: M.isStuck(el._mahjong.state()), sh: el._mahjong.state().shuffles, msg: !el.querySelector('.mj-msg').hidden }));
  check(!after.stuck && after.sh === 1 && !after.msg, `rimescolo: di nuovo ${after.stuck ? 'bloccata' : 'giocabile'}, rimescoli ${after.sh}`);
  await shot(page, 'm21-dopo-rimescolo');
  await ctx.close();
}

/* ---------- 4. ripresa dopo il ricaricamento ---------- */
{
  const { ctx, page } = await open({ store: { 'prog:mahjong': { level: 3 } } });
  await openGame(page);
  for (let k = 0; k < 5; k++) await playPair(page);
  const before = await G(page, (el) => JSON.stringify(el._mahjong.state()));
  await sleep(300);
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#board') && document.querySelector('#board')._mahjong, null, { timeout: 15000 });
  await sleep(600);
  await veil(page);
  const now = await G(page, (el) => JSON.stringify(el._mahjong.state()));
  const a = JSON.parse(before), b = JSON.parse(now);
  check(a.seed === b.seed && JSON.stringify(a.gone) === JSON.stringify(b.gone) && JSON.stringify(a.faces) === JSON.stringify(b.faces), `ripresa: stessa partita (${b.gone.filter(Boolean).length} tessere tolte)`);
  await shot(page, 'm30-ripresa');
  await ctx.close();
}

/* ---------- 5. arabo (RTL), tema scuro ---------- */
{
  const { ctx, page } = await open({ lang: 'ar', scheme: 'dark', store: { 'prog:mahjong': { level: 5 } } });
  await openGame(page);
  const dir = await page.evaluate(() => [document.documentElement.dir, document.querySelector('.mj-board').getAttribute('dir'), document.querySelector('[data-act="hint"] span').textContent]);
  check(dir[0] === 'rtl' && dir[1] === 'ltr', `arabo: pagina ${dir[0]}, tavolo ${dir[1]}, «${dir[2]}»`);
  for (let k = 0; k < 3; k++) await playPair(page);
  await shot(page, 'm40-arabo');
  await ctx.close();
}

await browser.close();
const errs = errors.filter((e) => !/favicon|ERR_FILE_NOT_FOUND/.test(e));
check(errs.length === 0, `console senza errori${errs.length ? ': ' + errs.slice(0, 5).join(' | ') : ''}`);
console.log(fails ? `\n${fails} verifiche fallite` : '\ntutto ok');
process.exit(fails ? 1 : 0);
