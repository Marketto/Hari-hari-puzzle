// Unit test Hari Merenda. Per ogni livello e difficoltà un ORACOLO indipendente dal codice di gioco (tests/_munch-oracle.mjs:
// rilegge la griglia con regole proprie) verifica con una BFS sugli stati "casella + chiavi + interruttori + boss":
// chiavi, arena del boss, uscita e segreti raggiungibili, nessuna posizione senza uscita, cibo raggiungibile ≥ 1,3 × fame.
// Poi un bot (tests/_munch-bot.mjs) gioca davvero ogni livello con la simulazione deterministica e lo finisce.
// Altri controlli: determinismo col seme, ripresa da JSON identica a metà livello, nessun animale nei muri, boss che si
// addormenta solo a fame finita, ascensori, stanchezza (si riparte dalla bandierina e il mondo resta), difficoltà.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.mjs';
import { verify, model, widthCheck } from './_munch-oracle.mjs';
import { munchBot } from './_munch-bot.mjs';
const SLOW = process.env.CI ? 3 : 1;

const HH = load('src/core/rng.js', 'src/games/munch-logic.js', 'src/games/munch-levels-a.js', 'src/games/munch-levels-b.js', 'src/games/toon3d.js', 'src/games/munch-models.js');
const MU = HH.munch;
const DT = MU.DT;
const bot = munchBot(HH);
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8];
const DIFFS = ['easy', 'normal', 'hard'];

/* ---------- controllo geometrico INDIPENDENTE della compenetrazione ----------
 * Muri, interruttori e finestre dalla griglia letta dall'oracolo (model), porte chiuse dallo stato; cerchi esatti
 * (distanza dal rettangolo della casella), non il quadrato che usa il gioco. */
const MODELS = {};
const modelOf = (lv) => MODELS[lv] || (MODELS[lv] = model(HH.munchLevels[lv]));
function wallPen(s, lv, x, y, r) {
  const Mo = modelOf(lv), M = MU.map(s);
  let worst = 0;
  for (let cy = Math.floor(y - r); cy <= Math.floor(y + r); cy++) for (let cx = Math.floor(x - r); cx <= Math.floor(x + r); cx++) {
    const out = cx < 0 || cy < 0 || cx >= Mo.W || cy >= Mo.H;
    const i = cy * Mo.W + cx, c = out ? null : Mo.cells[i];
    const closed = out || c.kind === 'wall' || c.kind === 'switch' || c.kind === 'window' || (c.kind === 'door' && s.dyn[M.dyn[i]] < 0.2);
    if (!closed) continue;
    const dx = Math.max(cx - x, 0, x - (cx + 1)), dy = Math.max(cy - y, 0, y - (cy + 1));
    worst = Math.max(worst, r - Math.hypot(dx, dy));
  }
  return worst;
}
const zOver = (z0, h0, z1, h1) => z0 < z1 + h1 - 0.05 && z1 < z0 + h0 - 0.05;
const TOL = 0.02;   // tolleranza di sovrapposizione (caselle)
// tutte le entità: niente dentro i muri, niente animali uno dentro l'altro, Hari mai dentro un animale sveglio
function bodies(s, lv) {
  const p = s.p;
  let e = '';
  if (wallPen(s, lv, p.x, p.y, MU.PR) > 1e-6) return `Hari nel muro in ${p.x.toFixed(2)},${p.y.toFixed(2)}`;
  for (const m of s.mobs) {
    const r = MU.rOf(m);
    if (wallPen(s, lv, m.x, m.y, r) > 1e-6) return `${m.k} (${m.st}) nel muro in ${m.x.toFixed(2)},${m.y.toFixed(2)}`;
    if (m.st === 'under' || m.st === 'dig') continue;
    if (m.st !== 'sleep' && m.st !== 'yawn' && zOver(p.z, MU.PH, m.z, MU.hOf(m)) && MU.PR + r - Math.hypot(m.x - p.x, m.y - p.y) > TOL) return `Hari dentro ${m.k} (${m.st})`;
    for (const n of s.mobs) {
      if (n === m || n.st === 'under' || n.st === 'dig' || !zOver(m.z, MU.hOf(m), n.z, MU.hOf(n))) continue;
      const o = r + MU.rOf(n) - Math.hypot(m.x - n.x, m.y - n.y);
      if (o > TOL) e = `${m.k} (${m.st}) dentro ${n.k} (${n.st}) di ${o.toFixed(3)}`;
    }
    if (e) return e;
  }
  const M = MU.map(s);
  for (const b of s.shots) { const i = MU.cellAt(M, b.x, b.y); if (i < 0 || M.solid[i]) return `lancio dentro un muro in ${b.x.toFixed(2)},${b.y.toFixed(2)}`; }
  for (const b of s.blobs) { const i = MU.cellAt(M, b.x, b.y); if (i < 0 || M.solid[i]) return `spruzzo dentro un muro in ${b.x.toFixed(2)},${b.y.toFixed(2)}`; }
  return '';
}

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

