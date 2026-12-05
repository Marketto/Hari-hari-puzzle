/* Hari Merenda — modelli 3D cel shaded degli animali e dei boss (toon3d.js), nello stile di Hari e dei kart di Rally:
 * corpo morbido e tondo, testa grande, occhioni lucidi con due riflessi, guance rosa, contorno scuro, luce a fasce.
 * Ogni modello è fatto di primitive appese a ossa (root → body → head → occhi, bocca, orecchie; braccia, zampe, coda,
 * ali...) e ha una posa per ogni stato della logica: cammina / saltella / vola / scivola / rotola, mangia (bocca che
 * mastica e guance gonfie), sbadiglia, si accoccola e dorme respirando; i boss hanno le anticipazioni degli attacchi
 * (pestone: si accuccia e salta; carica: si tira indietro e raspa; spruzzo: gonfia le guance; balzo; tana; nuvola).
 * Misure: progettati alti circa 1 e scalati (fit) all'altezza del gioco senza uscire dal raggio di collisione della
 * logica (l'ingombro orizzontale resta dentro r: niente musi o code dentro i muri). Colori = nomi dei token --mu-*.
 * Logica pura (niente DOM): i test in Node controllano ingombri e pose.
 *
 * API: HH.munchModels = { KINDS: { nome: { mesh: [vicino, lontano], scale, hgt, foot, cols } }, pose(kind, info, out),
 *   get(kind, boss), anchor(kind) }.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const T3 = HH.toon3d;
  const { M4, onSurf, onto } = T3;
  const TAU = Math.PI * 2;

  /* ---------- aiuti di costruzione ---------- */
  // ellissoide (raggi rx, ry, rz) con rotazione
  const E = (b, bone, col, x, y, z, rx, ry, rz, o = {}, rot = [0, 0, 0]) => b.part(bone, o.small ? 'sm' : 'sph', col, M4(x, y, z, rot[0], rot[1], rot[2], rx, ry, rz), o);
  const S = (b, bone, col, x, y, z, rx, ry, rz, o = {}, rot = [0, 0, 0]) => E(b, bone, col, x, y, z, rx, ry, rz, Object.assign({ small: 1 }, o), rot);
  const CONE = (b, bone, col, x, y, z, r, h, rot = [0, 0, 0], o = {}) => b.part(bone, 'cone', col, M4(x, y, z, rot[0], rot[1], rot[2], r, h, r), o);
  const CYL = (b, bone, col, x, y, z, r, h, rot = [0, 0, 0], o = {}) => b.part(bone, 'cyl', col, M4(x, y, z, rot[0], rot[1], rot[2], r, h, r), o);
  // punto locale dentro la matrice di un pezzo (coordinate della sfera unitaria)
  // ellissoide lungo la direzione d (centro c, raggio lungo l, raggio di sezione w)
  const ALONG = (b, bone, col, c, d, w, l, o = {}) => { const n = Math.hypot(d[0], d[1], d[2]); return b.part(bone, o.small ? 'sm' : 'sph', col, T3.MQ(c[0] - d[0] / n * l * 0.5, c[1] - d[1] / n * l * 0.5, c[2] - d[2] / n * l * 0.5, d[0], d[1], d[2], w, l, w), o); };
  const at = (m, lx, ly, lz) => ({ x: m[0] * lx + m[1] * ly + m[2] * lz + m[3], y: m[4] * lx + m[5] * ly + m[6] * lz + m[7], z: m[8] * lx + m[9] * ly + m[10] * lz + m[11] });

  /* faccina kawaii sulla testa (centro c, raggi r): occhioni ovali con due riflessi (osso eyes), occhi chiusi ad arco
   * (osso eyesC, nascosto finché non dorme), guance rosa, naso, bocca (osso mouth, si apre) e guance gonfie (osso puff) */
  function face(b, hb, c, r, o = {}) {
    const eu = o.eu == null ? 0.4 : o.eu, ev = o.ev == null ? 0.02 : o.ev, es = o.es || 1;
    const ew = r[0] * 0.24 * es, eh = r[1] * 0.32 * es, ed = r[2] * 0.16;
    const mo = onSurf(c[0], c[1], c[2], r[0], r[1], r[2], 0, ev - 0.42 + (o.mouthV || 0));
    b.bone('eyes', hb, c[0], c[1], c[2]).bone('eyesC', hb, c[0], c[1], c[2]).bone('mouth', hb, mo.x, mo.y, mo.z).bone('puff', hb, c[0], c[1] - r[1] * 0.3, c[2]);
    for (const sx of [-1, 1]) {
      const p = onSurf(c[0], c[1], c[2], r[0], r[1], r[2], sx * eu, ev);
      if (o.ring) S(b, 'eyes', o.ring, 0, 0, 0, 1, 1, 1, {}, [0, 0, 0]) && (b.parts[b.parts.length - 1].m = onto(p, ew * 1.45, eh * 1.3, ed * 0.6, -ed * 0.25));
      const m = onto(p, ew, eh, ed, -ed * 0.6);
      b.part('eyes', 'sm', o.eye || 'eye', m, { grp: 0 });
      // riflessi: grande in alto verso l'esterno, piccolo in basso verso l'interno (come gli occhi di Hari)
      const h1 = at(m, sx * 0.3, 0.4, 0.92), h2 = at(m, -sx * 0.3, -0.42, 0.9);
      S(b, 'eyes', 'hi', h1.x, h1.y, h1.z, ew * 0.42, ew * 0.42, ew * 0.3, { u: 1, grp: 0 });
      S(b, 'eyes', 'hi', h2.x, h2.y, h2.z, ew * 0.18, ew * 0.18, ew * 0.15, { u: 1, lod: 1, grp: 0 });
      // occhio chiuso: un archetto (lunetta schiacciata)
      b.part('eyesC', 'sm', o.eye || 'eye', onto(onSurf(c[0], c[1], c[2], r[0], r[1], r[2], sx * eu, ev - 0.06), ew * 1.05, eh * 0.16, ed * 0.6, -ed * 0.3), { grp: 0 });
      // guance
      if (o.blush !== false) {
        const q = onSurf(c[0], c[1], c[2], r[0], r[1], r[2], sx * (eu + 0.28), ev - 0.32);
        b.part(hb, 'sm', 'blush', onto(q, ew * 1.1, eh * 0.5, ed * 0.35, ed * 0.05), { u: 1, grp: 0 });
      }
      // guance gonfie quando mangia (osso puff: scala 0 → 1)
      const pq = onSurf(c[0], c[1], c[2], r[0], r[1], r[2], sx * 0.75, -0.35);
      S(b, 'puff', o.puff || o.skin, pq.x, pq.y, pq.z, r[0] * 0.3, r[1] * 0.26, r[2] * 0.3, { grp: 0 });
    }
    // naso e bocca
    if (o.nose) {
      const n = onSurf(c[0], c[1], c[2], r[0], r[1], r[2], 0, ev - 0.2 + (o.noseV || 0));
      b.part(hb, 'sm', o.nose, onto(n, r[0] * (o.noseW || 0.07), r[1] * (o.noseH || 0.05), r[2] * 0.05, r[2] * 0.02), { grp: 0 });
    }
    b.part('mouth', 'sm', 'eye', onto(mo, r[0] * 0.09 * (o.mouthW || 1), r[1] * 0.07, r[2] * 0.05, r[2] * 0.01), { grp: 0 });
    b.part('mouth', 'sm', 'blush', onto(onSurf(c[0], c[1], c[2], r[0], r[1], r[2], 0, ev - 0.47 + (o.mouthV || 0)), r[0] * 0.055 * (o.mouthW || 1), r[1] * 0.03, r[2] * 0.05, r[2] * 0.02), { u: 1, grp: 0, lod: 1 });
    b.bones[b.idx('mouth')].mw = o.mouthW || 1;
  }
  // corpo da cucciolo in piedi: zampe, pancia, braccine, testa grande (proporzioni progettate per altezza ~1)
  function chibi(b, o) {
    const skin = o.skin, k = o.k || 1;
    const hy = o.hy || 0.62, hr = o.hr || [0.27, 0.25, 0.25], by = o.by || 0.27, br = o.br || [0.2, 0.22, 0.18];
    b.bone('body', 'root', 0, 0.08, 0).bone('head', 'body', 0, hy - hr[1] * 0.75, 0);
    b.bone('armL', 'body', -br[0] * 0.85, by + br[1] * 0.35, 0).bone('armR', 'body', br[0] * 0.85, by + br[1] * 0.35, 0);
    b.bone('footL', 'root', -0.1 * k, 0.05, 0).bone('footR', 'root', 0.1 * k, 0.05, 0).bone('tail', 'body', 0, by, -br[2] * 0.8);
    E(b, 'body', skin, 0, by, 0, br[0], br[1], br[2], { ol: 1 });
    if (o.belly) E(b, 'body', o.belly, 0, by - 0.02, br[2] * 0.32, br[0] * 0.72, br[1] * 0.74, br[2] * 0.72);
    for (const sx of [-1, 1]) {
      const fb = sx < 0 ? 'footL' : 'footR';
      S(b, fb, o.feet || skin, sx * 0.1 * k, 0.045, 0.03, 0.075 * k, 0.05, o.footL || 0.1, { ol: 1 });
      S(b, sx < 0 ? 'armL' : 'armR', o.arms || skin, sx * br[0] * 0.95, by + br[1] * 0.05, br[2] * 0.25, 0.055, 0.1, 0.055, { ol: 1 }, [0, 0, sx * 0.35]);
    }
    E(b, 'head', skin, 0, hy, 0, hr[0], hr[1], hr[2], { ol: 1 });
    return { hc: [0, hy, 0], hr };
  }

  /* ---------- modelli ---------- */
  const DEF = {};
  DEF.bunny = (b) => {
    const { hc, hr } = chibi(b, { skin: 'bunny', belly: 'bunny-2', feet: 'bunny', footL: 0.13, hy: 0.6 });
    for (const sx of [-1, 1]) {
      const bn = sx < 0 ? 'earL' : 'earR';
      b.bone(bn, 'head', sx * 0.09, hc[1] + hr[1] * 0.85, -0.02);
      E(b, bn, 'bunny', sx * 0.1, hc[1] + hr[1] + 0.17, -0.02, 0.06, 0.2, 0.04, { ol: 1 }, [0, 0, -sx * 0.12]);
      S(b, bn, 'bunny-2', sx * 0.1, hc[1] + hr[1] + 0.16, 0.012, 0.032, 0.15, 0.02, {}, [0, 0, -sx * 0.12]);
    }
    S(b, 'tail', 'bunny', 0, 0.22, -0.2, 0.07, 0.07, 0.07, { ol: 1 });
    face(b, 'head', hc, hr, { nose: 'bunny-2', skin: 'bunny' });
  };
  DEF.squirrel = (b) => {
    const { hc, hr } = chibi(b, { skin: 'squirrel', belly: 'squirrel-2', hy: 0.6 });
    for (const sx of [-1, 1]) {
      const bn = sx < 0 ? 'earL' : 'earR';
      b.bone(bn, 'head', sx * 0.15, hc[1] + hr[1] * 0.8, 0);
      CONE(b, bn, 'squirrel', sx * 0.16, hc[1] + hr[1] + 0.03, -0.02, 0.06, 0.14, [0, 0, -sx * 0.25], { ol: 1 });
      CONE(b, bn, 'squirrel-2', sx * 0.165, hc[1] + hr[1] + 0.02, 0.012, 0.03, 0.08, [0, 0, -sx * 0.25]);
    }
    // coda a ricciolo stretta dietro la schiena (resta nel raggio)
    b.bone('tail2', 'tail', 0, 0.5, -0.24);
    E(b, 'tail', 'squirrel', 0, 0.3, -0.2, 0.12, 0.17, 0.08, { ol: 1 }, [-0.3, 0, 0]);
    E(b, 'tail2', 'squirrel', 0, 0.58, -0.2, 0.13, 0.14, 0.09, { ol: 1 }, [0.4, 0, 0]);
    E(b, 'tail2', 'squirrel-2', 0, 0.63, -0.15, 0.08, 0.08, 0.05, {}, [0.4, 0, 0]);
    face(b, 'head', hc, hr, { nose: 'eye', skin: 'squirrel', puff: 'squirrel-2' });
  };
  DEF.bearcub = (b) => {
    const { hc, hr } = chibi(b, { skin: 'bear', belly: 'bear-2', hy: 0.6, br: [0.23, 0.24, 0.2], hr: [0.28, 0.25, 0.25] });
    for (const sx of [-1, 1]) {
      const bn = sx < 0 ? 'earL' : 'earR';
      b.bone(bn, 'head', sx * 0.18, hc[1] + hr[1] * 0.75, 0);
      S(b, bn, 'bear', sx * 0.19, hc[1] + hr[1] * 0.82, -0.02, 0.075, 0.075, 0.05, { ol: 1 });
      S(b, bn, 'bear-2', sx * 0.19, hc[1] + hr[1] * 0.82, 0.015, 0.04, 0.04, 0.03);
    }
    E(b, 'head', 'bear-2', 0, hc[1] - 0.07, hr[2] * 0.82, 0.11, 0.075, 0.07, { ol: 1 });
    S(b, 'head', 'eye', 0, hc[1] - 0.04, hr[2] * 0.82 + 0.07, 0.035, 0.026, 0.02);
    S(b, 'tail', 'bear', 0, 0.2, -0.2, 0.06, 0.06, 0.05, { ol: 1 });
    face(b, 'head', hc, hr, { skin: 'bear', mouthV: -0.12, ev: 0.06 });
  };
  DEF.raccoon = (b) => {
    const { hc, hr } = chibi(b, { skin: 'raccoon', belly: 'white', hy: 0.6, arms: 'raccoon-2', feet: 'raccoon-2' });
    for (const sx of [-1, 1]) {
      const bn = sx < 0 ? 'earL' : 'earR';
      b.bone(bn, 'head', sx * 0.15, hc[1] + hr[1] * 0.8, 0);
      CONE(b, bn, 'raccoon', sx * 0.16, hc[1] + hr[1] + 0.02, -0.03, 0.065, 0.13, [0, 0, -sx * 0.3], { ol: 1 });
      CONE(b, bn, 'white', sx * 0.165, hc[1] + hr[1] + 0.01, 0.005, 0.03, 0.07, [0, 0, -sx * 0.3]);
      // mascherina scura attorno agli occhi
      const p = onSurf(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], sx * 0.42, 0.02);
      b.part('head', 'sm', 'raccoon-2', onto(p, 0.105, 0.085, 0.03, -0.012), { grp: 0 });
    }
    E(b, 'head', 'white', 0, hc[1] - 0.08, hr[2] * 0.8, 0.1, 0.07, 0.07, { ol: 1 });
    S(b, 'head', 'eye', 0, hc[1] - 0.05, hr[2] * 0.8 + 0.065, 0.03, 0.022, 0.02);
    // coda ad anelli
    b.bone('tail2', 'tail', 0, 0.42, -0.22);
    for (let i = 0; i < 4; i++) E(b, i < 2 ? 'tail' : 'tail2', i % 2 ? 'raccoon-2' : 'raccoon', 0, 0.2 + i * 0.11, -0.22 + i * 0.01, 0.075 - i * 0.004, 0.065, 0.065, { ol: i === 0 ? 1 : 0, lod: i === 3 ? 0 : 0 });
    face(b, 'head', hc, hr, { skin: 'raccoon', mouthV: -0.12, es: 1.08 });
  };
  DEF.owl = (b) => {
    // gufo: uovo morbido con i ciuffi, dischi chiari attorno agli occhi, becco, ali che sbattono
    b.bone('body', 'root', 0, 0.1, 0).bone('head', 'body', 0, 0.5, 0);
    b.bone('wingL', 'body', -0.24, 0.55, -0.04).bone('wingR', 'body', 0.24, 0.55, -0.04);
    b.bone('footL', 'root', -0.08, 0.04, 0).bone('footR', 'root', 0.08, 0.04, 0).bone('earL', 'head', -0.15, 0.82, 0).bone('earR', 'head', 0.15, 0.82, 0).bone('tail', 'body', 0, 0.2, -0.2);
    const bc = [0, 0.44, 0], brr = [0.28, 0.38, 0.26];
    E(b, 'head', 'owl', bc[0], bc[1], bc[2], brr[0], brr[1], brr[2], { ol: 1 });
    b.part('head', 'sm', 'owl-2', onto(onSurf(bc[0], bc[1], bc[2], brr[0], brr[1], brr[2], 0, -0.5), 0.14, 0.15, 0.05, -0.03), { grp: 0 });
    for (const sx of [-1, 1]) {
      E(b, sx < 0 ? 'wingL' : 'wingR', 'owl', sx * 0.25, 0.38, -0.06, 0.05, 0.19, 0.12, { ol: 1 }, [0, 0, sx * 0.12]);
      CONE(b, sx < 0 ? 'earL' : 'earR', 'owl', sx * 0.17, 0.84, -0.02, 0.06, 0.14, [0, 0, -sx * 0.35], { ol: 1 });
      S(b, sx < 0 ? 'footL' : 'footR', 'beak', sx * 0.08, 0.04, 0.06, 0.06, 0.035, 0.07, { ol: 1 });
      b.part('head', 'sm', 'owl-2', onto(onSurf(bc[0], bc[1], bc[2], brr[0], brr[1], brr[2], sx * 0.36, 0.3), 0.105, 0.105, 0.03, -0.026), { grp: 0 });
    }
    face(b, 'head', bc, brr, { skin: 'owl', ev: 0.3, eu: 0.36, mouthV: 0.05, es: 0.95, ewk: 1 });
    const bk = onSurf(bc[0], bc[1], bc[2], brr[0], brr[1], brr[2], 0, 0.12);
    CONE(b, 'head', 'beak', bk.x, bk.y - 0.02, bk.z + 0.01, 0.035, 0.08, [Math.PI * 0.62, 0, 0], { ol: 1 });
    E(b, 'tail', 'owl', 0, 0.15, -0.22, 0.1, 0.05, 0.08, { ol: 1 }, [-0.4, 0, 0]);
  };
  DEF.fox = (b) => {
    const { hc, hr } = chibi(b, { skin: 'fox', belly: 'fox-2', hy: 0.6, feet: 'eye', arms: 'fox' });
    for (const sx of [-1, 1]) {
      const bn = sx < 0 ? 'earL' : 'earR';
      b.bone(bn, 'head', sx * 0.14, hc[1] + hr[1] * 0.8, 0);
      CONE(b, bn, 'fox', sx * 0.15, hc[1] + hr[1] + 0.06, -0.02, 0.08, 0.2, [0, 0, -sx * 0.25], { ol: 1 });
      CONE(b, bn, 'eye', sx * 0.178, hc[1] + hr[1] + 0.13, -0.02, 0.035, 0.07, [0, 0, -sx * 0.25]);
      CONE(b, bn, 'fox-2', sx * 0.15, hc[1] + hr[1] + 0.04, 0.012, 0.04, 0.12, [0, 0, -sx * 0.25]);
    }
    E(b, 'head', 'fox-2', 0, hc[1] - 0.08, hr[2] * 0.75, 0.13, 0.08, 0.09, { ol: 1 });
    S(b, 'head', 'eye', 0, hc[1] - 0.05, hr[2] * 0.75 + 0.085, 0.032, 0.024, 0.02);
    b.bone('tail2', 'tail', 0, 0.4, -0.25);
    E(b, 'tail', 'fox', 0, 0.28, -0.22, 0.11, 0.17, 0.08, { ol: 1 }, [-0.5, 0, 0]);
    E(b, 'tail2', 'fox-2', 0, 0.46, -0.25, 0.07, 0.07, 0.06, { ol: 1 });
    face(b, 'head', hc, hr, { skin: 'fox', mouthV: -0.14 });
  };
  DEF.mole = (b) => {
    // talpa: spunta da un monticello (osso pop: sale e scende), naso a stella rosa, manone a paletta, occhi socchiusi
    b.bone('mound', 'root', 0, 0, 0).bone('pop', 'root', 0, 0, 0).bone('body', 'pop', 0, 0.1, 0).bone('head', 'body', 0, 0.45, 0);
    b.bone('armL', 'body', -0.2, 0.4, 0.05).bone('armR', 'body', 0.2, 0.4, 0.05);
    E(b, 'mound', 'dirt', 0, 0.02, 0, 0.3, 0.1, 0.3, { ol: 1 });
    for (let i = 0; i < 5; i++) { const a = i * 1.26; S(b, 'mound', 'dirt-2', Math.cos(a) * 0.22, 0.06, Math.sin(a) * 0.22, 0.06, 0.05, 0.06, { lod: 1 }); }
    E(b, 'body', 'mole', 0, 0.4, 0, 0.24, 0.33, 0.22, { ol: 1 });
    const hc = [0, 0.58, 0.02], hr = [0.22, 0.2, 0.2];
    E(b, 'head', 'mole-2', 0, 0.5, 0.2, 0.09, 0.07, 0.07, { ol: 1 });
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; S(b, 'head', 'mole-2', Math.cos(a) * 0.075, 0.5 + Math.sin(a) * 0.06, 0.25, 0.03, 0.03, 0.03, { lod: 1 }); }
    for (const sx of [-1, 1]) E(b, sx < 0 ? 'armL' : 'armR', 'mole-2', sx * 0.21, 0.36, 0.12, 0.09, 0.05, 0.08, { ol: 1 }, [0.3, 0, sx * 0.5]);
    face(b, 'head', hc, hr, { skin: 'mole', mouthV: -0.18, es: 0.7 });
  };
  DEF.octopus = (b) => {
    // polpo: cupola rosa con macchie, sei tentacoli che ondeggiano (due ossa ciascuno)
    b.bone('body', 'root', 0, 0.2, 0).bone('head', 'body', 0, 0.3, 0);
    E(b, 'head', 'octo', 0, 0.6, -0.02, 0.29, 0.29, 0.27, { ol: 1 });
    for (const [u, v, r] of [[-0.9, 0.5, 0.05], [0.7, 0.75, 0.06], [2.6, 0.4, 0.07], [-2.2, 0.6, 0.05]]) {
      const p = onSurf(0, 0.58, -0.02, 0.29, 0.3, 0.28, u, v);
      b.part('head', 'sm', 'octo-2', onto(p, r, r, 0.015, 0.002), { grp: 0, lod: 1 });
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.5, ox = Math.sin(a), oz = Math.cos(a);
      const t1 = 'ten' + i, t2 = 'tip' + i;
      b.bone(t1, 'body', ox * 0.15, 0.36, oz * 0.14).bone(t2, t1, ox * 0.22, 0.12, oz * 0.2);
      ALONG(b, t1, 'octo', [ox * 0.16, 0.24, oz * 0.15], [-ox * 0.4, 1, -oz * 0.4], 0.07, 0.15, { ol: 1 });
      ALONG(b, t2, 'octo', [ox * 0.22, 0.07, oz * 0.2], [-ox * 1.2, 0.5, -oz * 1.2], 0.055, 0.1, { ol: 1, small: 1 });
      S(b, t2, 'octo-2', ox * 0.22, 0.04, oz * 0.2, 0.03, 0.015, 0.03, { lod: 1, grp: 0 });
    }
    face(b, 'head', [0, 0.5, 0], [0.28, 0.28, 0.27], { skin: 'octo', mouthV: -0.05, es: 1.05 });
  };
  DEF.goat = (b) => {
    const { hc, hr } = chibi(b, { skin: 'goat', belly: 'goat', feet: 'goat-2', hy: 0.6, footL: 0.09 });
    for (const sx of [-1, 1]) {
      const bn = sx < 0 ? 'earL' : 'earR';
      b.bone(bn, 'head', sx * 0.2, hc[1] + 0.05, 0);
      E(b, bn, 'goat', sx * 0.25, hc[1] + 0.04, -0.01, 0.09, 0.04, 0.05, { ol: 1 }, [0, 0, sx * 0.4]);
      // corna ricurve all'indietro (tre pezzi che si assottigliano)
      ALONG(b, 'head', 'goat-2', [sx * 0.11, hc[1] + hr[1] * 0.95, -0.02], [sx * 0.2, 1, -0.3], 0.055, 0.09, { ol: 1, small: 1 });
      ALONG(b, 'head', 'goat-2', [sx * 0.14, hc[1] + hr[1] + 0.07, -0.08], [sx * 0.2, 0.5, -1], 0.045, 0.08, { ol: 1, small: 1 });
      ALONG(b, 'head', 'goat-2', [sx * 0.15, hc[1] + hr[1] + 0.03, -0.16], [sx * 0.1, -1, -0.6], 0.035, 0.06, { ol: 1, small: 1 });
    }
    CONE(b, 'head', 'goat-2', 0, hc[1] - hr[1] * 0.95, hr[2] * 0.6, 0.04, 0.1, [Math.PI, 0, 0], { ol: 1 });
    S(b, 'tail', 'goat', 0, 0.3, -0.2, 0.05, 0.07, 0.04, { ol: 1 });
    // campanella al collo
    S(b, 'body', 'crown', 0, 0.44, 0.17, 0.045, 0.05, 0.04, { ol: 1 });
    b.part('body', 'cyl', 'berry', M4(0, 0.49, 0, 0, 0, 0, 0.16, 0.025, 0.15), { lod: 1 });
    face(b, 'head', hc, hr, { skin: 'goat', nose: 'goat-2', noseW: 0.08 });
  };
  DEF.penguin = (b) => {
    b.bone('body', 'root', 0, 0.06, 0).bone('head', 'body', 0, 0.55, 0).bone('armL', 'body', -0.25, 0.5, 0).bone('armR', 'body', 0.25, 0.5, 0);
    b.bone('footL', 'root', -0.1, 0.03, 0).bone('footR', 'root', 0.1, 0.03, 0);
    E(b, 'body', 'peng', 0, 0.38, 0, 0.27, 0.36, 0.25, { ol: 1 });
    E(b, 'body', 'peng-2', 0, 0.33, 0.1, 0.19, 0.27, 0.17);
    const hc = [0, 0.66, 0.01], hr = [0.24, 0.22, 0.22];
    E(b, 'head', 'peng', hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], { ol: 1 });
    E(b, 'head', 'peng-2', 0, 0.63, 0.08, 0.18, 0.15, 0.16);
    for (const sx of [-1, 1]) {
      E(b, sx < 0 ? 'armL' : 'armR', 'peng', sx * 0.27, 0.36, 0, 0.05, 0.16, 0.09, { ol: 1 }, [0, 0, sx * 0.25]);
      S(b, sx < 0 ? 'footL' : 'footR', 'beak', sx * 0.1, 0.03, 0.08, 0.07, 0.03, 0.09, { ol: 1 });
    }
    CONE(b, 'head', 'beak', 0, 0.6, 0.24, 0.045, 0.09, [Math.PI / 2, 0, 0], { ol: 1 });
    face(b, 'head', hc, hr, { skin: 'peng', mouthV: 0.5, es: 0.9 });
  };
  DEF.panda = (b) => {
    // panda: seduto con le gambe in avanti (osso legs), orecchie e macchie nere, germoglio di bambù in mano
    b.bone('body', 'root', 0, 0.05, 0).bone('head', 'body', 0, 0.55, 0).bone('armL', 'body', -0.22, 0.42, 0.04).bone('armR', 'body', 0.22, 0.42, 0.04);
    b.bone('footL', 'root', -0.12, 0.06, 0.1).bone('footR', 'root', 0.12, 0.06, 0.1).bone('bamboo', 'armR', 0.2, 0.35, 0.12);
    E(b, 'body', 'panda', 0, 0.3, 0, 0.26, 0.27, 0.23, { ol: 1 });
    for (const sx of [-1, 1]) {
      E(b, sx < 0 ? 'footL' : 'footR', 'panda-2', sx * 0.13, 0.07, 0.12, 0.09, 0.07, 0.11, { ol: 1 });
      S(b, sx < 0 ? 'footL' : 'footR', 'blush', sx * 0.13, 0.07, 0.225, 0.045, 0.04, 0.012, { u: 1, lod: 1, grp: 0 });
      E(b, sx < 0 ? 'armL' : 'armR', 'panda-2', sx * 0.23, 0.3, 0.08, 0.07, 0.12, 0.07, { ol: 1 }, [0.5, 0, sx * 0.25]);
    }
    const hc = [0, 0.66, 0], hr = [0.28, 0.25, 0.25];
    E(b, 'head', 'panda', hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], { ol: 1 });
    for (const sx of [-1, 1]) {
      const bn = sx < 0 ? 'earL' : 'earR';
      b.bone(bn, 'head', sx * 0.19, hc[1] + 0.18, 0);
      S(b, bn, 'panda-2', sx * 0.19, hc[1] + 0.2, -0.02, 0.075, 0.075, 0.05, { ol: 1 });
      const p = onSurf(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], sx * 0.4, -0.02);
      b.part('head', 'sm', 'panda-2', onto(p, 0.085, 0.1, 0.02, 0.003), { grp: 0 });
    }
    S(b, 'head', 'eye', 0, hc[1] - 0.06, hr[2] + 0.005, 0.035, 0.025, 0.02);
    CYL(b, 'bamboo', 'leaf', 0.24, 0.48, 0.14, 0.018, 0.34, [0.3, 0, -0.2], { ol: 1 });
    E(b, 'bamboo', 'leaf', 0.29, 0.65, 0.19, 0.05, 0.02, 0.09, { ol: 1, lod: 1 }, [0.3, 0.5, 0]);
    face(b, 'head', hc, hr, { skin: 'panda', mouthV: -0.12, ring: null });
  };
  DEF.bee = (b) => {
    b.bone('body', 'root', 0, 0.1, 0).bone('head', 'body', 0, 0.5, 0).bone('wingL', 'body', -0.1, 0.62, -0.05).bone('wingR', 'body', 0.1, 0.62, -0.05);
    E(b, 'body', 'bee', 0, 0.45, 0, 0.34, 0.32, 0.33, { ol: 1 });
    for (const y of [0.32, 0.47, 0.62]) E(b, 'body', 'bee-2', 0, y, -0.04, 0.33 * Math.sqrt(1 - ((y - 0.45) / 0.32) ** 2) + 0.012, 0.035, 0.3 * Math.sqrt(1 - ((y - 0.45) / 0.32) ** 2) + 0.012, {}, [0.25, 0, 0]);
    for (const sx of [-1, 1]) {
      E(b, sx < 0 ? 'wingL' : 'wingR', 'wing', sx * 0.17, 0.86, -0.12, 0.12, 0.19, 0.04, { ol: 1 }, [-0.3, 0, -sx * 0.32]);
      CYL(b, 'head', 'bee-2', sx * 0.1, 0.83, 0.1, 0.012, 0.16, [0.3, 0, -sx * 0.4]);
      S(b, 'head', 'bee-2', sx * 0.135, 0.9, 0.13, 0.03, 0.03, 0.03);
    }
    face(b, 'head', [0, 0.5, 0.02], [0.32, 0.3, 0.3], { skin: 'bee', mouthV: -0.02, eu: 0.36 });
  };
  DEF.hamster = (b) => {
    // criceto nella palla traforata (si vede dentro): la palla rotola, il criceto corre
    b.bone('ball', 'root', 0, 0.5, 0);
    E(b, 'ball', 'ball', 0, 0.5, 0, 0.5, 0.5, 0.5, { dit: 2, grp: 0 });
    for (let i = 0; i < 3; i++) b.part('ball', 'cyl', 'hi', M4(0, 0.5, 0, i * 1.05, 0, Math.PI / 2, 0.505, 0.04, 0.505), { dit: 2, u: 1, grp: 0, lod: 1 });
    b.bone('ham', 'root', 0, 0, 0);
    const sub = 0.62;
    b.bone('body', 'ham', 0, 0.15, 0).bone('head', 'body', 0, 0.48, 0).bone('armL', 'body', -0.15, 0.34, 0.05).bone('armR', 'body', 0.15, 0.34, 0.05);
    b.bone('footL', 'ham', -0.08, 0.15, 0).bone('footR', 'ham', 0.08, 0.15, 0);
    E(b, 'body', 'ham', 0, 0.38, 0, 0.2 * sub / 0.62, 0.19, 0.18, { ol: 1 });
    E(b, 'body', 'ham-2', 0, 0.36, 0.07, 0.14, 0.14, 0.12);
    const hc = [0, 0.6, 0.02], hr = [0.2, 0.17, 0.17];
    E(b, 'head', 'ham', hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], { ol: 1 });
    for (const sx of [-1, 1]) {
      S(b, 'head', 'ham', sx * 0.13, 0.75, -0.01, 0.05, 0.05, 0.035, { ol: 1 });
      S(b, 'head', 'blush', sx * 0.13, 0.75, 0.015, 0.025, 0.025, 0.02, { u: 1, lod: 1, grp: 0 });
      E(b, 'head', 'ham-2', sx * 0.11, 0.55, 0.08, 0.09, 0.07, 0.08, {});
      S(b, sx < 0 ? 'footL' : 'footR', 'ham-2', sx * 0.08, 0.17, 0.04, 0.05, 0.035, 0.06, { ol: 1 });
      S(b, sx < 0 ? 'armL' : 'armR', 'ham-2', sx * 0.15, 0.36, 0.1, 0.04, 0.05, 0.04, { ol: 1 });
    }
    face(b, 'head', hc, hr, { skin: 'ham', puff: 'ham-2', nose: 'blush', mouthV: -0.1 });
  };

  /* ---------- boss: grandi, con corona e bavaglino (hanno taaanta fame) ---------- */
  function crown(b, bone, y, r, z = 0) {
    r *= 1.5;
    b.part(bone, 'trunc', 'crown', M4(0, y + r * 0.2, z, 0, 0, 0, r, r * 0.55, r), { ol: 1 });
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; CONE(b, bone, 'crown', Math.sin(a) * r * 0.62, y + r * 0.72, z + Math.cos(a) * r * 0.62, r * 0.22, r * 0.5, [0, 0, 0], { ol: 1, lod: 1 }); S(b, bone, 'crown', Math.sin(a) * r * 0.62, y + r * 1.0, z + Math.cos(a) * r * 0.62, r * 0.09, r * 0.09, r * 0.09, { lod: 1, grp: 0 }); }
    S(b, bone, 'berry', 0, y + r * 0.2, z + r * 0.86, r * 0.17, r * 0.17, r * 0.08, { u: 1, grp: 0 });
  }
  function bib(b, bone, y, z, w) {
    b.part(bone, 'sph', 'white', M4(0, y, z, -0.15, 0, 0, w, w * 0.62, w * 0.12), { ol: 1 });
    S(b, bone, 'blush', -w * 0.15, y, z + w * 0.12, w * 0.15, w * 0.13, w * 0.05, { u: 1, grp: 0 });
    S(b, bone, 'blush', w * 0.15, y, z + w * 0.12, w * 0.15, w * 0.13, w * 0.05, { u: 1, grp: 0 });
    CONE(b, bone, 'blush', 0, y - w * 0.18, z + w * 0.115, w * 0.2, w * 0.24, [Math.PI, 0, 0], { u: 1, grp: 0 });
  }
  // corpo di boss tondo (più largo del cucciolo): ritorna centro e raggi della testa
  function bigBody(b, o) {
    const hy = o.hy || 0.64, hr = o.hr || [0.3, 0.26, 0.27], br = o.br || [0.36, 0.3, 0.32], by = o.by || 0.32;
    b.bone('body', 'root', 0, 0.1, 0).bone('head', 'body', 0, hy - hr[1] * 0.7, 0);
    b.bone('armL', 'body', -br[0] * 0.85, by + br[1] * 0.4, 0.02).bone('armR', 'body', br[0] * 0.85, by + br[1] * 0.4, 0.02);
    b.bone('footL', 'root', -0.17, 0.05, 0).bone('footR', 'root', 0.17, 0.05, 0).bone('tail', 'body', 0, by - 0.05, -br[2] * 0.85);
    E(b, 'body', o.skin, 0, by, 0, br[0], br[1], br[2], { ol: 1 });
    if (o.belly) E(b, 'body', o.belly, 0, by - 0.03, br[2] * 0.35, br[0] * 0.72, br[1] * 0.72, br[2] * 0.7);
    for (const sx of [-1, 1]) {
      E(b, sx < 0 ? 'footL' : 'footR', o.feet || o.skin, sx * 0.17, 0.05, 0.04, 0.11, 0.06, 0.13, { ol: 1 });
      E(b, sx < 0 ? 'armL' : 'armR', o.arms || o.skin, sx * br[0] * 0.98, by + br[1] * 0.08, br[2] * 0.25, 0.085, 0.14, 0.085, { ol: 1 }, [0, 0, sx * 0.4]);
    }
    E(b, 'head', o.skin, 0, hy, 0, hr[0], hr[1], hr[2], { ol: 1 });
    return { hc: [0, hy, 0], hr, by, br };
  }
  const BDEF = {};
  BDEF.bear = (b) => {
    const { hc, hr, by, br } = bigBody(b, { skin: 'bear', belly: 'bear-2' });
    for (const sx of [-1, 1]) { const bn = sx < 0 ? 'earL' : 'earR'; b.bone(bn, 'head', sx * 0.2, hc[1] + 0.18, 0); S(b, bn, 'bear', sx * 0.2, hc[1] + 0.2, -0.02, 0.08, 0.08, 0.05, { ol: 1 }); S(b, bn, 'bear-2', sx * 0.2, hc[1] + 0.2, 0.02, 0.045, 0.045, 0.02); }
    E(b, 'head', 'bear-2', 0, hc[1] - 0.08, hr[2] * 0.82, 0.12, 0.08, 0.07, { ol: 1 });
    S(b, 'head', 'eye', 0, hc[1] - 0.05, hr[2] * 0.82 + 0.07, 0.04, 0.03, 0.02);
    bib(b, 'body', by + br[1] * 0.45, br[2] * 0.82, 0.17);
    crown(b, 'head', hc[1] + hr[1] * 0.92, 0.1);
    face(b, 'head', hc, hr, { skin: 'bear', mouthV: -0.12, ev: 0.06 });
  };
  BDEF.cat = (b) => {
    const { hc, hr, by, br } = bigBody(b, { skin: 'cat', belly: 'cat-2', hr: [0.31, 0.26, 0.27] });
    for (const sx of [-1, 1]) {
      const bn = sx < 0 ? 'earL' : 'earR'; b.bone(bn, 'head', sx * 0.18, hc[1] + 0.18, 0);
      CONE(b, bn, 'cat', sx * 0.19, hc[1] + 0.27, -0.02, 0.09, 0.17, [0, 0, -sx * 0.3], { ol: 1 });
      CONE(b, bn, 'blush', sx * 0.19, hc[1] + 0.25, 0.02, 0.045, 0.1, [0, 0, -sx * 0.3], { u: 1 });
      for (const k of [-1, 1]) b.part('head', 'box', 'ink', M4(sx * 0.31, hc[1] - 0.07 + k * 0.03, hr[2] * 0.62, 0, -sx * 0.4, sx * k * 0.15, 0.16, 0.008, 0.008), { grp: 0, lod: 1 });
    }
    for (let i = 0; i < 3; i++) b.part('head', 'sm', 'cat-2', onto(onSurf(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], (i - 1) * 0.25, 0.75), 0.025, 0.06, 0.01, 0.003), { grp: 0, lod: 1 });
    b.bone('tail2', 'tail', 0, 0.55, -0.4);
    b.part('tail', 'sph', 'cat', T3.MQ(0, by - 0.05, -br[2] * 0.85, 0, 0.8, -0.6, 0.06, 0.22, 0.06), { ol: 1 });
    b.part('tail2', 'sph', 'cat', T3.MQ(0, 0.5, -0.42, 0, 1, 0.3, 0.055, 0.18, 0.055), { ol: 1 });
    bib(b, 'body', by + br[1] * 0.45, br[2] * 0.82, 0.16);
    crown(b, 'head', hc[1] + hr[1] * 0.92, 0.09);
    face(b, 'head', hc, hr, { skin: 'cat', nose: 'blush', noseW: 0.06, mouthV: 0.02 });
  };
  BDEF.frog = (b) => {
    // rana: larga e bassa, occhi sulle gobbe in cima, sorrisone, zampe grandi
    b.bone('body', 'root', 0, 0.08, 0).bone('head', 'body', 0, 0.4, 0);
    b.bone('armL', 'body', -0.3, 0.3, 0.1).bone('armR', 'body', 0.3, 0.3, 0.1).bone('footL', 'root', -0.25, 0.05, -0.05).bone('footR', 'root', 0.25, 0.05, -0.05);
    E(b, 'body', 'frog', 0, 0.32, 0, 0.42, 0.3, 0.4, { ol: 1 });
    E(b, 'body', 'frog-2', 0, 0.27, 0.15, 0.3, 0.2, 0.25);
    const hc = [0, 0.52, 0.08], hr = [0.38, 0.22, 0.3];
    E(b, 'head', 'frog', hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], { ol: 1 });
    for (const sx of [-1, 1]) {
      E(b, 'head', 'frog', sx * 0.2, 0.7, 0.08, 0.13, 0.12, 0.12, { ol: 1 });
      E(b, sx < 0 ? 'footL' : 'footR', 'frog', sx * 0.27, 0.06, 0.02, 0.16, 0.07, 0.2, { ol: 1 });
      E(b, sx < 0 ? 'armL' : 'armR', 'frog', sx * 0.36, 0.18, 0.2, 0.08, 0.13, 0.08, { ol: 1 }, [0.3, 0, sx * 0.3]);
    }
    b.bone('eyes', 'head', 0, 0.7, 0.08).bone('eyesC', 'head', 0, 0.7, 0.08).bone('mouth', 'head', 0, 0.45, 0.37).bone('puff', 'head', 0, 0.45, 0.1);
    for (const sx of [-1, 1]) {
      const p = onSurf(sx * 0.2, 0.7, 0.08, 0.13, 0.12, 0.12, 0, 0.1);
      const m = onto(p, 0.085, 0.1, 0.03, 0.005);
      b.part('eyes', 'sm', 'white', onto(p, 0.11, 0.115, 0.03, -0.01), { grp: 0 });
      b.part('eyes', 'sm', 'eye', m, { grp: 0 });
      const h1 = at(m, sx * 0.3, 0.4, 0.9);
      S(b, 'eyes', 'hi', h1.x, h1.y, h1.z, 0.03, 0.03, 0.025, { u: 1, grp: 0 });
      b.part('eyesC', 'sm', 'eye', onto(p, 0.1, 0.018, 0.03, 0.01), { grp: 0 });
      b.part('head', 'sm', 'blush', onto(onSurf(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], sx * 0.8, -0.1), 0.07, 0.035, 0.02, 0.004), { u: 1, grp: 0 });
      S(b, 'puff', 'frog-2', sx * 0.28, 0.45, 0.3, 0.12, 0.1, 0.1, { grp: 0 });
    }
    b.part('mouth', 'sm', 'eye', M4(0, 0.45, 0.375, 0, 0, 0, 0.17, 0.025, 0.02), { grp: 0 });
    b.part('mouth', 'sm', 'blush', M4(0, 0.43, 0.37, 0, 0, 0, 0.09, 0.02, 0.02), { grp: 0, u: 1, lod: 1 });
    b.bones[b.idx('mouth')].mw = 2;
    crown(b, 'head', 0.76, 0.085, -0.05);
  };
  BDEF.whale = (b) => {
    // balena di terra: grande goccia con la coda a pinna, pinnette, pancia a righe, spruzzo d'acqua sulla testa
    b.bone('mound', 'root', 0, 0, 0).bone('body', 'root', 0, 0.05, 0).bone('head', 'body', 0, 0.45, 0.1);
    b.bone('armL', 'body', -0.38, 0.3, 0.05).bone('armR', 'body', 0.38, 0.3, 0.05).bone('tail', 'body', 0, 0.3, -0.35).bone('spout', 'head', 0, 0.82, 0);
    E(b, 'mound', 'dirt', 0, 0.02, 0, 0.45, 0.12, 0.45, { ol: 1 });
    E(b, 'body', 'whale', 0, 0.42, 0, 0.42, 0.42, 0.42, { ol: 1 });
    E(b, 'body', 'whale-2', 0, 0.3, 0.16, 0.3, 0.26, 0.26);
    for (const sx of [-1, 1]) E(b, sx < 0 ? 'armL' : 'armR', 'whale', sx * 0.4, 0.22, 0.08, 0.06, 0.16, 0.12, { ol: 1 }, [0, 0, sx * 0.9]);
    E(b, 'tail', 'whale', 0, 0.35, -0.42, 0.08, 0.14, 0.08, { ol: 1 }, [-0.6, 0, 0]);
    for (const sx of [-1, 1]) E(b, 'tail', 'whale', sx * 0.12, 0.5, -0.44, 0.13, 0.04, 0.08, { ol: 1 }, [0, sx * 0.3, sx * 0.3]);
    CYL(b, 'spout', 'water', 0, 0.9, 0, 0.025, 0.14, [0, 0, 0], { ol: 1 });
    for (const sx of [-1, 1]) S(b, 'spout', 'water', sx * 0.06, 1.0, 0, 0.05, 0.04, 0.05, { ol: 1 });
    crown(b, 'head', 0.82, 0.09, -0.08);
    face(b, 'head', [0, 0.5, 0.02], [0.4, 0.38, 0.4], { skin: 'whale', eu: 0.45, ev: 0.06, es: 0.75, mouthV: -0.08, mouthW: 1.4 });
  };
  BDEF.hippo = (b) => {
    const { hc, hr, by, br } = bigBody(b, { skin: 'hippo', hr: [0.3, 0.24, 0.26], hy: 0.66 });
    E(b, 'head', 'hippo-2', 0, hc[1] - 0.1, hr[2] * 0.6, 0.27, 0.15, 0.16, { ol: 1 });
    for (const sx of [-1, 1]) {
      S(b, 'head', 'hippo', sx * 0.07, hc[1] - 0.03, hr[2] * 0.6 + 0.145, 0.025, 0.02, 0.015, { grp: 0 });
      b.part('head', 'box', 'white', M4(sx * 0.07, hc[1] - 0.2, hr[2] * 0.6 + 0.12, 0, 0, 0, 0.05, 0.05, 0.03), { ol: 1 });
      const bn = sx < 0 ? 'earL' : 'earR'; b.bone(bn, 'head', sx * 0.18, hc[1] + 0.18, -0.05); S(b, bn, 'hippo', sx * 0.18, hc[1] + 0.2, -0.06, 0.06, 0.06, 0.04, { ol: 1 });
    }
    b.part('head', 'sm', 'hippo', onto(onSurf(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], 0, 0.1), 0.01, 0.01, 0.01), { grp: 0 });
    bib(b, 'body', by + br[1] * 0.45, br[2] * 0.85, 0.17);
    crown(b, 'head', hc[1] + hr[1] * 0.95, 0.09, -0.04);
    face(b, 'head', [hc[0], hc[1] + 0.06, hc[2]], hr, { skin: 'hippo', ev: 0.2, mouthV: -0.62, mouthW: 1.8, es: 0.9 });
  };
  BDEF.walrus = (b) => {
    const { hc, hr } = bigBody(b, { skin: 'walrus', belly: 'walrus-2', hr: [0.3, 0.26, 0.27] });
    for (const sx of [-1, 1]) {
      E(b, 'head', 'walrus-2', sx * 0.08, hc[1] - 0.07, hr[2] * 0.85, 0.09, 0.075, 0.07, { ol: 1 });
      CONE(b, 'head', 'white', sx * 0.07, hc[1] - 0.24, hr[2] * 0.85, 0.03, 0.2, [Math.PI, 0, 0], { ol: 1 });
      for (let k = 0; k < 3; k++) S(b, 'head', 'walrus', sx * (0.06 + k * 0.03), hc[1] - 0.06 + (k % 2) * 0.03, hr[2] * 0.85 + 0.065, 0.008, 0.008, 0.008, { grp: 0, lod: 1 });
    }
    S(b, 'head', 'eye', 0, hc[1] - 0.02, hr[2] * 0.88 + 0.05, 0.04, 0.03, 0.02);
    crown(b, 'head', hc[1] + hr[1] * 0.92, 0.09);
    face(b, 'head', hc, hr, { skin: 'walrus', mouthV: -0.3, ev: 0.12 });
  };
  BDEF.tanuki = (b) => {
    const { hc, hr } = bigBody(b, { skin: 'tanuki', belly: 'tanuki-2', br: [0.37, 0.32, 0.33], arms: 'ink', feet: 'ink' });
    for (const sx of [-1, 1]) {
      const bn = sx < 0 ? 'earL' : 'earR'; b.bone(bn, 'head', sx * 0.18, hc[1] + 0.18, 0); S(b, bn, 'tanuki', sx * 0.19, hc[1] + 0.21, -0.02, 0.08, 0.075, 0.05, { ol: 1 }); S(b, bn, 'ink', sx * 0.19, hc[1] + 0.22, 0.02, 0.04, 0.04, 0.02);
      b.part('head', 'sm', 'ink', onto(onSurf(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], sx * 0.42, 0.0), 0.11, 0.08, 0.02, 0.004), { grp: 0 });
    }
    E(b, 'head', 'tanuki-2', 0, hc[1] - 0.09, hr[2] * 0.8, 0.12, 0.08, 0.07, { ol: 1 });
    S(b, 'head', 'eye', 0, hc[1] - 0.05, hr[2] * 0.8 + 0.07, 0.04, 0.03, 0.02);
    b.bone('leaf', 'head', 0, hc[1] + hr[1], 0);
    b.part('leaf', 'sph', 'leaf', M4(0, hc[1] + hr[1] + 0.03, 0, 0.3, 0, 0, 0.08, 0.025, 0.13), { ol: 1 });
    for (let i = 0; i < 4; i++) E(b, 'tail', i % 2 ? 'ink' : 'tanuki', 0, 0.22 + i * 0.1, -0.38 - i * 0.015, 0.1 - i * 0.008, 0.07, 0.08, { ol: i === 0 ? 1 : 0 });
    face(b, 'head', hc, hr, { skin: 'tanuki', mouthV: -0.13, ring: 'white' });
  };
  BDEF.dragon = (b) => {
    const { hc, hr, by, br } = bigBody(b, { skin: 'dragon', belly: 'cream', hr: [0.29, 0.26, 0.28] });
    b.bone('wingL', 'body', -0.15, by + 0.2, -0.2).bone('wingR', 'body', 0.15, by + 0.2, -0.2);
    for (const sx of [-1, 1]) {
      const wb = sx < 0 ? 'wingL' : 'wingR';
      // ali a membrana dietro le spalle (sottili in profondità, si vedono anche da davanti)
      b.part(wb, 'sph', 'dragon-2', M4(sx * 0.3, by + 0.36, -0.28, 0.2, sx * 0.35, sx * 0.55, 0.26, 0.15, 0.025), { ol: 1 });
      b.part(wb, 'sph', 'dragon-2', M4(sx * 0.22, by + 0.24, -0.27, 0.2, sx * 0.35, sx * 0.2, 0.16, 0.12, 0.022), { ol: 1 });
      CONE(b, wb, 'crown', sx * 0.48, by + 0.54, -0.33, 0.025, 0.08, [0, 0, -sx * 0.6], { ol: 1, lod: 1 });
      CONE(b, 'head', 'crown', sx * 0.13, hc[1] + hr[1] * 0.95, -0.05, 0.045, 0.16, [-0.4, 0, -sx * 0.25], { ol: 1 });
      S(b, 'head', 'dragon', sx * 0.06, hc[1] - 0.03, hr[2] * 0.97, 0.015, 0.012, 0.01, { grp: 0 });
    }
    for (let i = 0; i < 4; i++) CONE(b, i < 2 ? 'head' : 'body', 'dragon-2', 0, (i < 2 ? hc[1] + 0.12 - i * 0.12 : by + 0.28 - (i - 2) * 0.16), -0.25 - (i >= 2 ? 0.08 : 0) - (i < 2 ? 0.02 : 0), 0.04, 0.1, [-1.2, 0, 0], { ol: 1, lod: 1 });
    b.part('tail', 'cone', 'dragon', M4(0, by - 0.1, -br[2] - 0.08, -1.9, 0, 0, 0.1, 0.25, 0.1), { ol: 1 });
    CONE(b, 'tail', 'dragon-2', 0, by - 0.05, -br[2] - 0.16, 0.04, 0.1, [-1.3, 0, 0], { lod: 1 });
    crown(b, 'head', hc[1] + hr[1] * 0.9, 0.08, 0.05);
    face(b, 'head', hc, hr, { skin: 'dragon', mouthV: -0.12 });
  };

  /* ---------- costruzione, scala e ingombro ---------- */
  // misure della logica (r raggio, h altezza): il modello si alza fino a hgt e resta dentro il raggio
  const CACHE = {};
  function make(kind, boss) {
    const key = (boss ? 'B:' : 'A:') + kind;
    if (CACHE[key]) return CACHE[key];
    const b = T3.builder();
    (boss ? BDEF : DEF)[kind](b);
    const hi = b.build(0), lo = b.build(1), far = b.build(2);
    // ingombro a riposo (posa vuota): raggio orizzontale e altezza
    let rmax = 0, ytop = 0;
    for (let i = 0; i < hi.nv; i++) { rmax = Math.max(rmax, Math.hypot(hi.vx[i], hi.vz[i])); ytop = Math.max(ytop, hi.vy[i]); }
    const K = boss ? HH.munch.BOSSES[kind] : HH.munch.KINDS[kind];
    const want = K.h * (boss ? 1.22 : 1.3);
    const sc = Math.min(want / ytop, (K.r * 0.98) / rmax);
    const mouth = b.bones.find((x) => x.name === 'mouth');
    const out = { kind, boss: !!boss, mesh: [hi, lo, far], scale: sc, hgt: ytop * sc, foot: rmax * sc, rmax, ytop, cols: hi.cols, mouthW: mouth ? mouth.mw || 1 : 1,
      has: new Set(b.bones.map((x) => x.name)), mats: new Float32Array(12 * hi.nb), headY: ytop };
    CACHE[key] = out;
    return out;
  }

  /* ---------- pose ----------
   * info = { st (stato della logica), t (tempo), k (avanzamento dello stato 0..1), walk (fase della camminata, cresce con
   * la strada fatta), spd (velocità 0..1), eat (0..1), fly, hop, boss, roll } → out = { osso: trasformazione } */
  const P = {};
  const BONES = ['root', 'body', 'head', 'eyes', 'eyesC', 'mouth', 'puff', 'earL', 'earR', 'armL', 'armR', 'footL', 'footR', 'tail', 'tail2', 'wingL', 'wingR',
    'mound', 'pop', 'ball', 'ham', 'bamboo', 'spout', 'leaf', 'ten0', 'ten1', 'ten2', 'ten3', 'ten4', 'ten5', 'tip0', 'tip1', 'tip2', 'tip3', 'tip4', 'tip5'];
  BONES.forEach((n) => { P[n] = { rx: 0, ry: 0, rz: 0, tx: 0, ty: 0, tz: 0, sx: 1, sy: 1, sz: 1 }; });
  function reset() { for (const n of BONES) { const q = P[n]; q.rx = q.ry = q.rz = q.tx = q.ty = q.tz = 0; q.sx = q.sy = q.sz = 1; } }
  const hide = (q) => { q.sx = q.sy = q.sz = 0; };
  function pose(model, I) {
    reset();
    const kind = model.kind, t = I.t, st = I.st, boss = model.boss;
    const has = model.has;
    const sleep = st === 'sleep', yawn = st === 'yawn';
    hide(P.eyesC); hide(P.puff);
    P.mouth.sy = 0.55;
    // respiro di base
    const br = Math.sin(t * 2.2);
    P.body.sy = 1 + br * 0.015; P.body.sx = P.body.sz = 1 - br * 0.008;
    const w = I.walk, spd = I.spd;
    // camminata: zampe e braccia alternate, piccolo rimbalzo e dondolio
    const step = (amp, lift, swing) => {
      const s1 = Math.sin(w), c1 = Math.cos(w);
      P.footL.tz = s1 * amp * spd; P.footR.tz = -s1 * amp * spd;
      P.footL.ty = Math.max(0, c1) * lift * spd; P.footR.ty = Math.max(0, -c1) * lift * spd;
      P.armL.rx = -s1 * swing * spd; P.armR.rx = s1 * swing * spd;
      P.body.ty = Math.abs(s1) * 0.025 * spd; P.body.rz = s1 * 0.05 * spd;
      P.head.rz = -s1 * 0.04 * spd;
    };
    if (sleep) {
      // si accoccola: più basso, testa china di lato, occhi chiusi, respiro lento e profondo
      const b2 = Math.sin(t * 1.4);
      P.root.sy = 0.86 + b2 * 0.025; P.root.sx = P.root.sz = 1.06 - b2 * 0.01;
      P.head.rx = 0.28; P.head.rz = 0.22; P.head.ty = -0.04;
      P.armL.rz = 0.5; P.armR.rz = -0.5; P.armL.rx = P.armR.rx = 0.7;
      hide(P.eyes); P.eyesC.sx = P.eyesC.sy = P.eyesC.sz = 1;
      P.mouth.sy = 0.35 + 0.15 * (b2 * 0.5 + 0.5);
      P.earL.rz = 0.35; P.earR.rz = -0.35; P.earL.rx = P.earR.rx = 0.3;
      P.tail.rx = 0.4;
      if (has.has('wingL')) { P.wingL.rz = 0.15; P.wingR.rz = -0.15; }
      if (has.has('pop')) P.pop.ty = 0;
      if (has.has('mound') && kind === 'whale') hide(P.mound);
      if (kind === 'penguin') { P.root.rx = 0; }
      if (kind === 'panda') { P.root.rx = -0.35; P.head.rx = 0.5; hide(P.bamboo); }
      if (kind === 'owl' || kind === 'bee') { P.root.sy = 0.9 + b2 * 0.02; }
      if (kind === 'octopus') for (let i = 0; i < 6; i++) { P['ten' + i].rx = 0; P['ten' + i].sy = 0.7; }
      if (kind === 'hamster') { P.ham.ty = -0.12; P.ham.rx = 0.2; }
      return P;
    }
    if (yawn) {
      // sbadiglio: testa all'indietro, boccone aperto, occhi chiusi, braccine in su; poi si siede
      const k = I.k, o = Math.sin(Math.min(1, k * 1.25) * Math.PI);
      P.head.rx = -0.3 * o; P.mouth.sy = 0.6 + 2.2 * o; P.mouth.sx = 1 + 0.3 * o;
      hide(P.eyes); P.eyesC.sx = P.eyesC.sy = P.eyesC.sz = 1;
      P.armL.rz = -2.6 * o; P.armR.rz = 2.6 * o;
      P.root.sy = 1 - 0.12 * k; P.body.sy = 1 + 0.06 * o;
      if (has.has('wingL')) { P.wingL.rz = -0.5 * o; P.wingR.rz = 0.5 * o; }
      if (has.has('pop')) P.pop.ty = 0;
      return P;
    }
    // occhi: battito di ciglia
    if (((t * 0.5 + (I.seed || 0)) % 3.3) < 0.12) { P.eyes.sy = 0.12; }
    const eat = I.eat;
    if (eat > 0) {
      // mangia: bocca che mastica, guance gonfie, testolina che dondola
      const ch = Math.abs(Math.sin(t * 16));
      P.mouth.sy = 0.4 + 1.6 * ch; P.puff.sx = P.puff.sy = P.puff.sz = Math.min(1, eat * 3);
      P.head.rx = -0.08 + ch * 0.06; P.head.ry = Math.sin(t * 7) * 0.08;
      P.eyes.sy = 0.55;   // occhi felici socchiusi
    }
    switch (kind) {
      case 'bunny': {
        // saltella: arco, schiacciato all'atterraggio, orecchie che ballano
        const h = Math.abs(Math.sin(w * 0.5)) * spd;
        P.root.ty = h * 0.22; P.root.sy *= 1 + (h > 0.15 ? 0.06 : -0.08 * spd); P.root.sx = P.root.sz = 1 + (h > 0.15 ? -0.03 : 0.05 * spd);
        P.earL.rx = P.earR.rx = -0.4 * h + 0.1 * Math.sin(t * 3); P.earL.rz = 0.1 * Math.sin(t * 2.3); P.earR.rz = -0.1 * Math.sin(t * 2.1);
        P.footL.rx = P.footR.rx = h * 0.6;
        P.armL.rx = P.armR.rx = -0.5 * h;
        break;
      }
      case 'squirrel': step(0.08, 0.06, 0.6); P.tail.rx = Math.sin(w * 2) * 0.15; P.tail2.rx = Math.sin(t * 4) * 0.2; P.earL.rz = P.earR.rz = 0; break;
      case 'bearcub': step(0.07, 0.04, 0.4); P.body.rz *= 2; P.earL.rz = Math.sin(t * 2) * 0.1; break;
      case 'raccoon': step(0.08, 0.05, 0.5); P.tail.ry = Math.sin(t * 3) * 0.25; if (st === 'back') { P.armL.rx = P.armR.rx = -1.2; P.head.ry = Math.sin(t * 10) * 0.2; } break;
      case 'fox': step(0.09, 0.05, 0.5); P.tail.ry = Math.sin(t * 2.5) * 0.3; P.tail.rx = 0.1; break;
      case 'goat':
        if (st === 'aim') { P.root.rx = 0.05; P.body.rx = 0.06; P.head.rx = 0.36; P.root.tz = -0.06; P.footR.tz = -0.08 * Math.abs(Math.sin(t * 12)); P.footR.ty = 0.03 * Math.abs(Math.sin(t * 12)); }
        else if (st === 'charge') { step(0.12, 0.08, 0.9); P.root.rx = 0.06; P.body.rx = 0.08; P.head.rx = 0.38; P.root.tz = -0.06; }
        else if (st === 'dizzy') { P.head.rz = Math.sin(t * 8) * 0.25; P.body.rz = Math.sin(t * 8 + 1) * 0.1; P.eyes.sy = 0.4; }
        else step(0.08, 0.05, 0.4);
        P.earL.rz = 0.2 + Math.sin(t * 3) * 0.1; P.earR.rz = -0.2 - Math.sin(t * 3) * 0.1;
        break;
      case 'penguin':
        if (st === 'slide') {
          // scivola sulla pancia: ruota attorno al centro del corpo (resta dentro il suo cerchio), un po' raccolto
          const th = 1.4, hc = model.ytop * 0.5 * 0.76;
          P.root.rx = th; P.root.ty = 0.22 - Math.cos(th) * hc; P.root.tz = -Math.sin(th) * hc;
          P.root.sx = P.root.sy = P.root.sz = 0.76;
          P.armL.rz = 0.5; P.armR.rz = -0.5; P.footL.rx = P.footR.rx = 0.5; P.head.rx = -0.55;
        }
        else { const s1 = Math.sin(w); P.root.rz = s1 * 0.18 * Math.max(0.3, spd); P.footL.ty = Math.max(0, Math.cos(w)) * 0.04 * spd; P.footR.ty = Math.max(0, -Math.cos(w)) * 0.04 * spd; P.armL.rz = -0.06 - Math.abs(s1) * 0.22; P.armR.rz = 0.06 + Math.abs(s1) * 0.22; }
        break;
      case 'panda':
        // seduto: mastica il bambù, dondola
        P.root.rz = Math.sin(t * 1.2) * 0.04;
        if (st !== 'sit') { step(0.06, 0.04, 0.3); }
        P.armR.rx = -0.6 + Math.sin(t * 2) * 0.15; P.bamboo.rx = 0;
        break;
      case 'owl': {
        // vola: ali che sbattono, su e giù; vicino a Hari scende in picchiata
        const f = I.fly ? 9 : 2.5, a = I.fly ? 0.9 : 0.25;
        P.wingL.rz = -a * (0.5 + 0.5 * Math.sin(t * f)); P.wingR.rz = a * (0.5 + 0.5 * Math.sin(t * f));
        P.root.ty = I.fly ? Math.sin(t * f) * 0.03 : 0;
        P.footL.rx = P.footR.rx = I.fly ? 0.6 : 0; P.head.ry = Math.sin(t * 0.7) * 0.3;
        P.earL.rz = 0.1 * Math.sin(t * 3); P.earR.rz = -0.1 * Math.sin(t * 3);
        break;
      }
      case 'bee': {
        // ronza: ali velocissime, corpo che oscilla
        const f = 38;
        P.wingL.rz = -0.32 * Math.sin(t * f); P.wingR.rz = 0.32 * Math.sin(t * f);
        P.root.rz = Math.sin(t * 5) * 0.12; P.root.ty = Math.sin(t * 7) * 0.04;
        break;
      }
      case 'octopus':
        for (let i = 0; i < 6; i++) { const ph = t * 3 + i * 1.1; P['ten' + i].rx = Math.sin(ph) * 0.3; P['ten' + i].rz = Math.cos(ph) * 0.2; P['tip' + i].rx = Math.sin(ph + 1) * 0.4; }
        P.body.ty = Math.sin(t * 3) * 0.03;
        if (I.spit > 0) { P.puff.sx = P.puff.sy = P.puff.sz = I.spit; P.mouth.sy = 0.4 + 1.5 * I.spit; P.mouth.sx = 0.7; }
        break;
      case 'mole': {
        // sotto terra: si vede il monticello che avanza; in superficie sale e si guarda intorno
        const up = st === 'up' ? Math.min(1, I.k * 6) : st === 'under' ? 0 : 1;
        P.pop.ty = -0.75 * (1 - up);
        P.mound.sy = st === 'under' ? 1 + Math.abs(Math.sin(w * 1.5)) * 0.4 : 1;
        P.mound.ty = 0;
        P.armL.rz = -0.4 * up * Math.abs(Math.sin(t * 6)); P.armR.rz = 0.4 * up * Math.abs(Math.sin(t * 6 + 1));
        P.head.ry = Math.sin(t * 2) * 0.3;
        break;
      }
      case 'hamster': {
        // rotola: la palla gira sul suo asse, il criceto corre dentro
        P.ball.rx = I.roll || 0;
        P.ham.ty = 0.02 + Math.abs(Math.sin(w * 2)) * 0.02;
        const s1 = Math.sin(w * 2);
        P.footL.tz = s1 * 0.05; P.footR.tz = -s1 * 0.05; P.armL.rx = -s1 * 0.8; P.armR.rx = s1 * 0.8; P.body.rx = 0.25;
        break;
      }
      default: break;
    }
    if (boss) bossPose(model, I);
    if (st === 'back' && !boss) { P.head.ry = Math.sin(t * 9) * 0.15; }
    if (st === 'idle' && !boss) { P.head.ry = Math.sin(t * 0.8 + (I.seed || 0)) * 0.35; }
    return P;
  }
  // boss: fasi e attacchi con anticipazioni leggibili
  function bossPose(model, I) {
    const kind = model.kind, st = I.st, t = I.t, mt = I.mt || 0, w = I.walk, spd = I.spd;
    const s1 = Math.sin(w);
    // camminata pesante
    P.footL.tz = s1 * 0.1 * spd; P.footR.tz = -s1 * 0.1 * spd;
    P.footL.ty = Math.max(0, Math.cos(w)) * 0.05 * spd; P.footR.ty = Math.max(0, -Math.cos(w)) * 0.05 * spd;
    P.body.rz = s1 * 0.06 * spd; P.armL.rx = -s1 * 0.4 * spd; P.armR.rx = s1 * 0.4 * spd;
    if (st === 'stomp') {
      // si accuccia (0..0,35 s), salta (0,35..0,55), PUM (0,6)
      if (mt < 0.35) { const k = mt / 0.35; P.root.sy = 1 - 0.18 * k; P.root.sx = P.root.sz = 1 + 0.08 * k; P.armL.rz = -1.4 * k; P.armR.rz = 1.4 * k; }
      else { const k = Math.min(1, (mt - 0.35) / 0.25); P.root.ty = Math.sin(k * Math.PI) * 0.3; P.root.sy = 1.08; P.armL.rz = -2.2; P.armR.rz = 2.2; P.mouth.sy = 2; }
    } else if (st === 'charge') {
      // carica: si tira indietro e raspa (0..0,5 s), poi a testa bassa
      if (mt < 0.5) { P.root.rx = -0.18; P.footR.tz = -0.12 * Math.abs(Math.sin(mt * 25)); P.footR.ty = 0.05 * Math.abs(Math.sin(mt * 25)); P.mouth.sy = 1.4; }
      else { P.root.rx = 0.32; P.head.rx = 0.2; const s2 = Math.sin(t * 18); P.footL.tz = s2 * 0.14; P.footR.tz = -s2 * 0.14; P.armL.rx = -1; P.armR.rx = -1; }
    } else if (st === 'spit') {
      // spruzzo: gonfia le guance, poi bocca aperta
      const k = Math.min(1, mt / 0.45);
      P.puff.sx = P.puff.sy = P.puff.sz = 1.3 * k; P.head.rx = -0.15 * k; P.mouth.sy = k < 0.9 ? 0.3 : 2.4; P.body.sy = 1 + 0.06 * k;
    } else if (st === 'leap') {
      P.root.sy = 1.1; P.footL.rx = P.footR.rx = 0.6; P.armL.rz = -1.2; P.armR.rz = 1.2; P.footL.ty = P.footR.ty = 0.08;
    } else if (st === 'dig') {
      // tana: affonda nel terreno (lo copre il pavimento), resta il monticello
      P.body.ty = -1.3; if (model.has.has('mound')) P.mound.sy = 1.2 + Math.abs(Math.sin(t * 8)) * 0.3;
    } else if (st === 'dizzy') {
      P.head.rz = Math.sin(t * 7) * 0.25; P.body.rz = Math.sin(t * 7 + 1) * 0.08; P.eyes.sy = 0.35;
    } else if (st === 'idle') {
      P.head.ry = Math.sin(t * 0.6) * 0.25;
    }
    if (st !== 'dig' && model.has.has('mound')) hide(P.mound);
    if (I.cast > 0) { P.armL.rz = -2.4 * I.cast; P.armR.rz = 2.4 * I.cast; P.head.rx = -0.25 * I.cast; }
    if (kind === 'dragon' || kind === 'whale') {
      if (kind === 'dragon') { const f = 6; P.wingL.rz = 0.6 * Math.sin(t * f); P.wingR.rz = -0.6 * Math.sin(t * f); P.root.ty += Math.sin(t * f) * 0.03; }
      else { P.tail.rx = Math.sin(t * 2) * 0.2; P.spout.sy = 0.8 + 0.3 * Math.abs(Math.sin(t * 3)); }
    }
    if (kind === 'cat' || kind === 'tanuki') { P.tail.ry = Math.sin(t * 2) * 0.3; }
    if (kind === 'frog') { P.body.sy *= 1 + Math.sin(t * 3) * 0.03; }
  }

  // punti notevoli in coordinate del modello (prima della scala): cima della testa (Zzz, barra della fame)
  const get = (kind, boss) => make(kind, boss);
  HH.munchModels = { make, get, pose, DEF, BDEF, BONES };
})(typeof globalThis !== 'undefined' ? globalThis : window);
