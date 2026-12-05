// Unit test Hari Merenda. Per ogni livello e difficoltà un ORACOLO indipendente dal codice di gioco (tests/_munch-oracle.mjs:
// rilegge la griglia con regole proprie) verifica con una BFS sugli stati "casella + chiavi + interruttori + boss":
// chiavi, arena del boss, uscita e segreti raggiungibili, nessuna posizione senza uscita, cibo raggiungibile ≥ 1,3 × fame.
// Poi un bot (tests/_munch-bot.mjs) gioca davvero ogni livello con la simulazione deterministica e lo finisce.
// Altri controlli: determinismo col seme, ripresa da JSON identica a metà livello, nessun animale nei muri, boss che si
// addormenta solo a fame finita, ascensori, stanchezza (si riparte dalla bandierina e il mondo resta), difficoltà.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.mjs';
import { verify, model } from './_munch-oracle.mjs';
import { munchBot } from './_munch-bot.mjs';
const SLOW = process.env.CI ? 3 : 1;

const HH = load('src/core/rng.js', 'src/games/munch-logic.js', 'src/games/munch-levels-a.js', 'src/games/munch-levels-b.js');
const MU = HH.munch;
const DT = MU.DT;
const bot = munchBot(HH);
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8];
const DIFFS = ['easy', 'normal', 'hard'];

test('oracolo: ogni livello, ogni difficoltà è completabile (chiavi, arena, uscita, segreti, niente vicoli senza uscita, cibo con margine)', () => {
  const rows = [];
  for (const lv of LEVELS) for (const d of DIFFS) {
    const r = verify(HH.munchLevels[lv], d);
    rows.push(`L${lv} ${d}: cibo ${r.info.food} / fame ${r.info.need}, ${r.info.cells} caselle, ${r.info.nodes} stati`);
    assert.deepEqual(r.problems, [], `livello ${lv} (${d}): ${r.problems.join('; ')}`);
  }
  if (process.env.MUNCH_STATS) console.log(rows.join('\n'));
});

test('dati dei livelli: 8 livelli, boss, bandierine, segreti, almeno un animale nuovo per livello e presente nella mappa', () => {
  const seen = new Set();
  for (const lv of LEVELS) {
    const L = HH.munchLevels[lv], Mo = model(L);
    assert.equal(L.id, lv);
    assert.ok(MU.BOSSES[L.boss], `boss ${L.boss}`);
    assert.ok(Mo.things.some((t) => t.ch === 'Z'), 'boss nella mappa');
    assert.ok(Mo.things.some((t) => t.ch === 'F'), 'bandierina');
    assert.ok(Mo.nsec >= 1, 'almeno un segreto');
    assert.ok(Mo.things.filter((t) => t.ch === 'E').length >= 2, 'cesti nell\'arena');
    assert.ok(L.news.length >= 1 && L.news.every((k) => !seen.has(k)), `livello ${lv}: animali nuovi ${L.news}`);
    for (const k of L.news) assert.ok(Mo.things.some((t) => t.ch === MU.KINDS[k].ch), `${k} nella mappa del livello ${lv}`);
    L.news.forEach((k) => seen.add(k));
    // nessun boss ripetuto
    assert.equal(LEVELS.filter((x) => HH.munchLevels[x].boss === L.boss).length, 1);
  }
  assert.equal(seen.size, Object.keys(MU.KINDS).length, 'tutti gli animali compaiono');
});

test('difficoltà crescente: più animali, fame totale e livello più grande andando avanti; facile < normale < difficile', () => {
  let prevNeed = 0;
  for (const lv of LEVELS) {
    const e = MU.newLevel(lv, 'easy', 1), n = MU.newLevel(lv, 'normal', 1), h = MU.newLevel(lv, 'hard', 1);
    assert.ok(e.mobs.length < n.mobs.length && n.mobs.length < h.mobs.length, `livello ${lv}: ${e.mobs.length}/${n.mobs.length}/${h.mobs.length}`);
    const need = n.mobs.reduce((a, m) => a + m.hunger, 0);
    assert.ok(need > prevNeed, `livello ${lv}: fame totale ${need} ≤ ${prevNeed}`);
    prevNeed = need;
    assert.ok(h.mobs[h.boss].hunger > n.mobs[n.boss].hunger && n.mobs[n.boss].hunger > e.mobs[e.boss].hunger);
  }
});