test('il bot finisce ogni livello a difficoltà normale (e alcuni a facile e difficile), senza compenetrazioni (muri, animali, Hari, lanci)', () => {
  const stats = [];
  const runs = LEVELS.map((lv) => [lv, 'normal']).concat([[1, 'easy'], [1, 'hard'], [4, 'easy'], [8, 'hard']]);
  for (const [lv, d] of runs) {
    const s = MU.newLevel(lv, d, lv * 101);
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
      if (s.tick % 2 === 0) bad = bodies(s, lv) || bad;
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
    assert.ok(ms < 6000 * SLOW, `simulazione lenta: ${ms.toFixed(0)} ms`);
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
  // davanti alla porta, da un lato libero, guardandola
  const [ox, oy] = [[-1, 0], [1, 0], [0, -1], [0, 1]].find(([dx, dy]) => { const j = MU.cellAt(M, x + dx, y + dy); return j >= 0 && !M.solid[j] && M.dyn[j] < 0; });
  s.p.x = x + ox; s.p.y = y + oy; s.p.a = Math.atan2(-oy, -ox);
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

test('larghezza minima di passaggio: tutto ciò che serve si raggiunge da corridoi larghi almeno 3 caselle (porte e brevi passaggi a parte)', () => {
  for (const lv of LEVELS) {
    const r = widthCheck(HH.munchLevels[lv]);
    assert.deepEqual(r.problems, [], `livello ${lv}: ${r.problems.join('; ')}`);
    assert.ok(r.wideShare > 0.5, `livello ${lv}: solo ${(r.wideShare * 100).toFixed(0)}% di pavimento largo`);
  }
  // e il controllo se ne accorge: due stanze unite da un corridoio largo 1 (o 2) lungo 6
  for (const wide of [1, 2]) {
    const rows = Array.from({ length: 9 }, (_, y) => (y === 0 || y === 8 ? '#'.repeat(20) : '#.....#' + (y >= 4 && y < 4 + wide ? '......' : '######') + '.....##'.slice(0, 7)));
    rows[4] = rows[4].slice(0, 2) + '@' + rows[4].slice(3, 16) + 'X' + rows[4].slice(17);
    const L = { id: 99, ceil: 2, map: rows };
    assert.ok(widthCheck(L).problems.length > 0, `un passaggio largo ${wide} deve essere segnalato`);
  }
});

// animale finto per i test: come lo crea il gioco, in uno stato di partenza adatto alla specie
function mob(kind, x, y, boss) {
  const K = boss ? MU.BOSSES[kind] : MU.KINDS[kind];
  const st = boss ? 'chase' : { mole: 'under', hamster: 'roll', penguin: 'waddle', panda: 'sit' }[kind] || 'chase';
  return { k: kind, boss: boss ? 1 : 0, x, y, z: K.fly || 0, hx: x, hy: y, a: 0, fed: 0, hunger: 99, st, t: 0, cd: 0, slow: 0, eat: 0, vx: 1, vy: 0.3, seen: 0, ph: 0, pi: 0, act: 2, minion: 0, vis: 1 };
}

test('compenetrazione sotto stress: 24 animali a caso di ogni specie, Hari che corre, gira e lancia a caso, migliaia di passi', () => {
  const kinds = Object.keys(MU.KINDS);
  let steps = 0;
  for (const lv of LEVELS) {
    const s = MU.newLevel(lv, 'hard', 1000 + lv), M = MU.map(s), rnd = HH.rng(lv * 31 + 7);
    s.p.e = 1e9;
    // animali in caselle libere attorno all'inizio (senza sovrapporsi), più quelli del livello
    for (let k = 0; k < 400 && s.mobs.length < s.total + 24; k++) {
      const x = 1.5 + Math.floor(rnd() * (M.W - 2)), y = 1.5 + Math.floor(rnd() * (M.H - 2)), kind = kinds[Math.floor(rnd() * kinds.length)];
      const m = mob(kind, x, y, false);
      if (wallPen(s, lv, x, y, MU.rOf(m)) > 0 || !MU.fits(s, M, x, y, MU.rOf(m), MU.floorUnder(s, M, x, y, 0.3), MU.STEP, 0.7, !!MU.KINDS[kind].fly)) continue;
      m.z = MU.floorUnder(s, M, x, y, 0.1) + (MU.KINDS[kind].fly || 0);
      if (s.mobs.some((o) => Math.hypot(o.x - x, o.y - y) < MU.rOf(o) + MU.rOf(m) + 0.05) || Math.hypot(s.p.x - x, s.p.y - y) < 1) continue;
      s.mobs.push(m);
    }
    s.bossAwake = 1; s.mobs[s.boss].st = 'chase';
    const inp = { mx: 0, my: 0, turn: 0, fire: false, use: false, weapon: -1 };
    for (let t = 0; t < 3000; t++) {
      if (t % 40 === 0) { inp.mx = rnd() * 2 - 1; inp.my = rnd() * 2 - 1; inp.turn = (rnd() - 0.5) * 0.3; inp.fire = rnd() < 0.5; inp.weapon = Math.floor(rnd() * 5); }
      MU.step(s, DT, inp);
      // fame infinita: restano svegli e si muovono sempre
      for (const m of s.mobs) if (m.st !== 'sleep' && m.st !== 'yawn') m.fed = Math.min(m.fed, m.hunger - 2);
      Object.keys(s.p.ammo).forEach((a) => { s.p.ammo[a] = 50; });
      const bad = bodies(s, lv);
      assert.equal(bad, '', `livello ${lv}, passo ${t}: ${bad}`);
      steps++;
    }
  }
  assert.ok(steps >= 24000);
});

test('Hari non passa mai attraverso un muro, nemmeno velocissimo; i lanci non attraversano muri né spigoli', () => {
  for (const lv of [1, 4, 8]) {
    const s = MU.newLevel(lv, 'normal', 3), M = MU.map(s), rnd = HH.rng(lv);
    s.mobs = s.mobs.filter((m) => m.boss); s.boss = 0; s.mobs[0].st = 'sleep';
    for (let k = 0; k < 600; k++) {
      // velocità assurde (60 caselle al secondo) in ogni direzione
      const a = rnd() * Math.PI * 2, c0 = MU.cellAt(M, s.p.x, s.p.y);
      s.p.vx = Math.cos(a) * 60; s.p.vy = Math.sin(a) * 60;
      MU.step(s, DT, { my: 1, turn: a - s.p.a });
      const c1 = MU.cellAt(M, s.p.x, s.p.y);
      assert.ok(wallPen(s, lv, s.p.x, s.p.y, MU.PR) <= 1e-6, `livello ${lv}: Hari nel muro`);
      assert.ok(Math.abs((c1 % M.W) - (c0 % M.W)) <= 1 && Math.abs(((c1 / M.W) | 0) - ((c0 / M.W) | 0)) <= 1, `livello ${lv}: Hari ha saltato una casella`);
    }
  }
  // lanci in diagonale verso uno spigolo vivo: spariscono sul muro, mai dall'altra parte
  const s = MU.newLevel(1, 'normal', 1), M = MU.map(s);
  s.mobs = s.mobs.filter((m) => m.boss); s.boss = 0;
  // spigolo del muro del prato (x = 14 pieno da y = 0 a 3, varco da 4): Hari a sinistra in basso, mira a nord-est
  s.p.x = 12.5; s.p.y = 5.5; s.p.a = -Math.PI / 4; s.p.cd = 0;
  let seenBeyond = false;
  for (let k = 0; k < 120; k++) {
    MU.step(s, DT, { fire: true });
    for (const b of s.shots) { const i = MU.cellAt(M, b.x, b.y); assert.ok(i >= 0 && !M.solid[i]); if (b.x > 14 && b.y < 4) seenBeyond = true; }
  }
  assert.ok(!seenBeyond, 'nessun lancio oltre lo spigolo');
});

test('il boss nasce dentro l\'arena senza toccare i muri; gli aiutanti si addormentano col boss', () => {
  for (const lv of LEVELS) for (const d of DIFFS) {
    const s = MU.newLevel(lv, d, 5), b = s.mobs[s.boss];
    assert.ok(wallPen(s, lv, b.x, b.y, MU.rOf(b)) <= 0, `livello ${lv} ${d}: boss nel muro`);
    const M = MU.map(s);
    assert.ok(M.arena[MU.cellAt(M, b.x, b.y)], `livello ${lv}: boss fuori dall'arena`);
  }
  const s = MU.newLevel(2, 'normal', 4), b = s.mobs[s.boss];
  s.p.x = b.x; s.p.y = b.y + 3; s.p.a = -Math.PI / 2; s.p.e = 1e9;
  MU.step(s, DT, {});
  const helper = mob('raccoon', b.x + 2, b.y, false); helper.minion = 1; helper.hunger = 3; s.mobs.push(helper);
  b.fed = b.hunger - 0.1; b.st = 'chase';
  s.p.has[1] = 1; s.p.ammo.candy = 40; s.p.w = 1;
  for (let t = 0; t < 600 && helper.st !== 'sleep'; t++) { s.p.a = Math.atan2(b.y - s.p.y, b.x - s.p.x); MU.step(s, DT, { fire: b.st !== 'yawn' && b.st !== 'sleep' }); }
  assert.equal(b.st, 'sleep');
  assert.equal(helper.st, 'sleep', 'l\'aiutante dorme anche lui');
});

test('salvataggi con le mappe vecchie: la partita a metà livello riparte dall\'inizio di quel livello, senza errori', () => {
  const s = MU.newLevel(5, 'hard', 9);
  for (let t = 0; t < 300; t++) MU.step(s, DT, { my: 1, turn: 0.01 });
  const cur = JSON.parse(JSON.stringify(s));
  assert.ok(MU.okSaved(cur), 'un salvataggio di queste mappe si riprende');
  assert.equal(MU.restore(cur, 5, 'normal', 1), cur);
  // salvataggio della versione precedente (mappe v1: niente mv, altre misure)
  const old = JSON.parse(JSON.stringify(s));
  delete old.mv; old.seen = new Array(24 * 18).fill(0); old.dyn = [0, 0, 1];
  assert.equal(MU.okSaved(old), false);
  const r = MU.restore(old, 5, 'normal', 7);
  assert.equal(r.level, 5, 'stesso livello');
  assert.equal(r.t, 0, 'dall\'inizio');
  assert.equal(r.diff, 'hard', 'stessa difficoltà');
  assert.equal(r.mv, MU.MAPV);
  assert.ok(MU.okSaved(r));
  for (let t = 0; t < 60; t++) MU.step(r, DT, { my: 1 });
  // salvataggio rovinato o già vinto: livello richiesto, partita nuova
  assert.equal(MU.restore(null, 3, 'easy', 1).level, 3);
  assert.equal(MU.restore({ v: 1, level: 0 }, 2, 'normal', 1).level, 2);
});

/* ---------- 3D: modelli cel shaded (toon3d.js + munch-models.js) ---------- */
const T3 = HH.toon3d, MM = HH.munchModels;
const ALL = [...Object.keys(MU.KINDS).map((k) => [k, false]), ...Object.keys(MU.BOSSES).map((k) => [k, true])];
const STATES = [{ st: 'chase', walk: 1.3, spd: 1 }, { st: 'chase', eat: 0.8, t: 0.3 }, { st: 'yawn', k: 0.5 }, { st: 'sleep', t: 2 }, { st: 'idle' }, { st: 'back', walk: 2, spd: 1 },
  { st: 'stomp', mt: 0.3 }, { st: 'stomp', mt: 0.5 }, { st: 'charge', mt: 0.2 }, { st: 'charge', mt: 0.8 }, { st: 'spit', mt: 0.4 }, { st: 'leap' }, { st: 'dizzy', t: 1 },
  { st: 'aim', t: 0.4 }, { st: 'slide' }, { st: 'roll', roll: 2, walk: 1 }, { st: 'under', walk: 1 }, { st: 'up', k: 0.5 }, { st: 'sit', t: 1 }, { st: 'chase', fly: 1, t: 0.7 }];
function posed(m, I) {
  const P = MM.pose(m, Object.assign({ t: 0, k: 0, mt: 0, walk: 0, spd: 0, eat: 0, fly: 0, roll: 0, spit: 0, cast: 0, seed: 0 }, I));
  const mesh = m.mesh[0];
  T3.poseMats(mesh, P, m.mats);
  let rmax = 0, top = 0, bot = 9;
  for (let v = 0; v < mesh.nv; v++) {
    const k = mesh.vb[v] * 12, M = m.mats, x = mesh.vx[v], y = mesh.vy[v], z = mesh.vz[v];
    if (Math.abs(M[k]) + Math.abs(M[k + 5]) + Math.abs(M[k + 10]) < 1e-6) continue;   // osso nascosto
    const X = M[k] * x + M[k + 1] * y + M[k + 2] * z + M[k + 3], Y = M[k + 4] * x + M[k + 5] * y + M[k + 6] * z + M[k + 7], Z = M[k + 8] * x + M[k + 9] * y + M[k + 10] * z + M[k + 11];
    rmax = Math.max(rmax, Math.hypot(X, Z)); top = Math.max(top, Y); bot = Math.min(bot, Y);
  }
  return { r: rmax * m.scale, top: top * m.scale, bot: bot * m.scale };
}

test('3D: 13 animali e 8 boss, ingombro dentro il raggio di collisione (anche in movimento), altezze giuste, LOD più leggero', () => {
  for (const [k, boss] of ALL) {
    const m = MM.get(k, boss), K = boss ? MU.BOSSES[k] : MU.KINDS[k];
    assert.ok(m.mesh[0].nt > 400 && m.mesh[0].nt < 4500, `${k}: ${m.mesh[0].nt} triangoli`);
    assert.ok(m.mesh[1].nt < m.mesh[0].nt * 0.55, `${k}: LOD lontano ${m.mesh[1].nt}`);
    const rest = posed(m, { st: 'chase' });
    assert.ok(rest.r <= K.r * 1.06 + 1e-6, `${k}: a riposo esce dal raggio (${rest.r.toFixed(3)} > ${K.r})`);
    assert.ok(m.hgt >= K.h * 0.9 && m.hgt <= K.h * 1.35, `${k}: alto ${m.hgt.toFixed(2)} (logica ${K.h})`);
    for (const I of STATES) {
      const p = posed(m, I);
      assert.ok(p.r <= K.r * 1.35, `${k} ${I.st}: ingombro ${p.r.toFixed(3)} > 1,35 × ${K.r}`);
      assert.ok(p.top <= m.hgt * 1.4 + 0.15, `${k} ${I.st}: troppo alto`);
    }
  }
});

test('3D: profondità per pixel (un muro più vicino copre il modello, uno più lontano no), contorno, si vede da ogni lato', () => {
  const W = 160, H = 120, buf = new Uint32Array(W * H), zb = new Float32Array(W * H), idb = new Uint16Array(W * H);
  const r = T3.renderer();
  r.target(buf, zb, idb, W, H);
  r.camera(0, 0, 0, 0.45, H * 0.9, H / 2);
  const m = MM.get('bunny', false), pal = new Uint32Array(m.cols.length * 3).fill(0xff00ff00), INK = 0xff0000ff;
  T3.poseMats(m.mesh[0], MM.pose(m, { st: 'chase', t: 0, walk: 0, spd: 0, eat: 0, k: 0 }), m.mats);
  const draw = (wallD, a = Math.PI) => {
    buf.fill(0); idb.fill(0);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) zb[y * W + x] = x < W / 2 ? 1 / wallD : 0;   // muro a sinistra
    const o = { x: 1.6, y: 0, z: 0, a, s: m.scale, id: 7 };
    r.draw(m.mesh[0], m.mats, o, pal);
    r.outline(o, INK, 0.03, 1);
    let left = 0, right = 0, ink = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = buf[y * W + x]; if (c) { if (x < W / 2) left++; else right++; if (c === INK) ink++; } }
    return { left, right, ink, o };
  };
  const near = draw(1.0), far = draw(5);
  assert.equal(near.left, 0, 'il muro più vicino copre la metà sinistra');
  assert.ok(near.right > 200, 'la metà destra si vede');
  assert.ok(far.left > 200 && far.right > 200, 'con il muro dietro si vede tutto');
  assert.ok(far.ink > 60, 'contorno scuro');
  // da ogni angolazione una sagoma piena (niente facce mancanti), in profilo più stretta che di fronte
  const counts = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6].map((a) => { const q = draw(9, a); return q.left + q.right; });
  assert.ok(Math.min(...counts) > Math.max(...counts) * 0.45, `sagome: ${counts.join(', ')}`);
});

