/* Hari Mahjong — logica pura (niente DOM), testabile da Node.
 *
 * Mahjong solitario: tessere impilate a strati, si tolgono a coppie uguali solo se sono libere.
 * Libera = nessuna tessera sopra (nemmeno in parte) e lato sinistro OPPURE destro senza tessere accanto.
 *
 * Coordinate a mezze tessere: una tessera in (x, y, z) occupa [x, x+2) × [y, y+2) sullo strato z.
 *   sovrapposte sullo stesso strato  |dx| < 2 e |dy| < 2 (vietato)
 *   sopra                            strato z+1 con |dx| < 2 e |dy| < 2
 *   accanto a sinistra / destra      stesso strato, dx = -2 / +2 e |dy| < 2
 *
 * Facce (indice 0..41, i disegni dei temi stanno in mahjong-art-*.js):
 *   0–8 seme 1 (cerchi · denari) · 9–17 seme 2 (bambù · coppe) · 18–26 seme 3 (caratteri · bastoni)
 *   27–30 venti (· spade) · 31–33 draghi (· Etna, Trinacria, carretto) · 34–37 fiori (· dolci) · 38–41 stagioni (· isola)
 *   Fiori e stagioni si abbinano dentro il loro gruppo (qualsiasi fiore con qualsiasi fiore), come da regola classica.
 *
 * Generazione all'indietro: si sceglie prima una sequenza di rimozioni valida guardando solo le POSIZIONI (a ogni passo
 * due tessere libere a caso), poi a ogni coppia della sequenza si assegnano due facce che si abbinano. La sequenza resta
 * valida qualunque siano le facce, quindi la partita è sempre risolvibile. Il rimescolo fa lo stesso sulle tessere rimaste.
 *
 * API su HH.mahjong:
 *   LAYOUTS, layoutFor(level), geometry(id), newGame(level, seed), matchKey(f), canMatch(a, b), isFree(s, i),
 *   freeTiles(s), freePairs(s), tap(s, i) → { type: 'select' | 'deselect' | 'switch' | 'match' | 'blocked' | 'invalid' },
 *   undo(s), shuffle(s, rnd), solve(s, limit), hint(s), isWon(s), isStuck(s), progress(s), rate(s), parTime(s), validate(o)
 */
