/* Hari Metro — logica pura (niente DOM), deterministica a passo fisso dato il seme.
 * Stato (serializzabile, è anche il salvataggio):
 *   city, seed, rs (stato del generatore casuale), t (secondi di gioco), score (passeggeri arrivati), over, end
 *   st[]  stazioni { x, y, sh forma, w [forme di destinazione in attesa], tm timer di affollamento, hub, nm quartiere }
 *         l'id di una stazione è il suo indice (le stazioni non spariscono mai)
 *   ln[]  linee (7 posti, null = libero) { st [id…], loop 0|1 }
 *   tr[]  treni { l linea, a, b (indici nella linea: da → verso), u (distanza percorsa sul tratto), dir, pax [forme], car, dw sosta }
 *   res   { lines linee disponibili, trains locomotive possedute, cars vagoni liberi, tk ponti/gallerie, hubs }
 *   choice [a, b] premi della settimana da scegliere (la simulazione aspetta), wk settimane passate
 * Instradamento: per ogni forma X una BFS da tutte le stazioni di forma X sul grafo delle linee dà d_X[stazione]
 * (numero di fermate). Un passeggero sale su un treno se la PROSSIMA fermata del treno è più vicina alla meta, resta a
 * bordo finché è così, scende (cambio) quando non lo è più; consegnato alla prima stazione della sua forma.
 * Le distanze si ricalcolano quando la rete cambia (rv), quindi i passeggeri cambiano strada da soli.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const GEO = HH.metroGeo;
  const DT = 1 / 30;                 // passo fisso (s)
  const DAY = 14, WEEK = DAY * 7;    // un giorno = 14 s a ×1
  const CAP = 6, HUB_CAP = 14;       // passeggeri in attesa prima che parta il timer di affollamento
  const OVER = 45;                   // secondi di affollamento → fine partita
  const MAXL = 7, MAXCAR = 3, TCAP = 6;
  const VMAX = 3.4, ACC = 3;         // unità/s, unità/s²
  const GAP = 2.3;                   // distanza minima tra due stazioni
  const BASIC = [0, 1, 2];           // cerchio, triangolo, quadrato; poi speciali 3 stella, 4 cuore, 5 goccia, 6 croce, 7 rombo
  const UPS = ['line', 'car', 'tk', 'hub', 'train'];

  /* ---------- caso con seme (mulberry32, stato nel salvataggio) ---------- */
  function rnd(s) {
    s.rs = (s.rs + 0x6d2b79f5) >>> 0;
    let t = s.rs;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  const meta = (s) => GEO.city(s.city);
  const geo = (s) => GEO.prep(s.city);
  const R = (s) => meta(s).r0 + meta(s).gr * s.t;          // raggio della città che cresce

  /* ---------- nuova partita ---------- */
  function newGame(city, seed) {
    const M = GEO.city(city), P = GEO.prep(city);
    if (!M || !P) throw new Error('city ' + city);
    seed = (seed >>> 0) || 1;
    const s = {
      v: 1, city, seed, rs: seed, t: 0, score: 0, made: 0, moves: 0, mistakes: 0, over: false, end: '', overSt: -1,
      st: [], ln: new Array(MAXL).fill(null), tr: [], rv: 0, wk: 0, choice: null, nextSt: 0, pick: [],
      res: { lines: 3, trains: 3, cars: 0, tk: M.tk, hubs: 0 },
    };
    // le prime tre stazioni (cerchio, triangolo, quadrato) vicino al centro
    for (const sh of [0, 1, 2]) {
      let done = false;
      for (let k = 0; k < 400 && !done; k++) {
        const r = Math.min(M.r0 * 0.8, 2.6 + k * 0.03), a = rnd(s) * Math.PI * 2, d = Math.sqrt(rnd(s)) * r;
        done = addStation(s, P.D.c[0] + Math.cos(a) * d, P.D.c[1] + Math.sin(a) * d, sh);
      }
      if (!done) for (let k = 0; k < 4000 && !done; k++) done = addStation(s, 1 + rnd(s) * (P.W - 2), 1 + rnd(s) * (P.H - 2), sh);
    }
    s.nextSt = M.sp * 0.6;
    return s;
  }
  function addStation(s, x, y, sh) {
    const P = geo(s);
    x = Math.round(x * 100) / 100; y = Math.round(y * 100) / 100;     // come nel salvataggio
    if (!GEO.canStation(P, x, y)) return false;
    for (const o of s.st) if (Math.hypot(o.x - x, o.y - y) < GAP) return false;
    // nome del quartiere più vicino non ancora usato (entro 4 unità)
    let nm = -1, bd = 16;
    const used = new Set(s.st.map((o) => o.nm));
    P.names.forEach((n, i) => { const d = (n.x - x) ** 2 + (n.y - y) ** 2; if (d < bd && !used.has(i)) { bd = d; nm = i; } });
    s.st.push({ x, y, sh, w: [], tm: 0, hub: 0, nm, born: Math.round(s.t * 10) / 10 });
    s.rv++;
    return true;
  }
  // forma della prossima stazione: soprattutto cerchi, poi triangoli e quadrati; dalla seconda settimana le speciali
  function nextShape(s) {
    const M = meta(s);
    const have = new Set(s.st.map((o) => o.sh));
    const spec = s.st.filter((o) => o.sh >= 3).length;
    if (s.t > WEEK * 0.9 && M.sh.length && spec < 1 + Math.floor(s.t / (WEEK * 2.5)) && rnd(s) < 0.16) {
      const fresh = M.sh.filter((x) => !have.has(x));
      const list = fresh.length ? fresh : M.sh;
      return list[Math.floor(rnd(s) * list.length)];
    }
    const r = rnd(s);
    return r < 0.55 ? 0 : r < 0.82 ? 1 : 2;
  }
  function spawnStation(s) {
    const P = geo(s), r = R(s), sh = nextShape(s);
    for (let k = 0; k < 60; k++) {
      const a = rnd(s) * Math.PI * 2, d = Math.sqrt(rnd(s)) * r;
      if (addStation(s, P.D.c[0] + Math.cos(a) * d, P.D.c[1] + Math.sin(a) * d * 0.85, sh)) return s.st.length - 1;
    }
    return -1;
  }

  /* ---------- rete: tratti, distanze, ponti ---------- */
  const lineOk = (L) => L && L.st.length >= 2;
  function segs(L) {
    const out = [];
    for (let i = 0; i + 1 < L.st.length; i++) out.push([L.st[i], L.st[i + 1]]);
    if (L.loop && L.st.length >= 3) out.push([L.st[L.st.length - 1], L.st[0]]);
    return out;
  }
  function segPath(s, a, b) { const A = s.st[a], B = s.st[b]; return GEO.path(A.x, A.y, B.x, B.y); }
  // tracciato del tratto tra le posizioni ia → ib di una linea, sempre con la stessa piega del disegno
  // (il disegno va nell'ordine della linea: un treno che torna indietro percorre lo stesso tracciato al contrario)
  function trackPath(s, L, ia, ib) {
    const n = L.st.length, fwd = ib === ia + 1 || (L.loop && ia === n - 1 && ib === 0);
    if (fwd) return segPath(s, L.st[ia], L.st[ib]);
    const p = segPath(s, L.st[ib], L.st[ia]), out = [];
    for (let i = p.length - 2; i >= 0; i -= 2) out.push(p[i], p[i + 1]);
    return out;
  }
  // ponti/gallerie di un tratto (in cache per coppia di stazioni)
  function segCost(s, a, b) {
    const P = geo(s);
    P.xc = P.xc || new Map();
    const A = s.st[a], B = s.st[b], key = `${A.x},${A.y},${B.x},${B.y}`;
    if (!P.xc.has(key)) P.xc.set(key, GEO.crossings(P, segPath(s, a, b)));
    return P.xc.get(key);
  }
  function lineCost(s, L) { return lineOk(L) ? segs(L).reduce((n, [a, b]) => n + segCost(s, a, b), 0) : 0; }
  function tkUsed(s) { return s.ln.reduce((n, L) => n + lineCost(s, L), 0); }
  const tkFree = (s) => s.res.tk - tkUsed(s);

  const NET = new WeakMap();
  // distanze (in fermate) verso ogni forma: d[forma][stazione] (Infinity = irraggiungibile)
  function dist(s) {
    let c = NET.get(s);
    if (c && c.rv === s.rv && c.n === s.st.length) return c.d;
    const n = s.st.length, adj = Array.from({ length: n }, () => []);
    for (const L of s.ln) if (lineOk(L)) for (const [a, b] of segs(L)) { adj[a].push(b); adj[b].push(a); }
    const d = {};
    for (const sh of new Set(s.st.map((o) => o.sh))) {
      const D = new Array(n).fill(Infinity), q = [];
      s.st.forEach((o, i) => { if (o.sh === sh) { D[i] = 0; q.push(i); } });
      for (let h = 0; h < q.length; h++) for (const j of adj[q[h]]) if (D[j] === Infinity) { D[j] = D[q[h]] + 1; q.push(j); }
      d[sh] = D;
    }
    NET.set(s, { rv: s.rv, n, d });
    return d;
  }
  // prossimo indice sulla linea (rimbalzo agli estremi, giro sui cerchi) → [indice, direzione]
  function nxt(L, i, dir) {
    const n = L.st.length;
    if (L.loop && n >= 3) return [(i + dir + n) % n, dir];
    let j = i + dir;
    if (j < 0 || j >= n) { dir = -dir; j = i + dir; }
    return [j, dir];
  }

  /* ---------- treni ---------- */
  const cap = (t) => TCAP * (1 + (t.car || 0));
  const trainsOn = (s, li) => s.tr.filter((t) => t.l === li);
  const freeTrains = (s) => s.res.trains - s.tr.length;
  function lineLoad(s, li) {
    const L = s.ln[li];
    if (!lineOk(L)) return -1;
    // attesa + affollamento + lunghezza della linea (le linee lunghe hanno bisogno di più treni), per treno
    const w = L.st.reduce((n, id) => n + s.st[id].w.length + s.st[id].tm * 0.5, 0) + L.st.length * 1.5;
    return w / Math.max(1, trainsOn(s, li).length);
  }
  function busiest(s) {
    let best = -1, bv = -Infinity;
    s.ln.forEach((L, i) => { const v = lineLoad(s, i); if (v >= 0 && v > bv) { bv = v; best = i; } });
    return best;
  }
  function placeTrain(s, li) {
    const L = s.ln[li], n = trainsOn(s, li).length;
    // il secondo treno parte dall'altro capo, il terzo da metà linea…
    const a = n % 2 ? L.st.length - 1 : Math.min(L.st.length - 1, Math.floor((L.st.length - 1) * ((n >> 1) / 3)));
    const dir = a === L.st.length - 1 && !L.loop ? -1 : 1;
    const [b, d2] = nxt(L, a, dir);
    s.tr.push({ l: li, a, b, u: 0, dir: d2, pax: [], car: 0, dw: 0.4 });
  }
  // locomotive libere sulle linee più cariche
  function assignTrains(s) {
    while (freeTrains(s) > 0) {
      const li = busiest(s);
      if (li < 0) return;
      placeTrain(s, li);
    }
  }
  function assignCars(s) {
    while (s.res.cars > 0) {
      const li = busiest(s);
      if (li < 0) return;
      const ts = trainsOn(s, li).filter((t) => t.car < MAXCAR).sort((p, q) => p.car - q.car);
      const t = ts[0] || s.tr.filter((x) => x.car < MAXCAR).sort((p, q) => p.car - q.car)[0];
      if (!t) return;
      t.car++; s.res.cars--;
    }
  }
  // passeggeri di un treno tolto: scendono alla stazione verso cui andava (consegnati se è la loro forma)
  function dropTrain(s, t) {
    const L = s.ln[t.l], id = L && L.st[t.b] != null ? L.st[t.b] : L && L.st[t.a];
    if (id != null) for (const x of t.pax) { if (s.st[id].sh === x) { s.score++; } else s.st[id].w.push(x); }
    s.res.cars += t.car;
    s.moves = s.score;
  }
  // dopo una modifica: ogni treno resta sul suo tratto se esiste ancora, altrimenti va sulla fermata più vicina rimasta
  function fixTrains(s, li, old) {
    const L = s.ln[li];
    for (const t of s.tr.filter((x) => x.l === li)) {
      const A = old[t.a], B = old[t.b];
      const ia = L.st.indexOf(A), ib = L.st.indexOf(B), n = L.st.length;
      const adj = (i, j) => Math.abs(i - j) === 1 || (L.loop && n >= 3 && Math.abs(i - j) === n - 1);
      if (ia >= 0 && ib >= 0 && adj(ia, ib)) {
        t.a = ia; t.b = ib;
        t.dir = L.loop && n >= 3 ? ((ib - ia + n) % n === 1 ? 1 : -1) : ib > ia ? 1 : -1;
        continue;
      }
      let a = ia >= 0 ? ia : ib >= 0 ? ib : 0;
      let dir = ia >= 0 && ib >= 0 ? (ib > ia ? 1 : -1) : t.dir;
      if (!L.loop && (a + dir < 0 || a + dir >= n)) dir = -dir;
      const [b, d2] = nxt(L, a, dir);
      const len = GEO.pathLen(trackPath(s, L, a, b));
      t.a = a; t.b = b; t.dir = d2;
      t.u = ia >= 0 && ib >= 0 ? Math.min(t.u, len * 0.5) : 0;
      if (ia < 0) t.dw = Math.max(t.dw, 0.3);
    }
  }

  /* ---------- modifiche alle linee (stesse azioni per giocatore, bot e test) ----------
   * Ritornano '' se fatto, altrimenti il motivo: 'over' 'noline' 'dup' 'tk' 'bad' */
  function edit(s, li, next) {
    const L = s.ln[li], old = L ? L.st.slice() : [];
    const before = lineCost(s, L), after = lineCost(s, next);
    if (after - before > tkFree(s)) return 'tk';
    if (!lineOk(next)) { deleteLine(s, li); return ''; }
    s.ln[li] = next;
    s.rv++;
    if (L) fixTrains(s, li, old);
    return '';
  }
  const linesUsed = (s) => s.ln.filter(lineOk).length;
  const freeSlot = (s) => (linesUsed(s) < s.res.lines ? s.ln.findIndex((L) => !L) : -1);
  function newLine(s, a, b) {
    if (s.over) return 'over';
    if (a === b || !s.st[a] || !s.st[b]) return 'bad';
    const li = freeSlot(s);
    if (li < 0) return 'noline';
    const why = edit(s, li, { st: [a, b], loop: 0 });
    if (why) return why;
    // ogni linea nuova ha subito una locomotiva (presa dalla linea che ne ha di più, se non ce ne sono di libere)
    if (freeTrains(s) <= 0) {
      let from = -1, most = 1;
      s.ln.forEach((L, i) => { const n = trainsOn(s, i).length; if (i !== li && n > most) { most = n; from = i; } });
      if (from >= 0) { const t = trainsOn(s, from).pop(); dropTrain(s, t); s.tr.splice(s.tr.indexOf(t), 1); }
    }
    if (freeTrains(s) > 0) placeTrain(s, li);
    return '';
  }
  // allunga la linea da un capo (end 0 = testa, 1 = coda); tornando sull'altro capo la linea si chiude ad anello
  function extend(s, li, end, id) {
    const L = s.ln[li];
    if (s.over) return 'over';
    if (!lineOk(L) || !s.st[id] || L.loop) return 'bad';
    const other = end ? L.st[0] : L.st[L.st.length - 1];
    if (id === other && L.st.length >= 3) return edit(s, li, { st: L.st.slice(), loop: 1 });
    if (L.st.includes(id)) return 'dup';
    return edit(s, li, { st: end ? L.st.concat(id) : [id].concat(L.st), loop: 0 });
  }
  // inserisce una stazione nel tratto k (tra st[k] e st[k+1], o tra l'ultima e la prima sugli anelli)
  function insert(s, li, k, id) {
    const L = s.ln[li];
    if (s.over) return 'over';
    if (!lineOk(L) || !s.st[id] || k < 0 || k >= segs(L).length) return 'bad';
    if (L.st.includes(id)) return 'dup';
    const st = L.st.slice();
    st.splice(k + 1, 0, id);
    return edit(s, li, { st, loop: L.loop });
  }
  function removeStation(s, li, id) {
    const L = s.ln[li];
    if (s.over) return 'over';
    if (!lineOk(L) || !L.st.includes(id)) return 'bad';
    const st = L.st.filter((x) => x !== id);
    return edit(s, li, { st, loop: L.loop && st.length >= 3 ? 1 : 0 });
  }
  function deleteLine(s, li) {
    if (!s.ln[li]) return 'bad';
    for (const t of trainsOn(s, li)) { dropTrain(s, t); s.tr.splice(s.tr.indexOf(t), 1); }
    s.ln[li] = null;
    s.rv++;
    assignTrains(s);
    return '';
  }
  // anteprima: quanti ponti costerebbe il tratto a → b (per la UI)
  const costOf = (s, a, b) => segCost(s, a, b);

  /* ---------- premi della settimana ---------- */
  function offer(s) {
    const P = geo(s);
    const wet = P.D.water.some((w) => GEO.COST[w.k] === 1);
    const pool = UPS.filter((u) => (u !== 'line' || s.res.lines < MAXL) && (u !== 'tk' || wet));
    const a = pool[Math.floor(rnd(s) * pool.length)];
    const rest = pool.filter((u) => u !== a);
    return [a, rest[Math.floor(rnd(s) * rest.length)]];
  }
  function choose(s, i) {
    if (!s.choice) return false;
    const u = s.choice[i];
    if (!u) return false;
    s.choice = null;
    s.pick.push(u);
    if (u === 'line') s.res.lines = Math.min(MAXL, s.res.lines + 1);
    else if (u === 'car') { s.res.cars++; assignCars(s); }
    else if (u === 'tk') s.res.tk += 2;
    else if (u === 'train') { s.res.trains++; assignTrains(s); }
    else if (u === 'hub') {
      // scambio: alla stazione più in difficoltà (o a quella con più linee)
      const nL = (i2) => s.ln.filter((L) => lineOk(L) && L.st.includes(i2)).length;
      let best = -1, bv = -1;
      s.st.forEach((o, k) => { if (o.hub) return; const v = o.tm * 10 + o.w.length + nL(k) * 0.5; if (v > bv) { bv = v; best = k; } });
      if (best >= 0) s.st[best].hub = 1;
    }
    return true;
  }

  /* ---------- un passo della simulazione ---------- */
  function boardStop(s, t, ev) {
    const L = s.ln[t.l], id = L.st[t.b], S = s.st[id], d = dist(s);
    const [na] = nxt(L, t.b, t.dir);
    const nId = L.st[na];
    let ops = 0, got = 0;
    // consegna e cambi
    const keep = [];
    for (const x of t.pax) {
      if (S.sh === x) { got++; ops++; continue; }
      const D = d[x];
      if (D && D[nId] < D[id]) keep.push(x);
      else if (D && D[id] < Infinity) { S.w.push(x); ops++; }
      else keep.push(x);
    }
    t.pax = keep;
    if (got) { s.score += got; s.moves = s.score; ev.push({ k: 'got', id, n: got }); }
    // salita
    const stay = [];
    for (const x of S.w) {
      const D = d[x];
      if (t.pax.length < cap(t) && D && D[nId] < D[id]) { t.pax.push(x); ops++; }
      else stay.push(x);
    }
    S.w = stay;
    t.dw = Math.max(0.35, ops * (S.hub ? 0.06 : 0.12));
    if (ops) ev.push({ k: 'stop', id });
  }
  function moveTrain(s, t, ev) {
    const L = s.ln[t.l];
    if (!lineOk(L)) return;
    if (t.dw > 0) { t.dw -= DT; return; }
    const p = trackPath(s, L, t.a, t.b), len = GEO.pathLen(p);
    const v = Math.min(VMAX, Math.sqrt(2 * ACC * t.u) + 0.5, Math.sqrt(2 * ACC * Math.max(0, len - t.u)) + 0.5);
    t.u += v * DT;
    if (t.u >= len) {
      t.u = 0;
      boardStop(s, t, ev);
      const [b, dir] = nxt(L, t.b, t.dir);
      t.a = t.b; t.b = b; t.dir = dir;
    }
  }
  function spawnPax(s, ev) {
    const M = meta(s), n = s.st.length;
    if (n < 2) return;
    const count = {};
    for (const o of s.st) count[o.sh] = (count[o.sh] || 0) + 1;
    const shapes = Object.keys(count).map(Number);
    const rate = (0.8 + 0.1 * (s.t / WEEK)) / M.px;          // all'inizio tranquillo, poi sempre più gente
    for (let i = 0; i < n; i++) {
      const S = s.st[i];
      if (s.t - S.born < 2) continue;
      if (rnd(s) >= rate * DT) continue;
      const opts = shapes.filter((x) => x !== S.sh);
      if (!opts.length) continue;
      const wt = opts.map((x) => (x >= 3 ? 1.6 : Math.min(3, count[x])));
      let r = rnd(s) * wt.reduce((a, b) => a + b, 0), k = 0;
      while (r >= wt[k] && k < opts.length - 1) { r -= wt[k]; k++; }
      S.w.push(opts[k]);
      s.made++;
    }
  }
  // n passi da DT; ritorna gli eventi per suoni e animazioni ({ k: 'got'|'stop'|'new'|'week'|'warn'|'over', … })
  function step(s, n = 1) {
    const ev = [];
    const M = meta(s);
    for (let k = 0; k < n; k++) {
      if (s.over || s.choice) break;
      s.t += DT;
      // stazioni nuove
      if (s.t >= s.nextSt) {
        const id = spawnStation(s);
        if (id >= 0) ev.push({ k: 'new', id });
        const every = M.sp * Math.max(0.55, 1.25 - 0.1 * (s.t / WEEK));
        s.nextSt = s.t + every * (0.75 + rnd(s) * 0.5);
      }
      spawnPax(s, ev);
      for (const t of s.tr) moveTrain(s, t, ev);
      // affollamento
      for (let i = 0; i < s.st.length; i++) {
        const S = s.st[i], c = S.hub ? HUB_CAP : CAP;
        if (S.w.length > c) {
          if (S.tm === 0) ev.push({ k: 'warn', id: i });
          S.tm += DT;
          if (S.tm >= OVER) { s.over = true; s.end = 'crowd'; s.overSt = i; ev.push({ k: 'over', id: i }); break; }
        } else S.tm = Math.max(0, S.tm - DT * 0.6);
      }
      if (s.over) break;
      // fine settimana: una locomotiva in regalo e un premio a scelta
      const wk = Math.floor(s.t / WEEK);
      if (wk > s.wk) {
        s.wk = wk;
        s.res.trains++;
        assignTrains(s);
        s.choice = offer(s);
        ev.push({ k: 'week', n: wk });
      }
    }
    s.t = Math.round(s.t * 1e6) / 1e6;
    return ev;
  }
  // finire la partita a piacere (dopo il primo traguardo): le fragoline restano
  function finish(s) { if (!s.over && s.score >= meta(s).goals[0]) { s.over = true; s.end = 'done'; return true; } return false; }

  /* ---------- stelle, progressi ---------- */
  const goals = (s) => meta(s).goals;
  const rate = (s) => goals(s).filter((g) => s.score >= g).length;
  // vittoria solo chiudendo la giornata con la bandierina: la folla finisce sempre la partita (le fragoline prese restano)
  const isWon = (s) => !!s && s.over && s.end === 'done' && s.score >= goals(s)[0];
  // musica e frasi: crescono con i passeggeri e con la pressione (la stazione più affollata)
  function progress(s) {
    if (!s) return 0;
    if (isWon(s)) return 1;
    const g = goals(s), crowd = s.st.reduce((m, o) => Math.max(m, o.tm / OVER), 0);
    return Math.max(0, Math.min(0.99, 0.6 * Math.min(1, s.score / g[2]) + 0.39 * crowd));
  }
  const day = (s) => Math.floor(s.t / DAY) % 7;
  const week = (s) => Math.floor(s.t / WEEK) + 1;
  // posizione di un treno sul disegno → [x, y, angolo]
  function trainPos(s, t) {
    const L = s.ln[t.l];
    if (!lineOk(L) || L.st[t.a] == null || L.st[t.b] == null) return [0, 0, 0];
    return GEO.pathAt(trackPath(s, L, t.a, t.b), t.u);
  }
  function restore(o) {
    if (!o || o.v !== 1 || !GEO.city(o.city) || !Array.isArray(o.st) || !Array.isArray(o.ln) || o.ln.length !== MAXL) return null;
    if (!GEO.prep(o.city)) return null;
    return o;
  }

  HH.metro = {
    DT, DAY, WEEK, CAP, HUB_CAP, OVER, MAXL, MAXCAR, TCAP, GAP, BASIC, UPS,
    newGame, step, restore, choose, finish, newLine, extend, insert, removeStation, deleteLine, costOf,
    dist, segs, segPath, trackPath, segCost, tkUsed, tkFree, lineOk, linesUsed, freeSlot, freeTrains, trainsOn, nxt, cap,
    rate, isWon, progress, goals, day, week, trainPos, R, rnd,
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
