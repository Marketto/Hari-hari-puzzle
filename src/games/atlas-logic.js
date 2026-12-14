/* Hari Atlas — logica pura (niente DOM), testabile da Node.
 *
 * Gioco di geografia a livelli: ogni livello è una di cinque prove, alternate a caso (ma sempre la stessa per lo
 * stesso livello, così «Ricomincia» non cambia prova):
 *   quiz     una bandiera, scegli il nome del paese tra alcune risposte
 *   pairs    bandiere da abbinare ai nomi dei paesi
 *   map      i nomi arrivano uno dopo l'altro: tocca il paese sulla mappa (solo i confini politici)
 *   caps     paesi (con bandiera) da abbinare alle loro capitali
 *   mapflag  le bandiere arrivano una dopo l'altra: tocca il paese sulla mappa
 * La difficoltà cresce con il livello: paesi meno noti, più domande, più risposte simili (stesso continente),
 * mappe di un solo continente nei primi livelli e del mondo intero più avanti, paesi sempre più piccoli.
 * 3 cuori: ogni errore (risposta, coppia o tocco sulla mappa sbagliati) costa un cuore; senza cuori si ricomincia il
 * livello. Fragoline: 3 senza errori, 2 con un errore, 1 con due.
 *
 * Dati: HH.atlasData (codici, continente, notorietà, nomi, capitali) e HH.atlasMap (riquadri dei paesi e viste)
 * generati da tools/gen-atlas.mjs.
 *
 * API su HH.atlas:
 *   MODES, LOOKALIKE, tierFor(level), modeFor(level), eligible(view, minFrac, maxTier), generate(level, rnd),
 *   newGame(level, seed), answer(s, opt), pick(s, side, k), tapMap(s, i), current(s), isSolved(s), isLost(s), progress(s),
 *   total(s), done(s), rate(s), parTime(s), validate(o)
 */
