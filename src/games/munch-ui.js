/* Hari Merenda — interfaccia.
 * Prima persona su un canvas: il motore (munch-render.js) disegna il mondo a risoluzione interna adattiva, poi qui si
 * aggiungono sopra (a piena risoluzione) le "Zzz" degli animali addormentati, le barre della fame con l'icona del cibo
 * preferito, le zampe di Hari col lanciatore, il mirino, gli schizzi appiccicosi e la mappa automatica.
 * HUD in DOM (energia/merenda, biscotti chiave, animali addormentati, barra del boss, lanciatore e munizioni).
 *
 * Controlli: levetta a sinistra (dove appoggi il pollice), trascina a destra per guardare, pulsante grande "lancia",
 * cambio lanciatore, "usa" (porte e interruttori si usano anche da soli quando ci sei davanti), mappa, pausa.
 * Tastiera: WASD/frecce (← → girano), spazio lancia, E usa, 1–5 lanciatori, Tab/M mappa, P/Esc pausa. Mouse: con
 * l'opzione "guarda col mouse" un clic cattura il puntatore (pointer lock), il movimento gira e il clic lancia.
 * In orizzontale la vista occupa tutto; in verticale la vista sta sopra e i comandi sotto (con l'invito a girare).
 * Pausa automatica se la pagina si nasconde; ridisegno dopo visibilitychange, pageshow e contesto perso.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.games = HH.games || [];
  const A = HH.munchArt;
  const { L, esc, IC, keySvg, foodSvg, art, TUT } = A;
  const LEVEL_FILES = ['src/games/munch-levels-a.js', 'src/games/munch-levels-b.js'];
  const storeGet = (k, d) => { try { return HH.store && HH.store.get ? HH.store.get(k, d) : d; } catch (e) { return d; } };
  const storeSet = (k, v) => { try { if (HH.store && HH.store.set) HH.store.set(k, v); } catch (e) { /* niente salvataggio */ } };
  const reduceMotion = () => !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const KEYMOVE = { w: 'f', W: 'f', ArrowUp: 'f', s: 'b', S: 'b', ArrowDown: 'b', a: 'l', A: 'l', d: 'r', D: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', q: 'tl', Q: 'tl' };
  // pannelli di testo nella direzione della lingua (arabo da destra a sinistra); la vista resta ltr
  const DIR = () => (G.document && G.document.documentElement.getAttribute('dir')) || 'ltr';
  const fmt = (t) => { t = Math.max(0, Math.round(t)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  function loadLevels() {
    if (HH.munch.available(1) && HH.munch.available(8)) return Promise.resolve();
    if (!HH.loadFile) return Promise.reject(new Error('munch levels'));
    return Promise.all(LEVEL_FILES.map((f) => HH.loadFile(f)));
  }

  function create(el, ctx, saved) {
    const P = HH.munch;
    let s = null, M = null, R = null, raf = 0, last = 0, paused = false, intro = false, done = 0, timers = [];
    let wrap, view, cv, g, msgEl, topEl, enEl, keysEl, sleepEl, bossEl, bossFill, wBtn, pauseEl, introEl, doneEl, rotEl, padEl, joyEl, loadEl;
    let C = {}, themeKey = '', S = null, TEX = [], SKYB = null, NIGHT = 0, built = '';
    let cw = 300, ch = 200, dpr = 1, q = 0.62, frameMs = 8, modelMs = 0, port = false, mapOn = false, fireUntil = 0, lastHud = '';
    let joy = null, look = null, fireId = null, fireHeld = false, useT = 0, turnAcc = 0, keys = {}, wantW = -1, mouse = false, locked = false;
    let calm = storeGet('munch:calm', reduceMotion()), lastChanged = 0, gnamAt = 0, msgT = 0, lastFed = 0;
    let diff = storeGet('munch:diff', 'normal');
    if (!P.DIFF[diff]) diff = 'normal';
    mouse = !!storeGet('munch:mouse', false);
    const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
    const sfx = (k, ...a) => { try { const f = ctx.sfx && ctx.sfx[k]; if (f) f(...a); } catch (e) { /* niente audio */ } };
    const SP = [];   // sprite riusati a ogni fotogramma (niente allocazioni)
    for (let i = 0; i < 220; i++) SP.push({ x: 0, y: 0, z: 0, wh: 0, ww: 0, bm: null, mode: 0, kind: 0, ref: null, d: 0, vis: false, sx: 0, sy: 0, sh: 0 });
    const ORD = new Int16Array(220);
    // animali e boss in 3D (munch-models.js): disegni riusati, animazione per animale (strada fatta, velocità)
    const MD = [];
    for (let i = 0; i < 96; i++) MD.push({ x: 0, y: 0, z: 0, a: 0, s: 1, sy: 1, id: 1, dit: false, ref: null, d: 0, vis: false, sx: 0, sy0: 0, sh: 0, bx0: 0, by0: 0, bx1: 0, by1: 0, mi: 0 });
    const MORD = new Int16Array(96), PJ = { x: 0, y: 0, d: 0, ok: false };
    let anim = new WeakMap(), PAL = new Map(), lastT = 0;
    const MI = { st: '', t: 0, k: 0, mt: 0, walk: 0, spd: 0, eat: 0, fly: 0, roll: 0, spit: 0, cast: 0, seed: 0 };

    /* ---------- costruzione ---------- */
    function build() {
      el.innerHTML = `<div class="mu-wrap" dir="ltr">
        <div class="mu-view" role="application" aria-label="${esc(L('mu_board'))}" tabindex="0">
          <canvas class="mu-cv"></canvas>
          <div class="mu-top">
            <span class="mu-chip mu-en" role="img" aria-label="${esc(L('mu_energy'))}">${IC.energy}<span class="mu-bar"><i></i></span></span>
            <span class="mu-chip mu-keys" role="img" aria-label="${esc(L('mu_keys'))}">${['r', 'u', 'y'].map((k) => `<i data-k="${k}">${keySvg(k)}</i>`).join('')}</span>
            <span class="mu-chip mu-sleep" role="img" aria-label="${esc(L('mu_asleep'))}">${IC.zzz}<b></b></span>
            <button class="mu-btn mu-mapb" type="button" aria-label="${esc(L('mu_map'))}">${IC.map}</button>
            <button class="mu-btn mu-pauseb" type="button" aria-label="${esc(L('pa_pause'))}">${IC.pause}</button>
          </div>
          <div class="mu-boss" hidden><b></b><span class="mu-bar"><i></i></span></div>
          <div class="mu-msg" aria-live="polite" dir="${DIR()}"></div>
          <div class="mu-load" hidden>…</div>
        </div>
        <div class="mu-pad">
          <div class="mu-joy" hidden><i></i></div>
          <div class="mu-joyhint" aria-hidden="true"><i></i></div>
          <button class="mu-btn mu-use" type="button" aria-label="${esc(L('mu_use'))}">${IC.use}</button>
          <button class="mu-btn mu-wbtn" type="button" aria-label="${esc(L('mu_swap'))}"><span class="mu-wic"></span><b></b></button>
          <button class="mu-fire" type="button" aria-label="${esc(L('mu_fire'))}">${IC.fire}</button>
        </div>
        <div class="mu-rot" hidden dir="${DIR()}">${IC.rotate}<span>${esc(L('mu_rotate'))}</span></div>
        <div class="mu-ov mu-pause" hidden></div>
        <div class="mu-ov mu-intro" hidden></div>
        <div class="mu-ov mu-done" hidden></div>
      </div>`;
      const $ = (q0) => el.querySelector(q0);
      wrap = $('.mu-wrap'); view = $('.mu-view'); cv = $('.mu-cv'); g = cv.getContext('2d');
      msgEl = $('.mu-msg'); topEl = $('.mu-top'); enEl = $('.mu-en i'); keysEl = $('.mu-keys'); sleepEl = $('.mu-sleep b');
      bossEl = $('.mu-boss'); bossFill = $('.mu-boss i'); wBtn = $('.mu-wbtn'); pauseEl = $('.mu-pause'); introEl = $('.mu-intro'); doneEl = $('.mu-done');
      rotEl = $('.mu-rot'); padEl = $('.mu-pad'); joyEl = $('.mu-joy'); loadEl = $('.mu-load');
      cv.addEventListener('contextlost', (e) => e.preventDefault());
      cv.addEventListener('contextrestored', () => { flush(); frame(performance.now(), true); });
      if (G.ResizeObserver) {
        if (el._muRO) el._muRO.disconnect();
        el._muRO = new G.ResizeObserver(() => { measure(); frame(performance.now(), true); });
        el._muRO.observe(wrap);
      }
      lastHud = '';
    }
    // token → colori; texture e sprite si ricostruiscono quando cambia il tema (controllo leggero 1 volta al secondo)
    function theme(force) {
      const cs = G.getComputedStyle(wrap);
      const key = A.TOK.map((t) => cs.getPropertyValue('--mu-' + t).trim()).join('|');
      if (!force && key === themeKey) return;
      themeKey = key;
      C = {};
      A.TOK.forEach((t) => { C[t] = cs.getPropertyValue('--mu-' + t).trim() || cs.getPropertyValue('--ink').trim(); });
      NIGHT = +C.night || 0;
      S = A.sprites(C);
      PAL = new Map(); RGBC = new Map();
      built = '';
      if (M) world();
    }
    // texture del livello (sfumate verso la nebbia del tema), cielo
    function world() {
      const want = `${s.lv}|${themeKey}`;
      if (want === built) return;
      built = want;
      const L0 = P.levelData(s.level);
      const fog = A.rgb(L0.theme === 'cave' ? C['fog-dark'] : C.fog);
      TEX = M.texNames.map((n) => A.texture(n, C, fog));
      SKYB = A.sky(C, NIGHT > 0.3);
      R.world(M, TEX, SKYB, A.NS, NIGHT);
    }
    function flush() { built = ''; themeKey = ''; if (wrap && s) theme(true); }
    function measure() {
      if (!wrap) return;
      const W0 = wrap.clientWidth || 300, H0 = wrap.clientHeight || 300;
      port = H0 > W0 * 1.05;
      wrap.classList.toggle('port', port);
      wrap.classList.toggle('land', !port);
      if (rotEl) rotEl.hidden = !port || storeGet('munch:rotSeen', 0) >= 3;
      cw = view.clientWidth || W0; ch = view.clientHeight || H0;
      // il mondo è disegnato a bassa risoluzione: la tela visibile al massimo 1,5× (meno pixel da comporre)
      dpr = Math.min(1.5, G.devicePixelRatio || 1);
      cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      sizeInternal(true);
    }
    // risoluzione interna adattiva: fra 120 e 300 righe secondo il tempo di disegno misurato
    function sizeInternal(force) {
      if (!R) return;
      const h = Math.max(120, Math.min(360, Math.round(ch * q)));
      const w = Math.max(160, Math.round(h * (cw / Math.max(1, ch))));
      if (force || Math.abs(h - R.H) > R.H * 0.08) R.resize(w, h);
    }

    /* ---------- HUD ---------- */
    function hud(force) {
      if (!s) return;
      const p = s.p, W0 = P.WEAPONS[p.w];
      const b = s.boss >= 0 ? s.mobs[s.boss] : null;
      const key = `${Math.round(p.e)}|${p.keys}|${s.slept}/${s.total}|${p.w}:${p.ammo[W0.ammo]}|${s.bossAwake}|${b ? Math.round((b.fed / b.hunger) * 50) : 0}`;
      if (!force && key === lastHud) return;
      lastHud = key;
      enEl.style.width = `${Math.round((p.e / P.MAXE) * 100)}%`;
      enEl.parentNode.parentNode.classList.toggle('low', p.e < 30);
      keysEl.querySelectorAll('i').forEach((i) => i.classList.toggle('on', p.keys.includes(i.dataset.k)));
      sleepEl.textContent = `${s.slept}/${s.total}`;
      wBtn.querySelector('.mu-wic').innerHTML = foodSvg(W0.ammo);
      wBtn.querySelector('b').textContent = p.ammo[W0.ammo];
      wBtn.setAttribute('aria-label', `${L('mu_swap')}: ${L('mu_w_' + W0.id)} (${p.ammo[W0.ammo]})`);
      if (b && s.bossAwake && b.st !== 'sleep') {
        bossEl.hidden = false;
        bossEl.querySelector('b').textContent = L('mu_b_' + b.k);
        bossFill.style.width = `${Math.round((b.fed / b.hunger) * 100)}%`;
      } else bossEl.hidden = true;
    }
    function msg(text, cls) {
      msgEl.textContent = text;
      msgEl.className = 'mu-msg on ' + (cls || '');
      msgT = performance.now();
      later(() => { if (performance.now() - msgT >= 1700) msgEl.classList.remove('on'); }, 1800);
    }
    function changed(force) {
      const n = performance.now();
      if (!force && n - lastChanged < 1500) return;
      lastChanged = n;
      ctx.changed();
    }

    /* ---------- eventi della logica ---------- */
    function onEvent(e) {
      switch (e.type) {
        case 'throw': sfx('muThrow', e.w); fireUntil = performance.now() + 120; break;
        case 'gnam': { const n = performance.now(); if (n - gnamAt > 90) { gnamAt = n; sfx('muGnam', e.fav ? 1 : 0); } if (e.boss) changed(false); break; }
        case 'yawn': sfx('muYawn', e.boss ? 1 : 0); break;
        case 'asleep': changed(true); if (e.boss) msg(L('mu_exit'), 'good'); break;
        case 'steal': sfx('muSteal'); msg(L('mu_stolen'), 'bad'); break;
        case 'stealAmmo': sfx('muSteal'); msg(L('mu_ammo'), 'bad'); break;
        case 'sticky': if (performance.now() - msgT > 2500) msg(L('mu_sticky'), 'bad'); sfx('muSplat'); break;
        case 'key': sfx('muKey'); msg(L('mu_key'), 'good'); changed(true); break;
        case 'door': sfx('muDoor'); break;
        case 'locked': sfx('tap'); msg(L(e.key === 'g' ? 'mu_lockedg' : e.key[0] === 't' ? 'mu_lockeds' : 'mu_locked'), 'info'); break;
        case 'switch': sfx('unlock'); msg(L('mu_switch'), 'good'); changed(true); break;
        case 'secret': sfx('muSecret'); msg(L('mu_secret'), 'good'); changed(true); break;
        case 'checkpoint': sfx('star', 0); msg(L('mu_check'), 'good'); changed(true); break;
        case 'tired': sfx('lose'); msg(L('mu_tired'), 'bad'); if (ctx.react) ctx.react('oops'); changed(true); break;
        case 'bossWake': sfx('muBoss'); msg(L('mu_boss'), 'bad'); changed(true); break;
        case 'bossPhase': sfx('muBoss', 1); changed(true); break;
        case 'weapon': sfx('cupDone'); msg(e.isNew ? `${L('mu_newl')} ${L('mu_w_' + P.WEAPONS[e.w].id)}` : L('mu_w_' + P.WEAPONS[e.w].id), 'good'); break;
        case 'heal': sfx('heart'); msg(L('mu_heal'), 'good'); break;
        case 'pickup': sfx('pick'); break;
        case 'empty': if (performance.now() - msgT > 2000) msg(L('mu_empty'), 'bad'); break;
        case 'swap': sfx('tap'); break;
        case 'stomp': case 'bonk': case 'boing': sfx('boing'); break;
        case 'pop': sfx('mtPop'); break;
        case 'win': win(); break;
        default: break;
      }
    }
    function win() {
      done = performance.now();
      sfx('muClear');
      hud(true);
      doneEl.innerHTML = `<div dir="${DIR()}" class="mu-card"><h3>${esc(L('mu_done'))}</h3>
        <dl class="mu-stats">
          <div><dt>${IC.zzz}${esc(L('mu_asleep'))}</dt><dd>${s.slept}/${s.total}</dd></div>
          <div><dt>${IC.secret}${esc(L('mu_secrets'))}</dt><dd>${s.secrets.filter(Boolean).length}/${s.nsec}</dd></div>
          <div><dt>${esc(L('time'))}</dt><dd>${fmt(s.t)}</dd></div>
          <div><dt>${esc(L('mu_tiredn'))}</dt><dd>${s.tired}</dd></div>
        </dl></div>`;
      doneEl.hidden = false;
      ctx.changed();
      later(() => ctx.win(), 2600);
    }

    /* ---------- disegno ---------- */
    function cam() {
      const p = s.p;
      const bob = calm ? 0 : Math.sin(p.bob * 2) * 0.025 * Math.min(1, Math.hypot(p.vx, p.vy) / 2);
      return { x: p.x, y: p.y, a: p.a, z: p.z + P.EYE + bob, hor: R.H * 0.5 };
    }
    const foodOf = (w) => P.WEAPONS[w].ammo;
    function sprites(c) {
      let n = 0;
      const t = s.t;
      const put = (x, y, z, wh, ww, bm, mode, kind, ref) => {
        if (!bm || n >= SP.length) return;
        const o = SP[n++];
        o.x = x; o.y = y; o.z = z; o.wh = wh; o.ww = ww; o.bm = bm; o.mode = mode; o.kind = kind; o.ref = ref;
      };
      for (let i = 0; i < s.items.length; i++) {
        const it = s.items[i];
        if (it.got || (it.k === 'E' && it.wait > 0)) continue;
        if (Math.abs(it.x - c.x) > 24 || Math.abs(it.y - c.y) > 24) continue;
        const fz = P.floorUnder(s, M, it.x, it.y, 0.05);
        const big = it.k === 'F' || it.k === 'l' || it.k === 'p';
        const bob = big ? 0 : 0.05 + Math.sin(t * 3 + i) * 0.04;
        put(it.x, it.y, fz + bob, big ? 0.7 : 0.42, big ? 0.7 : 0.42, S.item[it.k], 0, 1, it);
      }
      for (let i = 0; i < s.shots.length; i++) {
        const b = s.shots[i], k = P.WEAPONS[b.w].ammo, sz = k === 'cake' ? 0.3 : 0.18;
        put(b.x, b.y, b.z - sz / 2, sz, sz, S.food[k], 0, 3, null);
      }
      for (let i = 0; i < s.blobs.length; i++) {
        const b = s.blobs[i];
        if (b.cloud) put(b.x, b.y, P.floorUnder(s, M, b.x, b.y, 0.05), 0.9, 1.8, S.blob.cloud, 0, 4, b);
        else put(b.x, b.y, b.z - 0.12, 0.26, 0.26, S.blob[b.k] || S.blob.crumb, 0, 4, b);
      }
      // dal più lontano al più vicino (insertion sort sugli indici)
      for (let i = 0; i < n; i++) { const o = SP[i]; o.d = (o.x - c.x) * Math.cos(c.a) + (o.y - c.y) * Math.sin(c.a); ORD[i] = i; }
      for (let i = 1; i < n; i++) { const v = ORD[i], d = SP[v].d; let j = i - 1; while (j >= 0 && SP[ORD[j]].d < d) { ORD[j + 1] = ORD[j]; j--; } ORD[j + 1] = v; }
      for (let i = 0; i < n; i++) R.sprite(SP[ORD[i]]);
      return n;
    }
    // palette di un modello: per ogni token 3 fasce (ombra tinta verso --mu-shade, mezzatinta, luce) sfumate verso la nebbia
    // come le texture (k = livello di nebbia 0..NS-1); in fondo l'inchiostro del contorno
    function palette(model, k) {
      const key = (model.boss ? 'B' : 'A') + model.kind + '|' + k;
      let p = PAL.get(key);
      if (p) return p;
      const fog = RGB(P.levelData(s.level).theme === 'cave' ? 'fog-dark' : 'fog'), sh = RGB(C.shade ? 'shade' : 'ink'), t = (k / (A.NS - 1)) * 0.92;
      const mix = (v) => { const r = v[0] + (fog[0] - v[0]) * t, g0 = v[1] + (fog[1] - v[1]) * t, b = v[2] + (fog[2] - v[2]) * t; return (0xff000000 | (Math.round(b) << 16) | (Math.round(g0) << 8) | Math.round(r)) >>> 0; };
      const cols = model.cols;
      p = new Uint32Array(cols.length * 3 + 1);
      cols.forEach((name, i) => {
        const v = RGB(C[name] ? name : 'ink');
        TONE.forEach(([m0, w], j) => { p[i * 3 + j] = mix(v.map((x, q) => (x * (1 - w) + sh[q] * w) * m0)); });
      });
      p[cols.length * 3] = mix(RGB('ink'));
      PAL.set(key, p);
      return p;
    }
    const TONE = [[0.66, 0.3], [0.86, 0.12], [1, 0]];
    // token → [r, g, b] una volta sola per tema (A.rgb legge un pixel da un canvas: lento da rifare a ogni fotogramma)
    let RGBC = new Map();
    function RGB(name) { let v = RGBC.get(name); if (!v) { v = A.rgb(C[name]); RGBC.set(name, v); } return v; }
    // animali e boss: modelli 3D in posa secondo lo stato (z-buffer: l'ordine non cambia il risultato)
    function models(c) {
      const MM = HH.munchModels, T3 = HH.toon3d;
      if (!MM || !R.T3) return 0;
      const t = s.t, dt = Math.min(0.1, Math.max(0, t - lastT));
      lastT = t;
      let n = 0;
      const ca = Math.cos(c.a), sa = Math.sin(c.a);
      for (let i = 0; i < s.mobs.length && n < MD.length; i++) {
        const m = s.mobs[i];
        const dx = m.x - c.x, dy = m.y - c.y, d = dx * ca + dy * sa;
        // animazione: strada fatta (passi) e velocità, anche per chi è dietro (resta coerente quando si gira)
        let an = anim.get(m);
        if (!an) { an = { x: m.x, y: m.y, walk: (i * 1.7) % 6, spd: 0, roll: 0 }; anim.set(m, an); }
        const mv = Math.hypot(m.x - an.x, m.y - an.y);
        an.x = m.x; an.y = m.y;
        const K = m.boss ? P.BOSSES[m.k] : P.KINDS[m.k];
        if (mv < 1) {
          an.walk += mv * (m.boss ? 4.5 : 11);
          an.roll += mv / Math.max(0.1, K.r);
          if (dt > 0) an.spd += (Math.min(1, (mv / dt) / Math.max(0.8, K.v || 1)) - an.spd) * Math.min(1, dt * 10);
        }
        if (d < 0.2 || d > 26 || Math.abs(dx * sa - dy * ca) > d * 1.6 + 2) continue;
        const o = MD[n++];
        o.ref = m; o.d = d; o.an = an; o.mi = i;
      }
      for (let i = 0; i < n; i++) MORD[i] = i;
      // dal più vicino al più lontano: i pixel coperti si scartano subito con lo z-buffer
      for (let i = 1; i < n; i++) { const v = MORD[i], dv = MD[v].d; let j = i - 1; while (j >= 0 && MD[MORD[j]].d > dv) { MORD[j + 1] = MORD[j]; j--; } MORD[j + 1] = v; }
      const proj = R.R.proj;
      R.modelsBegin();
      for (let q = 0; q < n; q++) {
        const o = MD[MORD[q]], m = o.ref, an = o.an;
        const model = MM.get(m.k, !!m.boss);
        const sh0 = (model.hgt * proj) / o.d;
        // dettaglio secondo la misura a schermo (pixel interni); con tanti animali in vista il pieno dettaglio solo da vicinissimo
        const lod = sh0 > 110 && (n <= 6 || q < 2) ? 0 : sh0 > 36 ? 1 : 2, mesh = model.mesh[lod];   // q = posto in ordine di distanza
        MI.st = m.st; MI.t = t + o.mi * 1.37; MI.seed = o.mi * 0.77;
        MI.k = m.st === 'yawn' ? 1 - Math.max(0, m.t) / 1.1 : m.st === 'up' ? m.t : 0;
        MI.mt = m.t; MI.walk = an.walk; MI.spd = an.spd; MI.eat = m.eat > 0 ? m.eat / 0.35 : 0;
        MI.fly = P.isFly(m) && m.z > P.floorUnder(s, M, m.x, m.y, 0.1) + 0.15 ? 1 : 0;
        MI.roll = an.roll; MI.spit = m.k === 'octopus' && m.st !== 'sleep' ? Math.max(0, Math.min(1, (m.t - 1.85) / 0.45)) : 0;
        MI.cast = 0;
        const pose = MM.pose(model, MI);
        HH.toon3d.poseMats(mesh, pose, model.mats);
        // soffitto basso sopra l'animale: si schiaccia un po' invece di spuntare (porte, gradini, architravi)
        const ci = P.cellAt(M, m.x, m.y), ceil = ci >= 0 ? P.C(s, M, ci) - (M.sky[ci] ? -9 : 0) : 9;
        const room = ceil - m.z - 0.02;
        o.x = m.x; o.y = m.y; o.z = m.z + 0.005; o.a = m.a; o.s = model.scale;
        o.sy = room < model.hgt ? Math.max(0.55, room / model.hgt) : 1;
        o.id = (q % 250) + 1; o.dit = m.k === 'fox' && !!m.hide;
        const ci2 = P.cellAt(M, m.x, m.y), light = ci2 >= 0 ? M.light[ci2] : 1;
        const vis = light * (1 - NIGHT * 0.4) / (1 + o.d * 0.05 + o.d * o.d * 0.004);
        const k = Math.max(0, Math.min(A.NS - 1, ((1 - vis) * A.NS) | 0));
        const pal = palette(model, k);
        R.model(mesh, model.mats, o, pal, pal[pal.length - 1], 0.035 * model.scale);
        // cima della testa per le Zzz e la barra della fame
        R.T3.project(o, 0, model.ytop * (o.sy || 1), 0, PJ);
        o.sx = PJ.x; o.sy0 = PJ.y; o.sh = sh0;
      }
      R.modelsEnd();
      return n;
    }
    function frame(now, still) {
      if (!s || !R || !g) return;
      const t0 = performance.now();
      const c = cam();
      R.render(s, c);
      const n = sprites(c);
      const t1 = performance.now();
      const nm = models(c);
      modelMs += (performance.now() - t1 - modelMs) * 0.1;
      g.setTransform(1, 0, 0, 1, 0, 0);
      R.present(g, cv.width, cv.height);
      overlay(now, n, nm);
      const ms = performance.now() - t0;
      if (!still) {
        frameMs += (ms - frameMs) * 0.05;
        if (frameMs > 11 && q > 0.34) { q *= 0.93; sizeInternal(false); frameMs = 9; }
        else if (frameMs < 5 && q < 1) { q *= 1.04; sizeInternal(false); frameMs = 7; }
      }
    }
    // sopra il mondo, a piena risoluzione: Zzz, barre della fame, zampe, mirino, appiccicoso, mappa
    function overlay(now, n, nm) {
      const k = cv.width / R.W, t = now / 1000, p = s.p;
      g.save();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const fs = Math.max(10, Math.round(cv.height / 26));
      for (let i = 0; i < nm; i++) {
        const o = MD[MORD[i]];
        if (!o.vis || o.d > 14) continue;
        const m = o.ref, x = o.sx * k, y = o.sy0 * k;
        if (m.st === 'sleep' || m.st === 'yawn') {
          if (m.st === 'sleep') {
            g.font = `${Math.round(fs * (m.boss ? 1.6 : 1) * Math.min(1.6, 3 / o.d + 0.5))}px ${getFont()}`;
            for (let z = 0; z < 3; z++) {
              const ph = (t * 0.6 + z / 3 + (m.hx % 1)) % 1;
              g.globalAlpha = Math.sin(ph * Math.PI);
              g.fillStyle = C.zzz; g.strokeStyle = C.ink; g.lineWidth = Math.max(1, fs / 9);
              const zx = x + (8 + ph * 14) * k * 0.5 * (z % 2 ? 1 : 0.6), zy = y - ph * fs * 2.4;
              g.strokeText('z', zx, zy); g.fillText('z', zx, zy);
            }
            g.globalAlpha = 1;
          }
          continue;
        }
        if (m.st === 'under' || m.st === 'dig' || (m.st === 'idle' && m.fed <= 0) || (m.boss && !s.bossAwake)) continue;
        // barra della fame (si riempie mangiando) con l'icona del cibo preferito
        const bw = Math.max(26, Math.min(90, o.sh * k * (m.boss ? 0.5 : 0.8))), bh = Math.max(4, bw / 9);
        const bx = x - bw / 2, by = y - bh * 2.2;
        g.fillStyle = C['hunger-bg']; g.strokeStyle = C.ink; g.lineWidth = Math.max(1, bh / 4);
        rrect(bx, by, bw, bh, bh / 2); g.fill(); g.stroke();
        g.fillStyle = C.hunger;
        rrect(bx + 1, by + 1, Math.max(0, (bw - 2) * (m.fed / m.hunger)), bh - 2, (bh - 2) / 2); g.fill();
        const fav = S.food[P[m.boss ? 'BOSSES' : 'KINDS'][m.k].fav];
        if (fav && fav.cv) { const isz = bh * 2.6; g.drawImage(fav.cv, bx - isz - 2, by + bh / 2 - isz / 2, isz, isz); }
      }
      // mirino: cuoricino
      const cx = cv.width / 2, cy = cv.height / 2;
      g.strokeStyle = C.hi; g.lineWidth = Math.max(1.5, cv.height / 260);
      g.beginPath(); g.arc(cx, cy, cv.height / 70, 0, Math.PI * 2); g.stroke();
      g.fillStyle = C.berry; g.beginPath(); g.arc(cx, cy, cv.height / 260 + 1, 0, Math.PI * 2); g.fill();
      // zampe di Hari col lanciatore
      const hs = S.hands[p.w][now < fireUntil ? 1 : 0];
      const hw = Math.min(cv.width * 0.5, cv.height * 0.85), hh = hw * (hs.height / hs.width);
      const sway = calm ? 0 : Math.sin(p.bob) * hw * 0.02 * Math.min(1, Math.hypot(p.vx, p.vy) / 2), lift = calm ? 0 : Math.abs(Math.cos(p.bob)) * hh * 0.03 * Math.min(1, Math.hypot(p.vx, p.vy) / 2);
      g.drawImage(hs, cx - hw / 2 + sway, cv.height - hh * 0.92 + lift, hw, hh);
      // appiccicoso: gocce di marmellata ai bordi; merenda rubata: bordo rosa
      if (p.stick > 0) {
        g.globalAlpha = Math.min(0.75, p.stick);
        g.fillStyle = C.jam;
        for (let i = 0; i < 6; i++) { const ex = (i % 3) * cv.width / 2.2 + cv.width * 0.05, ey = i < 3 ? cv.height * 0.06 : cv.height * 0.9; g.beginPath(); g.ellipse(ex, ey, cv.height / 12, cv.height / 16, 0, 0, Math.PI * 2); g.fill(); }
        g.globalAlpha = 1;
      }
      if (p.hurt > 0) {
        g.globalAlpha = Math.min(0.6, p.hurt * 1.5);
        g.fillStyle = C.blush; g.fillRect(0, 0, cv.width, cv.height * 0.035); g.fillRect(0, cv.height * 0.965, cv.width, cv.height * 0.035);
        g.fillRect(0, 0, cv.width * 0.025, cv.height); g.fillRect(cv.width * 0.975, 0, cv.width * 0.025, cv.height);
        g.globalAlpha = 1;
      }
      if (mapOn) drawMap();
      g.restore();
    }
    let fontCache = '';
    const getFont = () => fontCache || (fontCache = (G.getComputedStyle(wrap).getPropertyValue('--font-display') || 'sans-serif').trim());
    function rrect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    // mappa automatica: caselle viste, porte con la forma della chiave, uscita, Hari e (sveglio) il boss
    function drawMap() {
      const W = M.W, H = M.H;
      const sz = Math.min((cv.width * 0.86) / W, (cv.height * 0.8) / H);
      const ox = (cv.width - sz * W) / 2, oy = (cv.height - sz * H) / 2 + cv.height * 0.03;
      g.globalAlpha = 0.86; g.fillStyle = C['map-bg']; rrect(ox - sz, oy - sz, sz * (W + 2), sz * (H + 2), sz); g.fill(); g.globalAlpha = 1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (!s.seen[i]) continue;
        let col = null;
        if (M.solid[i]) col = M.sw[i] ? C.switch : C['map-wall'];
        else if (M.dyn[i] >= 0 && M.dyns[M.dyn[i]].type === 'door' && M.dyns[M.dyn[i]].key !== 's') { const d = M.dyns[M.dyn[i]]; col = d.key === 'r' || d.key === 'u' || d.key === 'y' ? C['key-' + d.key] : C['map-door']; }
        else if (M.flags[i] & 4) col = C.exit;
        else if (M.flags[i] & 1) col = C.water;
        else if (M.dyn[i] >= 0 && M.dyns[M.dyn[i]].key === 's') col = C['map-wall'];
        else col = C['map-floor'];
        g.fillStyle = col;
        g.fillRect(ox + x * sz, oy + y * sz, sz + 0.5, sz + 0.5);
        const f = P.F(s, M, i);
        if (!M.solid[i] && f > 0.1) { g.globalAlpha = Math.min(0.5, f * 0.25); g.fillStyle = C['map-wall']; g.fillRect(ox + x * sz, oy + y * sz, sz + 0.5, sz + 0.5); g.globalAlpha = 1; }
      }
      // simboli delle porte con la chiave (non solo il colore) e chiavi viste
      for (let k = 0; k < M.dyns.length; k++) {
        const d = M.dyns[k];
        if (d.type !== 'door' || !s.seen[d.i] || !(d.key === 'r' || d.key === 'u' || d.key === 'y')) continue;
        mapSym(d.key, ox + (d.i % W + 0.5) * sz, oy + (((d.i / W) | 0) + 0.5) * sz, sz * 0.4);
      }
      for (const it of s.items) if (!it.got && (it.k === 'x' || it.k === 'v' || it.k === 'i') && s.seen[P.cellAt(M, it.x, it.y)]) mapSym({ x: 'r', v: 'u', i: 'y' }[it.k], ox + it.x * sz, oy + it.y * sz, sz * 0.5);
      if (s.bossAwake && s.boss >= 0) { const b = s.mobs[s.boss]; g.fillStyle = C.berry; g.beginPath(); g.arc(ox + b.x * sz, oy + b.y * sz, sz * 0.6, 0, Math.PI * 2); g.fill(); }
      const p = s.p, px = ox + p.x * sz, py = oy + p.y * sz;
      g.fillStyle = C['map-me']; g.strokeStyle = C.ink; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(px + Math.cos(p.a) * sz, py + Math.sin(p.a) * sz);
      g.lineTo(px + Math.cos(p.a + 2.5) * sz * 0.7, py + Math.sin(p.a + 2.5) * sz * 0.7);
      g.lineTo(px + Math.cos(p.a - 2.5) * sz * 0.7, py + Math.sin(p.a - 2.5) * sz * 0.7);
      g.closePath(); g.fill(); g.stroke();
    }
    function mapSym(k, x, y, r) {
      g.save(); g.translate(x - r, y - r); g.scale(r / 12, r / 12);
      g.strokeStyle = C.ink; g.lineWidth = 2;
      if (k === 'r') A.heart(g, 12, 12, 10, C['key-r']);
      else if (k === 'u') A.star(g, 12, 12, 11, C['key-u'], C.ink);
      else A.moon(g, 12, 12, 10, C['key-y'], C.ink);
      g.restore();
    }

    /* ---------- ciclo ---------- */
    const inp = { mx: 0, my: 0, turn: 0, fire: false, use: false, weapon: -1 };
    function input(dt) {
      let mx = 0, my = 0;
      if (keys.f) my += 1;
      if (keys.b) my -= 1;
      if (keys.l) mx -= 1;
      if (keys.r) mx += 1;
      if (keys.tl) turnAcc -= 2.6 * dt;
      if (keys.tr) turnAcc += 2.6 * dt;
      if (joy) {
        const Rr = joyR(), dx = (joy.x - joy.x0) / Rr, dy = (joy.y - joy.y0) / Rr, m = Math.hypot(dx, dy);
        if (m > 0.15) { const k = Math.min(1, m) / m; mx += dx * k; my -= dy * k; }
      }
      inp.mx = mx; inp.my = my;
      inp.turn = turnAcc; turnAcc = 0;
      inp.fire = fireHeld || !!keys.fire;
      inp.use = useT > 0; if (useT > 0) useT -= dt;
      inp.weapon = wantW; wantW = -1;
      return inp;
    }
    const joyR = () => Math.max(36, Math.min(70, Math.min(cw, port ? padEl.clientHeight : ch) * 0.16));
    function loop(now) {
      if (!el.isConnected) { stop(); detach(); return; }
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      if (Math.floor(now / 1000) !== Math.floor((now - dt * 1000) / 1000)) theme(false);
      if (!paused && !intro && !done && dt > 0 && s && !s.won) {
        const ev = P.step(s, dt, input(dt));
        for (let i = 0; i < ev.length; i++) onEvent(ev[i]);
        hud(false);
      }
      frame(now, false);
      raf = (!paused && !intro && (!done || now - done < 3000)) ? requestAnimationFrame(loop) : 0;
    }
    function start() { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

    /* ---------- pausa, presentazione, impostazioni ---------- */
    function chips() {
      return `<div class="mu-row"><span>${esc(L('mu_diff'))}</span><div class="mu-chips" role="radiogroup" aria-label="${esc(L('mu_diff'))}">
        ${['easy', 'normal', 'hard'].map((d) => `<button type="button" role="radio" aria-checked="${d === diff}" class="mu-chipb${d === diff ? ' on' : ''}" data-diff="${d}">${esc(L('mu_d_' + d))}</button>`).join('')}</div></div>`;
    }
    function toggles() {
      return `<label class="mu-tog"><input type="checkbox" data-opt="calm"${calm ? ' checked' : ''}><span>${esc(L('mu_calm'))}</span></label>
        <label class="mu-tog"><input type="checkbox" data-opt="mouse"${mouse ? ' checked' : ''}><span>${esc(L('mu_mouse'))}</span></label>`;
    }
    function pause() {
      if (paused || !s || s.won || intro) return;
      paused = true;
      joy = null; look = null; fireHeld = false; keys = {};
      if (locked && G.document.exitPointerLock) G.document.exitPointerLock();
      pauseEl.innerHTML = `<div dir="${DIR()}" class="mu-card"><button class="mu-play" type="button" data-act="resume" aria-label="${esc(L('pa_tap'))}">${IC.play}</button>
        <h3>${esc(L('pa_paused'))}</h3><p class="mu-sub">${esc(L('mu_lv_' + s.lv))}</p>
        <dl class="mu-stats"><div><dt>${IC.zzz}${esc(L('mu_asleep'))}</dt><dd>${s.slept}/${s.total}</dd></div><div><dt>${IC.secret}${esc(L('mu_secrets'))}</dt><dd>${s.secrets.filter(Boolean).length}/${s.nsec}</dd></div></dl>
        ${chips()}<p class="mu-note">${esc(L('mu_diffnote'))}</p>${toggles()}
        <p class="mu-tap">${esc(L('pa_tap'))}</p></div>`;
      pauseEl.hidden = false;
      wrap.querySelector('.mu-pauseb').innerHTML = IC.play;
      stop();
      frame(performance.now(), true);
      ctx.changed();
    }
    function resume() {
      if (!paused) return;
      paused = false;
      pauseEl.hidden = true;
      wrap.querySelector('.mu-pauseb').innerHTML = IC.pause;
      sfx('tap');
      start();
    }
    const toggle = () => (paused ? resume() : pause());
    // presentazione del livello: nome, animali nuovi (col cibo preferito), boss, difficoltà, Gioca
    function showIntro() {
      intro = true;
      const L0 = P.levelData(s.level);
      const card = (kind, boss) => {
        const K = boss ? P.BOSSES[kind] : P.KINDS[kind];
        return `<div class="mu-friend${boss ? ' boss' : ''}"><canvas data-kind="${kind}" data-boss="${boss ? 1 : 0}" width="96" height="96"></canvas>
          <b>${esc(L((boss ? 'mu_b_' : 'mu_a_') + kind))}</b><span class="mu-fav" title="${esc(L('mu_fav'))}">${foodSvg(K.fav)}</span></div>`;
      };
      introEl.innerHTML = `<div dir="${DIR()}" class="mu-card mu-introc"><p class="mu-sub">${esc(L('level'))} ${s.level}</p><h3>${esc(L('mu_lv_' + s.lv))}</h3>
        <div class="mu-friends"><div><small>${esc(L('mu_news'))}</small><div class="mu-fl">${L0.news.map((k) => card(k, false)).join('')}</div></div>
        <div><small>${esc(L('mu_bossn'))}</small><div class="mu-fl">${card(L0.boss, true)}</div></div></div>
        ${chips()}<button class="mu-go candy" type="button" data-act="go">${esc(L('play'))}</button></div>`;
      introEl.hidden = false;
      introEl.querySelectorAll('canvas[data-kind]').forEach((c) => {
        const pc = A.portrait(C, c.dataset.kind, c.dataset.boss === '1', 96);
        c.getContext('2d').drawImage(pc, 0, 0);
      });
      frame(performance.now(), true);
    }
    function go() {
      intro = false;
      introEl.hidden = true;
      sfx('blip');
      view.focus({ preventScroll: true });
      start();
    }
    function setDiff(d) {
      if (!P.DIFF[d] || d === diff) return;
      diff = d;
      storeSet('munch:diff', d);
      // a livello appena cominciato si applica subito
      if (intro && s && s.t === 0) { begin(P.newLevel(s.level, diff, s.rs), 'intro'); ctx.changed({ reset: true }); return; }
      const box = intro ? introEl : pauseEl;
      box.querySelectorAll('[data-diff]').forEach((b) => { b.classList.toggle('on', b.dataset.diff === d); b.setAttribute('aria-checked', b.dataset.diff === d); });
    }

    /* ---------- controlli ---------- */
    const local = (e) => { const r = wrap.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    el.onpointerdown = (e) => {
      const t = e.target;
      const act = t.closest && t.closest('[data-act]');
      if (act) { e.preventDefault(); if (act.dataset.act === 'go') go(); else if (act.dataset.act === 'resume') resume(); return; }
      if (t.closest('[data-diff]')) { e.preventDefault(); setDiff(t.closest('[data-diff]').dataset.diff); sfx('tap'); return; }
      if (t.closest('.mu-tog')) return;
      if (t.closest('.mu-pauseb')) { e.preventDefault(); toggle(); return; }
      if (paused) { if (!t.closest('.mu-card') || t.closest('.mu-tap')) { e.preventDefault(); resume(); } return; }
      if (intro || done || !s) return;
      if (t.closest('.mu-rot')) { rotEl.hidden = true; storeSet('munch:rotSeen', 9); return; }
      if (t.closest('.mu-mapb')) { e.preventDefault(); mapOn = !mapOn; sfx('tap'); return; }
      if (t.closest('.mu-fire')) { e.preventDefault(); fireId = e.pointerId; fireHeld = true; capture(e); return; }
      if (t.closest('.mu-wbtn')) { e.preventDefault(); cycle(); return; }
      if (t.closest('.mu-use')) { e.preventDefault(); useT = 0.25; sfx('tap'); return; }
      if (!t.closest('.mu-view') && !t.closest('.mu-pad')) return;
      e.preventDefault();
      // mouse con "guarda col mouse": cattura il puntatore, poi il clic lancia
      if (e.pointerType === 'mouse' && mouse) {
        if (!locked && view.requestPointerLock) { try { view.requestPointerLock(); } catch (err) { /* non supportato */ } }
        else if (locked) { fireHeld = true; fireId = e.pointerId; }
        return;
      }
      const [x, y] = local(e);
      const wr = wrap.getBoundingClientRect();
      if (x < wr.width * 0.45 && !joy) { joy = { id: e.pointerId, x0: x, y0: y, x, y }; showJoy(); capture(e); }
      else if (!look) { look = { id: e.pointerId, x, y }; capture(e); }
    };
    el.onpointermove = (e) => {
      if (joy && e.pointerId === joy.id) {
        const [x, y] = local(e);
        joy.x = x; joy.y = y;
        const Rr = joyR(), dx = x - joy.x0, dy = y - joy.y0, d = Math.hypot(dx, dy);
        if (d > Rr * 1.5) { joy.x0 = x - (dx / d) * Rr * 1.5; joy.y0 = y - (dy / d) * Rr * 1.5; }
        showJoy();
      } else if (look && e.pointerId === look.id) {
        const [x, y] = local(e);
        turnAcc += (x - look.x) * (2.7 / Math.max(320, cw));
        look.x = x; look.y = y;
      }
    };
    el.onpointerup = el.onpointercancel = (e) => {
      if (joy && e.pointerId === joy.id) { joy = null; joyEl.hidden = true; }
      if (look && e.pointerId === look.id) look = null;
      if (fireId === e.pointerId) { fireHeld = false; fireId = null; }
    };
    el.oncontextmenu = (e) => { if (e.target.closest('.mu-wrap')) e.preventDefault(); };
    el.onchange = (e) => {
      const o = e.target.dataset && e.target.dataset.opt;
      if (o === 'calm') { calm = e.target.checked; storeSet('munch:calm', calm); }
      if (o === 'mouse') { mouse = e.target.checked; storeSet('munch:mouse', mouse); }
    };
    function capture(e) { try { e.target.setPointerCapture(e.pointerId); } catch (err) { /* vecchi browser */ } }
    function showJoy() {
      const Rr = joyR(), wr = wrap.getBoundingClientRect(), pr = padEl.getBoundingClientRect();
      joyEl.hidden = false;
      joyEl.style.setProperty('--r', `${Rr}px`);
      joyEl.style.left = `${joy.x0 - (pr.left - wr.left)}px`; joyEl.style.top = `${joy.y0 - (pr.top - wr.top)}px`;
      const dx = joy.x - joy.x0, dy = joy.y - joy.y0, d = Math.hypot(dx, dy), k = d > Rr ? Rr / d : 1;
      joyEl.firstChild.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    }
    function cycle() {
      const p = s.p;
      for (let i = 1; i <= 5; i++) { const w = (p.w + i) % 5; if (p.has[w]) { wantW = w; break; } }
    }
    function onKey(e) {
      if (!el.isConnected) { detach(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (G.document.querySelector('.overlay:not([hidden])')) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (intro) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } return; }
      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { e.preventDefault(); if (e.key === 'Escape') pause(); else toggle(); return; }
      if (paused) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); resume(); } return; }
      if (!s || done) return;
      if (e.key in KEYMOVE) { e.preventDefault(); keys[KEYMOVE[e.key]] = true; return; }
      if (e.key === ' ') { e.preventDefault(); keys.fire = true; return; }
      if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') { e.preventDefault(); useT = 0.25; return; }
      if (e.key >= '1' && e.key <= '5') { e.preventDefault(); const w = +e.key - 1; if (s.p.has[w]) wantW = w; return; }
      if (e.key === 'Tab' || e.key === 'm' || e.key === 'M') { e.preventDefault(); mapOn = !mapOn; return; }
      if (e.key === 'r' || e.key === 'R' || e.key === 'x' || e.key === 'X') { e.preventDefault(); cycle(); }
    }
    function onKeyUp(e) { if (e.key in KEYMOVE) keys[KEYMOVE[e.key]] = false; if (e.key === ' ') keys.fire = false; }
    function onMouse(e) { if (locked && !paused) turnAcc += e.movementX * 0.0032; }
    function onMouseUp() { if (locked) fireHeld = false; }
    function onLock() { locked = G.document.pointerLockElement === view; if (!locked) fireHeld = false; }
    function onVis() {
      if (!el.isConnected) { detach(); return; }
      if (G.document.hidden) pause();
      else { flush(); frame(performance.now(), true); }
    }
    function onShow(e) { if (!el.isConnected) { detach(); return; } if (e && e.persisted) { flush(); frame(performance.now(), true); } }
    function onBlur() { keys = {}; joy = null; look = null; fireHeld = false; if (joyEl) joyEl.hidden = true; }
    const mq = G.matchMedia ? G.matchMedia('(prefers-color-scheme: dark)') : null;
    function onTheme() { if (!el.isConnected) { detach(); return; } theme(false); frame(performance.now(), true); }
    function detach() {
      G.removeEventListener('keydown', onKey); G.removeEventListener('keyup', onKeyUp); G.removeEventListener('blur', onBlur);
      G.document.removeEventListener('visibilitychange', onVis); G.removeEventListener('pageshow', onShow);
      G.document.removeEventListener('mousemove', onMouse); G.document.removeEventListener('mouseup', onMouseUp); G.document.removeEventListener('pointerlockchange', onLock);
      if (mq && mq.removeEventListener) mq.removeEventListener('change', onTheme);
      if (el._muRO) { el._muRO.disconnect(); el._muRO = null; }
      timers.forEach(clearTimeout); timers = [];
      if (locked && G.document.exitPointerLock) G.document.exitPointerLock();
    }
    if (el._muDetach) el._muDetach();
    el._muDetach = detach;
    G.addEventListener('keydown', onKey); G.addEventListener('keyup', onKeyUp); G.addEventListener('blur', onBlur);
    G.document.addEventListener('visibilitychange', onVis); G.addEventListener('pageshow', onShow);
    G.document.addEventListener('mousemove', onMouse); G.document.addEventListener('mouseup', onMouseUp); G.document.addEventListener('pointerlockchange', onLock);
    if (mq && mq.addEventListener) mq.addEventListener('change', onTheme);

    /* ---------- avvio ---------- */
    // mode: 'intro' (livello nuovo, schermata di presentazione) | 'paused' (ripresa da salvataggio)
    function begin(state, mode) {
      stop();
      s = state;
      M = P.map(s);
      paused = false; intro = false; done = 0; mapOn = false;
      joy = null; look = null; fireHeld = false; keys = {};
      if (!wrap) build();
      if (!R) R = HH.munchRender();
      theme(true);
      measure();
      world();
      doneEl.hidden = true; pauseEl.hidden = true; introEl.hidden = true;
      hud(true);
      if (mode === 'intro') showIntro();
      else if (mode === 'paused') { paused = false; pause(); }
      else start();
      later(() => frame(performance.now(), true), 120);
    }
    function fresh0(level) { return P.newLevel(level, diff, (Math.random() * 4294967296) >>> 0); }
    function boot() {
      build();
      loadEl.hidden = false;
      loadLevels().then(() => {
        if (!el.isConnected) return;
        loadEl.hidden = true;
        if (saved && P.okSaved(saved) && !saved.won) begin(saved, 'paused');
        // mappe cambiate da un aggiornamento: lo stesso livello riparte dall'inizio, senza errori
        else if (saved && !saved.won && saved.level) { begin(P.restore(saved, ctx.level, diff, (Math.random() * 4294967296) >>> 0), 'intro'); ctx.changed({ reset: true }); }
        else { begin(fresh0(ctx.level), 'intro'); ctx.changed({ reset: true }); }
      }).catch(() => { if (loadEl) loadEl.textContent = '!'; });
    }
    // per i controlli di qualità (Playwright): stato, mappa, comandi
    el._munch = { state: () => s, map: () => M, go, pause, resume, frame: () => frame(performance.now(), true), quality: () => ({ q, w: R && R.W, h: R && R.H, ms: frameMs, models: modelMs }),
      setState: (st) => begin(st, 'run'), toggleMap: () => { mapOn = !mapOn; } };
    boot();

    return {
      fresh() { if (!P.available(ctx.level)) return; begin(fresh0(ctx.level), 'intro'); ctx.changed({ reset: true }); },
      restart() { if (!s) return; begin(fresh0(s.level), 'intro'); ctx.changed({ reset: true }); },
      // in tempo reale non si torna indietro: "Annulla" mette in pausa / riprende
      undo() { toggle(); },
      pause() { pause(); },
      resume() { resume(); },
      paused: () => paused || !!intro,                // il tempo di gioco non conta in pausa o nelle schede di presentazione
      destroy() { stop(); detach(); },
      snapshot: () => s,
    };
  }

  HH.games.push({
    id: 'munch', name: 'Hari Merenda', rules: 'r_munch',
    rulesEn: 'A first-person adventure without violence: hungry animals are coming and Hari feeds them with snack launchers! Each animal has a favourite food; when full it yawns and falls asleep. Find the key cookies, press switches, look for secrets and feed the giant at the end to open the exit.',
    art, create, fill: true,
    tutorial: TUT,
    rate: (s) => (s ? HH.munch.rate(s) : 0),
    parTime: (s) => (s ? HH.munch.par(s) : 0),
    solved: (s) => !!s && HH.munch.isWon(s),
    progress: (s) => (s ? HH.munch.progress(s) : 0),
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
