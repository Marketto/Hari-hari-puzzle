// Hari Tresette: regole verificate con un ORACOLO scritto qui da capo (non usa tresette-logic.js per decidere):
// - mosse legali: obbligo di rispondere al seme (se non lo si ha, carta libera); ordine 3, 2, Asso, Re, Cavallo, Fante,
//   7, 6, 5, 4; prende la più alta del seme di uscita;
// - accusi: napoletana (A-2-3 dello stesso seme, 3 punti), buongioco (tre 3, 2 o Assi: 3 punti; quattro: 4), solo al
//   proprio turno nella prima mano;
// - arbitro: rigioca ogni mano dalla distribuzione (a 2 con la pescata: prima chi prende) e conta i punti in terzi
//   (Asso 3 terzi, 2, 3 e figure 1 terzo, ultima presa 3 terzi), divisi per 3 per difetto: sempre 11 punti per mano,
//   più gli accusi;
// - migliaia di mani casuali tra bot a 4 e a 2 (con e senza segnali), segnali sempre veri, bot che dichiarano sempre
//   gli accusi, bot che non guardano le carte coperte, ricerca del finale a 2 ottima, forza dei bot.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.mjs';

const HH = load('src/cards/cards-core.js', 'src/games/tresette-logic.js');
const C = HH.cards, TS = HH.tresette;
const SLOW = process.env.CI ? 3 : 1;

/* ---------- oracolo ---------- */
const rank = (c) => (c % 10) + 1, suit = (c) => Math.floor(c / 10);
const ORDER = [3, 2, 1, 10, 9, 8, 7, 6, 5, 4];              // dalla più forte
const stronger = (a, b) => ORDER.indexOf(rank(a)) < ORDER.indexOf(rank(b));
const thirds = (c) => (rank(c) === 1 ? 3 : [2, 3, 8, 9, 10].includes(rank(c)) ? 1 : 0);
const key = (a) => a.slice().sort((x, y) => x - y).join(',');
function oracleCards(hand, trick) {
  if (!trick.length) return hand.slice();
  const f = hand.filter((c) => suit(c) === suit(trick[0][1]));
  return f.length ? f : hand.slice();
}
function oracleWinner(trick) {
  let w = trick[0];
  for (const p of trick) if (suit(p[1]) === suit(trick[0][1]) && stronger(p[1], w[1])) w = p;
  return w[0];
}
function oracleAccusi(hand) {
  const out = [];
  for (let s = 0; s < 4; s++) if ([1, 2, 3].every((r) => hand.includes(s * 10 + r - 1))) out.push(3);
  for (const r of [1, 2, 3]) { const k = hand.filter((c) => rank(c) === r).length; if (k === 4) out.push(4); else if (k === 3) out.push(3); }
  return out.reduce((a, b) => a + b, 0);
}
// il segnale è vero? (out = carte già giocate prima di questa)
function oracleSignal(hand, c, out, k) {
  const rest = hand.filter((x) => x !== c && suit(x) === suit(c));
  if (k === 'volo') return rest.length === 0;
  if (k === 'striscio') return rest.length >= 2;
  // busso: tra le carte del seme non ancora uscite (né questa) la più forte è nella mia mano
  const left = [];
  for (let r = 1; r <= 10; r++) { const x = suit(c) * 10 + r - 1; if (x !== c && !out.includes(x)) left.push(x); }
  if (!left.length) return false;
  const best = left.reduce((a, b) => (stronger(b, a) ? b : a));
  return rest.includes(best);
}
function referee(start, moves) {
  const n = start.n, team = (s) => (n === 4 ? s % 2 : s);
  const hands = start.hands.map((h) => h.slice()), deck = start.deck.slice();
  const th = Array(n === 4 ? 2 : n).fill(0), acc = th.slice();
  const out = [];
  let trick = [], turn = start.turn, tricks = 0;
  for (const [seat, mv] of moves) {
    assert.equal(seat, turn, 'turno sbagliato');
    if (mv.acc) {
      assert.equal(tricks, 0, 'accuso dopo la prima mano');
      const p = oracleAccusi(hands[seat]);
      assert.ok(p > 0, 'accuso senza accusi');
      acc[team(seat)] += p;
      continue;
    }
    assert.ok(oracleCards(hands[seat], trick).includes(mv.c), `carta ${mv.c} non ammessa (rispondere al seme)`);
    if (mv.sig) { assert.equal(trick.length, 0, 'segnale fuori dalla prima carta'); assert.ok(oracleSignal(hands[seat], mv.c, out, mv.sig), `segnale ${mv.sig} falso`); }
    hands[seat] = hands[seat].filter((x) => x !== mv.c);
    trick.push([seat, mv.c]); out.push(mv.c);
    turn = (seat + 1) % n;
    if (trick.length === n) {
      const w = oracleWinner(trick);
      tricks++;
      th[team(w)] += trick.reduce((a, [, c]) => a + thirds(c), 0) + (tricks === 40 / n ? 3 : 0);
      for (let i = 0; i < n && deck.length; i++) hands[(w + i) % n].push(deck.shift());
      trick = []; turn = w;
    }
  }
  assert.ok(hands.every((h) => !h.length) && !deck.length, 'mano non finita');
  const cards = th.map((x) => Math.floor(x / 3));
  return { th, cards, pts: cards.map((x, t) => x + acc[t]) };
}

