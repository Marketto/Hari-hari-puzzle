// Hari Scopa: regole verificate con un ORACOLO scritto qui da capo (non usa scopa-logic.js per decidere):
// - prese: enumerazione di tutti i sottoinsiemi del tavolo (maschere di bit); una carta di pari valore, oppure un gruppo
//   di 2+ carte con la somma giusta, ma solo se in tavola non c'è nessuna carta di pari valore (obbligo della singola);
//   una carta che può prendere deve prendere, altrimenti si cala;
// - arbitro: rigioca ogni mano dalla distribuzione con le mosse scelte dai bot, con le sue regole (scope tranne
//   l'ultima giocata, ridistribuzione da 3, ultime carte a chi ha preso per ultimo) e calcola i punti (carte, denari,
//   settebello, primiera con la tabella classica e l'obbligo dei quattro semi, scope, re bello, napola);
// - migliaia di partite casuali tra bot: ogni giocata legale per l'oracolo, mosse legali del gioco = mosse dell'oracolo,
//   punti uguali a quelli dell'arbitro; esempi scritti a mano; forza dei bot (l'esperto batte il facile).
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.mjs';

const HH = load('src/cards/cards-core.js', 'src/games/scopa-logic.js');
const C = HH.cards, S = HH.scopa;
const SLOW = process.env.CI ? 3 : 1;

/* ---------- oracolo ---------- */
const val = (c) => (c % 10) + 1;                      // valore di presa 1..10
const suit = (c) => Math.floor(c / 10);               // 0 = denari
const key = (cards) => cards.slice().sort((a, b) => a - b).join(',');
function oracleCaptures(table, card) {
  const v = val(card), out = new Set();
  const hasEqual = table.some((x) => val(x) === v);
  for (let mask = 1; mask < (1 << table.length); mask++) {
    const pick = table.filter((_, i) => mask & (1 << i));
    const sum = pick.reduce((a, x) => a + val(x), 0);
    if (pick.length === 1 && val(pick[0]) === v) out.add(key(pick));
    else if (pick.length >= 2 && sum === v && !hasEqual) out.add(key(pick));
  }
  return out;
}
function oracleMoves(hand, table) {
  const out = new Set();
  for (const c of hand) {
    const caps = oracleCaptures(table, c);
    if (!caps.size) out.add(`${c}|`);
    else caps.forEach((k) => out.add(`${c}|${k}`));
  }
  return out;
}
const mkey = (m) => `${m.c}|${key(m.t)}`;
const PRIM_TABLE = { 7: 21, 6: 18, 1: 16, 5: 15, 4: 14, 3: 13, 2: 12, 8: 10, 9: 10, 10: 10 };
function oraclePrimiera(cards) {
  let tot = 0;
  for (let s = 0; s < 4; s++) {
    const inSuit = cards.filter((c) => suit(c) === s);
    if (!inSuit.length) return 0;
    tot += Math.max(...inSuit.map((c) => PRIM_TABLE[val(c)]));
  }
  return tot;
}
// unico massimo: indice, altrimenti -1
const best = (a) => { const m = Math.max(...a); return a.filter((x) => x === m).length === 1 && m > 0 ? a.indexOf(m) : -1; };
function oraclePoints(piles, scope, v) {
  const n = piles.length, pts = Array(n).fill(0);
  const add = (i) => { if (i >= 0) pts[i]++; };
  add(best(piles.map((p) => p.length)));
  add(best(piles.map((p) => p.filter((c) => suit(c) === 0).length)));
  add(piles.findIndex((p) => p.includes(6)));                  // settebello: 7 di denari
  add(best(piles.map(oraclePrimiera)));
  scope.forEach((k, i) => { pts[i] += k; });
  if (v.rebello) add(piles.findIndex((p) => p.includes(9)));   // re di denari
  if (v.napola) piles.forEach((p, i) => { let k = 0; while (k < 10 && p.includes(k)) k++; if (k >= 3) pts[i] += k; });
  return pts;
}
// arbitro: rigioca una mano dallo stato distribuito con le mosse date
function referee(start, moves, v) {
  const n = start.n, team = (s) => (n === 4 ? s % 2 : s);
  const hands = start.hands.map((h) => h.slice()), deck = start.deck.slice();
  let table = start.table.slice(), last = -1;
  const piles = Array.from({ length: n === 4 ? 2 : n }, () => []), scope = Array(piles.length).fill(0);
  const total = deck.length + hands.flat().length;
  let played = 0, turn = start.turn;
  for (const [seat, mv] of moves) {
    assert.equal(seat, turn, 'turno sbagliato');
    assert.ok(oracleMoves(hands[seat], table).has(mkey(mv)), `mossa illegale per l'oracolo: ${mkey(mv)} con tavola ${table}`);
    hands[seat] = hands[seat].filter((x) => x !== mv.c);
    played++;
    if (mv.t.length) {
      table = table.filter((x) => !mv.t.includes(x));
      piles[team(seat)].push(mv.c, ...mv.t);
      last = seat;
      if (!table.length && played < total) scope[team(seat)]++;
    } else table.push(mv.c);
    turn = (seat + 1) % n;
    if (hands.every((h) => !h.length) && deck.length) for (let i = 0; i < n; i++) hands[(start.first + i) % n] = deck.splice(0, 3);
  }
  assert.ok(hands.every((h) => !h.length) && !deck.length, 'mano non finita');
  if (last >= 0) piles[team(last)].push(...table);
  return { piles, scope, pts: oraclePoints(piles, scope, v) };
}

