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
const NET2 = {};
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
  await page.waitForFunction(() => document.querySelector('#board') && (document.querySelector('#board')._cards || document.querySelector('#board')._sol), null, { timeout: 20000 });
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
  await tapEl(page, (await page.$('.cd-sheet:not([hidden]) [data-act="deck"]')) ? '.cd-sheet:not([hidden]) [data-act="deck"]' : '[data-act="deck"]');
  await page.waitForSelector('.cd-pick');
  if (query) { await page.fill('.cd-pk-q', query); await sleep(150); }
  await tapEl(page, `.cd-pk-o[data-deck="${id}"]`);
  await page.waitForFunction((d) => (document.querySelector('#board')._cards || document.querySelector('#board')._sol).deck() === d && window.HH.decks && window.HH.decks[d], id, { timeout: 15000 });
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
/* ---------- presa scelta toccando le carte del tavolo (più prese possibili) ---------- */
if (!ONLY || ONLY === 'pick') {
  const { ctx, page } = await open({ game: 'scopa', reduced: true });
  await setup(page, { players: 2, level: 0, target: 11 });
  await tapEl(page, '[data-act="start"]');
  await page.waitForFunction(() => { const c = document.querySelector('#board')._cards; const v = c.view(); return c.match() && !c.busy() && v && v.phase === 'play' && v.turn === v.seat; }, null, { timeout: 20000 });
  // mano: un 7; tavolo: 1, 6, 3, 4 (prese possibili 1+6 e 3+4)
  const setTable = () => page.evaluate(() => {
    const c = document.querySelector('#board')._cards, h = c.match().h, me = c.view().seat;
    const want = [6, 10, 15, 12, 13], all = [...h.deck, ...h.table, ...h.hands.flat()].filter((x) => !want.includes(x));
    const lens = h.hands.map((x) => x.length);
    h.table = [10, 15, 12, 13];
    h.hands = lens.map((n, s) => (s === me ? [6, ...all.splice(0, n - 1)] : all.splice(0, n)).sort((a, b) => a - b));
    h.deck = all;
    c.refresh();
  });
  const tapCard = async (sel) => { const r = await (await page.$(sel)).boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await sleep(300); };
  const caps = () => page.evaluate(() => { const h = document.querySelector('#board')._cards.match().h; return { table: h.table.slice(), caps: h.caps.map((x) => x.length) }; });
  await setTable();
  await tapCard('.cd-h[data-c="6"]');
  await tapCard('.cd-felt .cd-t[data-c="12"]');
  const chooser = !!(await page.$('.cd-ch'));
  await sleep(400);
  let st = await caps();
  ok(!chooser && !st.table.includes(12) && !st.table.includes(13) && st.table.includes(10), `carta scelta, poi tocco sul 3 del tavolo: presa 3+4 senza finestra (tavolo ${st.table})`);
  await shot(page, 'cards-scopa-pick-table');
  await ctx.close();
}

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
    // l'elenco sta dentro lo schermo e scorre col dito (16 mazzi non entrano in verticale)
    {
      const g = await page.evaluate(() => { const b = document.querySelector('.cd-pk-box').getBoundingClientRect(), p = document.querySelector('.cd-pick').getBoundingClientRect(), l = document.querySelector('.cd-pk-list'); const r = l.getBoundingClientRect(); return { inside: b.top >= p.top - 1 && b.bottom <= p.bottom + 1, over: l.scrollHeight > l.clientHeight + 4, x: r.left + r.width / 2, y0: r.top + Math.min(r.height * 0.8, 240), y1: r.top + 30, top: l.scrollTop }; });
      // (gesto nella metà alta: in Chromium headless a schermo intero i tocchi in basso non scorrono, sul telefono sì)
      // verso il fondo se l'elenco è in cima, altrimenti verso la cima (la riga scelta può essere già in fondo)
      const atEnd = await page.evaluate(() => { const l = document.querySelector('.cd-pk-list'); return l.scrollTop + l.clientHeight >= l.scrollHeight - 4; });
      await touchDrag(page, atEnd ? [g.x, g.y1] : [g.x, g.y0], atEnd ? [g.x, g.y0] : [g.x, g.y1]);
      await sleep(400);
      const top = await page.evaluate(() => document.querySelector('.cd-pk-list').scrollTop);
      ok(g.inside && (!g.over || Math.abs(top - g.top) > 20), `elenco dei mazzi dentro lo schermo e scorrevole col dito (scorre: ${g.over}, ${g.top} → ${top})`);
    }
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
{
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
  async function phone(name, scheme, game = 'scopa') {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: scheme, serviceWorkers: 'block', hasTouch: true, isMobile: true });
    await ctx.grantPermissions(['microphone', 'camera'], { origin: `http://localhost:${PORT}` });
    await ctx.addInitScript(INIT);
    const page = await ctx.newPage();
    page.setDefaultTimeout(60000);
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${name}: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
    await page.goto(URL);
    await page.evaluate((g) => { for (const [k, v] of Object.entries({ ['tut:' + g]: 1, lang: 'it', anConsent: false, legal: { v: 999, at: 1 }, wizard: { v: '999' } })) localStorage.setItem('harihari:' + k, JSON.stringify(v)); }, game);
    await page.goto(URL);
    await sleep(400);
    await page.evaluate((g) => document.querySelector(`.card[data-game="${g}"]`).click(), game);
    await page.waitForFunction(() => (document.querySelector('#board') || {})._cards, null, { timeout: 20000 });
    await sleep(900);
    const v = await page.$('#fsVeil:not([hidden]), .fs-veil:not([hidden])');
    if (v) { await v.click().catch(() => {}); await sleep(300); }
    return { name, ctx, page };
  }
  // abbinamento col suono tra due pagine: il client si mette in ascolto, l'ospite canta (foglio della nuova partita: "Gioca insieme")
  async function pairPhones(A, B, before) {
    const relay = (from, to) => async (pcm, sr) => {
      try { await to.page.evaluate(([p, s]) => window.__mic.play(p, s, 0.5), [pcm, sr]); } catch (e) { /* pagina chiusa */ }
      try { await from.page.evaluate(([p, s]) => window.__mic.play(p, s, 0.3), [pcm, sr]); } catch (e) { /* pagina chiusa */ }
    };
    await Promise.all([A.page.exposeFunction('__mpTx', relay(A, B)), B.page.exposeFunction('__mpTx', relay(B, A))]);
    await B.page.waitForSelector('.cd-setup'); await B.page.click('[data-act="netgo"]');
    await B.page.waitForSelector('.mp-choose'); await B.page.click('[data-act="join"]');
    await B.page.waitForSelector('.mp-listen', { timeout: 8000 });
    await A.page.waitForSelector('.cd-setup');
    if (before) await before(A.page);
    await A.page.click('[data-act="netgo"]');
    await A.page.waitForSelector('.mp-choose'); await A.page.click('[data-act="host"]');
    await Promise.all([A.page.waitForSelector('.mp-sas', { timeout: 60000 }), B.page.waitForSelector('.mp-sas', { timeout: 60000 })]);
    await A.page.click('[data-act="sas-yes"]'); await B.page.click('[data-act="sas-yes"]');
    await Promise.all([A, B].map((ph) => ph.page.waitForFunction(() => { const c = document.querySelector('#board')._cards; return c.view() && c.view().phase === 'play' && !c.busy(); }, null, { timeout: 30000 })));
  }
  if (!ONLY || ONLY === 'net') {
  const A = await phone('host', 'light'), B = await phone('guest', 'dark');
  await pairPhones(A, B);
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
  NET2.phone = phone; NET2.pair = pairPhones;
}