test('il bot finisce ogni livello a difficoltà normale (e il primo anche a facile e difficile), senza animali nei muri', () => {
  const stats = [];
  const runs = LEVELS.map((lv) => [lv, 'normal']).concat([[1, 'easy'], [1, 'hard'], [4, 'easy']]);
  for (const [lv, d] of runs) {
    const s = MU.newLevel(lv, d, lv * 101);
    const M = MU.map(s);
    const t0 = performance.now();
    let bad = '';
    const mem = { seed: lv };
    const count = {};
    while (!s.won && s.t < 1500) {
      const ev = MU.step(s, DT, bot.think(s, mem));
      for (const e of ev) {
        count[e.type] = (count[e.type] || 0) + 1;
        if (e.type === 'yawn' && e.boss) { const b = s.mobs[s.boss]; if (b.fed < b.hunger - 1e-6) bad = `boss addormentato a fame ${b.fed}/${b.hunger}`; }
      }
      if (s.tick % 6 === 0) for (const m of s.mobs) {
        if (m.st === 'sleep') continue;
        const i = MU.cellAt(M, m.x, m.y);
        if (i < 0 || M.solid[i] || (M.flags[i] & 2)) bad = `${m.k} dentro un muro in ${m.x.toFixed(2)},${m.y.toFixed(2)}`;
      }
      if (bad) break;
    }
    const ms = performance.now() - t0;
    stats.push(`L${lv} ${d}: ${s.t.toFixed(0)} s, addormentati ${s.slept}/${s.total}, segreti ${s.secrets.filter(Boolean).length}/${s.nsec}, stanco ${s.tired}, lanci ${s.moves}, ${ms.toFixed(0)} ms`);
    assert.equal(bad, '', `livello ${lv} (${d}): ${bad}`);
    assert.ok(MU.isWon(s), `livello ${lv} (${d}) non finito dal bot: t=${s.t.toFixed(0)} addormentati ${s.slept}/${s.total} chiavi ${s.p.keys}`);
    assert.equal(MU.progress(s), 1);
    assert.ok(s.mobs[s.boss].st === 'sleep', 'boss addormentato');
    assert.ok(count.asleep >= 1 && count.bossWake >= 1 && count.win === 1);
    const r = MU.rate(s);
    assert.ok(r >= 1 && r <= 3);
    assert.ok(ms < 4000 * SLOW, `simulazione lenta: ${ms.toFixed(0)} ms`);
  }
  if (process.env.MUNCH_STATS) console.log(stats.join('\n'));
});

test('determinismo: stesso seme e stessi comandi → stesso stato; ripresa da JSON a metà livello identica', () => {
  for (const lv of [2, 7]) {
    const play = (s, mem, secs) => { const end = s.t + secs; while (!s.won && s.t < end) MU.step(s, DT, bot.think(s, mem)); };
    const a = MU.newLevel(lv, 'normal', 77), b = MU.newLevel(lv, 'normal', 77);
    play(a, { seed: 1 }, 40); play(b, { seed: 1 }, 40);
    assert.equal(JSON.stringify(a), JSON.stringify(b), `livello ${lv}: due partite uguali divergono`);
    // salvataggio JSON e ripresa: le due copie proseguono identiche
    const c = JSON.parse(JSON.stringify(a));
    assert.ok(MU.okSaved(c));
    play(a, { seed: 2 }, 30); play(c, { seed: 2 }, 30);
    assert.equal(JSON.stringify(a), JSON.stringify(c), `livello ${lv}: la ripresa da JSON diverge`);
  }
});