(function (G) {
  const HH = (G.HH = G.HH || {});

  const MODES = ['quiz', 'pairs', 'map', 'caps', 'mapflag'];
  const MAP_MODES = ['map', 'mapflag'];
  const CONTINENTS = ['eu', 'af', 'as', 'na', 'sa', 'oc'];
  // bandiere quasi identiche: mai insieme nella stessa prova (sarebbe impossibile distinguerle)
  const LOOKALIKE = [['TD', 'RO'], ['ID', 'MC'], ['NL', 'LU'], ['ML', 'GN'], ['SN', 'ML']];
  const LIVES = 3;          // cuori: errori ammessi prima di dover ricominciare il livello

  const D = () => HH.atlasData, MP = () => HH.atlasMap;
  const N = () => D().codes.length;
  const idx = (code) => D().codes.indexOf(code);

  /* ---------- generatore con seme (mulberry32) ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let x = a;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* ---------- prova del livello ----------
   * A blocchi di 5 livelli: in ogni blocco ci sono tutte e cinque le prove in ordine casuale (fisso per blocco),
   * e il primo livello di un blocco non ripete l'ultima prova del blocco prima. */
  function blockOrder(b) {
    const order = shuffle(MODES.slice(), rng(0xa71a5 + b * 7919));
    // il primo livello in assoluto è sempre con le sole bandiere (quiz o abbinamenti): si comincia facile
    if (b === 0) {
      const k = order.findIndex((m) => m === 'quiz' || m === 'pairs');
      [order[0], order[k]] = [order[k], order[0]];
    }
    if (b > 0) {
      const prev = blockOrder(b - 1);
      if (order[0] === prev[4]) [order[0], order[1]] = [order[1], order[0]];
    }
    return order;
  }
  function modeFor(level) {
    const L = Math.max(1, level | 0) - 1;
    return blockOrder(Math.floor(L / 5))[L % 5];
  }

  /* ---------- curva di difficoltà ----------
   * stage 1..6: ogni 3 livelli un gradino (poi resta al 6).
   *   maxTier   notorietà massima dei paesi (1 = molto noti, 3 = tutti)
   *   n         domande / coppie / paesi da trovare
   *   opts      risposte del quiz
   *   near      le risposte sbagliate e le coppie vengono dallo stesso continente (più simili)
   *   view      mappa: un continente ('cont') o il mondo intero ('world')
   *   minFrac   lato minimo del paese sulla mappa, in frazione della larghezza della vista (più basso = paesi più piccoli) */
  const STAGES = [
    null,
    { maxTier: 1, n: 5, opts: 3, pairs: 3, map: 4, near: false, view: 'cont', minFrac: 0.07 },
    { maxTier: 1, n: 6, opts: 4, pairs: 4, map: 5, near: false, view: 'cont', minFrac: 0.05 },
    { maxTier: 2, n: 7, opts: 4, pairs: 4, map: 6, near: false, view: 'cont', minFrac: 0.04 },
    { maxTier: 2, n: 8, opts: 5, pairs: 5, map: 7, near: true, view: 'cont', minFrac: 0.03 },
    { maxTier: 3, n: 9, opts: 6, pairs: 5, map: 8, near: true, view: 'world', minFrac: 0.025 },
    { maxTier: 3, n: 10, opts: 6, pairs: 6, map: 10, near: true, view: 'world', minFrac: 0.018 },
  ];
  function tierFor(level) {
    const L = Math.max(1, level | 0);
    const stage = Math.min(6, 1 + Math.floor((L - 1) / 3));
    const t = Object.assign({ stage, mode: modeFor(L) }, STAGES[stage]);
    // dal gradino 5 la mappa alterna mondo intero e continente con paesi piccoli
    if (stage >= 5 && MAP_MODES.includes(t.mode) && L % 2 === 0) { t.view = 'cont'; t.minFrac = 0.022; }
    // punteggio di difficoltà (monotono a gradini: verificato dai test)
    t.diff = stage * 10 + t.n + t.opts + (t.near ? 3 : 0);
    return t;
  }

  /* ---------- scelta dei paesi ---------- */
  const okTier = (i, maxTier) => D().tier[i] <= maxTier;
  const clash = (list, i) => {
    const c = D().codes[i];
    return LOOKALIKE.some(([a, b]) => (a === c && list.some((j) => D().codes[j] === b)) || (b === c && list.some((j) => D().codes[j] === a)));
  };
  // paesi che si possono trovare in una vista: pezzo principale dentro la vista e abbastanza grande da toccarlo
  function eligible(view, minFrac, maxTier = 3) {
    const v = MP().views[view], out = [];
    for (let i = 0; i < N(); i++) {
      const b = MP().boxes[i];
      if (!b || !okTier(i, maxTier)) continue;
      if (view !== 'world' && D().cont[i] !== view) continue;
      const [x0, y0, x1, y1, cx, cy] = b;
      if (cx < v[0] || cy < v[1] || cx > v[0] + v[2] || cy > v[1] + v[3]) continue;
      if (Math.max(x1 - x0, y1 - y0) < minFrac * v[2]) continue;
      out.push(i);
    }
    return out;
  }
  // n paesi distinti, senza bandiere gemelle; con «near» tutti dallo stesso continente (se ne ha abbastanza)
  function pickSet(n, maxTier, near, rnd, exclude = () => false) {
    const all = [];
    for (let i = 0; i < N(); i++) if (okTier(i, maxTier) && !exclude(i)) all.push(i);
    let pool = all;
    if (near) {
      const conts = shuffle(CONTINENTS.slice(), rnd);
      for (const c of conts) { const p = all.filter((i) => D().cont[i] === c); if (p.length >= n + 2) { pool = p; break; } }
    }
    const out = [];
    for (const i of shuffle(pool.slice(), rnd)) { if (out.length >= n) break; if (!clash(out, i)) out.push(i); }
    return out;
  }

  /* ---------- generazione ---------- */
  function generate(level, rnd = Math.random) {
    const t = tierFor(level);
    const p = { level, mode: t.mode, stage: t.stage, diff: t.diff };
    if (t.mode === 'quiz') {
      const answers = pickSet(t.n, t.maxTier, false, rnd);
      p.q = answers.map((a) => {
        // risposte sbagliate: lontane (altri continenti) nei primi livelli, vicine (stesso continente) più avanti
        const others = [];
        for (let i = 0; i < N(); i++) {
          if (i === a || !okTier(i, Math.max(t.maxTier, 2))) continue;
          if (t.near ? D().cont[i] === D().cont[a] : D().cont[i] !== D().cont[a]) others.push(i);
        }
        const opts = [a];
        for (const i of shuffle(others, rnd)) { if (opts.length >= t.opts) break; if (!clash(opts, i)) opts.push(i); }
        // continente con pochi paesi (Oceania): si completa con paesi qualsiasi
        for (const i of shuffle(Array.from({ length: N() }, (_, k) => k), rnd)) {
          if (opts.length >= t.opts) break;
          if (okTier(i, Math.max(t.maxTier, 2)) && !opts.includes(i) && !clash(opts, i)) opts.push(i);
        }
        return { a, opts: shuffle(opts, rnd) };
      });
    } else if (t.mode === 'pairs' || t.mode === 'caps') {
      const noCap = t.mode === 'caps' ? (i) => !D().caps.en[i] : () => false;
      const set = pickSet(t.pairs, t.maxTier, t.near, rnd, noCap);
      p.left = shuffle(set.slice(), rnd);
      p.right = shuffle(set.slice(), rnd);
    } else {
      // mappa: un continente (con abbastanza paesi da trovare) o il mondo intero
      const want = t.map;
      let view = 'world', pool = [];
      if (t.view === 'cont') {
        for (const c of shuffle(CONTINENTS.slice(), rnd)) {
          const e = eligible(c, t.minFrac, t.maxTier);
          if (e.length >= want) { view = c; pool = e; break; }
        }
      }
      if (!pool.length) { view = 'world'; pool = eligible('world', t.minFrac, t.maxTier); }
      p.view = view;
      p.targets = [];
      for (const i of shuffle(pool.slice(), rnd)) { if (p.targets.length >= want) break; if (t.mode !== 'mapflag' || !clash(p.targets, i)) p.targets.push(i); }
    }
    return p;
  }

  function newGame(level, seed) {
    const p = generate(level, rng(seed));
    const s = { v: 1, level, seed: seed >>> 0, mode: p.mode, stage: p.stage, mistakes: 0, moves: 0 };
    if (p.q) Object.assign(s, { q: p.q, at: 0, out: [] });
    if (p.left) Object.assign(s, { left: p.left, right: p.right, matched: [], sel: null });
    if (p.targets) Object.assign(s, { view: p.view, targets: p.targets, at: 0, found: [] });
    return s;
  }

  /* ---------- regole ---------- */
  const total = (s) => (s.q ? s.q.length : s.left ? s.left.length : s.targets.length);
  const done = (s) => (s.q ? s.at : s.left ? s.matched.length : s.at);
  const isSolved = (s) => done(s) >= total(s);
  const isLost = (s) => !isSolved(s) && s.mistakes >= LIVES;
  // errore: un cuore in meno (left = cuori rimasti, lost = finiti)
  const miss = (s, o) => { s.mistakes++; return Object.assign(o, { left: Math.max(0, LIVES - s.mistakes), lost: s.mistakes >= LIVES }); };
  const progress = (s) => done(s) / Math.max(1, total(s));
  // domanda / paese attuale (quiz e mappe)
  const current = (s) => (isSolved(s) ? null : s.q ? s.q[s.at] : s.targets ? s.targets[s.at] : null);

  // quiz: opt = indice del paese scelto tra le risposte
  function answer(s, opt) {
    if (!s.q || isSolved(s) || isLost(s)) return { type: 'invalid' };
    const q = s.q[s.at];
    if (!q.opts.includes(opt) || s.out.includes(opt)) return { type: 'invalid' };
    s.moves++;
    if (opt === q.a) { s.at++; s.out = []; return { type: 'right', a: q.a, solved: isSolved(s) }; }
    s.out.push(opt);
    return miss(s, { type: 'wrong', opt, a: q.a });
  }

  // abbinamenti: side 'L' | 'R', k = indice del paese. Il primo tocco seleziona, il secondo (sull'altro lato) abbina
  function pick(s, side, k) {
    if (!s.left || isSolved(s) || isLost(s) || !['L', 'R'].includes(side) || !s.left.includes(k) || s.matched.includes(k)) return { type: 'invalid' };
    if (!s.sel || s.sel.side === side) { s.sel = { side, k }; return { type: 'select', side, k }; }
    const other = s.sel.k;
    s.sel = null;
    s.moves++;
    if (other === k) { s.matched.push(k); return { type: 'match', k, solved: isSolved(s) }; }
    return miss(s, side === 'L' ? { type: 'miss', l: k, r: other } : { type: 'miss', l: other, r: k });
  }

  // mappa: i = paese toccato (-1 = mare o territorio non in gioco)
  function tapMap(s, i) {
    if (!s.targets || isSolved(s) || isLost(s)) return { type: 'invalid' };
    if (i >= 0 && s.found.includes(i)) return { type: 'invalid', i };
    const t = s.targets[s.at];
    s.moves++;
    if (i === t) { s.found.push(t); s.at++; return { type: 'hit', i, solved: isSolved(s) }; }
    return miss(s, { type: 'miss', i, t });
  }

  /* ---------- fragoline: 3 senza errori, 2 con un errore, 1 con due (al terzo si ricomincia) ---------- */
  const rate = (s) => Math.max(1, 3 - s.mistakes);
  const PER = { quiz: 6, pairs: 7, caps: 9, map: 9, mapflag: 11 };
  const parTime = (s) => Math.round(total(s) * PER[s.mode] * (s.stage >= 5 ? 1.3 : 1));

  /* ---------- ripresa da salvataggio ---------- */
  function validate(o) {
    if (!o || o.v !== 1 || !MODES.includes(o.mode) || !Number.isFinite(o.seed)) return false;
    // salvataggi della 0.43.0 (errori senza cuori): si riparte con i cuori pieni
    if (!Number.isFinite(o.mistakes)) { if (!Number.isFinite(o.errors)) return false; o.mistakes = 0; delete o.errors; delete o.tries; delete o.shown; }
    const n = N(), ok = (i) => Number.isInteger(i) && i >= 0 && i < n;
    if (o.mode === 'quiz') {
      return Array.isArray(o.q) && o.q.length > 0 && o.q.every((q) => ok(q.a) && Array.isArray(q.opts) && q.opts.includes(q.a) && q.opts.every(ok))
        && Number.isInteger(o.at) && o.at >= 0 && o.at <= o.q.length && Array.isArray(o.out);
    }
    if (o.mode === 'pairs' || o.mode === 'caps') {
      return Array.isArray(o.left) && Array.isArray(o.right) && o.left.length > 0 && o.left.length === o.right.length
        && o.left.every(ok) && o.right.every((i) => o.left.includes(i)) && Array.isArray(o.matched) && o.matched.every((i) => o.left.includes(i));
    }
    return Array.isArray(o.targets) && o.targets.length > 0 && o.targets.every(ok) && !!MP().views[o.view]
      && Number.isInteger(o.at) && o.at >= 0 && o.at <= o.targets.length && Array.isArray(o.found);
  }

  HH.atlas = { MODES, MAP_MODES, CONTINENTS, LOOKALIKE, LIVES, idx, modeFor, tierFor, eligible, generate, newGame, answer, pick, tapMap, current,
    total, done, isSolved, isLost, progress, rate, parTime, validate };
})(typeof globalThis !== 'undefined' ? globalThis : window);