/* ---------- fase 2: Hari Tresette, Hari Rubamazzo, Hari Solitario ---------- */
const SO = (page, fn, a) => page.evaluate(([src, x]) => new Function('c', 'x', 'return (' + src + ')(c, x)')(document.querySelector('#board')._sol, x), [fn.toString(), a]);
// una giocata coi tocchi: due tocchi su una carta giocabile; se si apre la scelta (accuso e carta, segnale, presa o
// furto) si tocca la prima voce (pick: preferenza su come scegliere la carta)
async function playOne2(page, { pick = 'first', chooseShot = '' } = {}) {
  const legal = await CD(page, (c) => c.legal());
  if (!legal.length) return false;
  const one = (m) => (Array.isArray(m) ? m[m.length - 1] : m);
  let mv = legal[0];
  if (pick === 'steal') mv = legal.find((m) => one(m).steal !== undefined) || legal.find((m) => one(m).take && one(m).take.length) || legal[0];
  else if (pick === 'multi') mv = legal.find((m) => legal.filter((x) => one(x).c === one(m).c).length > 1) || legal[0];
  const c = one(mv).c;
  const at = await CD(page, (x, k) => x.at(k), 'c' + c);
  if (!at) return false;
  await page.touchscreen.tap(at[0], at[1]);
  await sleep(320);                       // la carta scelta si alza (transizione): poi si tocca la parte che si vede
  const at2 = await CD(page, (x, k) => x.at(k), 'c' + c);
  if (!at2) return false;
  await page.touchscreen.tap(at2[0], at2[1]);
  await sleep(250);
  if (await page.$('.cd-ch')) { if (chooseShot) await shot(page, chooseShot); await tapEl(page, '.cd-ch'); }
  return true;
}
async function playMatch2(page, { max = 600, shots = {}, pick } = {}) {
  let moves = 0, sums = 0;
  for (let i = 0; i < 6000 && moves < max; i++) {
    const st = await CD(page, (c) => { const m = c.match(); return { busy: c.busy(), phase: m && m.phase, legal: c.legal().length, sheet: !!document.querySelector('.cd-sheet:not([hidden]) .cd-sum') }; });
    if (st.phase === 'over') break;
    if (st.sheet && st.phase === 'end') {
      if (!sums++ && shots.summary) await shot(page, shots.summary);
      await tapEl(page, '[data-act="next"]');
      await sleep(300);
      continue;
    }
    if (!st.busy && st.legal) {
      if (await playOne2(page, { pick, chooseShot: moves === 0 && shots.choose ? shots.choose : '' })) moves++;
      if (moves === 3 && shots.first) { await sleep(150); await shot(page, shots.first); }
      continue;
    }
    await sleep(100);
  }
  return moves;
}
async function startGame(page, opts, deck, query) {
  await setup(page, opts);
  if (deck) await pickDeck(page, deck, query);
  await tapEl(page, '[data-act="start"]');
  await page.waitForFunction(() => { const c = document.querySelector('#board')._cards; return c.match() && !c.busy(); }, null, { timeout: 15000 });
}
// trascinamento col dito vero (eventi touch di Chromium, come sul telefono)
async function touchDrag(page, from, to) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from[0], y: from[1] }] });
  const N = 8;
  for (let i = 1; i <= N; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from[0] + (to[0] - from[0]) * i / N, y: from[1] + (to[1] - from[1]) * i / N }] }); await sleep(16); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
  await sleep(120);
}

