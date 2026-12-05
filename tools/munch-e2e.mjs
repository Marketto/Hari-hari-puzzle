// Prova reale di Hari Merenda in Chromium (Playwright):
//   node tools/serve.mjs 5283 &  node tools/munch-e2e.mjs [--port 5283] [--shots DIR]
// - presentazione del livello e "Gioca" con un tocco vero; levetta, sguardo e lancio con tocchi veri (CDP), anche a
//   due dita insieme (levetta + lancio); il lancio sveglia e sfama un animale;
// - una foto per livello (1–8, un tema ciascuno) in orizzontale e in verticale, chiaro e scuro;
// - animali e boss 3D da vicino (fronte, tre quarti, profilo) e mentre dormono; gallerie; occlusione dietro un muro;
// - boss sveglio e poi addormentato (Zzz), uscita, fine livello con i contatori e vittoria dell'app;
// - verticale (comandi sotto la vista), tema scuro, arabo (pannelli da destra a sinistra), mappa automatica;
// - ripresa dopo la chiusura (stesso livello e posizione, in pausa); pausa automatica nascondendo la pagina;
// - fotogrammi al secondo con boss e 10 animali in vista, anche con la CPU rallentata 4× (telefono di fascia media), e
//   tempo di disegno; nessun errore in console.
import fs from 'node:fs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PORT = +arg('port', 5280), SHOTS = arg('shots', '');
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

