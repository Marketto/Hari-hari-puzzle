/* Hari Scopa — regole della scopa a 40 carte (logica pura, niente DOM). Si registra nel nucleo HH.cards.
 * Documentazione: docs/games/scopa.md.
 *
 * Giocatori: 2, 3 (ognuno per sé) o 4 a coppie (0-2 contro 1-3). 3 carte a testa e 4 in tavola, poi altre 3 a testa
 * quando le mani sono vuote. Se in tavola all'inizio ci sono 3 o 4 re si rimescola (con 3 re in tavola il quarto
 * non potrebbe che prenderne uno, e due resterebbero lì per sempre).
 * Presa: la carta giocata prende una carta di pari valore; se non c'è, un gruppo di carte la cui somma è il suo valore.
 * Se in tavola c'è una carta di pari valore, la presa per somma non è ammessa (obbligo della carta singola). Se una
 * carta può prendere, deve prendere (si sceglie quale presa se sono più d'una); se non può, si cala in tavola.
 * Scopa: si prende tutto quello che c'è in tavola (non vale all'ultima giocata della mano). Le carte rimaste alla fine
 * vanno a chi ha fatto l'ultima presa (non è scopa).
 * Punti della mano: carte (più carte), denari (più denari), settebello (7 di denari), primiera (tabella classica:
 * 7 = 21, 6 = 18, asso = 16, 5 = 15, 4 = 14, 3 = 13, 2 = 12, figure = 10; conta la carta migliore di ogni seme e
 * serve almeno una carta per seme), un punto per scopa. Pareggio in una voce: nessuno prende il punto.
 * Varianti (opts.variants): scopone (scopone scientifico, solo a 4: 10 carte a testa e tavola vuota),
 *   scopone9 (scopone classico, solo a 4: 9 carte a testa e 4 in tavola),
 *   rebello (il re di denari vale un punto), napola (asso, 2 e 3 di denari = 3 punti, più uno per ogni denaro
 *   consecutivo: 4, 5… fino a 10).
 * Mossa: { c: carta, t: [carte prese] } (t vuoto = carta calata).
 * Bot: facile (prende quando può, a caso), normale (valore della presa e rischio di scopa), esperto (conta le carte
 * uscite: probabilità che l'avversario abbia il valore che fa scopa o prende carte buone).
 * HH.scopa = { rules, captures, primiera, napolaRun, PRIM, newMatch(opts, seed) }
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const C = HH.cards;
  const suitOf = (c) => Math.floor(c / 10), rankOf = (c) => (c % 10) + 1;
  const SETTEBELLO = 6, REBELLO = 9;
  const PRIM = [0, 16, 12, 13, 14, 15, 18, 21, 10, 10, 10];   // per valore 1..10
  const sorted = (a) => a.slice().sort((x, y) => x - y);

  // tutte le prese possibili di una carta (array di gruppi ordinati): pari valore (una carta) o somma
  function captures(table, c) {
    const r = rankOf(c);
    const eq = table.filter((x) => rankOf(x) === r);
    if (eq.length) return eq.map((x) => [x]);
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
  function primiera(cards) {
    const best = [0, 0, 0, 0];
    for (const c of cards) best[suitOf(c)] = Math.max(best[suitOf(c)], PRIM[rankOf(c)]);
    return best.every((v) => v > 0) ? best.reduce((a, b) => a + b, 0) : 0;
  }
  function napolaRun(cards) {
    const has = new Set(cards);
    let k = 0;
    while (k < 10 && has.has(k)) k++;   // denari: carte 0 (asso), 1 (2), 2 (3)…
    return k >= 3 ? k : 0;
  }
  const uniqueMax = (vals) => { const m = Math.max(...vals); return m > 0 && vals.filter((v) => v === m).length === 1 ? vals.indexOf(m) : -1; };
  const teamOf = (h, seat) => (h.n === 4 ? seat % 2 : seat);
  const nT = (n) => (n === 4 ? 2 : n);

  // scopone scientifico: 10 carte a testa e tavola vuota · scopone classico (scopone9): 9 a testa e 4 in tavola
  function deal(opts, rnd, dealer) {
    const n = opts.players, sci = !!opts.variants.scopone && n === 4, cla = !sci && !!opts.variants.scopone9 && n === 4;
    let d, table, tries = 0;
    do {
      d = C.shuffle(C.deck(), rnd);
      table = sci ? [] : d.slice(0, 4);
      tries++;
    } while (!sci && table.filter((c) => rankOf(c) === 10).length >= 3 && tries < 50);
    let k = table.length;
    const per = sci ? 10 : cla ? 9 : 3;
    const first = (dealer + 1) % n;
    const hands = Array.from({ length: n }, () => []);
    for (let i = 0; i < n; i++) { const s = (first + i) % n; hands[s] = d.slice(k, k + per); k += per; }
    return { n, deck: d.slice(k), hands: hands.map(sorted), table, caps: Array.from({ length: nT(n) }, () => []), scope: Array(nT(n)).fill(0),
      last: -1, turn: first, dealer, first, played: 0, total: 40 - table.length, lastPlay: null, rest: null };
  }
  const turn = (h) => h.turn;
  function legal(h, seat) {
    const out = [];
    for (const c of h.hands[seat]) {
      const cs = captures(h.table, c);
      if (!cs.length) out.push({ c, t: [] });
      else cs.forEach((t) => out.push({ c, t }));
    }
    return out;
  }
  const same = (a, b) => !!a && !!b && a.c === b.c && Array.isArray(a.t) && Array.isArray(b.t) && a.t.length === b.t.length && sorted(a.t).every((x, i) => x === sorted(b.t)[i]);
  function apply(h, seat, mv) {
    const ev = [];
    h.hands[seat] = h.hands[seat].filter((x) => x !== mv.c);
    h.played++;
    const tm = teamOf(h, seat);
    if (mv.t.length) {
      const take = new Set(mv.t);
      h.table = h.table.filter((x) => !take.has(x));
      h.caps[tm].push(mv.c, ...sorted(mv.t));
      h.last = seat;
      const scopa = h.table.length === 0 && h.played < h.total;
      if (scopa) h.scope[tm]++;
      ev.push({ t: 'take', seat, c: mv.c, cards: sorted(mv.t), scopa });
    } else {
      h.table.push(mv.c);
      ev.push({ t: 'lay', seat, c: mv.c });
    }
    h.lastPlay = { seat, c: mv.c, t: sorted(mv.t) };
    h.turn = (seat + 1) % h.n;
    if (h.hands.every((x) => !x.length)) {
      if (h.deck.length) {
        for (let i = 0; i < h.n; i++) { const s = (h.first + i) % h.n; h.hands[s] = sorted(h.deck.splice(0, 3)); }
        ev.push({ t: 'deal' });
      } else {
        // fine mano: le carte rimaste in tavola a chi ha preso per ultimo
        const rest = h.table.slice();
        if (rest.length && h.last >= 0) h.caps[teamOf(h, h.last)].push(...rest);
        h.rest = { seat: h.last, cards: rest };
        h.table = [];
        ev.push({ t: 'rest', seat: h.last, cards: rest });
      }
    }
    return ev;
  }
  const done = (h) => h.deck.length === 0 && h.hands.every((x) => !x.length);
  function score(h, opts) {
    const k = nT(h.n), v = opts.variants || {};
    const teams = h.caps.map((cs, t) => ({ cards: cs.length, den: cs.filter((c) => suitOf(c) === 0).length, sette: cs.includes(SETTEBELLO),
      prim: primiera(cs), scope: h.scope[t], rebello: !!v.rebello && cs.includes(REBELLO), napola: v.napola ? napolaRun(cs) : 0 }));
    const win = { cards: uniqueMax(teams.map((x) => x.cards)), den: uniqueMax(teams.map((x) => x.den)), sette: teams.findIndex((x) => x.sette),
      prim: uniqueMax(teams.map((x) => x.prim)), rebello: v.rebello ? teams.findIndex((x) => x.rebello) : -1 };
    const pts = Array(k).fill(0);
    ['cards', 'den', 'sette', 'prim', 'rebello'].forEach((key) => { if (win[key] >= 0) pts[win[key]]++; });
    teams.forEach((x, t) => { pts[t] += x.scope + x.napola; });
    return { pts, win: uniqueMax(pts), detail: { teams, win } };
  }
  function matchOver(m) {
    const best = Math.max(...m.scores);
    if (best < m.opts.target) return -1;
    return m.scores.filter((x) => x === best).length === 1 ? m.scores.indexOf(best) : -1;
  }
  function view(h, seat) {
    return { n: h.n, me: seat, hand: h.hands[seat].slice(), counts: h.hands.map((x) => x.length), table: h.table.slice(), deck: h.deck.length,
      caps: h.caps.map((x) => x.length), scope: h.scope.slice(), last: h.last, turn: h.turn, dealer: h.dealer, played: h.played, total: h.total,
      gone: sorted([].concat(...h.caps)), lastPlay: h.lastPlay, rest: h.rest };
  }
  const progress = (h) => h.played / h.total;
  function validate(h, opts) {
    if (!h || h.n !== opts.players || !Array.isArray(h.hands) || !Array.isArray(h.table)) return false;
    const all = [].concat(h.deck, h.table, ...h.hands, ...h.caps);
    return all.length === 40 && new Set(all).size === 40 && all.every((c) => Number.isInteger(c) && c >= 0 && c < 40);
  }
  function fixVariants(v, players) {
    v.scopone = !!v.scopone && players === 4;
    v.scopone9 = !v.scopone && !!v.scopone9 && players === 4;
    v.rebello = !!v.rebello; v.napola = !!v.napola;
  }

  /* ---------- bot (solo dalla vista del suo posto) ---------- */
  // valore di una carta presa (per la scelta del bot): carta, denaro, settebello, primiera, re bello
  function worth(c, v) {
    const r = rankOf(c), s = suitOf(c);
    return 1 + (s === 0 ? 1.1 : 0) + (c === SETTEBELLO ? 6 : 0) + ({ 7: 2.4, 6: 1.4, 1: 1, 5: 0.5 }[r] || 0) + (v.rebello && c === REBELLO ? 3 : 0) + (v.napola && s === 0 && r <= 3 ? 1 : 0);
  }
  // legali dalla vista (stessa regola di legal)
  function legalView(vw) {
    const out = [];
    for (const c of vw.hand) { const cs = captures(vw.table, c); if (!cs.length) out.push({ c, t: [] }); else cs.forEach((t) => out.push({ c, t })); }
    return out;
  }
  // migliore presa dell'avversario con una carta di valore r su quel tavolo: valore (con scopa)
  function bestTake(table, r, v, lastPlay) {
    if (!table.length) return 0;
    const cs = captures(table, r - 1);   // una carta qualsiasi di valore r (il seme non conta per la presa)
    let best = 0;
    for (const t of cs) {
      let val = t.reduce((a, x) => a + worth(x, v), 1);
      if (t.length === table.length && !lastPlay) val += 9;
      best = Math.max(best, val);
    }
    return best;
  }
  // combinazioni (per la probabilità che l'avversario abbia almeno una carta di quel valore)
  function pNone(U, ur, k) { let p = 1; for (let i = 0; i < k; i++) { if (U - i <= 0) return 0; p *= Math.max(0, (U - ur - i)) / (U - i); } return p; }
  function bot(vw, level, rnd, opts) {
    const moves = legalView(vw);
    if (moves.length === 1) return moves[0];
    const v = (opts && opts.variants) || {};
    const takes = moves.filter((m) => m.t.length);
    if (level <= 0) {
      if (takes.length && rnd() < 0.75) return takes[Math.floor(rnd() * takes.length)];
      return moves[Math.floor(rnd() * moves.length)];
    }
    const lastPlay = vw.played + 1 >= vw.total;
    const nextOpp = (vw.me + 1) % vw.n;
    // carte non viste: né in mano, né in tavola, né già prese
    const seen = new Set([...vw.hand, ...vw.table, ...vw.gone]);
    const u = Array(11).fill(0);
    let U = 0;
    for (let c = 0; c < 40; c++) if (!seen.has(c)) { u[rankOf(c)]++; U++; }
    const k = vw.counts[nextOpp];
    let best = null, bestV = -Infinity;
    for (const m of moves) {
      let val = 0;
      let after;
      if (m.t.length) {
        val += worth(m.c, v) + m.t.reduce((a, x) => a + worth(x, v), 0);
        const take = new Set(m.t);
        after = vw.table.filter((x) => !take.has(x));
        if (!after.length && !lastPlay) val += 10;
      } else {
        val -= worth(m.c, v) * 0.6;
        after = vw.table.concat(m.c);
      }
      // rischio: cosa può prendere l'avversario dopo
      if (!lastPlay && after.length && k > 0) {
        if (level === 1) {
          const sum = after.reduce((a, x) => a + rankOf(x), 0);
          if (sum <= 10) val -= 6;
          val -= after.reduce((a, x) => a + (x === SETTEBELLO ? 3 : suitOf(x) === 0 ? 0.3 : 0), 0) * 0.5;
        } else {
          // esperto: valori in ordine di danno, probabilità di avere quel valore (carte non ancora viste)
          const opts2 = [];
          for (let r = 1; r <= 10; r++) if (u[r] > 0) { const b = bestTake(after, r, v, false); if (b > 0) opts2.push([b, 1 - pNone(U, u[r], k)]); }
          opts2.sort((a, b) => b[0] - a[0]);
          let none = 1, exp = 0;
          for (const [b, p] of opts2) { exp += b * p * none; none *= 1 - p; }
          val -= exp * 0.9;
          // tenere in mano una carta "accoppiata" (il quarto di un valore già uscito tre volte non può più essere preso)
          if (!m.t.length && u[rankOf(m.c)] === 0) val += 0.8;
        }
      }
      val += rnd() * 0.05;
      if (val > bestV) { bestV = val; best = m; }
    }
    return best;
  }

  const rules = C.register({ id: 'scopa', targets: [11, 21, 31], deal, turn, legal, same, apply, done, score, matchOver, view, bot, progress, validate, fixVariants });
  HH.scopa = { rules, captures, primiera, napolaRun, PRIM, legalView, newMatch: (o, seed) => C.newMatch('scopa', o, seed) };
})(typeof globalThis !== 'undefined' ? globalThis : window);