if (!ONLY || ONLY === 'solo2') {
  // Hari Tresette: 4 a coppie, computer facile, a 21, carte piacentine; partita intera coi tocchi (accusi e segnali attivi)
  {
    const { ctx, page } = await open({ game: 'tresette', reduced: true });
    await shot(page, 'cards2-tresette-setup');
    await startGame(page, { players: 4, level: 0, target: 21 }, 'piacentine', 'piac');
    const moves = await playMatch2(page, { shots: { summary: 'cards2-tresette-summary', first: 'cards2-tresette-play', choose: 'cards2-tresette-choose' } });
    const m = await CD(page, (c) => c.match());
    ok(m.phase === 'over', `Hari Tresette: partita intera a coppie coi tocchi (${moves} giocate, ${m.hand + 1} mani, punti ${m.scores.join('-')})`);
    ok(m.log.every((r) => r.detail.cards.reduce((a, b) => a + b, 0) === 11), 'tresette: 11 punti di carte in ogni mano');
    await sleep(2800);
    if (m.winner === 0) ok(!!(await page.$('#winDlg:not([hidden])')), 'tresette, vittoria: finestra con le fragoline');
    else ok(!!(await page.$('.cd-sum [data-act="again"]')), 'tresette, sconfitta: riepilogo con la rivincita');
    await shot(page, 'cards2-tresette-end');
    await ctx.close();
  }
  // Hari Rubamazzo: 3 giocatori, normale, una mano, carte siciliane, tema scuro; si preferiscono i furti
  {
    const { ctx, page } = await open({ game: 'rubamazzo', scheme: 'dark', reduced: true });
    await startGame(page, { players: 3, level: 1, target: 1 }, 'siciliane', 'sicil');
    const moves = await playMatch2(page, { pick: 'steal', shots: { first: 'cards2-rubamazzo-play-dark', summary: 'cards2-rubamazzo-summary-dark' } });
    const m = await CD(page, (c) => c.match());
    ok(m.phase === 'over', `Hari Rubamazzo: partita intera a 3 coi tocchi (${moves} giocate, ${m.hand + 1} mani, carte ${m.log.map((r) => r.pts.join('-')).join(' · ')})`);
    ok(m.log.every((r) => r.pts.reduce((a, b) => a + b, 0) + r.detail.left === 40), 'rubamazzo: 40 carte tra mazzetti e tavola');
    await sleep(2800);
    await shot(page, 'cards2-rubamazzo-end-dark');
    await ctx.close();
  }
}