/* ---------- esempi a mano ---------- */
const card = (r, s = 0) => s * 10 + r - 1;           // card(7) = 7 di denari
test('prese: pari valore obbligatoria, somme, più scelte', () => {
  // 7 con un 7 e un 3+4 in tavola: solo il 7 (obbligo della carta singola)
  assert.deepEqual(S.captures([card(7, 1), card(3), card(4)], card(7, 2)).map(key), [key([card(7, 1)])]);
  // 7 con 3+4 e 2+5: due somme
  assert.deepEqual(S.captures([card(3), card(4), card(2), card(5)], card(7, 1)).map(key).sort(), [key([card(3), card(4)]), key([card(2), card(5)])].sort());
  // re (10) con fante (8) + 2: somma
  assert.deepEqual(S.captures([card(8, 3), card(2, 1)], card(10)).map(key), [key([card(8, 3), card(2, 1)])]);
  // due 5 in tavola: si sceglie quale
  assert.equal(S.captures([card(5, 1), card(5, 2)], card(5)).length, 2);
  // niente da prendere
  assert.deepEqual(S.captures([card(9), card(8)], card(3)), []);
  // primiera classica: 7 di ogni seme = 84; senza un seme = 0
  assert.equal(S.primiera([card(7, 0), card(7, 1), card(7, 2), card(7, 3)]), 84);
  assert.equal(S.primiera([card(7, 0), card(7, 1), card(7, 2)]), 0);
  assert.equal(S.primiera([card(1, 0), card(6, 1), card(10, 2), card(2, 3)]), 16 + 18 + 10 + 12);
  assert.equal(S.napolaRun([0, 1, 2, 3, 20]), 4);
  assert.equal(S.napolaRun([0, 1, 3]), 0);
});

test('scopa e ultima presa: la scopa non vale all\'ultima giocata, le carte rimaste a chi ha preso per ultimo', () => {
  const m = S.newMatch({ players: 2, target: 11 }, 1);
  // mano costruita: tavola [3 denari], ognuno ha una carta, mazzo vuoto
  Object.assign(m.h, { deck: [], table: [card(3)], hands: [[card(3, 1)], [card(9, 2)]], turn: 0, first: 0, played: 38, total: 40,
    caps: [[], []], scope: [0, 0] });
  // le altre 36 carte nei mucchi, per tenere il conto giusto
  const rest = C.deck().filter((c) => ![card(3), card(3, 1), card(9, 2)].includes(c));
  m.h.caps[0] = rest.slice(0, 20); m.h.caps[1] = rest.slice(20);
  let r = C.play(m, 0, { c: card(3, 1), t: [card(3)] });
  assert.ok(r.ok);
  assert.equal(r.events[0].scopa, true, 'tavola vuota prima dell\'ultima giocata: scopa');
  r = C.play(m, 1, { c: card(9, 2), t: [] });
  assert.ok(r.ok);
  // fine mano: il 9 calato va a chi ha preso per ultimo (posto 0), senza scopa
  assert.ok(m.h.caps[0].includes(card(9, 2)));
  assert.equal(m.h.scope[0], 1);
  assert.equal(m.phase, 'end');
  // all'ultima giocata la presa di tutto non è scopa
  const m2 = S.newMatch({ players: 2, target: 11 }, 1);
  Object.assign(m2.h, { deck: [], table: [card(4)], hands: [[], [card(4, 3)]], turn: 1, first: 0, played: 39, total: 40, caps: [C.deck().filter((c) => c !== card(4) && c !== card(4, 3)), []], scope: [0, 0] });
  r = C.play(m2, 1, { c: card(4, 3), t: [card(4)] });
  assert.equal(r.events[0].scopa, false);
});

test('regole: re in tavola (3 o più si rimescola), scopone a 10 e a 9 carte', () => {
  for (let seed = 0; seed < 400; seed++) {
    const m = S.newMatch({ players: 2 }, seed);
    assert.ok(m.h.table.filter((c) => val(c) === 10).length < 3);
    assert.equal(m.h.table.length, 4);
    assert.ok(m.h.hands.every((h) => h.length === 3));
  }
  const sci = S.newMatch({ players: 4, variants: { scopone: true } }, 3);
  assert.ok(sci.h.hands.every((h) => h.length === 10) && sci.h.table.length === 0 && sci.h.deck.length === 0);
  const cla = S.newMatch({ players: 4, variants: { scopone9: true } }, 3);
  assert.ok(cla.h.hands.every((h) => h.length === 9) && cla.h.table.length === 4 && cla.h.deck.length === 0);
  // a 2 o 3 lo scopone non c'è
  assert.equal(S.newMatch({ players: 2, variants: { scopone: true } }, 1).opts.variants.scopone, false);
  const three = S.newMatch({ players: 3 }, 9);
  assert.ok(three.h.hands.every((h) => h.length === 3) && three.h.deck.length === 27);
});

