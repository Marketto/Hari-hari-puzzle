// Hari Briscola: regole verificate con un ORACOLO scritto qui da capo (non usa briscola-logic.js per decidere):
// - vincitore della mano: ordine Asso, 3, Re, Cavallo, Fante, 7, 6, 5, 4, 2; la briscola più alta, altrimenti la più alta
//   del seme di uscita (le carte di altri semi non prendono mai);
// - arbitro: rigioca ogni mano dalla distribuzione (pesca: prima chi ha preso, la briscola girata è l'ultima carta) e conta
//   i punti (Asso 11, 3 10, Re 4, Cavallo 3, Fante 2): sempre 120 in tutto, mano vinta con più di 60 (a 3: il massimo);
// - migliaia di partite casuali tra bot a 2, 3 e 4: ogni carta giocata era in mano, punti uguali all'arbitro;
// - esempi a mano, ricerca completa del finale, segnali tra compagni, forza dei bot.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.mjs';

const HH = load('src/cards/cards-core.js', 'src/games/briscola-logic.js');
const C = HH.cards, B = HH.briscola;
const SLOW = process.env.CI ? 3 : 1;

/* ---------- oracolo ---------- */
const rank = (c) => (c % 10) + 1, suit = (c) => Math.floor(c / 10);
const ORDER = [1, 3, 10, 9, 8, 7, 6, 5, 4, 2];            // dalla più forte
const POINTS = { 1: 11, 3: 10, 10: 4, 9: 3, 8: 2 };
const pts = (c) => POINTS[rank(c)] || 0;
function oracleWinner(trick, trumpSuit) {
  // trick: [[posto, carta], …] in ordine di gioco
  const trumps = trick.filter(([, c]) => suit(c) === trumpSuit);
  const pool = trumps.length ? trumps : trick.filter(([, c]) => suit(c) === suit(trick[0][1]));
  pool.sort((a, b) => ORDER.indexOf(rank(a[1])) - ORDER.indexOf(rank(b[1])));
  return pool[0][0];
}
function referee(start, moves) {
  const n = start.n, team = (s) => (n === 4 ? s % 2 : s);
  const hands = start.hands.map((h) => h.slice()), deck = start.deck.slice();
  assert.equal(deck[deck.length - 1], start.trump, 'la briscola girata è l\'ultima carta del mazzo');
  const score = Array(n === 4 ? 2 : n).fill(0);
  let trick = [], turn = start.turn;
  for (const [seat, c] of moves) {
    assert.equal(seat, turn, 'turno sbagliato');
    assert.ok(hands[seat].includes(c), 'carta non in mano');
    hands[seat] = hands[seat].filter((x) => x !== c);
    trick.push([seat, c]);
    turn = (seat + 1) % n;
    if (trick.length === n) {
      const w = oracleWinner(trick, suit(start.trump));
      score[team(w)] += trick.reduce((a, [, x]) => a + pts(x), 0);
      for (let i = 0; i < n && deck.length; i++) hands[(w + i) % n].push(deck.shift());
      trick = []; turn = w;
    }
  }
  assert.ok(hands.every((h) => !h.length) && !deck.length && !trick.length, 'mano non finita');
  const win = n === 3 ? (score.filter((x) => x === Math.max(...score)).length === 1 ? score.indexOf(Math.max(...score)) : -1) : score[0] > 60 ? 0 : score[1] > 60 ? 1 : -1;
  return { score, win };
}

