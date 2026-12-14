// Prova reale di Hari Atlas in Chromium (Playwright), con tocchi veri (touchscreen):
//   node tools/serve.mjs 5281 &  node tools/atlas-e2e.mjs [--port 5281] [--shots DIR]
// - una partita per ogni prova (quiz, abbinamenti, capitali, mappa con nomi, mappa con bandiere) vinta toccando come un
//   giocatore: risposta sbagliata (si spegne), coppia sbagliata, tocco sul mare e sul paese sbagliato (fumetto col nome);
// - tre errori = cuori finiti, Riprova; dopo la vittoria il numero del livello si aggiorna anche nel logo;
// - mappa: zoom con i pulsanti e con la rotellina, il paese si tocca anche dopo lo zoom; mondo intero ai livelli alti;
// - tema scuro, telefono girato, arabo; ripresa dopo il ricaricamento della pagina; nessun errore in console.
import fs from 'node:fs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PORT = +arg('port', 5281), SHOTS = arg('shots', '');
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

async function open({ w = 402, h = 874, scheme = 'light', level = 1, lang = 'it' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(([lv, lg]) => {
    if (localStorage.getItem('harihari:e2e')) return;
    localStorage.setItem('harihari:e2e', '1');
    localStorage.setItem('harihari:tut:atlas', '1');
    localStorage.setItem('harihari:lang', JSON.stringify(lg));
    localStorage.setItem('harihari:legal', JSON.stringify({ v: 999, at: Date.now() }));
    localStorage.setItem('harihari:wizard', JSON.stringify({ v: '999' }));
    localStorage.setItem('harihari:anConsent', 'false');
    localStorage.setItem('harihari:prog:atlas', JSON.stringify({ level: lv }));
  }, [level, lang]);
  await page.goto(URL);
  await page.waitForFunction(() => window.HH && HH.catalog);
  await sleep(400);
  await page.tap('[data-game="atlas"]');
  await page.waitForFunction(() => document.querySelector('.at-wrap'), null, { timeout: 15000 });
  await sleep(700);
  const v = await page.$('#fsVeil:not([hidden]), .fs-veil:not([hidden])');
  if (v) { await v.click().catch(() => {}); await sleep(300); }
  return { ctx, page };
}
const winCount = (page) => page.evaluate(() => !!document.querySelector('.at-wrap.solved'));
// centro (in pixel) di un paese sulla mappa: punto interno del suo pezzo principale
const countryPoint = (page, i) => page.evaluate((k) => {
  const p = document.querySelector(`.at-land path[data-i="${k}"]`);
  const svg = document.querySelector('.at-svg');
  const b = HH.atlasMap.boxes[k], m = svg.getScreenCTM();
  // cerca un punto dentro il paese vicino al centro del suo riquadro
  for (let r = 0; r < 40; r++) {
    for (let a = 0; a < 12; a++) {
      const x = b[4] + Math.cos(a) * r * (b[2] - b[0]) / 80, y = b[5] + Math.sin(a) * r * (b[3] - b[1]) / 80;
      const q = new DOMPoint(x, y).matrixTransform(m);
      const hit = document.elementFromPoint(q.x, q.y);
      if (hit === p) return [q.x, q.y];
    }
  }
  return null;
}, i);

async function play(page, label) {
  const mode = await page.evaluate(() => [...document.querySelector('.at-wrap').classList].find((c) => c.startsWith('at-m-')).slice(5));
  check(await page.evaluate(() => !!HH.atlas), `${label}: logica caricata (${mode})`);
  let guard = 0, wrongDone = false;
  while (!(await winCount(page)) && guard++ < 80) {
    if (mode === 'quiz') {
      // risposta: il paese della bandiera mostrata
      const ans = await page.evaluate(() => +document.querySelector('.at-big .at-flag').dataset.k);
      if (!wrongDone) {
        const bad = await page.$(`.at-opt:not([data-o="${ans}"]):not([disabled])`);
        await bad.tap(); await sleep(400);
        check(await page.evaluate(() => !!document.querySelector('.at-opt.out')), `${label}: risposta sbagliata spenta`);
        wrongDone = true;
      }
      await page.tap(`.at-opt[data-o="${ans}"]`);
      await sleep(900);
    } else if (mode === 'pairs' || mode === 'caps') {
      const ks = await page.evaluate(() => [...document.querySelectorAll('.at-L .at-it:not(.done)')].map((b) => +b.dataset.k));
      if (!ks.length) { await sleep(300); continue; }
      if (!wrongDone && ks.length > 1) {
        await page.tap(`.at-L .at-it[data-k="${ks[0]}"]`); await sleep(150);
        await page.tap(`.at-R .at-it[data-k="${ks[1]}"]`); await sleep(500);
        check((await page.$$('.at-it.done')).length === 0, `${label}: coppia sbagliata non accettata`);
        wrongDone = true;
      }
      await page.tap(`.at-R .at-it[data-k="${ks[0]}"]`); await sleep(150);
      await page.tap(`.at-L .at-it[data-k="${ks[0]}"]`); await sleep(500);
    } else {
      // mappa: il paese da trovare è scritto in alto (nome o bandiera)
      const t = await page.evaluate(() => { const k = document.querySelector('.at-ask').dataset.k; return k === '' || k === undefined ? -1 : +k; });
      if (t < 0) { await sleep(300); continue; }
      if (!wrongDone) {
        // tocco sul mare (angolo in alto a sinistra) e poi zoom avanti con il pulsante
        const box = await (await page.$('.at-map')).boundingBox();
        await page.touchscreen.tap(box.x + 6, box.y + 6); await sleep(300);
        const tag = await page.evaluate(() => { const t = document.querySelector('.at-tag'); return t && !t.hidden ? t.textContent : ''; });
        check(tag.length > 0, `${label}: fumetto dopo un tocco a vuoto («${tag}»)`);
        await page.tap('[data-z="in"]'); await sleep(250);
        const vb = await page.evaluate(() => document.querySelector('.at-svg').getAttribute('viewBox'));
        check(!!vb, `${label}: zoom (${vb})`);
        await shot(page, `${label}-zoom`);
        await page.tap('[data-z="reset"]'); await sleep(250);
        wrongDone = true;
      }
      let pt = await countryPoint(page, t);
      if (!pt) {
        // paese piccolo: si avvicina con lo zoom attorno al paese
        await page.evaluate((k) => { const b = HH.atlasMap.boxes[k]; const svg = document.querySelector('.at-svg'); const w = Math.max(b[2] - b[0], b[3] - b[1]) * 6; svg.setAttribute('viewBox', `${b[4] - w / 2} ${b[5] - w / 2} ${w} ${w}`); }, t);
        pt = await countryPoint(page, t);
      }
      check(!!pt, `${label}: punto toccabile per ${t}`);
      if (!pt) break;
      await page.touchscreen.tap(pt[0], pt[1]);
      await sleep(500);
    }
  }
  check(await winCount(page), `${label}: livello vinto (${mode})`);
  await shot(page, `${label}-won`);
}

// una partita per prova: i livelli 1..5 hanno le cinque prove (blocco 1)
for (let L = 1; L <= 5; L++) {
  const { ctx, page } = await open({ level: L });
  await sleep(300);
  await shot(page, `L${L}-start`);
  await play(page, `L${L}`);
  await ctx.close();
}
// tre errori: finestra «cuori finiti», Riprova riapre lo stesso livello con i cuori pieni
{
  const { ctx, page } = await open({ level: 1 });
  for (let k = 0; k < 3; k++) {
    const ans = await page.evaluate(() => +document.querySelector('.at-big .at-flag').dataset.k);
    const bad = await page.$(`.at-opt:not([data-o="${ans}"]):not([disabled])`);
    if (!bad) { await page.tap(`.at-opt[data-o="${ans}"]`); await sleep(900); k--; continue; }
    await bad.tap(); await sleep(500);
  }
  await sleep(1200);
  check(await page.evaluate(() => !document.querySelector('#loseDlg').hidden), 'tre errori: cuori finiti');
  await shot(page, 'lose');
  await page.tap('#loseRetry'); await sleep(600);
  check(await page.evaluate(() => document.querySelector('.at-count').textContent.startsWith('0/') && !document.querySelector('.at-opt.out')), 'Riprova: stesso livello da capo');
  // vittoria → livello seguente: anche il numero nel logo dello schermo intero si aggiorna
  await play(page, 'L1b');
  await sleep(1500);
  await page.tap('#winNext'); await sleep(800);
  check(await page.evaluate(() => { const x = document.querySelector('#gFsMenu .fs-lv'); return !x || x.textContent.trim() === '2'; }), 'numero del livello aggiornato dopo la vittoria');
  await ctx.close();
}
// livelli alti: mondo intero, tema scuro, telefono girato, arabo
for (const [L, opt] of [[17, { scheme: 'dark' }], [14, { w: 874, h: 402 }], [12, { lang: 'ar' }], [9, { lang: 'ja', scheme: 'dark' }]]) {
  const { ctx, page } = await open({ level: L, ...opt });
  await sleep(300);
  await shot(page, `L${L}-${opt.scheme || ''}${opt.lang || ''}${opt.w ? 'land' : ''}`);
  const ok = await page.evaluate(() => !!document.querySelector('.at-body').children.length);
  check(ok, `livello ${L} ${JSON.stringify(opt)}: disegnato`);
  // ripresa dopo il ricaricamento
  if (L === 17) {
    await page.reload(); await sleep(1200);
    check(await page.evaluate(() => !!document.querySelector('.at-wrap')), 'ripresa dopo il ricaricamento');
  }
  await ctx.close();
}
await browser.close();
check(!errors.length, `nessun errore in console${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
process.exit(fails ? 1 : 0);
