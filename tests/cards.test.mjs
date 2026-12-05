// Nucleo dei giochi di carte (src/cards/cards-core.js, cards-net.js). Oracoli scritti qui, senza le funzioni del gioco:
// - mazzo: 40 carte distinte, semi e valori ricalcolati;
// - partite intere tra bot (scopa e briscola, 2/3/4 giocatori): a ogni passo le carte sono conservate (40, o 39 nella
//   briscola a 3), nessuna doppia o sparita, e la vista di un posto non contiene carte coperte degli altri;
// - determinismo col seme e ripresa da JSON a metà partita identica;
// - rete con lo stub di HH.mp (orologio virtuale): partita completa ospite/client con il computer al posto mancante,
//   nessuna carta nascosta nei messaggi verso il client, mosse illegali rifiutate, caduta del collegamento (il posto
//   passa al computer) e riconnessione (un nuovo client riprende il posto e la partita finisce).
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.mjs';
import { loadStub, virtualClock } from './_mp-stub.mjs';

const HH = load('src/cards/cards-core.js', 'src/games/scopa-logic.js', 'src/games/briscola-logic.js', 'src/games/tresette-logic.js', 'src/games/rubamazzo-logic.js', 'src/cards/cards-net.js');
loadStub();
const C = HH.cards;
const SLOW = process.env.CI ? 3 : 1;
const sortN = (a) => a.slice().sort((x, y) => x - y);

// carte di una partita (dove stanno adesso), ricavate dallo stato grezzo
function allCards(m) {
  const h = m.h;
  const out = [...h.deck, ...h.hands.flat(), ...(h.caps || []).flat()];
  if (h.table) out.push(...h.table);
  if (h.trick) out.push(...h.trick.map((p) => p[1]));
  if (h.piles) out.push(...h.piles.flat());
  return out;
}
// carte che un posto NON deve vedere: mani degli altri e mazzo (tranne la briscola girata, che è pubblica)
function hiddenFor(m, seat) {
  const h = m.h, hid = new Set();
  h.hands.forEach((x, s) => { if (s !== seat) x.forEach((c) => hid.add(c)); });
  h.deck.forEach((c) => hid.add(c));
  // la briscola girata è pubblica: tutti l'hanno vista e sanno chi la pesca (l'ultimo a pescare)
  if (m.game === 'briscola') hid.delete(h.trump);
  // tresette: carte diventate pubbliche (accusate, o pescate e mostrate nel tresette a 2)
  if (h.known) h.known.forEach(([, c]) => hid.delete(c));
  return hid;
}
// tutte le carte nei campi "di carte" di un oggetto (vista o messaggio): coppie [posto, carta] nelle mani della briscola
const pairs = (x) => (Array.isArray(x) ? x.map((p) => (Array.isArray(p) ? p[1] : p)) : []);
const EXTRACT = {
  hand: (x) => x, table: (x) => x, gone: (x) => x, cards: (x) => pairs(x), t: (x) => x, trump: (x) => [x], c: (x) => [x],
  known: (x) => pairs(x), piles: (x) => x.map((p) => p.top),
  trick: (x) => pairs(x), lastTrick: (x) => (x ? pairs(x.cards) : []), lastPlay: (x) => (x ? [x.c, ...(x.t || [])] : []), rest: (x) => (x ? x.cards : []),
};
function cardsIn(o, keys, out = []) {
  if (Array.isArray(o)) { o.forEach((x) => cardsIn(x, keys, out)); return out; }
  if (!o || typeof o !== 'object') return out;
  for (const [k, v] of Object.entries(o)) {
    if (keys.includes(k)) { for (const c of (EXTRACT[k] || (() => { throw new Error('campo di carte sconosciuto ' + k); }))(v)) if (typeof c === 'number') out.push(c); }
    else if (v && typeof v === 'object') cardsIn(v, keys, out);
  }
  return out;
}

test('mazzo: 40 carte distinte, 4 semi × 10 valori; mescolata deterministica col seme', () => {
  const d = C.deck();
  assert.equal(d.length, 40);
  assert.equal(new Set(d).size, 40);
  for (let s = 0; s < 4; s++) for (let r = 1; r <= 10; r++) assert.equal(d.filter((c) => C.suitOf(c) === s && C.rankOf(c) === r).length, 1);
  const a = C.shuffle(d, C.rng(42)), b = C.shuffle(d, C.rng(42)), c = C.shuffle(d, C.rng(43));
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.deepEqual(sortN(a), d);
  // distribuzione uniforme alla buona: ogni carta in prima posizione circa 1/40 delle volte
  const first = Array(40).fill(0), rnd = C.rng(7);
  for (let i = 0; i < 8000; i++) first[C.shuffle(d, rnd)[0]]++;
  assert.ok(Math.min(...first) > 120 && Math.max(...first) < 300, `prima carta: ${Math.min(...first)}..${Math.max(...first)}`);
});

