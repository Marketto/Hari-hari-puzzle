/* toon3d — piccolo motore 3D software con cel shading, condiviso (niente DOM, si prova in Node).
 * Stessa tecnica dei kart di Hari Rally (rally-3d.js / rally-karts.js), rifatta su CPU per i giochi che disegnano in
 * un buffer di pixel Uint32 (Hari Merenda, raycasting senza WebGL):
 *  - modelli fatti di PRIMITIVE (ellissoidi, coni, cilindri, scatole) messe in posa con matrici M4(x, y, z, rx, ry, rz,
 *    sx, sy, sz) come la merge() di Rally, fuse in una mesh unica con il colore per triangolo;
 *  - luce a FASCE: tre livelli come la gradientMap 128/196/255 dei MeshToonMaterial di Rally (BANDS), ombra tinta;
 *  - CONTORNO scuro: dove Rally usa il guscio rovesciato (BackSide, ingrandito di `ol`), qui un passaggio in spazio
 *    schermo sullo z-buffer e sul buffer degli id: silhouette verso lo sfondo più lontano e pieghe fra parti diverse
 *    (le parti con `ol` > 0 hanno un gruppo proprio, come le parti col contorno in Rally); 1 px, 2 px da vicino;
 *  - OSSA: ogni parte appartiene a un osso (perno + rotazione + scala + spostamento, gerarchia) → animazioni;
 *  - LOD: le parti `lod: 1` (dettagli) spariscono da lontano e le sfere hanno meno spicchi.
 * Profondità: z-buffer condiviso con chi disegna il mondo, in 1/distanza (0 = cielo); il modello vince solo dove è più
 * vicino, così muri, gradini e porte lo coprono pixel per pixel. Nessuna allocazione nel disegno.
 *
 * API: HH.toon3d = { BANDS, M4, MQ, onSurf, builder(), poseMats(mesh, pose, out), renderer() }.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  if (HH.toon3d) return;
  // fasce di luce come la gradientMap di Rally (128, 196, 255) e soglie sull'intensità mezza-Lambert
  const BANDS = [128 / 255, 196 / 255, 1];
  const CUT = [0.42, 0.7];

  /* ---------- matrici 3×4 (righe: [m00 m01 m02 tx | m10 m11 m12 ty | m20 m21 m22 tz]) ---------- */
  function M4(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, o) {
    // rotazione di Eulero XYZ come three.js: R = Rx · Ry · Rz
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    const ae = a * e, af = a * f, be = b * e, bf = b * f;
    const m = o || new Float32Array(12);
    m[0] = c * e * sx; m[1] = -c * f * sy; m[2] = d * sz; m[3] = x;
    m[4] = (af + be * d) * sx; m[5] = (ae - bf * d) * sy; m[6] = -b * c * sz; m[7] = y;
    m[8] = (bf - ae * d) * sx; m[9] = (be + af * d) * sy; m[10] = a * c * sz; m[11] = z;
    return m;
  }
  // matrice che porta l'asse y lungo la direzione (dx, dy, dz) con la base nel punto (x, y, z) (come MQ dei kart)
  function MQ(x, y, z, dx, dy, dz, sx, sy, sz) {
    const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    // asse x perpendicolare: (y × d) o, se d è quasi verticale, (z × d)
    let ux = dz, uy = 0, uz = -dx;
    if (Math.abs(dy) > 0.95) { ux = 1; uy = 0; uz = 0; }
    let ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    // z = x × y
    let wx = uy * dz - uz * dy, wy = uz * dx - ux * dz, wz = ux * dy - uy * dx;
    ul = Math.hypot(wx, wy, wz) || 1; wx /= ul; wy /= ul; wz /= ul;
    // x = y × z (base ortonormale destra)
    ux = dy * wz - dz * wy; uy = dz * wx - dx * wz; uz = dx * wy - dy * wx;
    const m = new Float32Array(12);
    m[0] = ux * sx; m[1] = dx * sy; m[2] = wx * sz; m[3] = x + dx * sy * 0.5;
    m[4] = uy * sx; m[5] = dy * sy; m[6] = wy * sz; m[7] = y + dy * sy * 0.5;
    m[8] = uz * sx; m[9] = dz * sy; m[10] = wz * sz; m[11] = z + dz * sy * 0.5;
    return m;
  }
  // punto e normale sulla superficie di un ellissoide (centro c, semiassi r) a imbardata u e beccheggio v (radianti):
  // u = 0, v = 0 è il davanti (+z); u > 0 verso destra (+x), v > 0 verso l'alto
  function onSurf(cx, cy, cz, rx, ry, rz, u, v) {
    const ox = Math.sin(u) * Math.cos(v), oy = Math.sin(v), oz = Math.cos(u) * Math.cos(v);
    const nx = ox / rx, ny = oy / ry, nz = oz / rz, nl = Math.hypot(nx, ny, nz);
    return { x: cx + ox * rx, y: cy + oy * ry, z: cz + oz * rz, nx: nx / nl, ny: ny / nl, nz: nz / nl };
  }
  // matrice di un pezzo appoggiato su una superficie: z locale lungo la normale (schiacciato in sz)
  function onto(p, sx, sy, sz, lift = 0) {
    const m = MQ(0, 0, 0, p.nx, p.ny, p.nz, 1, 1, 1);
    // MQ allinea y alla normale: ruoto la base perché sia z a seguire la normale, y verso l'alto
    // colonne: x = (m0, m4, m8), y(normale) = (m1, m5, m9), z = (m2, m6, m10)
    const nX = m[1], nY = m[5], nZ = m[9];
    // up proiettato sul piano tangente
    let yx = -nX * nY, yy = 1 - nY * nY, yz = -nZ * nY;
    let l = Math.hypot(yx, yy, yz);
    if (l < 1e-3) { yx = 0; yy = 0; yz = -1; l = 1; }
    yx /= l; yy /= l; yz /= l;
    // x = y × z
    const xx = yy * nZ - yz * nY, xy = yz * nX - yx * nZ, xz = yx * nY - yy * nX;
    const o = new Float32Array(12);
    o[0] = xx * sx; o[1] = yx * sy; o[2] = nX * sz; o[3] = p.x + nX * lift;
    o[4] = xy * sx; o[5] = yy * sy; o[6] = nY * sz; o[7] = p.y + nY * lift;
    o[8] = xz * sx; o[9] = yz * sy; o[10] = nZ * sz; o[11] = p.z + nZ * lift;
    return o;
  }

  /* ---------- primitive unitarie (avvolgimento esterno, regola della mano destra) ---------- */
  const PRIM = {};
  function prim(key, make) { if (!PRIM[key]) PRIM[key] = make(); return PRIM[key]; }
  // sfera di raggio 1: seg spicchi, ring anelli
  function sphere(seg, ring) {
    return prim(`s${seg}x${ring}`, () => {
      const p = [], n = [], t = [];
      for (let r = 0; r <= ring; r++) {
        const v = (r / ring) * Math.PI, y = Math.cos(v), s = Math.sin(v);
        for (let k = 0; k <= seg; k++) {
          const u = (k / seg) * Math.PI * 2, x = Math.sin(u) * s, z = Math.cos(u) * s;
          p.push(x, y, z); n.push(x, y, z);
        }
      }
      const row = seg + 1;
      for (let r = 0; r < ring; r++) for (let k = 0; k < seg; k++) {
        const a = r * row + k, b = a + 1, c = a + row, d = c + 1;
        if (r > 0) t.push(a, c, b);
        if (r < ring - 1) t.push(b, c, d);
      }
      return { p: new Float32Array(p), n: new Float32Array(n), t: new Uint16Array(t) };
    });
  }
  // cilindro (raggio 1, altezza 1, centrato), con tappi; cone = punta in alto (raggio sopra 0)
  function tube(seg, top, caps) {
    return prim(`c${seg}t${top}${caps ? 'c' : ''}`, () => {
      const p = [], n = [], t = [];
      const slope = 1 - top;   // pendenza per la normale del cono
      for (let k = 0; k <= seg; k++) {
        const u = (k / seg) * Math.PI * 2, x = Math.sin(u), z = Math.cos(u), l = Math.hypot(1, slope);
        p.push(x * top, 0.5, z * top); n.push(x / l, slope / l, z / l);
        p.push(x, -0.5, z); n.push(x / l, slope / l, z / l);
      }
      for (let k = 0; k < seg; k++) { const a = k * 2, b = a + 1, c = a + 2, d = a + 3; t.push(a, b, c); if (top > 0) t.push(c, b, d); else t.push(c, b, d); }
      if (caps) {
        const base = p.length / 3;
        p.push(0, -0.5, 0); n.push(0, -1, 0);
        for (let k = 0; k <= seg; k++) { const u = (k / seg) * Math.PI * 2; p.push(Math.sin(u), -0.5, Math.cos(u)); n.push(0, -1, 0); }
        for (let k = 0; k < seg; k++) t.push(base, base + 2 + k, base + 1 + k);
        if (top > 0) {
          const b2 = p.length / 3;
          p.push(0, 0.5, 0); n.push(0, 1, 0);
          for (let k = 0; k <= seg; k++) { const u = (k / seg) * Math.PI * 2; p.push(Math.sin(u) * top, 0.5, Math.cos(u) * top); n.push(0, 1, 0); }
          for (let k = 0; k < seg; k++) t.push(b2, b2 + 1 + k, b2 + 2 + k);
        }
      }
      return { p: new Float32Array(p), n: new Float32Array(n), t: new Uint16Array(t) };
    });
  }
  function box() {
    return prim('box', () => {
      const p = [], n = [], t = [];
      const F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      for (const [x, y, z] of F) {
        // due assi del piano: u, v con u × v = normale
        const u = Math.abs(y) ? [0, 0, 1] : [0, 1, 0];
        let v = [u[1] * z - u[2] * y, u[2] * x - u[0] * z, u[0] * y - u[1] * x];
        const b = p.length / 3;
        for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          p.push(x * 0.5 + (u[0] * a + v[0] * c) * 0.5, y * 0.5 + (u[1] * a + v[1] * c) * 0.5, z * 0.5 + (u[2] * a + v[2] * c) * 0.5);
          n.push(x, y, z);
        }
        // verifica avvolgimento: (p1 - p0) × (p2 - p0) deve puntare come la normale
        const P = (k) => [p[(b + k) * 3], p[(b + k) * 3 + 1], p[(b + k) * 3 + 2]];
        const e1 = P(1).map((q, i) => q - P(0)[i]), e2 = P(2).map((q, i) => q - P(0)[i]);
        const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        if (cr[0] * x + cr[1] * y + cr[2] * z > 0) t.push(b, b + 1, b + 2, b, b + 2, b + 3); else t.push(b, b + 2, b + 1, b, b + 3, b + 2);
        v = null;
      }
      return { p: new Float32Array(p), n: new Float32Array(n), t: new Uint16Array(t) };
    });
  }
  // geometrie per nome e livello di dettaglio (0 = vicino, 1 = lontano)
  function geo(name, lod) {
    switch (name) {
      // 0 vicino, 1 medio, 2 lontano
      case 'sph': return lod >= 2 ? sphere(6, 4) : lod ? sphere(8, 5) : sphere(11, 8);   // corpo, testa
      case 'sm': return lod >= 2 ? sphere(4, 3) : lod ? sphere(5, 4) : sphere(7, 5);     // pezzi piccoli
      case 'cone': return lod ? tube(lod >= 2 ? 4 : 5, 0, true) : tube(7, 0, true);
      case 'cyl': return lod ? tube(lod >= 2 ? 4 : 5, 1, true) : tube(7, 1, true);
      case 'trunc': return lod ? tube(lod >= 2 ? 4 : 5, 0.55, true) : tube(7, 0.55, true);
      case 'box': return box();
      default: throw new Error('toon3d: primitiva ' + name);
    }
  }

  /* ---------- costruttore di modelli: ossa + parti ---------- */
  function builder() {
    const bones = [{ name: 'root', parent: -1, px: 0, py: 0, pz: 0 }], parts = [], cols = [];
    let groups = 0;
    const B = {
      bone(name, parent, px = 0, py = 0, pz = 0) { bones.push({ name, parent: B.idx(parent || 'root'), px, py, pz }); return B; },
      idx(name) { const i = bones.findIndex((b) => b.name === name); if (i < 0) throw new Error('toon3d: osso ' + name); return i; },
      // part(osso, primitiva, colore (nome del token), matrice, opzioni { ol: contorno proprio, u: senza luce, lod: 1 dettaglio, dit: traforato })
      part(bone, prim0, col, m, o = {}) {
        let ci = cols.indexOf(col);
        if (ci < 0) { ci = cols.length; cols.push(col); }
        parts.push({ b: B.idx(bone), prim: prim0, c: ci, m, ol: o.ol ? ++groups : 0, u: !!o.u, lod: o.lod || 0, dit: o.dit || 0, ink: !!o.ink, grp: o.grp });
        return B;
      },
      newGroup() { return ++groups; },
      // fonde le parti → mesh per un livello di dettaglio
      build(lod) {
        let nv = 0, nt = 0;
        const use = parts.filter((p) => !(lod >= 1 && p.lod >= 1));
        use.forEach((p) => { const g = geo(p.prim, lod); nv += g.p.length / 3; nt += g.t.length / 3; });
        const vx = new Float32Array(nv), vy = new Float32Array(nv), vz = new Float32Array(nv), nx = new Float32Array(nv), ny = new Float32Array(nv), nz = new Float32Array(nv);
        const vb = new Uint8Array(nv), ta = new Uint16Array(nt), tb = new Uint16Array(nt), tc = new Uint16Array(nt), tcol = new Uint8Array(nt), tfl = new Uint8Array(nt), tgr = new Uint8Array(nt);
        let kv = 0, kt = 0;
        for (const p of use) {
          const g = geo(p.prim, lod), m = p.m, v0 = kv;
          // matrice delle normali (inversa trasposta della parte 3×3)
          const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g2 = m[8], h = m[9], k = m[10];
          const A = e * k - f * h, Bq = -(d * k - f * g2), Cq = d * h - e * g2;
          const D = -(b * k - c * h), E = a * k - c * g2, Fq = -(a * h - b * g2);
          const Gq = b * f - c * e, H = -(a * f - c * d), K = a * e - b * d;
          for (let i = 0; i < g.p.length; i += 3) {
            const x = g.p[i], y = g.p[i + 1], z = g.p[i + 2];
            vx[kv] = m[0] * x + m[1] * y + m[2] * z + m[3];
            vy[kv] = m[4] * x + m[5] * y + m[6] * z + m[7];
            vz[kv] = m[8] * x + m[9] * y + m[10] * z + m[11];
            const qx = g.n[i], qy = g.n[i + 1], qz = g.n[i + 2];
            let ox = A * qx + D * qy + Gq * qz, oy = Bq * qx + E * qy + H * qz, oz = Cq * qx + Fq * qy + K * qz;
            const l = Math.hypot(ox, oy, oz) || 1;
            nx[kv] = ox / l; ny[kv] = oy / l; nz[kv] = oz / l;
            vb[kv] = p.b;
            kv++;
          }
          // una matrice con determinante negativo (specchio) rovescia l'avvolgimento
          const det = a * A + b * Bq + c * Cq, flip = det < 0;
          for (let i = 0; i < g.t.length; i += 3) {
            ta[kt] = v0 + g.t[i]; tb[kt] = v0 + (flip ? g.t[i + 2] : g.t[i + 1]); tc[kt] = v0 + (flip ? g.t[i + 1] : g.t[i + 2]);
            tcol[kt] = p.c; tfl[kt] = (p.u ? 1 : 0) | (p.dit ? 2 : 0) | (p.ink ? 4 : 0) | (p.dit === 2 ? 8 : 0); tgr[kt] = p.grp != null ? p.grp : p.ol;
            kt++;
          }
        }
        return { nv, nt, vx, vy, vz, nx, ny, nz, vb, ta, tb, tc, tcol, tfl, tgr, bones, cols, nb: bones.length };
      },
      bones, parts, cols,
    };
    return B;
  }

  /* ---------- pose: { osso: { rx, ry, rz, tx, ty, tz, sx, sy, sz } } → matrici 3×4 per osso (in out) ---------- */
  const TMP = new Float32Array(12), TMP2 = new Float32Array(12);
  function mul(A, Bm, o) {
    const r0 = A[0] * Bm[0] + A[1] * Bm[4] + A[2] * Bm[8], r1 = A[0] * Bm[1] + A[1] * Bm[5] + A[2] * Bm[9], r2 = A[0] * Bm[2] + A[1] * Bm[6] + A[2] * Bm[10], r3 = A[0] * Bm[3] + A[1] * Bm[7] + A[2] * Bm[11] + A[3];
    const r4 = A[4] * Bm[0] + A[5] * Bm[4] + A[6] * Bm[8], r5 = A[4] * Bm[1] + A[5] * Bm[5] + A[6] * Bm[9], r6 = A[4] * Bm[2] + A[5] * Bm[6] + A[6] * Bm[10], r7 = A[4] * Bm[3] + A[5] * Bm[7] + A[6] * Bm[11] + A[7];
    const r8 = A[8] * Bm[0] + A[9] * Bm[4] + A[10] * Bm[8], r9 = A[8] * Bm[1] + A[9] * Bm[5] + A[10] * Bm[9], r10 = A[8] * Bm[2] + A[9] * Bm[6] + A[10] * Bm[10], r11 = A[8] * Bm[3] + A[9] * Bm[7] + A[10] * Bm[11] + A[11];
    o[0] = r0; o[1] = r1; o[2] = r2; o[3] = r3; o[4] = r4; o[5] = r5; o[6] = r6; o[7] = r7; o[8] = r8; o[9] = r9; o[10] = r10; o[11] = r11;
    return o;
  }
  const ID = M4();
  function poseMats(mesh, pose, out) {
    const bones = mesh.bones;
    for (let i = 0; i < bones.length; i++) {
      const b = bones[i], q = pose[b.name];
      const o = out.subarray(i * 12, i * 12 + 12);
      if (!q) { if (b.parent < 0) o.set(ID); else o.set(out.subarray(b.parent * 12, b.parent * 12 + 12)); continue; }
      // T(perno + t) · R · S · T(−perno)
      M4(b.px + (q.tx || 0), b.py + (q.ty || 0), b.pz + (q.tz || 0), q.rx || 0, q.ry || 0, q.rz || 0, q.sx == null ? 1 : q.sx, q.sy == null ? 1 : q.sy, q.sz == null ? 1 : q.sz, TMP);
      TMP[3] -= TMP[0] * b.px + TMP[1] * b.py + TMP[2] * b.pz;
      TMP[7] -= TMP[4] * b.px + TMP[5] * b.py + TMP[6] * b.pz;
      TMP[11] -= TMP[8] * b.px + TMP[9] * b.py + TMP[10] * b.pz;
      if (b.parent < 0) o.set(TMP); else mul(out.subarray(b.parent * 12, b.parent * 12 + 12), TMP, o);
    }
    return out;
  }

  /* ---------- disegno ---------- */
  function renderer() {
    let W = 0, H = 0, buf = null, zb = null, idb = null;
    const cam = { px: 0, py: 0, dX: 1, dY: 0, z: 0, proj: 1, hor: 0, cx: 0 };
    let cap = 0, SX = null, SY = null, IZ = null, LI = null, OK = null;
    const BM = new Float32Array(12 * 64), HB = new Uint8Array(64);
    // luce: dall'alto a sinistra e un po' da dietro chi guarda (come il sole di Rally alle spalle della camera), così il
    // lato verso il giocatore è chiaro e l'ombra cade sul fianco destro e sotto; i modelli che girano cambiano luce
    const L = { x: 0, y: 0, z: 1, f: -0.5, r: -0.42, u: 0.76 };
    function target(b, z, id, w, h) { buf = b; zb = z; idb = id; W = w; H = h; }
    function camera(px, py, a, z, proj, hor) { cam.px = px; cam.py = py; cam.dX = Math.cos(a); cam.dY = Math.sin(a); cam.z = z; cam.proj = proj; cam.hor = hor; cam.cx = W / 2; }
    // direzione della luce rispetto alla camera: f avanti, r destra, u su
    function light(f, r, u) { L.f = f; L.r = r; L.u = u; }
    function grow(n) {
      if (n <= cap) return;
      cap = Math.max(n, cap * 2, 512);
      SX = new Float32Array(cap); SY = new Float32Array(cap); IZ = new Float32Array(cap); LI = new Float32Array(cap); OK = new Uint8Array(cap);
    }
    // proietta un punto del modello (dopo la posa) → { x, y, iz } (per le Zzz, le barre della fame)
    function project(o, lx, ly, lz, out) {
      const ca = Math.cos(o.a), sa = Math.sin(o.a), s = o.s || 1, sy = o.sy || 1;
      const X = o.x + (-lx * sa + lz * ca) * s, Y = o.y + (lx * ca + lz * sa) * s, Z = o.z + ly * s * sy;
      const rx = X - cam.px, ry = Y - cam.py, d = cam.dX * rx + cam.dY * ry;
      if (d < 0.05) { out.ok = false; return out; }
      out.x = cam.cx + (cam.dX * ry - cam.dY * rx) * cam.proj / d; out.y = cam.hor - (Z - cam.z) * cam.proj / d; out.d = d; out.ok = true;
      return out;
    }
    /* disegna una mesh: mats = matrici delle ossa (poseMats), o = { x, y, z, a (imbardata), s (scala), sy (schiacciamento
     * verticale), id (1..255: per il contorno), dit (tutto traforato) }, pal = Uint32 per colore × 3 fasce (+ inchiostro in
     * pal.ink). Ritorna il riquadro a schermo in o.bx0..o.by1 e o.vis (almeno un pixel visibile). */
    function draw(mesh, mats, o, pal) {
      o.vis = false; o.bx0 = W; o.by0 = H; o.bx1 = -1; o.by1 = -1;
      grow(mesh.nv);
      const ca = Math.cos(o.a), sa = Math.sin(o.a), s = o.s || 1, ssy = o.sy || 1;
      const { px, py, dX, dY, z: cz, proj, hor, cx } = cam;
      { const lx = L.f * dX - L.r * dY, ly = L.f * dY + L.r * dX, ll = Math.hypot(lx, ly, L.u) || 1; L.x = lx / ll; L.y = ly / ll; L.z = L.u / ll; }
      // per osso: modello → camera (lat, su, profondità) e rotazione per le normali (nel mondo)
      const nb = mesh.nb;
      for (let i = 0; i < nb; i++) {
        const m = mats.subarray(i * 12, i * 12 + 12), k = i * 12;
        // mondo: X = ox + (−x·sa + z·ca)·s, Y = oy + (x·ca + z·sa)·s, Z = oz + y·s·sy
        for (let c = 0; c < 4; c++) {
          const mx = m[c], my = m[4 + c], mz = m[8 + c], t = c === 3 ? 1 : 0;
          const Xc = (-mx * sa + mz * ca) * s + (t ? o.x - px : 0), Yc = (mx * ca + mz * sa) * s + (t ? o.y - py : 0), Zc = my * s * ssy + (t ? o.z - cz : 0);
          BM[k + c] = dX * Yc - dY * Xc;     // laterale
          BM[k + 4 + c] = Zc;                // su
          BM[k + 8 + c] = dX * Xc + dY * Yc; // profondità
        }
      }
      for (let i = 0; i < nb; i++) { const k = i * 12; HB[i] = Math.abs(BM[k]) + Math.abs(BM[k + 1]) + Math.abs(BM[k + 2]) + Math.abs(BM[k + 4]) + Math.abs(BM[k + 5]) + Math.abs(BM[k + 6]) < 1e-7 ? 1 : 0; }
      let anyOk = false, x0 = W, y0 = H, x1 = -1, y1 = -1;
      const { vx, vy, vz, nx, ny, nz, vb } = mesh;
      for (let v = 0; v < mesh.nv; v++) {
        if (HB[vb[v]]) { OK[v] = 0; continue; }
        const k = vb[v] * 12, X = vx[v], Y = vy[v], Z = vz[v];
        const d = BM[k + 8] * X + BM[k + 9] * Y + BM[k + 10] * Z + BM[k + 11];
        if (d < 0.08) { OK[v] = 0; continue; }
        const lat = BM[k] * X + BM[k + 1] * Y + BM[k + 2] * Z + BM[k + 3];
        const up = BM[k + 4] * X + BM[k + 5] * Y + BM[k + 6] * Z + BM[k + 7];
        const iz = 1 / d, sxp = cx + lat * proj * iz, syp = hor - up * proj * iz;
        SX[v] = sxp; SY[v] = syp; IZ[v] = iz; OK[v] = 1; anyOk = true;
        if (sxp < x0) x0 = sxp; if (sxp > x1) x1 = sxp; if (syp < y0) y0 = syp; if (syp > y1) y1 = syp;
        // normale nel mondo (rotazione dell'osso + imbardata; la scala non uniforme è trascurata)
        const m = mats, j = vb[v] * 12, qx = nx[v], qy = ny[v], qz = nz[v];
        const mxn = m[j] * qx + m[j + 1] * qy + m[j + 2] * qz, myn = m[j + 4] * qx + m[j + 5] * qy + m[j + 6] * qz, mzn = m[j + 8] * qx + m[j + 9] * qy + m[j + 10] * qz;
        const NX = -mxn * sa + mzn * ca, NY = mxn * ca + mzn * sa, NZ = myn;
        const nl = Math.sqrt(NX * NX + NY * NY + NZ * NZ) || 1;
        LI[v] = 0.5 + 0.5 * (NX * L.x + NY * L.y + NZ * L.z) / nl;
      }
      if (!anyOk || x1 < 0 || y1 < 0 || x0 >= W || y0 >= H) return o;
      o.bx0 = Math.max(0, Math.floor(x0)); o.by0 = Math.max(0, Math.floor(y0)); o.bx1 = Math.min(W - 1, Math.ceil(x1)); o.by1 = Math.min(H - 1, Math.ceil(y1));
      const { ta, tb, tc, tcol, tfl, tgr } = mesh;
      const idHi = (o.id & 255) << 8, ditAll = !!o.dit, c0w = CUT[0], c1w = CUT[1];
      let vis = false;
      for (let t = 0; t < mesh.nt; t++) {
        const A = ta[t], Bv = tb[t], Cv = tc[t];
        if (!OK[A] || !OK[Bv] || !OK[Cv]) continue;
        const ax = SX[A], ay = SY[A], bx = SX[Bv], by = SY[Bv], cx2 = SX[Cv], cy2 = SY[Cv];
        const area = (bx - ax) * (cy2 - ay) - (by - ay) * (cx2 - ax);
        if (area <= 1e-6) continue;     // dietro (o di taglio)
        const minx = Math.max(0, Math.ceil(Math.min(ax, bx, cx2) - 0.5)), maxx = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx2) - 0.5));
        const miny = Math.max(0, Math.ceil(Math.min(ay, by, cy2) - 0.5)), maxy = Math.min(H - 1, Math.floor(Math.max(ay, by, cy2) - 0.5));
        if (minx > maxx || miny > maxy) continue;
        const inv = 1 / area;
        const fl = tfl[t], unlit = fl & 1, dit = ditAll || (fl & 2), sparse = fl & 8, ci = tcol[t] * 3;
        const id = idHi | tgr[t];
        const izA = IZ[A], izB = IZ[Bv], izC = IZ[Cv], lA = LI[A], lB = LI[Bv], lC = LI[Cv];
        // funzioni di bordo (w0 opposto ad A, w1 a B, w2 a C) nel centro del primo pixel e loro passi
        const px0 = minx + 0.5, py0 = miny + 0.5;
        const e0dx = -(cy2 - by), e0dy = cx2 - bx, e1dx = -(ay - cy2), e1dy = ax - cx2, e2dx = -(by - ay), e2dy = bx - ax;
        let w0r = (cx2 - bx) * (py0 - by) - (cy2 - by) * (px0 - bx);
        let w1r = (ax - cx2) * (py0 - cy2) - (ay - cy2) * (px0 - cx2);
        let w2r = (bx - ax) * (py0 - ay) - (by - ay) * (px0 - ax);
        // profondità e luce lineari sullo schermo: passi per pixel
        const dz = (e0dx * izA + e1dx * izB + e2dx * izC) * inv, dl = (e0dx * lA + e1dx * lB + e2dx * lC) * inv;
        const c0 = pal[ci], c1 = pal[ci + 1], c2 = pal[ci + 2];
        for (let y = miny; y <= maxy; y++, w0r += e0dy, w1r += e1dy, w2r += e2dy) {
          // tratto della riga dentro il triangolo (intersezione dei tre semipiani)
          let xs = minx, xe = maxx;
          if (e0dx > 0) { const k = Math.ceil(-w0r / e0dx); if (k > 0) xs = Math.max(xs, minx + k); } else if (e0dx < 0) xe = Math.min(xe, minx + Math.floor(w0r / -e0dx)); else if (w0r < 0) continue;
          if (e1dx > 0) { const k = Math.ceil(-w1r / e1dx); if (k > 0) xs = Math.max(xs, minx + k); } else if (e1dx < 0) xe = Math.min(xe, minx + Math.floor(w1r / -e1dx)); else if (w1r < 0) continue;
          if (e2dx > 0) { const k = Math.ceil(-w2r / e2dx); if (k > 0) xs = Math.max(xs, minx + k); } else if (e2dx < 0) xe = Math.min(xe, minx + Math.floor(w2r / -e2dx)); else if (w2r < 0) continue;
          if (xs > xe) continue;
          const o0 = xs - minx, w0 = w0r + e0dx * o0, w1 = w1r + e1dx * o0;
          let iz = (w0 * izA + w1 * izB + (area - w0 - w1) * izC) * inv;
          let li = (w0 * lA + w1 * lB + (area - w0 - w1) * lC) * inv;
          let idx = y * W + xs;
          const end = idx + (xe - xs);
          if (!dit) {
            // caso comune: pieno; senza luce = sempre la fascia chiara
            if (unlit) { for (; idx <= end; idx++, iz += dz) if (iz > zb[idx]) { buf[idx] = c2; zb[idx] = iz; idb[idx] = id; vis = true; } }
            else for (; idx <= end; idx++, iz += dz, li += dl) if (iz > zb[idx]) { buf[idx] = li < c0w ? c0 : li < c1w ? c1 : c2; zb[idx] = iz; idb[idx] = id; vis = true; }
            continue;
          }
          for (let x = xs; x <= xe; x++, idx++, iz += dz, li += dl) {
            if (iz <= zb[idx]) continue;
            vis = true;
            if (sparse ? (x & 1) | (y & 1) : (x + y) & 1) { idb[idx] = id & 0xff00; continue; }
            buf[idx] = unlit ? c2 : li < c0w ? c0 : li < c1w ? c1 : c2;
            zb[idx] = iz; idb[idx] = id;
          }
        }
      }
      o.vis = vis;
      return o;
    }
    /* contorno nel riquadro del modello: silhouette (vicino a un pixel di un altro oggetto più lontano) e pieghe fra
     * gruppi diversi dello stesso modello con un salto di profondità > crease (in unità del mondo). thick = 1 o 2 px */
    // contorno di tutti i modelli insieme, in un solo passaggio sul riquadro che li contiene: per ogni id (1..255)
    // inchiostro, piega (salto di profondità in unità del mondo) e spessore (1 o 2 px) in INK, CRE, THK
    const INK = new Uint32Array(256), CRE = new Float32Array(256), THK = new Uint8Array(256);
    let ux0 = 1e9, uy0 = 1e9, ux1 = -1, uy1 = -1, anyThick = false;
    function outlineBegin() { ux0 = uy0 = 1e9; ux1 = uy1 = -1; anyThick = false; }
    function outlineAdd(o, ink, crease, thick) {
      if (!o.vis) return;
      const id = o.id & 255;
      INK[id] = ink; CRE[id] = crease; THK[id] = thick > 1 ? 2 : 1;
      if (thick > 1) anyThick = true;
      if (o.bx0 < ux0) ux0 = o.bx0; if (o.by0 < uy0) uy0 = o.by0; if (o.bx1 > ux1) ux1 = o.bx1; if (o.by1 > uy1) uy1 = o.by1;
    }
    function outlineEnd() {
      if (ux1 < 0) return;
      const x0 = Math.max(0, ux0 - 2), x1 = Math.min(W - 3, ux1 + 1), y0 = Math.max(0, uy0 - 2), y1 = Math.min(H - 3, uy1 + 1);
      // coppie (p, vicino a destra / sotto, a 1 px e, per i modelli grandi, a 2 px): l'inchiostro va sul pixel di modello
      // più vicino; fra due modelli diversi è una silhouette, nello stesso modello una piega fra gruppi diversi
      const T = anyThick ? 2 : 1;
      for (let k = 1; k <= T; k++) {
        const kW = k * W;
        for (let y = y0; y <= y1; y++) {
          for (let i = y * W + x0, e = y * W + x1; i <= e; i++) {
            const a = idb[i], r = idb[i + k], d = idb[i + kW];
            if ((a | r | d) === 0) continue;
            if (a !== r) pair(i, i + k, a, r, k);
            if (a !== d) pair(i, i + kW, a, d, k);
          }
        }
      }
    }
    function pair(i, j, a, c, k) {
      const am = a >> 8, cm = c >> 8;
      if (am === cm) {
        if (!am) return;
        const ga = a & 255, gc = c & 255;
        if (!ga || !gc || (k > 1 && THK[am] < 2)) return;
        const za = zb[i], zc = zb[j];
        if (za > zc) { if (1 / zc - 1 / za > CRE[am]) buf[i] = INK[am]; } else if (1 / za - 1 / zc > CRE[am]) buf[j] = INK[am];
        return;
      }
      const za = zb[i], zc = zb[j];
      if (am && za * 0.985 > zc) { if (k < 2 || THK[am] > 1) buf[i] = INK[am]; }
      else if (cm && zc * 0.985 > za && (k < 2 || THK[cm] > 1)) buf[j] = INK[cm];
    }
    // un modello da solo (anteprime, test)
    function outline(o, ink, crease, thick) { outlineBegin(); outlineAdd(o, ink, crease, thick); outlineEnd(); }
    return { target, camera, light, draw, outline, outlineBegin, outlineAdd, outlineEnd, project, L, cam };
  }

  HH.toon3d = { BANDS, CUT, M4, MQ, onSurf, onto, geo, builder, poseMats, renderer, mul };
})(typeof globalThis !== 'undefined' ? globalThis : window);
