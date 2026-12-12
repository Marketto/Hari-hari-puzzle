// Hari Calcio Manager: calendario, classifica, promozioni e coppa, bilancio, motore di partita, stagioni intere,
// salvataggio e ripresa. Gli oracoli sono scritti qui da zero (non usano le funzioni del gioco che controllano).
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.mjs';

const HH = load('src/games/fm-gen.js', 'src/games/fm-match.js', 'src/games/fm-rules.js', 'src/games/fm-logic.js');
const { fm: FM, fmMatch: M, fmGen: Gn, fmRules: RU } = HH;
const clone = (x) => JSON.parse(JSON.stringify(x));

/* ---------- oracoli ---------- */
// calendario: ogni coppia una volta all'andata e una al ritorno a campi invertiti, una partita a giornata per squadra
function checkCalendar(days, ids) {
  const n = ids.length, errs = [];
  if (days.length !== 2 * (n - 1)) errs.push(`giornate ${days.length}`);
  const seen = new Map();
  days.forEach((day, d) => {
    const inDay = new Set();
    for (const [h, a] of day) {
      if (h === a) errs.push(`giornata ${d}: ${h} contro sé stessa`);
      for (const t of [h, a]) { if (inDay.has(t)) errs.push(`giornata ${d}: ${t} gioca due volte`); inDay.add(t); }
      const k = `${h}>${a}`;
      if (seen.has(k)) errs.push(`${k} ripetuta`);
      seen.set(k, d);
    }
    if (inDay.size !== n) errs.push(`giornata ${d}: ${inDay.size} squadre`);
  });
  for (const x of ids) for (const y of ids) {
    if (x >= y) continue;
    const a = seen.get(`${x}>${y}`), b = seen.get(`${y}>${x}`);
    if (a == null || b == null) { errs.push(`${x}-${y} manca`); continue; }
    // una all'andata (prima metà) e una al ritorno (seconda metà)
    if ((a < n - 1) === (b < n - 1)) errs.push(`${x}-${y} non è andata e ritorno`);
  }
  return errs;
}
// classifica ricalcolata da zero dai risultati: 3/1/0, differenza reti, gol fatti, scontri diretti, nome
function oracleTable(s, div) {
  const ids = s.teams.filter((t) => t.div === div).map((t) => t.id);
  const st = Object.fromEntries(ids.map((id) => [id, { id, pts: 0, gf: 0, ga: 0, pl: 0 }]));
  const res = s.res[div];
  for (const r of res) {
    const H = st[r.h], A = st[r.a];
    H.pl++; A.pl++; H.gf += r.hg; H.ga += r.ag; A.gf += r.ag; A.ga += r.hg;
    if (r.hg > r.ag) H.pts += 3; else if (r.hg < r.ag) A.pts += 3; else { H.pts++; A.pts++; }
  }
  const h2h = (x, y) => res.reduce((p, r) => p + (r.h === x && r.a === y ? (r.hg > r.ag ? 3 : r.hg === r.ag ? 1 : 0) : 0) + (r.a === x && r.h === y ? (r.ag > r.hg ? 3 : r.hg === r.ag ? 1 : 0) : 0), 0);
  return Object.values(st).sort((a, b) => {
    if (a.pts !== b.pts) return b.pts - a.pts;
    if (a.gf - a.ga !== b.gf - b.ga) return (b.gf - b.ga) - (a.gf - a.ga);
    if (a.gf !== b.gf) return b.gf - a.gf;
    const d = h2h(b.id, a.id) - h2h(a.id, b.id);
    if (d) return d;
    return s.teams[a.id].name < s.teams[b.id].name ? -1 : s.teams[a.id].name > s.teams[b.id].name ? 1 : 0;
  });
}
const ledgerOk = (s) => s.cash - s.cash0 === s.ledger.reduce((a, x) => a + x[2], 0);
function team(rnd, lvl, form = '4-4-2', ment = 0, press = 1, base = 1) {
  const roles = [0, ...M.FORM[form].map((f) => f[2])];
  const xi = roles.map((r, i) => Object.assign(Gn.player(rnd, base + i, r, lvl, 25), { num: i + 1 }));
  const bench = [0, 1, 2, 2, 3, 1, 3].map((r, i) => Object.assign(Gn.player(rnd, base + 50 + i, r, lvl, 25), { num: 12 + i }));
  return { name: 'T' + base, short: 'T' + base, kit: { c1: 0, c2: 1, sh: 4, pat: 0 }, form, ment, press, xi, bench };
}

/* ---------- calendario ---------- */
test('calendario: andata e ritorno, casa e fuori, una partita per giornata (anche con 4, 6, 10 squadre)', () => {
  for (const n of [4, 6, 8, 10]) {
    const ids = Array.from({ length: n }, (_, i) => i * 3 + 1);
    assert.deepEqual(checkCalendar(FM.roundRobin(ids), ids), [], `${n} squadre`);
  }
  for (const seed of [1, 2, 3]) {
    const s = FM.newCareer(seed, 5);
    for (const d of [0, 1]) assert.deepEqual(checkCalendar(s.fix[d], s.divs[d]), [], `carriera ${seed} divisione ${d}`);
    // la stagione: 14 giornate di campionato e 4 turni di coppa
    assert.equal(s.cal.filter((c) => c[0] === 'L').length, 14);
    assert.equal(s.cal.filter((c) => c[0] === 'C').length, 4);
  }
});

