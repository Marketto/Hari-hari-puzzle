/* Hari Solitario — due solitari con le carte italiane da 40 (logica pura, niente DOM, niente HH.cards: un posto solo,
 * nessun turno né avversario). Documentazione: docs/games/solitario.md.
 *
 * Carta = intero 0..39 come nel nucleo dei giochi di carte: seme floor(c / 10), valore c % 10 + 1 (1 asso … 8 fante,
 * 9 cavallo, 10 re).
 *
 * KLONDIKE A 40 CARTE ("klondike")
 *   7 colonne con 1…7 carte (28), solo l'ultima scoperta; 12 carte nel mazzo. Quattro fondazioni, una per seme,
 *   dall'Asso al Re. Nelle colonne si scende di un valore con un SEME DIVERSO da quello della carta sotto (al posto
 *   dell'alternanza rosso/nero, che le carte italiane non hanno). Si sposta una carta o una scala intera già scoperta;
 *   in una colonna vuota va solo un Re (o una scala che parte dal Re). Il mazzo si gira una carta alla volta, quante
 *   volte si vuole. Si può riprendere una carta dalla fondazione. La carta coperta rimasta in cima si gira da sola.
 * PIRAMIDE DEL'11 ("piramide")
 *   28 carte a piramide (7 file, ogni carta coperta da due della fila sotto), 12 nel mazzo. Si tolgono coppie di carte
 *   LIBERE (nessuna carta sopra) la cui somma fa 11: Asso + Re, 2 + Cavallo, 3 + Fante, 4 + 7, 5 + 6 (con le 40 carte
 *   le coppie coprono tutto il mazzo: 20 coppie). La carta in cima agli scarti è libera. Il mazzo si gira una carta alla
 *   volta; finito il mazzo si rigira gli scarti, in tutto 3 giri. Si vince togliendo tutta la piramide.
 *
 * Mosse: { t: 'draw' } (gira una carta, o rigira gli scarti) · Klondike: { t: 'f', from } in fondazione
 *   (from: −1 scarti, 0..6 colonna) · { t: 'm', from, n, to } n carte dalla cima di una colonna (o dagli scarti, n = 1)
 *   alla colonna to · { t: 'fb', s, to } dalla fondazione del seme s alla colonna · Piramide: { t: 'p', a, b } coppia
 *   (indici 0..27 della piramide, −1 = carta in cima agli scarti).
 * Solver (solve): ricerca in profondità con memoria degli stati visti e limite di nodi; nel Klondike il mazzo si
 *   considera come un anello (con il mazzo che si rigira all'infinito ogni carta è raggiungibile): "gioca la carta X del
 *   mazzo" è una macro-mossa che si espande in tante 'draw' quante servono. Mosse in fondazione sicure applicate
 *   subito, poi quelle che scoprono carte coperte.
 * HH.solitario = { VARIANTS, deal, legal, apply, same, isWon, solve, generate, auto, safeFound, progress, validate,
 *   clone, canStack, exposed, replay }
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const suitOf = (c) => Math.floor(c / 10), rankOf = (c) => (c % 10) + 1;
  const VARIANTS = ['klondike', 'piramide'];
  const clone = (x) => JSON.parse(JSON.stringify(x));
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  const PASSES = 3;
  // piramide: indice della fila e della posizione, carte che coprono
  const ROW = [], POS = [];
  for (let r = 0, i = 0; r < 7; r++) for (let k = 0; k <= r; k++, i++) { ROW[i] = r; POS[i] = k; }
  const idx = (r, k) => (r * (r + 1)) / 2 + k;
  const covers = (i) => (ROW[i] === 6 ? [] : [idx(ROW[i] + 1, POS[i]), idx(ROW[i] + 1, POS[i] + 1)]);

  /* ---------- distribuzione ---------- */
  function deal(variant, rnd) {
    const d = shuffle(Array.from({ length: 40 }, (_, i) => i), rnd);
    if (variant === 'piramide') return { k: 'piramide', pyr: d.slice(0, 28), stock: d.slice(28), waste: [], pass: 1, moves: 0 };
    const cols = [], down = [];
    let at = 0;
    for (let i = 0; i < 7; i++) { cols.push(d.slice(at, at + i + 1)); down.push(i); at += i + 1; }
    return { k: 'klondike', cols, down, stock: d.slice(at), waste: [], found: [0, 0, 0, 0], moves: 0 };
  }

  /* ---------- regole ---------- */
  const canStack = (x, y) => rankOf(x) === rankOf(y) - 1 && suitOf(x) !== suitOf(y);   // x sopra y
  const canFound = (s, c) => s.found[suitOf(c)] === rankOf(c) - 1;
  const fits = (s, c, to) => { const col = s.cols[to]; return col.length ? canStack(c, col[col.length - 1]) : rankOf(c) === 10; };
  // carte scoperte in cima a una colonna che si possono spostare insieme (scala valida): quante
  function runLen(s, i) {
    const col = s.cols[i];
    let n = col.length ? 1 : 0;
    while (n < col.length - s.down[i] && canStack(col[col.length - n], col[col.length - n - 1])) n++;
    return n;
  }
  const exposed = (s, i) => s.pyr[i] >= 0 && covers(i).every((j) => s.pyr[j] < 0);
  function legal(s) {
    const out = [];
    if (s.stock.length || (s.k === 'klondike' ? s.waste.length : s.pass < PASSES && s.waste.length)) out.push({ t: 'draw' });
    if (s.k === 'piramide') {
      const free = [];
      for (let i = 0; i < 28; i++) if (exposed(s, i)) free.push(i);
      if (s.waste.length) free.push(-1);
      const val = (i) => rankOf(i < 0 ? s.waste[s.waste.length - 1] : s.pyr[i]);
      for (let x = 0; x < free.length; x++) for (let y = x + 1; y < free.length; y++) if (val(free[x]) + val(free[y]) === 11) out.push({ t: 'p', a: free[x], b: free[y] });
      return out;
    }
    const w = s.waste.length ? s.waste[s.waste.length - 1] : -1;
    if (w >= 0) {
      if (canFound(s, w)) out.push({ t: 'f', from: -1 });
      for (let to = 0; to < 7; to++) if (fits(s, w, to)) out.push({ t: 'm', from: -1, n: 1, to });
    }
    for (let i = 0; i < 7; i++) {
      const col = s.cols[i];
      if (!col.length) continue;
      if (canFound(s, col[col.length - 1])) out.push({ t: 'f', from: i });
      const L = runLen(s, i);
      for (let n = 1; n <= L; n++) {
        const c = col[col.length - n];
        for (let to = 0; to < 7; to++) if (to !== i && fits(s, c, to)) out.push({ t: 'm', from: i, n, to });
      }
    }
    for (let su = 0; su < 4; su++) if (s.found[su] > 0) { const c = su * 10 + s.found[su] - 1; for (let to = 0; to < 7; to++) if (fits(s, c, to)) out.push({ t: 'fb', s: su, to }); }
    return out;
  }
  const same = (a, b) => !!a && !!b && a.t === b.t && ['from', 'n', 'to', 's', 'a', 'b'].every((k) => (a[k] === undefined ? null : a[k]) === (b[k] === undefined ? null : b[k]))
    || (!!a && !!b && a.t === 'p' && b.t === 'p' && a.a === b.b && a.b === b.a);
  // applica una mossa (già controllata): eventi per l'interfaccia { t, cards, from, to, flip }
  function apply(s, mv) {
    s.moves++;
    if (mv.t === 'draw') {
      if (s.stock.length) { const c = s.stock.pop(); s.waste.push(c); return [{ t: 'draw', c }]; }
      s.stock = s.waste.reverse(); s.waste = [];
      if (s.k === 'piramide') s.pass++;
      return [{ t: 'recycle' }];
    }
    if (mv.t === 'p') {
      const cards = [mv.a, mv.b].map((i) => (i < 0 ? s.waste.pop() : (() => { const c = s.pyr[i]; s.pyr[i] = -1; return c; })()));
      return [{ t: 'pair', cards }];
    }
    const ev = { t: mv.t, cards: [], from: mv.from, to: mv.to, flip: -1 };
    const take = (from, n) => (from < 0 ? [s.waste.pop()] : s.cols[from].splice(s.cols[from].length - n, n));
    if (mv.t === 'f') { const c = take(mv.from, 1)[0]; s.found[suitOf(c)]++; ev.cards = [c]; ev.to = 'f' + suitOf(c); }
    else if (mv.t === 'm') { const cs = take(mv.from, mv.n); s.cols[mv.to].push(...cs); ev.cards = cs; }
    else if (mv.t === 'fb') { const c = mv.s * 10 + s.found[mv.s] - 1; s.found[mv.s]--; s.cols[mv.to].push(c); ev.cards = [c]; ev.from = 'f' + mv.s; }
    // carta coperta rimasta in cima: si gira
    if (typeof mv.from === 'number' && mv.from >= 0 && mv.t !== 'fb') {
      const i = mv.from;
      if (s.down[i] > 0 && s.down[i] >= s.cols[i].length) { s.down[i] = s.cols[i].length - 1; ev.flip = s.cols[i][s.cols[i].length - 1]; }
    }
    return [ev];
  }
  const isWon = (s) => (s.k === 'piramide' ? s.pyr.every((c) => c < 0) : s.found.every((f) => f === 10));
  function progress(s) {
    if (!s) return 0;
    if (s.k === 'piramide') return s.pyr.filter((c) => c < 0).length / 28;
    return s.found.reduce((a, b) => a + b, 0) / 40;
  }
  function validate(s) {
    try {
      if (!s || !VARIANTS.includes(s.k)) return false;
      const all = s.k === 'piramide' ? [...s.pyr.filter((c) => c >= 0), ...s.stock, ...s.waste] : [...[].concat(...s.cols), ...s.stock, ...s.waste];
      const out = s.k === 'piramide' ? 40 - all.length : s.found.reduce((a, b) => a + b, 0);
      return new Set(all).size === all.length && all.length + out === 40 && all.every((c) => Number.isInteger(c) && c >= 0 && c < 40);
    } catch (e) { return false; }
  }
  function replay(s0, moves) {
    const s = clone(s0);
    for (const mv of moves) { if (!legal(s).some((x) => same(x, mv))) return null; apply(s, mv); }
    return s;
  }

  /* ---------- mosse automatiche verso le fondazioni ---------- */
  // una carta in fondazione è "sicura" se nessuna carta delle colonne può più servirsi di lei: tutte le carte di
  // valore più basso di uno degli altri semi sono già in fondazione (asso e 2 lo sono sempre)
  function safeFound(s, c) {
    const r = rankOf(c);
    if (r <= 2) return true;
    for (let su = 0; su < 4; su++) if (su !== suitOf(c) && s.found[su] < r - 1) return false;
    return true;
  }
  // prossima mossa automatica (Klondike: sicura in fondazione; −1 se nessuna)
  function auto(s) {
    if (s.k !== 'klondike') return null;
    const w = s.waste.length ? s.waste[s.waste.length - 1] : -1;
    for (let i = 0; i < 7; i++) { const col = s.cols[i]; if (col.length && canFound(s, col[col.length - 1]) && safeFound(s, col[col.length - 1])) return { t: 'f', from: i }; }
    if (w >= 0 && canFound(s, w) && safeFound(s, w)) return { t: 'f', from: -1 };
    return null;
  }

  /* ---------- solver ---------- */
  // Klondike: macro-mosse (carta X del mazzo), potatura delle mosse inutili, memoria degli stati
  function keyK(s) {
    // il mazzo e gli scarti come anello con la posizione: stato equivalente per il solver
    return s.cols.map((c, i) => s.down[i] + ':' + c.join(',')).join('|') + '#' + s.found.join('') + '#' + s.waste.join(',') + '/' + s.stock.join(',');
  }
  // carte del mazzo raggiungibili: [carta, numero di 'draw' per portarla in cima agli scarti]
  function talon(s) {
    const out = [];
    const w = s.waste, st = s.stock;
    if (w.length) out.push([w[w.length - 1], 0]);
    for (let i = st.length - 1, k = 1; i >= 0; i--, k++) out.push([st[i], k]);
    // dopo il rigiro: gli scarti dal fondo (le carte già girate tornano nello stesso ordine)
    for (let i = 0; i < w.length - 1; i++) out.push([w[i], st.length + 1 + i + 1]);
    return out;
  }
  function solveK(s0, limit) {
    const seen = new Set();
    let nodes = 0;
    const path = [];
    function movesOf(s) {
      const out = [];
      // mosse in fondazione dalle colonne e dal mazzo (macro)
      for (let i = 0; i < 7; i++) { const col = s.cols[i]; if (col.length && canFound(s, col[col.length - 1])) out.push({ p: 50 + (s.down[i] >= col.length - 1 && s.down[i] ? 20 : 0), mv: [{ t: 'f', from: i }] }); }
      for (let i = 0; i < 7; i++) {
        const col = s.cols[i];
        if (!col.length) continue;
        const L = runLen(s, i);
        for (let n = 1; n <= L; n++) {
          const c = col[col.length - n], below = col.length - n;
          const reveals = below > 0 && s.down[i] >= below;
          const empties = below === 0;
          const freesFound = below > 0 && !reveals && canFound(s, col[below - 1]);
          if (!reveals && !freesFound && !(empties && s.down[i] === 0 && rankOf(c) !== 10)) { if (!empties) continue; }
          for (let to = 0; to < 7; to++) {
            if (to === i || !fits(s, c, to)) continue;
            if (empties && !s.cols[to].length) continue;               // da colonna a colonna vuota: inutile
            out.push({ p: reveals ? 30 + s.down[i] : empties ? 20 : 10, mv: [{ t: 'm', from: i, n, to }] });
          }
        }
      }
      // carte del mazzo
      for (const [c, k] of talon(s)) {
        const pre = Array(k).fill({ t: 'draw' });
        if (canFound(s, c)) out.push({ p: 40 - k * 0.01, mv: pre.concat({ t: 'f', from: -1 }) });
        for (let to = 0; to < 7; to++) if (fits(s, c, to)) out.push({ p: 15 - k * 0.01 + (rankOf(c) === 10 ? 3 : 0), mv: pre.concat({ t: 'm', from: -1, n: 1, to }) });
      }
      return out.sort((a, b) => b.p - a.p);
    }
    function run(s, mvs) { for (const m of mvs) apply(s, m); }
    function rec(s) {
      if (isWon(s)) return true;
      if (++nodes > limit) return false;
      // mosse sicure in fondazione: forzate
      const forced = [];
      for (let a = auto(s); a; a = auto(s)) { apply(s, a); forced.push(a); }
      if (forced.length) { path.push(...forced); if (isWon(s)) return true; }
      const k = keyK(s);
      if (seen.has(k)) { path.length -= forced.length; return false; }
      seen.add(k);
      for (const o of movesOf(s)) {
        const t = clone(s);
        run(t, o.mv);
        path.push(...o.mv);
        if (rec(t)) return true;
        path.length -= o.mv.length;
        if (nodes > limit) break;
      }
      path.length -= forced.length;
      return false;
    }
    const s = clone(s0);
    const ok = rec(s);
    return { ok, moves: ok ? path.slice() : null, nodes };
  }
  // Piramide: stato compatto (carte tolte della piramide e del mazzo in maschere di bit, posizione nel mazzo, giro);
  // il mazzo ha un ordine fisso (gli scarti si rigirano nello stesso ordine): T = scarti dal fondo + mazzo dall'alto
  const COVER = Array.from({ length: 28 }, (_, i) => covers(i).reduce((m, j) => m | (1 << j), 0));
  function solveP(s0, limit) {
    const T = [...s0.waste, ...s0.stock.slice().reverse()], nT = T.length;
    const P = s0.pyr, R = (c) => rankOf(c);
    let mask0 = 0;
    for (let i = 0; i < 28; i++) if (P[i] < 0) mask0 |= 1 << i;
    const FULL = (1 << 28) - 1;
    const seen = new Set();
    let nodes = 0;
    const path = [];
    const wasteTop = (tal, p) => { for (let i = p - 1; i >= 0; i--) if (!(tal & (1 << i))) return i; return -1; };
    function rec(mask, tal, p, pass) {
      if (mask === FULL) return true;
      if (++nodes > limit) return false;
      const key = ((mask * 4096 + tal) * 16 + p) * 4 + pass;
      if (seen.has(key)) return false;
      seen.add(key);
      const ex = [];
      for (let i = 0; i < 28; i++) if (!(mask & (1 << i)) && (mask & COVER[i]) === COVER[i]) ex.push(i);
      // coppie nella piramide (prima quelle più in alto: liberano di più)
      for (let x = 0; x < ex.length; x++) for (let y = x + 1; y < ex.length; y++) {
        if (R(P[ex[x]]) + R(P[ex[y]]) !== 11) continue;
        path.push({ t: 'p', a: ex[x], b: ex[y] });
        if (rec(mask | (1 << ex[x]) | (1 << ex[y]), tal, p, pass)) return true;
        path.pop();
        if (nodes > limit) return false;
      }
      const w = wasteTop(tal, p);
      if (w >= 0) for (const i of ex) {
        if (R(P[i]) + R(T[w]) !== 11) continue;
        path.push({ t: 'p', a: i, b: -1 });
        if (rec(mask | (1 << i), tal | (1 << w), p, pass)) return true;
        path.pop();
        if (nodes > limit) return false;
      }
      // girare una carta (o rigirare gli scarti)
      let nx = p;
      while (nx < nT && (tal & (1 << nx))) nx++;
      if (nx < nT) {
        path.push({ t: 'draw' });
        if (rec(mask, tal, nx + 1, pass)) return true;
        path.pop();
      } else if (pass < PASSES && w >= 0) {
        path.push({ t: 'draw' });
        if (rec(mask, tal, 0, pass + 1)) return true;
        path.pop();
      }
      return false;
    }
    const ok = rec(mask0, 0, s0.waste.length, s0.pass);
    return { ok, moves: ok ? path.slice() : null, nodes };
  }
  // piramide impossibile a colpo d'occhio: una carta che ha tutte e quattro le sue "complementari" sopra di sé
  // (nelle carte che la coprono, direttamente o no) non potrà mai essere tolta
  function hopelessP(s) {
    const cone = (i) => { let m = 0; const st = [i]; while (st.length) { const x = st.pop(); for (const j of covers(x)) if (!(m & (1 << j))) { m |= 1 << j; st.push(j); } } return m; };
    for (let i = 0; i < 28; i++) {
      if (s.pyr[i] < 0) continue;
      const want = 11 - rankOf(s.pyr[i]), m = cone(i);
      let outside = 0;
      for (let j = 0; j < 28; j++) if (!(m & (1 << j)) && j !== i && s.pyr[j] >= 0 && rankOf(s.pyr[j]) === want) outside++;
      outside += [...s.stock, ...s.waste].filter((c) => rankOf(c) === want).length;
      if (!outside) return true;
    }
    return false;
  }
  const solve = (s, limit = 40000) => (s.k === 'piramide' ? solveP(s, limit) : solveK(s, limit));

  // partita nuova: con "solo risolvibili" si cercano distribuzioni finché il solver trova una soluzione
  function generate(variant, seed, solvable = true, limit) {
    const rnd = rng(seed);
    for (let tries = 1; tries <= 400; tries++) {
      const s = deal(variant, rnd);
      if (!solvable) return { state: s, tries, solution: null };
      if (variant === 'piramide' && hopelessP(s)) continue;
      const r = solve(s, limit || (variant === 'piramide' ? 6000 : 4000));
      if (r.ok) return { state: s, tries, solution: r.moves, nodes: r.nodes };
    }
    return null;
  }

  HH.solitario = { VARIANTS, PASSES, deal, legal, apply, same, isWon, solve, generate, auto, safeFound, progress, validate, clone, canStack, exposed, covers, hopelessP, replay, rng, runLen };
})(typeof globalThis !== 'undefined' ? globalThis : window);