(function (G) {
  const HH = (G.HH = G.HH || {});

  /* ---------- facce ---------- */
  const NFACES = 42;
  const matchKey = (f) => (f < 34 ? f : f < 38 ? 34 : 38);
  const canMatch = (a, b) => matchKey(a) === matchKey(b);
  // 36 gruppi: 34 tipi da 4 tessere uguali + fiori (4 diversi) + stagioni (4 diverse)
  const GROUPS = Array.from({ length: 36 }, (_, g) => (g < 34 ? [g, g, g, g] : g === 34 ? [34, 35, 36, 37] : [38, 39, 40, 41]));

  /* ---------- disposizioni ----------
   * Ogni strato: [z, righe, ox, oy] con righe di tessere intere ('X' = tessera) spostate di ox, oy mezze tessere;
   * oppure { z, at: [[x, y], …] } per tessere singole in mezze tessere. */
  const L = (id, name, spec) => ({ id, name, spec });
  const LAYOUTS = [
    L('mochi', 'mj_l_mochi', [
      [0, ['XXXXXX', 'XXXXXX', 'XXXXXX']],
      [1, ['XXXX'], 2, 2],
    ]),
    L('heart', 'mj_l_heart', [
      [0, [' XX  XX ', 'XXXXXXXX', 'XXXXXXXX', ' XXXXXX ', '  XXXX  ', '   XX   ']],
      [1, ['', ' XXXXXX ', ' XXXXXX ', '  XXXX  ', '   XX   ']],
      [2, ['', '', '  XXXX  ', '   XX   ']],
      [3, ['', '', '   XX   '], 0, 1],
    ]),
    L('berry', 'mj_l_berry', [
      [0, ['  X  X  ', ' XXXXXX ', 'XXXXXXXX', 'XXXXXXXX', ' XXXXXX ', '  XXXX  ', '   XX   ']],
      [1, ['', '  XXXX  ', ' XXXXXX ', ' XXXXXX ', '  XXXX  ', '   XX   ']],
      [2, ['', '', '  XXXX  ', '  XXXX  ', '   XX   ']],
      [3, ['', '', '   XX   '], 0, 1],
    ]),
    L('pyramid', 'mj_l_pyramid', [
      [0, ['XXXXXXXX', 'XXXXXXXX', 'XXXXXXXX', 'XXXXXXXX', 'XXXXXXXX', 'XXXXXXXX']],
      [1, ['XXXXXX', 'XXXXXX', 'XXXXXX', 'XXXXXX'], 2, 2],
      [2, ['XXXX', 'XXXX'], 4, 4],
      [3, ['XX'], 6, 5],
    ]),
    L('trinacria', 'mj_l_trinacria', [
      [0, ['      XXXXX  ', ' XX   XX     ', ' XX   XX     ', ' XX  XXXX    ', ' XXXXXXXX    ', '  XXXXXXXX   ', '     XXXXXX  ', '         XX  ', '         XX  ', '      XXXXX  ']],
      [1, ['       XX    ', '', '', '     XXXX    ', ' XX  XXXX    ', '     XXXX    ', '     XXXX    ', '', '', '       XX    ']],
      [2, ['XXX', 'XXX', 'XXX'], 11, 7],
      { z: 3, at: [[13, 9]] },
    ]),
    L('hari', 'mj_l_hari', [
      [0, ['   XXXXXX   ', '  XXXXXXXX  ', ' XXXXXXXXXX ', 'XXXXXXXXXXXX', ' XXXXXXXXXX ', '  XX    XX  ']],
      [1, ['   XXXX     ', '  XXXXXX    ', ' XXXXXXX    ', ' XXXXXXX    ', '  XXXXXX    ']],
      [2, ['   XX  ', '  XXXX ', '  XXXX '], 1, 1],
      [3, ['', '    XX  ', '    XX  ']],
    ]),
    L('etna', 'mj_l_etna', [
      [0, ['', '     XXXX     ', '    XXXXXX    ', '   XXXXXXXX   ', '  XXXXXXXXXX  ', ' XXXXXXXXXXXX ', 'XXXXXXXXXXXXXX']],
      { z: 0, at: [[11, 0], [15, -1]] },
      [1, ['', '', '     XXXX     ', '    XXXXXX    ', '   XXXXXXXX   ', '  XXXXXXXXXX  ', ' XXXXXXXXXXXX ']],
      [2, ['', '', '', '', '     XXXX     ', '    XXXXXX    ', '   XXXXXXXX   ']],
      [3, ['', '', '', '', '', '', '     XXXX     ']],
    ]),
    L('turtle', 'mj_l_turtle', [
      [0, [' XXXXXXXXXXXX', '   XXXXXXXX  ', '  XXXXXXXXXX ', ' XXXXXXXXXXXX', ' XXXXXXXXXXXX', '  XXXXXXXXXX ', '   XXXXXXXX  ', ' XXXXXXXXXXXX']],
      { z: 0, at: [[0, 7], [26, 7], [28, 7]] },
      [1, ['', '    XXXXXX', '    XXXXXX', '    XXXXXX', '    XXXXXX', '    XXXXXX', '    XXXXXX']],
      [2, ['', '', '     XXXX', '     XXXX', '     XXXX', '     XXXX']],
      [3, ['', '', '', '      XX', '      XX']],
      { z: 4, at: [[13, 7]] },
    ]),
  ];
  const BY_ID = {};
  LAYOUTS.forEach((l) => { BY_ID[l.id] = l; });

  // curva di difficoltà: 22 → 144 tessere; dal livello 9 a rotazione le cinque forme grandi
  function layoutFor(level) {
    const L0 = Math.max(1, level | 0);
    if (L0 <= LAYOUTS.length) return LAYOUTS[L0 - 1].id;
    const big = ['pyramid', 'trinacria', 'hari', 'etna', 'turtle'];
    return big[(L0 - LAYOUTS.length - 1) % big.length];
  }

  /* ---------- geometria (calcolata una volta per disposizione) ---------- */
  const GEO = {};
  function geometry(id) {
    if (GEO[id]) return GEO[id];
    const lay = BY_ID[id];
    if (!lay) throw new Error('mahjong: disposizione sconosciuta ' + id);
    let t = [];
    for (const sp of lay.spec) {
      if (Array.isArray(sp)) {
        const [z, rows, ox = 0, oy = 0] = sp;
        rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') t.push([ox + 2 * x, oy + 2 * y, z]); }));
      } else sp.at.forEach(([x, y]) => t.push([x, y, sp.z]));
    }
    const mx = Math.min(...t.map((p) => p[0])), my = Math.min(...t.map((p) => p[1]));
    t = t.map(([x, y, z]) => [x - mx, y - my, z]);
    // ordine di disegno: strato, poi diagonale (le tessere a destra/sotto coprono lo spessore di quelle prima)
    t.sort((a, b) => a[2] - b[2] || (a[0] + a[1]) - (b[0] + b[1]) || a[1] - b[1]);
    const n = t.length;
    const above = [], below = [], left = [], right = [];
    for (let i = 0; i < n; i++) below.push([]);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = t[i];
      above.push([]); left.push([]); right.push([]);
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const [x2, y2, z2] = t[j], dx = x2 - x, dy = y2 - y;
        if (Math.abs(dy) >= 2) continue;
        if (z2 === z + 1 && Math.abs(dx) < 2) { above[i].push(j); below[j].push(i); }
        else if (z2 === z && dx === -2) left[i].push(j);
        else if (z2 === z && dx === 2) right[i].push(j);
      }
    }
    const w = Math.max(...t.map((p) => p[0])) + 2, h = Math.max(...t.map((p) => p[1])) + 2, depth = Math.max(...t.map((p) => p[2])) + 1;
    return (GEO[id] = { id, name: lay.name, pos: t, n, above, below, left, right, w, h, depth });
  }

  /* ---------- generatore con seme ---------- */
  const rng = (seed) => (HH.rng ? HH.rng(seed) : (() => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; })());
  function shuffleArr(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // libera dentro un insieme di tessere presenti (on[i] = 1)
  function freeIn(g, on, i) {
    if (!on[i]) return false;
    for (const j of g.above[i]) if (on[j]) return false;
    let l = true, r = true;
    for (const j of g.left[i]) if (on[j]) { l = false; break; }
    if (l) return true;
    for (const j of g.right[i]) if (on[j]) { r = false; break; }
    return r;
  }

  /* sequenza di rimozioni guardando solo le posizioni: a ogni passo due tessere libere, preferendo quelle in alto
   * (sotto aspettano altre tessere) → [[a, b], …] oppure null se si resta con meno di due tessere libere */
  function removalOrder(g, idx, rnd) {
    const on = new Uint8Array(g.n);
    idx.forEach((i) => { on[i] = 1; });
    let left = idx.length;
    const out = [];
    while (left > 0) {
      const free = [];
      for (const i of idx) if (freeIn(g, on, i)) free.push(i);
      if (free.length < 2) return null;
      const pickOne = () => {
        let tot = 0;
        const w = free.map((i) => { const v = 1 + g.pos[i][2] * 2; tot += v; return v; });
        let r = rnd() * tot, k = 0;
        while (k < free.length - 1 && (r -= w[k]) > 0) k++;
        return free.splice(k, 1)[0];
      };
      const a = pickOne(), b = pickOne();
      on[a] = on[b] = 0; left -= 2;
      out.push([a, b]);
    }
    return out;
  }
  function orderWithRetry(g, idx, rnd, tries = 60) {
    for (let k = 0; k < tries; k++) { const o = removalOrder(g, idx, rnd); if (o) return o; }
    return null;
  }

  // coppie di facce per p coppie: gruppi interi (2 coppie per gruppo), fiori e stagioni dal livello 3
  function facePairs(p, level, rnd) {
    const pool = shuffleArr(GROUPS.map((_, i) => i).filter((i) => i < 34 || level >= 3), rnd);
    const pairs = [];
    for (let k = 0; pairs.length < p; k++) {
      const grp = shuffleArr(GROUPS[pool[k % pool.length]].slice(), rnd);
      pairs.push([grp[0], grp[1]]);
      if (pairs.length < p) pairs.push([grp[2], grp[3]]);
    }
    return pairs;
  }

  function newGame(level, seed) {
    const id = layoutFor(level), g = geometry(id), rnd = rng(seed >>> 0);
    const order = orderWithRetry(g, g.pos.map((_, i) => i), rnd, 400);
    if (!order) throw new Error('mahjong: nessuna sequenza per ' + id);
    const pairs = shuffleArr(facePairs(g.n / 2, level, rnd), rnd);
    const faces = new Array(g.n).fill(0);
    order.forEach(([a, b], k) => { const [f1, f2] = rnd() < 0.5 ? pairs[k] : [pairs[k][1], pairs[k][0]]; faces[a] = f1; faces[b] = f2; });
    return { v: 1, level, seed: seed >>> 0, layout: id, faces, gone: new Array(g.n).fill(0), sel: -1, hist: [], moves: 0, hints: 0, shuffles: 0, undos: 0 };
  }

  /* ---------- regole ---------- */
  const geo = (s) => geometry(s.layout);
  const onOf = (s) => Uint8Array.from(s.gone, (x) => (x ? 0 : 1));
  const isFree = (s, i) => freeIn(geo(s), onOf(s), i);
  function freeTiles(s) {
    const g = geo(s), on = onOf(s), out = [];
    for (let i = 0; i < g.n; i++) if (freeIn(g, on, i)) out.push(i);
    return out;
  }
  function freePairs(s) {
    const f = freeTiles(s), out = [];
    for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) if (canMatch(s.faces[f[a]], s.faces[f[b]])) out.push([f[a], f[b]]);
    return out;
  }
  const remaining = (s) => s.gone.reduce((n, x) => n + (x ? 0 : 1), 0);
  const isWon = (s) => !!s && Array.isArray(s.gone) && s.gone.length > 0 && s.gone.every(Boolean);
  const isStuck = (s) => !isWon(s) && freePairs(s).length === 0;
  const progress = (s) => (s && s.gone ? s.gone.reduce((n, x) => n + (x ? 1 : 0), 0) / Math.max(1, s.gone.length) : 0);

  function tap(s, i) {
    const g = geo(s);
    if (!(i >= 0 && i < g.n) || s.gone[i]) return { type: 'invalid' };
    if (!isFree(s, i)) return { type: 'blocked', i };
    if (s.sel === i) { s.sel = -1; return { type: 'deselect', i }; }
    if (s.sel < 0) { s.sel = i; return { type: 'select', i }; }
    const a = s.sel;
    if (!canMatch(s.faces[a], s.faces[i])) { s.sel = i; return { type: 'switch', from: a, i }; }
    s.gone[a] = s.gone[i] = 1;
    s.sel = -1;
    s.hist.push([a, i]);
    s.moves++;
    return { type: 'match', a, b: i, won: isWon(s), stuck: isStuck(s) };
  }
  // annulla l'ultima azione (coppia tolta o rimescolo) → { type: 'pair', a, b } | { type: 'shuffle' } | null
  function undo(s) {
    const h = s.hist.pop();
    if (!h) return null;
    s.sel = -1;
    s.undos++;
    if (Array.isArray(h)) { s.gone[h[0]] = s.gone[h[1]] = 0; return { type: 'pair', a: h[0], b: h[1] }; }
    s.faces = h.f.slice();
    return { type: 'shuffle' };
  }

  /* rimescolo: le facce rimaste si ridistribuiscono sulle posizioni rimaste seguendo una nuova sequenza di rimozioni
   * valida (stesso metodo del generatore), quindi la partita torna risolvibile. false se le posizioni rimaste non
   * ammettono nessuna sequenza (es. una tessera proprio sopra l'altra): allora serve annullare. */
  function shuffle(s, rnd = Math.random) {
    const g = geo(s), idx = [];
    for (let i = 0; i < g.n; i++) if (!s.gone[i]) idx.push(i);
    if (!idx.length) return false;
    const order = orderWithRetry(g, idx, rnd, 120);
    if (!order) return false;
    const byKey = {};
    idx.forEach((i) => { const k = matchKey(s.faces[i]); (byKey[k] = byKey[k] || []).push(s.faces[i]); });
    const pairs = [];
    Object.values(byKey).forEach((fs) => { shuffleArr(fs, rnd); for (let k = 0; k + 1 < fs.length; k += 2) pairs.push([fs[k], fs[k + 1]]); });
    shuffleArr(pairs, rnd);
    const prev = s.faces.slice();
    order.forEach(([a, b], k) => { const [f1, f2] = rnd() < 0.5 ? pairs[k] : [pairs[k][1], pairs[k][0]]; s.faces[a] = f1; s.faces[b] = f2; });
    s.hist.push({ f: prev });
    s.sel = -1;
    s.shuffles++;
    return true;
  }

  /* ---------- risolutore (per il suggerimento) ----------
   * DFS con memoria (hash di Zobrist delle tessere tolte) e limite di nodi. Mosse sicure prima: un tipo di cui restano
   * solo tessere libere si toglie senza perdere niente. → { ok, path: [[a, b], …], nodes } */
  const ZOB = [];
  function zob(i) {
    while (ZOB.length <= i) { const r = rng(0x5eed + ZOB.length * 7919); ZOB.push([(r() * 4294967296) >>> 0, (r() * 4294967296) >>> 0]); }
    return ZOB[i];
  }
  function solve(s, limit = 20000, seed = 1) {
    const g = geo(s), on = onOf(s), faces = s.faces, rnd = rng(seed);
    let h1 = 0, h2 = 0, nodes = 0, left = 0, cap = 0;
    for (let i = 0; i < g.n; i++) if (on[i]) left++;
    const dead = new Set(), path = [];
    // peso di una tessera: quante tessere copre (×4) e, se chiude un lato solo, quante ne ha accanto su quel lato
    function weight(i) {
      let w = 0;
      for (const j of g.below[i]) if (on[j]) w += 4;
      let l = 0, r = 0;
      for (const j of g.left[i]) if (on[j]) l++;
      for (const j of g.right[i]) if (on[j]) r++;
      w += l && !r ? l : !l && r ? r : 0;
      // copre (o chiude di lato) una tessera dello stesso tipo: va tolta con un'altra, se no le due restano bloccate
      const k = matchKey(faces[i]);
      for (const j of g.below[i]) if (on[j] && matchKey(faces[j]) === k) w += 60;
      if (!(l && r)) for (const j of (l ? g.left[i] : g.right[i])) if (on[j] && matchKey(faces[j]) === k) w += 30;
      return w;
    }
    function moves(jit) {
      const free = [];
      for (let i = 0; i < g.n; i++) if (freeIn(g, on, i)) free.push(i);
      const by = {};
      for (const i of free) (by[matchKey(faces[i])] = by[matchKey(faces[i])] || []).push(i);
      const total = {};
      for (let i = 0; i < g.n; i++) if (on[i]) total[matchKey(faces[i])] = (total[matchKey(faces[i])] || 0) + 1;
      // vicolo cieco evidente: di un tipo restano due tessere, una sopra l'altra
      for (const k in total) {
        if (total[k] !== 2) continue;
        let a = -1, b = -1;
        for (let i = 0; i < g.n; i++) if (on[i] && matchKey(faces[i]) === +k) { if (a < 0) a = i; else b = i; }
        if (g.above[a].includes(b) || g.above[b].includes(a)) return [];
      }
      const list = [];
      for (const k in by) {
        const f = by[k];
        if (f.length < 2) continue;
        if (f.length === total[k]) return [[f[0], f[1]]];      // tutte libere: mossa sicura, nessuna scelta
        for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) { const w = weight(f[a]) + weight(f[b]); list.push([f[a], f[b], jit ? w * (0.4 + rnd()) + rnd() * 12 : w]); }
      }
      list.sort((p, q) => q[2] - p[2]);
      return list;
    }
    function rec(jit) {
      if (left === 0) return true;
      if (++nodes > cap) return false;
      const key = h1 + ':' + h2;
      if (dead.has(key)) return false;
      for (const [a, b] of moves(jit)) {
        on[a] = on[b] = 0; left -= 2;
        const za = zob(a), zb = zob(b);
        h1 ^= za[0] ^ zb[0]; h2 ^= za[1] ^ zb[1];
        path.push([a, b]);
        if (rec(jit)) return true;
        path.pop();
        h1 ^= za[0] ^ zb[0]; h2 ^= za[1] ^ zb[1];
        on[a] = on[b] = 1; left += 2;
        if (nodes > cap) return false;
      }
      dead.add(key);
      return false;
    }
    // ripartenze con limite crescente e un po' di caso nell'ordine (le code lunghe della DFS si accorciano molto)
    let ok = false;
    for (let k = 0, step = 300; !ok && nodes < limit; k++, step = Math.min(Math.round(step * 1.3), 4000)) {
      cap = Math.min(limit, nodes + step);
      ok = rec(k > 0);
    }
    return { ok, path: ok ? path.slice() : [], nodes, gaveUp: !ok && nodes >= limit };
  }
  // suggerimento: la prima mossa di una soluzione completa; se non la trova in tempo, la coppia libera più utile
  function hint(s) {
    const fp = freePairs(s);
    if (!fp.length) return null;
    const r = solve(s, 6000);
    if (r.ok && r.path.length) return { pair: r.path[0], sure: true };
    const g = geo(s), score = ([a, b]) => g.pos[a][2] + g.pos[b][2] + (g.above[a].length + g.left[a].length + g.right[a].length + g.above[b].length + g.left[b].length + g.right[b].length) * 0.1;
    fp.sort((p, q) => score(q) - score(p));
    return { pair: fp[0], sure: false };
  }

  /* ---------- stelle e tempo ----------
   * aiuti = suggerimenti + 2 × rimescoli + 1 ogni 4 annulla. 3 stelle senza aiuti, 2 fino a 3, poi 1 (mai sconfitta). */
  const aids = (s) => (s.hints || 0) + 2 * (s.shuffles || 0) + Math.floor((s.undos || 0) / 4);
  const rate = (s) => { const a = aids(s); return a === 0 ? 3 : a <= 3 ? 2 : 1; };
  const parTime = (s) => Math.round(30 + (s.faces ? s.faces.length : 0) * 3.5);

  /* ---------- ripresa da salvataggio ---------- */
  function validate(o) {
    if (!o || o.v !== 1 || !BY_ID[o.layout] || !Array.isArray(o.faces) || !Array.isArray(o.gone) || !Array.isArray(o.hist)) return false;
    const g = geometry(o.layout);
    if (o.faces.length !== g.n || o.gone.length !== g.n) return false;
    if (!o.faces.every((f) => Number.isInteger(f) && f >= 0 && f < NFACES)) return false;
    const cnt = {};
    o.faces.forEach((f, i) => { if (!o.gone[i]) cnt[matchKey(f)] = (cnt[matchKey(f)] || 0) + 1; });
    if (Object.values(cnt).some((c) => c % 2)) return false;
    if (!(o.sel === -1 || (o.sel >= 0 && o.sel < g.n && !o.gone[o.sel]))) return false;
    return ['moves', 'hints', 'shuffles', 'undos', 'seed'].every((k) => Number.isFinite(o[k]));
  }

  HH.mahjong = {
    NFACES, GROUPS, LAYOUTS, layoutFor, geometry, newGame, matchKey, canMatch, isFree, freeTiles, freePairs, remaining,
    tap, undo, shuffle, solve, hint, isWon, isStuck, progress, aids, rate, parTime, validate, removalOrder,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
