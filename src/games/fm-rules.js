/* Hari Calcio Manager — regole del motore di partita che stanno fuori da fm-match.js (per tenere i file corti):
 * palle inattive (calcio d'inizio, rimessa laterale, angolo, rinvio, punizione diretta e indiretta), rigori in partita,
 * lotteria dei rigori della coppa e giocatore umano del modo "Gioca" (levetta, passaggio, tiro caricato, scivolata,
 * cambio del giocatore attivo, after-touch per l'effetto; sul rigore: mira e forza, oppure il tuffo del portiere).
 * Logica pura e deterministica come fm-match.js, che deve essere caricato prima (usa HH.fmMatch.X).
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const M = HH.fmMatch, X = M.X;
  const { LEN, WID, GW, BAR, DT, BOX_D, BOX_W } = M;
  const { R, ev, kick, shoot, decide, bestPass, passTo, passV, openness, depth, xAt, goalX, slotPos, shapePos, clamp, hyp, placeBall, move, ballPhys, contacts } = X;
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
    // il portiere non si comanda (solo sui rigori): con la palla in mano rinvia l'IA
    if (b.own >= 0 && m.pl[b.own].t === t && m.pl[b.own].s !== 0) { m.act = b.own; return; }
    if (m.act >= 0 && (m.pl[m.act].s === 0 || m.pl[m.act].t !== t)) m.act = -1;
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
  function doSet(m, inp) {
    const S = m.set, b = m.b;
    if (S.k === 'pen') { penSet(m, inp); return; }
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
      b.ol.length = 0;      // niente fuorigioco su rimessa laterale
    } else if (S.k === 'corner') {
      const gx = goalX(m, S.t);
      kick(m, i, gx - T.dir * (6 + R(m) * 6), WID / 2 + (R(m) - 0.5) * 12, 20, 7.5, (b.y < WID / 2 ? 1 : -1) * T.dir * 0.8, 2);
      ev(m, 'cross', { p: i });
      b.ol.length = 0;      // né sul calcio d'angolo
    } else if (S.k === 'gk') {
      decide(m, i);
      if (b.own === i) { kick(m, i, xAt(m, S.t, 0.6), WID / 2, 23, 9, 0, 8); }
      b.ol.length = 0;      // né sulla rimessa dal fondo
    } else {
      const gx = goalX(m, S.t), dg = hyp(gx - b.x, WID / 2 - b.y);
      // punizione diretta vicino alla porta: tiro; indiretta (dopo un fuorigioco) o lontana: passaggio
      if (S.k === 'fk' && dg < 27 && Math.abs(b.y - WID / 2) < 18) { shoot(m, i, 0.5); m.b.sp = (b.y < WID / 2 ? -1 : 1) * T.dir * 1.2; }
      else { const [j] = bestPass(m, i); if (j >= 0) passTo(m, i, j); else kick(m, i, b.x + T.dir * 20, b.y, 18, 6, 0, 4); }
    }
  }

  /* ---------- rigori ---------- */
  // rigore per la squadra t verso la porta in gx (in partita la porta avversaria; nella lotteria sempre x = LEN).
  // Stato tutto in m.set (JSON): tiratore tk, portiere gk, attesa w, mira aim (-1.25..1.25, oltre ±1,1 = fuori),
  // forza pw (0..1), tuffo dv (-1, 0, 1 = verso y minore, al centro, verso y maggiore), go = rincorsa partita.
  const PEN_D = 11, AIM_W = 3.3;
  const EDGE = [-8, 8, -13, 13, -18, 18, -4, 4, -22, 22];
  function penalty(m, t, gx, tk) {
    if (gx == null) gx = goalX(m, t);
    const dir = gx > LEN / 2 ? 1 : -1;
    m.ph = 'set';
    const S = m.set = { k: 'pen', t, x: gx - dir * PEN_D, y: WID / 2, gx, dir, w: m.so ? 1.4 : 2.4, tk: -1, gk: -1, aim: 0, pw: 0.7, dv: null, go: 0, tt: 0, el: 0 };
    placeBall(m, S.x, S.y);
    let bs = -1;
    m.pl.forEach((p, i) => {
      if (p.off) return;
      // tiratore: il rigorista (il più bravo a tirare tra chi è vicino), nella lotteria quello di turno
      const v = tk != null ? (p.id === tk ? 1 : -1) : p.s ? p.sho - Math.max(0, hyp(p.x - S.x, p.y - S.y) - 25) : -1;
      if (p.t === t && v > bs) { bs = v; S.tk = i; }
      if (p.t !== t && p.s === 0) S.gk = i;
    });
    if (S.gk < 0) { let kb = -1; m.pl.forEach((p, i) => { if (p.t !== t && !p.off && p.kee > kb) { kb = p.kee; S.gk = i; } }); }
    if (S.tk < 0) S.tk = m.pl.findIndex((p) => p.t === t && !p.off);
    if (!m.so) { m.pk[t]++; ev(m, 'pen', { side: t, p: S.tk }); }
  }
  // posizioni: tiratore sul dischetto (con la rincorsa), portiere sulla linea, gli altri fuori dall'area e dalla lunetta
  // (nella lotteria tutti nel cerchio di centrocampo); poi la scelta (IA o giocatore) e il tiro
  function penSet(m, inp) {
    const S = m.set, b = m.b, sx = S.x, gl = S.gx;
    let k = 0;
    const ek = [0, 0];      // posti al limite dell'area per squadra
    let far = 0;            // il più lontano dal suo posto: si tira quando sono tutti fuori area (o dopo 7 s)
    for (let i = 0; i < m.pl.length; i++) {
      const p = m.pl[i];
      if (p.off || i === S.tk || i === S.gk) continue;
      p.run = 1;
      if (m.so) {
        // lotteria: in fila a centrocampo, il portiere di chi tira sulla linea di fondo vicino all'area
        if (p.s === 0) { p.tx = gl - S.dir * 0.5; p.ty = WID / 2 + (p.t ? 1 : -1) * (BOX_W + 2); continue; }
        p.tx = LEN / 2 + (p.t ? 1.6 : -1.6); p.ty = WID / 2 - 8 + (k++ % 11) * 1.6;
        continue;
      }
      shapePos(m, p, P2);
      let x = P2[0], y = P2[1];
      // quasi tutti al limite dell'area, pronti per la respinta; restano indietro i difensori di chi tira (copertura)
      // e gli attaccanti di chi difende (contropiede)
      if (p.t === S.t ? p.r !== 1 : p.r !== 3) {
        const e = ek[p.t]++, o = EDGE[e % EDGE.length] + (p.t === S.t ? 1.6 : -1.6);
        x = gl - S.dir * (BOX_D + 1 + (e % 2) * 1.6); y = WID / 2 + o;
      }
      // fuori dall'area
      if (Math.abs(x - gl) < BOX_D + 1.2 && Math.abs(y - WID / 2) < BOX_W + 1.2) x = gl - S.dir * (BOX_D + 1.5 + (p.s % 3) * 1.2);
      const dx = x - sx, dy = y - WID / 2, d = hyp(dx, dy);
      if (d < 10) { const f = 10 / (d || 1); x = sx + dx * f; y = WID / 2 + dy * f; }
      if (Math.abs(x - gl) < BOX_D + 1.2 && Math.abs(y - WID / 2) < BOX_W + 1.2) x = gl - S.dir * (BOX_D + 1.5);
      p.tx = x; p.ty = clamp(y, 1.5, WID - 1.5);
      far = Math.max(far, hyp(p.tx - p.x, p.ty - p.y));
    }
    const tk = m.pl[S.tk], gk = m.pl[S.gk];
    gk.tx = gl - S.dir * 0.4; gk.ty = WID / 2;
    const gd = hyp(gk.tx - gk.x, gk.ty - gk.y);
    gk.run = gd > 3 ? 1 : 0.6;
    S.el += DT;
    if (m.hum >= 0) m.act = m.hum === S.t ? S.tk : m.hum === gk.t ? S.gk : m.act;
    // il tuffo si può scegliere in ogni momento prima del tiro
    if (inp && inp.dive != null && m.hum === gk.t && !S.go && S.dv == null) S.dv = clamp(Math.round(inp.dive), -1, 1);
    b.x = sx; b.y = S.y; b.z = 0; b.vx = b.vy = b.vz = 0;
    // tiratore: prima alla rincorsa, poi (go) sul pallone
    const rx = sx - S.dir * 2.6, ry = S.y + 0.9;
    tk.tx = S.go ? sx - S.dir * 0.5 : rx; tk.ty = S.go ? S.y + 0.15 : ry; tk.run = S.go ? 0.75 : 1;
    if (S.w > 0) { S.w -= DT; return; }
    if (gd > 1.5 || (far > 3 && S.el < 7)) return;
    if (!S.go && hyp(tk.x - rx, tk.y - ry) > 1.2) return;
    S.tt += DT;
    // scelte: chi tira (umano: levetta + Tiro, o gesto) e chi para (umano: tuffo); l'IA decide senza sbirciare
    const humT = m.hum === S.t, humK = m.hum === gk.t && m.hum >= 0;
    inp = inp || {};
    if (!S.go) {
      if (humK && S.dv == null) {
        if (inp.dive != null) S.dv = clamp(Math.round(inp.dive), -1, 1);
        else {
          const A = !!inp.a, B = !!inp.b, my = inp.my || 0;
          if ((m.lastIn[0] && !A) || (m.lastIn[1] && !B)) S.dv = Math.abs(my) > 0.4 ? Math.sign(my) : 0;
          m.lastIn[0] = A; m.lastIn[1] = B;
        }
        if (S.dv == null && S.tt < 10) return;
      }
      if (humT) {
        const B = !!inp.b;
        S.aim = clamp((inp.my || 0) * 1.05, -1.05, 1.05);   // levetta tutta di lato = quasi sul palo
        if (B) m.hold[1] += DT;
        if (inp.sw) {
          const ax = Math.max(0.25, inp.sw.dx * S.dir);
          S.aim = clamp(inp.sw.dy / ax * PEN_D / AIM_W, -1.25, 1.25); S.pw = clamp(inp.sw.p, 0.2, 1); S.go = 1;
        } else if (m.lastIn[1] && !B) { S.pw = clamp(m.hold[1] / 0.7, 0.15, 1); S.go = 1; }
        m.lastIn[1] = B;
        if (!B) m.hold[1] = 0;
        if (!S.go && S.tt > 12) { S.aim = 0.6; S.pw = 0.6; S.go = 1; }      // dopo 12 s tira da solo
        if (!S.go) return;
        m.hold[1] = 0; m.lastIn[1] = false;
      } else {
        // IA: angolo (85%) o centrale, forza media
        const side = R(m) < 0.5 ? -1 : 1;
        S.aim = R(m) < 0.85 ? side * (0.5 + R(m) * 0.5) : (R(m) - 0.5) * 0.4;
        S.pw = 0.5 + R(m) * 0.4;
        S.go = 1;
      }
      ev(m, 'runup', { p: S.tk });
      return;
    }
    if (hyp(tk.x - (sx - S.dir * 0.5), tk.y - S.y - 0.15) > 0.7) return;
    penKick(m);
  }
  // il tiro: esito deciso qui (fuori, parata, gol) con il caso di m.rs, poi palla e tuffo lo mostrano con la fisica
  function penKick(m) {
    const S = m.set, b = m.b, tk = m.pl[S.tk], gk = m.pl[S.gk];
    if (S.dv == null) { const r = R(m); S.dv = r < 0.16 ? 0 : r < 0.58 ? -1 : 1; }      // IA del portiere: indovina
    const q = tk.sho / 100, pw = S.pw;
    const err = 0.3 + (1 - q) * 0.8 + pw * 0.5;
    let off = S.aim * AIM_W + (R(m) - 0.5) * 2 * err;
    let h = 0.25 + pw * 1.55 + R(m) * pw * 0.75;              // altezza alla porta: forte = rischio traversa
    let res = Math.abs(off) > GW - 0.12 || h > BAR - 0.1 ? 'miss' : 'goal';
    if (res === 'goal') {
      const side = Math.abs(off) < 0.9 ? 0 : Math.sign(off), far = Math.max(0, Math.abs(off) - 2.4);
      let pSave = 0;
      if (S.dv === side) pSave = side ? 0.42 + gk.kee / 100 * 0.42 - pw * 0.25 - far * 0.3 : 0.8 - pw * 0.15;
      else if (S.dv === 0 && Math.abs(off) < 1.9) pSave = 0.35 - pw * 0.15;
      if (R(m) < clamp(pSave, 0, 0.9)) res = 'save';
      else off = clamp(off, -(GW - 0.35), GW - 0.35);
    }
    if (res === 'miss' && Math.abs(off) <= GW - 0.12) h = Math.max(h, BAR + 0.25);       // sopra la traversa
    else if (res === 'miss') off = Math.sign(off) * Math.max(Math.abs(off), GW + 0.05);  // a lato (a volte il palo)
    else h = Math.min(h, BAR - 0.3);
    // la palla passa la linea di porta in y = WID/2 + off (mira oltre la linea, nella rete)
    const ty = WID / 2 + off, L = hyp(S.gx - b.x, ty - b.y), v = 17 + pw * 9, T = L / v;
    m.ph = 'play';
    tk.x = b.x - S.dir * 0.5; tk.y = b.y + 0.15;
    kick(m, S.tk, S.gx + S.dir * 1.5, WID / 2 + off * (PEN_D + 1.5) / PEN_D, v, (h + 4.9 * T * T) / T, 0, 0);
    b.ol.length = 0;
    b.pk = res === 'save' ? 1 : 2; b.pkg = S.gk; S.res = res;
    m.shots[tk.t]++;
    ev(m, 'shot', { p: S.tk });
    // tuffo: verso il tiro se para, altrimenti dalla parte scelta (corto se ha indovinato il lato ma non ci arriva)
    const want = res === 'save' ? ty - gk.y : S.dv * (res === 'goal' && S.dv === Math.sign(off) ? 0.45 : 1) * (1.4 + Math.abs(off) * 0.5);
    gk.x = S.gx - S.dir * 0.4;
    if (Math.abs(want) > 0.5) { gk.a = 'dive'; gk.at = 0.6; gk.vx = 0; gk.vy = want * 2.2 / (1 - Math.exp(-2.2 * T * 0.9)); gk.dv = res === 'save' ? 1 : 0; ev(m, 'dive', { p: S.gk }); }
  }

  /* ---------- lotteria dei rigori (coppa, Guarda e Gioca) ---------- */
  // 5 a testa alternati, poi a oltranza; si chiude appena una squadra non può più essere raggiunta
  function soOver(so) {
    const [a, b] = so.g, [na, nb] = so.n;
    if (na < 5 || nb < 5) return a + (5 - na) < b || b + (5 - nb) < a;
    return na === nb && a !== b;
  }
  function shootout(m) {
    const ord = [0, 1].map((t) => m.pl.filter((p) => p.t === t && !p.off).sort((x, y) => (x.s === 0) - (y.s === 0) || y.sho - x.sho || x.s - y.s).map((p) => p.id));
    const n = Math.min(ord[0].length, ord[1].length);     // con un'espulsione: stesso numero di tiratori
    m.so = { g: [0, 0], n: [0, 0], seq: [], first: R(m) < 0.5 ? 0 : 1, ord: [ord[0].slice(0, n), ord[1].slice(0, n)], sv: 0, st: 0 };
    m.ph = 'set';
    ev(m, 'so');
    soNext(m);
  }
  function soNext(m) {
    const so = m.so, t = so.n[so.first] === so.n[1 - so.first] ? so.first : 1 - so.first;
    for (const p of m.pl) { p.a = ''; p.at = 0; }
    so.sv = 0; so.st = 0;
    penalty(m, t, LEN, so.ord[t][so.n[t] % so.ord[t].length]);
  }
  function soStep(m, inp) {
    const so = m.so, b = m.b;
    if (m.ph === 'pkw') {            // pausa dopo il tiro: si vede com'è andata
      m.pt -= DT;
      for (const p of m.pl) if (!p.off && p.a !== 'celeb') { p.tx = p.x; p.ty = p.y; p.run = 0.3; }
      move(m); ballPhys(m);
      if (b.x > LEN + 1.8) { b.x = LEN + 1.8; b.vx = 0; }
      if (m.pt > 0) return;
      if (soOver(so)) { m.ph = 'end'; ev(m, 'end'); return; }
      soNext(m);
      return;
    }
    if (m.ph === 'set') { doSet(m, inp); move(m); if (m.ph === 'play') ballPhys(m); return; }
    // palla in volo
    so.st += DT;
    move(m); ballPhys(m); contacts(m);
    const S = m.set, t = S.t, gk = m.pl[S.gk];
    let r = '';
    if (b.x >= LEN) r = Math.abs(b.y - WID / 2) < GW && b.z < BAR ? 'goal' : 'miss';
    else if (b.own === S.gk || (so.sv && (b.vx * S.dir < 0 || so.st > 1.4))) r = 'save';
    else if (b.own >= 0 || so.st > 2.5 || b.y < 0 || b.y > WID) r = so.sv ? 'save' : 'miss';
    if (!r) return;
    const ok = r === 'goal' ? 1 : 0;
    so.n[t]++; so.g[t] += ok;
    so.seq.push([t, m.pl[S.tk].id, ok]);
    if (b.own >= 0) { b.own = -1; }
    b.pk = 0;
    if (ok) { m.pl[S.tk].a = 'celeb'; m.pl[S.tk].at = 1.4; m.pl[S.tk].tx = S.x - S.dir * 4; m.pl[S.tk].ty = S.y + 3; m.pl[S.tk].run = 0.6; }
    if (r === 'goal') { b.vx *= 0.15; b.vy *= 0.15; b.vz = 0; b.z = 0; }
    ev(m, 'pk', { side: t, r, p: S.tk, gk: S.gk, g: so.g.slice(), n: so.n.slice() });
    m.ph = 'pkw'; m.pt = 1.7;
    if (gk && gk.a === 'dive' && gk.at < 0) gk.at = 0;
  }

  HH.fmRules = { human, humanShot, afterTouch, switchActive, doSet, penalty, penSet, penKick, shootout, soStep, soOver };
})(typeof globalThis !== 'undefined' ? globalThis : window);