if (!ONLY || ONLY === 'views2') {
  // tresette: accuso col pulsante "Accusa" (si ridistribuisce finché la mano ha un accuso), segnali e carte in tavola
  {
    const { ctx, page } = await open({ game: 'tresette' });
    await startGame(page, { players: 4, level: 1, target: 31 });
    let tries = 0;
    for (; tries < 40; tries++) {
      const has = await page.evaluate(() => { const m = document.querySelector('#board')._cards.match(); return HH.tresette.accusiOf(m.h.hands[0]).length > 0; });
      if (has) break;
      await tapEl(page, '[data-act="opts"]'); await tapEl(page, '[data-act="start"]');
      await page.waitForFunction(() => { const c = document.querySelector('#board')._cards; return c.match() && !c.busy(); }, null, { timeout: 15000 });
    }
    // aspetta il mio turno
    await page.waitForFunction(() => { const c = document.querySelector('#board')._cards; return c.legal().length > 0 || c.match().h.tricks > 0; }, null, { timeout: 20000 });
    const btn = await page.$('[data-act="tsacc"]');
    ok(!!btn, `tresette: accuso riconosciuto, pulsante "Accusa" (${tries + 1} distribuzioni)`);
    await shot(page, 'cards2-tresette-accusa');
    if (btn) {
      await tapEl(page, '[data-act="tsacc"]');
      await page.waitForSelector('.ts-burst', { timeout: 3000 }).catch(() => {});
      await sleep(350);
      ok(!!(await page.$('.ts-burst')), 'tresette: fumetto dell\'accuso con le carte');
      await shot(page, 'cards2-tresette-accuso');
      await page.waitForFunction(() => !document.querySelector('#board')._cards.busy(), null, { timeout: 10000 });
      const acc = await CD(page, (c) => c.match().h.acc.filter((a) => a.seat === 0).length);
      ok(acc === 1, 'tresette: accuso registrato nella partita');
    }
    await playMatch2(page, { max: 4 });
    await sleep(1200);
    await shot(page, 'cards2-tresette-4p-light');
    await ctx.close();
  }
  // tresette a 2 (con la pescata) in orizzontale, scuro, carte salisburghesi
  {
    const { ctx, page } = await open({ game: 'tresette', w: 874, h: 402, scheme: 'dark' });
    await startGame(page, { players: 2, level: 2, target: 21 }, 'salisburghesi', 'salis');
    await playMatch2(page, { max: 5 });
    await sleep(1500);
    const m = await CD(page, (c) => c.match());
    ok(m.opts.players === 2 && m.h.deck.length < 20, 'tresette a 2: si pesca dopo ogni mano');
    await shot(page, 'cards2-tresette-2p-landscape-dark');
    await ctx.close();
  }
  // tresette in arabo (da destra a sinistra), poi ripresa dopo il ricaricamento
  {
    const { ctx, page } = await open({ game: 'tresette', lang: 'ar' });
    await setup(page, { players: 4, level: 1 });
    await shot(page, 'cards2-tresette-setup-ar');
    await tapEl(page, '[data-act="start"]');
    await sleep(2500);
    await playMatch2(page, { max: 3 });
    await sleep(1500);
    await shot(page, 'cards2-tresette-ar');
    // si fotografa la partita quando tocca a me (altrimenti il computer gioca mentre la pagina si ricarica)
    await page.waitForFunction(() => { const c = document.querySelector('#board')._cards; return !c.busy() && c.legal().length > 0; }, null, { timeout: 20000 });
    const before = await CD(page, (c) => JSON.stringify(c.match()));
    await sleep(1200);
    await page.reload();
    await page.waitForFunction(() => window.HH && HH.catalog);
    await sleep(600);
    const v = await page.$('#fsVeil:not([hidden]), .fs-veil:not([hidden])');
    if (v) { await v.click().catch(() => {}); await sleep(300); }
    await page.waitForFunction(() => document.querySelector('#board') && document.querySelector('#board')._cards && document.querySelector('#board')._cards.match(), null, { timeout: 15000 });
    ok(before === await CD(page, (c) => JSON.stringify(c.match())), 'tresette: ripresa dopo il ricaricamento, stessa partita');
    await ctx.close();
  }
  // rubamazzo a 4 (ognuno per sé) in orizzontale, arabo, carte piemontesi (semi francesi)
  {
    const { ctx, page } = await open({ game: 'rubamazzo', w: 874, h: 402, lang: 'ar' });
    await startGame(page, { players: 4, level: 2, target: 1 }, 'piemontesi', 'piem');
    ok(await page.$$eval('.cd-left .cd-seat, .cd-right .cd-seat, .cd-top .cd-seat', (e) => e.length) === 3, 'rubamazzo a 4: tre avversari, nessuna coppia');
    await playMatch2(page, { max: 4, pick: 'steal' });
    await sleep(1500);
    await shot(page, 'cards2-rubamazzo-4p-landscape-ar');
    await ctx.close();
  }
  // rubamazzo a 2 verticale chiaro: la carta scelta mostra che cosa prende o ruba
  {
    const { ctx, page } = await open({ game: 'rubamazzo', w: 360, h: 760 });
    await startGame(page, { players: 2, level: 1, target: 2, variants: ['sum'] }, 'napoletane', 'napol');
    let hint = false;
    for (let i = 0; i < 30 && !hint; i++) {
      await page.waitForFunction(() => { const c = document.querySelector('#board')._cards; return !c.busy() && (c.legal().length || c.match().phase !== 'play'); }, null, { timeout: 20000 });
      const hot = await page.$('.cd-h.hot');
      if (hot) {
        const r = await hot.boundingBox();
        await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
        await sleep(250);
        hint = !!(await page.$('.cd-t.can, .rb-pile.steal'));
        await shot(page, 'cards2-rubamazzo-hint-360');
      }
      await playOne2(page, { pick: 'steal' });
    }
    ok(hint, 'rubamazzo: la carta scelta illumina la carta da prendere o il mazzetto da rubare');
    await ctx.close();
  }
}

