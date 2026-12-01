/* Hari Metro — disegno della città su canvas 2D (un fotogramma). Nessun colore qui: C = token --mt-* letti dalla UI.
 * V = vista { k pixel per unità, ox, oy (pixel del punto 0,0 della mappa), W, H }, in pixel CSS (il canvas è già scalato
 * per il devicePixelRatio). Livelli: fondo, colline/parchi, acqua, linee (tratti condivisi affiancati), treni,
 * stazioni con faccine e passeggeri in attesa, maniglie delle linee, anteprima del trascinamento.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const A = HH.metroArt, M = HH.metro, GEO = HH.metroGeo;
  const TAU = Math.PI * 2;
  // trattini per i daltonici: ogni linea ha anche un suo disegno (oltre al numero sulla maniglia)
  const DASH = [[], [0.1, 2.2], [3, 2.2], [0.1, 1.4, 0.1, 3], [5, 1.6, 0.1, 1.6], [1.4, 1.4], [6, 3]];

  function poly(g, V, p, close) {
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) { const x = V.ox + p[i] * V.k, y = V.oy + p[i + 1] * V.k; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    if (close) g.closePath();
  }

  /* ---------- fondo: terra, città, colline, acqua ---------- */
  function ground(g, V, D, C) {
    g.fillStyle = C.bg; g.fillRect(0, 0, V.W, V.H);
    g.fillStyle = C.land; g.fillRect(V.ox, V.oy, D.W * V.k, D.H * V.k);
    if (D.foot) { poly(g, V, D.foot, true); g.fillStyle = C['land-2']; g.fill(); }
    for (const h of D.hills || []) { poly(g, V, h.p, true); g.fillStyle = h.k === 'hill' ? C.hill : C.park; g.fill(); }
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const w of D.water) if (!w.w) { poly(g, V, w.p, true); g.fillStyle = w.k === 'canal' ? C.canal : C.water; g.fill(); }
    for (const l of D.land || []) { poly(g, V, l.p, true); g.fillStyle = C['land-2']; g.fill(); g.strokeStyle = C.shore; g.lineWidth = 1.5; g.stroke(); }
    for (const w of D.water) if (w.w) { poly(g, V, w.p, false); g.strokeStyle = w.k === 'canal' ? C.canal : C.water; g.lineWidth = Math.max(2, w.w * V.k); g.stroke(); }
    for (const d of D.deco || []) { poly(g, V, d.p, false); g.strokeStyle = d.k === 'bridge' ? C.bridge : C.land; g.lineWidth = Math.max(1.5, d.w * V.k); g.stroke(); }
    // bordo della mappa
    g.strokeStyle = C.shore; g.lineWidth = 1; g.strokeRect(V.ox, V.oy, D.W * V.k, D.H * V.k);
  }

  /* ---------- linee ---------- */
  // spostamento laterale di un tracciato (tratti condivisi da più linee affiancati)
  function offset(p, d) {
    if (!d) return p;
    const n = p.length / 2, out = [];
    const nor = (i) => { const dx = p[2 * i + 2] - p[2 * i], dy = p[2 * i + 3] - p[2 * i + 1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
    for (let i = 0; i < n; i++) {
      let nx, ny;
      if (i === 0) [nx, ny] = nor(0);
      else if (i === n - 1) [nx, ny] = nor(n - 2);
      else { const a = nor(i - 1), b = nor(i); nx = a[0] + b[0]; ny = a[1] + b[1]; const L = Math.hypot(nx, ny) || 1; const c = (nx / L) * a[0] + (ny / L) * a[1]; nx = nx / L / Math.max(0.5, c); ny = ny / L / Math.max(0.5, c); }
      out.push(p[2 * i] + nx * d, p[2 * i + 1] + ny * d);
    }
    return out;
  }
  // tracciati di tutte le linee con gli spostamenti per i tratti condivisi → [{ li, a, b, p }]
  function shares(s) {
    const share = new Map();
    s.ln.forEach((L, li) => { if (M.lineOk(L)) for (const [a, b] of M.segs(L)) { const k = a < b ? a + '-' + b : b + '-' + a; if (!share.has(k)) share.set(k, []); share.get(k).push(li); } });
    return share;
  }
  // spostamento laterale del tratto a→b (nell'ordine della linea li)
  function shift(share, li, a, b) {
    const who = share.get(a < b ? a + '-' + b : b + '-' + a) || [li], i = Math.max(0, who.indexOf(li));
    return (i - (who.length - 1) / 2) * 0.36 * (a < b ? 1 : -1);
  }
  function lineGeom(s) {
    const share = shares(s), out = [];
    s.ln.forEach((L, li) => {
      if (!M.lineOk(L)) return;
      for (const [a, b] of M.segs(L)) {
        out.push({ li, a, b, p: offset(M.segPath(s, a, b), shift(share, li, a, b)) });
      }
    });
    return out;
  }
  // maniglie ai capi delle linee: dove sono e dove puntano
  function handles(s) {
    const out = [];
    s.ln.forEach((L, li) => {
      if (!M.lineOk(L) || L.loop) return;
      for (const end of [0, 1]) {
        const id = end ? L.st[L.st.length - 1] : L.st[0], prev = end ? L.st[L.st.length - 2] : L.st[1];
        const A1 = s.st[id], B1 = s.st[prev];
        let dx = A1.x - B1.x, dy = A1.y - B1.y;
        const n = Math.hypot(dx, dy) || 1;
        dx /= n; dy /= n;
        // la maniglia esce nella direzione ottilinea più vicina, scostata se un'altra linea finisce lì
        const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
        const same = out.filter((h) => h.id === id).length;
        const a2 = ang + same * (Math.PI / 4);
        out.push({ li, end, id, x: A1.x + Math.cos(a2) * 1.25, y: A1.y + Math.sin(a2) * 1.25, a: a2 });
      }
    });
    return out;
  }
  function drawLines(g, V, s, C, geom, sel, cvd) {
    const w = Math.max(4, 0.3 * V.k);
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (sel >= 0) for (const q of geom) if (q.li === sel) { poly(g, V, q.p, false); g.strokeStyle = C.glow; g.lineWidth = w * 2.4; g.stroke(); }
    for (const q of geom) { poly(g, V, q.p, false); g.strokeStyle = C['l' + (q.li + 1)]; g.lineWidth = w; g.stroke(); }
    if (cvd) {
      for (const q of geom) {
        if (!DASH[q.li].length) continue;
        poly(g, V, q.p, false); g.setLineDash(DASH[q.li].map((v) => v * w)); g.strokeStyle = C.pattern; g.lineWidth = w * 0.34; g.stroke();
      }
      g.setLineDash([]);
    }
  }
  function drawHandles(g, V, s, C, hs) {
    const w = Math.max(4, 0.3 * V.k), r = Math.max(8, 0.34 * V.k);
    g.lineCap = 'round';
    for (const h of hs) {
      const S = s.st[h.id], x0 = V.ox + S.x * V.k, y0 = V.oy + S.y * V.k, x1 = V.ox + h.x * V.k, y1 = V.oy + h.y * V.k;
      g.strokeStyle = C['l' + (h.li + 1)]; g.lineWidth = w;
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      // tappo tondo col numero della linea (si legge anche senza colori)
      g.beginPath(); g.arc(x1, y1, r, 0, TAU); g.fillStyle = C['l' + (h.li + 1)]; g.fill(); g.lineWidth = 2; g.strokeStyle = C.ink; g.stroke();
      g.fillStyle = C.num; g.font = `800 ${Math.round(r * 1.15)}px ${C.font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(h.li + 1), x1, y1 + 0.5);
    }
  }

  /* ---------- treni ---------- */
  function drawTrains(g, V, s, C) {
    const len = Math.max(21, 1.25 * V.k), wid = Math.max(12, 0.62 * V.k), pr = Math.max(2.2, wid * 0.17);
    const share = shares(s);
    for (const t of s.tr) {
      const L = s.ln[t.l];
      if (!M.lineOk(L) || L.st[t.a] == null || L.st[t.b] == null) continue;
      // sullo stesso tracciato disegnato, anche quando il tratto è condiviso e la linea è affiancata
      const n = L.st.length, fwd = t.b === t.a + 1 || (L.loop && t.a === n - 1 && t.b === 0);
      const sa = L.st[fwd ? t.a : t.b], sb = L.st[fwd ? t.b : t.a], d = shift(share, t.l, sa, sb);
      const p0 = M.trackPath(s, L, t.a, t.b), p = offset(p0, fwd ? d : -d), l0 = GEO.pathLen(p0) || 1;
      const [x, y, a] = GEO.pathAt(p, (t.u / l0) * GEO.pathLen(p));
      const dir = a, cx = V.ox + x * V.k, cy = V.oy + y * V.k;
      g.save(); g.translate(cx, cy); g.rotate(dir);
      const cars = 1 + t.car, tot = cars * len + (cars - 1) * 3;
      for (let c = 0; c < cars; c++) {
        const x0 = tot / 2 - (c + 1) * len - c * 3;
        g.beginPath(); g.roundRect ? g.roundRect(x0, -wid / 2, len, wid, wid * 0.42) : g.rect(x0, -wid / 2, len, wid);
        g.fillStyle = C['l' + (t.l + 1)]; g.fill(); g.lineWidth = 3.4; g.strokeStyle = C.station; g.stroke(); g.lineWidth = 1.6; g.strokeStyle = C.ink; g.stroke();
        // passeggeri a bordo (al massimo 6 per vagone)
        const pax = t.pax.slice(c * M.TCAP, c * M.TCAP + M.TCAP);
        pax.forEach((sh, i) => { A.shape(g, sh, x0 + len * (0.2 + (i % 3) * 0.27), (i < 3 ? -1 : 1) * wid * 0.2, pr); g.fillStyle = C.face; g.fill(); });
      }
      // faccina davanti (nel verso di marcia)
      const fx = tot / 2 - 2.2, e = Math.max(1.1, wid * 0.09);
      g.fillStyle = C.ink;
      g.beginPath(); g.arc(fx - e, -wid * 0.18, e, 0, TAU); g.arc(fx - e, wid * 0.18, e, 0, TAU); g.fill();
      g.restore();
    }
  }

  /* ---------- stazioni ---------- */
  function drawStations(g, V, s, C, now, onSel, names) {
    const r = Math.max(8, 0.48 * V.k), pr = Math.max(2.6, 0.16 * V.k), lab = V.k >= 15;
    g.lineJoin = 'round';
    s.st.forEach((S, i) => {
      const x = V.ox + S.x * V.k, y = V.oy + S.y * V.k;
      const age = s.t - S.born, pop = age < 0.6 ? 0.4 + 0.6 * Math.sin((age / 0.6) * Math.PI * 0.5) + 0.15 * Math.sin((age / 0.6) * Math.PI) : 1;
      const R1 = r * pop;
      // anello dell'affollamento (si riempie: quando è pieno la partita finisce)
      if (S.tm > 0) {
        const f = Math.min(1, S.tm / M.OVER), pulse = 1 + 0.06 * Math.sin(now / 140);
        g.beginPath(); g.arc(x, y, R1 * 2.1 * pulse, 0, TAU); g.fillStyle = C.warnbg; g.fill();
        g.beginPath(); g.arc(x, y, R1 * 1.75, -Math.PI / 2, -Math.PI / 2 + f * TAU); g.strokeStyle = C.warn; g.lineWidth = Math.max(3, R1 * 0.42); g.lineCap = 'round'; g.stroke();
      }
      if (S.hub) { A.shape(g, S.sh, x, y, R1 * 1.45); g.fillStyle = C.station; g.fill(); g.lineWidth = 2.4; g.strokeStyle = C.ink; g.stroke(); }
      A.shape(g, S.sh, x, y, R1);
      g.fillStyle = onSel && onSel(i) ? C.selst : C.station; g.fill(); g.lineWidth = Math.max(2, R1 * 0.26); g.strokeStyle = C.ink; g.stroke();
      // faccina: occhi e bocca (preoccupata quando si affolla)
      if (R1 >= 7) {
        const e = Math.max(0.9, R1 * 0.11), ey = y + (S.sh === 1 ? R1 * 0.18 : S.sh === 4 ? -R1 * 0.05 : 0) - R1 * 0.08, ex = R1 * 0.3;
        g.fillStyle = C.ink;
        g.beginPath(); g.arc(x - ex, ey, e, 0, TAU); g.arc(x + ex, ey, e, 0, TAU); g.fill();
        g.lineWidth = Math.max(1, R1 * 0.09); g.strokeStyle = C.ink; g.lineCap = 'round';
        g.beginPath();
        if (S.tm > 0) { g.moveTo(x - R1 * 0.2, ey + R1 * 0.36); g.quadraticCurveTo(x, ey + R1 * 0.2, x + R1 * 0.2, ey + R1 * 0.36); }
        else g.arc(x, ey + R1 * 0.14, R1 * 0.17, 0.2 * Math.PI, 0.8 * Math.PI);
        g.stroke();
        g.fillStyle = C.blush; g.beginPath(); g.arc(x - ex * 1.55, ey + R1 * 0.22, e * 1.2, 0, TAU); g.arc(x + ex * 1.55, ey + R1 * 0.22, e * 1.2, 0, TAU); g.fill();
      }
      // passeggeri in attesa: file da 6 accanto alla stazione
      const n = S.w.length;
      for (let k = 0; k < Math.min(n, 18); k++) {
        A.shape(g, S.w[k], x + R1 + pr * 1.8 + (k % 6) * pr * 2.5, y - R1 * 0.55 + Math.floor(k / 6) * pr * 2.6, pr);
        g.fillStyle = C.pax; g.fill();
      }
      if (n > 18) { g.fillStyle = C.pax; g.font = `800 ${Math.round(pr * 3)}px ${C.font}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('+' + (n - 18), x + R1 + pr * 1.8 + 6 * pr * 2.5, y + R1 * 0.4); }
      if (lab && S.nm >= 0 && names) {
        g.font = `700 ${Math.round(Math.min(12, V.k * 0.42))}px ${C.font}`; g.textAlign = 'center'; g.textBaseline = 'top';
        const tx = names[S.nm];
        g.lineWidth = 3; g.strokeStyle = C.labelbg; g.strokeText(tx, x, y + R1 * 1.35); g.fillStyle = C.label; g.fillText(tx, x, y + R1 * 1.35);
      }
    });
  }

  /* ---------- anteprima del trascinamento ---------- */
  function drawDrag(g, V, s, C, drag) {
    if (!drag || !drag.fx) return;
    const w = Math.max(4, 0.3 * V.k);
    g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([w * 1.2, w * 0.9]);
    g.strokeStyle = drag.bad ? C.warn : C['l' + (drag.li + 1)]; g.lineWidth = w;
    (drag.from || []).forEach((id, i) => {
      const S = s.st[id], fx = (drag.fx - V.ox) / V.k, fy = (drag.fy - V.oy) / V.k;
      // stessa piega che avrà il tratto costruito (nell'ordine della linea)
      const rev = (drag.mode === 'ext' && drag.end === 0) || (drag.mode === 'mid' && i === 1);
      const p = rev ? GEO.path(fx, fy, S.x, S.y) : GEO.path(S.x, S.y, fx, fy);
      poly(g, V, p, false); g.stroke();
    });
    g.setLineDash([]);
  }

  function frame(g, V, s, D, C, o) {
    ground(g, V, D, C);
    const geom = lineGeom(s), hs = handles(s);
    drawLines(g, V, s, C, geom, o.sel, o.cvd);
    drawHandles(g, V, s, C, hs);
    drawTrains(g, V, s, C);
    drawDrag(g, V, s, C, o.drag);
    drawStations(g, V, s, C, o.now, o.onSel, o.names);
    return { geom, hs };
  }

  HH.metroDraw = { frame, lineGeom, handles, ground, poly };
})(typeof globalThis !== 'undefined' ? globalThis : window);
