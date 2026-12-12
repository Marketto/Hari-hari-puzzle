// Prova reale di Hari Calcio Manager in Chromium (Playwright):
//   node tools/serve.mjs 5286 &  node tools/fm-e2e.mjs [--port 5286] [--shots DIR]
// - carriera nuova in seconda divisione, scambio titolare ↔ riserva con due tocchi, modulo 4-3-3, un acquisto;
// - una giornata con "Risultato immediato", una con "Guarda" (pausa, un cambio, ripresa dopo il ricaricamento a metà
//   partita, poi più veloce fino al fischio finale) e una con "Gioca" con tocchi veri (CDP: levetta + Tiro) fino a un gol;
// - il resto della stagione col risultato immediato: promozioni e retrocessioni, vittoria dell'app, stagione 2;
// - viste in orizzontale e verticale, chiaro e scuro, arabo; fotogrammi al secondo e tempo di disegno anche con la CPU
//   rallentata 4× (telefono di fascia media); nessun errore in console;
// - regole: fuorigioco in Guarda (bandierina del guardalinee), rigore in Guarda, lotteria dei rigori in Guarda, rigore da
//   tirare (levetta + Tiro con tocchi veri) e da parare (pulsante del tuffo) in Gioca, in verticale e orizzontale,
//   chiaro e scuro.
import fs from 'node:fs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PORT = +arg('port', 5286), SHOTS = arg('shots', ''), ONLY = arg('only', '');   // --only rules: solo fuorigioco e rigori
const URL = `http://localhost:${PORT}/`;
let pw;
for (const m of ['playwright', process.env.PLAYWRIGHT_MODULE, '/opt/npm-tools/node_modules/playwright/index.mjs']) {
  if (!m) continue;
  try { pw = await import(m); break; } catch (e) { /* prossimo */ }
}
if (!pw) { console.error('Playwright non trovato (npm i -D playwright, oppure PLAYWRIGHT_MODULE=…)'); process.exit(2); }
const { chromium } = pw;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const W = 390, H = 844;
let bad = 0;
const ok = (c, msg) => { console.log(`${c ? '✔' : '✘'} ${msg}`); if (!c) bad++; };
const b = await chromium.launch();
if (ONLY !== 'rules') {
const ctx = await b.newContext({ viewport:{width:W,height:H}, deviceScaleFactor:2, hasTouch:true, isMobile:true });
const page = await ctx.newPage();
const errs=[]; page.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); }); page.on('pageerror', e=>errs.push(String(e)));
const shot = (n) => (SHOTS ? page.screenshot({ path: `${SHOTS}/fm-${n}.png` }) : null);
const wait = (ms) => page.waitForTimeout(ms);
const st = () => page.evaluate(() => { const s = document.querySelector('#board')._fm.state(); return s && { slot: s.slot, phase: s.phase, cash: s.cash, live: !!s.live, me: s.me, season: s.season, xi: s.teams[s.me].xi.slice(), bench: s.teams[s.me].bench.slice(), sq: Object.values(s.pl).filter(p=>p.tm===s.me).length }; });
await page.goto(URL);
await page.evaluate(()=>{ for (const [k, v] of Object.entries({ 'tut:fm': 1, lang: 'it', anConsent: false, legal: { v: 999, at: 1 }, wizard: { v: '999' } })) localStorage.setItem('harihari:' + k, JSON.stringify(v)); });
await page.goto(URL);
await wait(600);
await page.tap('.card[data-game="fm"]');
await wait(2500);
// 1. carriera: seconda divisione (per vedere la promozione), squadra forte
await page.tap('[data-act="pick"][data-id="8"]');
await wait(400);
// 2. formazione: scambio titolare (posto 9) ↔ primo in panchina, modulo 4-3-3
await page.tap('[data-act="tab"][data-id="squad"]'); await wait(300);
const before = await st();
await page.tap('.fm-slot[data-id="9"]'); await wait(200);
await page.locator('.fm-pl[data-id="11"]').scrollIntoViewIfNeeded(); await page.tap('.fm-pl[data-act="slot"][data-id="11"]'); await wait(300);
const after = await st();
ok(after.xi[9] === before.bench[0] && after.bench[0] === before.xi[9], 'formazione: titolare e riserva scambiati con due tocchi');
await page.evaluate(()=>document.querySelector('.fm-body').scrollTop=0); await shot('1-squad');
await page.tap('[data-act="tab"][data-id="tactic"]'); await wait(300);
await page.tap('[data-act="form"][data-id="4-3-3"]'); await wait(300);
await page.tap('[data-act="tab"][data-id="squad"]'); await wait(300);
await shot('2-formation433');
// 3. acquisto
await page.tap('[data-act="tab"][data-id="market"]'); await wait(300);
const c0 = (await st()).cash, n0 = (await st()).sq;
await page.tap('[data-act="buy"]:not([disabled])'); await wait(400);
const c1 = (await st()).cash, n1 = (await st()).sq;
ok(c1 < c0 && n1 === n0 + 1, `acquisto: cassa ${c0} → ${c1}, rosa ${n0} → ${n1}`);
await shot('3-market');
// 4. Risultato immediato
await page.tap('[data-act="tab"][data-id="match"]'); await wait(300);
await page.tap('[data-act="go"][data-id="quick"]'); await wait(1500);
ok((await st()).slot === 1, 'giornata 1 col risultato immediato');
await shot('4-after-quick');
// 5. Guarda: un po' a ×1, pausa con cambio, poi più veloce fino alla fine
await page.tap('[data-act="go"][data-id="watch"]'); await wait(5000);
await shot('5-watch');
await page.tap('.fm-pz'); await wait(400);
await shot('6-pause');
await page.tap('[data-act="out"]'); await wait(200);
await page.tap('[data-act="in"]'); await wait(300);
const subs = await page.evaluate(()=>{ const m=document.querySelector('#board')._fm.m(); return m.subs; });
ok(subs[(await page.evaluate(() => document.querySelector('#board')._fm.m().hum < 0 ? document.querySelector('#board')._fm.state().live.side : 0))] === 1, 'un cambio fatto nella pausa');
await shot('7-sub');
await page.tap('[data-act="resume"]'); await wait(300);
// fps del modo Guarda (rAF della pagina, 6 s, senza interrogazioni)
const fps = await page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 6000) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); }; requestAnimationFrame(f); }));
console.log(`  fotogrammi al secondo in Guarda (senza GPU): ${fps.toFixed(1)}`);
// ripresa dopo il ricaricamento a metà partita
const mBefore = await page.evaluate(()=>{ const m=document.querySelector('#board')._fm.m(); return { t: m.t, half: m.half, sc: m.sc.slice() }; });
await page.reload(); await wait(2500);
await page.mouse.click(5, 400).catch(()=>{}); await wait(800);
const mAfter = await page.evaluate(()=>{ const e=document.querySelector('#board'); const m=e && e._fm && e._fm.m && e._fm.m(); return m && { t: m.t, half: m.half, sc: m.sc.slice() }; });
ok(mAfter && mAfter.half === mBefore.half && Math.abs(mAfter.t - mBefore.t) < 6 && mAfter.sc.join() === mBefore.sc.join(), `ripresa dopo il ricaricamento a metà partita (${mBefore.t.toFixed(1)} s → ${mAfter && mAfter.t.toFixed(1)} s)`);
await shot('8-resumed');
await page.evaluate(()=>{ document.querySelector('#board')._fm.speed(12); document.querySelector('#board')._fm.resume(); });
await page.waitForFunction(()=>{ const m=document.querySelector('#board')._fm.m(); return m.ph==='end'; }, null, { timeout: 120000 });
await wait(1600);
await shot('9-fulltime');
await page.tap('[data-act="fin"]'); await wait(800);
ok((await st()).slot === 2, 'giornata 2 guardata fino alla fine');
// 6. Gioca: tocchi veri, almeno un gol
await page.tap('[data-act="go"][data-id="play"]'); await wait(1500);
const cdp = await ctx.newCDPSession(page);
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x,y,id])=>({x,y,id,radiusX:5,radiusY:5,force:1})) });
const bb = await page.locator('.fm-bb').boundingBox();
const B=[bb.x+bb.width/2, bb.y+bb.height/2], J=[100, H-170];
let joy=false, sd=0, goals=0; const t0=Date.now();
while (Date.now()-t0 < 150000 && goals < 1) {
  const s = await page.evaluate(()=>{ const m=document.querySelector('#board')._fm.m(); const p=m.act>=0?m.pl[m.act]:null; const pt=document.querySelector('#board')._fm.pitch();
    return { ph:m.ph, sc:m.sc, side:m.hum, act:m.act, own:m.b.own, bx:m.b.x, by:m.b.y, px:p&&p.x, py:p&&p.y, dir:m.tm[m.hum].dir, port: pt.port }; });
  if (s.ph==='end') break;
  if (s.act<0 || s.px==null) { await wait(50); continue; }
  const has=s.own===s.act, gx=s.dir>0?105:0;
  let wx = has ? gx-s.px : s.bx-s.px, wy = has ? 34-s.py : s.by-s.py; const d=Math.hypot(wx,wy)||1; wx/=d; wy/=d;
  const [sx,sy] = s.port ? [wy,-wx] : [wx,wy];
  const pts=[[J[0]+sx*45, J[1]+sy*45, 1]];
  if (!joy) { await touch('touchStart', [[J[0],J[1],1]]); joy=true; }
  if (has && Math.abs(gx-s.px) < 24 && !sd) { sd=Date.now(); await touch('touchStart', pts.concat([[B[0],B[1],2]])); }
  else if (sd && Date.now()-sd > 260) { await touch('touchEnd', [[B[0],B[1],2]]); sd=0; await touch('touchMove', pts); }
  else await touch('touchMove', sd ? pts.concat([[B[0],B[1],2]]) : pts);
  if (s.sc[s.side] > goals) { goals = s.sc[s.side]; await shot('10-play-goal'); }
  await wait(40);
}
await touch('touchEnd', []).catch((e)=>console.log('touchEnd', e.message));
ok(goals >= 1, `gol con levetta e Tiro (tocchi veri) in ${((Date.now()-t0)/1000).toFixed(0)} s`);
const fps2 = await page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 5000) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); }; requestAnimationFrame(f); }));
console.log(`  fotogrammi al secondo in Gioca (senza GPU): ${fps2.toFixed(1)}`);
await page.evaluate(()=>{ document.querySelector('#board')._fm.speed(12); });
await page.waitForFunction(()=>{ const m=document.querySelector('#board')._fm.m(); return m.ph==='end'; }, null, { timeout: 120000 });
await wait(1600);
await shot('10b-play-end');
await page.tap('[data-act="fin"]').catch(async (e) => { console.log('fin fallito', e.message.slice(0, 80)); });
await wait(800);
await shot('10c-after-play');
ok((await st()).slot === 3, 'giornata 3 giocata');
// 7. resto della stagione con Risultato immediato (o Avanti senza partita)
for (let i = 0; i < 20; i++) {
  const s = await st(); if (s.phase !== 'season') break;
  await page.tap('[data-act="go"][data-id="quick"], [data-act="go"][data-id="skip"]'); await wait(900);
}
await wait(300);
await shot('11-season-end');
await wait(2500);
await shot('12-win');
const hist = await page.evaluate(()=>{ const s=document.querySelector('#board')._fm.state(); const h=s.hist.at(-1); return { pos:h.pos, div:h.div, up:h.up.map(i=>s.teams[i].name), down:h.down.map(i=>s.teams[i].name), cup:s.teams[h.cup].name, stars:h.stars, me: s.teams[s.me].name }; });
ok(hist.up.length === 2 && hist.down.length === 2 && hist.cup, `fine stagione: ${hist.me} ${hist.pos}°, su ${hist.up.join(', ')}, giù ${hist.down.join(', ')}, coppa ${hist.cup}, ${hist.stars} fragoline`);
// "Avanti" del dialogo di vittoria → stagione 2
const next = page.locator('#winNext');
if (await next.isVisible()) { await next.tap(); await wait(800); }
ok((await st()).season === 2 && (await st()).slot === 0, 'stagione 2 dopo Avanti');
await page.tap('[data-act="tab"][data-id="table"]'); await wait(300);
await shot('13-table-s2');
ok(!errs.length, `console senza errori ${errs.join(' | ')}`);
await ctx.close();