if (!ONLY || ONLY === 'sol') {
  // esegue una mossa del solitario coi tocchi veri: tocco (mazzo, carta in fondazione, coppia) o trascinamento
  async function solMove(page, mv) {
    const n0 = await SO(page, (c) => c.save().hist.length);
    if (mv.t === 'draw') {
      const at = (await SO(page, (c) => c.at('stock'))) || (await SO(page, (c) => c.dropAt('stock')));
      await page.touchscreen.tap(at[0], at[1]);
    } else if (mv.t === 'p') {
      const key = (i) => SO(page, (c, j) => { const s = c.state(); return 'c' + (j < 0 ? s.waste[s.waste.length - 1] : s.pyr[j]); }, i);
      const ka = await key(mv.a), kb = await key(mv.b);
      const a = await SO(page, (c, k) => c.at(k), ka);
      await page.touchscreen.tap(a[0], a[1]);
      await sleep(150);
      if ((await SO(page, (c) => c.save().hist.length)) === n0) { const b = await SO(page, (c, k) => c.at(k), kb); await page.touchscreen.tap(b[0], b[1]); }
    } else {
      const card = await SO(page, (c, m) => {
        const s = c.state();
        if (m.t === 'fb') return 'c' + (m.s * 10 + s.found[m.s] - 1);
        return 'c' + (m.from < 0 ? s.waste[s.waste.length - 1] : s.cols[m.from][s.cols[m.from].length - (m.n || 1)]);
      }, mv);
      const from = await SO(page, (c, k) => c.at(k), card);
      if (mv.t === 'f') await page.touchscreen.tap(from[0], from[1]);
      else { const to = await SO(page, (c, d) => c.dropAt(d), 't' + mv.to); await touchDrag(page, from, to); }
    }
    await sleep(380);           // due tocchi vicini in meno di 300 ms sarebbero un doppio tocco (zoom), non due tocchi
    return (await SO(page, (c) => c.save().hist.length)) > n0;
  }
  async function solveAndPlay(page, label) {
    let real = 0, forced = 0, guard = 0;
    while (guard++ < 400) {
      if (await SO(page, (c) => c.save().won)) break;
      const plan = await page.evaluate(() => { const c = document.querySelector('#board')._sol; const r = HH.solitario.solve(c.state(), 300000); return r.ok ? r.moves.slice(0, 1) : null; });
      if (!plan) break;
      if (await solMove(page, plan[0])) real++;
      else { forced++; console.log('  (mossa forzata: ' + JSON.stringify(plan[0]) + ')'); await SO(page, (c, m) => c.move(m), plan[0]); await sleep(100); }
    }
    const won = await SO(page, (c) => c.save().won);
    ok(won && forced <= Math.max(2, real / 20), `${label}: vinto con l'aiuto del solver (${real} mosse coi tocchi e trascinamenti, ${forced} forzate)`);
    return won;
  }
  // Klondike, solo partite risolvibili (di base): suggerimento, annulla, poi vittoria; verticale chiaro, carte napoletane
  {
    const { ctx, page } = await open({ game: 'solitario', reduced: true });
    await page.waitForFunction(() => { const s = document.querySelector('#board')._sol; return s && s.state(); }, null, { timeout: 15000 });
    await shot(page, 'cards2-solitario-klondike');
    const st = await SO(page, (c) => c.state());
    ok(st.k === 'klondike' && st.cols.length === 7 && st.stock.length === 12, 'solitario: Klondike a 7 colonne, 12 carte nel mazzo');
    await tapEl(page, '.so-tools [data-act="hint"]');
    ok(!!(await page.$('.so-hint')) && (await SO(page, (c) => c.save().hints)) === 1, 'solitario: suggerimento dal solver (carta illuminata)');
    await shot(page, 'cards2-solitario-hint');
    // una mossa e poi Annulla dal menu del gioco
    await solMove(page, { t: 'draw' });
    const h1 = await SO(page, (c) => c.save().hist.length);
    await tapEl(page, '#gFsMenu'); await tapEl(page, '[data-fs="undo"]');
    await sleep(300);
    ok((await SO(page, (c) => c.save().hist.length)) === h1 - 1, 'solitario: Annulla torna indietro di una mossa');
    const won = await solveAndPlay(page, 'Solitario Klondike');
    await sleep(1500);
    if (won) ok(!!(await page.$('#winDlg:not([hidden])')), 'solitario: finestra della vittoria con le fragoline');
    await shot(page, 'cards2-solitario-won');
    await ctx.close();
  }
  // Piramide dell'11 dal foglio delle opzioni, tema scuro, carte trentine; vittoria
  {
    const { ctx, page } = await open({ game: 'solitario', scheme: 'dark', reduced: true });
    await page.waitForFunction(() => { const s = document.querySelector('#board')._sol; return s && s.state(); }, null, { timeout: 15000 });
    await tapEl(page, '.so-tools [data-act="opts"]');
    await tapEl(page, '[data-o="variant"][data-v="piramide"]');
    await pickDeck(page, 'trentine', 'trent');
    await shot(page, 'cards2-solitario-setup-dark');
    await tapEl(page, '[data-act="start"]');
    await sleep(500);
    ok((await SO(page, (c) => c.state().k)) === 'piramide', 'solitario: Piramide dell\'11 scelta dalle opzioni');
    await shot(page, 'cards2-solitario-piramide-dark');
    await solveAndPlay(page, 'Solitario Piramide');
    await sleep(1500);
    await shot(page, 'cards2-solitario-piramide-won-dark');
    await ctx.close();
  }
  // orizzontale e arabo: impaginazione
  {
    const { ctx, page } = await open({ game: 'solitario', w: 874, h: 402, lang: 'ar' });
    await page.waitForFunction(() => { const s = document.querySelector('#board')._sol; return s && s.state(); }, null, { timeout: 15000 });
    for (let i = 0; i < 6; i++) { const pl = await page.evaluate(() => { const r = HH.solitario.solve(document.querySelector('#board')._sol.state(), 100000); return r.ok ? r.moves[0] : null; }); if (pl) await solMove(page, pl); }
    await sleep(500);
    await shot(page, 'cards2-solitario-landscape-ar');
    const over = await page.evaluate(() => { const b = document.querySelector('.so-board').getBoundingClientRect(); return [...document.querySelectorAll('.so-c')].some((e) => { const r = e.getBoundingClientRect(); return r.right > b.right + 1 || r.bottom > b.bottom + 1 || r.left < b.left - 1; }); });
    ok(!over, 'solitario in orizzontale: tutte le carte dentro il tavolo');
    await ctx.close();
  }
}

