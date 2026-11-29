// Bot di Hari Metro: gioca con le stesse azioni del giocatore (newLine, extend, insert, choose) e vede solo quello che
// vede il giocatore (stazioni, forme, passeggeri in attesa, linee, ponti rimasti). Serve a provare che ogni città è
// giocabile fino alla prima fragolina (tests/metro.test.mjs) e per il benchmark (tools/selftest.mjs).
export function metroBot(HH) {
  const M = HH.metro;
  const d = (s, a, b) => Math.hypot(s.st[a].x - s.st[b].x, s.st[a].y - s.st[b].y);
  const onLine = (s, id) => s.ln.some((L) => L && L.st.includes(id));
  const PRI = ['car', 'train', 'line', 'hub', 'tk'];

  function pickUp(s) {
    const lonely = s.st.some((o, i) => !onLine(s, i));
    // ponti se una stazione è rimasta sola oltre l'acqua; una linea in più se sono tutte in uso
    let pri = M.linesUsed(s) >= s.res.lines ? ['line', ...PRI.filter((u) => u !== 'line')] : PRI;
    if (lonely && M.tkFree(s) <= 0) pri = ['tk', ...pri.filter((u) => u !== 'tk')];
    const best = s.choice.map((u, i) => [pri.indexOf(u), i]).sort((p, q) => p[0] - q[0])[0];
    M.choose(s, best[1]);
  }
  // collega una stazione sola alla rete con la mossa meno costosa (allunga, inserisci, linea nuova)
  function attach(s, id) {
    const opts = [];
    const tkPen = (a, b) => M.costOf(s, a, b) * 5;
    s.ln.forEach((L, li) => {
      if (!M.lineOk(L)) return;
      const n = L.st.length, k = 1 + n * 0.1;
      if (!L.loop) {
        opts.push({ c: (d(s, L.st[0], id) + tkPen(L.st[0], id)) * k, f: () => M.extend(s, li, 0, id) });
        opts.push({ c: (d(s, L.st[n - 1], id) + tkPen(L.st[n - 1], id)) * k, f: () => M.extend(s, li, 1, id) });
      }
      M.segs(L).forEach(([a, b], j) => {
        const c = d(s, a, id) + d(s, id, b) - d(s, a, b) + tkPen(a, id) + tkPen(id, b) - tkPen(a, b);
        opts.push({ c: c * k + 0.6, f: () => M.insert(s, li, j, id) });
      });
    });
    if (M.freeSlot(s) >= 0) {
      const near = s.st.map((o, j) => j).filter((j) => j !== id && s.st[j].sh !== s.st[id].sh).sort((a, b) => d(s, a, id) - d(s, b, id))[0];
      if (near != null) opts.push({ c: d(s, near, id) + tkPen(near, id) + (M.linesUsed(s) ? 5 : 0), f: () => M.newLine(s, near, id) });
    }
    opts.sort((p, q) => p.c - q.c);
    for (const o of opts) if (o.f() === '') return true;
    return false;
  }
  // linea nuova per scaricare la stazione più affollata verso la forma che i suoi passeggeri vogliono
  function relieve(s) {
    if (M.freeSlot(s) < 0) return;
    const crowd = s.st.map((o, i) => i).filter((i) => onLine(s, i)).sort((a, b) => s.st[b].w.length - s.st[a].w.length)[0];
    if (crowd == null || s.st[crowd].w.length < 3) return;
    const want = {};
    for (const x of s.st[crowd].w) want[x] = (want[x] || 0) + 1;
    const sh = +Object.keys(want).sort((a, b) => want[b] - want[a])[0];
    const adj = new Set();
    for (const L of s.ln) if (M.lineOk(L)) for (const [a, b] of M.segs(L)) { if (a === crowd) adj.add(b); if (b === crowd) adj.add(a); }
    // prima le stazioni non ancora collegate direttamente; altrimenti una navetta anche su un tratto che c'è già
    const cand = s.st.map((o, i) => i).filter((i) => s.st[i].sh === sh && i !== crowd).sort((a, b) => (adj.has(a) - adj.has(b)) * 1e3 + d(s, a, crowd) - d(s, b, crowd));
    for (const t of cand.slice(0, 3)) if (M.newLine(s, crowd, t) === '') return;
  }
  function act(s) {
    if (s.over) return;
    if (s.choice) pickUp(s);
    s.st.forEach((o, i) => { if (!onLine(s, i)) attach(s, i); });
    relieve(s);
  }
  // partita intera (fino alla fine o a maxT secondi di gioco): il bot guarda la mappa ogni secondo
  function play(s, maxT = 3000, until = Infinity) {
    const every = Math.round(1 / M.DT);
    while (!s.over && s.t < maxT && s.score < until) { act(s); M.step(s, every); if (s.choice) act(s); }
    return s;
  }
  return { act, play, attach };
}