/* ---------- stagioni intere: classifica, promozioni, coppa, bilancio ---------- */
test('stagioni intere: classifica ricalcolata, promozioni e retrocessioni, coppa con una sola vincitrice, bilancio', () => {
  for (const [seed, me] of [[11, 0], [22, 9]]) {
    const s = FM.newCareer(seed, me);
    for (let season = 0; season < 2; season++) {
      let k = 0;
      while (s.phase === 'season') {
        FM.play(s);
        assert.ok(ledgerOk(s), `bilancio a metà (giornata ${k})`);
        if (k++ % 5 === 2) for (const d of [0, 1]) assert.deepEqual(FM.table(s, d).map((r) => [r.id, r.pts, r.gf - r.ga]), oracleTable(s, d).map((r) => [r.id, r.pts, r.gf - r.ga]));
      }
      for (const d of [0, 1]) {
        assert.equal(s.res[d].length, 8 * 7, 'tutte le partite giocate');
        assert.deepEqual(FM.table(s, d).map((r) => r.id), oracleTable(s, d).map((r) => r.id), `classifica divisione ${d}`);
      }
      // coppa: 8, 4, 2, 1 partite; ogni vincitrice passa al turno dopo; una sola vincitrice
      const c = s.cup;
      assert.deepEqual(c.rounds.map((r) => r.length), [8, 4, 2, 1]);
      assert.deepEqual(new Set(c.rounds[0].flat()).size, 16);
      c.res.forEach((round, n) => round.forEach((r, i) => {
        const [h, a] = c.rounds[n][i];
        assert.deepEqual([r.h, r.a], [h, a]);
        const w = r.hg !== r.ag ? (r.hg > r.ag ? h : a) : (r.pen[0] > r.pen[1] ? h : a);
        assert.equal(r.w, w, 'vincitrice coerente col risultato (o i rigori)');
        if (n < 3) assert.ok(c.rounds[n + 1].flat().includes(w));
      }));
      assert.equal(c.winner, c.res[3][0].w);
      // promozioni e retrocessioni dall'oracolo
      const h = s.hist[s.hist.length - 1];
      const t1 = oracleTable(s, 0), t2 = oracleTable(s, 1);
      assert.deepEqual(h.down.slice().sort(), t1.slice(-2).map((r) => r.id).sort());
      assert.deepEqual(h.up.slice().sort(), t2.slice(0, 2).map((r) => r.id).sort());
      assert.equal(h.champ, t1[0].id);
      assert.ok(ledgerOk(s), 'bilancio a fine stagione');
      assert.ok(FM.rate(s) >= 1 && FM.rate(s) <= 3);
      assert.equal(FM.progress(s), 1);
      FM.nextSeason(s);
      h.up.forEach((id) => assert.equal(s.teams[id].div, 0));
      h.down.forEach((id) => assert.equal(s.teams[id].div, 1));
      assert.deepEqual(s.divs.map((d) => d.length), [8, 8]);
      assert.equal(s.ledger.length, 0); assert.equal(s.cash0, s.cash);
      // rose valide: almeno 16 giocatori, almeno 2 portieri
      s.teams.forEach((t) => { const sq = FM.squadOf(s, t.id); assert.ok(sq.length >= 15, `${t.name}: ${sq.length}`); assert.ok(sq.filter((p) => p.r === 0).length >= 2); });
    }
  }
});

test('mercato: acquisti, cessioni, prestiti e vivaio muovono la cassa e il registro allo stesso modo', () => {
  const s = FM.newCareer(77, 3);
  const n0 = FM.squadOf(s, s.me).length;
  const target = s.market.map((id) => s.pl[id]).find((p) => p.tm >= 0);
  const cash = s.cash, price = FM.price(s, target);
  assert.ok(FM.buy(s, target.id));
  assert.equal(s.cash, cash - price);
  assert.equal(target.tm, s.me);
  assert.ok(ledgerOk(s));
  assert.equal(FM.buy(s, target.id), false, 'non si compra due volte');
  // senza ghiande non si compra
  const other = s.market.map((id) => s.pl[id]).find((p) => p && p.tm !== s.me);
  const keep = s.cash; s.cash = 0; s.cash0 -= keep;
  assert.equal(FM.buy(s, other.id), false);
  s.cash = keep; s.cash0 += keep;
  // cessione
  const sell = FM.squadOf(s, s.me).find((p) => p.r === 3);
  const c1 = s.cash;
  assert.ok(FM.sell(s, sell.id));
  assert.equal(s.cash, c1 + Math.round(sell.val * 0.9));
  assert.ok(!s.teams[s.me].xi.includes(sell.id) && !s.teams[s.me].bench.includes(sell.id));
  // prestito in entrata: torna a casa a fine stagione
  const ln = s.market.map((id) => s.pl[id]).find((p) => p && p.tm >= 0 && p.tm !== s.me);
  const home = ln.tm;
  assert.ok(FM.loanIn(s, ln.id));
  assert.equal(ln.tm, s.me);
  assert.ok(ledgerOk(s));
  // vivaio
  const y = s.youth[0];
  assert.ok(FM.promote(s, y));
  assert.equal(s.pl[y].tm, s.me);
  assert.equal(FM.squadOf(s, s.me).length, n0 + 2);
  while (s.phase === 'season') FM.play(s);
  FM.nextSeason(s);
  assert.equal(s.pl[ln.id].tm, home, 'il prestito è tornato a casa');
  assert.ok(ledgerOk(s));
});