/* ---------- esempi a mano ---------- */
const card = (r, s) => s * 10 + r - 1;
test('ordine e chi prende: 3, 2, Asso, Re… 4; vince il seme di uscita', () => {
  assert.equal(TS.winnerOf([[0, card(1, 0)], [1, card(3, 0)]]), 1);              // il 3 batte l'asso
  assert.equal(TS.winnerOf([[0, card(2, 0)], [1, card(1, 0)]]), 0);              // il 2 batte l'asso
  assert.equal(TS.winnerOf([[0, card(10, 0)], [1, card(7, 0)]]), 0);             // il re batte il 7
  assert.equal(TS.winnerOf([[0, card(4, 1)], [1, card(3, 0)], [2, card(5, 1)], [3, card(1, 2)]]), 2); // altri semi non prendono
  for (let i = 0; i < 3000; i++) {
    const rnd = C.rng(i), n = i % 2 ? 4 : 2, d = C.shuffle(C.deck(), rnd);
    const trick = d.slice(0, n).map((c, k) => [k, c]);
    assert.equal(TS.winnerOf(trick), oracleWinner(trick));
  }
  // punti del mazzo: 35 terzi = 11 punti e 2/3 (con l'ultima presa); 11 punti per mano
  assert.equal(C.deck().reduce((a, c) => a + thirds(c), 0) + 3, 35);
  assert.equal(C.deck().reduce((a, c) => a + TS.THIRDS[rank(c)], 0), 32);
});

test('accusi: napoletana e buongioco riconosciuti', () => {
  const sum = (h) => TS.accusiOf(h).reduce((a, x) => a + x.pts, 0);
  assert.equal(sum([card(1, 0), card(2, 0), card(3, 0), card(7, 1)]), 3);                       // napoletana di denari
  assert.equal(sum([card(3, 0), card(3, 1), card(3, 2), card(5, 3)]), 3);                       // tre 3
  assert.equal(sum([card(2, 0), card(2, 1), card(2, 2), card(2, 3)]), 4);                       // quattro 2
  assert.equal(sum([card(1, 0), card(2, 0), card(3, 0), card(3, 1), card(3, 2)]), 6);           // napoletana + tre 3 (il 3 conta in entrambi)
  assert.equal(sum([card(1, 0), card(2, 0), card(3, 1), card(1, 2), card(2, 3)]), 0);
  for (let i = 0; i < 2000; i++) {
    const h = C.shuffle(C.deck(), C.rng(50 + i)).slice(0, 10);
    assert.equal(sum(h), oracleAccusi(h), `mano ${h}`);
  }
});

