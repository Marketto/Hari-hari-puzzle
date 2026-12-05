/* Hari Rubamazzo — regole del rubamazzo (logica pura, niente DOM). Si registra nel nucleo HH.cards.
 * Documentazione: docs/games/rubamazzo.md.
 *
 * Giocatori: da 2 a 4, ognuno per sé (anche a 4: rules.pairs = false). 3 carte a testa e 4 scoperte in tavola; quando
 * tutti hanno finito le carte se ne distribuiscono altre 3 a testa finché il mazzo non finisce.
 * Al proprio turno si gioca una carta:
 *   - PRESA: se in tavola c'è una carta di pari valore la si prende (una sola; variante "tutte": tutte quelle di pari
 *     valore) e la si mette sul proprio mazzetto, scoperto, con la carta giocata in cima;
 *   - FURTO: se la carta in cima al mazzetto di un avversario ha lo stesso valore, si ruba TUTTO il suo mazzetto e lo si
 *     mette sul proprio, con la carta giocata in cima;
 *   - altrimenti la carta va in tavola.
 * Una carta che può prendere o rubare deve farlo (con più possibilità si sceglie); si può però giocare un'altra carta.
 * La presa per somma NON è ammessa (variante "somma": se in tavola non c'è una carta di pari valore, si possono prendere
 * due o più carte la cui somma è il valore della carta giocata, come nella scopa).
 * Fine mano: le carte rimaste in tavola non vanno a nessuno. Vince la mano chi ha il mazzetto più alto (parità in cima:
 * nessuno). Partita a mani vinte (1, 2 o 3).
 * Mosse: { c, take: [carte prese] } (take vuoto = carta calata) · { c, steal: posto derubato }.
 * HH.rubamazzo = { rules, captures, legalOf, newMatch(opts, seed) }
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const C = HH.cards;
  const rankOf = (c) => (c % 10) + 1;
  const sorted = (a) => a.slice().sort((x, y) => x - y);
  const top = (p) => (p.length ? p[p.length - 1] : -1);

  // prese dalla tavola di una carta: pari valore (una o, con "tutte", il gruppo intero) o per somma (variante)
  function captures(table, c, v) {
    const r = rankOf(c), eq = table.filter((x) => rankOf(x) === r);
    if (eq.length) return v.all ? [sorted(eq)] : eq.map((x) => [x]);
    if (!v.sum) return [];
    const out = [], n = table.length;
    const rec = (i, sum, pick) => {
      if (sum === r) { if (pick.length > 1) out.push(sorted(pick)); return; }
      if (i >= n || sum > r) return;
      rec(i + 1, sum + rankOf(table[i]), pick.concat(table[i]));
      rec(i + 1, sum, pick);
    };
    rec(0, 0, []);
    return out;
  }
  // mosse legali: tops = carta in cima a ogni mazzetto (−1 se vuoto)
  function legalOf(hand, table, tops, me, v) {
    const out = [];
    for (const c of hand) {
      const mv = captures(table, c, v).map((t) => ({ c, take: t }));
      tops.forEach((t, s) => { if (s !== me && t >= 0 && rankOf(t) === rankOf(c)) mv.push({ c, steal: s }); });
      out.push(...(mv.length ? mv : [{ c, take: [] }]));
    }
    return out;
  }

  function deal(opts, rnd, dealer) {
    const n = opts.players, d = C.shuffle(C.deck(), rnd), first = (dealer + 1) % n;
    const table = d.slice(0, 4);
    let k = 4;
    const hands = Array.from({ length: n }, () => []);
    for (let i = 0; i < n; i++) { const s = (first + i) % n; hands[s] = sorted(d.slice(k, k + 3)); k += 3; }
    const v = opts.variants || {};
    return { n, deck: d.slice(k), hands, table, piles: Array.from({ length: n }, () => []), turn: first, dealer, first, played: 0, total: 36,
      v: { sum: !!v.sum, all: !!v.all }, lastPlay: null, stolen: Array(n).fill(0), rest: null };
  }
  const turn = (h) => h.turn;
  const legal = (h, seat) => legalOf(h.hands[seat], h.table, h.piles.map(top), seat, h.v);
  const same = (a, b) => !!a && !!b && a.c === b.c && (a.steal === undefined ? -1 : a.steal) === (b.steal === undefined ? -1 : b.steal)
    && (a.steal !== undefined || (Array.isArray(a.take) && Array.isArray(b.take) && sorted(a.take).join() === sorted(b.take).join()));
  function apply(h, seat, mv) {
    const ev = [];
    h.hands[seat] = h.hands[seat].filter((x) => x !== mv.c);
    h.played++;
    if (mv.steal !== undefined) {
      const from = mv.steal, got = h.piles[from];
      h.piles[from] = [];
      h.piles[seat].push(...got, mv.c);
      h.stolen[seat]++;
      ev.push({ t: 'steal', seat, c: mv.c, from, n: got.length });
      h.lastPlay = { seat, c: mv.c, steal: from, n: got.length };
    } else if (mv.take.length) {
      const take = new Set(mv.take);
      h.table = h.table.filter((x) => !take.has(x));
      h.piles[seat].push(...sorted(mv.take), mv.c);
      ev.push({ t: 'take', seat, c: mv.c, cards: sorted(mv.take) });
      h.lastPlay = { seat, c: mv.c, t: sorted(mv.take) };
    } else {
      h.table.push(mv.c);
      ev.push({ t: 'lay', seat, c: mv.c });
      h.lastPlay = { seat, c: mv.c, t: [] };
    }
    h.turn = (seat + 1) % h.n;
    if (h.hands.every((x) => !x.length)) {
      if (h.deck.length) {
        for (let i = 0; i < h.n; i++) { const s = (h.first + i) % h.n; h.hands[s] = sorted(h.deck.splice(0, 3)); }
        ev.push({ t: 'deal' });
      } else h.rest = { seat: -1, cards: h.table.slice() };      // le carte in tavola restano lì
    }
    return ev;
  }
  const done = (h) => !h.deck.length && h.hands.every((x) => !x.length);
  function score(h) {
    const pts = h.piles.map((p) => p.length), m = Math.max(...pts);
    return { pts, win: pts.filter((x) => x === m).length === 1 ? pts.indexOf(m) : -1, detail: { cards: pts.slice(), stolen: h.stolen.slice(), left: h.table.length } };
  }
  function matchOver(m) {
    const best = Math.max(...m.won);
    return best >= m.opts.target ? m.won.indexOf(best) : -1;
  }
  // vista: i mazzetti sono scoperti (si vede la carta in cima e quante carte ha), le carte prese le hanno viste tutti
  function view(h, seat) {
    return { n: h.n, me: seat, hand: h.hands[seat].slice(), counts: h.hands.map((x) => x.length), table: h.table.slice(), deck: h.deck.length,
      piles: h.piles.map((p) => ({ n: p.length, top: top(p) })), turn: h.turn, dealer: h.dealer, played: h.played, total: h.total,
      gone: sorted([].concat(...h.piles)), lastPlay: h.lastPlay, rest: h.rest, on: Object.assign({}, h.v), stolen: h.stolen.slice() };
  }
  const progress = (h) => h.played / h.total;
  function validate(h, opts) {
    if (!h || h.n !== opts.players || !Array.isArray(h.hands) || !Array.isArray(h.piles) || !h.v) return false;
    const all = [].concat(h.deck, h.table, ...h.hands, ...h.piles);
    return all.length === 40 && new Set(all).size === 40 && all.every((c) => Number.isInteger(c) && c >= 0 && c < 40);
  }
  function fixVariants(v) { v.sum = !!v.sum; v.all = !!v.all; }

  /* ---------- bot (solo dalla vista del suo posto) ---------- */
  const legalView = (vw) => legalOf(vw.hand, vw.table, vw.piles.map((p) => p.top), vw.me, vw.on);
  // probabilità che nessuna di k carte (prese a caso tra U non viste) abbia uno degli ur valori buoni
  function pNone(U, ur, k) { let p = 1; for (let i = 0; i < k; i++) { if (U - i <= 0) return 0; p *= Math.max(0, U - ur - i) / (U - i); } return p; }
  function bot(vw, level, rnd) {
    const moves = legalView(vw);
    if (moves.length === 1) return moves[0];
    const caps = moves.filter((m) => m.steal !== undefined || m.take.length);
    if (level <= 0) {
      if (caps.length && rnd() < 0.7) return caps[Math.floor(rnd() * caps.length)];
      return moves[Math.floor(rnd() * moves.length)];
    }
    if (level >= 2) return expert(vw, moves, rnd);
    const n = vw.n, me = vw.me;
    // carte non viste: né mie, né in tavola, né nei mazzetti (scoperti: tutte le carte prese le hanno viste tutti)
    const seen = new Set([...vw.hand, ...vw.table, ...vw.gone]);
    const u = Array(11).fill(0);
    let U = 0;
    for (let c = 0; c < 40; c++) if (!seen.has(c)) { u[rankOf(c)]++; U++; }
    // avversari che giocano prima del mio prossimo turno e quante carte hanno in mano
    const before = [];
    for (let i = 1; i < n; i++) before.push((me + i) % n);
    const kAll = before.reduce((a, s) => a + vw.counts[s], 0);
    const leader = Math.max(...vw.piles.map((p, s) => (s === me ? 0 : p.n)));
    let best = null, bestV = -Infinity;
    for (const m of moves) {
      let val = 0, mine = vw.piles[me].n, myTop = vw.piles[me].top;
      const table = vw.table.slice();
      if (m.steal !== undefined) {
        const got = vw.piles[m.steal].n;
        val += got + 1 + (level >= 2 && got === leader ? got * 0.3 : 0);
        mine += got + 1; myTop = m.c;
      } else if (m.take.length) {
        val += m.take.length + 1;
        mine += m.take.length + 1; myTop = m.c;
        m.take.forEach((x) => table.splice(table.indexOf(x), 1));
      } else {
        table.push(m.c);
        val -= 0.4;
      }
      if (level === 1) {
        // normale: rischio grossolano che rubino il mio mazzetto e che prendano la carta calata
        if (myTop >= 0 && u[rankOf(myTop)] > 0) val -= mine * 0.35;
        if (m.steal === undefined && !m.take.length && u[rankOf(m.c)] > 0) val -= 1;
      } else {
        // esperto: probabilità che qualcuno prima di me abbia il valore che ruba il mio mazzetto (carte non viste)
        if (myTop >= 0 && kAll > 0) val -= mine * (1 - pNone(U, u[rankOf(myTop)], kAll));
        // carte in tavola che gli altri possono prendere (2 carte a presa), solo il danno più probabile
        const ranks = new Set(table.map(rankOf));
        let exp = 0;
        ranks.forEach((r) => { exp += 2 * (1 - pNone(U, u[r], kAll)); });
        val -= exp * 0.25;
        // mazzetti degli altri esposti al mio prossimo furto: tenere in mano carte buone conta poco, la mossa è già scelta
        if (m.steal === undefined && !m.take.length && u[rankOf(m.c)] === 0) val += 0.3;   // carta "morta": nessuno la prende
      }
      val += rnd() * 0.01;
      if (val > bestV) { bestV = val; best = m; }
    }
    return best;
  }

  /* esperto: per ogni mossa immagina le mani degli avversari (carte non viste, 24 campioni a 2, 18 a 3, 10 a 4), li fa giocare in modo
   * avido fino al mio turno successivo, poi gioca la mia risposta migliore; valuta il mio mazzetto meno il più alto
   * degli altri. Così vede il rischio del furto, l'esca (calare una carta di cui ho il doppione: chi la prende mi offre
   * il mazzetto) e il doppione che protegge il mio mazzetto (se me lo rubano, lo riprendo). */
  function expert(vw, moves, rnd) {
    const n = vw.n, me = vw.me, v = vw.on;
    const seen = new Set([...vw.hand, ...vw.table, ...vw.gone]);
    const unseen = [];
    for (let c = 0; c < 40; c++) if (!seen.has(c)) unseen.push(rankOf(c));
    const left = Array(11).fill(0);
    for (let c = 0; c < 40; c++) if (!vw.table.includes(c) && !vw.gone.includes(c)) left[rankOf(c)]++;
    const capR = (table, r) => {
      // prese per valore (indici della tavola)
      const eq = [];
      table.forEach((x, i) => { if (x === r) eq.push(i); });
      if (eq.length) return v.all ? [eq] : eq.map((i) => [i]);
      if (!v.sum) return [];
      const out = [];
      const rec = (i, sum, pick) => { if (sum === r) { if (pick.length > 1) out.push(pick); return; } if (i >= table.length || sum > r) return; rec(i + 1, sum + table[i], pick.concat(i)); rec(i + 1, sum, pick); };
      rec(0, 0, []);
      return out;
    };
    // mossa avida di un posto sul mondo simulato: furto più grosso, poi presa più grossa, altrimenti cala la carta
    // che lascia meno da prendere
    function greedy(w, s, hand) {
      let best = null, bv = -1;
      for (let i = 0; i < hand.length; i++) {
        const r = hand[i];
        for (let o = 0; o < n; o++) if (o !== s && w.piles[o].n && w.piles[o].top === r && w.piles[o].n + 1 > bv) { bv = w.piles[o].n + 1; best = { i, steal: o }; }
        for (const t of capR(w.table, r)) if (t.length + 1 > bv) { bv = t.length + 1; best = { i, take: t }; }
      }
      if (!best) {
        // calata: il valore con meno carte ancora in giro (nessuno lo prende)
        let bi = 0, bc = 99;
        hand.forEach((r, i) => { const k = left[r] - hand.filter((x) => x === r).length; if (k < bc) { bc = k; bi = i; } });
        best = { i: bi, take: [] };
      }
      return best;
    }
    function doMove(w, s, r, mv) {
      if (mv.steal !== undefined) { w.piles[s].n += w.piles[mv.steal].n + 1; w.piles[s].top = r; w.piles[mv.steal] = { n: 0, top: -1 }; }
      else if (mv.take.length) { const del = new Set(mv.take); w.table = w.table.filter((_, i) => !del.has(i)); w.piles[s].n += mv.take.length + 1; w.piles[s].top = r; }
      else w.table.push(r);
    }
    const S = n === 4 ? 10 : n === 3 ? 18 : 24;   // con più avversari meno mondi (ognuno costa di più)
    const samples = [];
    for (let k = 0; k < S; k++) {
      const sh = unseen.slice();
      for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = sh[i]; sh[i] = sh[j]; sh[j] = t; }
      const hands = [];
      let at = 0;
      for (let i = 1; i < n; i++) { const s = (me + i) % n, c = vw.counts[s]; hands[s] = sh.slice(at, at + c); at += c; }
      samples.push(hands);
    }
    let best = moves[0], bestV = -Infinity;
    for (const m of moves) {
      let tot = 0;
      for (const hands of samples) {
        const w = { table: vw.table.map(rankOf), piles: vw.piles.map((p) => ({ n: p.n, top: p.top >= 0 ? rankOf(p.top) : -1 })) };
        const myR = rankOf(m.c);
        const mv = m.steal !== undefined ? { steal: m.steal } : { take: m.take.map((x) => vw.table.indexOf(x)) };
        doMove(w, me, myR, mv);
        // un giro: gli avversari, poi la mia risposta (due giri non danno di più e costano il doppio)
        const hs = hands.map((x) => (x ? x.slice() : x)), rest = vw.hand.filter((x) => x !== m.c).map(rankOf);
        for (let round = 0; round < 1; round++) {
          for (let i = 1; i < n; i++) {
            const s = (me + i) % n, hd = hs[s];
            if (!hd.length) continue;
            const g = greedy(w, s, hd);
            doMove(w, s, hd[g.i], g);
            hd.splice(g.i, 1);
          }
          if (!rest.length) break;
          const g = greedy(w, me, rest);
          doMove(w, me, rest[g.i], g);
          rest.splice(g.i, 1);
        }
        let other = 0;
        for (let s = 0; s < n; s++) if (s !== me) other = Math.max(other, w.piles[s].n);
        tot += w.piles[me].n - other;
      }
      const val = tot / S + rnd() * 0.001;
      if (val > bestV) { bestV = val; best = m; }
    }
    return best;
  }

  const rules = C.register({ id: 'rubamazzo', players: [2, 3, 4], pairs: false, targets: [1, 2, 3], targetsHands: true, deal, turn, legal, same, apply, done, score,
    matchOver, view, bot, progress, validate, fixVariants });
  HH.rubamazzo = { rules, captures, legalOf, legalView, newMatch: (o, seed) => C.newMatch('rubamazzo', o, seed) };
})(typeof globalThis !== 'undefined' ? globalThis : window);