test('boss: si addormenta solo a fame finita, poi l\'uscita si apre', () => {
  const s = MU.newLevel(1, 'normal', 3), M = MU.map(s), b = s.mobs[s.boss];
  // Hari nell'arena davanti al boss
  s.p.x = b.x; s.p.y = b.y + 2.5; s.p.a = -Math.PI / 2;
  MU.step(s, DT, {});
  assert.equal(s.bossAwake, 1);
  b.fed = b.hunger - 1.5;
  s.p.ammo.berry = 0; s.p.ammo.candy = 50; s.p.has[1] = 1; s.p.w = 1;
  let yawned = false, t = 0;
  while (t < 20 && b.st !== 'sleep') {
    s.p.a = Math.atan2(b.y - s.p.y, b.x - s.p.x);
    s.p.e = 100;
    const ev = MU.step(s, DT, { fire: true });
    for (const e of ev) if (e.type === 'yawn' && e.boss) { yawned = true; assert.ok(b.fed >= b.hunger - 1e-6); }
    if (b.st !== 'yawn' && b.st !== 'sleep') assert.ok(b.fed < b.hunger);
    t += DT;
  }
  assert.ok(yawned && b.st === 'sleep', 'il boss si addormenta');
  assert.equal(s.exitOpen, 1);
  // il cancello del boss si apre
  for (let k = 0; k < 120; k++) MU.step(s, DT, {});
  const gate = M.dyns.findIndex((d) => d.type === 'door' && d.key === 'g');
  assert.ok(s.dyn[gate] >= 0.99);
});

test('animali: il cibo preferito sazia il doppio; sazio sbadiglia e dorme; dormendo non ruba e non blocca', () => {
  const s = MU.newLevel(1, 'normal', 5), M = MU.map(s);
  const m = s.mobs.find((x) => x.k === 'bunny');
  // Hari a 2 caselle, in un punto libero e in vista
  const spot = [[-2, 0], [2, 0], [0, 2], [0, -2]].map(([dx, dy]) => [m.x + dx, m.y + dy]).find(([x, y]) => !M.solid[MU.cellAt(M, x, y)] && MU.los(s, M, x, y, m.x, m.y));
  s.p.x = spot[0]; s.p.y = spot[1]; s.p.a = Math.atan2(m.y - s.p.y, m.x - s.p.x);
  s.mobs = [m, s.mobs[s.boss]]; s.boss = 1;
  m.st = 'chase';
  // fragola = preferito del coniglio: 1 lancio = 2 di sazietà
  m.cd = 9;
  MU.step(s, DT, { fire: true });
  for (let k = 0; k < 40 && m.fed === 0; k++) { s.p.a = Math.atan2(m.y - s.p.y, m.x - s.p.x); MU.step(s, DT, {}); }
  assert.equal(m.fed, 2);
  assert.equal(MU.favOf(m), 'berry');
  m.fed = m.hunger - 0.5;
  for (let k = 0; k < 200 && m.st !== 'sleep'; k++) { s.p.a = Math.atan2(m.y - s.p.y, m.x - s.p.x); MU.step(s, DT, { fire: k % 30 === 0 }); }
  assert.equal(m.st, 'sleep');
  assert.ok(M && s.slept === 1);
  const e0 = s.p.e;
  s.p.x = m.x; s.p.y = m.y;
  for (let k = 0; k < 120; k++) MU.step(s, DT, {});
  assert.equal(s.p.e, e0, 'un animale che dorme non ruba la merenda');
});

test('stanchezza: a energia finita si riparte dalla bandierina, gli animali addormentati restano addormentati', () => {
  const s = MU.newLevel(1, 'normal', 9);
  const sleeper = s.mobs[0];
  sleeper.st = 'sleep'; sleeper.fed = sleeper.hunger; s.slept = 1;
  const flag = s.items.find((it) => it.k === 'F');
  s.p.x = flag.x; s.p.y = flag.y;
  const ev0 = MU.step(s, DT, {});
  assert.ok(ev0.some((e) => e.type === 'checkpoint'));
  s.p.x = 4.5; s.p.y = 3.5; s.p.e = 0;
  s.p.ammo.berry = 0;
  const ev = MU.step(s, DT, {});
  assert.ok(ev.some((e) => e.type === 'tired'));
  assert.equal(s.tired, 1);
  assert.ok(Math.abs(s.p.x - flag.x) < 0.01 && Math.abs(s.p.y - flag.y) < 0.01 && s.p.e === MU.MAXE);
  assert.ok(s.p.ammo.berry > 0, 'munizioni almeno quelle della bandierina');
  assert.equal(sleeper.st, 'sleep');
  assert.equal(s.slept, 1);
});