// viste e prestazioni
for (const [tag, w, h, scheme, lang] of [['land-light-it', 844, 390, 'light', 'it'], ['port-dark-it', 390, 844, 'dark', 'it'], ['land-dark-ar', 844, 390, 'dark', 'ar']]) {
  const c2 = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, colorScheme: scheme });
  const p2 = await c2.newPage();
  const e2 = []; p2.on('pageerror', (e) => e2.push(String(e))); p2.on('console', (m) => { if (m.type() === 'error') e2.push(m.text()); });
  await p2.goto(URL);
  await p2.evaluate((lang) => { for (const [k, v] of Object.entries({ 'tut:fm': 1, lang, anConsent: false, legal: { v: 999, at: 1 }, wizard: { v: '999' } })) localStorage.setItem('harihari:' + k, JSON.stringify(v)); }, lang);
  await p2.goto(URL); await p2.waitForTimeout(600);
  await p2.tap('.card[data-game="fm"]'); await p2.waitForTimeout(2500);
  await p2.tap('[data-act="pick"][data-id="1"]'); await p2.waitForTimeout(400);
  if (SHOTS) await p2.screenshot({ path: `${SHOTS}/fm-${tag}-hub.png` });
  await p2.tap('[data-act="go"][data-id="watch"]'); await p2.waitForTimeout(5000);
  if (SHOTS) await p2.screenshot({ path: `${SHOTS}/fm-${tag}-watch.png` });
  const cdp2 = await c2.newCDPSession(p2);
  const fr = async () => p2.evaluate(() => new Promise((res) => {
    const e = document.querySelector('#board');
    let n = 0; const t0 = performance.now();
    const f = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(f); else res({ fps: n / ((performance.now() - t0) / 1000), js: e._fm.frameMs() }); };
    requestAnimationFrame(f);
  }));
  await cdp2.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const r1 = await fr();
  await cdp2.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const r4 = await fr();
  await cdp2.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  console.log(`  ${tag}: JavaScript per fotogramma (motore + disegno) ${r1.js.toFixed(1)} ms, con la CPU 4× più lenta ${r4.js.toFixed(1)} ms; fps headless senza GPU ${r1.fps.toFixed(0)} / ${r4.fps.toFixed(0)}`);
  ok(r4.js < 16, `${tag}: sotto i 16 ms per fotogramma anche col telefono medio simulato`);
  ok(!e2.length, `${tag}: console senza errori`);
  await c2.close();
}
}

