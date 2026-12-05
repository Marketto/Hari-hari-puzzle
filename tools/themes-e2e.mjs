// Prova nel browser dei temi condivisi (src/themes) con Playwright:
//   node tools/serve.mjs 5281 &  node tools/themes-e2e.mjs [--port 5281] [--shots DIR] [--only tables|decks|game|offline]
// - tavole: per ogni regione le 42 tessere del Mahjong in chiaro (tessere da 44 px e 28 px, come su un telefono),
//   alcune anche in scuro; per ogni mazzo le 40 carte e il dorso (da guardare: icone riconoscibili, non poltiglia);
// - partita: Hari Mahjong, elenco dei temi (Classico, Italia in ordine alfabetico), ricerca, anteprima, scelta della
//   Toscana scaricata a richiesta, ricordata dopo il ricaricamento;
// - offline: col service worker, il tema già usato funziona senza rete; uno mai scaricato avvisa e resta il Classico;
// - nessun errore in console.
import fs from 'node:fs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PORT = +arg('port', 5281), SHOTS = arg('shots', ''), ONLY = arg('only', '');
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
const watch = (page) => { page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', (e) => errors.push(e.message)); };
const run = (part) => !ONLY || ONLY === part;

// pagina di prova con i soli file dei temi (e le tessere del Mahjong): stessa origine dell'app
async function sheetPage(scheme) {
  const page = await browser.newPage({ viewport: { width: 760, height: 600 }, deviceScaleFactor: 2, colorScheme: scheme });
  watch(page);
  await page.goto(URL + 'tools/mp-demo.html');
  await page.setContent(`<!doctype html><html><head><base href="${URL}"><link rel="stylesheet" href="src/styles.css"><link rel="stylesheet" href="src/games/mahjong.css"><link rel="stylesheet" href="src/themes/themes.css">
    <style>body{margin:8px;background:var(--mj-felt);color:var(--mj-text);font:13px sans-serif} h3{margin:4px 0} .row{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}
    .t{position:relative;background:var(--mj-face);border-radius:5px;box-shadow:inset 0 0 0 1px var(--mj-line),2px 2px 0 var(--mj-edge-2)} .t svg{position:absolute;inset:4% 5%;width:90%;height:92%;overflow:visible}</style></head>
    <body><div id="o"></div><script src="src/core/core.js"></script><script src="src/i18n/locales.js"></script><script src="src/themes/index.js"></script>
    <script src="src/themes/mahjong-classic.js"></script><script src="src/games/mahjong-tiles.js"></script></body></html>`);
  await page.waitForFunction(() => window.HH && HH.loadTheme && HH.mahjongTiles);
  return page;
}
const tile = (w) => (svg) => `<div class="t" style="width:${w}px;height:${Math.round(w * 4 / 3)}px"><svg viewBox="0 0 60 80" aria-hidden="true">${svg}</svg></div>`;

/* ---------- 1. tavole delle regioni (42 tessere) ---------- */
if (run('tables')) {
  const regions = await (await sheetPage('light')).evaluate(() => Object.keys(HH.THEME_INFO).filter((k) => HH.THEME_INFO[k].country === 'it'));
  for (const scheme of ['light', 'dark']) {
    const page = await sheetPage(scheme);
    const list = scheme === 'light' ? regions : ['it-lazio', 'it-veneto', 'it-sardegna', 'it-valle-aosta', 'it-campania'];
    for (const id of list) {
      const n = await page.evaluate(async ([id, big, small]) => {
        await HH.loadTheme(id);
        const th = id === 'it-sicilia' ? 'sicily' : id;
        const faces = Array.from({ length: 42 }, (_, f) => HH.mahjongArt[th].face(f));
        const name = HH.i18n.t(HH.THEME_INFO[id].name);
        const t = (w) => (svg) => `<div class="t" style="width:${w}px;height:${Math.round(w * 4 / 3)}px"><svg viewBox="0 0 60 80">${svg}</svg></div>`;
        document.getElementById('o').innerHTML = `<h3>${name} · ${HH.i18n.t('th_d_' + HH.THEME_INFO[id].deck)}</h3><div class="row">${faces.map(t(big)).join('')}</div><div class="row">${faces.map(t(small)).join('')}</div>`;
        return faces.filter((x) => x.length > 80).length;
      }, [id, 44, 28]);
      check(n === 42, `${id} (${scheme}): 42 tessere disegnate`);
      if (SHOTS) await (await page.$('#o')).screenshot({ path: `${SHOTS}/tavola-${id}-${scheme}.png` });
    }
    await page.close();
  }
}

/* ---------- 2. tavole dei mazzi (40 carte + dorso) ---------- */
if (run('decks')) {
  const page = await sheetPage('light');
  const decks = await page.evaluate(() => Object.keys(HH.DECK_FILES));
  for (const id of decks) {
    const n = await page.evaluate(async ([id, w]) => {
      const d = await HH.loadDeck(id);
      const t = (svg) => `<div class="t" style="width:${w}px;height:${Math.round(w * 4 / 3)}px"><svg viewBox="0 0 60 80">${svg}</svg></div>`;
      document.getElementById('o').innerHTML = `<h3>${HH.i18n.t(d.name)} (${d.system})</h3>` + d.suits.map((s) => `<div class="row">${d.ranks.map((r) => t(d.draw(s, r))).join('')}${s === d.suits[3] ? t(d.back()) : ''}</div>`).join('');
      return document.querySelectorAll('#o .t').length;
    }, [id, 64]);
    check(n === 41, `mazzo ${id}: 40 carte + dorso`);
    if (SHOTS) await (await page.$('#o')).screenshot({ path: `${SHOTS}/mazzo-${id}.png` });
  }
  await page.close();
}

/* ---------- 3. partita: elenco dei temi, ricerca, scelta, ricordo ---------- */
async function openApp(ctx, { store = {}, lang = 'it' } = {}) {
  const page = await ctx.newPage();
  watch(page);
  await page.addInitScript(([st, lg]) => {
    if (localStorage.getItem('harihari:e2e')) return;
    localStorage.setItem('harihari:e2e', '1');
    localStorage.setItem('harihari:tut:mahjong', '1');
    localStorage.setItem('harihari:lang', JSON.stringify(lg));
    localStorage.setItem('harihari:legal', JSON.stringify({ v: 999, at: Date.now() }));
    localStorage.setItem('harihari:wizard', JSON.stringify({ v: '999' }));
    localStorage.setItem('harihari:anConsent', 'false');
    for (const [k, v] of Object.entries(st)) localStorage.setItem('harihari:' + k, JSON.stringify(v));
  }, [store, lang]);
  await page.goto(URL);
  await page.waitForFunction(() => window.HH && HH.catalog);
  await sleep(400);
  return page;
}
async function openGame(page) {
  // dopo un ricaricamento l'app riapre da sola il gioco in corso
  await sleep(600);
  const open = await page.evaluate(() => !!(document.querySelector('#board') && document.querySelector('#board')._mahjong));
  if (!open) await page.tap('[data-game="mahjong"]:not(.resume)');
  await page.waitForFunction(() => document.querySelector('#board') && document.querySelector('#board')._mahjong, null, { timeout: 15000 });
  await sleep(700);
  const v = await page.$('#fsVeil:not([hidden]), .fs-veil:not([hidden])');
  if (v) { await v.click().catch(() => {}); await sleep(300); }
}
const MJ = (page, fn, a) => page.evaluate(([src, x]) => new Function('el', 'x', 'return (' + src + ')(el, x)')(document.querySelector('#board'), x), [fn.toString(), a]);

if (run('game')) {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const page = await openApp(ctx, { store: { 'prog:mahjong': { level: 3 } } });
  await openGame(page);
  await page.tap('[data-act="theme"]');
  await page.waitForSelector('.mj-pick');
  const list = await page.evaluate(() => [HH.i18n.t('mj_th_classic'), ...[...document.querySelectorAll('.mj-pk-o')].map((o) => o.querySelector('b').textContent)]);
  const it = list.slice(2);
  check(list[1] === list[0] && it.length === 20, `elenco: ${list[1]} + 20 regioni (${it.length})`);
  check(JSON.stringify(it) === JSON.stringify([...it].sort((a, b) => a.localeCompare(b, 'it'))), `regioni in ordine alfabetico (${it.slice(0, 3).join(', ')}…)`);
  const groups = await page.evaluate(() => [...document.querySelectorAll('.mj-pk-c')].map((c) => c.textContent));
  check(groups.join() === 'Italia', `gruppo per paese: ${groups.join()}`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/partita-1-elenco.png` });
  await page.fill('.mj-pk-q', 'valle aosta');
  await sleep(150);
  const vis = await page.evaluate(() => [...document.querySelectorAll('.mj-pk-o:not([hidden])')].map((o) => o.dataset.th));
  check(vis.join() === 'it-valle-aosta', `ricerca senza accenti e apostrofi: ${vis.join()}`);
  await page.fill('.mj-pk-q', 'napoletane');
  await sleep(150);
  const byDeck = await page.evaluate(() => document.querySelectorAll('.mj-pk-o:not([hidden])').length);
  check(byDeck === 6, `ricerca per mazzo (napoletane): ${byDeck} regioni`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/partita-2-ricerca.png` });
  await page.fill('.mj-pk-q', 'tosc');
  await page.tap('.mj-pk-o[data-th="it-toscana"]');
  await page.waitForFunction(() => HH.themes['it-toscana'], null, { timeout: 8000 }).catch(() => {});
  await sleep(400);
  const prev = await page.evaluate(() => [document.querySelectorAll('.mj-pk-prev .mj-pk-t svg').length, document.querySelector('.mj-pk-prev svg').innerHTML.length, document.querySelector('.mj-pk-o[data-th="it-toscana"]').getAttribute('aria-selected')]);
  check(prev[0] === 6 && prev[1] > 200 && prev[2] === 'true', `anteprima della Toscana: ${prev[0]} tessere, scelta segnata`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/partita-3-anteprima.png` });
  await page.tap('.mj-pick [data-pk="close"]');
  await sleep(300);
  const st = await MJ(page, (el) => [el._mahjong.theme(), HH.store.get('mj:theme'), el.querySelector('.mj-t svg').innerHTML.length, el.querySelector('[data-act="theme"] span').textContent, el.querySelector('.mj-t').getAttribute('aria-label')]);
  check(st[0] === 'it-toscana' && st[1] === 'it-toscana' && st[2] > 80, `tema Toscana in gioco e ricordato (${st[0]}/${st[1]})`);
  check(st[3] === 'Toscana', `pulsante del tema: ${st[3]}`);
  console.log('     aria-label di una tessera:', st[4]);
  // qualche coppia giocata col tema regionale
  for (let k = 0; k < 4; k++) {
    const p = await MJ(page, (el) => { const M = HH.mahjong, r = M.solve(el._mahjong.state(), 50000); return r.ok ? r.path[0] : M.freePairs(el._mahjong.state())[0]; });
    for (const i of p) { const [x, y] = await MJ(page, (el, k2) => el._mahjong.at(k2), i); await page.touchscreen.tap(x, y); await sleep(90); }
    await sleep(150);
  }
  const gone = await MJ(page, (el) => el._mahjong.state().gone.filter(Boolean).length);
  check(gone === 8, `4 coppie tolte col tema Toscana (${gone} tessere)`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/partita-4-toscana.png` });
  await page.reload();
  await page.waitForFunction(() => window.HH && HH.catalog);
  await sleep(500);
  await openGame(page);
  await page.waitForFunction(() => HH.themes && HH.themes['it-toscana'], null, { timeout: 8000 }).catch(() => {});
  await sleep(400);
  const again = await MJ(page, (el) => [el._mahjong.theme(), el._mahjong.state().gone.filter(Boolean).length]);
  check(again[0] === 'it-toscana' && again[1] === 8, `dopo il ricaricamento: stesso tema e stessa partita (${again})`);
  // scuro + inglese: elenco in ordine alfabetico inglese
  await ctx.close();
  const ctx2 = await browser.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, colorScheme: 'dark', serviceWorkers: 'block' });
  const p2 = await openApp(ctx2, { lang: 'en', store: { 'mj:theme': 'it-sardegna', 'prog:mahjong': { level: 5 } } });
  await openGame(p2);
  await p2.waitForFunction(() => HH.themes && HH.themes['it-sardegna'], null, { timeout: 8000 }).catch(() => {});
  await sleep(500);
  if (SHOTS) await p2.screenshot({ path: `${SHOTS}/partita-5-sardegna-scuro.png` });
  await p2.tap('[data-act="theme"]');
  await p2.waitForSelector('.mj-pick');
  const en = await p2.evaluate(() => [...document.querySelectorAll('.mj-pk-o b')].slice(1, 4).map((b) => b.textContent));
  check(en[0] === 'Abruzzo' && en.includes('Apulia'), `in inglese: ${en.join(', ')}`);
  if (SHOTS) await p2.screenshot({ path: `${SHOTS}/partita-6-elenco-scuro-en.png` });
  await ctx2.close();
}

