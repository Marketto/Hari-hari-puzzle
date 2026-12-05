// Hari Rubamazzo: regole verificate con un ORACOLO scritto qui da capo (non usa rubamazzo-logic.js per decidere):
// - mosse legali: una carta prende UNA carta di pari valore in tavola (variante "tutte": tutte quelle di pari valore),
//   ruba il mazzetto di un avversario se la carta in cima ha lo stesso valore, altrimenti va in tavola; chi può
//   prendere o rubare deve farlo; presa per somma solo con la variante (sottoinsiemi enumerati con le maschere di bit);
// - arbitro: rigioca ogni mano dalla distribuzione (3 carte a testa, 4 in tavola, ridistribuzione da 3) e conta le carte
//   dei mazzetti; vince chi ne ha di più (parità: nessuno);
// - migliaia di mani casuali tra bot a 2, 3 e 4 con le varianti, 40 carte sempre, bot che non guardano le carte coperte,
//   forza dei bot.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.mjs';

const HH = load('src/cards/cards-core.js', 'src/games/rubamazzo-logic.js');
const C = HH.cards, RB = HH.rubamazzo;
const SLOW = process.env.CI ? 3 : 1;

/* ---------- oracolo ---------- */
const val = (c) => (c % 10) + 1;
const key = (a) => a.slice().sort((x, y) => x - y).join(',');
const mkey = (m) => (m.steal !== undefined ? `${m.c}>${m.steal}` : `${m.c}|${key(m.take)}`);
function oracleMoves(hand, table, piles, me, v) {
  const out = new Set();
  for (const c of hand) {
    const opts = [];
    const eq = table.filter((x) => val(x) === val(c));
    if (eq.length) { if (v.all) opts.push(`${c}|${key(eq)}`); else eq.forEach((x) => opts.push(`${c}|${x}`)); }
    else if (v.sum) {
      for (let mask = 1; mask < (1 << table.length); mask++) {
        const pick = table.filter((_, i) => mask & (1 << i));
        if (pick.length >= 2 && pick.reduce((a, x) => a + val(x), 0) === val(c)) opts.push(`${c}|${key(pick)}`);
      }
    }
    piles.forEach((p, s) => { if (s !== me && p.length && val(p[p.length - 1]) === val(c)) opts.push(`${c}>${s}`); });
    if (!opts.length) opts.push(`${c}|`);
    opts.forEach((k) => out.add(k));
  }
  return out;
}
function referee(start, moves, v) {
  const n = start.n, hands = start.hands.map((h) => h.slice()), deck = start.deck.slice();
  let table = start.table.slice(), turn = start.turn;
  const piles = Array.from({ length: n }, () => []);
  for (const [seat, mv] of moves) {
    assert.equal(seat, turn, 'turno sbagliato');
    assert.ok(oracleMoves(hands[seat], table, piles, seat, v).has(mkey(mv)), `mossa illegale per l'oracolo: ${mkey(mv)}`);
    hands[seat] = hands[seat].filter((x) => x !== mv.c);
    if (mv.steal !== undefined) { piles[seat].push(...piles[mv.steal], mv.c); piles[mv.steal] = []; }
    else if (mv.take.length) { table = table.filter((x) => !mv.take.includes(x)); piles[seat].push(...mv.take, mv.c); }
    else table.push(mv.c);
    turn = (seat + 1) % n;
    if (hands.every((h) => !h.length) && deck.length) for (let i = 0; i < n; i++) hands[(start.first + i) % n] = deck.splice(0, 3);
  }
  assert.ok(hands.every((h) => !h.length) && !deck.length, 'mano non finita');
  const cards = piles.map((p) => p.length), m = Math.max(...cards);
  assert.equal(cards.reduce((a, b) => a + b, 0) + table.length, 40);
  return { cards, win: cards.filter((x) => x === m).length === 1 ? cards.indexOf(m) : -1, tops: piles.map((p) => p[p.length - 1]) };
}