// regole: fuorigioco e rigori
async function openMatch(w, h, scheme, mode) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, colorScheme: scheme });
  const p = await c.newPage();
  const e = []; p.on('pageerror', (x) => e.push(String(x))); p.on('console', (x) => { if (x.type() === 'error') e.push(x.text()); });
  await p.goto(URL);
  await p.evaluate(() => { for (const [k, v] of Object.entries({ 'tut:fm': 1, lang: 'it', anConsent: false, legal: { v: 999, at: 1 }, wizard: { v: '999' } })) localStorage.setItem('harihari:' + k, JSON.stringify(v)); });
  await p.goto(URL); await p.waitForTimeout(600);
  await p.tap('.card[data-game="fm"]'); await p.waitForTimeout(2500);
  await p.tap('[data-act="pick"][data-id="3"]'); await p.waitForTimeout(400);
  await p.tap(`[data-act="go"][data-id="${mode}"]`); await p.waitForTimeout(1500);
  return { c, p, e };
}
const snap = (p, n) => (SHOTS ? p.screenshot({ path: `${SHOTS}/fm-${n}.png` }) : null);
{
  // Guarda: un fuorigioco vero (si aspetta la bandierina), poi un rigore e la lotteria
  const { c, p, e } = await openMatch(W, H, 'light', 'watch');
  await p.evaluate(() => document.querySelector('#board')._fm.speed(3));
  const got = await p.waitForFunction(() => { const m = document.querySelector('#board')._fm.m(); return m.offs[0] + m.offs[1] > 0; }, null, { timeout: 150000, polling: 50 }).then(() => true, () => false);
  await p.evaluate(() => document.querySelector('#board')._fm.speed(1));
  await p.waitForTimeout(500);
  ok(got, 'Guarda: fuorigioco fischiato in una partita vera');
  await snap(p, 'r1-watch-offside');
  const sayOff = await p.evaluate(() => document.querySelector('.fm-say span').textContent);
  ok(/fuorigioco/i.test(sayOff), `Hari dice: ${sayOff}`);
  await p.evaluate(() => { const m = document.querySelector('#board')._fm.m(); HH.fmRules.penalty(m, 0); });
  await p.waitForTimeout(1800);
  await snap(p, 'r2-watch-penalty');
  await p.waitForFunction(() => { const m = document.querySelector('#board')._fm.m(); return m.set.k === 'pen' && m.set.go; }, null, { timeout: 30000, polling: 30 });
  await p.waitForTimeout(450);
  await snap(p, 'r3-watch-penalty-kick');
  await p.evaluate(() => { const m = document.querySelector('#board')._fm.m(); m.ko = 1; HH.fmRules.shootout(m); document.querySelector('#board')._fm.speed(3); });
  await p.waitForFunction(() => document.querySelector('#board')._fm.m().so.seq.length >= 5, null, { timeout: 120000, polling: 100 });
  await p.evaluate(() => document.querySelector('#board')._fm.speed(1));
  await p.waitForTimeout(300);
  await snap(p, 'r4-watch-shootout');
  await p.evaluate(() => document.querySelector('#board')._fm.speed(8));
  await p.waitForFunction(() => document.querySelector('#board')._fm.m().ph === 'end', null, { timeout: 120000 });
  await p.waitForTimeout(1600);
  await snap(p, 'r5-watch-shootout-end');
  const so = await p.evaluate(() => { const m = document.querySelector('#board')._fm.m(); return { g: m.so.g, n: m.so.n, txt: document.querySelector('.fm-pens') && document.querySelector('.fm-pens').textContent }; });
  ok(so.g[0] !== so.g[1] && so.txt, `lotteria finita ${so.g.join('–')} dopo ${so.n.join('+')} tiri (${so.txt})`);
  ok(!e.length, `Guarda con regole: console senza errori ${e.join(' | ')}`);
  await c.close();
}
for (const [tag, w, h, scheme] of [['port-light', 390, 844, 'light'], ['land-dark', 844, 390, 'dark'], ['port-dark', 390, 844, 'dark'], ['land-light', 844, 390, 'light']]) {
  // Gioca: rigore da tirare (levetta + Tiro tenuto, tocchi veri) e da parare (pulsante del tuffo)
  const { c, p, e } = await openMatch(w, h, scheme, 'play');
  const cdp = await c.newCDPSession(p);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id, radiusX: 5, radiusY: 5, force: 1 })) });
  await p.evaluate(() => { const m = document.querySelector('#board')._fm.m(); HH.fmRules.penalty(m, m.hum); });
  await p.waitForFunction(() => { const m = document.querySelector('#board')._fm.m(); return m.set.k === 'pen' && m.set.tt > 0.2; }, null, { timeout: 30000, polling: 30 });
  // mira: levetta di lato (verso destra sullo schermo in verticale, verso il basso in orizzontale)
  const J = [w * 0.18, h * 0.7], bb = await p.locator('.fm-bb').boundingBox(), B = [bb.x + bb.width / 2, bb.y + bb.height / 2];
  const side = w < h ? [40, 0] : [0, 40];
  await touch('touchStart', [[J[0], J[1], 1]]); await p.waitForTimeout(60);
  await touch('touchMove', [[J[0] + side[0], J[1] + side[1], 1]]); await p.waitForTimeout(250);
  await snap(p, `r6-play-pen-shoot-${tag}`);
  const help = await p.evaluate(() => document.querySelector('.fm-help').textContent);
  ok(/levetta/i.test(help), `${tag}: aiuto sul rigore (${help})`);
  await touch('touchStart', [[J[0] + side[0], J[1] + side[1], 1], [B[0], B[1], 2]]); await p.waitForTimeout(380);
  await touch('touchEnd', [[B[0], B[1], 2]]); await p.waitForTimeout(80);
  await touch('touchEnd', []);
  const kick = await p.waitForFunction(() => { const m = document.querySelector('#board')._fm.m(); return m.set.k === 'pen' && m.set.go ? { aim: m.set.aim, pw: m.set.pw } : false; }, null, { timeout: 8000, polling: 20 }).then((h2) => h2.jsonValue(), () => null);
  ok(kick && kick.aim > 0.5 && kick.pw > 0.3, `${tag}: rigore tirato con levetta e Tiro (mira ${kick && kick.aim.toFixed(2)}, forza ${kick && kick.pw.toFixed(2)})`);
  await p.waitForTimeout(900);
  await snap(p, `r7-play-pen-after-${tag}`);
  // rigore contro: si sceglie il tuffo
  await p.waitForTimeout(600);
  await p.evaluate(() => { const m = document.querySelector('#board')._fm.m(); HH.fmRules.penalty(m, 1 - m.hum); });
  await p.waitForSelector('.fm-dive:not([hidden])', { timeout: 30000 });
  await p.waitForTimeout(200);
  await snap(p, `r8-play-pen-dive-${tag}`);
  await p.tap('.fm-dv[data-dv="-1"]');
  const dv = await p.waitForFunction(() => { const m = document.querySelector('#board')._fm.m(); return m.set.k === 'pen' && m.set.dv != null ? m.set.dv : false; }, null, { timeout: 5000, polling: 20 }).then((h2) => h2.jsonValue(), () => null);
  ok(dv === -1, `${tag}: tuffo scelto col pulsante (${dv})`);
  await p.waitForFunction(() => { const m = document.querySelector('#board')._fm.m(); return m.ph === 'play'; }, null, { timeout: 15000, polling: 20 });
  await p.waitForTimeout(350);
  await snap(p, `r9-play-pen-save-${tag}`);
  ok(!e.length, `${tag}: console senza errori ${e.join(' | ')}`);
  await c.close();
}
await b.close();
process.exit(bad ? 1 : 0);