const SETUPS = [
  ['scopa', 2, {}], ['scopa', 3, {}], ['scopa', 4, {}], ['scopa', 4, { scopone: true }], ['scopa', 4, { scopone9: true }], ['scopa', 2, { rebello: true, napola: true }],
  ['briscola', 2, {}], ['briscola', 3, {}], ['briscola', 4, { signals: true }],
  ['tresette', 4, {}], ['tresette', 4, { signals: true }], ['tresette', 2, {}], ['tresette', 4, { accusi: false }],
  ['rubamazzo', 2, {}], ['rubamazzo', 3, {}], ['rubamazzo', 4, {}], ['rubamazzo', 2, { sum: true, all: true }],
];
const TARGET = { scopa: 11, briscola: 2, tresette: 21, rubamazzo: 2 };

test('partite intere tra bot: carte conservate a ogni passo, viste senza carte coperte degli altri', () => {
  for (const [game, players, variants] of SETUPS) {
    for (let seed = 1; seed <= 25 * SLOW; seed++) {
      const m = C.newMatch(game, { players, target: TARGET[game], level: seed % 3, variants }, seed * 7919);
      const want = game === 'briscola' && players === 3 ? 39 : 40;
      let guard = 0;
      while (m.phase !== 'over' && guard++ < 20000) {
        if (m.phase === 'play') {
          const all = allCards(m);
          assert.equal(all.length, want, `${game}/${players} seme ${seed}: ${all.length} carte`);
          assert.equal(new Set(all).size, want, `${game}/${players}: carte doppie`);
          // la vista del posto di turno: le sue carte, nessuna carta coperta degli altri
          const s = C.turn(m), v = C.view(m, s);
          assert.deepEqual(sortN(v.h.hand), sortN(m.h.hands[s]));
          const hid = hiddenFor(m, s);
          for (const c of cardsIn(v.h, HH.cardsNet.CARD_KEYS.filter((k) => k !== 'hand'))) assert.ok(!hid.has(c), `${game}: la vista di ${s} mostra la carta coperta ${c}`);
        }
        const r = C.step(m);
        assert.ok(r.ok, `${game}/${players} seme ${seed}: passo rifiutato`);
      }
      assert.equal(m.phase, 'over', `${game}/${players} seme ${seed}: partita non finita`);
      assert.ok(m.winner >= 0 && m.winner < m.scores.length);
      if (game === 'scopa' || game === 'tresette') assert.ok(m.scores[m.winner] >= m.opts.target && m.scores.filter((x) => x === m.scores[m.winner]).length === 1);
      else assert.equal(m.won[m.winner], m.opts.target);
    }
  }
});

test('determinismo col seme e ripresa da JSON a metà partita identica', () => {
  for (const [game, players] of [['scopa', 2], ['scopa', 4], ['briscola', 2], ['briscola', 3], ['tresette', 4], ['tresette', 2], ['rubamazzo', 3]]) {
    const run = (m) => { let g = 0; while (m.phase !== 'over' && g++ < 20000) C.step(m); return JSON.stringify(m); };
    const a = C.newMatch(game, { players, target: TARGET[game], level: 2 }, 12345);
    const b = C.newMatch(game, { players, target: TARGET[game], level: 2 }, 12345);
    assert.equal(run(a), run(b), `${game}/${players}: stesso seme, partite diverse`);
    // a metà: salvo, riprendo da JSON, le due continuazioni coincidono
    const c = C.newMatch(game, { players, target: TARGET[game], level: 2 }, 999);
    for (let i = 0; i < 25; i++) C.step(c);
    const saved = JSON.parse(JSON.stringify(c));
    assert.ok(C.validate(saved));
    assert.equal(run(c), run(saved), `${game}/${players}: la partita ripresa è diversa`);
  }
  assert.ok(!C.validate(null) && !C.validate({ v: 1, game: 'boh' }) && !C.validate({ v: 2 }));
});

test('mosse illegali o fuori turno rifiutate, la partita non cambia', () => {
  const m = HH.scopa.newMatch({ players: 2, target: 11 }, 5);
  const before = JSON.stringify(m);
  const s = C.turn(m), other = 1 - s;
  assert.equal(C.play(m, other, { c: m.h.hands[other][0], t: [] }).ok, false);
  assert.equal(C.play(m, s, { c: m.h.hands[other][0], t: [] }).ok, false);
  assert.equal(C.play(m, s, { c: m.h.hands[s][0], t: [99] }).ok, false);
  assert.equal(JSON.stringify(m), before);
});

