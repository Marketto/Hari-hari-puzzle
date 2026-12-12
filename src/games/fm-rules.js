/* Hari Calcio Manager — regole del motore di partita che stanno fuori da fm-match.js (per tenere i file corti):
 * palle inattive (calcio d'inizio, rimessa laterale, angolo, rinvio, punizione) e giocatore umano del modo "Gioca"
 * (levetta, passaggio, tiro caricato, scivolata, cambio del giocatore attivo, after-touch per l'effetto).
 * Logica pura e deterministica come fm-match.js, che deve essere caricato prima (usa HH.fmMatch.X).
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const M = HH.fmMatch, X = M.X;
  const { WID, GW, DT } = M;
  const { R, ev, kick, shoot, decide, bestPass, passTo, passV, openness, depth, xAt, goalX, slotPos, shapePos, clamp, hyp } = X;
  const P2 = [0, 0];
  /* ---------- giocatore umano (modo "Gioca") ---------- */
  // input: { mx, my (-1..1), a (passaggio, tenuto), b (tiro/scivolata, tenuto), sw: { dx, dy, p } gesto }
  function human(m, i, inp) {
    const p = m.pl[i], b = m.b;
    inp = inp || {};
    const mx = inp.mx || 0, my = inp.my || 0, mag = hyp(mx, my);
    p.tx = p.x + mx * 6; p.ty = p.y + my * 6; p.run = clamp(mag, 0, 1);
    const has = b.own === i;
    const dirx = mag > 0.2 ? mx / mag : p.fx, diry = mag > 0.2 ? my / mag : p.fy;
    const A = !!inp.a, B = !!inp.b, wasA = m.lastIn[0], wasB = m.lastIn[1];
    if (A) m.hold[0] += DT;
    if (B) m.hold[1] += DT;
    if (inp.sw && has) { humanShot(m, i, inp.sw.dx, inp.sw.dy, clamp(inp.sw.p, 0, 1)); }
    else if (wasA && !A) {
      if (has) {
        const [j] = bestPass(m, i, [dirx, diry]);
        if (j >= 0) passTo(m, i, j, 0.3);
        else kick(m, i, b.x + dirx * 14, b.y + diry * 14, passV(14), m.hold[0] > 0.35 ? 5 : 0, 0, 0.5);
        m.at = 0.5;
      } else switchActive(m, true);
    } else if (wasB && !B) {
      if (has) humanShot(m, i, dirx, diry, clamp(m.hold[1] / 0.7, 0, 1));
      else if (p.a !== 'slide') {
        p.a = 'slide'; p.at = 0.45; p.vx = dirx * 8.5; p.vy = diry * 8.5; p.sl = 2;
      }
    }
    if (!A) m.hold[0] = 0;
    if (!B) m.hold[1] = 0;
    m.lastIn[0] = A; m.lastIn[1] = B;
  }
  function humanShot(m, i, dx, dy, power) {
    const p = m.pl[i], T = m.tm[p.t], b = m.b, gx = goalX(m, p.t);
    const L = hyp(dx, dy) || 1;
    dx /= L; dy /= L;
    const v = 13 + power * 18, vz = 0.6 + power * 4.5;
    // verso la porta (entro ~30°): mira tra i pali nella direzione scelta
    const tg = (gx - b.x) * T.dir;
    if (dx * T.dir > 0.75 && tg < 40) {
      const ty = b.y + dy / Math.max(0.2, Math.abs(dx)) * Math.abs(gx - b.x);
      kick(m, i, gx + T.dir * 2, clamp(ty, WID / 2 - GW - 2, WID / 2 + GW + 2), v, vz, 0, (1 - p.sho / 100) * 1.6);
      m.shots[p.t]++;
      ev(m, 'shot', { p: i });
    } else kick(m, i, b.x + dx * 30, b.y + dy * 30, v, vz, 0, 0.6);
    m.at = 0.55;
  }
  // after-touch: subito dopo il calcio la levetta di traverso dà l'effetto, avanti/indietro abbassa o alza
  function afterTouch(m, inp) {
    const b = m.b;
    if (m.at <= 0 || b.own >= 0 || !inp) return;
    m.at -= DT;
    const s = hyp(b.vx, b.vy);
    if (s < 4) return;
    const ux = b.vx / s, uy = b.vy / s, mx = inp.mx || 0, my = inp.my || 0;
    const side = -uy * mx + ux * my, along = ux * mx + uy * my;
    b.sp = clamp(b.sp + side * 5 * DT * 6, -4, 4);
    if (b.vz > -1) b.vz = clamp(b.vz - along * 9 * DT, -2, 11);
  }
  // giocatore attivo: chi ha la palla, altrimenti il più vicino alla palla (con isteresi)
  function switchActive(m, force) {
    const b = m.b, t = m.hum;
    if (t < 0) return;
    if (b.own >= 0 && m.pl[b.own].t === t) { m.act = b.own; return; }
    if (m.rc >= 0 && m.pl[m.rc].t === t && !force) { m.act = m.rc; return; }
    let best = -1, bd = 1e9, cur = 1e9;
    for (let i = 0; i < m.pl.length; i++) {
      const p = m.pl[i];
      if (p.t !== t || p.off || p.s === 0) continue;
      const d = (p.x - b.x) ** 2 + (p.y - b.y) ** 2;
      if (i === m.act) cur = d;
      if (force && i === m.act) continue;
      if (d < bd) { bd = d; best = i; }
    }
    if (best >= 0 && (force || m.act < 0 || Math.sqrt(bd) < Math.sqrt(cur) - 2.5)) m.act = best;
  }


  // set piece: chi batte va sul pallone, gli avversari a 9 m; poi calcia
  function doSet(m) {
    const S = m.set, b = m.b;
    for (const p of m.pl) {
      if (p.off) continue;
      if (S.k === 'ko') { slotPos(m, p, P2); P2[0] = xAt(m, p.t, clamp(depth(m, p.t, P2[0]) * 0.92, 0.02, 0.47)); }
      else shapePos(m, p, P2);
      p.tx = P2[0]; p.ty = P2[1]; p.run = 0.7;
      if (p.t !== S.t && S.k !== 'gk') {
        const dx = p.tx - S.x, dy = p.ty - S.y, d = hyp(dx, dy);
        if (d < 9.2) { const k = 9.2 / (d || 1); p.tx = S.x + dx * k; p.ty = S.y + dy * k; }
      }
      if (S.k === 'corner' && p.t === S.t && p.r >= 1 && p.s) {
        // in area per il cross
        const gx = goalX(m, S.t);
        if (p.r >= 2 || p.s % 2) { p.tx = gx - m.tm[S.t].dir * (6 + (p.s % 4) * 2.5); p.ty = WID / 2 + ((p.s % 3) - 1) * 5; }
      }
    }
    const tk = m.pl[S.tk];
    if (!tk || tk.off) { S.tk = m.pl.findIndex((p) => p.t === S.t && !p.off); return; }
    const bx = S.x - m.tm[S.t].dir * 0.6 * (S.k === 'throw' ? 0 : 1), by = S.y + (S.k === 'throw' ? (S.y < 1 ? -0.3 : 0.3) : 0);
    tk.tx = bx; tk.ty = by; tk.run = 1;
    S.w -= DT;
    b.x = S.x; b.y = S.y; b.z = 0; b.vx = b.vy = b.vz = 0;
    if (S.w > 0 || hyp(tk.x - bx, tk.y - by) > 0.8) return;
    // esecuzione
    m.ph = 'play';
    const i = S.tk, T = m.tm[S.t];
    tk.x = bx; tk.y = by;
    if (S.k === 'ko') {
      const [j] = bestPass(m, i);
      if (j >= 0) passTo(m, i, j); else kick(m, i, b.x - T.dir * 10, b.y, 10, 0, 0, 1);
    } else if (S.k === 'throw') {
      let j = -1, bd = 1e9;
      m.pl.forEach((q, k) => { if (q.t === S.t && !q.off && k !== i && q.s) { const d = hyp(q.x - b.x, q.y - b.y); const sc = d - openness(m, S.t, q.x, q.y) * 8; if (d < 22 && sc < bd) { bd = sc; j = k; } } });
      if (j >= 0) { const q = m.pl[j]; kick(m, i, q.x, q.y, clamp(6 + hyp(q.x - b.x, q.y - b.y) * 0.4, 7, 13), 3, 0, 1); m.rc = j; }
      else kick(m, i, b.x + T.dir * 10, WID / 2, 10, 3, 0, 1);
      tk.a = 'throw'; tk.at = 0.3;
    } else if (S.k === 'corner') {
      const gx = goalX(m, S.t);
      kick(m, i, gx - T.dir * (6 + R(m) * 6), WID / 2 + (R(m) - 0.5) * 12, 20, 7.5, (b.y < WID / 2 ? 1 : -1) * T.dir * 0.8, 2);
      ev(m, 'cross', { p: i });
    } else if (S.k === 'gk') {
      decide(m, i);
      if (b.own === i) { kick(m, i, xAt(m, S.t, 0.6), WID / 2, 23, 9, 0, 8); }
    } else {
      const gx = goalX(m, S.t), dg = hyp(gx - b.x, WID / 2 - b.y);
      if (dg < 27 && Math.abs(b.y - WID / 2) < 18) { shoot(m, i, 0.5); m.b.sp = (b.y < WID / 2 ? -1 : 1) * T.dir * 1.2; }
      else { const [j] = bestPass(m, i); if (j >= 0) passTo(m, i, j); else kick(m, i, b.x + T.dir * 20, b.y, 18, 6, 0, 4); }
    }
  }

  HH.fmRules = { human, humanShot, afterTouch, switchActive, doSet };
})(typeof globalThis !== 'undefined' ? globalThis : window);
