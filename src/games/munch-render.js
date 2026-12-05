/* Hari Merenda — motore di disegno: raycasting a caselle con altezze (pavimento e soffitto per casella, come i
 * settori di Doom), su un buffer di pixel Uint32 a risoluzione interna (adattata dalla UI) poi ingrandito sul canvas.
 * Per ogni colonna il raggio attraversa le caselle (DDA): pavimento e soffitto texturizzati della casella attuale,
 * gradini (muro basso) e architravi/porte (muro alto) al bordo con la successiva, finestra di ritaglio che si stringe
 * (come i portali): le finestre si vedono attraverso, le porte salgono come in Doom. Cielo panoramico sopra le
 * caselle all'aperto. Ogni pixel del mondo scrive anche la sua profondità (z-buffer in 1/distanza: pavimenti e soffitti
 * per pixel, muri, gradini e porte per colonna, cielo 0): gli oggetti (billboard) e i modelli 3D cel shaded degli animali
 * (toon3d.js) si disegnano solo dove sono più vicini, così muri, gradini, architravi e porte li coprono pixel per pixel e
 * niente spunta dai bordi. Nessuna allocazione nel disegno di un fotogramma.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const TS = 64, TS2 = TS * TS;
  const SKYZ = 7, WALLH = 2.2;   // quota del cielo, altezza dei muri all'aperto

  HH.munchRender = function () {
    let W = 0, H = 0, buf = null, img = null, cv = null, cg = null;
    let zb, idb, skyU;
    const T3 = HH.toon3d ? HH.toon3d.renderer() : null;
    let TX = [], NS = 16, SKY = null, M = null, night = 0, skyRow = 0;
    const R = { proj: 1, hor: 0 };

    function resize(w, h) {
      if (w === W && h === H) return;
      W = w; H = h;
      cv = G.document.createElement('canvas');
      cv.width = W; cv.height = H;
      cg = cv.getContext('2d');
      img = cg.createImageData(W, H);
      buf = new Uint32Array(img.data.buffer);
      zb = new Float32Array(W * H); idb = new Uint16Array(W * H);
      skyU = new Int32Array(W);
      if (T3) T3.target(buf, zb, idb, W, H);
    }
    // mondo del livello: texture per id (Uint32 sfumate, NS livelli), cielo, notte (0..1)
    function world(map, tex, sky, ns, nightK) { M = map; TX = tex; SKY = sky; NS = ns; night = nightK || 0; }

    const F = HH.munch.F, C = HH.munch.C;
    // sfumatura: 0 = pieno colore … NS-1 = nebbia
    function shade(d, light) {
      const vis = light * (1 - night * 0.4) / (1 + d * 0.05 + d * d * 0.004);
      let k = ((1 - vis) * NS) | 0;
      return k < 0 ? 0 : k >= NS ? NS - 1 : k;
    }

    function render(s, cam) {
      const px = cam.x, py = cam.y, dX = Math.cos(cam.a), dY = Math.sin(cam.a);
      const proj = H * 0.9, PL = (W / 2) / proj;
      const plX = -dY * PL, plY = dX * PL;
      const camZ = cam.z, hor = cam.hor;
      R.proj = proj; R.hor = hor; R.dX = dX; R.dY = dY; R.plX = plX; R.plY = plY; R.px = px; R.py = py; R.camZ = camZ;
      const MW = M.W, MH = M.H;
      zb.fill(0); idb.fill(0);
      if (T3) T3.camera(px, py, cam.a, camZ, proj, hor);
      // colonne del cielo
      if (SKY) {
        for (let x = 0; x < W; x++) {
          const a = cam.a + Math.atan(((2 * x) / W - 1) * PL);
          let u = (((a / (Math.PI * 2)) * SKY.w * 2) | 0) % SKY.w;
          if (u < 0) u += SKY.w;
          skyU[x] = u * SKY.h;
        }
      }
      skyRow = SKY ? (SKY.h - 1) / Math.max(1, hor + H * 0.15) : 0;
      for (let x = 0; x < W; x++) {
        const cx = (2 * x) / W - 1;
        const rdx = dX + plX * cx, rdy = dY + plY * cx;
        let mx = px | 0, my = py | 0;
        const ddx = rdx === 0 ? 1e30 : Math.abs(1 / rdx), ddy = rdy === 0 ? 1e30 : Math.abs(1 / rdy);
        let stx, sty, sdx, sdy;
        if (rdx < 0) { stx = -1; sdx = (px - mx) * ddx; } else { stx = 1; sdx = (mx + 1 - px) * ddx; }
        if (rdy < 0) { sty = -1; sdy = (py - my) * ddy; } else { sty = 1; sdy = (my + 1 - py) * ddy; }
        let cur = my * MW + mx, d0 = 0.0001, yT = 0, yB = H;
        for (let it = 0; it < 96; it++) {
          let d1, side;
          if (sdx < sdy) { d1 = sdx; sdx += ddx; mx += stx; side = 0; } else { d1 = sdy; sdy += ddy; my += sty; side = 1; }
          const out = mx < 0 || my < 0 || mx >= MW || my >= MH;
          const nx = out ? -1 : my * MW + mx;
          const fz = F(s, M, cur), sky = M.sky[cur];
          let cz = C(s, M, cur);
          const light = M.light[cur];
          // pavimento della casella attuale tra d0 e d1
          if (camZ > fz) {
            const hgt = (camZ - fz) * proj;
            let ya = Math.ceil(hor + hgt / d1 - 0.5), yb = Math.ceil(hor + hgt / d0 - 0.5);
            if (ya < yT) ya = yT;
            if (yb > yB) yb = yB;
            if (ya < yb) {
              const T = TX[M.ftex[cur]], ih = 1 / hgt;
              for (let y = ya; y < yb; y++) {
                const d = hgt / (y + 0.5 - hor);
                const u = ((px + rdx * d) * TS) & 63, v = ((py + rdy * d) * TS) & 63, i = y * W + x;
                buf[i] = T[shade(d, light) * TS2 + u * TS + v];
                zb[i] = (y + 0.5 - hor) * ih;
              }
              if (ya < yB) yB = ya;
            }
          }
          // soffitto (o cielo: un piano altissimo uguale per tutte le caselle all'aperto, come il "cielo" di Doom)
          if (sky) {
            let yb = Math.ceil(hor - (SKYZ - camZ) * proj / d1 - 0.5);
            if (yb > yB) yb = yB;
            if (yb > yT) { skyFill(x, yT, yb); yT = yb; }
          } else if (cz > camZ) {
            const hgt = (cz - camZ) * proj;
            let ya = Math.ceil(hor - hgt / d0 - 0.5), yb = Math.ceil(hor - hgt / d1 - 0.5);
            if (ya < yT) ya = yT;
            if (yb > yB) yb = yB;
            if (ya < yb) {
              const T = TX[M.ctex[cur]], ih = 1 / hgt;
              for (let y = ya; y < yb; y++) {
                const d = hgt / (hor - y - 0.5);
                const u = ((px + rdx * d) * TS) & 63, v = ((py + rdy * d) * TS) & 63, i = y * W + x;
                buf[i] = T[shade(d, light) * TS2 + u * TS + v];
                zb[i] = (hor - y - 0.5) * ih;
              }
              if (yb > yT) yT = yb;
            }
          }
          if (yT >= yB) break;
          // coordinata orizzontale sulla faccia
          let wx = side === 0 ? py + d1 * rdy : px + d1 * rdx;
          wx -= Math.floor(wx);
          let tu = (wx * TS) | 0;
          if ((side === 0 && rdx > 0) || (side === 1 && rdy < 0)) tu = TS - 1 - tu;
          const kk = shade(d1, light) + side;
          const k = kk >= NS ? NS - 1 : kk;
          if (out || M.solid[nx]) {
            // muro pieno: dal pavimento al soffitto (all'aperto fino a 2,2 sopra il pavimento, poi cielo)
            const top = sky ? fz + WALLH : cz;
            if (sky) { let yw = Math.ceil(hor - (top - camZ) * proj / d1 - 0.5); if (yw > yB) yw = yB; if (yw > yT) skyFill(x, yT, yw); }
            const T = TX[out ? 0 : M.tex[nx]];
            span(x, T, k, tu, fz, top, d1, yT, yB, hor, proj, camZ, 0, false);
            break;
          }
          const nf = F(s, M, nx);
          let nc = C(s, M, nx);
          const nsky = M.sky[nx];
          if (nsky) nc = SKYZ;
          if (sky) cz = SKYZ;
          // gradino: muro basso fra il pavimento attuale e quello (più alto) della prossima casella
          if (nf > fz) {
            const T = TX[M.dyn[nx] >= 0 || (M.flags[nx] & 2) ? M.tex[nx] : M.stepTex];
            const yTop = span(x, T, k, tu, fz, nf, d1, yT, yB, hor, proj, camZ, 0, false);
            if (yTop < yB) yB = yTop;
          }
          // architrave o porta: muro alto fra il soffitto attuale e quello (più basso) della prossima
          if (nc < cz && !(sky && nsky)) {
            const isDoor = M.dyn[nx] >= 0 && M.dyns[M.dyn[nx]].type === 'door';
            const T = TX[isDoor || (M.flags[nx] & 2) ? M.tex[nx] : M.tex[nx] || M.stepTex];
            const top = sky ? Math.min(SKYZ, Math.max(nc + 0.5, fz + WALLH)) : cz;
            if (sky) { let yw = Math.ceil(hor - (top - camZ) * proj / d1 - 0.5); if (yw > yB) yw = yB; if (yw > yT) skyFill(x, yT, yw); }
            // porta: il battente (1,25 di altezza) sale col bordo inferiore; sopra, il muro del livello
            let yBot;
            if (isDoor && top > nc + 1.25) {
              yBot = span(x, T, k, tu, nc, nc + 1.25, d1, yT, yB, hor, proj, camZ, nc, true, true);
              span(x, TX[M.wall0], k, tu, nc + 1.25, top, d1, yT, yB, hor, proj, camZ, 0, false, true);
            } else yBot = span(x, T, k, tu, nc, top, d1, yT, yB, hor, proj, camZ, isDoor ? nc : 0, isDoor, true);
            if (yBot > yT) yT = yBot;
          }
          if (yT >= yB) break;
          cur = nx; d0 = d1;
        }
      }
    }
    function skyFill(x, ya, yb) {
      if (!SKY) return;
      const so = skyU[x];
      for (let y = ya; y < yb; y++) { let v = ((y + H * 0.15) * skyRow) | 0; if (v >= SKY.h) v = SKY.h - 1; buf[y * W + x] = SKY.px[so + v]; }
    }
    // tratto verticale di muro fra le quote zlo e zhi a distanza d → ritorna il bordo opposto (in alto o in basso)
    function span(x, T, k, tu, zlo, zhi, d, yT, yB, hor, proj, camZ, doorZ, isDoor, upper) {
      const y0 = hor - (zhi - camZ) * proj / d, y1 = hor - (zlo - camZ) * proj / d;
      let ys = Math.ceil(y0 - 0.5), ye = Math.ceil(y1 - 0.5);
      const edge = upper ? ye : ys;
      if (ys < yT) ys = yT;
      if (ye > yB) ye = yB;
      if (ys < ye) {
        const col = k * TS2 + tu * TS, dv = (d / proj) * TS, iz = 1 / d;
        let v = isDoor ? (doorZ - (camZ - (ys + 0.5 - hor) * d / proj)) * TS + TS - 0.01 : -(camZ - (ys + 0.5 - hor) * d / proj) * TS;
        for (let y = ys, i = ys * W + x; y < ye; y++, i += W) { buf[i] = T[col + ((v | 0) & 63)]; zb[i] = iz; v += dv; }
      }
      return edge;
    }

    /* sprite: o = { x, y, z (quota dei piedi), wh (altezza), ww (larghezza), bm: { w, h, px }, mode (0 pieno, 1 traforato) }
     * calcola anche o.sx, o.sy (cima), o.sh (altezza a schermo) e o.vis per gli indicatori disegnati sopra.
     * Ogni pixel si confronta con lo z-buffer (muri, gradini, porte, modelli) e lo aggiorna. */
    function sprite(o) {
      o.vis = false;
      const dx = o.x - R.px, dy = o.y - R.py;
      const ty = R.dX * dx + R.dY * dy, tx = (R.dX * dy - R.dY * dx);
      if (ty < 0.12) return;
      const proj = R.proj, hor = R.hor;
      const scx = W / 2 + tx * proj / ty;
      const sh = (o.wh * proj) / ty, sw = (o.ww * proj) / ty;
      const top = hor - (o.z + o.wh - R.camZ) * proj / ty;
      o.sx = scx; o.sy = top; o.sh = sh; o.d = ty;
      const x0 = Math.max(0, Math.ceil(scx - sw / 2 - 0.5)), x1 = Math.min(W, Math.ceil(scx + sw / 2 - 0.5));
      if (x0 >= x1 || sh < 1) return;
      const bm = o.bm, bw = bm.w, bh = bm.h, px = bm.px;
      const du = bw / sw, dv = bh / sh, iz = 1 / ty;
      const ys = Math.max(0, Math.ceil(top - 0.5)), ye = Math.min(H, Math.ceil(top + sh - 0.5));
      if (ys >= ye) return;
      const dith = o.mode === 1;
      for (let x = x0; x < x1; x++) {
        const u = ((x + 0.5 - (scx - sw / 2)) * du) | 0;
        if (u < 0 || u >= bw) continue;
        const col = u * bh;
        let v = (ys + 0.5 - top) * dv;
        for (let y = ys, i = ys * W + x; y < ye; y++, i += W, v += dv) {
          if (iz <= zb[i]) continue;
          const vi = v | 0;
          if (vi < 0 || vi >= bh) continue;
          const c = px[col + vi];
          if (!c) continue;
          if (dith && ((x + y) & 1)) continue;
          buf[i] = c; zb[i] = iz; idb[i] = 0;
          o.vis = true;
        }
      }
    }
    // modello 3D (toon3d): mesh in posa (mats), o = { x, y, z, a, s, sy, id, dit }, pal = colori × fasce; ink = contorno
    // (il contorno di tutti si fa alla fine, in un passaggio solo: modelsEnd)
    function model(mesh, mats, o, pal, ink, crease) {
      if (!T3) return o;
      T3.draw(mesh, mats, o, pal);
      if (o.vis) T3.outlineAdd(o, ink, crease, (o.by1 - o.by0) > H * 0.42 ? 2 : 1);
      return o;
    }
    function modelsBegin() { if (T3) T3.outlineBegin(); }
    function modelsEnd() { if (T3) T3.outlineEnd(); }
    function present(g, dw, dh) {
      cg.putImageData(img, 0, 0);
      g.imageSmoothingEnabled = true;
      g.drawImage(cv, 0, 0, W, H, 0, 0, dw, dh);
    }
    return { resize, world, render, sprite, model, modelsBegin, modelsEnd, present, R, T3, get W() { return W; }, get H() { return H; } };
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