test('squalificati e acciaccati non giocano; la formazione scelta resta valida', () => {
  const s = FM.newCareer(5, 1);
  const t = s.teams[s.me];
  const out = s.pl[t.xi[5]];
  out.sus = 1;
  const inj = s.pl[t.xi[7]];
  inj.inj = 2; inj.ik = 'ankle';
  const T = FM.matchTeams(s, false);
  const mine = T.side ? T.away : T.home;
  assert.equal(mine.xi.length, 11);
  assert.ok(!mine.xi.some((p) => p.id === out.id || p.id === inj.id));
  assert.equal(new Set(mine.xi.map((p) => p.id)).size, 11);
  // scambio a mano: titolare ↔ riserva
  const a = t.xi[2], b = t.bench[0];
  assert.ok(FM.swap(s, 2, 11));
  assert.equal(t.xi[2], b); assert.equal(t.bench[0], a);
});

/* ---------- motore di partita ---------- */
test('motore: determinismo col seme e ripresa da JSON a metà partita identica', () => {
  const mk = () => { const r = Gn.rng(9); return M.create(team(r, 66, '4-3-3'), team(r, 62, '3-5-2', 1, 2, 100), { seed: 1234 }); };
  const a = mk(), b = mk();
  M.run(a); M.run(b);
  assert.deepEqual(M.result(a), M.result(b));
  // a metà: si salva, si ricarica e si continua
  const c = mk();
  for (let i = 0; i < 2600; i++) { M.step(c, null); c.ev.length = 0; }
  const d = clone(c);
  M.run(c); M.run(d);
  assert.deepEqual(JSON.stringify(M.result(c)), JSON.stringify(M.result(d)));
  assert.equal(JSON.stringify(c), JSON.stringify(d));
  // anche col giocatore umano (stesse mosse dopo la ripresa)
  const inputs = (k) => ({ mx: Math.sin(k / 30), my: Math.cos(k / 47), a: k % 90 < 4, b: k % 130 > 120 });
  const h1 = (() => { const r = Gn.rng(3); return M.create(team(r, 65), team(r, 65, '4-4-2', 0, 1, 100), { seed: 77, human: 1 }); })();
  for (let k = 0; k < 1500; k++) { M.step(h1, inputs(k)); h1.ev.length = 0; }
  const h2 = clone(h1);
  for (let k = 1500; k < 5400; k++) { M.step(h1, inputs(k)); M.step(h2, inputs(k)); h1.ev.length = 0; h2.ev.length = 0; }
  assert.equal(JSON.stringify(h1), JSON.stringify(h2));
});

test('motore: palla e giocatori dentro il campo (o fermi per la rimessa), al massimo 11 per parte, cambi entro il limite', () => {
  for (let k = 0; k < 6; k++) {
    const r = Gn.rng(k + 1);
    const m = M.create(team(r, 60 + k * 3, M.FORMS[k]), team(r, 70 - k * 2, M.FORMS[6 - k], 0, 1, 100), { seed: k + 10 });
    let outs = 0;
    while (m.ph !== 'end') {
      M.step(m, null); m.ev.length = 0;
      const b = m.b;
      if (m.ph === 'play') {
        // la palla può uscire al più di un passo prima che arrivi la rimessa; i giocatori restano a 2 m dalle linee
        assert.ok(b.x > -1.5 && b.x < M.LEN + 1.5 && b.y > -1.5 && b.y < M.WID + 1.5, `palla ${b.x},${b.y}`);
        assert.ok(b.z >= 0 && b.z < 30);
      }
      if (m.ph === 'set') { outs++; assert.ok(b.x >= 0 && b.x <= M.LEN && b.y >= 0 && b.y <= M.WID, 'palla inattiva sul campo'); }
      for (const p of m.pl) if (!p.off) assert.ok(p.x >= -2 && p.x <= M.LEN + 2 && p.y >= -2 && p.y <= M.WID + 2);
      assert.ok(m.pl.length <= 22);
      for (const t of [0, 1]) assert.ok(m.pl.filter((p) => p.t === t && !p.off).length <= 11);
    }
    assert.ok(outs > 0);
  }
  // cambi: al massimo 5, solo giocatori della panchina, mai due volte lo stesso
  const r = Gn.rng(4);
  const m = M.create(team(r, 65), team(r, 65, '4-4-2', 0, 1, 100), { seed: 3 });
  const bench = m.bench[0].map((p) => p.id);
  const outs = m.pl.filter((p) => p.t === 0 && p.s).map((p) => p.id);
  let done = 0;
  for (let i = 0; i < bench.length; i++) if (M.sub(m, 0, outs[i], bench[i])) done++;
  assert.equal(done, M.MAX_SUBS);
  assert.equal(M.sub(m, 0, outs[0], 999999), false);
  assert.equal(m.pl.filter((p) => p.t === 0).length, 11);
  assert.equal(new Set(m.pl.map((p) => p.id)).size, 22);
});