test('3D: prestazioni del disegno dei modelli (10 animali + boss), in Node', () => {
  const W = 480, H = 270, buf = new Uint32Array(W * H), zb = new Float32Array(W * H), idb = new Uint16Array(W * H);
  const r = T3.renderer();
  r.target(buf, zb, idb, W, H);
  r.camera(0, 0, 0, 0.5, H * 0.9, H / 2);
  const list = ['bunny', 'squirrel', 'fox', 'owl', 'raccoon', 'penguin', 'goat', 'bee', 'octopus', 'panda'].map((k, i) => [k, false, 2.5 + i * 0.9, (i - 4.5) * 0.45]).concat([['dragon', true, 3.2, 0]]);
  const frame = () => {
    zb.fill(0); idb.fill(0);
    list.forEach(([k, boss, d, lat], i) => {
      const m = MM.get(k, boss), sh = (m.hgt * H * 0.9) / d, mesh = m.mesh[sh > 64 ? 0 : 1];
      T3.poseMats(mesh, MM.pose(m, { st: 'chase', t: i, walk: i, spd: 1, eat: 0, k: 0 }), m.mats);
      const o = { x: d, y: lat * d * 0.4, z: 0, a: Math.PI + 0.3, s: m.scale, id: i + 1 };
      r.draw(mesh, m.mats, o, new Uint32Array(m.cols.length * 3).fill(0xffffffff));
      r.outline(o, 0xff000000, 0.03, 1);
    });
  };
  for (let i = 0; i < 20; i++) frame();
  const t0 = performance.now();
  for (let i = 0; i < 60; i++) frame();
  const ms = (performance.now() - t0) / 60;
  if (process.env.MUNCH_STATS) console.log(`modelli 3D: ${ms.toFixed(2)} ms a fotogramma (480×270, 10 animali + boss)`);
  assert.ok(ms < 12 * SLOW, `${ms.toFixed(2)} ms`);
});