/* ---------- esempi a mano ---------- */
const card = (r, s) => s * 10 + r - 1;
test('prese, furti e varianti: esempi scritti a mano', () => {
  const v0 = { sum: false, all: false };
  const tops = [-1, card(7, 2), -1];
  const L = (hand, table, tp, v = v0) => new Set(RB.legalOf(hand, table, tp, 0, v).map(mkey));
  // 7 di denari: prende il 7 di coppe in tavola oppure ruba il mazzetto del posto 1 (7 di bastoni in cima)
  assert.deepEqual(L([card(7, 0)], [card(7, 1), card(3, 3), card(4, 2)], tops), new Set([`${card(7, 0)}|${card(7, 1)}`, `${card(7, 0)}>1`]));
  // niente presa per somma (3 + 4) senza la variante; con la variante sì
  assert.deepEqual(L([card(7, 0)], [card(3, 3), card(4, 2)], [-1, -1]), new Set([`${card(7, 0)}|`]));
  assert.deepEqual(L([card(7, 0)], [card(3, 3), card(4, 2)], [-1, -1], { sum: true }), new Set([`${card(7, 0)}|${key([card(3, 3), card(4, 2)])}`]));
  // con due 5 in tavola: una sola (si sceglie quale); con "tutte" entrambe
  assert.equal(L([card(5, 0)], [card(5, 1), card(5, 2)], [-1, -1]).size, 2);
  assert.deepEqual(L([card(5, 0)], [card(5, 1), card(5, 2)], [-1, -1], { all: true }), new Set([`${card(5, 0)}|${key([card(5, 1), card(5, 2)])}`]));
  // il proprio mazzetto non si ruba
  assert.deepEqual(L([card(2, 0)], [], [card(2, 3), -1]), new Set([`${card(2, 0)}|`]));
  // furto vero: il mazzetto passa tutto, con la carta giocata in cima
  const m = RB.newMatch({ players: 2 }, 1);
  const rest = [...m.h.deck, ...m.h.table, ...m.h.hands.flat()].filter((c) => ![card(9, 1), card(4, 1), card(4, 0)].includes(c));
  m.h.turn = 0; m.h.table = []; m.h.piles = [[], [card(9, 1), card(4, 1)]]; m.h.hands = [[card(4, 0)], rest.slice(0, 3)]; m.h.deck = rest.slice(3);
  const r = C.play(m, 0, { c: card(4, 0), steal: 1 });
  assert.ok(r.ok);
  assert.deepEqual(m.h.piles, [[card(9, 1), card(4, 1), card(4, 0)], []]);
  assert.deepEqual(r.events[0], { t: 'steal', seat: 0, c: card(4, 0), from: 1, n: 2 });
});

test('mosse legali = oracolo, e solo quelle', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const n = 2 + (seed % 3), v = { sum: seed % 4 === 1, all: seed % 5 === 2 };
    const m = RB.newMatch({ players: n, variants: v }, seed * 31);
    let g = 0;
    while (m.phase === 'play' && g++ < 400) {
      const s = C.turn(m), lg = C.legal(m, s);
      assert.deepEqual(new Set(lg.map(mkey)), oracleMoves(m.h.hands[s], m.h.table, m.h.piles, s, m.opts.variants));
      // una carta che può prendere non si può calare; carta non in mano rifiutata
      for (const c of m.h.hands[s]) if (lg.some((x) => x.c === c && (x.steal !== undefined || x.take.length))) assert.equal(C.play(m, s, { c, take: [] }).ok, false);
      const other = C.deck().find((c) => !m.h.hands[s].includes(c));
      assert.equal(C.play(m, s, { c: other, take: [] }).ok, false);
      assert.ok(C.step(m).ok);
    }
  }
});