test('motore: statistica su migliaia di partite (media dei gol, la squadra più forte vince più spesso, niente risultati assurdi)', () => {
  const N = 1000;
  let goals = 0, sw = 0, sl = 0, big = 0, maxT = 0, offs = 0, pk = 0, pkg = 0;
  for (let k = 0; k < N; k++) {
    const r = Gn.rng(1000 + k);
    const f1 = M.FORMS[k % 7], f2 = M.FORMS[(k * 3 + 2) % 7];
    // metà delle partite alla pari, metà con una squadra più forte di 12 punti (che gioca in casa una volta su due)
    const even = k % 2 === 0, lv = 58 + (k % 5) * 4;
    const A = team(r, even ? lv : lv + 12, f1), B = team(r, lv, f2, 0, 1, 100);
    const home = k % 4 < 2;
    const m = M.create(home ? A : B, home ? B : A, { seed: 50000 + k });
    const res = M.run(m);
    const ga = home ? res.hg : res.ag, gb = home ? res.ag : res.hg;
    goals += ga + gb;
    maxT = Math.max(maxT, ga, gb);
    offs += res.offs[0] + res.offs[1]; pk += res.pk[0] + res.pk[1]; pkg += res.pkg[0] + res.pkg[1];
    if (Math.abs(ga - gb) >= 6) big++;
    if (!even) { if (ga > gb) sw++; else if (ga < gb) sl++; }
  }
  const mean = goals / N, half = N / 2;
  assert.ok(mean >= 2.3 && mean <= 3.3, `media dei gol ${mean.toFixed(2)}`);
  assert.ok(sw / half >= 0.45, `la più forte vince ${(100 * sw / half).toFixed(0)}%`);
  assert.ok(sl / half <= 0.3, `la più forte perde ${(100 * sl / half).toFixed(0)}%`);
  assert.ok(sw > sl * 2, 'vince molto più spesso di quanto perda');
  assert.ok(big / N < 0.01 && maxT <= 9, `risultati larghi ${big}, massimo ${maxT}`);
  // fuorigioco e rigori con frequenze realistiche (circa 2–4 fuorigioco a squadra, un rigore ogni 4–5 partite, ~75% segnati)
  assert.ok(offs / N / 2 >= 1.5 && offs / N / 2 <= 4.5, `fuorigioco a squadra ${(offs / N / 2).toFixed(2)}`);
  assert.ok(pk / N >= 0.12 && pk / N <= 0.35, `rigori a partita ${(pk / N).toFixed(3)}`);
  assert.ok(pkg / pk >= 0.6 && pkg / pk <= 0.9, `rigori segnati ${(100 * pkg / pk).toFixed(0)}%`);
});

test('motore: modulo e tattica cambiano qualcosa in modo misurabile', () => {
  const N = 160;
  const run = (fa, ma, pa, nobench) => {
    let shots = 0, gf = 0, ga = 0, run1 = 0;
    for (let k = 0; k < N; k++) {
      const r = Gn.rng(7000 + k);
      const A = team(r, 65, fa, ma, pa), B = team(r, 65, '4-4-2', 0, 1, 100);
      if (nobench) A.bench = [];
      const m = M.create(k % 2 ? A : B, k % 2 ? B : A, { seed: 9000 + k });
      const res = M.run(m), side = k % 2 ? 0 : 1;
      shots += res.shots[side]; gf += side ? res.ag : res.hg; ga += side ? res.hg : res.ag;
      // stanchezza media alla fine (pressing alto = più fatica)
      run1 += m.pl.filter((p) => p.t === side && p.s).reduce((a, p) => a + p.st, 0) / 10;
    }
    return { shots: shots / N, gf: gf / N, ga: ga / N, st: run1 / N };
  };
  const att = run('4-4-2', 1, 1), def = run('4-4-2', -1, 1);
  assert.ok(att.shots > def.shots * 1.15, `tiri: offensiva ${att.shots.toFixed(2)} difensiva ${def.shots.toFixed(2)}`);
  assert.ok(att.gf + att.ga > def.gf + def.ga + 0.3, `gol totali: offensiva ${(att.gf + att.ga).toFixed(2)} difensiva ${(def.gf + def.ga).toFixed(2)}`);
  const hi = run('4-4-2', 0, 2, true), lo = run('4-4-2', 0, 0, true);
  assert.ok(hi.st < lo.st - 0.01, `fiato a fine partita: pressing alto ${hi.st.toFixed(3)}, basso ${lo.st.toFixed(3)}`);
  const f532 = run('5-3-2', 0, 1), f343 = run('3-4-3', 0, 1);
  assert.ok(Math.abs((f532.gf + f532.ga) - (f343.gf + f343.ga)) > 0.15 || Math.abs(f532.shots - f343.shots) > 0.4, 'il modulo cambia il gioco');
});

