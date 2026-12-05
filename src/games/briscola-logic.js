/* Hari Briscola — regole della briscola (logica pura, niente DOM). Si registra nel nucleo HH.cards.
 * Documentazione: docs/games/briscola.md.
 *
 * Giocatori: 2, 4 a coppie (0-2 contro 1-3) o 3 (variante: si toglie il 2 di coppe, 39 carte, 13 a testa).
 * 3 carte a testa; la carta successiva si gira scoperta sotto il mazzo: il suo seme è la briscola e sarà l'ultima
 * carta pescata. Si risponde con qualsiasi carta (nessun obbligo di seme). Prende la briscola più alta; se non ci sono
 * briscole, la carta più alta del seme di uscita. Ordine: Asso, 3, Re, Cavallo, Fante, 7, 6, 5, 4, 2.
 * Punti: Asso 11, 3 10, Re 4, Cavallo 3, Fante 2 (120 in tutto). Chi prende pesca per primo e gioca la mano dopo.
 * Mano vinta con più di 60 punti (a 3: chi ne fa di più; 60 a 60 è pareggio). La partita si gioca a mani vinte
 * (opts.target = 1, 2 o 3 mani).
 * Segnali tra compagni (variante segnali, solo a 4 contro il computer): ogni giocatore può mostrare al compagno che
 * cosa ha in mano (carico, briscola alta, briscole, niente); il compagno al computer mostra il suo e ne tiene conto.
 * Mossa: { c: carta } (segnale: { sig: 'load'|'top'|'trump'|'none' }, fuori dal turno, vedi signal()).
 * HH.briscola = { rules, winnerOf, POINTS, STRENGTH, signalOf, signal, newMatch(opts, seed) }
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const C = HH.cards;
  const suitOf = (c) => Math.floor(c / 10), rankOf = (c) => (c % 10) + 1;
  const POINTS = [0, 11, 0, 10, 0, 0, 0, 0, 2, 3, 4];              // per valore 1..10
  const STRENGTH = [0, 10, 1, 9, 2, 3, 4, 5, 6, 7, 8];             // asso 10, tre 9, re 8, cavallo 7, fante 6, 7…4, 2 = 1
  const REMOVED3 = 11;                                              // il 2 di coppe, tolto a 3 giocatori
  const pts = (c) => POINTS[rankOf(c)];
  const teamOf = (h, seat) => (h.n === 4 ? seat % 2 : seat);
  const nT = (n) => (n === 4 ? 2 : n);
  const sorted = (a) => a.slice().sort((x, y) => x - y);

  // chi prende la mano: trick = [[posto, carta], …] nell'ordine di gioco
  function winnerOf(trick, tsuit) {
    let best = trick[0];
    for (const p of trick.slice(1)) {
      const a = best[1], b = p[1];
      const bt = suitOf(b) === tsuit, at = suitOf(a) === tsuit;
      if (bt && !at) best = p;
      else if (suitOf(b) === suitOf(a) && STRENGTH[rankOf(b)] > STRENGTH[rankOf(a)]) best = p;
    }
    return best[0];
  }
  function deal(opts, rnd, dealer) {
    const n = opts.players;
    const d = C.shuffle(C.deck().filter((c) => n !== 3 || c !== REMOVED3), rnd);
    const first = (dealer + 1) % n;
    const hands = Array.from({ length: n }, () => []);
    let k = 0;
    for (let i = 0; i < n; i++) { const s = (first + i) % n; hands[s] = d.slice(k, k + 3); k += 3; }
    const rest = d.slice(k);
    const trump = rest.shift();          // girata sotto il mazzo: è l'ultima carta che si pescherà
    rest.push(trump);
    return { n, deck: rest, trump, tsuit: suitOf(trump), hands: hands.map(sorted), trick: [], lead: first, turn: first, dealer,
      caps: Array.from({ length: nT(n) }, () => []), pts: Array(nT(n)).fill(0), lastTrick: null, tricks: 0, total: (n === 3 ? 39 : 40) / n,
      sig: Array(n).fill(null) };
  }
  const turn = (h) => h.turn;
  const legal = (h, seat) => h.hands[seat].map((c) => ({ c }));
  const same = (a, b) => !!a && !!b && a.c === b.c;
  function apply(h, seat, mv) {
    const ev = [];
    h.hands[seat] = h.hands[seat].filter((x) => x !== mv.c);
    h.trick.push([seat, mv.c]);
    ev.push({ t: 'play', seat, c: mv.c });
    if (h.trick.length < h.n) { h.turn = (seat + 1) % h.n; return ev; }
    const win = winnerOf(h.trick, h.tsuit), tm = teamOf(h, win);
    const got = h.trick.reduce((a, p) => a + pts(p[1]), 0);
    h.caps[tm].push(...h.trick.map((p) => p[1]));
    h.pts[tm] += got;
    h.lastTrick = { cards: h.trick.slice(), win, pts: got };
    ev.push({ t: 'trick', win, cards: h.trick.map((p) => p[1]), pts: got });
    h.trick = [];
    h.tricks++;
    h.lead = h.turn = win;
    h.sig = Array(h.n).fill(null);
    // si pesca: prima chi ha preso, poi gli altri in ordine (l'ultima carta è la briscola girata)
    if (h.deck.length) {
      const draws = [];
      for (let i = 0; i < h.n && h.deck.length; i++) { const s = (win + i) % h.n; const c = h.deck.shift(); h.hands[s] = sorted(h.hands[s].concat(c)); draws.push(s); }
      ev.push({ t: 'draw', seats: draws });
    }
    return ev;
  }
  const done = (h) => h.hands.every((x) => !x.length) && !h.trick.length && !h.deck.length;
  function score(h) {
    const p = h.pts.slice();
    let win = -1;
    if (h.n === 3) { const m = Math.max(...p); win = p.filter((x) => x === m).length === 1 ? p.indexOf(m) : -1; }
    else win = p[0] > 60 ? 0 : p[1] > 60 ? 1 : -1;
    // per la partita conta la mano vinta (won[]); scores = punti carta sommati, solo per il riepilogo
    return { pts: p, win, detail: { pts: p, cards: h.caps.map((x) => x.length) } };
  }
  function matchOver(m) {
    const best = Math.max(...m.won);
    if (best < m.opts.target) return -1;
    return m.won.indexOf(best);
  }
  function view(h, seat) {
    return { n: h.n, me: seat, hand: h.hands[seat].slice(), counts: h.hands.map((x) => x.length), deck: h.deck.length, trump: h.trump, tsuit: h.tsuit,
      trick: h.trick.map((p) => p.slice()), lead: h.lead, turn: h.turn, dealer: h.dealer, pts: h.pts.slice(), tricks: h.tricks, total: h.total,
      gone: sorted([].concat(...h.caps)), lastTrick: h.lastTrick, sig: h.sig.slice() };
  }
  const progress = (h) => (h.tricks + h.trick.length / h.n) / h.total;
  function validate(h, opts) {
    if (!h || h.n !== opts.players || !Array.isArray(h.hands)) return false;
    const all = [].concat(h.deck, ...h.hands, ...h.caps, h.trick.map((p) => p[1]));
    const want = h.n === 3 ? 39 : 40;
    return all.length === want && new Set(all).size === want && all.every((c) => Number.isInteger(c) && c >= 0 && c < 40);
  }
  function fixVariants(v, players) { v.signals = !!v.signals && players === 4; }

  /* ---------- segnali tra compagni ---------- */
  // che cosa dice la mano (vero, mai bugie): carico = asso o tre non di briscola; top = asso o tre di briscola
  function signalOf(hand, tsuit) {
    if (hand.some((c) => suitOf(c) === tsuit && (rankOf(c) === 1 || rankOf(c) === 3))) return 'top';
    if (hand.some((c) => suitOf(c) !== tsuit && (rankOf(c) === 1 || rankOf(c) === 3))) return 'load';
    if (hand.some((c) => suitOf(c) === tsuit)) return 'trump';
    return 'none';
  }
  // un posto mostra il suo segnale (vale fino alla mano successiva)
  function signal(h, seat, kind) { if (h.n === 4 && ['top', 'load', 'trump', 'none'].includes(kind)) h.sig[seat] = kind; }

  /* ---------- bot (solo dalla vista del suo posto) ---------- */
  const beats = (a, b, tsuit) => winnerOf([[0, b], [1, a]], tsuit) === 1;   // a batte b (b giocata prima)
  function bot(vw, level, rnd, opts) {
    const hand = vw.hand, ts = vw.tsuit;
    if (hand.length === 1) return { c: hand[0] };
    if (level <= 0) return { c: hand[Math.floor(rnd() * hand.length)] };
    const tm = (s) => (vw.n === 4 ? s % 2 : s);
    const myT = tm(vw.me);
    const trick = vw.trick;
    const val = (c) => pts(c) + (suitOf(c) === ts ? 4 + STRENGTH[rankOf(c)] * 0.6 : STRENGTH[rankOf(c)] * 0.15);
    const cheapest = (cs) => cs.slice().sort((a, b) => val(a) - val(b))[0];
    // esperto, a 2 giocatori a mazzo finito: si conoscono tutte le carte → ricerca completa
    if (level >= 2 && vw.n === 2 && vw.deck === 0) {
      const seen = new Set([...hand, ...vw.gone, ...trick.map((p) => p[1])]);
      const opp = [];
      for (let c = 0; c < 40; c++) if (!seen.has(c)) opp.push(c);
      const r = solve2(hand, opp, trick.length ? trick[0][1] : null, ts);
      if (r !== null) return { c: r };
    }
    // esperto a 2 col mazzo ancora da pescare: mondi possibili (Monte Carlo) giocati fino in fondo
    if (level >= 2 && vw.n === 2 && vw.deck > 0) { const r = pimc2(vw, rnd); if (r !== null) return { c: r }; }
    // carte non viste (per l'esperto): briscole alte ancora in giro
    const seen = new Set([...hand, ...vw.gone, ...trick.map((p) => p[1])]);
    if (vw.deck > 0) seen.add(vw.trump);
    const unseen = [];
    for (let c = 0; c < 40; c++) if (!seen.has(c) && !(vw.n === 3 && c === REMOVED3)) unseen.push(c);
    const canBeat = (c) => unseen.some((x) => beats(x, c, ts));
    const partnerSig = vw.n === 4 ? vw.sig[(vw.me + 2) % 4] : null;
    if (!trick.length) {
      // di mano: un liscio (carta senza punti, non di briscola); l'esperto gioca un carico se nessuno può batterlo
      const lisci = hand.filter((c) => suitOf(c) !== ts && pts(c) === 0);
      if (level >= 2) {
        const safe = hand.filter((c) => pts(c) >= 10 && suitOf(c) !== ts && !canBeat(c));
        if (safe.length) return { c: safe[0] };
      }
      if (lisci.length) return { c: cheapest(lisci) };
      const nonT = hand.filter((c) => suitOf(c) !== ts);
      return { c: cheapest(nonT.length ? nonT : hand) };
    }
    const win = winnerOf(trick, ts), winC = trick.find((p) => p[0] === win)[1];
    const onTable = trick.reduce((a, p) => a + pts(p[1]), 0);
    const last = trick.length === vw.n - 1;
    const mateWins = vw.n === 4 && tm(win) === myT;
    // il compagno sta prendendo: si carica se nessuno dopo può ribaltare (o se siamo ultimi)
    if (mateWins) {
      const loads = hand.filter((c) => suitOf(c) !== ts && pts(c) > 0).sort((a, b) => pts(b) - pts(a));
      const risky = !last && (level < 2 ? STRENGTH[rankOf(winC)] < 8 && suitOf(winC) !== ts : canBeat(winC));
      if (loads.length && (!risky || partnerSig === 'top')) return { c: loads[0] };
      const lisci = hand.filter((c) => pts(c) === 0 && suitOf(c) !== ts);
      return { c: cheapest(lisci.length ? lisci : hand) };
    }
    const winners = hand.filter((c) => beats(c, winC, ts));
    const lisci = hand.filter((c) => pts(c) === 0 && suitOf(c) !== ts);
    // prendere con una carta dello stesso seme non di briscola (anche un carico, se siamo ultimi o nessuno lo batte)
    const sameSuit = winners.filter((c) => suitOf(c) !== ts);
    if (sameSuit.length) {
      const byPts = sameSuit.slice().sort((a, b) => pts(b) - pts(a));
      const safe = byPts.filter((c) => last || (level >= 2 ? !canBeat(c) : true));
      if (safe.length) return { c: safe[0] };
    }
    const trumps = winners.filter((c) => suitOf(c) === ts).sort((a, b) => STRENGTH[rankOf(a)] - STRENGTH[rankOf(b)]);
    const worthIt = onTable >= (level >= 2 ? (vw.deck > 6 ? 10 : 4) : 10);
    if (trumps.length && worthIt) {
      // l'esperto non spreca asso e tre di briscola su poco
      const t = trumps.find((c) => level < 2 || onTable >= 10 || STRENGTH[rankOf(c)] < 9) || null;
      if (t !== null) return { c: t };
    }
    if (lisci.length) return { c: cheapest(lisci) };
    return { c: cheapest(hand) };
  }
  /* ---------- esperto a 2: Monte Carlo sui mondi possibili ----------
   * Le carte non viste (mano dell'avversario e mazzo, tranne la briscola girata che è l'ultima) si distribuiscono a caso
   * S volte; per ogni carta della mano si gioca ogni mondo fino alla fine della mano con una politica veloce (quella del
   * normale, che è anche un buon modello di come gioca un avversario prudente) per entrambi; quando nel mondo il mazzo
   * finisce (≤ 10 carte) le ultime 3 carte si giocano con la ricerca esatta. Si sceglie la carta con la differenza media di
   * punti migliore; con ≤ 6 carte nel mazzo conta la probabilità di vincere la mano (più di 60 punti). Parità tra carte
   * ottime nel finale vero (solve2): si preferisce quella che rende di più contro la politica del normale. */
  const sval = (c, ts) => pts(c) + (suitOf(c) === ts ? 4 + STRENGTH[rankOf(c)] * 0.6 : STRENGTH[rankOf(c)] * 0.15);
  function fastLead(hand, ts) {
    let b = -1, bv = 1e9;
    for (const c of hand) { const v = sval(c, ts) + (suitOf(c) === ts ? 20 : 0) + (pts(c) ? 10 : 0); if (v < bv) { bv = v; b = c; } }
    return b;
  }
  function fastReply(hand, led, ts) {
    const lp = pts(led);
    let same = -1, sameP = -1, trump = -1, trumpS = 99, low = -1, lowV = 1e9;
    for (const c of hand) {
      if (suitOf(c) === suitOf(led) && STRENGTH[rankOf(c)] > STRENGTH[rankOf(led)] && suitOf(c) !== ts) { if (pts(c) > sameP) { sameP = pts(c); same = c; } }
      else if (suitOf(c) === ts && suitOf(led) !== ts && STRENGTH[rankOf(c)] < trumpS) { trumpS = STRENGTH[rankOf(c)]; trump = c; }
      else if (suitOf(c) === ts && suitOf(led) === ts && STRENGTH[rankOf(c)] > STRENGTH[rankOf(led)] && STRENGTH[rankOf(c)] < trumpS) { trumpS = STRENGTH[rankOf(c)]; trump = c; }
      const v = sval(c, ts);
      if (v < lowV) { lowV = v; low = c; }
    }
    if (same >= 0) return same;
    if (trump >= 0 && lp >= 10) return trump;
    return low;
  }
  // gioca fino in fondo: h0 = mia mano, h1 = sua, deck in ordine di pesca; leadMe = chi è di mano; led = carta già in tavola
  function rollout(h0, h1, deck, leadMe, ts, exact) {
    let diff = 0, di = 0;
    while (h0.length || h1.length) {
      if (exact && di >= deck.length && h0.length <= 3) return diff + endV(h0, h1, leadMe, ts);
      const L = leadMe ? h0 : h1, F = leadMe ? h1 : h0;
      const a = fastLead(L, ts); L.splice(L.indexOf(a), 1);
      const b = fastReply(F, a, ts); F.splice(F.indexOf(b), 1);
      const leaderWins = leadWins(a, b, ts), p = pts(a) + pts(b);
      const meWins = leaderWins === leadMe;
      diff += meWins ? p : -p;
      if (di < deck.length) { const x = deck[di++], y = deck[di++]; if (meWins) { h0.push(x); h1.push(y); } else { h1.push(x); h0.push(y); } }
      leadMe = meWins;
    }
    return diff;
  }
  // chi è di mano (a) tiene la mano contro la risposta b?
  const leadWins = (a, b, ts) => (suitOf(b) === suitOf(a) ? STRENGTH[rankOf(b)] < STRENGTH[rankOf(a)] : suitOf(b) !== ts);
  // valore esatto del finale a carte scoperte (minimax, ≤ 3 carte a testa; maschere di bit, niente allocazioni)
  function endV(me, op, meLead, ts) { return endM(me, op, (1 << me.length) - 1, (1 << op.length) - 1, meLead, ts); }
  function endM(me, op, mm, om, meLead, ts) {
    if (!mm) return 0;
    const L = meLead ? me : op, F = meLead ? op : me, lm = meLead ? mm : om, fm = meLead ? om : mm;
    let best = meLead ? -1e9 : 1e9;
    for (let i = 0; i < L.length; i++) {
      if (!(lm & (1 << i))) continue;
      const a = L[i];
      let inner = meLead ? 1e9 : -1e9;
      for (let k = 0; k < F.length; k++) {
        if (!(fm & (1 << k))) continue;
        const b = F[k], lw = leadWins(a, b, ts), p = pts(a) + pts(b), meW = lw === meLead;
        const mm2 = meLead ? mm & ~(1 << i) : mm & ~(1 << k), om2 = meLead ? om & ~(1 << k) : om & ~(1 << i);
        const v = (meW ? p : -p) + endM(me, op, mm2, om2, meW, ts);
        if (meLead ? v < inner : v > inner) inner = v;
      }
      if (meLead ? inner > best : inner < best) best = inner;
    }
    return best;
  }
  // parametri misurati (npm run bench): 48 mondi; ricerca esatta del finale nei mondi con ≤ 10 carte nel mazzo; con
  // ≤ 6 carte nel mazzo conta la mano vinta (più di 60) invece della sola differenza di punti
  const EXACT = 10, SAMP = 48, WINP = 6;
  function pimc2(vw, rnd) {
    const hand = vw.hand, ts = vw.tsuit, trick = vw.trick;
    if (hand.length < 2) return null;
    const seen = new Set([...hand, ...vw.gone, ...trick.map((p) => p[1]), vw.trump]);
    const unseen = [];
    for (let c = 0; c < 40; c++) if (!seen.has(c)) unseen.push(c);
    const opp = 1 - vw.me, kOpp = vw.counts[opp] - (trick.length ? 0 : 0);
    const led = trick.length ? trick[0][1] : null;
    const S = SAMP;
    const exact = vw.deck <= EXACT;
    const pm = vw.pts[vw.me], R = 120 - vw.pts[0] - vw.pts[1];
    const tot = new Map(hand.map((c) => [c, 0]));
    for (let k = 0; k < S; k++) {
      const sh = unseen.slice();
      for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = sh[i]; sh[i] = sh[j]; sh[j] = t; }
      const oh = sh.slice(0, kOpp), dk = sh.slice(kOpp).concat(vw.trump);
      for (const c of hand) {
        const h0 = hand.filter((x) => x !== c), h1 = oh.slice();
        let v;
        if (led === null) {
          const b = fastReply(h1, c, ts); h1.splice(h1.indexOf(b), 1);
          const meWins = winnerOf([[0, c], [1, b]], ts) === 0, p = pts(c) + pts(b);
          const d = dk.slice(); const x = d.shift(), y = d.shift();
          if (meWins) { h0.push(x); h1.push(y); } else { h1.push(x); h0.push(y); }
          v = (meWins ? p : -p) + rollout(h0, h1, d, meWins, ts, exact);
        } else {
          const meWins = winnerOf([[0, led], [1, c]], ts) === 1, p = pts(c) + pts(led);
          const d = dk.slice(); const x = d.shift(), y = d.shift();
          if (meWins) { h0.push(x); h1.push(y); } else { h1.push(x); h0.push(y); }
          v = (meWins ? p : -p) + rollout(h0, h1, d, meWins, ts, exact);
        }
        // conta la mano vinta (più di 60), non solo i punti: valore = vittoria + un poco di differenza
        const fin = pm + (R + v) / 2;
        tot.set(c, tot.get(c) + (vw.deck <= WINP ? (fin > 60 ? 1 : fin === 60 ? 0.5 : 0) + v / 600 : v));
      }
    }
    let best = null, bv = -Infinity;
    for (const [c, v] of tot) if (v > bv) { bv = v; best = c; }
    return best;
  }

  // ricerca completa a 2 giocatori (mazzo finito): massimizza i punti miei meno quelli dell'avversario
  function solve2(mine, opp, led, ts) {
    function go(me, op, ledC, meToPlay) {
      if (!me.length && !op.length) return 0;
      if (ledC === null) {
        // di mano chi tocca (meToPlay)
        let best = meToPlay ? -Infinity : Infinity;
        const hand = meToPlay ? me : op;
        for (const c of hand) {
          const rest = hand.filter((x) => x !== c);
          const v = meToPlay ? reply(rest, op, c, true) : reply(me, rest, c, false);
          best = meToPlay ? Math.max(best, v) : Math.min(best, v);
        }
        return best;
      }
      return reply(me, op, ledC, !meToPlay);
    }
    // ledC giocata da (ledByMe ? io : lui); risponde l'altro
    function reply(me, op, ledC, ledByMe) {
      const hand = ledByMe ? op : me;
      let best = ledByMe ? Infinity : -Infinity;
      for (const c of hand) {
        const rest = hand.filter((x) => x !== c);
        const trick = [[ledByMe ? 0 : 1, ledC], [ledByMe ? 1 : 0, c]];
        const w = winnerOf(trick, ts), p = pts(ledC) + pts(c);
        const meNow = ledByMe ? me : rest, opNow = ledByMe ? rest : op;
        const v = (w === 0 ? p : -p) + go(meNow, opNow, null, w === 0);
        best = ledByMe ? Math.min(best, v) : Math.max(best, v);
      }
      return best;
    }
    if (mine.length > 4 || opp.length > 4) return null;
    let bestC = null, bestV = -Infinity;
    const vals = [];
    for (const c of mine) {
      const rest = mine.filter((x) => x !== c);
      let v;
      if (led === null) v = reply(rest, opp, c, true);
      else {
        const w = winnerOf([[1, led], [0, c]], ts), p = pts(led) + pts(c);
        v = (w === 0 ? p : -p) + go(rest, opp, null, w === 0);
      }
      vals.push([c, v]);
      if (v > bestV) { bestV = v; bestC = c; }
    }
    // a parità di valore ottimo: la carta che rende di più se l'avversario gioca "da manuale" (politica del normale)
    const ties = vals.filter((x) => x[1] === bestV);
    if (ties.length > 1) {
      let bm = -Infinity;
      for (const [c] of ties) { const m = brV(mine.filter((x) => x !== c), opp, c, led, ts); if (m > bm) { bm = m; bestC = c; } }
    }
    return bestC;
  }
  // valore della carta c (giocata da me, in risposta a led o di mano) se l'avversario segue la politica del normale e
  // io rispondo al meglio (a carte scoperte)
  function brV(me, op, c, led, ts) {
    let a, b, meLeads;
    if (led === null) { a = c; b = fastReply(op, c, ts); meLeads = true; } else { a = led; b = c; meLeads = false; }
    const op2 = led === null ? op.filter((x) => x !== b) : op;
    const lw = leadWins(a, b, ts), meW = lw === meLeads, p = pts(a) + pts(b);
    return (meW ? p : -p) + brNext(me, op2, meW, ts);
  }
  function brNext(me, op, meLead, ts) {
    if (!me.length && !op.length) return 0;
    if (meLead) { let best = -Infinity; for (const c of me) best = Math.max(best, brV(me.filter((x) => x !== c), op, c, null, ts)); return best; }
    const a = fastLead(op, ts), op2 = op.filter((x) => x !== a);
    let best = -Infinity;
    for (const c of me) best = Math.max(best, brV(me.filter((x) => x !== c), op2, c, a, ts));
    return best;
  }

  // dopo ogni cambio: a inizio giro i compagni al computer mostrano il loro segnale (dalla loro mano, mai bugie)
  function after(m) {
    const h = m.h;
    if (m.phase !== 'play' || h.n !== 4 || !m.opts.variants.signals || h.trick.length) return;
    m.opts.seats.forEach((k, s) => { if (k === 'bot' && !h.sig[s]) h.sig[s] = signalOf(h.hands[s], h.tsuit); });
  }

  const rules = C.register({ id: 'briscola', targets: [1, 2, 3], targetsHands: true, after, deal, turn, legal, same, apply, done, score, matchOver, view, bot, progress, validate, fixVariants });
  HH.briscola = { rules, winnerOf, POINTS, STRENGTH, REMOVED3, signalOf, signal, solve2, pimc2, newMatch: (o, seed) => C.newMatch('briscola', o, seed) };
})(typeof globalThis !== 'undefined' ? globalThis : window);