/* ---------- esempi a mano ---------- */
const card = (r, s) => s * 10 + r - 1;
test('vincitore della mano: briscola più alta, altrimenti la più alta del seme di uscita', () => {
  const T = 3;   // briscola: spade
  assert.equal(B.winnerOf([[0, card(3, 0)], [1, card(1, 0)]], T), 1);           // asso batte tre
  assert.equal(B.winnerOf([[0, card(1, 0)], [1, card(2, 3)]], T), 1);           // il 2 di briscola batte l'asso
  assert.equal(B.winnerOf([[0, card(2, 1)], [1, card(1, 0)]], T), 0);           // un altro seme non prende
  assert.equal(B.winnerOf([[0, card(10, 2)], [1, card(9, 2)], [2, card(3, 2)], [3, card(8, 2)]], T), 2); // tre batte re
  assert.equal(B.winnerOf([[0, card(7, 1)], [1, card(4, 3)], [2, card(5, 3)], [3, card(1, 1)]], T), 2); // briscola più alta tra due
  for (let i = 0; i < 3000; i++) {
    const rnd = C.rng(i), n = 2 + (i % 3), d = C.shuffle(C.deck(), rnd), ts = i % 4;
    const trick = d.slice(0, n).map((c, k) => [k, c]);
    assert.equal(B.winnerOf(trick, ts), oracleWinner(trick, ts));
  }
  assert.equal(C.deck().reduce((a, c) => a + B.POINTS[rank(c)], 0), 120);
});

test('distribuzione: 3 carte a testa, briscola girata in fondo al mazzo; a 3 giocatori senza il 2 di coppe', () => {
  for (let seed = 0; seed < 200; seed++) {
    for (const n of [2, 3, 4]) {
      const m = B.newMatch({ players: n }, seed);
      assert.ok(m.h.hands.every((h) => h.length === 3));
      assert.equal(m.h.deck[m.h.deck.length - 1], m.h.trump);
      assert.equal(m.h.tsuit, suit(m.h.trump));
      const all = [...m.h.deck, ...m.h.hands.flat()];
      assert.equal(all.length, n === 3 ? 39 : 40);
      if (n === 3) assert.ok(!all.includes(card(2, 1)));
    }
  }
});

test(`partite casuali tra bot: carte giocate legali, punti = arbitro, 120 in tutto (${1500 * SLOW} mani)`, () => {
  let hands = 0, ties = 0;
  for (let seed = 1; hands < 1500 * SLOW; seed++) {
    const n = [2, 3, 4][seed % 3];
    const lv = [seed % 3, (seed + 1) % 3, (seed + 2) % 3, (seed + 1) % 3];
    const m = B.newMatch({ players: n, target: 3, variants: { signals: n === 4 } }, seed * 7349);
    let start = JSON.parse(JSON.stringify(m.h)), moves = [];
    let guard = 0;
    while (m.phase !== 'over' && guard++ < 5000) {
      if (m.phase === 'end') { C.nextHand(m); start = JSON.parse(JSON.stringify(m.h)); moves = []; continue; }
      const s = C.turn(m);
      // qualsiasi carta in mano si può giocare (nessun obbligo di seme)
      assert.deepEqual(C.legal(m, s).map((x) => x.c).sort((a, b) => a - b), m.h.hands[s].slice().sort((a, b) => a - b));
      const mv = C.botMove(m, s, lv[s]);
      assert.ok(m.h.hands[s].includes(mv.c), `seme ${seed}: carta non in mano`);
      const r = C.play(m, s, mv);
      assert.ok(r.ok);
      moves.push([s, mv.c]);
      const tr = r.events.find((e) => e.t === 'trick');
      if (tr) {
        const trick = moves.slice(-n).map(([st, c]) => [st, c]);
        assert.equal(tr.win, oracleWinner(trick, start.tsuit), `seme ${seed}: vincitore della mano diverso`);
      }
      const hand = r.events.find((e) => e.t === 'hand');
      if (hand) {
        hands++;
        const ref = referee(start, moves);
        assert.deepEqual(hand.res.pts, ref.score, `seme ${seed}: punti diversi dall'arbitro`);
        assert.equal(hand.res.win, ref.win);
        assert.equal(ref.score.reduce((a, b) => a + b, 0), 120);
        if (ref.win < 0) ties++;
      }
    }
  }
  assert.ok(ties > 0, 'almeno un pareggio 60 a 60 visto');
});