if (!ONLY || ONLY === 'net2') {
  // tresette in rete tra due pagine col vero HH.mp: a 4, l'amico in coppia con chi ospita (posto 2), computer agli altri
  const A = await NET2.phone('host2', 'light', 'tresette'), B = await NET2.phone('guest2', 'dark', 'tresette');
  await NET2.pair(A, B);
  ok(await CD(A.page, (c) => c.mode()) === 'host' && await CD(B.page, (c) => c.mode()) === 'guest', 'tresette in rete: abbinati col suono');
  const gv = await CD(B.page, (c) => c.view());
  console.log('  vista del client: posto', gv.seat, 'carte', gv.h.hand.length, 'turno', gv.turn);
  ok(gv.seat === 2 && gv.h.hand.length === 10 && !('hands' in gv.h) && (await CD(B.page, (c) => c.match())) === null, 'tresette in rete: il client è il compagno (posto 2) e ha solo la sua mano');
  const played = { A: 0, B: 0 };
  for (let i = 0; i < 400 && (played.A < 4 || played.B < 4); i++) {
    for (const [ph, k] of [[A, 'A'], [B, 'B']]) {
      const st = await CD(ph.page, (c) => ({ busy: c.busy(), legal: c.legal().length, sum: !!document.querySelector('.cd-sheet:not([hidden]) .cd-sum') }));
      if (!st.busy && st.legal && await playOne2(ph.page)) played[k]++;
    }
    await sleep(150);
  }
  ok(played.A >= 4 && played.B >= 4, `tresette in rete: giocate coi tocchi da tutte e due le pagine (ospite ${played.A}, client ${played.B})`);
  // il computer continua a giocare da chi ospita: si confrontano le due pagine quando hanno la stessa versione
  let ha, vb, same = false;
  for (let i = 0; i < 60 && !same; i++) {
    await sleep(250);
    ha = await CD(A.page, (c) => c.match()); vb = await CD(B.page, (c) => c.view());
    same = ha.seq === vb.seq && JSON.stringify(ha.h.trick) === JSON.stringify(vb.h.trick) && JSON.stringify(ha.h.pts) === JSON.stringify(vb.h.pts);
  }
  ok(same, 'tresette in rete: mano in corso e punti uguali sulle due pagine');
  ok(!ha.h.on.sig, 'tresette in rete: niente segnali (solo contro il computer)');
  await Promise.all([shot(A.page, 'cards2-net-tresette-host'), shot(B.page, 'cards2-net-tresette-guest')]);
  await B.page.click('[data-act="leave"]');
  await A.page.waitForFunction(() => document.querySelector('#board')._cards.match().opts.seats[2] === 'bot', null, { timeout: 15000 });
  ok(true, "tresette in rete: il client esce, il computer prende il suo posto");
  await A.ctx.close(); await B.ctx.close();
}

const real = errors.filter((e) => !/favicon|net::ERR/.test(e));
ok(real.length === 0, `nessun errore in console${real.length ? ': ' + real.slice(0, 5).join(' | ') : ''}`);
await browser.close();
console.log(fails ? `\n${fails} controlli falliti` : '\ntutto ok');
process.exit(fails ? 1 : 0);
