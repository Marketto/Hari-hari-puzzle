/* Hari Tresette — regole del tresette (logica pura, niente DOM). Si registra nel nucleo HH.cards.
 * Documentazione: docs/games/tresette.md.
 *
 * Giocatori: 4 a coppie (0-2 contro 1-3), 10 carte a testa; variante a 2 ("a spizzichino"): 10 carte a testa e 20 nel
 * mazzo, dopo ogni mano si pesca una carta a testa (prima chi ha preso) e la carta pescata si mostra all'avversario.
 * Chi è di mano gioca una carta qualsiasi; gli altri devono RISPONDERE AL SEME se possono (altrimenti carta libera).
 * Prende la carta più alta del seme di uscita (non ci sono briscole). Ordine: 3, 2, Asso, Re, Cavallo, Fante, 7, 6, 5, 4.
 * Punti (contati in terzi): Asso 1 punto (3 terzi), 2, 3 e figure 1/3 (1 terzo), le altre 0; ultima presa 1 punto.
 * A fine mano i terzi di ogni squadra si dividono per 3 arrotondando per difetto: 11 punti per mano (35 terzi).
 * Accusi (variante accusi, attiva di base): all'inizio della mano, al proprio turno della prima mano, chi ha una
 * napoletana (Asso, 2 e 3 dello stesso seme: 3 punti) o un buongioco (tre 3, tre 2 o tre Assi: 3 punti; tutti e
 * quattro: 4 punti) lo dichiara con la mossa { acc: 1 }: le carte dichiarate diventano pubbliche, i punti vanno alla
 * squadra. Una stessa carta può stare in più accusi (il 3 di una napoletana e di tre 3).
 * Segnali (variante segnali, solo a 4 contro il computer): chi è di mano può accompagnare la carta con un segnale vero
 * per il compagno: "busso" (dopo questa carta ho ancora la carta più alta rimasta in questo seme: prendi e ritorna),
 * "volo" (è la mia ultima carta di questo seme), "striscio" (ne ho ancora almeno due).
 * Partita a 21 o 31 punti: vince chi arriva all'obiettivo con più punti alla fine di una mano (parità: un'altra mano).
 * Mosse: { c } · { c, sig: 'busso'|'volo'|'striscio' } · { acc: 1 }.
 * HH.tresette = { rules, winnerOf, STRENGTH, THIRDS, accusiOf, signalsFor, legalOf, newMatch(opts, seed) }
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const C = HH.cards;
  const suitOf = (c) => Math.floor(c / 10), rankOf = (c) => (c % 10) + 1;
  const STRENGTH = [0, 8, 9, 10, 1, 2, 3, 4, 5, 6, 7];       // per valore 1..10: 3 = 10, 2 = 9, asso = 8, re = 7 … 4 = 1
  const THIRDS = [0, 3, 1, 1, 0, 0, 0, 0, 1, 1, 1];          // asso 3 terzi, 2, 3 e figure 1 terzo
  const SIGS = ['busso', 'volo', 'striscio'];
  const str = (c) => STRENGTH[rankOf(c)], th = (c) => THIRDS[rankOf(c)];
  const sorted = (a) => a.slice().sort((x, y) => x - y);
  const teamOf = (h, s) => (h.n === 4 ? s % 2 : s);
  const nT = (n) => (n === 4 ? 2 : n);

  // chi prende: la carta più alta del seme di uscita
  function winnerOf(trick) {
    const ls = suitOf(trick[0][1]);
    let best = trick[0];
    for (const p of trick) if (suitOf(p[1]) === ls && str(p[1]) > str(best[1])) best = p;
    return best[0];
  }
  // accusi di una mano: napoletane (A-2-3 dello stesso seme) e buongioco (tre o quattro 3, 2 o Assi)
  function accusiOf(hand) {
    const has = new Set(hand), out = [];
    for (let s = 0; s < 4; s++) if (has.has(s * 10) && has.has(s * 10 + 1) && has.has(s * 10 + 2)) out.push({ k: 'nap', s, cards: [s * 10, s * 10 + 1, s * 10 + 2], pts: 3 });
    for (const r of [3, 2, 1]) {
      const cs = [0, 1, 2, 3].map((s) => s * 10 + r - 1).filter((c) => has.has(c));
      if (cs.length >= 3) out.push({ k: 'bg', r, cards: cs, pts: cs.length === 4 ? 4 : 3 });
    }
    return out;
  }
  // segnali veri per la carta c giocata di mano (out = carte già uscite, prima di questa)
  function signalsFor(hand, c, out) {
    const s = suitOf(c), rest = hand.filter((x) => x !== c && suitOf(x) === s);
    const gone = new Set(out); gone.add(c);
    let top = -1;
    for (let r = 1; r <= 10; r++) { const x = s * 10 + r - 1; if (!gone.has(x) && (top < 0 || str(x) > str(top))) top = x; }
    const res = [];
    if (top >= 0 && rest.includes(top)) res.push('busso');
    if (!rest.length) res.push('volo');
    if (rest.length >= 2) res.push('striscio');
    return res;
  }
  // mosse legali da una situazione (stato vero o vista): rispondere al seme, segnali di chi è di mano, accuso
  function legalOf(hand, trick, out, on, first, declared) {
    let cs = hand;
    if (trick.length) { const ls = suitOf(trick[0][1]), f = hand.filter((c) => suitOf(c) === ls); if (f.length) cs = f; }
    const mv = [];
    if (on.acc && first && !declared && accusiOf(hand).length) mv.push({ acc: 1 });
    for (const c of cs) {
      mv.push({ c });
      if (on.sig && !trick.length) signalsFor(hand, c, out).forEach((k) => mv.push({ c, sig: k }));
    }
    return mv;
  }

  function deal(opts, rnd, dealer) {
    const n = opts.players, d = C.shuffle(C.deck(), rnd), first = (dealer + 1) % n;
    const hands = Array.from({ length: n }, () => []);
    let k = 0;
    for (let i = 0; i < n; i++) { const s = (first + i) % n; hands[s] = sorted(d.slice(k, k + 10)); k += 10; }
    const v = opts.variants || {};
    return { n, deck: d.slice(k), hands, trick: [], lead: first, turn: first, dealer, caps: Array.from({ length: nT(n) }, () => []),
      pts: Array(nT(n)).fill(0), tricks: 0, total: 40 / n, lastTrick: null, last: -1,
      on: { acc: v.accusi !== false, sig: !!v.signals && n === 4 && !(opts.seats || []).includes('net') },
      acc: [], accPts: Array(nT(n)).fill(0), sig: Array(n).fill(null), sigLog: [], voids: Array.from({ length: n }, () => [false, false, false, false]),
      known: [], lastDraw: null };
  }
  const turn = (h) => h.turn;
  const outOf = (h) => [].concat(...h.caps, h.trick.map((p) => p[1]));
  const declared = (h, s) => h.acc.some((a) => a.seat === s);
  const legal = (h, seat) => legalOf(h.hands[seat], h.trick, outOf(h), h.on, h.tricks === 0, declared(h, seat));
  const same = (a, b) => !!a && !!b && (a.acc | 0) === (b.acc | 0) && a.c === b.c && (a.sig || null) === (b.sig || null);
  function apply(h, seat, mv) {
    const tm = teamOf(h, seat);
    if (mv.acc) {
      const list = accusiOf(h.hands[seat]), pts = list.reduce((a, x) => a + x.pts, 0);
      h.accPts[tm] += pts;
      h.acc.push({ seat, list, pts });
      const cards = new Set([].concat(...list.map((x) => x.cards)));
      cards.forEach((c) => { if (!h.known.some((p) => p[1] === c)) h.known.push([seat, c]); });
      return [{ t: 'acc', seat, list, pts }];
    }
    const ev = [];
    h.hands[seat] = h.hands[seat].filter((x) => x !== mv.c);
    h.known = h.known.filter((p) => p[1] !== mv.c);
    if (h.trick.length && suitOf(mv.c) !== suitOf(h.trick[0][1])) h.voids[seat][suitOf(h.trick[0][1])] = true;
    h.trick.push([seat, mv.c]);
    if (mv.sig) { h.sig[seat] = mv.sig; h.sigLog.push({ seat, s: suitOf(mv.c), k: mv.sig }); if (mv.sig === 'volo') h.voids[seat][suitOf(mv.c)] = true; }
    ev.push(mv.sig ? { t: 'play', seat, c: mv.c, sig: mv.sig } : { t: 'play', seat, c: mv.c });
    if (h.trick.length < h.n) { h.turn = (seat + 1) % h.n; return ev; }
    const win = winnerOf(h.trick), wt = teamOf(h, win);
    let got = h.trick.reduce((a, p) => a + th(p[1]), 0);
    h.tricks++;
    if (h.tricks === h.total) { got += 3; h.last = win; }          // ultima presa: un punto
    h.caps[wt].push(...h.trick.map((p) => p[1]));
    h.pts[wt] += got;
    h.lastTrick = { cards: h.trick.slice(), win, pts: got };
    ev.push({ t: 'trick', win, cards: h.trick.map((p) => p[1]), pts: got, last: h.tricks === h.total });
    h.trick = [];
    h.sig = Array(h.n).fill(null);
    h.lead = h.turn = win;
    // a 2: si pesca una carta a testa, prima chi ha preso; la carta pescata si mostra all'avversario
    if (h.deck.length) {
      const seats = [], cards = [];
      for (let i = 0; i < h.n && h.deck.length; i++) { const s = (win + i) % h.n, c = h.deck.shift(); h.hands[s] = sorted(h.hands[s].concat(c)); h.known.push([s, c]); seats.push(s); cards.push(c); }
      h.lastDraw = { seats, cards };
      ev.push({ t: 'draw', seats, cards });
    }
    return ev;
  }
  const done = (h) => h.tricks === h.total;
  function score(h) {
    const cards = h.pts.map((x) => Math.floor(x / 3));
    const pts = cards.map((x, t) => x + h.accPts[t]);
    const m = Math.max(...pts);
    return { pts, win: pts.filter((x) => x === m).length === 1 ? pts.indexOf(m) : -1,
      detail: { cards, thirds: h.pts.slice(), acc: h.accPts.slice(), accList: h.acc, last: h.last >= 0 ? teamOf(h, h.last) : -1, taken: h.caps.map((x) => x.length) } };
  }
  function matchOver(m) {
    const best = Math.max(...m.scores);
    if (best < m.opts.target) return -1;
    return m.scores.filter((x) => x === best).length === 1 ? m.scores.indexOf(best) : -1;
  }
  function view(h, seat) {
    return { n: h.n, me: seat, hand: h.hands[seat].slice(), counts: h.hands.map((x) => x.length), deck: h.deck.length, trick: h.trick.map((p) => p.slice()),
      lead: h.lead, turn: h.turn, dealer: h.dealer, pts: h.pts.slice(), tricks: h.tricks, total: h.total, gone: sorted([].concat(...h.caps)),
      lastTrick: h.lastTrick, on: Object.assign({}, h.on), acc: h.acc, accPts: h.accPts.slice(), sig: h.sig.slice(), sigLog: h.sigLog.slice(),
      voids: h.voids.map((x) => x.slice()), known: h.known.map((p) => p.slice()), lastDraw: h.lastDraw };
  }
  const progress = (h) => (h.tricks + h.trick.length / h.n) / h.total;
  function validate(h, opts) {
    if (!h || h.n !== opts.players || !Array.isArray(h.hands) || !h.on) return false;
    const all = [].concat(h.deck, ...h.hands, ...h.caps, h.trick.map((p) => p[1]));
    return all.length === 40 && new Set(all).size === 40 && all.every((c) => Number.isInteger(c) && c >= 0 && c < 40);
  }
  function fixVariants(v, players) { v.accusi = v.accusi !== false; v.signals = !!v.signals && players === 4; }

  /* ---------- bot (solo dalla vista del suo posto) ---------- */
  // legali dalla vista
  const legalView = (vw) => legalOf(vw.hand, vw.trick, vw.gone.concat(vw.trick.map((p) => p[1])), vw.on, vw.tricks === 0, vw.acc.some((a) => a.seat === vw.me));
  function bot(vw, level, rnd) {
    const moves = legalView(vw);
    if (moves.some((m) => m.acc)) return { acc: 1 };           // gli accusi si dichiarano sempre
    const cards = [...new Set(moves.map((m) => m.c))];
    if (cards.length === 1 && !vw.on.sig) return { c: cards[0] };
    let c;
    if (level <= 0) c = cards[Math.floor(rnd() * cards.length)];
    else c = choose(vw, cards, level >= 2);
    // segnale vero (normale ed esperto), il più utile per il compagno
    if (level >= 1 && vw.on.sig && !vw.trick.length) {
      const ks = moves.filter((m) => m.c === c && m.sig).map((m) => m.sig);
      const k = ['busso', 'volo', 'striscio'].find((x) => ks.includes(x));
      if (k) return { c, sig: k };
    }
    return { c };
  }
  function choose(vw, cards, expert) {
    const n = vw.n, me = vw.me, hand = vw.hand, trick = vw.trick;
    // esperto a 2, mazzo finito: si conoscono tutte le carte → ricerca completa del finale (fino a 5 carte a testa)
    if (expert && n === 2 && !vw.deck && hand.length <= 5) {
      const seen = new Set([...hand, ...vw.gone, ...trick.map((p) => p[1])]);
      const opp = [];
      for (let x = 0; x < 40; x++) if (!seen.has(x)) opp.push(x);
      const r = solve2(hand, opp, trick.length ? trick[0][1] : null);
      if (r !== null) return r;
    }
    const tm = (s) => (n === 4 ? s % 2 : s), myT = tm(me), mate = n === 4 ? (me + 2) % 4 : -1;
    const seen = new Set([...hand, ...vw.gone, ...trick.map((p) => p[1])]);
    const unseen = [];
    for (let x = 0; x < 40; x++) if (!seen.has(x)) unseen.push(x);
    const voidOf = (s, su) => vw.voids[s][su];
    // carta più alta ancora in gioco di un seme (tra quelle non uscite, mie comprese)
    const outSet = new Set([...vw.gone, ...trick.map((p) => p[1])]);
    const master = (c) => { const s = suitOf(c); for (let r = 1; r <= 10; r++) { const x = s * 10 + r - 1; if (!outSet.has(x) && x !== c && str(x) > str(c)) return false; } return true; };
    const masterOther = (c) => { const s = suitOf(c); for (let r = 1; r <= 10; r++) { const x = s * 10 + r - 1; if (!outSet.has(x) && !hand.includes(x) && str(x) > str(c)) return false; } return true; };
    const low = (cs) => cs.slice().sort((a, b) => th(a) - th(b) || str(a) - str(b) || suitCount(a) - suitCount(b))[0];
    const suitCount = (c) => hand.filter((x) => suitOf(x) === suitOf(c)).length;
    if (trick.length) {
      const ls = suitOf(trick[0][1]), winS = winnerOf(trick), winC = trick.find((p) => p[0] === winS)[1];
      const tp = trick.reduce((a, p) => a + th(p[1]), 0);
      const later = [];
      for (let i = trick.length + 1; i < n; i++) later.push((trick[0][0] + i) % n);
      const oppLater = later.filter((s) => tm(s) !== myT);
      // può essere battuta da un avversario che gioca dopo? (l'esperto conta le carte e sa chi ha finito un seme)
      const beatable = (c) => {
        if (!oppLater.length) return false;
        if (!expert) return str(c) < 10;
        return oppLater.some((s) => !voidOf(s, ls)) && unseen.some((x) => suitOf(x) === ls && str(x) > str(c));
      };
      const follow = suitOf(cards[0]) === ls;
      const mateWins = n === 4 && winS === mate;
      if (follow) {
        const winners = cards.filter((c) => str(c) > str(winC));
        if (mateWins && !beatable(winC)) {
          // il compagno prende di sicuro: si caricano punti (non la carta più alta rimasta, se ci serve dopo)
          const give = cards.filter((c) => !(expert && master(c) && hand.filter((x) => suitOf(x) === ls).length > 1));
          const pool = give.length ? give : cards;
          return pool.slice().sort((a, b) => th(b) - th(a) || str(a) - str(b))[0];
        }
        const safe = winners.filter((c) => !beatable(c));
        if (safe.length) {
          // si prende di sicuro: con la carta che vale di più (l'asso) o con la più bassa che basta
          return safe.slice().sort((a, b) => th(b) - th(a) || str(a) - str(b))[0];
        }
        if (winners.length && !mateWins && tp >= 3) return winners.slice().sort((a, b) => str(b) - str(a))[0];
        return low(cards);
      }
      // scarto (non ho il seme): al compagno che prende di sicuro si dà l'asso o una figura; altrimenti la carta inutile
      if (mateWins && !beatable(winC)) {
        const give = cards.filter((c) => th(c) > 0 && !(expert ? masterOther(c) : str(c) >= 9));
        if (give.length) return give.slice().sort((a, b) => th(b) - th(a) || str(a) - str(b))[0];
      }
      const useless = (c) => str(c) + th(c) * 4 + (expert && masterOther(c) ? 30 : str(c) >= 9 ? 12 : 0) - (suitCount(c) === 1 && th(c) === 0 ? 2 : 0);
      return cards.slice().sort((a, b) => useless(a) - useless(b))[0];
    }
    // di mano
    if (expert) {
      // 1) seme finito dagli avversari: la mano è nostra, si gioca la carta che vale di più (a 2 solo a mazzo finito)
      const opp = n === 4 ? [(me + 1) % 4, (me + 3) % 4] : [1 - me];
      if (n === 4 || !vw.deck) {
        const free = cards.filter((c) => opp.every((s) => voidOf(s, suitOf(c))));
        if (free.length) return free.slice().sort((a, b) => th(b) - th(a) || str(b) - str(a))[0];
      }
      if (n === 4) {
        // 2) il compagno ha bussato in un seme (ha la carta più alta): si torna lì con una carta bassa
        const bus = vw.sigLog.filter((x) => x.seat === mate && x.k === 'busso').map((x) => x.s);
        const back = cards.filter((c) => bus.includes(suitOf(c)) && !voidOf(mate, suitOf(c)));
        if (back.length) return low(back);
      }
      // 3) carte più alte rimaste: si incassano, cominciando dal seme più lungo
      const masters = cards.filter((c) => master(c) && th(c) > 0);
      if (masters.length) return masters.slice().sort((a, b) => suitCount(b) - suitCount(a) || str(b) - str(a))[0];
      // 4) altrimenti una carta liscia del seme più lungo, senza scoprire asso o 2 (il 3 li prende)
      const lisce = cards.filter((c) => th(c) === 0);
      if (lisce.length) return lisce.slice().sort((a, b) => suitCount(b) - suitCount(a) || str(a) - str(b))[0];
      return low(cards);
    }
    // normale: il 3 si gioca subito, poi carte lisce del seme più lungo
    const tre = cards.filter((c) => rankOf(c) === 3);
    if (tre.length) return tre[0];
    const lisce = cards.filter((c) => th(c) === 0);
    if (lisce.length) return lisce.slice().sort((a, b) => suitCount(b) - suitCount(a) || str(a) - str(b))[0];
    return low(cards);
  }

  // finale a 2 a carte scoperte: massimizza i terzi miei meno quelli dell'avversario (con l'ultima presa), alfa-beta
  function solve2(mine, opp, led) {
    const fol = (hand, ls) => { const f = hand.filter((c) => suitOf(c) === ls); return f.length ? f : hand; };
    // valore per "io" con me di mano (meLead) o in risposta a led
    function lead(me, op, meLead, a, b) {
      if (!me.length) return 0;
      const hand = meLead ? me : op;
      let best = meLead ? -1e9 : 1e9;
      for (const c of hand) {
        const v = meLead ? reply(me.filter((x) => x !== c), op, c, true, a, b) : reply(me, op.filter((x) => x !== c), c, false, a, b);
        if (meLead) { if (v > best) best = v; if (best > a) a = best; } else { if (v < best) best = v; if (best < b) b = best; }
        if (a >= b) break;
      }
      return best;
    }
    function reply(me, op, c, ledByMe, a, b) {
      const hand = ledByMe ? op : me;
      let best = ledByMe ? 1e9 : -1e9;
      for (const x of fol(hand, suitOf(c))) {
        const meWins = (suitOf(x) === suitOf(c) && str(x) > str(c)) !== ledByMe;
        const me2 = ledByMe ? me : me.filter((y) => y !== x), op2 = ledByMe ? op.filter((y) => y !== x) : op;
        const p = th(c) + th(x) + (!me2.length && !op2.length ? 3 : 0);
        const v = (meWins ? p : -p) + lead(me2, op2, meWins, -1e9, 1e9);
        if (ledByMe) { if (v < best) best = v; if (best < b) b = best; } else { if (v > best) best = v; if (best > a) a = best; }
        if (a >= b) break;
      }
      return best;
    }
    if (mine.length > 5) return null;
    let bestC = null, bestV = -1e9;
    const cs = led === null ? mine : fol(mine, suitOf(led));
    for (const c of cs) {
      const rest = mine.filter((x) => x !== c);
      let v;
      if (led === null) v = reply(rest, opp, c, true, -1e9, 1e9);
      else {
        const meWins = suitOf(c) === suitOf(led) && str(c) > str(led), p = th(c) + th(led) + (!rest.length && !opp.length ? 3 : 0);
        v = (meWins ? p : -p) + lead(rest, opp, meWins, -1e9, 1e9);
      }
      if (v > bestV) { bestV = v; bestC = c; }
    }
    return bestC;
  }

  const rules = C.register({ id: 'tresette', players: [4, 2], targets: [21, 31], deal, turn, legal, same, apply, done, score, matchOver, view, bot, progress, validate, fixVariants });
  HH.tresette = { rules, winnerOf, STRENGTH, THIRDS, SIGS, accusiOf, signalsFor, legalOf, legalView, solve2, newMatch: (o, seed) => C.newMatch('tresette', o, seed) };
})(typeof globalThis !== 'undefined' ? globalThis : window);