test('esperto a mazzo finito (2 giocatori): ricerca completa = migliore risultato possibile', () => {
  // confronto con una ricerca minimax scritta qui (oracolo) su finali casuali
  function mm(me, op, led, myTurn, ts) {
    if (!me.length && !op.length) return 0;
    if (led === null) {
      const hand = myTurn ? me : op;
      let bestV = myTurn ? -1e9 : 1e9;
      for (const c of hand) {
        const v = myTurn ? mm(me.filter((x) => x !== c), op, c, false, ts) : mm(me, op.filter((x) => x !== c), c, true, ts);
        bestV = myTurn ? Math.max(bestV, v) : Math.min(bestV, v);
      }
      return bestV;
    }
    // risponde chi tocca (myTurn); led è di chi ha appena giocato
    const hand = myTurn ? me : op;
    let bestV = myTurn ? -1e9 : 1e9;
    for (const c of hand) {
      const trick = myTurn ? [['o', led], ['m', c]] : [['m', led], ['o', c]];
      const w = oracleWinner(trick, ts), p = pts(led) + pts(c);
      const me2 = myTurn ? me.filter((x) => x !== c) : me, op2 = myTurn ? op : op.filter((x) => x !== c);
      const v = (w === 'm' ? p : -p) + mm(me2, op2, null, w === 'm', ts);
      bestV = myTurn ? Math.max(bestV, v) : Math.min(bestV, v);
    }
    return bestV;
  }
  for (let i = 0; i < 150; i++) {
    const rnd = C.rng(1000 + i), d = C.shuffle(C.deck(), rnd), k = 1 + (i % 3), ts = i % 4;
    const mine = d.slice(0, k), opp = d.slice(k, 2 * k);
    const led = i % 2 ? opp[0] : null, oppRest = led === null ? opp : opp.slice(1);
    const mineAfter = led === null ? mine : mine;
    const c = B.solve2(mineAfter, oppRest, led, ts);
    assert.ok(mine.includes(c));
    // valore della scelta = valore ottimo
    const valueOf = (x) => {
      if (led === null) return mm(mine.filter((y) => y !== x), oppRest, x, false, ts);
      const w = oracleWinner([['o', led], ['m', x]], ts), p = pts(led) + pts(x);
      return (w === 'm' ? p : -p) + mm(mine.filter((y) => y !== x), oppRest, null, w === 'm', ts);
    };
    const opt = Math.max(...mine.map(valueOf));
    assert.equal(valueOf(c), opt, `finale ${i}: scelta non ottima`);
  }
});

test('segnali: veri, solo a 4 con la variante, il compagno al computer mostra il suo', () => {
  const m = B.newMatch({ players: 4, variants: { signals: true } }, 21);
  const s = m.h.sig;
  [1, 2, 3].forEach((seat) => assert.equal(s[seat], B.signalOf(m.h.hands[seat], m.h.tsuit)));
  assert.equal(s[0], null);
  B.signal(m.h, 0, 'load');
  assert.equal(m.h.sig[0], 'load');
  B.signal(m.h, 0, 'bugia');
  assert.equal(m.h.sig[0], 'load');
  // senza variante o a 2: niente segnali
  assert.ok(B.newMatch({ players: 4 }, 21).h.sig.every((x) => x === null));
  assert.equal(B.newMatch({ players: 2, variants: { signals: true } }, 21).opts.variants.signals, false);
  // significato dei segnali
  const T = 0;
  assert.equal(B.signalOf([card(1, T), card(2, 1)], T), 'top');
  assert.equal(B.signalOf([card(3, 1), card(2, 2)], T), 'load');
  assert.equal(B.signalOf([card(5, T), card(2, 2)], T), 'trump');
  assert.equal(B.signalOf([card(5, 1), card(2, 2)], T), 'none');
});

test('forza dei bot: l\'esperto batte il facile in modo netto', () => {
  const N = 200 * SLOW;
  let w = 0;
  for (let i = 0; i < N; i++) {
    const flip = i % 2, m = B.newMatch({ players: 2, target: 1 }, 9000 + i);
    let g = 0;
    while (m.phase !== 'over' && g++ < 500) C.step(m, flip ? [0, 2] : [2, 0]);
    if (m.winner === (flip ? 1 : 0)) w++;
  }
  assert.ok(w / N >= 0.7, `esperto contro facile: ${(100 * w / N).toFixed(0)}%`);
});