test('mosse legali = oracolo (rispondere al seme, segnali veri, accuso solo all\'inizio)', () => {
  for (let seed = 1; seed <= 150; seed++) {
    const n = seed % 3 ? 4 : 2;
    const m = TS.newMatch({ players: n, variants: { signals: true } }, seed * 13);
    let g = 0;
    while (m.phase === 'play' && g++ < 400) {
      const s = C.turn(m), lg = C.legal(m, s);
      const cards = [...new Set(lg.filter((x) => x.c !== undefined).map((x) => x.c))];
      assert.equal(key(cards), key(oracleCards(m.h.hands[s], m.h.trick)));
      const out = [].concat(...m.h.caps, m.h.trick.map((p) => p[1]));
      for (const mv of lg.filter((x) => x.sig)) assert.ok(oracleSignal(m.h.hands[s], mv.c, out, mv.sig), 'segnale falso tra le mosse legali');
      // tutti i segnali veri sono offerti (solo a 4 e da chi è di mano)
      if (n === 4 && !m.h.trick.length) for (const c of cards) for (const k of TS.SIGS) assert.equal(lg.some((x) => x.c === c && x.sig === k), oracleSignal(m.h.hands[s], c, out, k));
      else assert.ok(!lg.some((x) => x.sig));
      const canAcc = m.h.tricks === 0 && !m.h.acc.some((a) => a.seat === s) && oracleAccusi(m.h.hands[s]) > 0;
      assert.equal(lg.some((x) => x.acc), canAcc);
      // mosse fuori regola rifiutate
      const bad = m.h.hands[s].find((c) => !cards.includes(c));
      if (bad !== undefined) assert.equal(C.play(m, s, { c: bad }).ok, false);
      if (!canAcc) assert.equal(C.play(m, s, { acc: 1 }).ok, false);
      assert.ok(C.step(m).ok);
    }
  }
});

test(`partite casuali tra bot: punti = arbitro, 11 per mano + accusi (${1500 * SLOW} mani)`, () => {
  let hands = 0, accSeen = 0, sigSeen = 0, two = 0;
  for (let seed = 1; hands < 1500 * SLOW; seed++) {
    const n = seed % 4 === 0 ? 2 : 4;
    const lv = [seed % 3, (seed + 1) % 3, (seed + 2) % 3, (seed + 1) % 3];
    const m = TS.newMatch({ players: n, target: 31, variants: { signals: seed % 2 === 0, accusi: seed % 7 !== 0 } }, seed * 7349);
    let start = JSON.parse(JSON.stringify(m.h)), moves = [];
    let guard = 0;
    while (m.phase !== 'over' && guard++ < 20000) {
      if (m.phase === 'end') { C.nextHand(m); start = JSON.parse(JSON.stringify(m.h)); moves = []; continue; }
      const s = C.turn(m);
      const could = m.h.on.acc && m.h.tricks === 0 && !m.h.acc.some((a) => a.seat === s) && oracleAccusi(m.h.hands[s]) > 0;
      const mv = C.botMove(m, s, lv[s]);
      if (could) assert.ok(mv.acc, `seme ${seed}: il bot non ha dichiarato l'accuso`);
      if (mv.sig) sigSeen++;
      const r = C.play(m, s, mv);
      assert.ok(r.ok, `seme ${seed}: mossa del bot rifiutata`);
      moves.push([s, mv]);
      if (mv.acc) accSeen++;
      // carte conservate
      const all = [...m.h.deck, ...m.h.hands.flat(), ...m.h.caps.flat(), ...m.h.trick.map((p) => p[1])];
      assert.equal(new Set(all).size, 40);
      const tr = r.events.find((e) => e.t === 'trick');
      if (tr) assert.equal(tr.win, oracleWinner(moves.filter(([, x]) => !x.acc).slice(-n).map(([st, x]) => [st, x.c])));
      const hand = r.events.find((e) => e.t === 'hand');
      if (hand) {
        hands++;
        if (n === 2) two++;
        const ref = referee(start, moves);
        assert.deepEqual(hand.res.detail.thirds, ref.th, `seme ${seed}: terzi diversi dall'arbitro`);
        assert.deepEqual(hand.res.pts, ref.pts, `seme ${seed}: punti diversi dall'arbitro`);
        assert.equal(ref.cards.reduce((a, b) => a + b, 0), 11, '11 punti per mano');
      }
    }
    assert.equal(m.phase, 'over');
    assert.ok(Math.max(...m.scores) >= 31);
  }
  assert.ok(accSeen > 50 && sigSeen > 100 && two > 100, `accusi ${accSeen}, segnali ${sigSeen}, mani a 2 ${two}`);
});

test('a 2: si pesca dopo ogni mano (prima chi prende) e la carta pescata è pubblica', () => {
  const m = TS.newMatch({ players: 2 }, 4);
  assert.equal(m.h.deck.length, 20);
  assert.ok(m.h.hands.every((h) => h.length === 10));
  let draws = 0;
  while (m.phase === 'play') {
    const s = C.turn(m), r = C.play(m, s, C.botMove(m, s));
    const d = r.events.find((e) => e.t === 'draw'), tr = r.events.find((e) => e.t === 'trick');
    if (d) {
      draws++;
      assert.equal(d.seats[0], tr.win, 'pesca prima chi ha preso');
      // la carta pescata dall'altro è nota a chi guarda (vista del posto avversario)
      const v = C.view(m, 1 - d.seats[0]);
      assert.ok(v.h.known.some(([st, c]) => st === d.seats[0] && c === d.cards[0]));
    }
  }
  assert.equal(draws, 10);
});

