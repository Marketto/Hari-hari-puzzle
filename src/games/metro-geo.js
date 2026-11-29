/* Hari Metro — geografia delle città (logica pura, niente DOM).
 * Ogni città è un file dati piccolo (src/games/metro-city-<id>.js, caricato in lazy load solo aprendo quella città) con
 * coordinate in "unità" di mappa (W × H, nord in alto, y verso il basso):
 *   W, H        misure della mappa · c [x, y] centro da cui cresce la città
 *   water       [{ k, p, w }] acqua: k = 'sea' | 'lake' | 'lagoon' (poligono p = [x0, y0, x1, y1, …]),
 *               'river' (linea p larga w; senza w è un poligono), 'canal' (linea p larga w: si attraversa GRATIS, come i Navigli o i canali)
 *   land        [{ p }] isole (poligoni che bucano l'acqua: Venezia, il Lido, Murano…)
 *   hills       [{ p, k }] colline e parchi (k = 'hill' | 'park'): niente stazioni, le linee ci passano sopra
 *   foot        poligono dove nascono le stazioni (impronta della città) · d [[nome, x, y]] quartieri (etichette)
 *   deco        [{ k, p, w }] solo disegno (es. l'isola del Danubio, un ponte famoso)
 * La logica usa una griglia fine (RES caselle per unità) calcolata una volta per città: classe 0 terra, 1 acqua che
 * costa un ponte/galleria, 2 canale gratis, 3 collina/parco. I disegni usano i poligoni veri.
 * HH.metroGeo: CITIES (elenco, parametri e traguardi), prep(id) (griglia in cache), crossings, octilinear path…
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const RES = 4;                 // caselle della griglia per unità (0,25 u)
  const COST = { sea: 1, lake: 1, lagoon: 1, river: 1, canal: 2 };

  /* ---------- elenco delle città ----------
   * ordine = ordine di sblocco (le prime 3 aperte; ogni città con almeno una fragolina apre la successiva).
   * g gruppo (it/eu) · goals passeggeri per le 3 fragoline · tk ponti/gallerie iniziali · sp secondi tra due stazioni
   * nuove (all'inizio) · px secondi tra due passeggeri per stazione (all'inizio) · sh forme speciali (3 stella,
   * 4 cuore, 5 goccia, 6 croce, 7 rombo) · gr crescita della città (unità al secondo) · r0 raggio iniziale */
  const C = (id, g, goals, tk, sp, px, sh, gr, r0) => ({ id, g, goals, tk, sp, px, sh, gr, r0, file: 'src/games/metro-city-' + id + '.js' });
  const CITIES = [
    C('roma', 'it', [180, 420, 800], 3, 16, 10, [3, 4], 0.026, 6),
    C('ostia', 'it', [200, 500, 950], 2, 17, 10.5, [4], 0.024, 6),
    C('milano', 'it', [200, 450, 800], 1, 16, 10, [3, 7], 0.026, 6),
    C('parigi', 'eu', [200, 450, 800], 3, 15.5, 9.5, [3, 4, 6], 0.027, 6),
    C('firenze', 'it', [200, 450, 800], 3, 16, 10, [4, 7], 0.024, 6),
    C('londra', 'eu', [200, 450, 800], 3, 15.5, 9.5, [3, 6, 7], 0.027, 6),
    C('bologna', 'it', [180, 400, 750], 1, 15.5, 9.5, [4, 5], 0.026, 6),
    C('berlino', 'eu', [200, 450, 800], 3, 15, 9.5, [3, 5, 7], 0.027, 6),
    C('torino', 'it', [180, 400, 750], 3, 15.5, 9.5, [3, 5], 0.025, 6),
    C('madrid', 'eu', [200, 450, 800], 1, 15, 9, [3, 4, 7], 0.027, 6),
    C('napoli', 'it', [200, 450, 800], 2, 15, 9.5, [4, 5, 6], 0.025, 6),
    C('barcellona', 'eu', [180, 400, 750], 2, 15, 9, [3, 4, 5], 0.026, 6),
    C('genova', 'it', [180, 400, 750], 3, 15.5, 9.5, [5, 6], 0.025, 5.5),
    C('amsterdam', 'eu', [200, 450, 800], 4, 15, 9, [3, 5, 6], 0.025, 6),
    C('palermo', 'it', [180, 400, 750], 2, 15, 9, [4, 7], 0.025, 6),
    C('vienna', 'eu', [200, 450, 800], 3, 14.5, 9, [3, 4, 5, 7], 0.026, 6),
    C('praga', 'eu', [180, 400, 750], 4, 14.5, 9, [3, 4, 6], 0.025, 6),
    C('lisbona', 'eu', [200, 450, 800], 2, 14.5, 9, [4, 5, 7], 0.025, 6),
    C('atene', 'eu', [180, 400, 750], 1, 14, 8.5, [3, 4, 5, 6], 0.026, 6),
    C('venezia', 'it', [250, 600, 1000], 6, 15, 8, [3, 4, 5, 6, 7], 0.024, 6),
  ];
  const START_OPEN = 3;
  const city = (id) => CITIES.find((c) => c.id === id) || null;
  // città aperte: le prime 3 più una per ogni città con almeno una fragolina (stars = { id: fragoline })
  function unlocked(stars) {
    const won = CITIES.filter((c) => (stars && stars[c.id]) > 0).length;
    return CITIES.slice(0, Math.min(CITIES.length, START_OPEN + won)).map((c) => c.id);
  }

  /* ---------- geometria ---------- */
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, n = p.length / 2, j = n - 1; i < n; j = i++) {
      const xi = p[2 * i], yi = p[2 * i + 1], xj = p[2 * j], yj = p[2 * j + 1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function segDist2(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const qx = ax + t * dx - px, qy = ay + t * dy - py;
    return qx * qx + qy * qy;
  }
  function lineDist2(p, x, y) {
    let best = Infinity;
    for (let i = 0; i + 3 < p.length; i += 2) best = Math.min(best, segDist2(x, y, p[i], p[i + 1], p[i + 2], p[i + 3]));
    return best;
  }
  function bbox(p, pad) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
    return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
  }

  /* ---------- griglia della città (una volta sola) ---------- */
  const PREP = new Map();
  function prep(id) {
    if (PREP.has(id)) return PREP.get(id);
    const D = HH.metroCities && HH.metroCities[id];
    if (!D) return null;
    const gw = Math.ceil(D.W * RES), gh = Math.ceil(D.H * RES);
    const cls = new Uint8Array(gw * gh);
    const paint = (shape, v, isLine, w, only) => {
      const bb = bbox(shape, isLine ? w / 2 + 0.2 : 0);
      const cx0 = Math.max(0, Math.floor(bb[0] * RES)), cy0 = Math.max(0, Math.floor(bb[1] * RES));
      const cx1 = Math.min(gw - 1, Math.ceil(bb[2] * RES)), cy1 = Math.min(gh - 1, Math.ceil(bb[3] * RES));
      // linee: una casella conta se una sua parte qualsiasi è nell'acqua (mezza diagonale in più), niente buchi
      const rr = w / 2 + 0.71 / RES, r2 = rr * rr;
      for (let cy = cy0; cy <= cy1; cy++) {
        const y = (cy + 0.5) / RES;
        for (let cx = cx0; cx <= cx1; cx++) {
          const x = (cx + 0.5) / RES, i = cy * gw + cx;
          if (only && !only(cls[i])) continue;
          if (isLine ? lineDist2(shape, x, y) <= r2 : inPoly(shape, x, y)) cls[i] = v;
        }
      }
    };
    // ordine: colline/parchi, acqua costosa a poligono (mare, laghi, lagune), isole, fiumi, canali (gratis) sopra la terra
    for (const h of D.hills || []) paint(h.p, 3, false, 0);
    for (const w of D.water || []) if (COST[w.k] === 1 && !w.w) paint(w.p, 1, false, 0);
    for (const l of D.land || []) paint(l.p, 0, false, 0, (c) => c === 1);
    // fiumi dopo le isole: il Canal Grande scorre DENTRO Venezia
    for (const w of D.water || []) if (COST[w.k] === 1 && w.w) paint(w.p, 1, true, w.w);
    for (const w of D.water || []) if (COST[w.k] === 2) paint(w.p, 2, !!w.w, w.w || 0, (c) => c !== 1);
    const foot = D.foot || [1, 1, D.W - 1, 1, D.W - 1, D.H - 1, 1, D.H - 1];
    const P = { id, D, W: D.W, H: D.H, gw, gh, cls, foot, names: (D.d || []).map((d) => ({ n: d[0], x: d[1], y: d[2] })) };
    PREP.set(id, P);
    return P;
  }
  // classe del punto (fuori mappa = 3, niente stazioni)
  function at(P, x, y) {
    const cx = Math.floor(x * RES), cy = Math.floor(y * RES);
    if (cx < 0 || cy < 0 || cx >= P.gw || cy >= P.gh) return 3;
    return P.cls[cy * P.gw + cx];
  }
  // la stazione può nascere qui? terra (anche tutto intorno, raggio rr), dentro l'impronta e lontano dal bordo
  function canStation(P, x, y, rr = 0.55) {
    if (x < 1.2 || y < 1.2 || x > P.W - 1.2 || y > P.H - 1.2) return false;
    if (!inPoly(P.foot, x, y)) return false;
    if (at(P, x, y) !== 0) return false;
    for (const q of [rr * 0.5, rr]) for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      if (at(P, x + Math.cos(a) * q, y + Math.sin(a) * q) !== 0) return false;
    }
    return true;
  }

  /* ---------- tracciato ottilineo tra due stazioni (diagonale a 45° poi dritto, come una mappa della metro) ---------- */
  function path(ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, adx = Math.abs(dx), ady = Math.abs(dy);
    const m = Math.min(adx, ady);
    if (m < 0.05 || Math.abs(adx - ady) < 0.05) return [ax, ay, bx, by];
    const mx = ax + Math.sign(dx) * m, my = ay + Math.sign(dy) * m;
    return [ax, ay, mx, my, bx, by];
  }
  function pathLen(p) { let L = 0; for (let i = 0; i + 3 < p.length; i += 2) L += Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]); return L; }
  // punto a distanza d lungo il tracciato → [x, y, angolo]
  function pathAt(p, d) {
    for (let i = 0; i + 3 < p.length; i += 2) {
      const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]);
      if (d <= L || i + 4 >= p.length) {
        const t = L ? Math.max(0, Math.min(1, d / L)) : 0;
        return [p[i] + (p[i + 2] - p[i]) * t, p[i + 1] + (p[i + 3] - p[i + 1]) * t, Math.atan2(p[i + 3] - p[i + 1], p[i + 2] - p[i])];
      }
      d -= L;
    }
    return [p[0], p[1], 0];
  }
  // quante volte il tracciato entra in acqua che costa (ogni tratto d'acqua = un ponte o una galleria)
  function crossings(P, p) {
    let n = 0, wet = false;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const L = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), steps = Math.max(1, Math.ceil(L / 0.1));
      for (let k = i ? 1 : 0; k <= steps; k++) {
        const t = k / steps, c = at(P, p[i] + (p[i + 2] - p[i]) * t, p[i + 1] + (p[i + 3] - p[i + 1]) * t) === 1;
        if (c && !wet) n++;
        wet = c;
      }
    }
    return n;
  }

  HH.metroGeo = { RES, COST, CITIES, START_OPEN, city, unlocked, inPoly, lineDist2, prep, at, canStation, path, pathLen, pathAt, crossings };
})(typeof globalThis !== 'undefined' ? globalThis : window);
