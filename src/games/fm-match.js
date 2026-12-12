/* Hari Calcio Manager — motore di partita (logica pura, deterministica, niente DOM).
 * UN solo motore per i tre modi: "Risultato immediato" = run() senza disegno; "Guarda" = step() a ogni fotogramma con
 * fm-pitch.js che disegna; "Gioca" = step() con l'input del giocatore al posto dell'IA per il calciatore attivo.
 * Lo stato è un oggetto JSON (anche il generatore casuale: m.rs), quindi una partita si salva e riprende a metà
 * identica. Passo fisso DT = 1/30 s; un tempo dura HALF secondi di simulazione (45' sul tabellone).
 *
 * Campo 105 × 68 m: x lungo il campo (porte in x = 0 e x = 105), y di traverso. Palla con altezza z, gravità,
 * rimbalzi, attrito, effetto (spin) che curva la traiettoria. Giocatori con velocità, accelerazione, stanchezza.
 * IA a ruoli: portiere, difensori, centrocampisti, attaccanti tengono la posizione del modulo spostata con la palla;
 * chi ha la palla sceglie tra tiro, passaggio (corto, lungo, cross) e dribbling; uno o due pressano (pressing);
 * mentalità e modulo cambiano l'altezza della squadra, la voglia di tirare e quanto si sale.
 *
 * Regole: fuorigioco (offside: posizione presa al momento del passaggio di un compagno, punito quando l'attaccante tocca
 * la palla; niente fuorigioco su rimessa laterale, dal fondo e calcio d'angolo; punizione indiretta per la difesa),
 * rigori per i falli in area e lotteria dei rigori dopo il pareggio in coppa (o.ko), tutto in fm-rules.js.
 *
 * HH.fmMatch.create(home, away, { seed, human, half, ko }) · step(m, input) · run(m) · result(m) · offside(m, j, bx)
 * sub(m, side, outId, inId) · tactic(m, side, { form, ment, press }) · FORM (moduli) · constanti LEN, WID, GW, DT
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const LEN = 105, WID = 68, GW = 3.66, BAR = 2.44, DT = 1 / 30, HALF = 88, MAX_SUBS = 5;
  const BOX_D = 16.5, BOX_W = 20.16;
  const OFF_TOL = 0.3;   // fuorigioco: chi è in linea (entro 30 cm) è in gioco, il vantaggio va all'attacco
  // moduli: per ogni posto (oltre al portiere) [profondità 0..1 dalla propria porta, larghezza -1..1, ruolo 1 DF 2 MF 3 FW]
  const D4 = [[0.2, -0.72, 1], [0.16, -0.16, 1], [0.16, 0.16, 1], [0.2, 0.72, 1]];
  const D3 = [[0.19, -0.66, 1], [0.16, 0, 1], [0.19, 0.66, 1]];
  const D5 = [[0.24, -0.85, 1], [0.17, -0.36, 1], [0.15, 0, 1], [0.17, 0.36, 1], [0.24, 0.85, 1]];
  const FORM = {
    '4-4-2': [...D4, [0.45, -0.78, 2], [0.42, -0.26, 2], [0.42, 0.26, 2], [0.45, 0.78, 2], [0.7, -0.24, 3], [0.7, 0.24, 3]],
    '4-3-3': [...D4, [0.42, -0.45, 2], [0.38, 0, 2], [0.42, 0.45, 2], [0.72, -0.72, 3], [0.75, 0, 3], [0.72, 0.72, 3]],
    '3-5-2': [...D3, [0.42, -0.88, 2], [0.4, -0.38, 2], [0.36, 0, 2], [0.4, 0.38, 2], [0.42, 0.88, 2], [0.7, -0.22, 3], [0.7, 0.22, 3]],
    '5-3-2': [...D5, [0.42, -0.48, 2], [0.4, 0, 2], [0.42, 0.48, 2], [0.68, -0.24, 3], [0.68, 0.24, 3]],
    '4-5-1': [...D4, [0.44, -0.82, 2], [0.4, -0.38, 2], [0.36, 0, 2], [0.4, 0.38, 2], [0.44, 0.82, 2], [0.72, 0, 3]],
    '4-2-3-1': [...D4, [0.36, -0.3, 2], [0.36, 0.3, 2], [0.56, -0.75, 2], [0.56, 0, 2], [0.56, 0.75, 2], [0.75, 0, 3]],
    '3-4-3': [...D3, [0.44, -0.8, 2], [0.4, -0.28, 2], [0.4, 0.28, 2], [0.44, 0.8, 2], [0.72, -0.65, 3], [0.75, 0, 3], [0.72, 0.65, 3]],
  };
  const FORMS = Object.keys(FORM);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hyp = (x, y) => Math.sqrt(x * x + y * y);   // Math.hypot è lento in V8
  function R(m) {
    const a = (m.rs = (m.rs + 0x6d2b79f5) >>> 0);
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const ev = (m, k, o) => { if (QUIET) return; const e = { k, t: m.t }; if (o) Object.assign(e, o); m.ev.push(e); };
  let QUIET = false;   // run(): niente eventi per la grafica (meno lavoro e niente memoria)

  /* ---------- creazione ---------- */
  // adj: le abilità si spostano tutte insieme verso un livello medio di 65 (la differenza tra le due squadre resta):
  // così una partita di seconda divisione ha tanti gol quanto una di prima
  function mkPlayer(p, t, s, role, adj) {
    const A = (v) => Math.round(clamp(v + (adj || 0), 10, 99));
    return { id: p.id, n: p.n, t, s, r: role, num: p.num, sp: p.sp, pac: A(p.pac), sho: A(p.sho), pas: A(p.pas), tck: A(p.tck), kee: A(p.kee),
      x: 0, y: 0, vx: 0, vy: 0, fx: t ? -1 : 1, fy: 0, st: clamp((p.fit == null ? 100 : p.fit) / 100, 0.3, 1), a: '', at: 0, cd: 0, off: 0, yc: 0, inj: 0,
      tx: 0, ty: 0, run: 0, dr: 0, sl: 0, dv: 0 };
  }
  // team: { name, short, kit, form, ment (-1..1), press (0..2), xi: [11 giocatori, portiere primo, poi i posti del modulo], bench, man }
  function create(home, away, o) {
    o = o || {};
    const m = { v: 1, rs: (o.seed >>> 0) || 1, t: 0, half: 1, hl: o.half || HALF, ph: 'set', pt: 0, tick: 0, sc: [0, 0], ev: [], log: [],
      hum: o.human == null ? -1 : o.human, act: -1, hold: [0, 0], at: 0, lastIn: [0, 0], rc: -1, poss: [0, 0], shots: [0, 0], ot: [0, 0],
      tm: [], pl: [], bench: [[], []], out: [[], []], subs: [0, 0], up: [0, 0], ko: o.ko ? 1 : 0, offs: [0, 0], pk: [0, 0], pkg: [0, 0], so: null,
      // ol = compagni in fuorigioco al momento dell'ultimo calcio della squadra olt; pk = rigore in volo (1 parata, 2 no), pkg = portiere
      b: { x: LEN / 2, y: WID / 2, z: 0, vx: 0, vy: 0, vz: 0, sp: 0, own: -1, last: -1, lt: -1, np: -1, npt: 0, ol: [], olt: -1, pk: 0, pkg: -1 }, set: null, cam: 0 };
    // valore per il ruolo (stessi pesi di fm-gen.js): velocità, tiro, passaggio, contrasto, parata
    const W = [[0.1, 0, 0.1, 0, 0.8], [0.25, 0.05, 0.2, 0.5, 0], [0.25, 0.2, 0.4, 0.15, 0], [0.35, 0.45, 0.15, 0.05, 0]];
    const sk = (p) => { const w = W[p.r] || W[2]; return p.pac * w[0] + p.sho * w[1] + p.pas * w[2] + p.tck * w[3] + p.kee * w[4]; };
    const all = home.xi.concat(away.xi);
    m.adj = Math.round((66 - all.reduce((a, p) => a + sk(p), 0) / all.length));
    [home, away].forEach((T, t) => {
      const avg = T.xi.reduce((a, p) => a + (p.pac + p.pas + p.sho + p.tck) / 4, 0) / T.xi.length + m.adj;
      m.tm.push({ name: T.name, short: T.short, kit: T.kit, form: FORM[T.form] ? T.form : '4-4-2', ment: clamp(T.ment || 0, -1, 1), press: clamp(T.press == null ? 1 : T.press, 0, 2),
        dir: t ? -1 : 1, man: T.man ? 1 : 0, react: Math.round(clamp(10 - (avg - 40) / 7, 3, 10)), q: clamp((avg - 30) / 60, 0.1, 1) });
      const F = FORM[m.tm[t].form];
      T.xi.slice(0, 11).forEach((p, i) => m.pl.push(mkPlayer(p, t, i, i ? F[i - 1][2] : 0, m.adj)));
      m.bench[t] = (T.bench || []).map((p) => ({ id: p.id, n: p.n, num: p.num, sp: p.sp, r: p.r, pac: p.pac, sho: p.sho, pas: p.pas, tck: p.tck, kee: p.kee, fit: p.fit }));
    });
    kickoff(m, 0);
    return m;
  }

  /* ---------- geometria della squadra ---------- */
  const depth = (m, t, x) => (m.tm[t].dir > 0 ? x / LEN : 1 - x / LEN);
  const xAt = (m, t, d) => (m.tm[t].dir > 0 ? d * LEN : LEN - d * LEN);
  const goalX = (m, t) => (m.tm[t].dir > 0 ? LEN : 0);          // porta da attaccare
  const ownX = (m, t) => (m.tm[t].dir > 0 ? 0 : LEN);           // porta da difendere
  function slotPos(m, p, out) {
    const T = m.tm[p.t];
    if (p.s === 0) { out[0] = ownX(m, p.t) + T.dir * 1.2; out[1] = WID / 2; return; }
    const f = FORM[T.form][p.s - 1];
    out[0] = xAt(m, p.t, f[0]); out[1] = WID / 2 + f[1] * 28;
  }
  // posizione "di gioco": il posto del modulo spostato con la palla, la mentalità e il possesso
  const TMP = [0, 0];
  function shapePos(m, p, out) {
    const T = m.tm[p.t], b = m.b, bd = depth(m, p.t, b.x);
    if (p.s === 0) {
      const gx = ownX(m, p.t), far = clamp((0.5 - bd) * 2, 0, 1);
      out[0] = gx + T.dir * (1.2 + 9 * (1 - far) * clamp(1 - bd * 1.4, 0, 1));
      out[1] = WID / 2 + clamp((b.y - WID / 2) * 0.18, -2.8, 2.8);
      return;
    }
    const f = FORM[T.form][p.s - 1];
    const owner = b.own >= 0 ? m.pl[b.own].t : (m.rc >= 0 ? m.pl[m.rc].t : -1);
    let d;
    // linea del fuorigioco (penultimo avversario o metà campo) in profondità; il taglio non è sempre perfetto
    const ln = f[2] >= 2 ? depth(m, p.t, offX(m, p.t)) - 0.008 + OFF_WIG * (2.4 - 2.5 * T.q) * Math.sin(m.t * 0.8 + p.s * 1.9 + p.t * 3) : 1;
    if (owner === p.t) {
      d = f[0] * 0.6 + 0.2 + (bd - 0.42) * 0.55 + T.ment * (f[2] === 1 ? 0.05 : 0.025);
      if (f[2] === 3) d = clamp(d + 0.04, bd - 0.05, bd + 0.3);
      if (f[2] === 1) d = Math.min(d, bd - 0.06 + T.ment * 0.04);
      // gli attaccanti salgono fino alla linea (taglio sul filo del fuorigioco), i centrocampisti non la superano
      if (f[2] === 3) d = Math.max(Math.min(d + ATT_UP, ln, bd + ATT_AHEAD, Math.max(ATT_MAXD, bd)), Math.min(d, ln));
      else if (f[2] === 2) d = Math.min(d, ln);
    } else {
      d = f[0] * 0.55 + 0.07 + (bd - 0.5) * 0.48 + T.ment * (f[2] === 1 ? (T.ment < 0 ? 0 : MENT_DU) : 0.045) + (T.press - 1) * 0.03 + (f[2] < 3 ? DEF_HI * (f[2] === 1 ? 1 : MF_HI) * clamp(bd * 2 - 0.4, 0, 1) : 0);
      // la linea difensiva non va oltre DEF_MAX (circa metà campo): dietro resta spazio, ma non tutto il campo
      if (f[2] < 3) d = Math.min(d, bd - (f[2] === 1 ? 0.07 : 0.02), f[2] === 1 ? DEF_MAX : 1);
      // gli attaccanti restano alti per il contropiede (più alti con la mentalità offensiva), appoggiati alla linea
      else d = Math.max(d, 0.5 + (bd - 0.5) * 0.3 + T.ment * 0.05, Math.min(ln, ATT_HI + T.ment * 0.05));
    }
    out[0] = xAt(m, p.t, clamp(d, 0.035, 0.94));
    out[1] = clamp(WID / 2 + f[1] * (owner === p.t ? 28 : 22 + T.ment * 3) + (b.y - WID / 2) * 0.32, 2, WID - 2);
  }

  /* ---------- calci d'inizio e palle inattive ---------- */
  function kickoff(m, t) {
    m.ph = 'set';
    m.set = { k: 'ko', t, x: LEN / 2, y: WID / 2, w: 1.2, tk: -1 };
    placeBall(m, LEN / 2, WID / 2);
    for (const p of m.pl) {
      if (p.off) continue;
      slotPos(m, p, TMP);
      // tutti nella propria metà
      const d = clamp(depth(m, p.t, TMP[0]) * 0.92, 0.02, 0.47);
      p.x = xAt(m, p.t, d); p.y = TMP[1]; p.vx = p.vy = 0; p.a = ''; p.at = 0;
      p.fx = m.tm[p.t].dir; p.fy = 0;
    }
    // chi batte: l'attaccante più centrale della squadra
    let best = -1, bd = 1e9;
    m.pl.forEach((p, i) => { if (p.t === t && !p.off && p.s) { const d = Math.abs(p.y - WID / 2) + Math.abs(p.x - LEN / 2) * 0.3; if (d < bd) { bd = d; best = i; } } });
    m.set.tk = best;
    const tk = m.pl[best];
    tk.x = LEN / 2 - m.tm[t].dir * 0.6; tk.y = WID / 2;
  }
  function placeBall(m, x, y) {
    const b = m.b;
    b.x = x; b.y = y; b.z = 0; b.vx = b.vy = b.vz = 0; b.sp = 0; b.own = -1; b.np = -1; b.npt = 0;
    b.ol = []; b.olt = -1; b.pk = 0; b.pkg = -1;
    m.rc = -1;
  }
  // palla inattiva per la squadra t: k = 'throw' | 'corner' | 'gk' | 'fk' | 'ifk' (indiretta, dopo il fuorigioco)
  function setPiece(m, k, t, x, y) {
    m.ph = 'set';
    m.set = { k, t, x, y, w: k === 'fk' || k === 'ifk' ? 1.0 : 0.8, tk: -1 };
    placeBall(m, x, y);
    // chi batte: il portiere per il rinvio, altrimenti il più vicino (non il portiere)
    let best = -1, bd = 1e9;
    m.pl.forEach((p, i) => {
      if (p.t !== t || p.off || (k === 'gk') !== (p.s === 0)) return;
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < bd) { bd = d; best = i; }
    });
    m.set.tk = best;
    ev(m, k);
  }

  /* ---------- calci ---------- */
  // calcio verso (tx, ty) a velocità v, con alzata vz e effetto sp; err = imprecisione in metri sul bersaglio
  function kick(m, i, tx, ty, v, vz, sp, err) {
    const p = m.pl[i], b = m.b;
    if (err) { tx += (R(m) - 0.5) * 2 * err; ty += (R(m) - 0.5) * 2 * err; }
    let dx = tx - b.x, dy = ty - b.y;
    const d = hyp(dx, dy) || 1;
    dx /= d; dy /= d;
    b.vx = dx * v; b.vy = dy * v; b.vz = vz; b.sp = sp || 0; b.own = -1; b.last = i; b.lt = p.t; b.np = i; b.npt = 0.3;
    p.a = 'kick'; p.at = 0.25; p.fx = dx; p.fy = dy;
    offMark(m, i);
    // rinvio o lancio lungo dalla propria metà: la difesa sale insieme (trappola del fuorigioco)
    if (v > 14 && b.vx * m.tm[p.t].dir > 10 && depth(m, p.t, b.x) < 0.45) m.up[p.t] = UP_T;
    p.st = Math.max(0, p.st - 0.003);
    ev(m, 'kick', { p: i, v });
  }
  /* ---------- fuorigioco ---------- */
  // metri percorsi verso la porta avversaria della squadra t
  const prog = (m, t, x) => (m.tm[t].dir > 0 ? x : LEN - x);
  // x del penultimo avversario della squadra t (il portiere di solito è l'ultimo)
  function secondLast(m, t) {
    let a = -1e9, b2 = -1e9;
    for (const o of m.pl) if (o.t !== t && !o.off) { const v = prog(m, t, o.x); if (v > a) { b2 = a; a = v; } else if (v > b2) b2 = v; }
    return b2;
  }
  // linea del fuorigioco per chi attacca (squadra t) con la palla in bx: la più avanzata tra metà campo, palla e penultimo
  function offLine(m, t, bx) { return Math.max(LEN / 2, prog(m, t, bx), secondLast(m, t)); }
  // x della linea senza la palla (per l'IA degli attaccanti), calcolata una volta per passo
  const OXC = { m: null, tick: -1, x: [0, 0] };
  function offX(m, t) {
    if (OXC.m !== m || OXC.tick !== m.tick) { OXC.m = m; OXC.tick = m.tick; for (let k = 0; k < 2; k++) { const v = Math.max(LEN / 2, secondLast(m, k)); OXC.x[k] = m.tm[k].dir > 0 ? v : LEN - v; } }
    return OXC.x[t];
  }
  // il giocatore j è in posizione di fuorigioco se la palla è in bx (al momento del passaggio di un compagno)
  function offside(m, j, bx) { const p = m.pl[j]; return !p.off && prog(m, p.t, p.x) > offLine(m, p.t, bx) + OFF_TOL; }
  // al calcio del giocatore i: i compagni in fuorigioco (saranno puniti se toccano la palla per primi)
  function offMark(m, i) {
    const b = m.b, t = m.pl[i].t;
    b.ol = []; b.olt = t;
    const line = offLine(m, t, b.x) + OFF_TOL;
    for (let j = 0; j < m.pl.length; j++) { const q = m.pl[j]; if (j !== i && q.t === t && !q.off && q.s && prog(m, t, q.x) > line) b.ol.push(j); }
  }
  // fuorigioco fischiato: punizione indiretta per la difesa dove l'attaccante ha giocato la palla
  function offCall(m, j) {
    const p = m.pl[j];
    m.offs[p.t]++;
    ev(m, 'offside', { p: j, x: p.x, y: p.y, side: p.t });
    setPiece(m, 'ifk', 1 - p.t, clamp(p.x, 1, LEN - 1), clamp(p.y, 1, WID - 1));
  }

  // velocità per arrivare a distanza L con ~3 m/s (attrito della palla a terra)
  const passV = (L) => clamp(7 + L * 0.66, 9, 25);
  function shoot(m, i, power) {
    const p = m.pl[i], T = m.tm[p.t], gx = goalX(m, p.t), b = m.b;
    const q = (p.sho / 100) * (0.8 + 0.2 * p.st);
    // mira lontano dal portiere avversario
    const gk = m.pl.find((o) => o.t !== p.t && o.s === 0 && !o.off);
    const side = gk ? (gk.y > WID / 2 ? -1 : 1) : (R(m) < 0.5 ? -1 : 1);
    const aim = WID / 2 + side * (1.6 + R(m) * 1.8);
    const dist = hyp(gx - b.x, WID / 2 - b.y);
    const pres = pressure(m, i);
    const err = (1 - q) * 3 + dist * 0.045 + pres * 0.8;
    const v = clamp(17 + q * 11 + (power || 0) * 4, 15, 32);
    kick(m, i, gx + T.dir * 2, aim, v, 1 + R(m) * (2.2 + dist * 0.06), 0, err);
    // un difensore sulla traiettoria può murare il tiro (difese chiuse e numerose contano)
    const blk = laneRisk(m, p.t, b.x, b.y, gx, aim);
    if (blk > 0 && R(m) < blk * (0.2 - m.tm[1 - p.t].ment * 0.25)) { b.vx *= -0.2 + R(m) * 0.5; b.vy = b.vy * 0.4 + (R(m) - 0.5) * 9; b.vz = R(m) * 4; b.lt = 1 - p.t; ev(m, 'block'); }
    m.shots[p.t]++;
    ev(m, 'shot', { p: i });
  }

  /* ---------- IA di chi ha la palla ---------- */
  // pressione: quanto è vicino l'avversario più vicino (0 lontano .. 1 addosso)
  function pressure(m, i) {
    const p = m.pl[i];
    let d2 = 1e9;
    for (const o of m.pl) if (o.t !== p.t && !o.off) { const d = (o.x - p.x) ** 2 + (o.y - p.y) ** 2; if (d < d2) d2 = d; }
    return clamp(1 - (Math.sqrt(d2) - 1) / 5, 0, 1);
  }
  // rischio di intercetto lungo la linea di passaggio da (ax, ay) a (bx, by)
  function laneRisk(m, t, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    let risk = 0;
    for (const o of m.pl) {
      if (o.t === t || o.off) continue;
      let k = ((o.x - ax) * dx + (o.y - ay) * dy) / L2;
      if (k < 0.05 || k > 1.05) continue;
      const cx = ax + dx * k - o.x, cy = ay + dy * k - o.y;
      const d = Math.sqrt(cx * cx + cy * cy), reach = 1.2 + k * L * 0.09;
      if (d < reach) risk = Math.max(risk, 1 - d / reach);
    }
    return risk;
  }
  function openness(m, t, x, y) {
    let d2 = 1e9;
    for (const o of m.pl) if (o.t !== t && !o.off) { const d = (o.x - x) ** 2 + (o.y - y) ** 2; if (d < d2) d2 = d; }
    return clamp(Math.sqrt(d2) / 9, 0, 1);
  }
  // miglior compagno a cui passare: [indice, punteggio, lungo?]
  // miglior compagno a cui passare: [indice, punteggio]; BL = anticipo scelto (palla nello spazio davanti a lui)
  let BL = 0;
  const BP = [-1, 0];
  function bestPass(m, i, cone) {
    const p = m.pl[i], T = m.tm[p.t];
    let best = -1, bs = -1e9, bl = 0;
    const d0 = depth(m, p.t, p.x);
    // compagni in fuorigioco (bit per indice): chi passa li vede e li evita, ma non sempre
    let offQ = 0;
    const offPen = OFF_PEN + (p.pas - 60) * OFF_PAS;
    if (!cone) { const line = offLine(m, p.t, p.x) + OFF_TOL; for (let j = 0; j < m.pl.length; j++) { const q = m.pl[j]; if (q.t === p.t && !q.off && prog(m, p.t, q.x) > line) offQ |= 1 << j; } }
    for (let j = 0; j < m.pl.length; j++) {
      const q = m.pl[j];
      if (j === i || q.t !== p.t || q.off) continue;
      // due opzioni: sui piedi (poco avanti) o in profondità per chi attacca (lancio nello spazio)
      for (let k = 0; k < (q.r >= 2 && !cone ? 2 : 1); k++) {
        const lead = k ? 7 : 1.5, tx = q.x + T.dir * lead, ty = q.y;
        if (k && depth(m, p.t, tx) > 0.93) continue;
        const L = hyp(tx - p.x, ty - p.y);
        if (L < 5 || L > 45) continue;
        let sc;
        if (cone) {
          const c = ((tx - p.x) * cone[0] + (ty - p.y) * cone[1]) / L;
          if (c < 0.55) continue;
          sc = -laneRisk(m, p.t, p.x, p.y, tx, ty) + c * 2 - L * 0.01;
        } else {
          const prog = depth(m, p.t, tx) - d0;
          const risk = laneRisk(m, p.t, p.x, p.y, tx, ty);
          sc = prog * (2.4 + T.ment * 0.3) + openness(m, p.t, tx, ty) * 0.45 - risk * 1.6 - L * 0.004 - (prog < 0 ? 0.18 : 0) - k * 0.08;
          if (q.s === 0) sc -= 0.6;
          if (offQ >> j & 1) sc -= offPen;
        }
        if (sc > bs) { bs = sc; best = j; bl = lead; }
      }
    }
    BL = bl;
    BP[0] = best; BP[1] = bs;
    return BP;
  }
  function passTo(m, i, j, err0) {
    const p = m.pl[i], q = m.pl[j], T = m.tm[p.t];
    const lead = BL > 2 ? BL : 1.2 + hyp(q.vx, q.vy) * 0.35;
    BL = 0;
    const tx = clamp(q.x + T.dir * lead * 0.8 + q.vx * 0.3, 1, LEN - 1), ty = clamp(q.y + q.vy * 0.3, 1, WID - 1);
    const L = hyp(tx - p.x, ty - p.y);
    const lofted = L > 26 || laneRisk(m, p.t, p.x, p.y, tx, ty) > 0.5;
    const err = (err0 || 0) + (1 - p.pas / 100) * (1.2 + L * 0.06) + pressure(m, i) * 0.8;
    if (lofted) kick(m, i, tx, ty, clamp(9 + L * 0.42, 11, 25), clamp(3 + L * 0.16, 4, 9.5), 0, err);
    else kick(m, i, tx, ty, passV(L), 0, 0, err);
    m.rc = j;
  }
  function decide(m, i) {
    const p = m.pl[i], T = m.tm[p.t];
    const gx = goalX(m, p.t), dg = hyp(gx - p.x, WID / 2 - p.y), d = depth(m, p.t, p.x);
    const pres = pressure(m, i);
    // portiere: rinvio o passaggio corto
    if (p.s === 0) {
      const [j, s] = bestPass(m, i);
      if (j >= 0 && s > -0.2 && pres < 0.6) passTo(m, i, j);
      else { const tx = xAt(m, p.t, 0.62), ty = WID / 2 + (R(m) - 0.5) * 36; kick(m, i, tx, ty, 23, 9, 0, 6); m.rc = -1; }
      return;
    }
    const range = 26 + p.sho * 0.05 + T.ment * MENT_R;
    const angOk = Math.abs(p.y - WID / 2) < 14 + (dg < 16 ? 5 : 0);
    if (dg < range && angOk) {
      const ps = clamp((range - dg) / range * 3 + pres * 0.25 + T.ment * MENT_S, 0, 0.95) * (1 - laneRisk(m, p.t, p.x, p.y, gx, WID / 2) * 0.3);
      if (R(m) < ps) { shoot(m, i, 0); return; }
    }
    // cross dal fondo
    if (d > 0.8 && Math.abs(p.y - WID / 2) > 13) {
      let j = -1, bs = -1e9;
      m.pl.forEach((q, k) => {
        if (q.t !== p.t || q.off || k === i || !q.s) return;
        const qd = depth(m, p.t, q.x);
        if (qd < 0.8 || Math.abs(q.y - WID / 2) > 12) return;
        const sc = openness(m, p.t, q.x, q.y) + R(m) * 0.3;
        if (sc > bs) { bs = sc; j = k; }
      });
      if (j >= 0 && (R(m) < 0.55 + pres * 0.4)) {
        const q = m.pl[j], L = hyp(q.x - p.x, q.y - p.y);
        kick(m, i, q.x + T.dir * 1.5, q.y, clamp(10 + L * 0.42, 12, 22), clamp(4.5 + L * 0.1, 5, 8), 0, (1 - p.pas / 100) * 3 + 1);
        m.rc = j;
        ev(m, 'cross', { p: i });
        return;
      }
    }
    const [j, s] = bestPass(m, i);
    const space = 1 - pres;
    const drib = 0.22 + space * 0.5 + (p.pac - 50) / 150 - d * 0.1;
    if (j >= 0 && (s > drib || (pres > 0.65 && s > -0.4))) { passTo(m, i, j); return; }
    p.dr = 1;   // continua a portare palla
  }

  /* ---------- IA senza palla ---------- */
  // punto dove arrivare alla palla (previsione breve)
  function ballPoint(m, p, out) {
    const b = m.b, d = hyp(b.x - p.x, b.y - p.y), k = clamp(d / 9, 0, 1);
    out[0] = b.x + b.vx * k; out[1] = b.y + b.vy * k;
  }
  const P2 = [0, 0];
  // chi va sulla palla per ogni squadra (il più vicino al punto previsto) e i pressatori
  function chasers(m, out) {
    const b = m.b;
    for (let t = 0; t < 2; t++) {
      let best = -1, bd = 1e9, sec = -1, sd = 1e9;
      for (let i = 0; i < m.pl.length; i++) {
        const p = m.pl[i];
        if (p.t !== t || p.off || (p.s === 0 && !inBox(m, t, b.x, b.y))) continue;
        ballPoint(m, p, P2);
        const d = (P2[0] - p.x) ** 2 + (P2[1] - p.y) ** 2;
        if (d < bd) { sec = best; sd = bd; bd = d; best = i; } else if (d < sd) { sd = d; sec = i; }
      }
      out[t * 2] = best; out[t * 2 + 1] = sec;
    }
  }
  const inBox = (m, t, x, y) => Math.abs(x - ownX(m, t)) < BOX_D && Math.abs(y - WID / 2) < BOX_W;
  const CH = [-1, -1, -1, -1];

  function think(m, inp) {
    const b = m.b, own = b.own >= 0 ? m.pl[b.own].t : -1;
    chasers(m, CH);
    for (let i = 0; i < m.pl.length; i++) {
      const p = m.pl[i];
      if (p.off) continue;
      if (p.a === 'slide' || p.a === 'dive' || p.a === 'fall') { p.tx = p.x + p.vx * 0.1; p.ty = p.y + p.vy * 0.1; p.run = 0; continue; }
      if (i === m.act && m.hum === p.t && m.ph === 'play') { HH.fmRules.human(m, i, inp); continue; }
      const T = m.tm[p.t];
      p.run = 0.6;
      if (b.own === i) {
        // porta palla: verso la porta, scansando l'avversario più vicino
        if (p.cd <= 0) { p.cd = (T.react + R(m) * 5) * DT; p.dr = 0; decide(m, i); if (b.own !== i) continue; }
        const gx = goalX(m, p.t);
        let dx = gx - p.x, dy = (WID / 2 - p.y) * 0.6;
        let near = null, nd = 36;
        for (const o of m.pl) if (o.t !== p.t && !o.off) { const d = (o.x - p.x) ** 2 + (o.y - p.y) ** 2; if (d < nd) { nd = d; near = o; } }
        if (near) { const ax = p.x - near.x, ay = p.y - near.y, k = 4 / (nd + 1); dx += ay * T.dir * k * 6 * Math.sign(p.y - WID / 2 || 1) + ax * k * 2; dy += ay * k * 4; }
        const L = hyp(dx, dy) || 1;
        p.tx = p.x + dx / L * 5; p.ty = clamp(p.y + dy / L * 5, 1.5, WID - 1.5); p.run = 0.86;
        continue;
      }
      if (p.s === 0) { goalie(m, i); continue; }
      const chase = CH[p.t * 2] === i || (m.rc === i) ||
        (own >= 0 && own !== p.t && CH[p.t * 2 + 1] === i && (T.press === 2 || (T.press === 1 && depth(m, p.t, b.x) < 0.5)));
      if (m.rc === i && b.own < 0) {
        // riceve il passaggio: va incontro alla palla
        ballPoint(m, p, P2); p.tx = P2[0]; p.ty = P2[1]; p.run = 1;
      } else if (chase && own !== p.t && (own >= 0 || m.rc < 0 || m.pl[m.rc].t !== p.t)) {
        ballPoint(m, p, P2);
        if (b.own >= 0) { const o = m.pl[b.own]; P2[0] = o.x + (ownX(m, p.t) - o.x) * 0.04; P2[1] = o.y; }
        p.tx = P2[0]; p.ty = P2[1]; p.run = 1;
        if (b.own >= 0) tryTackle(m, i);
      } else {
        if ((m.tick + i) % 3 && p.run && m.ph === 'play') continue;    // la posizione di squadra si ricalcola ogni 3 passi
        shapePos(m, p, P2);
        // marcatura: in difesa il difensore stringe sull'attaccante più vicino alla sua zona, dalla parte della porta
        // (i centrocampisti un po' meno e in una zona più piccola: chi sta tra le linee non resta mai solo)
        if (own !== p.t && p.r <= 2 && depth(m, p.t, b.x) < (p.r === 1 ? 0.62 : 0.78)) {
          let mk = null, md = p.r === 1 ? 144 : 110;
          for (const o of m.pl) if (o.t !== p.t && !o.off && o.s) { const d = (o.x - P2[0]) ** 2 + (o.y - P2[1]) ** 2; if (d < md) { md = d; mk = o; } }
          // i difensori stringono di traverso ma tengono la linea (in profondità seguono poco: fuorigioco)
          const w = p.r === 1 ? 0.7 : 0.5, wx = p.r === 1 ? DEF_WX : 0.5;
          if (mk) { P2[0] = P2[0] * (1 - wx) + (mk.x - T.dir * 1.6) * wx; P2[1] = P2[1] * (1 - w) + (mk.y + (WID / 2 - mk.y) * 0.08) * w; }
        }
        // dopo un rinvio la linea difensiva sale insieme (trappola del fuorigioco), sempre dietro la palla
        if (p.r === 1 && own !== p.t && m.up[p.t] > 0) P2[0] = xAt(m, p.t, Math.max(depth(m, p.t, P2[0]), Math.min(depth(m, p.t, P2[0]) + STEP_UP / LEN, depth(m, p.t, b.x) - 0.04)));
        // attaccanti e centrocampisti si smarcano un po' (movimento continuo, deterministico)
        if (own === p.t && p.r >= 2) { P2[1] += Math.sin(m.t * 0.7 + i * 1.7) * 4; P2[0] += T.dir * Math.sin(m.t * 0.5 + i) * 2.5; }
        p.tx = P2[0]; p.ty = clamp(P2[1], 1.5, WID - 1.5);
        const far = hyp(p.tx - p.x, p.ty - p.y);
        p.run = far > 8 ? (own === p.t && p.r === 3 ? 1 : 0.9) : far > 3 && own === p.t && p.r === 3 ? 0.8 : 0.55;
      }
    }
  }
  function goalie(m, i) {
    const p = m.pl[i], b = m.b;
    shapePos(m, p, P2);
    p.tx = P2[0]; p.ty = P2[1]; p.run = 0.8;
    // palla libera e lenta nella sua area: esce a prenderla
    if (b.own < 0 && inBox(m, p.t, b.x, b.y) && hyp(b.vx, b.vy) < 9 && m.rc < 0 || (CH[p.t * 2] === i && b.own < 0 && inBox(m, p.t, b.x, b.y))) { ballPoint(m, p, P2); p.tx = P2[0]; p.ty = P2[1]; p.run = 1; }
    // tiro verso la porta: tuffo se ci arriva
    const gx = ownX(m, p.t), T = m.tm[p.t];
    if (b.own < 0 && (b.vx * -T.dir) > 8 && p.a !== 'dive') {
      const tt = (p.x - b.x) / b.vx;
      if (tt > 0 && tt < 1.1) {
        const py = b.y + b.vy * tt, pz = b.z + b.vz * tt - 4.9 * tt * tt;
        const cross = (gx - b.x) / b.vx, gy = b.y + b.vy * cross;
        if (Math.abs(gy - WID / 2) < GW + 1.2 && pz < BAR + 0.6) {
          const need = Math.abs(py - p.y), reach = 1.1 + p.kee / 100 * 2.2 + 6.5 * tt;
          if (need > 0.7 && need < reach + 1.5) {
            p.a = 'dive'; p.at = 0.6;
            const s = Math.min(need, reach) / Math.max(0.15, tt);
            p.vx = 0; p.vy = Math.sign(py - p.y) * Math.min(s, 9); p.dv = need <= reach ? 1 : 0;
            ev(m, 'dive', { p: i });
          }
        }
      }
    }
  }
  function tryTackle(m, i) {
    const p = m.pl[i], o = m.pl[m.b.own];
    if (p.cd > 0) return;
    const d = hyp(o.x - p.x, o.y - p.y);
    if (d > 1.9) return;
    p.cd = (6 + R(m) * 8) * DT;
    const drb = (o.pac + o.pas) / 2 * (0.75 + 0.25 * o.st), tk = p.tck * (0.75 + 0.25 * p.st);
    const ok = R(m) < 0.12 + 0.5 * tk / (tk + drb) * (1 + m.tm[p.t].press * 0.08);
    if (d > 1.1) {
      // scivolata pulita: verso la palla
      p.a = 'slide'; p.at = 0.45;
      const k = 8 / (d || 1); p.vx = (o.x - p.x) * k; p.vy = (o.y - p.y) * k;
      p.sl = ok ? 1 : 0;
    } else if (ok) {
      win(m, i);
    } else if (R(m) < (inBox(m, p.t, o.x, o.y) ? BOX_TRIP : 0)) { foul(m, i); }
    else { p.cd = 0.5; }
  }
  // contrasto riuscito: la palla schizza via un po' o resta al difensore
  function win(m, i) {
    const p = m.pl[i], b = m.b, o = b.own >= 0 ? m.pl[b.own] : null;
    if (o) { o.cd = 0.4; o.a = 'fall'; o.at = 0.35; }
    b.own = -1;
    if (R(m) < 0.5) { b.own = i; b.last = i; b.lt = p.t; m.rc = -1; p.cd = (m.tm[p.t].react) * DT; }
    else { const a = R(m) * Math.PI * 2; b.vx = Math.cos(a) * 5; b.vy = Math.sin(a) * 5; b.np = o ? m.pl.indexOf(o) : -1; b.npt = 0.3; b.last = i; b.lt = p.t; m.rc = -1; }
    ev(m, 'tackle', { p: i });
  }
  function foul(m, i) {
    const p = m.pl[i], b = m.b, o = b.own >= 0 ? m.pl[b.own] : null;
    if (!o) return;
    o.a = 'fall'; o.at = 0.6;
    const yellow = R(m) < 0.3;
    // fallo del difendente dentro la propria area: rigore
    const pen = inBox(m, p.t, o.x, o.y);
    ev(m, 'foul', { p: i, x: o.x, y: o.y, pen });
    if (yellow) {
      p.yc++;
      m.log.push({ k: p.yc >= 2 ? 'red' : 'yel', id: p.id, side: p.t, min: minute(m) });
      ev(m, 'card', { p: i, red: p.yc >= 2 });
      if (p.yc >= 2) sendOff(m, i);
    }
    if (pen) HH.fmRules.penalty(m, o.t);
    else setPiece(m, 'fk', o.t, clamp(o.x, 1, LEN - 1), clamp(o.y, 1, WID - 1));
  }
  function sendOff(m, i) {
    const p = m.pl[i];
    p.off = 1; p.x = LEN / 2; p.y = -3; p.vx = p.vy = 0;
    if (m.b.own === i) m.b.own = -1;
    if (m.act === i) m.act = -1;
  }

  /* ---------- movimento e palla ---------- */
  function move(m) {
    for (const p of m.pl) {
      if (p.off) continue;
      if (p.at > 0) { p.at -= DT; if (p.at <= 0) { if (p.a === 'dive' || p.a === 'slide') { p.a = 'fall'; p.at = 0.25; p.vx *= 0.2; p.vy *= 0.2; } else p.a = ''; } }
      if (p.cd > 0) p.cd -= DT;
      const fatigue = 0.86 + 0.14 * p.st;
      const vmax = (5.4 + p.pac * 0.035) * fatigue * (p.inj ? 0.7 : 1);
      if (p.a === 'slide' || p.a === 'dive') { const k = 1 - 2.2 * DT; p.vx *= k; p.vy *= k; }
      else if (p.a === 'fall') { p.vx *= 0.8; p.vy *= 0.8; }
      else if (p.a === 'celeb') { /* corre verso la bandierina */ }
      if (p.a !== 'slide' && p.a !== 'dive' && p.a !== 'fall') {
        let dx = (p.tx == null ? p.x : p.tx) - p.x, dy = (p.ty == null ? p.y : p.ty) - p.y;
        const d = hyp(dx, dy);
        const want = Math.min(vmax * (p.run || 0.6), d * 2.2);
        const wx = d > 0.01 ? dx / d * want : 0, wy = d > 0.01 ? dy / d * want : 0;
        const acc = 20 * DT;
        let ax = wx - p.vx, ay = wy - p.vy;
        const al = hyp(ax, ay);
        if (al > acc) { ax *= acc / al; ay *= acc / al; }
        p.vx += ax; p.vy += ay;
      }
      p.x += p.vx * DT; p.y += p.vy * DT;
      // dentro il campo (con un margine per le rimesse e le esultanze)
      p.x = clamp(p.x, -2, LEN + 2); p.y = clamp(p.y, -2, WID + 2);
      const s = hyp(p.vx, p.vy);
      if (s > 0.4 && p.a !== 'dive') { p.fx = p.vx / s; p.fy = p.vy / s; }
      // stanchezza: correre forte stanca, il pressing alto di più
      p.st = Math.max(0, p.st - DT * (0.0004 + 0.0021 * (s / 7) * (s / 7)) * (1 + m.tm[p.t].press * 0.15) * (p.s === 0 ? 0.3 : 1));
    }
  }
  function ballPhys(m) {
    const b = m.b;
    if (b.npt > 0) { b.npt -= DT; if (b.npt <= 0) b.np = -1; }
    if (b.own >= 0) {
      const p = m.pl[b.own];
      // palla al piede, un passo avanti nella direzione di corsa
      const s = hyp(p.vx, p.vy), k = 0.55 + s * 0.06;
      b.x = p.x + p.fx * k; b.y = p.y + p.fy * k; b.z = 0; b.vx = p.vx; b.vy = p.vy; b.vz = 0; b.sp = 0;
      return;
    }
    const s = hyp(b.vx, b.vy);
    // effetto: accelerazione di traverso alla direzione
    if (b.sp && s > 3) { b.vx += -b.vy / s * b.sp * DT * 3.2; b.vy += b.vx / s * b.sp * DT * 3.2; b.sp *= 1 - 1.1 * DT; }
    b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT;
    if (b.z !== 0 || b.vz > 0) {
      b.vz -= 9.8 * DT;
      const k = 1 - 0.1 * DT; b.vx *= k; b.vy *= k;
      if (b.z <= 0) {
        b.z = 0;
        if (b.vz < -1.6) { b.vz = -b.vz * 0.48; b.vx *= 0.82; b.vy *= 0.82; ev(m, 'bounce'); } else b.vz = 0;
      }
    } else if (s > 0) {
      const ns = Math.max(0, s - (2.4 + 0.25 * s) * DT);
      b.vx *= ns / s; b.vy *= ns / s;
    }
  }
  function contacts(m) {
    const b = m.b;
    if (b.own >= 0) {
      const o = m.pl[b.own];
      // scivolate e contrasti contro chi porta palla
      for (let i = 0; i < m.pl.length; i++) {
        const p = m.pl[i];
        if (p.a !== 'slide' || p.t === o.t || p.off) continue;
        const db = hyp(p.x - b.x, p.y - b.y), dp = hyp(p.x - o.x, p.y - o.y);
        if (db < 1.0) {
          // l'umano prende la palla se arriva davvero sulla palla; l'IA secondo l'esito deciso al via
          if (p.sl === 2 ? R(m) < 0.75 : p.sl) { win(m, i); p.sl = 0; return; }
          if (dp < 0.9 && R(m) < (p.sl === 2 ? 0.25 : 0.4)) { p.sl = 0; p.a = 'fall'; p.at = 0.3; foul(m, i); return; }
          p.sl = 0;
        }
      }
      return;
    }
    // palla libera: il più vicino la controlla (piedi), di testa se è alta, il portiere con le mani nella sua area
    let best = -1, bd = 1e9;
    for (let i = 0; i < m.pl.length; i++) {
      const p = m.pl[i];
      if (p.off || i === b.np || p.a === 'fall') continue;
      if (b.pk === 2 && i === b.pkg) continue;     // rigore: il portiere ha sbagliato tempo o lato
      // rigore parato: il tuffo arriva sulla palla quando passa davanti a lui
      const d = b.pk === 1 && i === b.pkg ? (p.x - b.x) ** 2 : (p.x - b.x) ** 2 + (p.y - b.y) ** 2;
      const keeper = p.s === 0 && (inBox(m, p.t, b.x, b.y) || b.pkg === i);
      const reach = keeper ? (b.pk === 1 && i === b.pkg ? 1.2 : p.a === 'dive' ? 1.6 : 1.25) : p.a === 'slide' ? 1.1 : 0.85;
      const zmax = keeper ? BAR + 0.4 : 2.2;
      if (d < reach * reach && b.z < zmax && d < bd) { bd = d; best = i; }
    }
    if (best < 0) return;
    const p = m.pl[best], s = hyp(b.vx, b.vy);
    // fuorigioco: chi era oltre la linea al calcio di un compagno tocca per primo la palla
    if (b.ol.length && b.ol.indexOf(best) >= 0) { offCall(m, best); return; }
    const keeper = p.s === 0 && (inBox(m, p.t, b.x, b.y) || b.pkg === best);
    if (keeper) {
      const shot = b.lt !== p.t && s > 12;
      if (shot) {
        // parata: più difficile per tiri forti e lontani dal portiere (sul rigore l'esito è già deciso al calcio)
        const off = Math.abs(b.y - p.y);
        const pSave = b.pk ? (b.pk === 1 ? 1 : 0) : clamp(GK_B + p.kee / 100 * 0.42 - (s - 17) * 0.028 - off * 0.08 - (p.a === 'dive' && !p.dv ? 0.3 : 0), 0.08, 0.95);
        if (R(m) >= pSave) { b.np = best; b.npt = 0.4; return; }       // la palla passa
        ev(m, 'save', { p: best });
        m.ot[b.lt]++;
        b.pk = 0; if (m.so) m.so.sv = 1;
        // la respinta del portiere non annulla il fuorigioco di chi era oltre al tiro
        if (s < 21 && R(m) < 0.55) { gkHold(m, best); return; }
        // respinta
        b.vx = (p.x < LEN / 2 ? 1 : -1) * (4 + R(m) * 5); b.vy = (b.y > p.y ? 1 : -1) * (5 + R(m) * 6); b.vz = 2 + R(m) * 3; b.sp = 0;
        b.last = best; b.lt = p.t; b.np = best; b.npt = 0.4; m.rc = -1;
        return;
      }
      gkHold(m, best);
      return;
    }
    b.ol.length = 0; b.pk = 0;     // un tocco giocato: il fuorigioco di prima non conta più
    if (b.z > 0.9) {
      // colpo di testa
      if (b.z > 2.3) return;
      const T = m.tm[p.t], gx = goalX(m, p.t), dg = hyp(gx - b.x, WID / 2 - b.y);
      if (dg < 15) {
        kick(m, best, gx + T.dir, WID / 2 + (R(m) - 0.5) * 6, 12 + p.sho * 0.06, 0.5 + R(m) * 1.5, 0, 1.5 + (1 - p.sho / 100) * 2.5);
        m.shots[p.t]++; ev(m, 'header', { p: best });
      } else {
        const [j] = bestPass(m, best);
        if (j >= 0) { const q = m.pl[j]; kick(m, best, q.x, q.y, 11, 3, 0, 3); m.rc = j; }
        else kick(m, best, b.x + T.dir * 15, b.y, 11, 4, 0, 4);
      }
      p.a = 'head'; p.at = 0.3;
      return;
    }
    // stop: un pallone forte può sfuggire
    const ctrl = s < 13 ? 1 : clamp(1 - (s - 13) / 18 * (1.2 - p.pas / 100), 0.15, 1);
    if (R(m) < ctrl) {
      b.own = best; b.last = best; b.lt = p.t; b.sp = 0; m.rc = -1;
      p.cd = (m.tm[p.t].react * (0.6 + R(m) * 0.8)) * DT;
      if (m.hum === p.t) m.act = best;
    } else {
      b.vx *= -0.25; b.vy = b.vy * 0.3 + (R(m) - 0.5) * 6; b.np = best; b.npt = 0.2; b.last = best; b.lt = p.t;
    }
  }
  function gkHold(m, i) {
    const b = m.b, p = m.pl[i];
    b.own = i; b.last = i; b.lt = p.t; b.vx = b.vy = b.vz = 0; b.z = 0; b.sp = 0; m.rc = -1; b.ol.length = 0; b.pk = 0;
    p.cd = 0.9; p.a = p.a === 'dive' ? 'dive' : '';
    ev(m, 'catch', { p: i });
  }
  // fuori dal campo, gol, pali
  function bounds(m) {
    const b = m.b;
    if (b.own >= 0) {
      // chi porta palla non esce: la palla resta dentro (la rimessa arriva solo dalla palla libera)
      const p = m.pl[b.own];
      if (b.y < 0.3 || b.y > WID - 0.3 || b.x < 0.3 || b.x > LEN - 0.3) { p.x = clamp(p.x, 1, LEN - 1); p.y = clamp(p.y, 1, WID - 1); b.x = clamp(b.x, 0.4, LEN - 0.4); b.y = clamp(b.y, 0.4, WID - 0.4); }
      return;
    }
    if (b.y < 0 || b.y > WID) {
      const t = 1 - (b.lt < 0 ? 0 : b.lt);
      setPiece(m, 'throw', t, clamp(b.x, 1, LEN - 1), b.y < 0 ? 0 : WID);
      return;
    }
    if (b.x < 0 || b.x > LEN) {
      const side = b.x < 0 ? 0 : 1;      // 0 = porta di sinistra
      const ay = Math.abs(b.y - WID / 2);
      // palo o traversa: la palla torna in campo
      if ((Math.abs(ay - GW) < 0.16 && b.z < BAR) || (ay < GW && Math.abs(b.z - BAR) < 0.14)) {
        b.x = side ? LEN - 0.05 : 0.05; b.vx = -b.vx * 0.55; b.vy += (R(m) - 0.5) * 4;
        if (ay < GW) b.vz = -Math.abs(b.vz) * 0.4;
        ev(m, 'post');
        return;
      }
      // chi difende la porta di sinistra
      const def = m.tm[0].dir > 0 ? (side ? 1 : 0) : (side ? 0 : 1);
      if (ay < GW && b.z < BAR) { goal(m, 1 - def); return; }
      if (b.lt === def) setPiece(m, 'corner', 1 - def, side ? LEN - 0.5 : 0.5, b.y < WID / 2 ? 0.5 : WID - 0.5);
      else setPiece(m, 'gk', def, side ? LEN - 5.5 : 5.5, WID / 2 + (b.y < WID / 2 ? -4 : 4));
    }
  }
  function goal(m, t) {
    m.sc[t]++;
    const b = m.b, scorer = b.last >= 0 && m.pl[b.last].t === t ? m.pl[b.last] : null;
    const pen = b.pk ? 1 : 0;
    if (pen) m.pkg[t]++;
    m.log.push(pen ? { k: 'goal', id: scorer ? scorer.id : null, side: t, min: minute(m), og: scorer ? 0 : 1, pen } : { k: 'goal', id: scorer ? scorer.id : null, side: t, min: minute(m), og: scorer ? 0 : 1 });
    ev(m, 'goal', { side: t, p: scorer ? m.pl.indexOf(scorer) : -1, pen });
    b.pk = 0;
    m.ph = 'goal'; m.pt = 3.2; m.gs = t;
    b.own = -1; b.vx *= 0.15; b.vy *= 0.15; b.vz = 0; b.z = 0;
    b.x = clamp(b.x, -1.5, LEN + 1.5);
    for (const p of m.pl) if (p.t === t && !p.off && p.s) { p.a = 'celeb'; p.at = 3; p.tx = clamp(b.x - m.tm[t].dir * 6, 4, LEN - 4); p.ty = b.y < WID / 2 ? 6 : WID - 6; p.run = 0.8; }
  }
  /* ---------- tempo, cambi, tattiche ---------- */
  // taratura di fuorigioco, linee e rigori (npm run bench): OFF_PEN/OFF_PAS = quanto chi passa evita i compagni in
  // fuorigioco (i più bravi a passare di più); OFF_WIG = errore nel tempo del taglio (meno nelle squadre forti);
  // DEF_WX = quanto i difensori seguono l'attaccante in profondità; STEP_UP/UP_T = salita della linea dopo un rinvio;
  // ATT_UP/ATT_HI/ATT_AHEAD/ATT_MAXD = quanto salgono gli attaccanti fino alla linea (con e senza palla);
  // DEF_HI/DEF_MAX/MF_HI = difesa (fino a DEF_MAX) e centrocampo più alti col pallone lontano; MENT_* = effetto della mentalità; GK_B = parata di base;
  // BOX_TRIP = contrasto sbagliato in area che diventa fallo (rigore)
  const OFF_PEN = 0, BOX_TRIP = 0.38, OFF_WIG = 0.08, DEF_WX = 0.5, STEP_UP = 6, UP_T = 3, ATT_UP = 0.6, ATT_HI = 0.8, DEF_HI = 0.24,
    OFF_PAS = 0.06, ATT_AHEAD = 0.3, ATT_MAXD = 0.78, MENT_DU = 0.045, MENT_R = 4, MENT_S = 0.15, GK_B = 0.1, DEF_MAX = 0.4, MF_HI = 0.8;
  const minute = (m) => Math.min(m.half * 45, Math.floor(m.t / m.hl * 45) + (m.half - 1) * 45 + 1);
  function aiSubs(m, t) {
    const min = minute(m);
    if (m.tm[t].man || m.subs[t] >= 3 || (min < 58 && !m.pl.some((p) => p.t === t && p.inj && !p.off))) return;
    // il più stanco (o infortunato) con un cambio dello stesso ruolo in panchina
    let worst = -1, ws = 2;
    m.pl.forEach((p, i) => { if (p.t === t && !p.off && p.s) { const v = p.inj ? -1 : p.st; if (v < ws) { ws = v; worst = i; } } });
    if (worst < 0 || (ws > 0.55 && min < 80) || ws > 0.68) return;
    const out = m.pl[worst];
    let cand = m.bench[t].findIndex((q) => q.r === out.r);
    if (cand < 0) cand = m.bench[t].findIndex((q) => q.r !== 0);
    if (cand < 0) return;
    sub(m, t, out.id, m.bench[t][cand].id);
  }
  function sub(m, t, outId, inId) {
    if (m.subs[t] >= MAX_SUBS || m.ph === 'end') return false;
    const i = m.pl.findIndex((p) => p.t === t && p.id === outId && !p.off);
    const k = m.bench[t].findIndex((q) => q.id === inId);
    if (i < 0 || k < 0) return false;
    const o = m.pl[i], q = m.bench[t][k];
    m.bench[t].splice(k, 1);
    m.out[t].push({ id: o.id, st: o.st, inj: o.inj, yc: o.yc });
    const np = mkPlayer(q, t, o.s, o.r, m.adj);
    np.x = o.x; np.y = clamp(o.y, 0, WID); np.fx = o.fx; np.fy = o.fy;
    m.pl[i] = np;
    if (m.b.own === i) m.b.own = -1;
    if (m.rc === i) m.rc = -1;
    m.subs[t]++;
    m.log.push({ k: 'sub', id: inId, out: outId, side: t, min: minute(m) });
    ev(m, 'sub', { side: t, p: i });
    return true;
  }
  function tactic(m, t, o) {
    const T = m.tm[t];
    if (o.form && FORM[o.form] && o.form !== T.form) {
      T.form = o.form;
      // i ruoli seguono i posti del nuovo modulo
      for (const p of m.pl) if (p.t === t && p.s) p.r = FORM[o.form][p.s - 1][2];
    }
    if (o.ment != null) T.ment = clamp(o.ment, -1, 1);
    if (o.press != null) T.press = clamp(o.press, 0, 2);
  }
  function endHalf(m) {
    // coppa in parità: dopo una breve pausa, i rigori (fm-rules.js)
    if (m.half === 2 && m.ko && m.sc[0] === m.sc[1] && !m.so) { m.t = m.hl; m.ph = 'half'; m.pt = 2; ev(m, 'whistle'); return; }
    if (m.half === 2) { m.ph = 'end'; m.t = m.hl; ev(m, 'end'); return; }
    m.ph = 'half'; m.pt = 1.5; ev(m, 'half');
  }

  /* ---------- passo ---------- */
  function step(m, inp) {
    if (m.ph === 'end') return;
    m.tick++;
    const b = m.b;
    if (m.so) { HH.fmRules.soStep(m, inp); return; }
    if (m.ph === 'goal' || m.ph === 'half') {
      m.pt -= DT;
      for (const p of m.pl) if (!p.off && p.a !== 'celeb') { p.tx = p.x; p.ty = p.y; p.run = 0.3; }
      move(m);
      ballPhys(m);
      if (b.y < 0 || b.y > WID) { b.vy = 0; b.y = clamp(b.y, 0, WID); }
      if (m.pt <= 0) {
        if (m.ph === 'half' && m.half === 2) { HH.fmRules.shootout(m); return; }
        if (m.ph === 'half') {
          m.half = 2; m.t = 0;
          m.tm.forEach((T) => { T.dir = -T.dir; });
          kickoff(m, 1);
        } else {
          for (const p of m.pl) if (p.a === 'celeb') { p.a = ''; p.at = 0; }
          kickoff(m, 1 - m.gs);
        }
      }
      return;
    }
    m.t += DT;
    // fine del tempo (a palla lontana dalle aree); un rigore si batte sempre, anche a tempo scaduto
    const pen = b.pk || (m.ph === 'set' && m.set.k === 'pen');
    if (m.t >= m.hl && !pen && (m.ph === 'set' || depth(m, 0, b.x) > 0.25 && depth(m, 0, b.x) < 0.75 || m.t >= m.hl + 4)) { endHalf(m); return; }
    if (m.tick % 30 === 0) { aiSubs(m, 0); aiSubs(m, 1); }
    // un acciacco leggero ogni tanto (raffreddore o caviglia storta): il giocatore rallenta finché non esce
    if (R(m) < 0.25 / (m.hl * 2 / DT)) {
      const i = Math.floor(R(m) * m.pl.length), p = m.pl[i];
      if (!p.off && !p.inj && p.s) { p.inj = R(m) < 0.5 ? 1 : 2; m.log.push({ k: 'inj', id: p.id, side: p.t, min: minute(m), w: p.inj }); ev(m, 'inj', { p: i }); }
    }
    if (m.hum >= 0) HH.fmRules.switchActive(m);
    if (m.ph === 'set') { HH.fmRules.doSet(m, inp); move(m); if (m.ph === 'play') ballPhys(m); return; }
    if (m.up[0] > 0) m.up[0] -= DT;
    if (m.up[1] > 0) m.up[1] -= DT;
    think(m, inp);
    move(m);
    ballPhys(m);
    if (m.hum >= 0) HH.fmRules.afterTouch(m, inp);
    if (m.ph !== 'play') return;
    contacts(m);
    if (m.ph !== 'play') return;
    bounds(m);
    if (b.own >= 0) m.poss[m.pl[b.own].t]++;
  }
  // partita intera senza disegno (Risultato immediato e partite delle altre squadre)
  function run(m) {
    let guard = 0;
    QUIET = true;
    try { while (m.ph !== 'end' && guard++ < 60000) step(m, null); } finally { QUIET = false; }
    m.ev.length = 0;
    return result(m);
  }
  function result(m) {
    const fit = {};
    m.pl.forEach((p) => { fit[p.id] = Math.round(p.st * 100); });
    m.out.forEach((o) => o.forEach((p) => { fit[p.id] = Math.round(p.st * 100); }));
    const pt = m.poss[0] + m.poss[1] || 1;
    const r = { hg: m.sc[0], ag: m.sc[1], log: m.log.slice(), fit, shots: m.shots.slice(), ot: m.ot.slice(), poss: [Math.round(m.poss[0] / pt * 100), Math.round(m.poss[1] / pt * 100)],
      offs: m.offs.slice(), pk: m.pk.slice(), pkg: m.pkg.slice() };
    // lotteria dei rigori finita (solo Guarda e Gioca; col risultato immediato la simula fm-logic.js)
    if (m.so && m.ph === 'end') r.pen = m.so.g.slice();
    return r;
  }

  // funzioni interne condivise con fm-rules.js (palle inattive e giocatore umano)
  const X = { R, ev, kick, shoot, decide, bestPass, passTo, passV, laneRisk, openness, pressure, depth, xAt, goalX, ownX, slotPos, shapePos, clamp, hyp,
    placeBall, setPiece, move, ballPhys, contacts, foul, offLine, offMark, offCall };
  HH.fmMatch = { X, LEN, WID, GW, BAR, DT, HALF, MAX_SUBS, BOX_D, BOX_W, OFF_TOL, FORM, FORMS, create, step, run, result, sub, tactic, minute, depth, inBox, offside };
})(typeof globalThis !== 'undefined' ? globalThis : window);
