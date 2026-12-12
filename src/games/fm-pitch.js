/* Hari Calcio Manager — campo visto dall'alto in stile "calcio anni '90" ma kawaii (Canvas 2D).
 * Il campo con le linee, le porte con la rete, i cartelloni e le tribune col pubblico di animali si disegnano UNA volta
 * in un canvas fuori schermo (ridisegnato solo cambiando misura, orientamento o tema); a ogni fotogramma si copiano
 * la parte visibile, le bandierine che sventolano, il tabellone luminoso, i 22 giocatori (musetto, maglia col motivo e
 * il numero, gambe che corrono, tiro, scivolata, tuffo del portiere, esultanza), la palla con l'ombra e il radar.
 * La telecamera segue la palla. In verticale il campo è in verticale (la porta "di sopra" è x = 105).
 * Le posizioni sono interpolate tra due passi del motore (30 al secondo) per 60 fotogrammi fluidi.
 * Guardalinee sulle due fasce (uno per metà campo): al fuorigioco alzano la bandierina e una riga tratteggiata segna il
 * punto; il tabellone scrive "fuorigioco" o "rigore"; sul rigore da tirare (modo Gioca) un mirino sulla porta.
 * Tutti i colori arrivano dai token --fm-* (letti dalla UI con getComputedStyle e passati in theme(C)).
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const A = HH.fmArt;
  const MX = 12, MY = 12;   // margini del mondo oltre il campo: fondo campo, cartelloni, tribune
  const TOK = ['grass', 'grass-2', 'line', 'runoff', 'net', 'post', 'stand', 'stand-2', 'seat', 'crowd-1', 'crowd-2', 'crowd-3', 'crowd-4', 'board-1', 'board-2',
    'board-3', 'board-t', 'led-bg', 'led', 'led-2', 'flag', 'flag-2', 'ball', 'ball-2', 'shadow', 'ink', 'hi', 'blush', 'beak', 'gold', 'active', 'active-2',
    'radar-bg', 'radar-line', 'night', 'light', 'acorn', 'acorn-2', 'skin-gk',
    ...Array.from({ length: 12 }, (_, i) => 'k' + i), ...Object.keys(A.SP).flatMap((s) => ['sp-' + s, 'sp-' + s + '-2'])];
  const TAU = Math.PI * 2;
  const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h ^= h >>> 15; return ((h >>> 0) % 1000) / 1000; };

  function create(cv) {
    const g = cv.getContext('2d');
    const M = HH.fmMatch, LEN = M.LEN, WID = M.WID;
    let W = 300, H = 200, dpr = 1, S = 10, port = false, C = {}, bg = null, bgKey = '', BS = 10;
    const cam = { x: LEN / 2, y: WID / 2 };
    const prev = new Float32Array(24 * 2 + 3), ph = new Float32Array(24);
    let have = false, exc = 0, flash = 0, flashSide = 0, confetti = [];
    // guardalinee (solo grafica): x lungo la fascia; bandierina alzata per offT secondi nel punto offX
    const lin = [LEN * 0.25, LEN * 0.75];
    let offT = 0, offX = 0, ledT = 0, ledK = '';

    /* ---------- misura e trasformazioni ---------- */
    function resize(w, h, d) {
      W = Math.max(50, w); H = Math.max(50, h); dpr = Math.min(2, d || 1);
      port = H > W * 1.05;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      S = Math.max(8, Math.min(18, Math.min(W, H) / 31));
      bgKey = '';
    }
    // da mondo (m) a schermo (px CSS)
    const sx = (x, y) => (port ? (y - cam.y) * S + W / 2 : (x - cam.x) * S + W / 2);
    const sy = (x, y) => (port ? (cam.x - x) * S + H / 2 : (y - cam.y) * S + H / 2);
    // vettore dello schermo → vettore del mondo (per la levetta e i gesti)
    const toWorld = (dx, dy) => (port ? [-dy, dx] : [dx, dy]);
    // direzione del mondo → direzione sullo schermo
    const dirS = (fx, fy) => (port ? [fy, -fx] : [fx, fy]);

    /* ---------- campo, porte, cartelloni e tribune (una volta) ---------- */
    function background() {
      const key = `${W}|${H}|${dpr}|${port}|${C.grass}|${C.stand}|${C.night}`;
      if (key === bgKey && bg) return;
      bgKey = key;
      BS = Math.min(S * dpr, 15);
      const ww = LEN + MX * 2, hh = WID + MY * 2;
      bg = bg || (G.OffscreenCanvas ? new G.OffscreenCanvas(8, 8) : G.document.createElement('canvas'));
      bg.width = Math.ceil((port ? hh : ww) * BS); bg.height = Math.ceil((port ? ww : hh) * BS);
      const b = bg.getContext('2d');
      if (port) b.setTransform(0, -BS, BS, 0, BS * MY, BS * (LEN + MX)); else b.setTransform(BS, 0, 0, BS, BS * MX, BS * MY);
      // tribune
      b.fillStyle = C.stand; b.fillRect(-MX, -MY, ww, hh);
      b.fillStyle = C['stand-2'];
      for (let i = 0; i < 6; i++) { b.fillRect(-MX, -MY + i * 1.2, ww, 0.5); b.fillRect(-MX, WID + MY - i * 1.2 - 0.5, ww, 0.5); }
      crowd(b);
      // fondo campo e prato a strisce
      b.fillStyle = C.runoff; b.fillRect(-4, -4, LEN + 8, WID + 8);
      for (let i = 0; i < 20; i++) { b.fillStyle = i % 2 ? C.grass : C['grass-2']; b.fillRect(i * (LEN / 20), -3.5, LEN / 20, WID + 7); }
      // linee
      b.strokeStyle = C.line; b.lineWidth = Math.max(0.12, 1.4 / BS);
      b.strokeRect(0, 0, LEN, WID);
      line(b, LEN / 2, 0, LEN / 2, WID);
      circ(b, LEN / 2, WID / 2, 9.15); dot(b, LEN / 2, WID / 2, 0.3);
      for (const side of [0, 1]) {
        const x0 = side ? LEN : 0, s = side ? -1 : 1;
        b.strokeRect(Math.min(x0, x0 + s * 16.5), WID / 2 - 20.16, 16.5, 40.32);
        b.strokeRect(Math.min(x0, x0 + s * 5.5), WID / 2 - 9.16, 5.5, 18.32);
        dot(b, x0 + s * 11, WID / 2, 0.3);
        b.beginPath(); b.arc(x0 + s * 11, WID / 2, 9.15, side ? Math.PI - 0.93 : -0.93, side ? Math.PI + 0.93 : 0.93); b.stroke();
        for (const cy of [0, WID]) { b.beginPath(); b.arc(x0, cy, 1, 0, TAU); b.stroke(); }
        // porta: rete dietro la linea, pali
        const gx = side ? LEN : -2;
        b.fillStyle = C.net; b.fillRect(gx, WID / 2 - M.GW, 2, M.GW * 2);
        b.save(); b.strokeStyle = C.post; b.lineWidth = 0.06; b.globalAlpha = 0.55;
        for (let k = 0; k <= 8; k++) line(b, gx, WID / 2 - M.GW + k * M.GW / 4, gx + 2, WID / 2 - M.GW + k * M.GW / 4);
        for (let k = 0; k <= 4; k++) line(b, gx + k * 0.5, WID / 2 - M.GW, gx + k * 0.5, WID / 2 + M.GW);
        b.restore();
        b.strokeStyle = C.post; b.lineWidth = 0.25;
        b.strokeRect(gx, WID / 2 - M.GW, 2, M.GW * 2);
        b.strokeStyle = C.line; b.lineWidth = Math.max(0.12, 1.4 / BS);
      }
      // cartelloni a bordo campo (fragola, ghianda, riccio)
      boards(b);
    }
    function line(b, x0, y0, x1, y1) { b.beginPath(); b.moveTo(x0, y0); b.lineTo(x1, y1); b.stroke(); }
    function circ(b, x, y, r) { b.beginPath(); b.arc(x, y, r, 0, TAU); b.stroke(); }
    function dot(b, x, y, r) { b.beginPath(); b.arc(x, y, r, 0, TAU); b.fillStyle = C.line; b.fill(); }
    function boards(b) {
      const cols = [C['board-1'], C['board-2'], C['board-3']];
      const strip = (x, y, w, h, horiz) => {
        const n = Math.round((horiz ? w : h) / 7);
        for (let i = 0; i < n; i++) {
          const c = cols[i % 3];
          b.fillStyle = c;
          if (horiz) b.fillRect(x + i * w / n, y, w / n - 0.2, h); else b.fillRect(x, y + i * h / n, w, h / n - 0.2);
          const cx = horiz ? x + (i + 0.5) * w / n : x + w / 2, cy = horiz ? y + h / 2 : y + (i + 0.5) * h / n;
          // piccolo disegno: fragola, ghianda, pallone
          b.fillStyle = i % 3 === 0 ? C.k0 : i % 3 === 1 ? C.acorn : C.ball;
          b.beginPath(); b.arc(cx, cy, Math.min(w, h) * (horiz ? 0.3 : 0.3), 0, TAU); b.fill();
          b.fillStyle = C['board-t'];
          b.fillRect(cx - (horiz ? 2 : 0.15), cy - (horiz ? 0.12 : 2), horiz ? 4 : 0.3, horiz ? 0.24 : 4);
        }
      };
      strip(-2, -5.4, LEN + 4, 1.1, true); strip(-2, WID + 4.3, LEN + 4, 1.1, true);
      strip(-5.4, -2, 1.1, WID / 2 - 3, false); strip(-5.4, WID / 2 + 5, 1.1, WID / 2 - 3, false);
      strip(LEN + 4.3, -2, 1.1, WID / 2 - 3, false); strip(LEN + 4.3, WID / 2 + 5, 1.1, WID / 2 - 3, false);
    }
    // pubblico: tanti musetti (orecchie tonde, a punta, lunghe) in file
    function crowd(b) {
      const cc = [C['crowd-1'], C['crowd-2'], C['crowd-3'], C['crowd-4']];
      const head = (x, y, i) => {
        const c = cc[i % 4], e = Math.floor(hash(i, 7) * 3);
        b.fillStyle = c;
        if (e === 0) { b.beginPath(); b.arc(x - 0.32, y - 0.32, 0.18, 0, TAU); b.arc(x + 0.32, y - 0.32, 0.18, 0, TAU); b.fill(); }
        else if (e === 1) { b.beginPath(); b.moveTo(x - 0.4, y - 0.1); b.lineTo(x - 0.28, y - 0.6); b.lineTo(x - 0.05, y - 0.3); b.moveTo(x + 0.4, y - 0.1); b.lineTo(x + 0.28, y - 0.6); b.lineTo(x + 0.05, y - 0.3); b.fill(); }
        else { b.fillRect(x - 0.3, y - 0.85, 0.16, 0.6); b.fillRect(x + 0.14, y - 0.85, 0.16, 0.6); }
        b.beginPath(); b.arc(x, y, 0.38, 0, TAU); b.fill();
        b.fillStyle = C.ink; b.fillRect(x - 0.17, y - 0.03, 0.08, 0.08); b.fillRect(x + 0.09, y - 0.03, 0.08, 0.08);
      };
      let i = 0;
      for (let r = 0; r < 5; r++) {
        const off = (r % 2) * 0.55;
        for (let x = -MX + 0.6 + off; x < LEN + MX; x += 1.1) {
          if (hash(i, r) > 0.12) { head(x, -6.6 - r * 1.2, i); head(x + 0.3, WID + 6.9 + r * 1.2, i + 3); }
          i++;
        }
        for (let y = -2 + off; y < WID + 2; y += 1.1) {
          if (hash(i, r + 9) > 0.15) { head(-6.6 - r * 1.2, y, i); head(LEN + 6.6 + r * 1.2, y, i + 5); }
          i++;
        }
      }
    }

    /* ---------- giocatori ---------- */
    function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function shirt(x, y, w, h, kit, gk, u) {
      const c1 = gk ? C['k' + kit.c2] : C['k' + kit.c1], c2 = gk ? C['k' + kit.c1] : C['k' + kit.c2];
      rr(x, y, w, h, 2.2 * u);
      g.fillStyle = c1; g.fill();
      if (!gk && kit.pat) {
        g.save(); g.clip();
        g.fillStyle = c2;
        if (kit.pat === 1) { g.fillRect(x + w * 0.22, y, w * 0.16, h); g.fillRect(x + w * 0.62, y, w * 0.16, h); }
        else if (kit.pat === 2) g.fillRect(x, y + h * 0.35, w, h * 0.3);
        else if (kit.pat === 3) g.fillRect(x + w / 2, y, w / 2, h);
        else if (kit.pat === 4) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.35, y); g.lineTo(x + w, y + h * 0.75); g.lineTo(x + w, y + h); g.lineTo(x + w * 0.7, y + h); g.lineTo(x, y + h * 0.25); g.fill(); }
        else if (kit.pat === 5) { g.fillRect(x, y, w / 2, h / 2); g.fillRect(x + w / 2, y + h / 2, w / 2, h / 2); }
        g.restore();
      }
      g.lineWidth = Math.max(1, u * 0.8); g.strokeStyle = C.ink; rr(x, y, w, h, 2.2 * u); g.stroke();
    }
    function head(x, y, r, sp, fx, fy, u) {
      const d = A.SP[sp] || A.SP.bear, c = C['sp-' + sp], c2 = C['sp-' + sp + '-2'];
      g.lineWidth = Math.max(0.8, u * 0.7); g.strokeStyle = C.ink;
      const blob = (bx, by, br, col) => { g.beginPath(); g.arc(bx, by, br, 0, TAU); g.fillStyle = col; g.fill(); g.stroke(); };
      if (d.ear === 'round' || d.ear === 'fluff' || d.ear === 'big') { const k = d.ear === 'big' ? 0.55 : d.ear === 'fluff' ? 0.5 : 0.38; blob(x - r * 0.75, y - r * 0.7, r * k, c2); blob(x + r * 0.75, y - r * 0.7, r * k, c2); }
      else if (d.ear === 'long') { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 0.4, y - r * 1.3, r * 0.26, r * 0.7, 0, 0, TAU); g.fillStyle = c; g.fill(); g.stroke(); } }
      else if (d.ear === 'tri' || d.ear === 'tuft') { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * r * 0.95, y - r * 0.2); g.lineTo(x + s * r * 0.7, y - r * 1.3); g.lineTo(x + s * r * 0.15, y - r * 0.75); g.closePath(); g.fillStyle = d.ear === 'tuft' ? c2 : c; g.fill(); g.stroke(); } }
      else if (d.ear === 'spike') { g.beginPath(); for (let k = 0; k <= 6; k++) { const a = Math.PI * (1.05 + k * 0.15); g.lineTo(x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45); g.lineTo(x + Math.cos(a + 0.075) * r * 0.9, y + Math.sin(a + 0.075) * r * 0.9); } g.fillStyle = c2; g.fill(); g.stroke(); }
      else if (d.ear === 'flop') { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 0.95, y + r * 0.1, r * 0.3, r * 0.6, 0, 0, TAU); g.fillStyle = c2; g.fill(); g.stroke(); } }
      else if (d.ear === 'wool') { blob(x - r * 0.6, y - r * 0.75, r * 0.4, c2); blob(x, y - r * 0.95, r * 0.42, c2); blob(x + r * 0.6, y - r * 0.75, r * 0.4, c2); }
      else if (d.ear === 'bump') { blob(x - r * 0.45, y - r * 0.75, r * 0.38, c); blob(x + r * 0.45, y - r * 0.75, r * 0.38, c); }
      blob(x, y, r, c);
      const back = fy < -0.45;   // di spalle: niente occhi
      if (back) return;
      const ox = fx * r * 0.35, oy = Math.max(0, fy) * r * 0.15;
      if (d.mark === 'patch') { g.fillStyle = c2; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + ox + s * r * 0.36, y + oy, r * 0.26, r * 0.32, 0, 0, TAU); g.fill(); } }
      else if (d.mark === 'mask') { g.fillStyle = c2; g.fillRect(x + ox - r * 0.75, y + oy - r * 0.2, r * 1.5, r * 0.38); }
      else if (d.mark === 'face' || d.mark === 'cheek') { g.fillStyle = c2; g.beginPath(); g.ellipse(x + ox * 0.6, y + r * 0.35, r * 0.62, r * 0.48, 0, 0, TAU); g.fill(); }
      else if (d.mark === 'stripe') { g.strokeStyle = c2; g.beginPath(); g.moveTo(x, y - r * 0.9); g.lineTo(x, y - r * 0.5); g.stroke(); g.strokeStyle = C.ink; }
      const ey = d.ear === 'bump' ? y - r * 0.75 : y + oy, sep = r * 0.36;
      g.fillStyle = C.ink;
      g.fillRect(x + ox - sep - u * 0.5, ey - u * 0.6, u * 1.1, u * 1.3); g.fillRect(x + ox + sep - u * 0.5, ey - u * 0.6, u * 1.1, u * 1.3);
      if (d.mark === 'beak') { g.fillStyle = C.beak; g.beginPath(); g.moveTo(x + ox - u, y + r * 0.3); g.lineTo(x + ox + u, y + r * 0.3); g.lineTo(x + ox, y + r * 0.6); g.fill(); }
      g.fillStyle = C.blush; g.globalAlpha = 0.7; g.fillRect(x + ox - r * 0.7, y + r * 0.35, r * 0.3, r * 0.16); g.fillRect(x + ox + r * 0.4, y + r * 0.35, r * 0.3, r * 0.16); g.globalAlpha = 1;
    }
    // un giocatore: (x, y) = piedi sullo schermo; u = unità (≈ 0,1 m)
    function player(p, i, x, y, kit, u, now, act) {
      const [fx, fy] = dirS(p.fx, p.fy);
      const gk = p.s === 0;
      g.fillStyle = C.shadow; g.beginPath(); g.ellipse(x, y, 5 * u, 1.8 * u, 0, 0, TAU); g.fill();
      if (act) {
        g.strokeStyle = C.active; g.lineWidth = Math.max(1.5, u * 1.2);
        g.beginPath(); g.ellipse(x, y, 7 * u, 2.8 * u, 0, 0, TAU); g.stroke();
      }
      const lying = p.a === 'slide' || p.a === 'dive' || (p.a === 'fall' && p.at > 0.12);
      if (lying) {
        // sdraiato nella direzione del movimento (scivolata pulita o tuffo)
        const [vx, vy] = dirS(p.vx, p.vy), vl = Math.hypot(vx, vy);
        const ang = vl > 0.5 ? Math.atan2(vy, vx) : Math.atan2(fy, fx);
        g.save(); g.translate(x, y - 3 * u); g.rotate(ang);
        g.strokeStyle = C.ink; g.lineWidth = Math.max(1.5, u * 1.4); g.lineCap = 'round';
        g.beginPath(); g.moveTo(-3 * u, -1.5 * u); g.lineTo(-9 * u, -2.5 * u); g.moveTo(-3 * u, 1.5 * u); g.lineTo(-9 * u, 2.5 * u); g.stroke();
        shirt(-4 * u, -4 * u, 9 * u, 8 * u, kit, gk, u);
        if (p.a === 'dive') { g.strokeStyle = C['skin-gk']; g.beginPath(); g.moveTo(4 * u, -3 * u); g.lineTo(9 * u, -4 * u); g.moveTo(4 * u, 3 * u); g.lineTo(9 * u, 4 * u); g.stroke(); }
        g.restore();
        head(x + Math.cos(ang) * 7 * u, y - 3 * u + Math.sin(ang) * 7 * u, 4.2 * u, p.sp, fx, Math.max(0, fy), u);
        return;
      }
      const sp = Math.hypot(p.vx, p.vy);
      const jump = p.a === 'celeb' ? Math.abs(Math.sin(now / 140 + i)) * 4 * u : p.a === 'head' ? 3 * u : 0;
      const yb = y - jump;
      // gambe che corrono
      const sw = sp > 0.4 ? Math.sin(ph[i]) * Math.min(1, sp / 5) * 3 * u : 0;
      g.strokeStyle = C.ink; g.lineWidth = Math.max(1.6, u * 1.5); g.lineCap = 'round';
      g.beginPath();
      if (p.a === 'kick') { g.moveTo(x - 1.5 * u, yb - 6 * u); g.lineTo(x - 1.5 * u, yb); g.moveTo(x + 1.5 * u, yb - 6 * u); g.lineTo(x + 1.5 * u + fx * 5 * u, yb - 2 * u + fy * 3 * u); }
      else { g.moveTo(x - 1.5 * u, yb - 6 * u); g.lineTo(x - 1.5 * u + sw * (port ? 0.4 : 1), yb - Math.max(0, sw) * 0.3); g.moveTo(x + 1.5 * u, yb - 6 * u); g.lineTo(x + 1.5 * u - sw * (port ? 0.4 : 1), yb + Math.min(0, sw) * 0.3); }
      g.stroke();
      // pantaloncini, maglia, braccia
      g.fillStyle = C['k' + kit.sh]; g.fillRect(x - 3.6 * u, yb - 8 * u, 7.2 * u, 3 * u);
      shirt(x - 4.5 * u, yb - 15.5 * u, 9 * u, 8.5 * u, kit, gk, u);
      const arm = p.a === 'celeb' ? -6 * u : p.a === 'throw' ? -8 * u : sw * 0.6;
      g.fillStyle = gk ? C['skin-gk'] : C['sp-' + p.sp];
      g.beginPath(); g.arc(x - 5.4 * u, yb - 12 * u + arm, 1.5 * u, 0, TAU); g.arc(x + 5.4 * u, yb - 12 * u - (p.a === 'celeb' || p.a === 'throw' ? -arm : arm), 1.5 * u, 0, TAU); g.fill();
      // numero sulla schiena (di spalle) o sul petto piccolo
      if (u >= 0.75) {
        g.fillStyle = C.hi; g.strokeStyle = C.ink; g.lineWidth = Math.max(1, u * 0.9);
        g.font = `700 ${Math.round(5.4 * u)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.strokeText(String(p.num), x, yb - 11 * u); g.fillText(String(p.num), x, yb - 11 * u);
      }
      head(x, yb - 19 * u, 4.4 * u, p.sp, fx, fy, u);
    }

    /* ---------- palla, bandierine, tabellone, radar ---------- */
    function ball(b, bx, by, bz, u, now) {
      const x = sx(bx, by), y = sy(bx, by);
      const r = Math.max(2.4, 0.42 * S) * (1 + bz * 0.035);
      g.fillStyle = C.shadow; g.beginPath(); g.ellipse(x + bz * S * 0.25, y + bz * S * 0.1, r * 1.05, r * 0.5, 0, 0, TAU); g.fill();
      const yy = y - bz * S * 0.9;
      g.fillStyle = C.ball; g.strokeStyle = C.ink; g.lineWidth = Math.max(1, u * 0.7);
      g.beginPath(); g.arc(x, yy, r, 0, TAU); g.fill(); g.stroke();
      const a = (bx + by) * 1.7;
      g.fillStyle = C['ball-2'];
      g.beginPath(); g.arc(x + Math.cos(a) * r * 0.35, yy + Math.sin(a) * r * 0.35, r * 0.34, 0, TAU); g.fill();
    }
    function flags(now) {
      for (const [x, y] of [[0, 0], [0, WID], [LEN, 0], [LEN, WID]]) {
        const X = sx(x, y), Y = sy(x, y);
        if (X < -30 || X > W + 30 || Y < -30 || Y > H + 30) continue;
        const h = 2.2 * S, wv = Math.sin(now / 180 + x) * 0.35 * S;
        g.strokeStyle = C.ink; g.lineWidth = Math.max(1.2, S * 0.12);
        g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - h); g.stroke();
        g.fillStyle = (x + y) % 2 ? C.flag : C['flag-2'];
        g.beginPath(); g.moveTo(X, Y - h); g.quadraticCurveTo(X + 0.6 * S, Y - h + wv, X + 1.3 * S, Y - h + 0.4 * S + wv); g.lineTo(X, Y - h + 0.8 * S); g.fill(); g.stroke();
      }
    }
    // tabellone luminoso in tribuna (sopra il centrocampo)
    function scoreboard(m, now) {
      const x = LEN / 2, y = -9.5;
      const X = sx(x, y), Y = sy(x, y), w = 18 * S, h = 5 * S;
      if (X < -w || X > W + w || Y < -h * 2 || Y > H + h * 2) return;
      g.save(); g.translate(X, Y); if (port) g.rotate(-Math.PI / 2);
      g.fillStyle = C['led-bg']; rr(-w / 2, -h / 2, w, h, S * 0.6); g.fill();
      g.strokeStyle = C.ink; g.lineWidth = Math.max(1.5, S * 0.15); g.stroke();
      g.fillStyle = flash > 0 && Math.floor(now / 150) % 2 ? C['led-2'] : C.led;
      g.font = `700 ${Math.round(h * 0.42)}px system-ui, sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const txt = flash > 0 ? (Math.floor(now / 300) % 2 ? A.L('fm_goal') : `${m.tm[flashSide].short}`)
        : ledT > 0 ? (Math.floor(now / 350) % 2 ? A.L(ledK).toUpperCase() : `${m.tm[0].short} ${m.sc[0]} - ${m.sc[1]} ${m.tm[1].short}`)
          : `${m.tm[0].short} ${m.sc[0]} - ${m.sc[1]} ${m.tm[1].short}`;
      g.fillText(txt, 0, -h * 0.12);
      g.font = `600 ${Math.round(h * 0.22)}px system-ui, sans-serif`;
      g.fillStyle = C['led-2'];
      g.fillText(m.so ? `${A.L('fm_pens')} ${m.so.g[0]} - ${m.so.g[1]}` : `${M.minute(m)}'`, 0, h * 0.3);
      g.restore();
    }
    // guardalinee: uno sulla fascia di sopra (metà x < 52,5), uno su quella di sotto; seguono la linea del fuorigioco
    function linesmen(m, u, now, dt) {
      for (let k = 0; k < 2; k++) {
        // la linea del fuorigioco di chi difende la porta di quella metà: palla o penultimo difendente, non oltre metà campo
        const dt0 = m.tm[0].dir > 0 === !k ? 0 : 1, xs = [];
        for (const p of m.pl) if (p.t === dt0 && !p.off) xs.push(p.x);
        xs.sort((a, b) => a - b);
        const line = k ? Math.max(LEN / 2, m.b.x, xs[xs.length - 2] || LEN) : Math.min(LEN / 2, m.b.x, xs[1] || 0);
        const want = offT > 0 && (offX < LEN / 2) === !k ? offX : line;
        lin[k] += (want - lin[k]) * Math.min(1, dt * 3);
        const up = offT > 0 && (offX < LEN / 2) === !k;
        const wy = k ? WID + 1.3 : -1.3;
        let X = sx(lin[k], wy), Y = sy(lin[k], wy);
        // con la bandierina alzata il guardalinee resta visibile anche fuori inquadratura (al bordo dello schermo)
        if (up) { X = Math.max(16, Math.min(W - 34, X)); Y = Math.max(90, Math.min(H - 20, Y)); }
        if (X < -30 || X > W + 30 || Y < -40 || Y > H + 30) continue;
        g.fillStyle = C.shadow; g.beginPath(); g.ellipse(X, Y, 4 * u, 1.5 * u, 0, 0, TAU); g.fill();
        g.strokeStyle = C.ink; g.lineWidth = Math.max(1.4, u * 1.3); g.lineCap = 'round';
        g.beginPath(); g.moveTo(X - 1.3 * u, Y - 5 * u); g.lineTo(X - 1.3 * u, Y); g.moveTo(X + 1.3 * u, Y - 5 * u); g.lineTo(X + 1.3 * u, Y); g.stroke();
        g.fillStyle = C['led-bg']; rr(X - 3.6 * u, Y - 12.5 * u, 7.2 * u, 7.5 * u, 2 * u); g.fill(); g.stroke();
        g.fillStyle = C['sp-hedgehog']; g.beginPath(); g.arc(X, Y - 15.5 * u, 3.4 * u, 0, TAU); g.fill(); g.stroke();
        // bandierina: in basso col braccio, alzata e sventolante al fuorigioco
        const fx = X + 4.5 * u, fy = up ? Y - 26 * u : Y - 9 * u, wv = up ? Math.sin(now / 90) * 2 * u : 0;
        g.beginPath(); g.moveTo(X + 3 * u, Y - 10 * u); g.lineTo(fx, fy + (up ? 8 * u : 6 * u)); g.stroke();
        g.lineWidth = Math.max(1.2, u); g.beginPath(); g.moveTo(fx, fy + (up ? 8 * u : 6 * u)); g.lineTo(fx, fy); g.stroke();
        const fw = up ? 10 * u : 4 * u;
        g.fillStyle = C.flag; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + fw, fy + wv); g.lineTo(fx + fw, fy + fw * 0.7 + wv); g.lineTo(fx, fy + fw * 0.7); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = C['flag-2']; g.fillRect(fx + fw * 0.5, fy + wv * 0.5, fw * 0.5, fw * 0.35);
      }
    }
    // riga del fuorigioco (tratteggiata) dove l'attaccante ha giocato la palla
    function offLineDraw() {
      if (offT <= 0) return;
      g.save(); g.strokeStyle = C.flag; g.lineWidth = Math.max(2, S * 0.18); g.setLineDash([S * 0.8, S * 0.6]); g.globalAlpha = Math.min(1, offT);
      g.beginPath(); g.moveTo(sx(offX, 0), sy(offX, 0)); g.lineTo(sx(offX, WID), sy(offX, WID)); g.stroke(); g.restore();
    }
    // mirino sulla porta per il rigore da tirare
    function aimMark(pen, now) {
      const y = WID / 2 + pen.aim * 3.3, X = sx(pen.gx, y), Y = sy(pen.gx, y), r = Math.max(5, S * 0.55) * (1 + Math.sin(now / 160) * 0.12);
      g.save(); g.strokeStyle = C.active; g.lineWidth = Math.max(2, S * 0.16);
      g.beginPath(); g.arc(X, Y, r, 0, TAU); g.moveTo(X - r * 1.5, Y); g.lineTo(X - r * 0.5, Y); g.moveTo(X + r * 0.5, Y); g.lineTo(X + r * 1.5, Y);
      g.moveTo(X, Y - r * 1.5); g.lineTo(X, Y - r * 0.5); g.moveTo(X, Y + r * 0.5); g.lineTo(X, Y + r * 1.5); g.stroke();
      g.strokeStyle = C.ink; g.lineWidth = 1; g.beginPath(); g.arc(X, Y, r + 1.5, 0, TAU); g.stroke(); g.restore();
    }
    function radar(m, top) {
      const rw = port ? 46 : 70, rh = port ? 70 : 46, x0 = W - rw - 8, y0 = top || !port ? 56 : H - rh - 8;
      g.fillStyle = C['radar-bg']; rr(x0, y0, rw, rh, 6); g.fill();
      g.strokeStyle = C['radar-line']; g.lineWidth = 1; g.stroke();
      const px = (x, y) => (port ? x0 + (y / WID) * rw : x0 + (x / LEN) * rw), py = (x, y) => (port ? y0 + (1 - x / LEN) * rh : y0 + (y / WID) * rh);
      g.beginPath(); if (port) { g.moveTo(x0, y0 + rh / 2); g.lineTo(x0 + rw, y0 + rh / 2); } else { g.moveTo(x0 + rw / 2, y0); g.lineTo(x0 + rw / 2, y0 + rh); } g.stroke();
      for (let i = 0; i < m.pl.length; i++) {
        const p = m.pl[i];
        if (p.off) continue;
        const X = px(p.x, p.y), Y = py(p.x, p.y);
        g.fillStyle = C['k' + m.tm[p.t].kit.c1]; g.strokeStyle = C.ink; g.lineWidth = 1;
        // casa = cerchio, trasferta = quadrato (non solo il colore)
        if (p.t === 0) { g.beginPath(); g.arc(X, Y, 2.3, 0, TAU); g.fill(); g.stroke(); } else { g.fillRect(X - 2, Y - 2, 4, 4); g.strokeRect(X - 2, Y - 2, 4, 4); }
      }
      g.fillStyle = C.ball; g.strokeStyle = C.ink;
      g.beginPath(); g.arc(px(m.b.x, m.b.y), py(m.b.x, m.b.y), 2, 0, TAU); g.fill(); g.stroke();
    }

    /* ---------- fotogramma ---------- */
    // posizioni prima del passo del motore (per l'interpolazione)
    function snap(m) {
      for (let i = 0; i < m.pl.length; i++) { prev[i * 2] = m.pl[i].x; prev[i * 2 + 1] = m.pl[i].y; }
      prev[48] = m.b.x; prev[49] = m.b.y; prev[50] = m.b.z;
      have = true;
    }
    function event(e) {
      if (e.k === 'goal') { exc = 3.2; flash = 3; flashSide = e.side; burst(); }
      else if (e.k === 'save' || e.k === 'post') exc = Math.max(exc, 1.2);
      else if (e.k === 'shot') exc = Math.max(exc, 0.6);
      else if (e.k === 'offside') { offT = 2.6; offX = e.x; ledT = 2.6; ledK = 'fm_offside'; }
      else if (e.k === 'pen') { ledT = 3; ledK = 'fm_pen'; exc = Math.max(exc, 1.5); }
    }
    function burst() {
      confetti = [];
      for (let i = 0; i < 70; i++) confetti.push({ x: Math.random() * W, y: -10 - Math.random() * H * 0.4, vx: (Math.random() - 0.5) * 40, vy: 60 + Math.random() * 90, c: 'k' + (i % 12), r: Math.random() * TAU });
    }
    // alpha: frazione del passo (0..1) per l'interpolazione; opts: { act, mine, calm }
    function draw(m, alpha, now, dt, opts) {
      opts = opts || {};
      background();
      const L = (a, b) => (have ? a + (b - a) * alpha : b);
      const bx = L(prev[48], m.b.x), by = L(prev[49], m.b.y), bz = L(prev[50], m.b.z);
      // telecamera: segue la palla con un po' di anticipo e dolcezza, resta dentro il mondo
      const lead = 0.35;
      let tx = bx + m.b.vx * lead, ty = by + m.b.vy * lead;
      const vw = (port ? H : W) / S, vh = (port ? W : H) / S;
      tx = Math.max(-MX + vw / 2, Math.min(LEN + MX - vw / 2, tx));
      ty = Math.max(-MY + vh / 2, Math.min(WID + MY - vh / 2, ty));
      const k = Math.min(1, dt * (opts.calm ? 2.5 : 4.5));
      cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
      if (vw > LEN + MX * 2) cam.x = LEN / 2;
      if (vh > WID + MY * 2) cam.y = WID / 2;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = C.stand; g.fillRect(0, 0, W, H);
      const s0 = S / BS;
      if (port) g.drawImage(bg, sx(LEN + MX, -MY), sy(LEN + MX, -MY), bg.width * s0, bg.height * s0);
      else g.drawImage(bg, sx(-MX, -MY), sy(-MX, -MY), bg.width * s0, bg.height * s0);
      flags(now);
      scoreboard(m, now);
      offLineDraw();
      // giocatori in ordine di profondità (chi è più in basso sullo schermo sta davanti)
      const u = S * 0.1, ord = [];
      for (let i = 0; i < m.pl.length; i++) {
        const p = m.pl[i];
        if (p.off) continue;
        const x = L(prev[i * 2], p.x), y = L(prev[i * 2 + 1], p.y);
        ph[i] += Math.hypot(p.vx, p.vy) * dt * 2.6;
        ord.push([sy(x, y), sx(x, y), i]);
      }
      ord.sort((a, b) => a[0] - b[0]);
      let ballDone = false;
      const bsy = sy(bx, by);
      for (const [Y, X, i] of ord) {
        if (!ballDone && Y > bsy) { ball(m.b, bx, by, bz, u, now); ballDone = true; }
        if (X < -40 || X > W + 40 || Y < -40 || Y > H + 60) continue;
        player(m.pl[i], i, X, Y, m.tm[m.pl[i].t].kit, u, now, opts.act === i);
      }
      if (!ballDone) ball(m.b, bx, by, bz, u, now);
      linesmen(m, u, now, dt);
      if (opts.pen) aimMark(opts.pen, now);
      // freccetta sopra il giocatore attivo
      if (opts.act >= 0 && m.pl[opts.act] && !m.pl[opts.act].off) {
        const p = m.pl[opts.act], X = sx(L(prev[opts.act * 2], p.x), L(prev[opts.act * 2 + 1], p.y)), Y = sy(L(prev[opts.act * 2], p.x), L(prev[opts.act * 2 + 1], p.y)) - 27 * u;
        g.fillStyle = C.active; g.strokeStyle = C.ink; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(X - 4, Y - 6); g.lineTo(X + 4, Y - 6); g.lineTo(X, Y); g.closePath(); g.fill(); g.stroke();
      }
      // luci dello stadio di notte
      if (+C.night > 0) { g.fillStyle = C.light; g.globalAlpha = 0.22; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      if (confetti.length && !opts.calm) {
        for (const c of confetti) { c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 6; g.fillStyle = C[c.c]; g.fillRect(c.x, c.y, 5, 3 + Math.sin(c.r) * 2); }
        confetti = confetti.filter((c) => c.y < H + 10);
      }
      if (opts.radar !== false) radar(m, opts.radarTop);
      if (exc > 0) exc -= dt;
      if (flash > 0) flash -= dt;
      if (offT > 0) offT -= dt;
      if (ledT > 0) ledT -= dt;
    }
    function theme(c) { C = c; bgKey = ''; }
    return { resize, theme, draw, snap, event, toWorld, sx, sy, get port() { return port; }, get S() { return S; }, get excitement() { return Math.max(0, exc); } };
  }
  HH.fmPitch = { create, TOK };
})(typeof globalThis !== 'undefined' ? globalThis : window);