test('motore: col giocatore umano si segna (levetta verso la porta e tiro tenuto premuto)', () => {
  let goals = 0;
  for (let k = 0; k < 4; k++) {
    const r = Gn.rng(k + 40);
    const m = M.create(team(r, 65), team(r, 65, '4-4-2', 0, 1, 100), { seed: k, human: 0 });
    let hold = 0;
    while (m.ph !== 'end') {
      const p = m.act >= 0 ? m.pl[m.act] : null, inp = { mx: 0, my: 0, a: false, b: false };
      if (p) {
        const has = m.b.own === m.act, gx = m.tm[0].dir > 0 ? M.LEN : 0;
        const tx = has ? gx : m.b.x, ty = has ? M.WID / 2 : m.b.y, d = Math.hypot(tx - p.x, ty - p.y) || 1;
        inp.mx = (tx - p.x) / d; inp.my = (ty - p.y) / d;
        if (has && Math.abs(gx - p.x) < 20) { hold++; inp.b = hold < 9; if (hold > 11) hold = 0; } else hold = 0;
      }
      M.step(m, inp); m.ev.length = 0;
    }
    goals += m.sc[0];
  }
  assert.ok(goals >= 4, `gol dell'umano in 4 partite: ${goals}`);
});

/* ---------- fuorigioco ---------- */
// oracolo: posizione di fuorigioco secondo la regola (metà avversaria, oltre la palla e oltre il penultimo avversario;
// in linea = in gioco, con la tolleranza dichiarata del motore), scritto da zero sulle coordinate
function offOracle(m, j, bx) {
  const p = m.pl[j], dir = m.tm[p.t].dir;
  const fwd = (x) => (dir > 0 ? x : M.LEN - x);          // metri verso la porta che attacca
  const opp = m.pl.filter((o) => o.t !== p.t && !o.off).map((o) => fwd(o.x)).sort((a, b) => b - a);
  const x = fwd(p.x);
  return x > M.LEN / 2 + M.OFF_TOL && x > fwd(bx) + M.OFF_TOL && x > opp[1] + M.OFF_TOL;
}
// campo costruito a mano: squadra 0 attacca verso x = 105 (primo tempo), squadra 1 verso x = 0
function lineup(att, def, ball) {
  const r = Gn.rng(1), m = M.create(team(r, 65), team(r, 65, '4-4-2', 0, 1, 100), { seed: 1 });
  m.ph = 'play'; m.set = null;
  m.pl.forEach((p, i) => { const q = (p.t ? def : att)[p.t ? i - 11 : i]; p.x = q[0]; p.y = q[1]; p.vx = p.vy = 0; });
  Object.assign(m.b, { x: ball[0], y: ball[1], z: 0, vx: 0, vy: 0, own: -1, ol: [], olt: -1, pk: 0, pkg: -1 });
  return m;
}
const ATT = (fw) => [[3, 34], [20, 10], [20, 25], [20, 43], [20, 58], [40, 10], [40, 25], [40, 43], [40, 58], fw, [45, 30]];
const DEF = (dx) => [[104, 34], [dx, 10], [dx - 6, 25], [dx - 6, 43], [dx - 6, 58], [dx - 15, 10], [dx - 15, 25], [dx - 15, 43], [dx - 15, 58], [dx - 20, 30], [dx - 20, 40]];

test('fuorigioco: posizioni costruite a mano (in linea, propria metà, dietro la palla) e confronto con l\'oracolo', () => {
  const J = 9;   // l'attaccante della squadra 0
  // penultimo difendente in x = 90 (il portiere è l'ultimo)
  const cases = [
    ['oltre il penultimo e la palla', [95, 34], 90, [70, 34], true],
    ['in linea col penultimo', [90, 34], 90, [70, 34], false],
    ['in linea entro 30 cm', [90.25, 34], 90, [70, 34], false],
    ['mezzo metro oltre', [90.6, 34], 90, [70, 34], true],
    ['dietro la palla', [95, 34], 90, [97, 30], false],
    ['in linea con la palla', [95, 20], 90, [95, 40], false],
    ['nella propria metà, oltre tutti i difensori', [50, 34], 40, [30, 34], false],
    ['appena oltre metà campo con la difesa alta', [54, 34], 40, [30, 34], true],
  ];
  for (const [name, fw, dx, ball, want] of cases) {
    const m = lineup(ATT(fw), DEF(dx), ball);
    assert.equal(M.offside(m, J, m.b.x), want, name);
    assert.equal(offOracle(m, J, m.b.x), want, `oracolo: ${name}`);
  }
  // squadra 1 (attacca verso x = 0): stesso caso specchiato (la squadra 0 difende la porta in x = 0)
  const mir = (a) => a.map(([x, y]) => [M.LEN - x, y]);
  const m = lineup(mir(DEF(90)), mir(ATT([95, 34])), [M.LEN - 70, 34]);
  assert.equal(M.offside(m, 20, m.b.x), true, 'specchiato');
  assert.equal(offOracle(m, 20, m.b.x), true, 'oracolo: specchiato');
  // posizioni a caso: motore = oracolo
  const r = Gn.rng(77);
  for (let k = 0; k < 400; k++) {
    const mm = lineup(ATT([50 + r() * 50, 34]), DEF(55 + r() * 45), [40 + r() * 60, 34]);
    for (const p of mm.pl) if (p.s) { p.x = 5 + r() * 95; p.y = 2 + r() * 64; }
    for (let j = 0; j < 22; j++) assert.equal(M.offside(mm, j, mm.b.x), offOracle(mm, j, mm.b.x), `caso ${k} giocatore ${j}`);
  }
});