/* ---------- 4. offline col service worker ---------- */
if (run('offline')) {
  const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await openApp(ctx, { store: { 'prog:mahjong': { level: 2 } } });
  await page.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready);
  await page.reload();                                   // la pagina ora è controllata dal service worker
  await page.waitForFunction(() => window.HH && HH.catalog && navigator.serviceWorker.controller);
  await sleep(500);
  await openGame(page);
  await page.tap('[data-act="theme"]');
  await page.tap('.mj-pk-o[data-th="it-veneto"]');
  await page.waitForFunction(() => HH.themes['it-veneto'], null, { timeout: 8000 });
  await page.tap('.mj-pick [data-pk="close"]');
  await sleep(1500);                                     // il service worker mette in cache i file scaricati
  const cached = await page.evaluate(async () => (await Promise.all(HH.THEME_FILES['it-veneto'].map((f) => caches.match(f, { ignoreSearch: true })))).every(Boolean));
  check(cached, 'file del tema Veneto nella cache offline');
  await ctx.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.HH && HH.catalog);
  await sleep(500);
  await openGame(page);
  await page.waitForFunction(() => HH.themes && HH.themes['it-veneto'], null, { timeout: 8000 }).catch(() => {});
  await sleep(400);
  const off = await MJ(page, (el) => [el._mahjong.theme(), el.querySelector('.mj-t svg').innerHTML.length, !!HH.themes['it-veneto']]);
  check(off[0] === 'it-veneto' && off[2] && off[1] > 80, `offline: il tema Veneto già usato funziona (${off})`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/offline-1-veneto.png` });
  // un tema mai scaricato: avviso e si resta col Classico
  const before = errors.length;
  await page.tap('[data-act="theme"]');
  await page.tap('.mj-pk-o[data-th="it-molise"]');
  await sleep(1500);
  const mol = await MJ(page, (el) => [el._mahjong.theme(), (document.querySelector('.mj-toast') || {}).textContent || '']);
  check(mol[0] === 'classic' && /offline/i.test(mol[1]), `offline: tema mai scaricato → Classico e avviso ("${mol[1]}")`);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/offline-2-non-scaricato.png` });
  // l'errore di rete dello script che non si scarica è atteso: lo si toglie dal conto
  errors.splice(before, errors.length - before, ...errors.slice(before).filter((e) => !/ERR_INTERNET_DISCONNECTED|Failed to load resource|net::/i.test(e)));
  await ctx.close();
}

check(errors.length === 0, `console senza errori${errors.length ? ': ' + errors.slice(0, 5).join(' | ') : ''}`);
await browser.close();
console.log(fails ? `\n${fails} controlli falliti` : '\ntutto ok');
process.exit(fails ? 1 : 0);