test('i bot vedono solo la loro vista: cambiare le carte coperte degli altri non cambia la mossa', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const m = TS.newMatch({ players: 4, level: 2, variants: { signals: true } }, seed);
    for (let k = 0; k < 9; k++) C.step(m);
    if (m.phase !== 'play') continue;
    const s = C.turn(m), a = C.botMove(m, s);
    const o1 = (s + 1) % 4, o2 = (s + 3) % 4;
    const known = new Set(m.h.known.map((p) => p[1]));
    // scambio due carte dello stesso seme tra due avversari (così i semi finiti restano veri)
    const x = m.h.hands[o1].find((c) => !known.has(c) && m.h.hands[o2].some((y) => suit(y) === suit(c) && !known.has(y)));
    if (x === undefined) continue;
    const y = m.h.hands[o2].find((c) => suit(c) === suit(x) && !known.has(c));
    m.h.hands[o1] = m.h.hands[o1].map((c) => (c === x ? y : c));
    m.h.hands[o2] = m.h.hands[o2].map((c) => (c === y ? x : c));
    assert.deepEqual(C.botMove(m, s), a);
  }
});

test('esperto a 2 a mazzo finito: ricerca del finale ottima (minimax dell\'oracolo)', () => {
  function mm(me, op, led, myTurn) {
    if (!me.length && !op.length) return 0;
    const hand = myTurn ? me : op;
    const cs = led === null ? hand : oracleCards(hand, [[0, led]]);
    let best = myTurn ? -1e9 : 1e9;
    for (const c of cs) {
      let v;
      const me2 = myTurn ? me.filter((x) => x !== c) : me, op2 = myTurn ? op : op.filter((x) => x !== c);
      if (led === null) v = mm(me2, op2, c, !myTurn);
      else {
        const leaderWins = !(suit(c) === suit(led) && stronger(c, led));
        const meW = leaderWins !== myTurn, p = thirds(c) + thirds(led) + (!me2.length && !op2.length ? 3 : 0);
        v = (meW ? p : -p) + mm(me2, op2, null, meW);
      }
      best = myTurn ? Math.max(best, v) : Math.min(best, v);
    }
    return best;
  }
  for (let i = 0; i < 120; i++) {
    const d = C.shuffle(C.deck(), C.rng(300 + i)), k = 1 + (i % 5);  // fino a 5 carte a testa
    const mine = d.slice(0, k), opp = d.slice(k, 2 * k);
    const led = i % 2 ? opp[0] : null, oppRest = led === null ? opp : opp.slice(1);
    const c = TS.solve2(mine, oppRest, led);
    const valueOf = (x) => {
      const rest = mine.filter((y) => y !== x);
      if (led === null) return mm(rest, oppRest, x, false);
      const meW = suit(x) === suit(led) && stronger(x, led), p = thirds(x) + thirds(led) + (!rest.length && !oppRest.length ? 3 : 0);
      return (meW ? p : -p) + mm(rest, oppRest, null, meW);
    };
    const allowed = led === null ? mine : oracleCards(mine, [[1, led]]);
    assert.ok(allowed.includes(c), 'la ricerca risponde al seme');
    assert.equal(valueOf(c), Math.max(...allowed.map(valueOf)), `finale ${i}: scelta non ottima`);
  }
});

test('forza dei bot: a coppie l\'esperto batte il facile, partita a 21', () => {
  const N = 60 * SLOW;
  let w = 0;
  for (let i = 0; i < N; i++) {
    const flip = i % 2, m = TS.newMatch({ players: 4, target: 21 }, 4000 + i);
    const lv = flip ? [0, 2, 0, 2] : [2, 0, 2, 0];
    let g = 0;
    while (m.phase !== 'over' && g++ < 20000) C.step(m, lv);
    if (m.winner === (flip ? 1 : 0)) w++;
  }
  assert.ok(w / N >= 0.75, `esperto contro facile: ${(100 * w / N).toFixed(0)}%`);
});