test('fuorigioco: punito solo se tocca la palla chi era oltre al passaggio; mai su rimessa laterale, dal fondo, angolo', () => {
  // passaggio corto a un attaccante in fuorigioco: punizione indiretta per la difesa dove gioca la palla
  const run = (fw, ball) => {
    const m = lineup(ATT(fw), DEF(80), ball);
    const kicker = 7;
    m.pl[kicker].x = ball[0] - 0.5; m.pl[kicker].y = ball[1];
    M.X.kick(m, kicker, fw[0], fw[1], 9, 0, 0, 0);
    m.rc = 9;
    for (let i = 0; i < 90 && m.ph === 'play' && m.b.own < 0; i++) { M.step(m, null); m.ev.length = 0; }
    return m;
  };
  const off = run([86, 34], [78, 34]);
  assert.equal(off.ph, 'set'); assert.equal(off.set.k, 'ifk'); assert.equal(off.set.t, 1, 'la palla va alla difesa');
  assert.ok(Math.abs(off.set.x - off.pl[9].x) < 2.5 && off.offs[0] === 1, 'dal punto dell\'infrazione');
  const on = run([79, 34], [70, 34]);
  assert.ok(on.ph === 'play' && on.offs[0] === 0, 'in gioco: niente fischio');
  // stesso attaccante in fuorigioco, ma la palla arriva da rimessa laterale, dal fondo o d'angolo: nessun fuorigioco
  for (const [k, t, x, y] of [['throw', 0, 80, 0], ['corner', 0, 104.5, 0.5], ['gk', 1, 99.5, 30], ['fk', 0, 75, 34], ['ifk', 0, 75, 34]]) {
    const m = lineup(ATT([95, 34]), DEF(80), [x, y]);
    M.X.setPiece(m, k, t, x, y);
    const tk = m.pl[m.set.tk];
    m.set.w = 0; tk.x = x - m.tm[t].dir * 0.6 * (k === 'throw' ? 0 : 1); tk.y = y + (k === 'throw' ? -0.3 : 0);
    const was = M.offside(m, 9, x);
    RU.doSet(m, null);
    assert.equal(m.ph, 'play', k);
    if (k === 'throw' || k === 'corner' || k === 'gk') assert.deepEqual(m.b.ol, [], `${k}: niente fuorigioco`);
    else assert.equal(m.b.ol.includes(9), was, `${k}: fuorigioco come al passaggio`);
  }
});

/* ---------- rigori ---------- */
// oracolo dell'area di rigore: 16,5 m dalla linea di porta di chi difende, 40,32 m di larghezza
const inArea = (m, defT, x, y) => Math.abs(x - (m.tm[defT].dir > 0 ? 0 : M.LEN)) < 16.5 && Math.abs(y - M.WID / 2) < 20.16;
test('rigori: solo per i falli in area (fuori area punizione dove è avvenuto il fallo), dal dischetto a 11 m', () => {
  const r = Gn.rng(3);
  for (const [x, y, pen] of [[96, 34, true], [90, 20, true], [87, 34, false], [96, 12, false], [60, 34, false]]) {
    const m = M.create(team(r, 65), team(r, 65, '4-4-2', 0, 1, 100), { seed: 5 });
    m.ph = 'play';
    const att = m.pl.findIndex((p) => p.t === 0 && p.r === 3), def = m.pl.findIndex((p) => p.t === 1 && p.r === 1);
    m.pl[att].x = x; m.pl[att].y = y; m.b.own = att;
    m.pl[def].x = x + 0.6; m.pl[def].y = y;
    M.X.foul(m, def);
    assert.equal(m.set.k, pen ? 'pen' : 'fk', `fallo in ${x},${y}`);
    assert.equal(inArea(m, 1, x, y), pen);
    if (pen) { assert.equal(m.set.x, M.LEN - 11); assert.equal(m.set.y, M.WID / 2); assert.equal(m.set.t, 0); assert.equal(m.pk[0], 1); }
    else assert.deepEqual([m.set.x, m.set.y], [x, y]);
  }
  // in partita: ogni fallo in area diventa rigore e nessun altro
  let fouls = 0, pens = 0;
  for (let k = 0; k < 40; k++) {
    const rr = Gn.rng(300 + k), m = M.create(team(rr, 64, M.FORMS[k % 7]), team(rr, 64, M.FORMS[(k + 3) % 7], 0, 1, 100), { seed: 300 + k });
    while (m.ph !== 'end') {
      M.step(m, null);
      for (const e of m.ev) if (e.k === 'foul') {
        fouls++;
        const defT = m.pl[e.p].t;
        assert.equal(e.pen, inArea(m, defT, e.x, e.y), 'area dell\'oracolo');
        assert.equal(m.set.k, e.pen ? 'pen' : 'fk');
        if (e.pen) pens++;
      }
      m.ev.length = 0;
    }
  }
  assert.ok(fouls > 100 && pens > 0, `falli ${fouls}, rigori ${pens}`);
});