async function open({ w = 844, h = 390, scheme = 'light', lang = 'it', level = 1, store = {}, dsf = 2 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, colorScheme: scheme, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(([lg, lv, st]) => {
    if (sessionStorage.getItem('mu-init')) return;
    sessionStorage.setItem('mu-init', '1');
    localStorage.setItem('harihari:tut:munch', '1');
    localStorage.setItem('harihari:lang', JSON.stringify(lg));
    localStorage.setItem('harihari:legal', JSON.stringify({ v: 999, at: Date.now() }));
    localStorage.setItem('harihari:wizard', JSON.stringify({ v: '999' }));
    localStorage.setItem('harihari:anConsent', 'false');
    localStorage.setItem('harihari:prog:munch', JSON.stringify({ level: lv, wins: 0, total: 0, stars: 0, best: 0 }));
    for (const [k, v] of Object.entries(st)) localStorage.setItem('harihari:' + k, JSON.stringify(v));
  }, [lang, level, store]);
  await page.goto(URL);
  await page.waitForFunction(() => window.HH && HH.catalog);
  await sleep(300);
  return { ctx, page };
}
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); };
const Q = (page, fn, a) => page.evaluate(([src, x]) => new Function('B', 'x', 'return (' + src + ')(B, x)')(document.querySelector('#board'), x), [fn.toString(), a]);
async function openMunch(page) {
  await page.click('[data-game="munch"]');
  await page.waitForFunction(() => { const b = document.querySelector('#board'); return b && b._munch && b._munch.state(); }, null, { timeout: 15000 });
  await sleep(400);
  const veil = await page.$('#fsVeil:not([hidden]), .fs-veil:not([hidden])');
  if (veil) { await veil.click().catch(() => {}); await sleep(300); }
}
// tocchi veri (CDP): ogni dito con il suo id
async function touch(page, type, pts) {
  const cdp = page._cdp || (page._cdp = await page.context().newCDPSession(page));
  await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id, radiusX: 6, radiusY: 6, force: 1 })) });
}
async function tap(page, x, y) { await touch(page, 'touchStart', [[x, y, 1]]); await sleep(60); await touch(page, 'touchEnd', []); await sleep(80); }
const center = (page, sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
// porta Hari in un punto (x, y, angolo) e fa una foto ferma (pausa senza pannello)
// (post: script dopo il passo, per rimettere pose e angoli scelti dalla foto)
async function view(page, x, y, a, name, setup, post) {
  await Q(page, (B, [x, y, a, setup, post]) => {
    const M = B._munch, s = M.state();
    if (setup) new Function('s', 'MU', setup)(s, HH.munch);
    s.p.x = x; s.p.y = y; s.p.a = a; s.p.z = HH.munch.floorUnder(s, M.map(), x, y, 0.22); s.p.vx = s.p.vy = 0;
    const keep = s.mobs.map((m) => [m.x, m.y, m.a, m.st, m.z]);
    HH.munch.step(s, 1 / 60, {});                       // aggiorna mappa vista, porte vicine
    if (post) s.mobs.forEach((m, i) => { if (keep[i]) { [m.x, m.y, m.a, m.st, m.z] = keep[i]; } });
    M.pause(); document.querySelector('.mu-pause').hidden = true; M.frame();
  }, [x, y, a, setup || '', post || '']);
  await sleep(150);
  await shot(page, name);
  await Q(page, (B) => { B._munch.resume(); });
}

/* ---------- 1. orizzontale, chiaro: presentazione, tocchi veri, lancio ---------- */
{
  const { ctx, page } = await open({});
  await openMunch(page);
  const intro = await page.$('.mu-intro:not([hidden])');
  check(!!intro, 'presentazione del livello con animali nuovi, boss e difficoltà');
  check(await page.$$eval('.mu-friend', (e) => e.length) === 3, 'tre schede: coniglietto, scoiattolo, Orsone');
  await shot(page, 'intro-land');
  const [gx, gy] = await center(page, '.mu-go');
  await tap(page, gx, gy);
  await sleep(300);
  check(await page.$('.mu-intro[hidden]') !== null, 'tocco su "Gioca": si parte');
  const s0 = await Q(page, (B) => { const s = B._munch.state(); return { x: s.p.x, y: s.p.y, a: s.p.a }; });
  // levetta: dito a sinistra che trascina in su (avanti)
  const vb = await page.evaluate(() => { const r = document.querySelector('.mu-wrap').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
  const jx = vb[0] + vb[2] * 0.15, jy = vb[1] + vb[3] * 0.75;
  await touch(page, 'touchStart', [[jx, jy, 1]]);
  for (let k = 1; k <= 6; k++) { await touch(page, 'touchMove', [[jx + k * 2, jy - k * 9, 1]]); await sleep(30); }
  await sleep(700);
  await touch(page, 'touchEnd', []);
  const s1 = await Q(page, (B) => { const s = B._munch.state(); return { x: s.p.x, y: s.p.y, a: s.p.a }; });
  check(Math.hypot(s1.x - s0.x, s1.y - s0.y) > 0.8, `levetta: Hari cammina (${Math.hypot(s1.x - s0.x, s1.y - s0.y).toFixed(2)} caselle)`);
  // sguardo: trascina a destra
  const lx = vb[0] + vb[2] * 0.6, ly = vb[1] + vb[3] * 0.45;
  await touch(page, 'touchStart', [[lx, ly, 2]]);
  for (let k = 1; k <= 8; k++) { await touch(page, 'touchMove', [[lx + k * 12, ly, 2]]); await sleep(25); }
  await touch(page, 'touchEnd', []);
  await sleep(100);
  const s2 = await Q(page, (B) => B._munch.state().p.a);
  check(Math.abs(s2 - s1.a) > 0.3, `trascinamento a destra: Hari si gira (${(s2 - s1.a).toFixed(2)} rad)`);
  // due dita: levetta + pulsante lancia insieme
  const [fx, fy] = await center(page, '.mu-fire');
  const m0 = await Q(page, (B) => B._munch.state().moves);
  await touch(page, 'touchStart', [[jx, jy, 3]]);
  await touch(page, 'touchStart', [[jx, jy, 3], [fx, fy, 4]]);
  for (let k = 1; k <= 4; k++) { await touch(page, 'touchMove', [[jx, jy + k * 6, 3], [fx, fy, 4]]); await sleep(60); }
  await sleep(500);
  await touch(page, 'touchEnd', []);
  const m1 = await Q(page, (B) => B._munch.state().moves);
  check(m1 > m0, `lancio col pulsante grande mentre si cammina (${m1 - m0} lanci)`);
  // un coniglietto davanti: lo si sfama col tocco
  const fed = await Q(page, (B) => {
    const s = B._munch.state(), m = s.mobs.find((x) => x.k === 'bunny');
    s.p.x = m.x - 2.2; s.p.y = m.y; s.p.a = 0; s.p.z = HH.munch.floorUnder(s, B._munch.map(), s.p.x, s.p.y, 0.2); m.st = 'chase'; m.cd = 5;
    return m.hunger;
  });
  for (let k = 0; k < 4; k++) { await tap(page, fx, fy); await sleep(420); }
  await sleep(500);
  const bun = await Q(page, (B) => { const m = B._munch.state().mobs.find((x) => x.k === 'bunny'); return { fed: m.fed, st: m.st }; });
  check(bun.fed > 0, `il coniglietto mangia (sazietà ${bun.fed}/${fed}, stato ${bun.st})`);
  await sleep(1500);
  await shot(page, 'bunny-fed');
  // mappa automatica
  const [mx, my] = await center(page, '.mu-mapb');
  await tap(page, mx, my);
  await sleep(250);
  await shot(page, 'automap');
  await tap(page, mx, my);
  await ctx.close();
}

/* ---------- 2. una foto per livello (punti scelti) per tema, orizzontale e verticale, chiaro e scuro ---------- */
const VIEWS = {
  1: [14.5, 9.5, -0.35], 2: [15.5, 8.5, -0.1], 3: [24.5, 9.5, -0.15], 4: [17.5, 6.5, 0.05], 5: [4.5, 6.5, 0.05], 6: [23.5, 27.5, -0.05], 7: [4.5, 6.5, -0.1], 8: [9.5, 31.5, -1.2],
};
const wake = "s.mobs.forEach((m) => { if (!m.boss && m.st === 'idle') { m.st = 'chase'; } })";
for (const scheme of ['light', 'dark']) {
  for (let lv = 1; lv <= 8; lv++) {
    let name = '', q = null;
    for (const [w, h, tag] of [[844, 390, 'land'], [402, 874, 'port']]) {
      const { ctx, page } = await open({ level: lv, scheme, w, h });
      await openMunch(page);
      name = await page.$eval('.mu-intro h3', (e) => e.textContent);
      await Q(page, (B) => B._munch.go());
      await sleep(200);
      const [x, y, a] = VIEWS[lv];
      await view(page, x, y, a, `level-${lv}-${tag}-${scheme}`, wake);
      if (tag === 'land') q = await Q(page, (B) => B._munch.quality());
      await ctx.close();
    }
    check(true, `livello ${lv} «${name}» (${scheme}): foto in orizzontale (${q.w}×${q.h}) e in verticale`);
  }
}

/* ---------- 2b. animali e boss da vicino: fronte, tre quarti, profilo; poi mentre dormono ----------
 * nell'arena del livello 1 (spaziosa), un animale alla volta davanti a Hari, fermo (pausa) */
{
  const { ctx, page } = await open({ level: 1 });
  await openMunch(page);
  await Q(page, (B) => B._munch.go());
  // la risoluzione interna si adatta (sale se il disegno è veloce) prima delle foto
  await Q(page, (B) => { const s = B._munch.state(); s.mobs.forEach((m) => { m.st = 'sleep'; }); s.p.e = 1e9; });
  await sleep(1800);
  const kinds = Object.keys(await page.evaluate(() => HH.munch.KINDS)), bosses = Object.keys(await page.evaluate(() => HH.munch.BOSSES));
  const one = (k, boss, a, st) => `
    s.mobs = []; s.boss = -1; s.bossAwake = 1; s.blobs = []; s.shots = [];
    s.t = 1; const K = ${boss ? 'MU.BOSSES' : 'MU.KINDS'}['${k}'], x = 37.5, y = 20.5;
    s.mobs.push({ k: '${k}', boss: ${boss ? 1 : 0}, x, y, z: '${st}' === 'sleep' ? 0 : (K.fly ? K.fly * 0.6 : 0), hx: x, hy: y, a: ${a}, fed: '${st}' === 'sleep' ? K.hunger : K.hunger * 0.4, hunger: K.hunger, st: '${st}', t: '${st}' === 'up' ? 1 : 0, cd: 9, slow: 0, eat: 0, vx: 1, vy: 0, ph: 0, pi: 0, act: 9, minion: 0, vis: 1 });`;
  const dist = async (k, boss) => page.evaluate(([k, boss]) => { const m = HH.munchModels.get(k, boss); return boss ? m.hgt * 1.15 + 1.2 : Math.max(1.05, m.hgt * 1.3 + 0.55); }, [k, boss]);
  for (const [k, boss] of [...kinds.map((k) => [k, false]), ...bosses.map((k) => [k, true])]) {
    const D = await dist(k, boss);
    for (const [ang, tag] of [[Math.PI, 'front'], [Math.PI + 0.75, 'threequarter'], [Math.PI / 2, 'profile']]) {
      await view(page, 37.5 - D, 20.5, 0.3, `close-${boss ? 'boss' : 'animal'}-${k}-${tag}`, one(k, boss, ang, k === 'panda' ? 'sit' : k === 'mole' ? 'up' : 'chase'), 1);
    }
    await view(page, 37.5 - D, 20.5, 0.3, `sleep-${boss ? 'boss' : 'animal'}-${k}`, one(k, boss, Math.PI + 0.5, 'sleep'), 1);
  }
  check(true, `foto ravvicinate: ${kinds.length} animali e ${bosses.length} boss × 3 angolazioni, e mentre dormono`);
  // tutti insieme nell'arena (contatto visivo d'insieme): animali in fila, poi i boss a due a due
  const lay = (list, boss, st) => `
    s.mobs = []; s.boss = -1; s.bossAwake = 1;
    ${JSON.stringify(list)}.forEach((k, i) => {
      const x = 32.6 + (i % ${boss ? 2 : 7}) * ${boss ? 6 : 1.75}, y = ${boss ? 18.5 : 19.5};
      const K = ${boss ? 'MU.BOSSES' : 'MU.KINDS'}[k];
      s.mobs.push({ k, boss: ${boss ? 1 : 0}, x, y, z: K.fly ? 0.5 : 0, hx: x, hy: y, a: Math.PI / 2 + 0.4, fed: K.hunger * 0.4, hunger: K.hunger, st: '${st}', t: 0, cd: 9, slow: 0, eat: 0, vx: 0, vy: 0, ph: 0, pi: 0, act: 9, minion: 0, vis: 1 });
    });`;
  await view(page, 37.8, 24.6, -Math.PI / 2, 'animals-1', lay(kinds.slice(0, 7), false, 'chase'), 1);
  await view(page, 37.8, 24.6, -Math.PI / 2, 'animals-2', lay(kinds.slice(7), false, 'chase'), 1);
  await view(page, 37.8, 24.6, -Math.PI / 2, 'animals-asleep', lay(kinds.slice(0, 7), false, 'sleep'), 1);
  for (let i = 0; i < bosses.length; i += 2) await view(page, 37.8, 25.4, -Math.PI / 2, `bosses-${i / 2 + 1}`, lay(bosses.slice(i, i + 2), true, 'chase'), 1);
  // occlusione: dalla terrazza, attraverso la finestra sull'arena (davanzale e architrave), un orsetto e un coniglio
  // dietro il muro: si vedono tagliati pixel per pixel dal davanzale, dall'architrave e dal bordo del muro
  await view(page, 37.6, 11.3, Math.PI / 2, 'occlusion-window', "s.boss = -1; s.mobs = [['bearcub', 36.6, 15.2], ['bunny', 39.6, 14.6]].map(([k, x, y]) => ({ k, boss: 0, x, y, z: 0, hx: x, hy: y, a: -Math.PI / 2, fed: 1, hunger: 9, st: 'chase', t: 0, cd: 9, slow: 0, eat: 0, vx: 0, vy: 0, ph: 0, pi: 0, act: 9, minion: 0, vis: 1 }));", 1);
  await ctx.close();
}

/* ---------- 3. boss: sveglio, sfamato, addormentato; uscita e vittoria ---------- */
{
  const { ctx, page } = await open({ level: 1 });
  await openMunch(page);
  await Q(page, (B) => B._munch.go());
  await Q(page, (B) => {
    const s = B._munch.state(), b = s.mobs[s.boss];
    s.mobs.forEach((m) => { if (!m.boss) { m.st = 'sleep'; m.fed = m.hunger; } });
    s.slept = s.total - 1;
    s.p.keys = 'r'; s.p.x = b.x; s.p.y = b.y + 2.8; s.p.a = -Math.PI / 2; s.p.e = 100;
    s.p.has[1] = 1; s.p.ammo.candy = 40; s.p.w = 1;
  });
  await sleep(700);
  const awake = await Q(page, (B) => B._munch.state().bossAwake);
  check(awake === 1, 'entrando nell\'arena Orsone si sveglia (barra della fame del boss)');
  check(await page.$('.mu-boss:not([hidden])') !== null, 'barra del boss visibile');
  await shot(page, 'boss-awake');
  const [fx, fy] = await center(page, '.mu-fire');
  await Q(page, (B) => { const s = B._munch.state(), b = s.mobs[s.boss]; b.fed = b.hunger - 5; });
  for (let k = 0; k < 14; k++) {
    await Q(page, (B) => { const s = B._munch.state(), b = s.mobs[s.boss]; s.p.a = Math.atan2(b.y - s.p.y, b.x - s.p.x); s.p.e = 100; });
    await tap(page, fx, fy);
    await sleep(350);
    if (await Q(page, (B) => { const s = B._munch.state(); return s.mobs[s.boss].st === 'sleep'; })) break;
  }
  await sleep(1600);
  const b = await Q(page, (B) => { const s = B._munch.state(), b = s.mobs[s.boss]; return { st: b.st, fed: b.fed, hunger: b.hunger, exit: s.exitOpen }; });
  check(b.st === 'sleep' && b.fed >= b.hunger && b.exit === 1, `Orsone sazio si addormenta (${b.fed}/${b.hunger}) e l'uscita si apre`);
  await Q(page, (B) => { const s = B._munch.state(), b = s.mobs[s.boss]; s.p.x = b.x + 1.6; s.p.y = b.y + 1.6; s.p.a = Math.atan2(b.y - s.p.y, b.x - s.p.x) ; });
  await sleep(1300);
  await shot(page, 'boss-asleep');
  // all'uscita: fine livello
  await Q(page, (B) => { const s = B._munch.state(), M = B._munch.map(); s.p.x = (M.exit % M.W) + 0.5; s.p.y = ((M.exit / M.W) | 0) - 0.5; s.p.a = Math.PI / 2; });
  await sleep(900);
  await Q(page, (B) => { const s = B._munch.state(), M = B._munch.map(); s.p.x = (M.exit % M.W) + 0.5; s.p.y = ((M.exit / M.W) | 0) + 0.5; s.p.a = -Math.PI / 2; });
  await sleep(500);
  check(await page.$('.mu-done:not([hidden])') !== null, 'pannello di fine livello (addormentati, segreti, tempo, pisolini)');
  await shot(page, 'level-done');
  await page.waitForSelector('#winDlg:not([hidden])', { timeout: 5000 }).catch(() => {});
  check(await page.$('#winDlg:not([hidden])') !== null, 'vittoria dell\'app con le fragoline');
  await shot(page, 'win');
  await ctx.close();
}

/* ---------- 4. verticale, scuro, arabo; ripresa dopo la chiusura; pausa automatica ---------- */
{
  const { ctx, page } = await open({ w: 402, h: 874, scheme: 'dark', lang: 'ar', level: 3 });
  await openMunch(page);
  await shot(page, 'intro-port-ar-dark');
  const dir = await page.$eval('.mu-intro .mu-card', (e) => getComputedStyle(e).direction);
  check(dir === 'rtl', `arabo: pannello da destra a sinistra (${dir})`);
  const [gx, gy] = await center(page, '.mu-go');
  await tap(page, gx, gy);
  await sleep(300);
  check(await page.$eval('.mu-wrap', (e) => e.classList.contains('port')), 'verticale: vista sopra e comandi sotto');
  await view(page, 11.5, 5.5, 0, 'port-ar-dark', "s.mobs.forEach((m) => { if (!m.boss && m.st === 'idle') m.st = 'chase'; })");
  // comandi nel riquadro sotto: levetta vera
  const pad = await page.evaluate(() => { const r = document.querySelector('.mu-pad').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
  const p0 = await Q(page, (B) => { const s = B._munch.state(); s.p.x = 2.5; s.p.y = 5.5; s.p.a = 0; s.mobs.forEach((m) => { m.st = 'sleep'; }); return s.p.x; });
  const jx = pad[0] + pad[2] * 0.22, jy = pad[1] + pad[3] * 0.5;
  await touch(page, 'touchStart', [[jx, jy, 1]]);
  for (let k = 1; k <= 6; k++) { await touch(page, 'touchMove', [[jx, jy - k * 9, 1]]); await sleep(30); }
  await sleep(600);
  await touch(page, 'touchEnd', []);
  const p1 = await Q(page, (B) => B._munch.state().p.x);
  check(p1 - p0 > 0.6, `verticale: la levetta nel riquadro dei comandi muove Hari (${(p1 - p0).toFixed(2)})`);
  await Q(page, (B) => B._munch.pause());
  await sleep(150);
  await shot(page, 'pause-port-ar-dark');
  await Q(page, (B) => B._munch.resume());
  // ripresa: si esce e si rientra
  const before = await Q(page, (B) => { const s = B._munch.state(); return { lv: s.level, x: s.p.x, y: s.p.y }; });
  await page.click('#gFsExit').catch(async () => { await page.click('#gBack'); });
  await sleep(600);
  await page.click('[data-game="munch"]');
  await page.waitForFunction(() => { const b = document.querySelector('#board'); return b && b._munch && b._munch.state(); });
  await sleep(500);
  const after = await Q(page, (B) => { const s = B._munch.state(); return { lv: s.level, x: s.p.x, y: s.p.y }; });
  check(after.lv === before.lv && Math.abs(after.x - before.x) < 0.3 && Math.abs(after.y - before.y) < 0.3, `ripresa dopo la chiusura: livello ${after.lv}, posizione ${after.x.toFixed(1)},${after.y.toFixed(1)}`);
  check(await page.$('.mu-pause:not([hidden])') !== null, 'la partita ripresa parte in pausa');
  await shot(page, 'resume-port');
  // pausa automatica: pagina nascosta
  await Q(page, (B) => B._munch.resume());
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await sleep(150);
  check(await page.$('.mu-pause:not([hidden])') !== null, 'pagina nascosta: pausa automatica');
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  await ctx.close();
}

/* ---------- 5. prestazioni ----------
 * Scena pesante: arena del livello 1 con il boss sveglio e 10 animali svegli che si muovono, tutti in vista. fps senza
 * rallentamento (densità 1) e, con la CPU rallentata 4× (telefono di fascia media), il tempo del NOSTRO fotogramma
 * (mondo + modelli 3D + sopra-disegno) e la risoluzione interna scelta. In Chromium headless la composizione è software
 * e da sola limita gli fps (~11 fps a densità 2 anche con Hari Taxi): su un telefono vero la compone la GPU. */
const fpsOf = (page) => page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); })(); }));
for (const [w, h, name] of [[844, 390, 'orizzontale'], [402, 874, 'verticale']]) {
  const { ctx, page } = await open({ w, h, level: 1, dsf: 1 });
  await openMunch(page);
  await Q(page, (B) => B._munch.go());
  await Q(page, (B) => {
    const s = B._munch.state(), b = s.mobs[s.boss], kinds = ['bunny', 'squirrel', 'bearcub', 'raccoon', 'owl', 'fox', 'goat', 'penguin', 'bee', 'hamster'];
    s.mobs = [b]; s.boss = 0; s.bossAwake = 1; b.st = 'chase'; b.x = 38.5; b.y = 17.5;
    kinds.forEach((k, i) => { const K = HH.munch.KINDS[k], x = 32.5 + (i % 5) * 2.4, y = 20 + Math.floor(i / 5) * 2.2; s.mobs.push({ k, boss: 0, x, y, z: K.fly || 0, hx: x, hy: y, a: 0, fed: 0, hunger: 999, st: k === 'hamster' ? 'roll' : 'chase', t: 0, cd: 0, slow: 0, eat: 0, vx: 1, vy: 0.2, ph: 0, pi: 0, act: 2, minion: 0, vis: 1 }); });
    s.p.x = 38; s.p.y = 25.5; s.p.a = -Math.PI / 2; s.p.e = 1e9;
  });
  await sleep(2500);
  const fps = await fpsOf(page);
  const q0 = await Q(page, (B) => B._munch.quality());
  const vis = await Q(page, (B) => B._munch.state().mobs.length);
  await shot(page, `perf-${name}`);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await sleep(3500);                                    // la risoluzione interna si adatta
  const fps4 = await fpsOf(page);
  const q = await Q(page, (B) => B._munch.quality());
  check(fps > 30 && q0.ms < 10 && q.ms < 28, `${name}, boss + ${vis - 1} animali in vista: ${fps.toFixed(0)} fps (fotogramma ${q0.ms.toFixed(1)} ms, modelli 3D ${q0.models.toFixed(1)} ms, a ${q0.w}×${q0.h}); CPU 4× più lenta: fotogramma ${q.ms.toFixed(1)} ms (modelli ${q.models.toFixed(1)} ms) a ${q.w}×${q.h} (${fps4.toFixed(0)} fps col compositore software)`);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await ctx.close();
}

check(errors.length === 0, `nessun errore in console${errors.length ? ': ' + errors.slice(0, 5).join(' | ') : ''}`);
await browser.close();
console.log(fails ? `\n${fails} controlli falliti` : '\ntutto ok');
process.exit(fails ? 1 : 0);