test(`partite casuali tra bot: carte e vincitore = arbitro (${1500 * SLOW} mani)`, () => {
  let hands = 0, steals = 0, ties = 0;
  for (let seed = 1; hands < 1500 * SLOW; seed++) {
    const n = 2 + (seed % 3), v = { sum: seed % 6 === 0, all: seed % 5 === 0 };
    const lv = [seed % 3, (seed + 1) % 3, (seed + 2) % 3, (seed + 1) % 3];
    const m = RB.newMatch({ players: n, target: 3, variants: v }, seed * 977);
    let start = JSON.parse(JSON.stringify(m.h)), moves = [];
    let guard = 0;
    while (m.phase !== 'over' && guard++ < 20000) {
      if (m.phase === 'end') { C.nextHand(m); start = JSON.parse(JSON.stringify(m.h)); moves = []; continue; }
      const s = C.turn(m), mv = C.botMove(m, s, lv[s]);
      const r = C.play(m, s, mv);
      assert.ok(r.ok, `seme ${seed}: mossa del bot rifiutata`);
      if (mv.steal !== undefined) steals++;
      moves.push([s, mv]);
      const all = [...m.h.deck, ...m.h.table, ...m.h.hands.flat(), ...m.h.piles.flat()];
      assert.equal(all.length, 40); assert.equal(new Set(all).size, 40);
      const hand = r.events.find((e) => e.t === 'hand');
      if (hand) {
        hands++;
        const ref = referee(start, moves, m.opts.variants);
        assert.deepEqual(hand.res.pts, ref.cards, `seme ${seed}: carte diverse dall'arbitro`);
        assert.equal(hand.res.win, ref.win);
        if (ref.win < 0) ties++;
        // la carta in cima a ogni mazzetto è quella vista dall'arbitro (è pubblica nella vista)
        const vw = C.view(m, 0).h;
        vw.piles.forEach((p, i) => assert.equal(p.top, ref.tops[i] === undefined ? -1 : ref.tops[i]));
      }
    }
    assert.equal(m.phase, 'over');
    assert.equal(Math.max(...m.won), 3);
  }
  assert.ok(steals > 500 && ties > 0, `furti ${steals}, pareggi ${ties}`);
});

test('a 4 ognuno per sé (niente coppie), distribuzione 3 + 4 in tavola', () => {
  const m = RB.newMatch({ players: 4 }, 9);
  assert.equal(m.opts.pairs, false);
  assert.equal(m.scores.length, 4);
  assert.equal(m.h.table.length, 4);
  assert.ok(m.h.hands.every((h) => h.length === 3));
  assert.equal(m.h.deck.length, 24);
});

test('i bot vedono solo la loro vista: cambiare le carte coperte degli altri non cambia la mossa', () => {
  for (let seed = 1; seed <= 80; seed++) {
    const n = 2 + (seed % 3), m = RB.newMatch({ players: n, level: 2 }, seed);
    for (let k = 0; k < 7; k++) C.step(m);
    if (m.phase !== 'play') continue;
    const s = C.turn(m), a = C.botMove(m, s);
    // scambio una carta della mano di un avversario con una del mazzo
    const o = (s + 1) % n;
    if (!m.h.hands[o].length || !m.h.deck.length) continue;
    const x = m.h.hands[o][0], y = m.h.deck[0];
    m.h.hands[o][0] = y; m.h.deck[0] = x;
    assert.deepEqual(C.botMove(m, s), a);
  }
});

test('forza dei bot: a 2 l\'esperto batte il facile', () => {
  const N = 200 * SLOW;
  let w = 0;
  for (let i = 0; i < N; i++) {
    const flip = i % 2, m = RB.newMatch({ players: 2, target: 1 }, 7000 + i);
    let g = 0;
    while (m.phase !== 'over' && g++ < 5000) C.step(m, flip ? [0, 2] : [2, 0]);
    if (m.winner === (flip ? 1 : 0)) w++;
  }
  assert.ok(w / N >= 0.6, `esperto contro facile: ${(100 * w / N).toFixed(0)}%`);
});