test(`partite casuali tra bot: ogni giocata legale per l'oracolo, punti uguali all'arbitro (${1500 * SLOW} mani)`, () => {
  const setups = [[2, {}], [3, {}], [4, {}], [4, { scopone: true }], [4, { scopone9: true }], [2, { rebello: true, napola: true }], [3, { rebello: true }]];
  let hands = 0, takes = 0, sums = 0, scope = 0;
  for (let seed = 1; hands < 1500 * SLOW; seed++) {
    const [players, variants] = setups[seed % setups.length];
    const lv = [seed % 3, (seed + 1) % 3, (seed + 2) % 3, seed % 3];
    const m = S.newMatch({ players, target: 11, variants }, seed * 104729);
    let start = JSON.parse(JSON.stringify(m.h)), moves = [];
    let guard = 0;
    while (m.phase !== 'over' && guard++ < 5000) {
      if (m.phase === 'end') { C.nextHand(m); start = JSON.parse(JSON.stringify(m.h)); moves = []; continue; }
      const s = C.turn(m);
      // mosse legali del gioco = mosse dell'oracolo
      const mine = new Set(C.legal(m, s).map(mkey)), want = oracleMoves(m.h.hands[s], m.h.table);
      assert.deepEqual([...mine].sort(), [...want].sort(), `seme ${seed}: legali diverse`);
      const mv = C.botMove(m, s, lv[s]);
      assert.ok(want.has(mkey(mv)), `seme ${seed}: il bot gioca una mossa illegale`);
      if (mv.t.length) { takes++; if (mv.t.length > 1) sums++; }
      const r = C.play(m, s, mv);
      assert.ok(r.ok);
      if (r.events.some((e) => e.scopa)) scope++;
      moves.push([s, mv]);
      const hand = r.events.find((e) => e.t === 'hand');
      if (hand) {
        hands++;
        const ref = referee(start, moves, m.opts.variants);
        assert.deepEqual(hand.res.pts, ref.pts, `seme ${seed}: punti diversi dall'arbitro`);
        assert.deepEqual(hand.res.detail.teams.map((t) => t.cards), ref.piles.map((p) => p.length));
        assert.deepEqual(hand.res.detail.teams.map((t) => t.scope), ref.scope);
        assert.equal(ref.piles.flat().length, 40);
        assert.equal(new Set(ref.piles.flat()).size, 40);
      }
    }
    assert.equal(m.phase, 'over');
  }
  assert.ok(takes > 1000 && sums > 100 && scope > 50, `copertura: ${takes} prese, ${sums} somme, ${scope} scope`);
});

test('forza dei bot: l\'esperto batte il facile in modo netto (e il normale più spesso che no)', () => {
  const N = 120 * SLOW;
  const duel = (a, b) => {
    let wa = 0;
    for (let i = 0; i < N; i++) {
      const flip = i % 2;   // si alterna chi distribuisce
      const m = S.newMatch({ players: 2, target: 11 }, 5000 + i);
      const lv = flip ? [b, a] : [a, b];
      let g = 0;
      while (m.phase !== 'over' && g++ < 5000) C.step(m, lv);
      if (m.winner === (flip ? 1 : 0)) wa++;
    }
    return wa / N;
  };
  const eVsE = duel(2, 0), eVsN = duel(2, 1);
  assert.ok(eVsE >= 0.7, `esperto contro facile: ${(eVsE * 100).toFixed(0)}%`);
  assert.ok(eVsN >= 0.5, `esperto contro normale: ${(eVsN * 100).toFixed(0)}%`);
});

test('i bot vedono solo la loro vista: stessa mossa anche se cambiano le carte coperte degli altri', () => {
  for (let seed = 1; seed < 60; seed++) {
    const m = S.newMatch({ players: 2, target: 11, level: 2 }, seed);
    for (let k = 0; k < 5 && m.phase === 'play'; k++) C.step(m);
    if (m.phase !== 'play') continue;
    const s = C.turn(m), o = 1 - s;
    const a = C.botMove(m, s);
    // scambio la mano coperta dell'avversario con carte del mazzo: la scelta del bot non cambia
    const m2 = JSON.parse(JSON.stringify(m));
    const k2 = Math.min(m2.h.hands[o].length, m2.h.deck.length);
    const swap = m2.h.hands[o].splice(0, k2);
    m2.h.hands[o].push(...m2.h.deck.splice(0, k2));
    m2.h.deck.push(...swap);
    assert.deepEqual(C.botMove(m2, s), a, `seme ${seed}: il bot ha guardato le carte coperte`);
  }
});
