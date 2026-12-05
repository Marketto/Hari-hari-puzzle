// Prova reale di Hari Metro in Chromium (Playwright):
//   node tools/serve.mjs 5278 &  node tools/metro-e2e.mjs [--port 5278] [--shots DIR]
// - prima apertura: scelta della città (Roma, Ostia, Milano aperte, le altre col lucchetto);
// - Roma: linee disegnate con veri trascinamenti touch (stazione → stazione, allungamento dal tappo, inserimento dal
//   centro di un tratto), treni che partono, passeggeri consegnati;
// - premio della settimana, fine partita, ripresa del salvataggio; Venezia con i ponti, Ostia (attribuzione OSM), Parigi;
// - tema chiaro e scuro (402×874), orizzontale (874×402); foglio con le mappe di tutte le città;
// - prestazioni: tempo di disegno per fotogramma su una partita avanzata; nessun errore in console.
import fs from 'node:fs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PORT = +arg('port', 5278), SHOTS = arg('shots', '');
const URL = `http://localhost:${PORT}/`;
let pw;
for (const m of ['playwright', process.env.PLAYWRIGHT_MODULE, '/opt/npm-tools/node_modules/playwright/index.mjs']) {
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

async function open({ w = 402, h = 874, scheme = 'light', store = {}, lang = 'it', touch = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(([st, lg]) => {
    localStorage.setItem('harihari:tut:metro', '1');
    localStorage.setItem('harihari:lang', JSON.stringify(lg));
    localStorage.setItem('harihari:legal', JSON.stringify({ v: 999, at: Date.now() }));
    localStorage.setItem('harihari:wizard', JSON.stringify({ v: '999' }));
    localStorage.setItem('harihari:anConsent', 'false');
    for (const [k, v] of Object.entries(st)) localStorage.setItem('harihari:' + k, JSON.stringify(v));
  }, [store, lang]);
  await page.goto(URL);
  await page.waitForFunction(() => window.HH && HH.catalog);
  await sleep(400);
  return { ctx, page };
}
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); };
async function openMetro(page) {
  await page.click('[data-game="metro"]');
  await page.waitForFunction(() => document.querySelector('#board .mt-wrap') && document.querySelector('#board')._metro);
  // velo dello schermo intero (aperto senza tocco): il primo tocco entra
  await sleep(500);
  const veil = await page.$('#fsVeil:not([hidden]), .fs-veil:not([hidden])');
  if (veil) { await veil.click().catch(() => {}); await sleep(300); }
  await page.waitForFunction(() => document.querySelector('#board')._metro.state());
  await sleep(500);
}
const Q = (page, fn, a) => page.evaluate(([src, x]) => new Function('el', 'x', 'return (' + src + ')(el, x)')(document.querySelector('#board'), x), [fn.toString(), a]);
// trascinamento touch vero (CDP Input.dispatchTouchEvent) lungo una serie di punti
async function swipe(page, pts, steps = 8) {
  const cdp = await page.context().newCDPSession(page);
  const tp = (x, y) => [{ x, y, id: 1, radiusX: 6, radiusY: 6, force: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(...pts[0]) });
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    for (let k = 1; k <= steps; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(x0 + ((x1 - x0) * k) / steps, y0 + ((y1 - y0) * k) / steps) }); await sleep(12); }
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(120);
}
const stPos = async (page, id) => { const r = await Q(page, (el, i) => { const c = el.querySelector('.mt-cv').getBoundingClientRect(), p = el._metro.screen(i); return [c.left + p[0], c.top + p[1]]; }, id); return r; };