/* ---------- rete con lo stub di HH.mp ---------- */
// partita in rete: chi ospita fa giocare i bot (anche al proprio posto, come se fosse un giocatore) e il client sceglie le
// mosse dalla SOLA vista ricevuta (bot del gioco sulla vista). Restituisce i messaggi ricevuti dal client.
function netGame({ game, players, seed, mate = false, dropAt = -1, loss = 0 }) {
  const clock = virtualClock();
  let [hl, gl] = HH.mp.loopback({ latency: 30, jitter: 10, loss, clock, seed });
  const gseat = players === 4 && mate && game !== 'rubamazzo' ? 2 : 1;
  const seats = Array.from({ length: players }, (_, i) => (i === 0 ? 'me' : i === gseat ? 'net' : 'bot'));
  const m = C.newMatch(game, { players, target: { scopa: 11, briscola: 1, tresette: 21, rubamazzo: 1 }[game], level: 1, seats }, seed);
  const log = [], sentLog = [];
  let drops = 0, joins = 0, rejected = 0, guestMoves = 0, movesAtDrop = -1, botAfterDrop = 0;
  // ogni messaggio dell'ospite viene registrato con le carte coperte per il client in quel momento
  const wrapSend = (link) => { const raw = link.send.bind(link); link.send = (msg, o) => { sentLog.push({ msg: JSON.parse(JSON.stringify(msg)), hidden: hiddenFor(m, gseat), hand: sortN(m.h.hands[gseat]) }); raw(msg, o); }; };
  wrapSend(hl);
  const hostOf = (link) => HH.cardsNet.host(link, {
    seat: gseat, game,
    view: (s) => C.view(m, s),
    move: (s, mv) => { if (m.opts.seats[s] !== 'net' || C.turn(m) !== s) return false; const r = C.play(m, s, mv); if (r.ok) { guestMoves++; host.push(r.events); } return r.ok; },
    onJoin: () => { joins++; m.opts.seats[gseat] = 'net'; },
    onDrop: () => { drops++; m.opts.seats[gseat] = 'bot'; },
  });
  let host = hostOf(hl);
  const guestOf = (link) => {
    link.on('message', (msg) => log.push(msg));
    const g = HH.cardsNet.guest(link, { game, onReject: () => { rejected++; } });
    return g;
  };
  let guest = guestOf(gl);
  let steps = 0, lastSeq = -1, tried = false;
  for (let t = 0; t < 400000 && m.phase !== 'over'; t++) {
    clock.advance(20);
    if (m.phase === 'over') break;
    if (m.phase === 'end') { C.nextHand(m); host.push([]); continue; }
    const s = C.turn(m);
    if (m.opts.seats[s] !== 'net') {
      const r = C.play(m, s, C.botMove(m, s));
      assert.ok(r.ok);
      host.push(r.events);
      steps++;
      if (steps === dropAt) {
        gl.drop();
        clock.advance(200);
        movesAtDrop = guestMoves;
        // senza client il suo posto lo gioca il computer: qualche mossa così prima della riconnessione
        for (let k = 0; k < 6 && m.phase === 'play'; k++) { const s2 = C.turn(m); if (m.opts.seats[s2] === 'bot' && s2 === gseat) botAfterDrop++; const r2 = C.play(m, s2, C.botMove(m, s2)); assert.ok(r2.ok); }
        // riconnessione: un nuovo abbinamento, il nuovo client riprende il posto
        [hl, gl] = HH.mp.loopback({ latency: 30, jitter: 10, clock, seed: seed + 1 });
        wrapSend(hl);
        host = hostOf(hl);
        guest = guestOf(gl);
      }
      continue;
    }
    // turno del client: gioca dalla vista ricevuta (una volta per versione)
    const v = guest.view();
    if (v && v.turn === v.seat && v.seq !== lastSeq) {
      lastSeq = v.seq;
      // una volta sola: prima una mossa illegale (carta non sua), che deve essere rifiutata
      if (!tried) { tried = true; const bad = C.view(m, 0).h.hand[0]; guest.move(game === 'scopa' ? { c: bad, t: [] } : game === 'rubamazzo' ? { c: bad, take: [] } : { c: bad }); clock.advance(200); }
      guest.move(HH.cards.rules[game].bot(v.h, 1, Math.random, v.opts));
    }
  }
  clock.advance(500);
  return { m, log, sentLog, drops, joins, rejected, guestMoves, gseat, movesAtDrop, botAfterDrop };
}

