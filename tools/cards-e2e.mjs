// Prova reale dei giochi di carte (Hari Scopa, Hari Briscola) in Chromium (Playwright), con tocchi veri (touchscreen):
//   node tools/serve.mjs 5284 &  node tools/cards-e2e.mjs [--port 5284] [--shots DIR] [--only solo|views|net]
// - solo:  una partita intera di scopa (carte napoletane) e una di briscola (carte piacentine) contro il computer:
//          tocca la carta, tocca di nuovo per giocarla, sceglie la presa quando ce ne sono più d'una, "Prossima mano"
//          fino alla fine (vittoria con le fragoline o pannello di sconfitta con la rivincita);
// - views: verticale e orizzontale, chiaro e scuro, arabo (da destra a sinistra), 3 e 4 giocatori, scopone, segnali
//          tra compagni, terzo e quarto mazzo (siciliane, salisburghesi) scelti dall'elenco con la ricerca;
//          ripresa dopo il ricaricamento della pagina (stessa partita);
// - net:   due contesti del browser abbinati col modulo vero HH.mp (melodia girata tra le pagine, come tools/rally-e2e.mjs):
//          partita di scopa ospite/client con tocchi da entrambe le parti, il client non ha la partita vera (solo la
//          sua vista), poi il client esce: sull'ospite il suo posto passa al computer e la partita continua.
// Sempre: nessun errore in console.
import fs from 'node:fs';
import path from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PORT = +arg('port', 5284), SHOTS = arg('shots', ''), ONLY = arg('only', '');
const URL = `http://localhost:${PORT}/`;
let pw;
for (const m of ['playwright', process.env.PLAYWRIGHT_MODULE, '/opt/npm-tools/node_modules/playwright/index.mjs']) {
  if (!m) continue;
  try { pw = await import(m); break; } catch (e) { /* prossimo */ }
}
if (!pw) { console.error('Playwright non trovato'); process.exit(2); }
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const browser = await pw.chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
const errors = [];
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${msg}`); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
const CD = (page, fn, a) => page.evaluate(([src, x]) => new Function('c', 'x', 'return (' + src + ')(c, x)')(document.querySelector('#board')._cards, x), [fn.toString(), a]);

async function open({ game, w = 402, h = 874, scheme = 'light', lang = 'it', reduced = false, store = {} }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: scheme, hasTouch: true, isMobile: true, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${game}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`${game}: ${e.message}`));
  await page.addInitScript(([g, lg, st]) => {
    if (sessionStorage.getItem('e2e')) return;            // dopo il ricaricamento si tiene lo stato salvato
    sessionStorage.setItem('e2e', '1');
    const set = (k, v) => localStorage.setItem('harihari:' + k, JSON.stringify(v));
    set('tut:' + g, 1); set('lang', lg); set('legal', { v: 999, at: Date.now() }); set('wizard', { v: '999' }); set('anConsent', false);
    for (const [k, v] of Object.entries(st)) set(k, v);
  }, [game, lang, store]);
  await page.goto(URL);
  await page.waitForFunction(() => window.HH && HH.catalog);
  await sleep(400);
  await page.tap(`[data-game="${game}"]`);
  await page.waitForFunction(() => document.querySelector('#board') && document.querySelector('#board')._cards, null, { timeout: 20000 });
  await sleep(900);
  const v = await page.$('#fsVeil:not([hidden]), .fs-veil:not([hidden])');
  if (v) { await v.click().catch(() => {}); await sleep(300); }
  return { ctx, page };
}
async function tapEl(page, sel) {
  const b = await page.waitForSelector(sel, { timeout: 15000 });
  await b.scrollIntoViewIfNeeded().catch(() => {});
  const r = await b.boundingBox();
  await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  await sleep(120);
}
// opzioni della nuova partita con i tocchi (giocatori, livello, obiettivo, varianti)
async function setup(page, { players, level, target, variants = [] }) {
  await page.waitForSelector('.cd-setup');
  if (players) await tapEl(page, `.cd-opt[data-o="players"][data-v="${players}"]`);
  if (level !== undefined) await tapEl(page, `.cd-opt[data-o="level"][data-v="${level}"]`);
  if (target) await tapEl(page, `.cd-opt[data-o="target"][data-v="${target}"]`);
  for (const k of variants) await tapEl(page, `.cd-opt[data-o="var"][data-v="${k}"]`);
}
// scelta del mazzo dall'elenco: ricerca e tocco sulla riga
async function pickDeck(page, id, query) {
  await tapEl(page, '[data-act="deck"]');
  await page.waitForSelector('.cd-pick');
  if (query) { await page.fill('.cd-pk-q', query); await sleep(150); }
  await tapEl(page, `.cd-pk-o[data-deck="${id}"]`);
  await page.waitForFunction((d) => document.querySelector('#board')._cards.deck() === d && window.HH.decks && window.HH.decks[d], id, { timeout: 15000 });
  await sleep(200);
  if (await page.$('.cd-pick')) await tapEl(page, '[data-pk="close"]');
}
// una giocata del giocatore con due tocchi sulla carta (preferisce una presa, per provarle); più prese → scelta
async function playOne(page, { prefer = 'take', chooseShot = '' } = {}) {
  const legal = await CD(page, (c) => c.legal());
  if (!legal.length) return false;
  const takes = legal.filter((m) => m.t && m.t.length);
  const multi = legal.find((m) => legal.filter((x) => x.c === m.c).length > 1);
  const mv = (prefer === 'multi' && multi) || (prefer !== 'lay' && takes[0]) || legal[0];
  const at = await CD(page, (c, k) => c.at(k), 'c' + mv.c);
  await page.touchscreen.tap(at[0], at[1]);
  await sleep(160);
  const at2 = await CD(page, (c, k) => c.at(k), 'c' + mv.c);
  await page.touchscreen.tap(at2[0], at2[1]);
  await sleep(250);
  if (await page.$('.cd-ch')) { if (chooseShot) await shot(page, chooseShot); await tapEl(page, '.cd-ch'); }
  return true;
}
// gioca finché la partita è finita (o al massimo n giocate); "Prossima mano" quando compare il riepilogo
async function playMatch(page, { max = 400, shots = {}, prefer } = {}) {
  let moves = 0, sums = 0, chose = false;
  for (let i = 0; i < 4000 && moves < max; i++) {
    const st = await CD(page, (c) => { const m = c.match(); return { busy: c.busy(), phase: m && m.phase, legal: c.legal().length, sheet: !!document.querySelector('.cd-sheet:not([hidden]) .cd-sum') }; });
    if (st.phase === 'over') break;
    if (st.sheet && st.phase === 'end') {
      if (!sums++ && shots.summary) await shot(page, shots.summary);
      await tapEl(page, '[data-act="next"]');
      await sleep(300);
      continue;
    }
    if (!st.busy && st.legal) {
      const before = moves;
      if (await playOne(page, { prefer: !chose ? 'multi' : prefer, chooseShot: !chose && shots.choose ? shots.choose : '' })) moves++;
      if (!chose && (await page.$('.cd-sheet[hidden]'))) chose = moves > before;
      if (moves === 1 && shots.first) { await sleep(150); await shot(page, shots.first); }
      continue;
    }
    await sleep(120);
  }
  return moves;
}

/* ---------- partite intere contro il computer ---------- */
if (!ONLY || ONLY === 'solo') {
  // Hari Scopa: 2 giocatori, normale, 11 punti, carte napoletane
  {
    const { ctx, page } = await open({ game: 'scopa', reduced: true });
    await shot(page, 'cards-scopa-setup');
    await setup(page, { players: 2, level: 0, target: 11 });
    await pickDeck(page, 'napoletane', 'napol');
    await tapEl(page, '[data-act="start"]');
    await page.waitForFunction(() => { const c = document.querySelector('#board')._cards; return c.match() && !c.busy(); }, null, { timeout: 15000 });
    // spiegazione della presa: si sceglie una carta che prende (pallino verde) e si guarda la riga sotto
    const hot = await page.$('.cd-h.hot');
    if (hot) {
      const r = await hot.boundingBox();
      await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
      await sleep(250);
      ok(await page.$('.cd-t.can, .cd-t.must'), 'carta scelta: le carte che può prendere si illuminano sul tavolo');
      ok((await page.textContent('.cd-info')).length > 10, 'carta scelta: la riga spiega la presa');
      await shot(page, 'cards-scopa-hint');
    }
    const moves = await playMatch(page, { shots: { summary: 'cards-scopa-summary', choose: 'cards-scopa-choose', first: 'cards-scopa-play' } });
    const m = await CD(page, (c) => c.match());
    ok(m.phase === 'over', `Hari Scopa: partita intera giocata coi tocchi (${moves} giocate, ${m.hand + 1} mani, punti ${m.scores.join('-')})`);
    await sleep(2800);
    const win = await page.$('#winDlg:not([hidden])');
    if (m.winner === 0) ok(!!win, 'vittoria: finestra della vittoria con le fragoline');
    else ok(!!(await page.$('.cd-sum [data-act="again"]')), 'sconfitta: riepilogo con la rivincita');
    await shot(page, 'cards-scopa-end');
    await ctx.close();
  }
  // Hari Briscola: 2 giocatori, esperto, una mano vinta, carte piacentine, tema scuro, inglese
  {
    const { ctx, page } = await open({ game: 'briscola', scheme: 'dark', lang: 'en', reduced: true });
    await setup(page, { players: 2, level: 2, target: 1 });
    await pickDeck(page, 'piacentine', 'piac');
    await shot(page, 'cards-briscola-setup-dark');
    await tapEl(page, '[data-act="start"]');
    await page.waitForFunction(() => { const c = document.querySelector('#board')._cards; return c.match() && !c.busy(); }, null, { timeout: 15000 });
    const moves = await playMatch(page, { shots: { first: 'cards-briscola-play-dark' } });
    const m = await CD(page, (c) => c.match());
    ok(m.phase === 'over' || m.phase === 'end', `Hari Briscola: mano intera coi tocchi (${moves} giocate, punti ${m.log.map((r) => r.pts.join('-')).join(' · ')})`);
    ok(m.log.every((r) => r.pts.reduce((a, b) => a + b, 0) === 120), 'briscola: 120 punti in tutto');
    await sleep(600);
    await shot(page, 'cards-briscola-end-dark');
    await ctx.close();
  }
}

/* ---------- viste: orientamento, tema, lingua, giocatori, mazzi, ripresa ---------- */
if (!ONLY || ONLY === 'views') {
  // scopa a 4 (scopone scientifico) in orizzontale, carte siciliane
  {
    const { ctx, page } = await open({ game: 'scopa', w: 874, h: 402 });
    await setup(page, { players: 4, level: 1, variants: ['scopone'] });
    await pickDeck(page, 'siciliane', 'sicil');
    await tapEl(page, '[data-act="start"]');
    await sleep(2500);
    await playMatch(page, { max: 2 });
    await sleep(1800);
    const m = await CD(page, (c) => c.match());
    ok(m.opts.players === 4 && m.opts.variants.scopone && m.h.played >= 2, 'scopone scientifico a 4 in orizzontale');
    ok(await page.$$eval('.cd-left .cd-seat, .cd-right .cd-seat, .cd-top .cd-seat', (e) => e.length) === 3, '4 giocatori: tre avversari attorno al tavolo');
    await shot(page, 'cards-scopa-4p-landscape-siciliane');
    await ctx.close();
  }
  // briscola a 4 con i segnali, verticale scuro, carte salisburghesi (semi tedeschi)
  {
    const { ctx, page } = await open({ game: 'briscola', scheme: 'dark' });
    await setup(page, { players: 4, level: 1 });
    await pickDeck(page, 'salisburghesi', 'salis');
    await tapEl(page, '[data-act="start"]');
    await sleep(2600);
    ok(!!(await page.$('.cd-sig')), 'briscola a 4: il compagno al computer mostra il suo segnale');
    await tapEl(page, '[data-act="sig"]');
    await shot(page, 'cards-briscola-signals');
    await tapEl(page, '[data-act="sigk"][data-k2="load"]');
    const sig = await CD(page, (c) => c.match().h.sig[0]);
    ok(sig === 'load', 'segnale del giocatore registrato');
    await playMatch(page, { max: 2 });
    await sleep(1500);
    await shot(page, 'cards-briscola-4p-dark-salisburghesi');
    await ctx.close();
  }
  // arabo da destra a sinistra, scopa a 3 giocatori, chiaro; poi ripresa dopo il ricaricamento
  {
    const { ctx, page } = await open({ game: 'scopa', lang: 'ar' });
    ok(await page.evaluate(() => document.documentElement.dir) === 'rtl', 'arabo: pagina da destra a sinistra');
    await setup(page, { players: 3, level: 1, target: 21 });
    await shot(page, 'cards-scopa-setup-ar');
    await tapEl(page, '[data-act="start"]');
    await sleep(2500);
    await playMatch(page, { max: 3 });
    await sleep(2500);
    await shot(page, 'cards-scopa-3p-ar');
    // elenco dei mazzi con la ricerca
    await tapEl(page, '[data-act="deck"]');
    await page.waitForSelector('.cd-pick');
    await shot(page, 'cards-deck-picker-ar');
    await page.fill('.cd-pk-q', 'zzzz');
    ok(!(await page.$('.cd-pk-none[hidden]')), 'ricerca senza risultati: avviso');
    await tapEl(page, '[data-pk="close"]');
    await page.waitForFunction(() => !document.querySelector('#board')._cards.busy(), null, { timeout: 10000 });
    const before = await CD(page, (c) => JSON.stringify(c.match()));
    await sleep(1200);   // il salvataggio periodico (ogni 5 s) e quello dopo ogni mossa
    await page.reload();
    await page.waitForFunction(() => window.HH && HH.catalog);
    await sleep(600);
    const v = await page.$('#fsVeil:not([hidden]), .fs-veil:not([hidden])');
    if (v) { await v.click().catch(() => {}); await sleep(300); }
    await page.waitForFunction(() => document.querySelector('#board') && document.querySelector('#board')._cards && document.querySelector('#board')._cards.match(), null, { timeout: 15000 });
    const after = await CD(page, (c) => JSON.stringify(c.match()));
    ok(before === after, 'ripresa dopo il ricaricamento: stessa partita');
    await ctx.close();
  }
  // verticale chiaro con le carte piemontesi (semi francesi): tavola e riepilogo di fine mano
  {
    const { ctx, page } = await open({ game: 'scopa', reduced: true, w: 360, h: 760 });
    await setup(page, { players: 2, level: 2, variants: ['rebello', 'napola'] });
    await pickDeck(page, 'piemontesi', 'piem');
    await tapEl(page, '[data-act="start"]');
    await sleep(800);
    await playMatch(page, { max: 18 });
    await page.waitForSelector('.cd-sum', { timeout: 20000 }).catch(() => {});
    await shot(page, 'cards-scopa-summary-piemontesi-360');
    ok(!!(await page.$('.cd-sum .cd-tab')), 'riepilogo di fine mano con la tabella dei punti (re bello e napola)');
    await ctx.close();
  }
}

/* ---------- multigiocatore tra due pagine (HH.mp vero) ---------- */
if (!ONLY || ONLY === 'net') {
  const INIT = () => {
    const realGUM = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    let mic = null;
    function makeMic() {
      const ctx = new AudioContext({ sampleRate: 48000 }), dest = ctx.createMediaStreamDestination();
      const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.005;
      const ns = ctx.createBufferSource(); ns.buffer = nb; ns.loop = true; ns.connect(dest); ns.start();
      return {
        ctx, stream: dest.stream,
        play(b64, sr, gain) {
          const bin = atob(b64), n = bin.length >> 1, buf = ctx.createBuffer(1, n, sr), ch = buf.getChannelData(0);
          for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v > 32767) v -= 65536; ch[i] = v / 32768; }
          const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = gain; s.buffer = buf; s.connect(g); g.connect(dest); s.start();
        },
      };
    }
    navigator.mediaDevices.getUserMedia = async (c) => { await realGUM(c); mic = mic || makeMic(); window.__mic = mic; return mic.stream.clone(); };
    window.__mic = { play() {} };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) {
      const b = this.buffer;
      if (b && b.duration > 2 && b.numberOfChannels === 1 && window.__mpTx && !(mic && this.context === mic.ctx)) {
        const ch = b.getChannelData(0), u = new Uint8Array(ch.length * 2);
        for (let i = 0; i < ch.length; i++) { const v = Math.max(-32768, Math.min(32767, Math.round(ch[i] * 32767))); u[2 * i] = v & 255; u[2 * i + 1] = (v >> 8) & 255; }
        let s = '';
        for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
        window.__mpTx(btoa(s), b.sampleRate);
      }
      return start.apply(this, a);
    };
  };
  async function phone(name, scheme) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: scheme, serviceWorkers: 'block', hasTouch: true, isMobile: true });
    await ctx.grantPermissions(['microphone', 'camera'], { origin: `http://localhost:${PORT}` });
    await ctx.addInitScript(INIT);
    const page = await ctx.newPage();
    page.setDefaultTimeout(60000);
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name}: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    await page.goto(URL);
    await page.evaluate(() => { for (const [k, v] of Object.entries({ 'tut:scopa': 1, lang: 'it', anConsent: false, legal: { v: 999, at: 1 }, wizard: { v: '999' } })) localStorage.setItem('harihari:' + k, JSON.stringify(v)); });
    await page.goto(URL);
    await sleep(400);
    await page.evaluate(() => document.querySelector('.card[data-game="scopa"]').click());
    await page.waitForFunction(() => (document.querySelector('#board') || {})._cards, null, { timeout: 20000 });
    await sleep(900);
    const v = await page.$('#fsVeil:not([hidden]), .fs-veil:not([hidden])');
    if (v) { await v.click().catch(() => {}); await sleep(300); }
    return { name, ctx, page };
  }
  const A = await phone('host', 'light'), B = await phone('guest', 'dark');
  const relay = (from, to) => async (pcm, sr) => {
    try { await to.page.evaluate(([p, s]) => window.__mic.play(p, s, 0.5), [pcm, sr]); } catch (e) { /* pagina chiusa */ }
    try { await from.page.evaluate(([p, s]) => window.__mic.play(p, s, 0.3), [pcm, sr]); } catch (e) { /* pagina chiusa */ }
  };
  await Promise.all([A.page.exposeFunction('__mpTx', relay(A, B)), B.page.exposeFunction('__mpTx', relay(B, A))]);
  // l'ospite si mette in ascolto, poi l'host canta (dal foglio della nuova partita: "Gioca insieme")
  await B.page.waitForSelector('.cd-setup'); await B.page.click('[data-act="netgo"]');
  await B.page.waitForSelector('.mp-choose'); await B.page.click('[data-act="join"]');
  await B.page.waitForSelector('.mp-listen', { timeout: 8000 });
  await A.page.waitForSelector('.cd-setup'); await A.page.click('[data-act="netgo"]');
  await A.page.waitForSelector('.mp-choose'); await A.page.click('[data-act="host"]');
  await Promise.all([A.page.waitForSelector('.mp-sas', { timeout: 60000 }), B.page.waitForSelector('.mp-sas', { timeout: 60000 })]);
  await A.page.click('[data-act="sas-yes"]'); await B.page.click('[data-act="sas-yes"]');
  await Promise.all([A, B].map((ph) => ph.page.waitForFunction(() => { const c = document.querySelector('#board')._cards; return c.view() && c.view().phase === 'play' && !c.busy(); }, null, { timeout: 30000 })));
  ok(await CD(A.page, (c) => c.mode()) === 'host' && await CD(B.page, (c) => c.mode()) === 'guest', 'rete: abbinati col suono, uno ospita e uno si unisce');
  ok(await CD(B.page, (c) => c.match()) === null, 'rete: il client non ha la partita vera, solo la sua vista');
  const gv = await CD(B.page, (c) => c.view());
  ok(gv.seat === 1 && gv.h.hand.length === 3 && !('hands' in gv.h) && typeof gv.h.deck === 'number', 'rete: nella vista del client solo la sua mano e il numero di carte del mazzo');
  // qualche giocata da entrambe le parti, coi tocchi
  let played = { A: 0, B: 0 };
  for (let i = 0; i < 300 && (played.A < 3 || played.B < 3); i++) {
    for (const [ph, k] of [[A, 'A'], [B, 'B']]) {
      const st = await CD(ph.page, (c) => ({ busy: c.busy(), legal: c.legal().length }));
      if (!st.busy && st.legal && await playOne(ph.page, { prefer: 'take' })) played[k]++;
    }
    await sleep(150);
  }
  ok(played.A >= 3 && played.B >= 3, `rete: giocate coi tocchi da tutte e due le pagine (ospite ${played.A}, client ${played.B})`);
  await sleep(1500);
  const ha = await CD(A.page, (c) => c.match()), vb = await CD(B.page, (c) => c.view());
  ok(JSON.stringify(ha.h.table.slice().sort()) === JSON.stringify(vb.h.table.slice().sort()) && ha.seq === vb.seq, 'rete: tavolo uguale sulle due pagine');
  await Promise.all([shot(A.page, 'cards-net-host'), shot(B.page, 'cards-net-guest')]);
  // il client esce: sull'ospite il suo posto passa al computer e la partita continua
  await B.page.click('[data-act="leave"]');
  await A.page.waitForFunction(() => document.querySelector('#board')._cards.match().opts.seats[1] === 'bot', null, { timeout: 15000 });
  ok(true, "rete: il client esce, sull'ospite il suo posto passa al computer");
  await sleep(2500);
  const seq0 = (await CD(A.page, (c) => c.match())).seq;
  for (let i = 0; i < 40; i++) { const st = await CD(A.page, (c) => ({ busy: c.busy(), legal: c.legal().length })); if (!st.busy && st.legal) await playOne(A.page); await sleep(200); }
  ok((await CD(A.page, (c) => c.match())).seq > seq0 + 2, "rete: dopo l'uscita la partita dell'ospite continua col computer");
  ok(!!(await B.page.$('.cd-setup')), 'rete: il client torna alle opzioni per giocare da solo');
  await Promise.all([shot(A.page, 'cards-net-host-after'), shot(B.page, 'cards-net-guest-after')]);
  await A.ctx.close(); await B.ctx.close();
}

const real = errors.filter((e) => !/favicon|net::ERR/.test(e));
ok(real.length === 0, `nessun errore in console${real.length ? ': ' + real.slice(0, 5).join(' | ') : ''}`);
await browser.close();
console.log(fails ? `\n${fails} controlli falliti` : '\ntutto ok');
process.exit(fails ? 1 : 0);