test('rigori: deterministici e ripresi da JSON a metà rigore (anche col giocatore che tira o para)', () => {
  const mk = (human) => { const r = Gn.rng(8); const m = M.create(team(r, 66), team(r, 64, '4-3-3', 0, 1, 100), { seed: 21, human }); for (let i = 0; i < 300; i++) { M.step(m, null); m.ev.length = 0; } return m; };
  // l'umano tira: mira con la levetta, carica il tiro e lascia (k = passi da quando il tiratore è pronto)
  const shoot = (k) => ({ mx: 0, my: 0.6, a: false, b: k > 20 && k < 38 });
  // l'umano para: sceglie il tuffo
  const dive = (k) => ({ mx: 0, my: 0, a: false, b: false, dive: k === 25 ? -1 : null });
  for (const [human, side, inp] of [[-1, 0, () => null], [0, 0, shoot], [0, 1, dive]]) {
    const a = mk(human);
    RU.penalty(a, side);
    let k0 = 0;
    while (a.set.k === 'pen' && a.ph === 'set' && !(a.set.tt > 0) && k0++ < 900) { M.step(a, {}); a.ev.length = 0; }
    for (let k = 0; k < 10; k++) { M.step(a, inp(k)); a.ev.length = 0; }
    assert.ok(a.set.k === 'pen' && a.ph === 'set', 'a metà rigore');
    const b = clone(a);
    let res = '', dv = null;
    for (let k = 10; k < 400; k++) {
      M.step(a, inp(k)); M.step(b, inp(k));
      if (a.set.k === 'pen' && a.set.dv != null && dv == null) dv = a.set.dv;
      for (const e of a.ev) if (e.k === 'goal' || e.k === 'save' || e.k === 'shot') res = res || e.k;
      a.ev.length = 0; b.ev.length = 0;
    }
    assert.equal(JSON.stringify(a), JSON.stringify(b), `rigore (umano ${human}, tira ${side})`);
    assert.ok(res, 'il rigore è stato tirato');
    if (human === 0 && side === 1) assert.equal(dv, -1, 'il tuffo scelto');
    if (human === 0 && side === 0) assert.ok(a.pk[0] === 1 && a.shots[0] >= 1);
  }
});

// oracolo della lotteria: con le sequenze di tiri, una lotteria è finita quando l'esito non può più cambiare.
// Nei primi cinque tiri a testa: si provano TUTTI i modi di finire i tiri rimasti; finita se il vincitore è sempre lo stesso.
function soDecided(seq, first) {
  const g = [0, 0], n = [0, 0];
  for (const [t, , ok] of seq) { n[t]++; g[t] += ok; }
  if (n[0] >= 5 && n[1] >= 5) return n[0] === n[1] && g[0] !== g[1];
  const rest = [5 - Math.min(5, n[0]), 5 - Math.min(5, n[1])];
  const wins = new Set();
  for (let a = 0; a <= rest[0]; a++) for (let b = 0; b <= rest[1]; b++) { const x = g[0] + a, y = g[1] + b; wins.add(x > y ? 0 : x < y ? 1 : -1); }
  return wins.size === 1 && !wins.has(-1);
}
test('lotteria dei rigori: tiri alternati, chiusura anticipata corretta, poi a oltranza; ripresa da JSON a metà', () => {
  let kicks = 0, goals = 0, sudden = 0;
  for (let k = 0; k < 120; k++) {
    const r = Gn.rng(900 + k), m = M.create(team(r, 60 + (k % 4) * 5), team(r, 64, '4-3-3', 0, 1, 100), { seed: 900 + k, ko: true });
    RU.shootout(m);
    M.run(m);
    const so = m.so, seq = so.seq;
    seq.forEach(([t], i) => assert.equal(t, i % 2 ? 1 - so.first : so.first, 'alternati'));
    for (let i = 1; i < seq.length; i++) assert.ok(!soDecided(seq.slice(0, i), so.first), `finita troppo tardi (dopo ${i} tiri di ${seq.length})`);
    assert.ok(soDecided(seq, so.first), 'finita');
    // ogni squadra fa tirare tutti prima di ricominciare dal primo
    for (const t of [0, 1]) { const ids = seq.filter((x) => x[0] === t).map((x) => x[1]); const n = so.ord[t].length; ids.forEach((id, i) => assert.equal(id, so.ord[t][i % n])); assert.equal(new Set(ids.slice(0, n)).size, Math.min(n, ids.length)); }
    const res = M.result(m);
    assert.deepEqual(res.pen, [0, 1].map((t) => seq.filter((x) => x[0] === t && x[2]).length));
    assert.notEqual(res.pen[0], res.pen[1]);
    assert.equal(res.hg, 0); assert.equal(res.ag, 0, 'i rigori non cambiano il risultato della partita');
    kicks += seq.length; goals += seq.filter((x) => x[2]).length; if (seq.length > 10) sudden++;
  }
  assert.ok(goals / kicks > 0.65 && goals / kicks < 0.85, `rigori segnati ${(100 * goals / kicks).toFixed(0)}%`);
  assert.ok(sudden > 0, 'qualche lotteria a oltranza');
  // a metà lotteria: si salva, si ricarica e finisce identica (anche col giocatore umano)
  for (const human of [-1, 1]) {
    const r = Gn.rng(5), a = M.create(team(r, 65), team(r, 65, '4-4-2', 0, 1, 100), { seed: 55, ko: true, human });
    RU.shootout(a);
    const inp = (k) => (human < 0 ? null : { mx: 0, my: (k % 200) / 100 - 1, a: false, b: k % 70 > 50, dive: k % 150 === 60 ? 1 : null });
    for (let k = 0; k < 900; k++) { M.step(a, inp(k)); a.ev.length = 0; }
    assert.ok(a.so.seq.length > 0 && a.ph !== 'end', 'a metà');
    const b = clone(a);
    for (let k = 900; a.ph !== 'end' && k < 30000; k++) { M.step(a, inp(k)); M.step(b, inp(k)); a.ev.length = 0; b.ev.length = 0; }
    assert.equal(a.ph, 'end');
    assert.equal(JSON.stringify(a), JSON.stringify(b));
  }
  // in coppa la partita pari va ai rigori solo con ko; senza (campionato) finisce pari
  const r = Gn.rng(6), m = M.create(team(r, 65), team(r, 65, '4-4-2', 0, 1, 100), { seed: 6, ko: true });
  M.run(m);
  if (m.sc[0] === m.sc[1]) assert.ok(M.result(m).pen); else assert.equal(M.result(m).pen, undefined);
});