test('rete: partita completa ospite/client (2, 3, 4 giocatori), computer ai posti vuoti, nessuna carta nascosta nei messaggi', () => {
  const runs = [['scopa', 2, false], ['scopa', 3, false], ['scopa', 4, true], ['scopa', 4, false], ['briscola', 2, false], ['briscola', 3, false], ['briscola', 4, true],
    ['tresette', 4, true], ['tresette', 4, false], ['tresette', 2, false], ['rubamazzo', 2, false], ['rubamazzo', 3, false], ['rubamazzo', 4, false]];
  for (const [game, players, mate] of runs) {
    for (let seed = 1; seed <= 2 * SLOW; seed++) {
      const r = netGame({ game, players, seed: seed * 31, mate });
      assert.equal(r.m.phase, 'over', `${game}/${players}: partita in rete non finita`);
      assert.ok(r.guestMoves > 3, `${game}/${players}: il client ha giocato ${r.guestMoves} mosse`);
      assert.equal(r.rejected, 1, 'la mossa illegale del client è rifiutata');
      assert.equal(r.joins, 1);
      // anti-trucco: nei messaggi verso il client solo la sua mano e carte pubbliche
      const views = r.sentLog.filter((x) => x.msg.cd === 'v');
      assert.ok(views.length > 10);
      for (const { msg, hidden, hand } of views) {
        assert.deepEqual(Object.keys(msg).sort(), ['cd', 'ev', 'view']);
        for (const k of Object.keys(msg.view)) assert.ok(HH.cardsNet.VIEW_KEYS.includes(k), `campo inatteso nella vista: ${k}`);
        for (const k of Object.keys(msg.view.h)) assert.ok(HH.cardsNet.H_KEYS.includes(k), `campo inatteso nella vista della mano: ${k}`);
        assert.equal(msg.view.seat, r.gseat);
        assert.deepEqual(sortN(msg.view.h.hand), hand, 'la mano nella vista è quella vera del client');
        for (const c of cardsIn({ view: { h: Object.assign({}, msg.view.h, { hand: [] }), res: msg.view.res }, ev: msg.ev }, HH.cardsNet.CARD_KEYS)) {
          assert.ok(!hidden.has(c), `${game}/${players}: carta coperta ${c} in un messaggio al client`);
        }
        // nessun campo con le mani degli altri o il mazzo, comunque si chiami
        assert.ok(!JSON.stringify(msg).includes('"hands"') && !/"deck":\[/.test(JSON.stringify(msg)));
      }
      // il client ha ricevuto la fine della partita
      const last = r.log.filter((x) => x.cd === 'v').pop();
      assert.equal(last.view.phase, 'over');
    }
  }
});

test('rete: caduta del collegamento (il posto passa al computer) e riconnessione di un nuovo client', () => {
  for (const game of ['scopa', 'briscola', 'tresette', 'rubamazzo']) {
    const r = netGame({ game, players: 2, seed: 77, dropAt: 6 });
    assert.equal(r.drops, 1, `${game}: caduta vista una volta`);
    assert.equal(r.joins, 2, `${game}: il nuovo client è entrato`);
    assert.equal(r.m.phase, 'over', `${game}: la partita è finita dopo la riconnessione`);
    assert.equal(r.m.opts.seats[1], 'net', `${game}: il posto è tornato al client`);
    assert.ok(r.botAfterDrop >= 2, `${game}: il computer ha giocato al posto del client (${r.botAfterDrop})`);
    assert.ok(r.guestMoves > r.movesAtDrop, `${game}: il nuovo client ha giocato dopo la riconnessione`);
  }
});

test('rete: messaggi strani o di un altro gioco ignorati, saluto e uscita puliti', () => {
  const clock = virtualClock();
  const [hl, gl] = HH.mp.loopback({ latency: 10, jitter: 0, clock });
  const m = C.newMatch('scopa', { players: 2, seats: ['me', 'net'] }, 3);
  let drop = '', moves = 0;
  const host = HH.cardsNet.host(hl, { seat: 1, game: 'scopa', view: (s) => C.view(m, s), move: () => { moves++; return false; }, onDrop: (w) => { drop = w; } });
  // prima del saluto le mosse non contano; poi un client di un altro gioco riceve "bye"
  gl.send({ cd: 'mv', mv: { c: 1, t: [] } }, { reliable: true });
  gl.send(null, { reliable: true }); gl.send('x', { reliable: true });
  const got = [];
  gl.on('message', (x) => got.push(x));
  gl.send({ cd: 'hi', v: 1, game: 'briscola' }, { reliable: true });
  clock.advance(100);
  assert.equal(moves, 0);
  assert.ok(got.some((x) => x.cd === 'bye'));
  assert.equal(host.joined(), false);
  // uscita del client: l'ospite lo sa ('quit')
  gl.send({ cd: 'hi', v: 1, game: 'scopa' }, { reliable: true });
  clock.advance(100);
  assert.equal(host.joined(), true);
  assert.ok(got.some((x) => x.cd === 'v' && x.view.seat === 1));
  gl.send({ cd: 'bye' }, { reliable: true });
  clock.advance(200);
  assert.equal(drop, 'quit');
});