// ---------- 1. prima apertura: scelta della città ----------
for (const scheme of ['light', 'dark']) {
  const { ctx, page } = await open({ scheme });
  await openMetro(page);
  const cities = await page.$$eval('.mt-cc', (b) => b.map((x) => ({ id: x.dataset.city, lock: x.classList.contains('lock') })));
  check(cities.length === 20 && cities.filter((c) => !c.lock).map((c) => c.id).join() === 'roma,ostia,milano', `scelta della città (${scheme}): 20 città, aperte ${cities.filter((c) => !c.lock).map((c) => c.id)}`);
  await shot(page, `cities-${scheme}`);
  await page.click('.mt-cc[data-city="roma"]');
  await sleep(300);
  // ---------- 2. Roma: linee con trascinamenti touch ----------
  await Q(page, (el) => el._metro.speed(1));
  await sleep(200);
  const n0 = await Q(page, (el) => el._metro.state().st.length);
  const p = []; for (let i = 0; i < n0; i++) p.push(await stPos(page, i));
  // dalla stazione 0 alla più vicina, poi alla terza (passando sopra le stazioni si allunga mentre si trascina)
  const near = [1, 2].sort((a, b) => Math.hypot(p[a][0] - p[0][0], p[a][1] - p[0][1]) - Math.hypot(p[b][0] - p[0][0], p[b][1] - p[0][1]));
  await swipe(page, [p[0], p[near[0]], p[near[1]]]);
  let L = await Q(page, (el) => el._metro.state().ln.filter(Boolean).map((l) => l.st.slice()));
  check(L.length === 1 && L[0].length >= 2, `Roma (${scheme}): una linea disegnata col dito (${JSON.stringify(L)})`);
  await Q(page, (el) => el._metro.step(30 * 40));   // 40 s di gioco: nuove stazioni
  await sleep(300);
  const st = await Q(page, (el) => { const s = el._metro.state(); return s.st.map((o, i) => i).filter((i) => !s.ln.some((l) => l && l.st.includes(i))); });
  if (st.length) {
    const hs = await Q(page, (el) => { const c = el.querySelector('.mt-cv').getBoundingClientRect(); return el._metro.handles().map((h) => ({ ...h, xy: [c.left + h.xy[0], c.top + h.xy[1]] })); });
    const target = await stPos(page, st[0]);
    await swipe(page, [hs[1].xy, target], 12);
    L = await Q(page, (el) => el._metro.state().ln.filter(Boolean).map((l) => l.st.slice()));
    check(L[0].includes(st[0]), `Roma (${scheme}): linea allungata trascinando il tappo fino alla stazione ${st[0]}`);
  }
  // seconda linea: dall'ultima stazione libera alla prima stazione
  const st2 = await Q(page, (el) => { const s = el._metro.state(); return s.st.map((o, i) => i).filter((i) => !s.ln.some((l) => l && l.st.includes(i))); });
  if (st2.length) { await swipe(page, [await stPos(page, st2[0]), await stPos(page, 0)], 12); }
  await Q(page, (el) => el._metro.step(30 * 25));
  await sleep(500);
  const info = await Q(page, (el) => { const s = el._metro.state(); return { lines: s.ln.filter(Boolean).length, tr: s.tr.length, score: s.score, st: s.st.length }; });
  check(info.tr >= 1 && info.score > 0, `Roma (${scheme}): ${info.lines} linee, ${info.tr} treni, ${info.score} passeggeri arrivati, ${info.st} stazioni`);
  await shot(page, `roma-early-${scheme}`);
  await ctx.close();
}