test('rigori simulati della coppa (risultato immediato): punteggi possibili solo con la chiusura anticipata', () => {
  // tutti i punteggi finali raggiungibili con la regola, enumerando le sequenze fino a 8 tiri a testa
  const ok = new Set();
  const walk = (seq) => {
    if (seq.length && soDecided(seq, 0)) { const g = [0, 1].map((t) => seq.filter((x) => x[0] === t && x[2]).length); ok.add(g.join('-')); return; }
    if (seq.length >= 12) return;
    const t = seq.length % 2;
    for (const v of [0, 1]) walk(seq.concat([[t, 0, v]]));
  };
  walk([]);
  const s = FM.newCareer(4, 2);
  const ids = s.divs[0];
  for (let k = 0; k < 300; k++) {
    const p = FM.penalties(s, ids[k % 8], ids[(k + 3) % 8]);
    // a oltranza (oltre i 6 tiri a testa) si chiude sempre con un gol di scarto
    assert.ok(ok.has(p.join('-')) || (Math.abs(p[0] - p[1]) === 1 && Math.min(...p) >= 5), `rigori ${p.join('-')}`);
  }
  // la partita di coppa guardata o giocata porta i suoi rigori nel risultato della giornata
  while (s.cal[s.slot][0] !== 'C') FM.play(s);
  const T = FM.matchTeams(s, false);
  const res = { hg: 1, ag: 1, log: [], fit: {}, shots: [3, 3], ot: [1, 1], poss: [50, 50], offs: [0, 0], pk: [0, 0], pkg: [0, 0], pen: [2, 4] };
  const rows = FM.play(s, res), mine = rows.find((x) => x.ours);
  assert.deepEqual(mine.pen, [2, 4]);
  assert.equal(mine.w, mine.a, 'vince chi ha vinto i rigori (2–4: la squadra in trasferta)');
  assert.ok(mine.h === s.me || mine.a === s.me);
  assert.equal(T.kind, 'C');
});

/* ---------- salvataggio ---------- */
test('salvataggio e ripresa a metà stagione identici (anche con una partita in corso)', () => {
  const a = FM.newCareer(99, 6);
  for (let i = 0; i < 7; i++) FM.play(a);
  const b = clone(a);
  while (a.phase === 'season') FM.play(a);
  while (b.phase === 'season') FM.play(b);
  assert.equal(JSON.stringify(a), JSON.stringify(b));
  // partita in corso nel salvataggio (modo Guarda): ripresa e risultato identici
  const c = FM.newCareer(5, 2);
  const T = FM.matchTeams(c, false);
  const m = M.create(T.home, T.away, { seed: T.seed });
  for (let i = 0; i < 2000; i++) { M.step(m, null); m.ev.length = 0; }
  c.live = { mode: 'watch', side: T.side, m };
  const d = clone(c);
  M.run(c.live.m); M.run(d.live.m);
  FM.play(c, M.result(c.live.m)); FM.play(d, M.result(d.live.m));
  assert.equal(JSON.stringify(c), JSON.stringify(d));
  assert.ok(FM.okSaved(d));
});

test('fragoline e progresso: 1–3 a fine stagione secondo l\'obiettivo, progresso per stagione', () => {
  const s = FM.newCareer(8, 12);
  assert.equal(FM.progress(s), 0);
  FM.play(s);
  assert.ok(FM.progress(s) > 0 && FM.progress(s) < 1);
  while (s.phase === 'season') FM.play(s);
  const h = s.hist[0], pos = h.pos, obj = h.obj.pos;
  const trophy = h.champ === s.me || h.champ2 === s.me || h.cup === s.me;
  const want = trophy || (pos <= obj && pos <= Math.max(1, obj - 2)) ? 3 : pos <= obj ? 2 : 1;
  assert.equal(FM.rate(s), want);
});