test('ascensore: sale con Hari sopra, aspetta in cima e torna giù da solo', () => {
  const s = MU.newLevel(2, 'normal', 1), M = MU.map(s);
  const k = M.dyns.findIndex((d) => d.type === 'lift'), d = M.dyns[k];
  const x = (d.i % M.W) + 0.5, y = ((d.i / M.W) | 0) + 0.5;
  s.mobs = s.mobs.filter((m) => m.boss); s.boss = 0;
  s.p.x = x; s.p.y = y - 1; s.p.a = Math.PI / 2;
  for (let t = 0; t < 0.4; t += DT) MU.step(s, DT, { my: 1 });
  assert.equal(MU.cellAt(M, s.p.x, s.p.y), d.i, 'Hari è sull\'ascensore');
  let top = 0;
  for (let t = 0; t < 4; t += DT) { MU.step(s, DT, {}); top = Math.max(top, s.dyn[k]); }
  assert.equal(top, d.hi, 'arriva in cima');
  assert.ok(Math.abs(s.p.z - d.hi) < 0.05 || s.dyn[k] < d.hi, 'Hari sale con lui');
  for (let t = 0; t < 4; t += DT) MU.step(s, DT, {});
  assert.ok(s.dyn[k] < d.hi, 'dopo l\'attesa torna giù');
});

test('porte: le normali si aprono da sole vicino, quelle con la chiave solo con il biscotto giusto', () => {
  const s = MU.newLevel(1, 'normal', 1), M = MU.map(s);
  s.mobs = s.mobs.filter((m) => m.boss); s.boss = 0;
  const red = M.dyns.findIndex((d) => d.type === 'door' && d.key === 'r');
  const di = M.dyns[red].i, x = (di % M.W) + 0.5, y = ((di / M.W) | 0) + 0.5;
  s.p.x = x; s.p.y = y - 1; s.p.a = Math.PI / 2;
  let locked = false;
  for (let t = 0; t < 1; t += DT) for (const e of MU.step(s, DT, { my: 1 })) if (e.type === 'locked') locked = true;
  assert.ok(locked && s.dyn[red] === 0, 'senza chiave resta chiusa');
  s.p.keys = 'r';
  for (let t = 0; t < 1.5; t += DT) MU.step(s, DT, {});
  assert.equal(s.dyn[red], 1, 'con il biscotto cuore si apre');
});

test('progress e rate: 0 all\'inizio, cresce con gli animali addormentati, ≥ 0,86 col boss sveglio; fragoline 1..3', () => {
  const s = MU.newLevel(3, 'normal', 1);
  assert.equal(MU.progress(s), 0);
  s.slept = Math.floor(s.total / 2);
  const p1 = MU.progress(s);
  assert.ok(p1 > 0.3 && p1 < 0.85);
  s.bossAwake = 1;
  assert.ok(MU.progress(s) >= 0.86 && MU.progress(s) < 1);
  s.won = 1;
  assert.equal(MU.progress(s), 1);
  assert.ok(MU.rate(s) >= 1 && MU.rate(s) <= 3);
  assert.ok(MU.par(s) > 60);
  assert.ok(MU.okSaved(JSON.parse(JSON.stringify(s))));
  assert.equal(MU.okSaved({ v: 1 }), false);
});

test('nuova partita veloce (< 10 ms) e passo della simulazione leggero', () => {
  for (const lv of LEVELS) {
    const t0 = performance.now();
    for (let k = 0; k < 10; k++) MU.newLevel(lv, 'hard', k);
    assert.ok((performance.now() - t0) / 10 < 10 * SLOW, `livello ${lv}`);
  }
});