// ---------- 2b. linea presa in qualsiasi punto (anche vicino a una fermata) e trascinata su un'altra fermata ----------
{
  const { ctx, page } = await open({ store: { 'metro:seen': 1, 'metro:city': 'roma' } });
  await openMetro(page);
  const segPt = (f) => Q(page, (el, f) => { const s = el._metro.state(), M = el._metro.M, p = M.segPath(s, 0, 1), c = el.querySelector('.mt-cv').getBoundingClientRect(), V = el._metro.view(); const L = []; let tot = 0; for (let i = 0; i + 3 < p.length; i += 2) { const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]); L.push(l); tot += l; } const near = Math.max(8, 0.48 * V.k) * 1.6 / V.k; let d = f === 0.5 ? tot / 2 : f < 0.5 ? Math.min(tot / 2, near) : Math.max(tot / 2, tot - near), i = 0; while (d > L[i] && i < L.length - 1) { d -= L[i]; i++; } const t = d / L[i], x = p[2 * i] + (p[2 * i + 2] - p[2 * i]) * t, y = p[2 * i + 1] + (p[2 * i + 3] - p[2 * i + 1]) * t; return [c.left + V.ox + x * V.k, c.top + V.oy + y * V.k]; }, f);
  for (const f of [0.15, 0.5, 0.85]) {
    await Q(page, (el) => { const s = el._metro.state(), M = el._metro.M; s.ln.forEach((l, i) => { if (l) M.deleteLine(s, i); }); M.newLine(s, 0, 1); el._metro.speed(0); });
    await sleep(200);
    await swipe(page, [await segPt(f), await stPos(page, 2)], 12);
    const L = await Q(page, (el) => el._metro.state().ln.filter(Boolean).map((l) => l.st.slice()));
    check(L.length === 1 && L[0].join() === '0,2,1', `linea presa ${f < 0.5 ? 'appena fuori dalla prima fermata' : f > 0.5 ? "appena fuori dall'ultima fermata" : 'a metà'} e trascinata su un'altra fermata: ${JSON.stringify(L)}`);
  }
  await ctx.close();
}
// ---------- 3. città con il bot (in pagina) e foto ----------
const botSrc = fs.readFileSync(new globalThis.URL('../tests/_metro-bot.mjs', import.meta.url), 'utf8').replace('export function metroBot', 'window.metroBot = function metroBot');
async function cityShot(city, { scheme = 'light', w = 402, h = 874, secs = 200, name, after } = {}) {
  const { ctx, page } = await open({ scheme, w, h, store: { 'metro:seen': 1, 'metro:city': city, 'metro:rec': Object.fromEntries(['roma', 'ostia', 'milano', 'parigi', 'firenze', 'londra', 'bologna', 'berlino', 'torino', 'madrid', 'napoli', 'barcellona', 'genova', 'amsterdam', 'palermo', 'vienna', 'praga', 'lisbona', 'atene'].map((c) => [c, { best: 300, stars: 1 }])) } });
  await openMetro(page);
  await page.addScriptTag({ content: botSrc });
  const r = await Q(page, (el, a) => {
    const M = HH.metro; el._metro.load(M.newGame(el._metro.state().city, a.seed)); const s = el._metro.state(), bot = window.metroBot(HH);   // seme fisso: foto ripetibili
    while (s.t < a.secs && !s.over) { bot.act(s); el._metro.step(30); }
    if (s.choice) bot.act(s);
    el._metro.speed(a.speed);
    return { city: s.city, score: s.score, st: s.st.length, lines: s.ln.filter(Boolean).length, tk: M.tkUsed(s), over: s.over };
  }, { secs, speed: 1, seed: 4242 });
  await sleep(900);
  if (after) await after(page);
  await shot(page, name || `${city}-${scheme}`);
  await ctx.close();
  return r;
}
for (const scheme of ['light', 'dark']) {
  const v = await cityShot('venezia', { scheme, secs: 330, name: `venezia-mid-${scheme}` });
  check(v.tk >= 1 && !v.over, `Venezia (${scheme}): ${v.st} stazioni, ${v.lines} linee, ${v.tk} ponti usati, ${v.score} passeggeri`);
  const o = await cityShot('ostia', { scheme, secs: 180, name: `ostia-${scheme}` });
  check(o.st >= 8, `Ostia (${scheme}): ${o.st} stazioni, ${o.score} passeggeri`);
  const pa = await cityShot('parigi', { scheme, secs: 240, name: `parigi-${scheme}` });
  check(pa.st >= 8, `Parigi (${scheme}): ${pa.st} stazioni, ${pa.score} passeggeri`);
  await cityShot('roma', { scheme, w: 874, h: 402, secs: 160, name: `roma-landscape-${scheme}` });
}
// premio della settimana (foto) e fine partita
{
  const after = async (page) => {
    await Q(page, (el) => { const s = el._metro.state(); s.choice = s.choice || ['line', 'car']; el._metro.gift(); });
    await sleep(300);
  };
  await cityShot('milano', { secs: 95, name: 'gift-light', after });
  await cityShot('milano', { scheme: 'dark', secs: 95, name: 'gift-dark', after });
  const over = (berry) => async (page) => {
    await Q(page, (el, berry) => { const s = el._metro.state(); s.score = berry ? HH.metro.goals(s)[0] + 5 : 40; s.choice = null; const o = s.st[s.st.length - 1]; for (let i = 0; i < 14; i++) o.w.push(i % 3); o.tm = HH.metro.OVER - 0.2; el._metro.speed(1); }, berry);
    await sleep(3200);
    const won = await page.$('#winDlg:not([hidden])') !== null, berries = await page.$$eval('.mt-ovg i.on', (x) => x.length).catch(() => -1);
    check(await page.$('.mt-over') !== null && !won && berries === (berry ? 1 : 0), `fine partita${berry ? ' con una fragolina presa' : ''}: finestra «Troppa folla» (fragoline ${berries}, nessuna vittoria)`);
  };
  await cityShot('torino', { secs: 120, name: 'gameover-light', after: over(false) });
  await cityShot('torino', { scheme: 'dark', secs: 120, name: 'gameover-dark', after: over(true) });
}
// ---------- 4. ripresa dal salvataggio + prestazioni su una partita avanzata ----------
{
  const { ctx, page } = await open({ store: { 'metro:seen': 1, 'metro:city': 'londra', 'metro:rec': { roma: { best: 300, stars: 1 }, ostia: { best: 300, stars: 1 }, milano: { best: 300, stars: 1 } } } });
  await openMetro(page);
  await page.addScriptTag({ content: botSrc });
  const t1 = await Q(page, (el) => { const s = el._metro.state(), bot = window.metroBot(HH); s.res.lines = 7; s.res.trains += 4; while (s.t < 560 && !s.over) { bot.act(s); el._metro.step(30); s.st.forEach((o) => { o.tm = 0; }); } if (s.choice) bot.act(s); el._metro.speed(2); el._metro.perfReset(); return { t: s.t, st: s.st.length, tr: s.tr.length, score: s.score, over: s.over }; });
  await sleep(4000);
  const pf = await Q(page, (el) => el._metro.info());
  check(pf.frame < 8, `prestazioni (Londra, ${t1.st} stazioni, ${pf.tr} treni, ×2): disegno ${pf.frame} ms per fotogramma (max ${pf.frameMax}), ${pf.frames} fotogrammi in 4 s`);
  await shot(page, 'late-londra');
  const before = await Q(page, (el) => JSON.stringify(el._metro.state()).length);
  await page.click('#gBack').catch(() => {});
  await sleep(1500);
  await page.evaluate(() => document.querySelector('[data-game="metro"]').click());
  await page.waitForFunction(() => document.querySelector('#board') && document.querySelector('#board')._metro && document.querySelector('#board')._metro.state());
  await sleep(600);
  const back = await Q(page, (el) => { const s = el._metro.state(); return { city: s.city, st: s.st.length, t: s.t }; });
  check(back.city === 'londra' && back.st >= t1.st, `ripresa: Londra riaperta a ${back.t.toFixed(0)} s con ${back.st} stazioni (salvataggio ${before} caratteri)`);
  // premio della settimana in sospeso nel salvataggio: riaprendo la finestra c'è, e scegliendo la partita riparte
  await Q(page, (el) => { const s = el._metro.state(); s.choice = ['line', 'car']; el._metro.speed(1); });
  await page.click('#gBack').catch(() => {});
  await sleep(1500);
  await page.evaluate(() => document.querySelector('[data-game="metro"]').click());
  await page.waitForFunction(() => document.querySelector('#board') && document.querySelector('#board')._metro && document.querySelector('#board')._metro.state());
  await sleep(800);
  const gift = await page.$('.mt-gift') !== null;
  const tg0 = await Q(page, (el) => el._metro.state().t);
  if (gift) await page.click('.mt-up');
  await sleep(1500);
  const tg1 = await Q(page, (el) => { const s = el._metro.state(); return s.choice ? -1 : s.t; });
  check(gift && tg1 > tg0, `ripresa con premio in sospeso: finestra del premio mostrata, poi la partita riparte (${tg0.toFixed(1)} → ${tg1.toFixed(1)} s)`);
  await ctx.close();
}
// ---------- 5. arabo (RTL) ----------
{
  const { ctx, page } = await open({ lang: 'ar', scheme: 'dark', store: { 'metro:seen': 1 } });
  await openMetro(page);
  await page.click('.mt-city');
  await sleep(300);
  await shot(page, 'cities-ar');
  await ctx.close();
}
// ---------- 6. foglio con le mappe di tutte le città ----------
if (SHOTS) {
  const { ctx, page } = await open({ w: 1400, h: 1200, store: { 'metro:seen': 1 } });
  await openMetro(page);
  const ids = await page.evaluate(() => HH.metroGeo.CITIES.map((c) => c.id));
  for (const id of ids) await page.evaluate((f) => HH.loadFile(f), `src/games/metro-city-${id}.js`);
  await page.evaluate(() => {
    const host = document.createElement('div');
    host.id = 'sheet';
    host.style.cssText = 'position:fixed;inset:0;z-index:99999;background:var(--bg);display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:6px;overflow:auto';
    document.body.appendChild(host);
    const wrap = document.querySelector('.mt-wrap'), cs = getComputedStyle(wrap), C = {};
    ['bg', 'land', 'land-2', 'hill', 'park', 'water', 'canal', 'shore', 'bridge'].forEach((t) => { C[t] = cs.getPropertyValue('--mt-' + t).trim(); });
    for (const c of HH.metroGeo.CITIES) {
      const D = HH.metroCities[c.id], box = document.createElement('figure');
      box.style.cssText = 'margin:0;font:700 13px sans-serif;color:var(--ink)';
      const cv = document.createElement('canvas'), k = 270 / D.W;
      cv.width = 270 * 2; cv.height = Math.round(D.H * k) * 2; cv.style.width = '270px';
      const g = cv.getContext('2d'); g.scale(2, 2);
      HH.metroDraw.ground(g, { k, ox: 0, oy: 0, W: 270, H: D.H * k }, D, C);
      g.fillStyle = 'rgba(0,0,0,.55)';
      for (const d of D.d) { g.beginPath(); g.arc(d[1] * k, d[2] * k, 1.6, 0, 7); g.fill(); }
      box.appendChild(cv);
      const cap = document.createElement('figcaption'); cap.textContent = `${HH.i18n.t('mt_c_' + c.id)} · ${c.goals.join('/')}`; box.appendChild(cap);
      host.appendChild(box);
    }
  });
  await sleep(300);
  await page.screenshot({ path: `${SHOTS}/contact-sheet.png`, fullPage: false });
  await ctx.close();
}

check(errors.length === 0, `nessun errore in console${errors.length ? ': ' + errors.slice(0, 5).join(' | ') : ''}`);
await browser.close();
process.exit(fails ? 1 : 0);
