/* Hari Metro — interfaccia: canvas 2D (DPR, 60 fps), comandi touch, barra con orologio e velocità, risorse, Hari
 * capotreno con i consigli, scelta della città, premi della settimana, fine partita.
 *
 * Comandi (un dito): trascina da una stazione all'altra = linea nuova (e poi continua a passare sulle stazioni);
 * trascina il tappo colorato a un capo della linea = allunga (tornando indietro sulla stazione prima toglie l'ultima;
 * sull'altro capo chiude l'anello); trascina il centro di un tratto su una stazione = la inserisce; tocca una linea =
 * la selezioni (Togli linea, oppure tocca una sua stazione per toglierla). Si può modificare anche in pausa.
 * Tastiera: Spazio pausa, 1/2 velocità.
 *
 * Una città = un posto di salvataggio (metro@<città>) e un file dati scaricato solo aprendola (HH.loadFile).
 * Record e fragoline per città in HH.store 'metro:rec' { id: { best, stars } }: sbloccano le città successive.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.games = HH.games || [];
  const A = HH.metroArt, GEO = HH.metroGeo, DR = HH.metroDraw;
  const { L, esc, IC, CAP } = A;
  const TOKENS = ['bg', 'land', 'land-2', 'hill', 'park', 'water', 'canal', 'shore', 'bridge', 'ink', 'station', 'selst', 'pax', 'face', 'blush',
    'warn', 'warnbg', 'glow', 'pattern', 'num', 'label', 'labelbg', 'l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'cvd'];
  const OSM_ATTR = '© OpenStreetMap contributors';   // attribuzione obbligatoria (ODbL): mai tradotta
  const sget = (k, d) => { try { return HH.store && HH.store.get ? HH.store.get(k, d) : d; } catch (e) { return d; } };
  const sset = (k, v) => { try { if (HH.store && HH.store.set) HH.store.set(k, v); } catch (e) { /* niente salvataggio */ } };
  const recs = () => sget('metro:rec', {}) || {};
  const starsOf = () => { const r = recs(), o = {}; for (const k in r) o[k] = r[k].stars || 0; return o; };
  const unlocked = () => GEO.unlocked(starsOf());
  const curCity = () => { const id = sget('metro:city', 'roma'); return GEO.city(id) && unlocked().includes(id) ? id : 'roma'; };
  const slot = () => 'metro@' + curCity();
  const cityName = (id) => L('mt_c_' + id);
  function loadCity(id) {
    if (HH.metroCities && HH.metroCities[id]) return Promise.resolve();
    const m = GEO.city(id);
    if (!m || !HH.loadFile) return Promise.reject(new Error('city ' + id));
    return HH.loadFile(m.file).then(() => { if (!HH.metroCities || !HH.metroCities[id]) throw new Error('city ' + id); });
  }
  function saveRec(s) {
    const r = recs(), o = r[s.city] || { best: 0, stars: 0 }, M = HH.metro;
    const best = Math.max(o.best || 0, s.score), stars = Math.max(o.stars || 0, M.rate(s));
    if (best !== o.best || stars !== o.stars) { r[s.city] = { best, stars }; sset('metro:rec', r); }
  }
  const dayName = (d) => { try { return new Intl.DateTimeFormat(HH.i18n ? HH.i18n.code : 'en', { weekday: 'short' }).format(new Date(Date.UTC(2024, 0, 1 + d, 12))); } catch (e) { return String(d + 1); } };

  function create(el, ctx, saved) {
    const M = HH.metro;
    let s = null, alive = true, raf = 0, last = 0, acc = 0, spd = 1, C = {}, themeKey = '', themeAt = 0, dpr = 1, W = 300, H = 400;
    let V = { k: 10, ox: 0, oy: 0, W, H }, cam = null, geom = [], hs = [], drag = null, sel = -1, ov = '', hudAt = 0, timers = [];
    let uz = 1, pan = [0, 0], pinch = null, touches = new Map(), pz = null;
    let hintAt = -1e9, hintKey = '', seen = {}, sndAt = {}, perf = { n: 0, sum: 0, max: 0 }, overShown = false, names = null, lastSave = 0, P = null;
    const later = (fn, ms) => { const id = setTimeout(() => { if (alive) fn(); }, ms); timers.push(id); return id; };
    const sfx = (k, ...a) => { try { const f = ctx.sfx && ctx.sfx[k]; if (f) f(...a); } catch (e) { /* niente audio */ } };
    const sfxT = (k, ms, ...a) => { const n = performance.now(); if (n - (sndAt[k] || 0) < ms) return; sndAt[k] = n; sfx(k, ...a); };
    const buzz = (ms) => { try { if (G.navigator && G.navigator.vibrate && sget('vibrate', true) !== false) G.navigator.vibrate(ms); } catch (e) { /* non supportato */ } };

    el.innerHTML = `<div class="mt-wrap">
      <canvas class="mt-cv" role="img" aria-label="${esc(L('mt_board'))}"></canvas>
      <div class="mt-top">
        <button class="mt-btn mt-city" type="button" aria-label="${esc(L('mt_change'))}">${IC.map}<b></b></button>
        <div class="mt-clock" role="img"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="mt-ring-bg"/><circle cx="18" cy="18" r="15" class="mt-ring" pathLength="100"/></svg><span><b class="mt-day"></b><small class="mt-wk"></small></span></div>
        <div class="mt-score" role="img" aria-label="${esc(L('mt_pax'))}">${IC.pax}<b>0</b><span class="mt-goals"></span></div>
        <div class="mt-spd" role="group">
          <button class="mt-btn" type="button" data-spd="0" aria-label="${esc(L('pa_pause'))}">${IC.pause}</button>
          <button class="mt-btn" type="button" data-spd="1" aria-label="${esc(L('mt_x1'))}">${IC.x1}</button>
          <button class="mt-btn" type="button" data-spd="2" aria-label="${esc(L('mt_x2'))}">${IC.x2}</button>
        </div>
      </div>
      <div class="mt-tools" hidden><span class="mt-chip mt-selchip"></span><button class="mt-btn mt-del" type="button">${IC.trash}<span>${esc(L('mt_del'))}</span></button>
        <small class="mt-rmst">${esc(L('mt_rmst'))}</small><button class="mt-btn mt-x" type="button" aria-label="${esc(L('er_close'))}">${IC.close}</button></div>
      <div class="mt-bot"><div class="mt-lines"></div><div class="mt-res"></div><button class="mt-btn mt-fin" type="button" hidden aria-label="${esc(L('mt_finish'))}" title="${esc(L('mt_finish'))}">${IC.flag}</button></div>
      <div class="mt-hari"><span class="mt-pic">${HH.mascot ? HH.mascot.mini() : ''}<span class="mt-cap">${CAP}</span></span><p class="mt-bubble" aria-live="polite" hidden></p></div>
      <div class="mt-osm" hidden>${OSM_ATTR}</div>
      <div class="mt-ov" hidden></div>
    </div>`;
    const $ = (q) => el.querySelector(q);
    const wrap = $('.mt-wrap'), cv = $('.mt-cv'), g = cv.getContext('2d'), ovEl = $('.mt-ov'), bubble = $('.mt-bubble');

    /* ---------- tema ---------- */
    function theme(force) {
      const cs = G.getComputedStyle(wrap);
      const key = TOKENS.map((t) => cs.getPropertyValue('--mt-' + t).trim()).join('|');
      if (!force && key === themeKey) return;
      themeKey = key;
      C = {};
      TOKENS.forEach((t) => { C[t] = cs.getPropertyValue('--mt-' + t).trim(); });
      C.font = cs.getPropertyValue('--font-body').trim() || 'sans-serif';
    }
    function measure() {
      const r = cv.getBoundingClientRect();
      W = Math.max(50, r.width); H = Math.max(50, r.height);
      dpr = Math.min(2.5, G.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }

    /* ---------- camera: tutta la città che c'è, più il cerchio dove nasceranno le stazioni ---------- */
    function camTarget() {
      // stazioni (con un margine per i passeggeri in attesa a destra), almeno 13 × 13 unità intorno al centro
      const D = P.D;
      let x0 = D.c[0] - 6.5, x1 = D.c[0] + 6.5, y0 = D.c[1] - 6.5, y1 = D.c[1] + 6.5;
      for (const o of s.st) { x0 = Math.min(x0, o.x - 2.6); x1 = Math.max(x1, o.x + 4); y0 = Math.min(y0, o.y - 2.6); y1 = Math.max(y1, o.y + 2.8); }
      x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(D.W, x1); y1 = Math.min(D.H, y1);
      const top = $('.mt-top').offsetHeight + 14, bot = $('.mt-bot').offsetHeight + 18;
      const aw = W - 16, ah = Math.max(60, H - top - bot);
      let k = Math.min(aw / (x1 - x0), ah / (y1 - y0));
      k = Math.max(k, Math.min(aw / D.W, ah / D.H));        // mai più piccola di tutta la mappa
      return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, k, top, bot };
    }
    function updateView(dt) {
      const T = camTarget();
      if (!cam) cam = { cx: T.cx, cy: T.cy, k: T.k };
      const f = dt == null ? 1 : 1 - Math.exp(-dt * 2.2);
      cam.cx += (T.cx - cam.cx) * f; cam.cy += (T.cy - cam.cy) * f; cam.k += (T.k - cam.k) * f;
      // zoom e spostamento del giocatore (due dita o rotellina) sopra la camera automatica
      const D = P.D, k = cam.k * uz, midY = T.top + (H - T.top - T.bot) / 2;
      let ox = W / 2 - (cam.cx + pan[0]) * k, oy = midY - (cam.cy + pan[1]) * k;
      if (pinch) { ox = pinch.mx - pinch.wx * k; oy = pinch.my - pinch.wy * k; pan[0] = (W / 2 - ox) / k - cam.cx; pan[1] = (midY - oy) / k - cam.cy; }
      // la mappa non esce dallo schermo se ci sta, altrimenti resta incollata ai bordi
      if (D.W * k <= W) ox = (W - D.W * k) / 2; else ox = Math.min(0, Math.max(W - D.W * k, ox));
      if (D.H * k <= H - T.top - T.bot) oy = T.top + (H - T.top - T.bot - D.H * k) / 2; else oy = Math.min(T.top, Math.max(H - T.bot - D.H * k, oy));
      V = { k, ox, oy, W, H };
      if (pinch) { pan[0] = (W / 2 - ox) / k - cam.cx; pan[1] = (midY - oy) / k - cam.cy; }
    }
    function zoomAt(mx, my, f) {
      const [wx, wy] = toW(mx, my);
      uz = Math.max(1, Math.min(4, uz * f));
      if (uz < 1.04) { uz = 1; pan = [0, 0]; return; }
      pinch = { mx, my, wx, wy };
      updateView(0); pinch = null;
    }

    /* ---------- disegno ---------- */
    function draw(now) {
      if (!s || !P) return;
      const t0 = performance.now();
      if (now - themeAt > 1000) { themeAt = now; theme(false); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = DR.frame(g, V, s, P.D, C, { now, sel, cvd: +C.cvd > 0, drag, names, onSel: sel >= 0 && s.ln[sel] ? (i) => s.ln[sel].st.includes(i) : null });
      geom = r.geom; hs = r.hs;
      const dt = performance.now() - t0;
      perf.n++; perf.sum += dt; perf.max = Math.max(perf.max, dt);
    }
    function tick(now) {
      raf = 0;
      if (!alive || !el.isConnected) { destroy(); return; }
      const dt = Math.min(0.1, last ? (now - last) / 1000 : 0);
      last = now;
      if (ov === 'gift' && s && !s.choice) closeOv();          // premio già scelto (anche da fuori: bot, test)
      // premio in sospeso senza finestra (partita ripresa da un salvataggio, finestra chiusa da un'altra): la simulazione
      // aspetta la scelta, quindi la finestra deve esserci sempre
      if (s && P && s.choice && !s.over && !ov) showGift();
      if (s && !s.over && !s.choice && spd > 0 && !ov) {
        acc += dt * spd;
        let n = Math.floor(acc / M.DT);
        acc -= n * M.DT;
        n = Math.min(n, 12);
        if (n > 0) events(M.step(s, n));
      }
      if (s && P) { updateView(dt); draw(now); if (now - hudAt > 250) { hudAt = now; hud(); } }
      raf = G.requestAnimationFrame(tick);
    }
    function start() { if (!raf && alive) { last = 0; raf = G.requestAnimationFrame(tick); } }

    /* ---------- eventi della simulazione ---------- */
    function events(ev) {
      let gotStar = false;
      for (const e of ev) {
        if (e.k === 'new') { sfxT('mtDing', 150); if (s.st.length === 6 && !seen.ext) { seen.ext = 1; hint('mt_h_extend'); } }
        else if (e.k === 'got') { sfxT('mtPop', 110); gotStar = true; }
        else if (e.k === 'stop') sfxT('mtArrive', 700);
        else if (e.k === 'warn') { sfxT('mtWarn', 1500); buzz(40); hint('mt_h_crowd', true); }
        else if (e.k === 'week') { sfx('milestone'); showGift(); changed(); }
        else if (e.k === 'over') gameOver();
      }
      if (gotStar) {
        const before = s._rate || 0, now = M.rate(s);
        if (now > before) {
          s._rate = now;
          sfx('star', now - 1); later(() => sfx('record'), 400);
          saveRec(s);
          hint(now >= 3 ? 'mt_endless' : 'mt_h_goal', true);
          if (ctx.react) ctx.react('happy');
          changed();
        }
        const n = performance.now();
        if (n - lastSave > 2500) { lastSave = n; changed(); }
      }
    }
    function changed(reset) { try { ctx.changed(reset ? { reset: true } : undefined); } catch (e) { /* app assente (test) */ } }

    /* ---------- Hari capotreno: un consiglio alla volta ---------- */
    function hint(key, prio, o) {
      const n = performance.now();
      if (!prio && n - hintAt < 4000) return;
      if (key === hintKey && n - hintAt < 6000) return;
      hintAt = n; hintKey = key;
      bubble.textContent = L(key, o);
      bubble.hidden = false;
      $('.mt-pic').classList.remove('mt-nod'); void $('.mt-pic').offsetWidth; $('.mt-pic').classList.add('mt-nod');
      clearTimeout(bubble._t);
      bubble._t = setTimeout(() => { bubble.hidden = true; hintKey = ''; }, 5200);
    }

    /* ---------- barra e risorse (DOM, 4 volte al secondo) ---------- */
    let hudKey = '';
    function hud() {
      if (!s) return;
      const goals = M.goals(s), r = M.rate(s), next = goals.find((x) => s.score < x);
      const used = s.ln.filter(M.lineOk).length, cars = s.tr.reduce((n, t) => n + t.car, 0) + s.res.cars;
      const dayF = (s.t % M.DAY) / M.DAY;
      $('.mt-ring').style.strokeDasharray = `${(dayF * 100).toFixed(1)} 100`;
      const key = [s.score, M.day(s), M.week(s), r, used, s.res.lines, s.res.trains, cars, M.tkFree(s), s.res.tk, s.st.filter((o) => o.hub).length, spd, sel, s.over].join('|');
      if (key === hudKey) return;
      hudKey = key;
      $('.mt-city b').textContent = cityName(s.city);
      $('.mt-day').textContent = dayName(M.day(s));
      $('.mt-wk').textContent = L('mt_week', { n: M.week(s) });
      $('.mt-clock').setAttribute('aria-label', `${dayName(M.day(s))} · ${L('mt_week', { n: M.week(s) })}`);
      $('.mt-score b').textContent = String(s.score);
      $('.mt-goals').innerHTML = goals.map((x, i) => `<i class="${i < r ? 'on' : ''}">${IC.berry}</i>`).join('');
      $('.mt-score').title = next ? L('mt_next', { n: next }) : L('mt_endless');
      $('.mt-fin').hidden = !(r >= 1 && !s.over);
      el.querySelectorAll('.mt-spd button').forEach((b) => b.classList.toggle('on', +b.dataset.spd === spd));
      // linee: una pallina per posto disponibile (piena = in uso, col numero)
      let lh = '';
      for (let i = 0; i < M.MAXL; i++) {
        if (i >= s.res.lines && !s.ln[i]) continue;
        const on = M.lineOk(s.ln[i]);
        lh += `<button type="button" class="mt-lc${on ? ' on' : ''}${sel === i ? ' sel' : ''}" data-line="${i}" style="--c:var(--mt-l${i + 1})" aria-label="${esc(L('mt_u_line'))} ${i + 1}"${on ? '' : ' disabled'}>${i + 1}</button>`;
      }
      $('.mt-lines').innerHTML = lh;
      const chip = (ic, v, lab) => `<span class="mt-chip" role="img" aria-label="${esc(lab)}: ${v}">${ic}<b>${v}</b></span>`;
      $('.mt-res').innerHTML = chip(IC.train, s.res.trains, L('mt_u_train')) + chip(IC.car, cars, L('mt_u_car')) + chip(IC.tk, M.tkFree(s), L('mt_u_tk')) +
        (s.st.some((o) => o.hub) ? chip(IC.hub, s.st.filter((o) => o.hub).length, L('mt_u_hub')) : '');
      // Hari, gli strumenti della linea e l'attribuzione stanno sopra la barra in basso (che può andare su due righe)
      const bh = $('.mt-bot').offsetHeight + 14;
      $('.mt-hari').style.bottom = bh + 'px'; $('.mt-tools').style.bottom = bh + 'px'; $('.mt-osm').style.bottom = (bh - 6) + 'px';
      const tools = $('.mt-tools');
      tools.hidden = !(sel >= 0 && M.lineOk(s.ln[sel]));
      if (!tools.hidden) { const c = $('.mt-selchip'); c.style.setProperty('--c', `var(--mt-l${sel + 1})`); c.textContent = String(sel + 1); }
    }

    /* ---------- finestre sopra la mappa ---------- */
    function closeOv() { ov = ''; ovEl.hidden = true; ovEl.innerHTML = ''; }
    function showCities(first) {
      ov = 'cities';
      const open = unlocked(), R = recs(), cur = s ? s.city : curCity();
      const card = (c) => {
        const ok = open.includes(c.id), r = R[c.id] || {}, st = r.stars || 0;
        return `<button type="button" class="mt-cc${ok ? '' : ' lock'}${c.id === cur ? ' cur' : ''}" data-city="${c.id}"${ok ? '' : ` aria-disabled="true" title="${esc(L('mt_locked'))}"`}>
          <b>${esc(cityName(c.id))}</b><span class="mt-cb">${ok ? [0, 1, 2].map((i) => `<i class="${i < st ? 'on' : ''}">${IC.berry}</i>`).join('') : IC.lock}</span>
          <small>${ok && r.best ? `${IC.pax}${r.best}` : ok ? '' : esc(L('mt_locked'))}</small></button>`;
      };
      const grp = (gid, key) => `<h3>${esc(L(key))}</h3><div class="mt-grid">${GEO.CITIES.filter((c) => c.g === gid).map(card).join('')}</div>`;
      ovEl.innerHTML = `<div class="mt-panel mt-cities" role="dialog" aria-label="${esc(L('mt_cities'))}"><div class="mt-ph"><h2>${esc(L('mt_cities'))}</h2>${first ? '' : `<button class="mt-btn mt-x" type="button" data-close="1" aria-label="${esc(L('er_close'))}">${IC.close}</button>`}</div>
        <div class="mt-scroll">${grp('it', 'mt_italy')}${grp('eu', 'mt_europe')}</div></div>`;
      ovEl.hidden = false;
    }
    function showGift() {
      if (!s || !s.choice) return;
      ov = 'gift';
      ovEl.innerHTML = `<div class="mt-panel mt-gift" role="dialog" aria-label="${esc(L('mt_gift'))}"><div class="mt-gh"><span class="mt-pic">${HH.mascot ? HH.mascot.mini() : ''}<span class="mt-cap">${CAP}</span></span><p>${esc(L('mt_gift'))}</p></div>
        <div class="mt-ups">${s.choice.map((u, i) => `<button type="button" class="mt-up" data-up="${i}"><span class="mt-upi">${IC.up[u]}</span><b>${esc(L('mt_u_' + u))}</b><small>${esc(L('mt_ud_' + u))}</small></button>`).join('')}</div></div>`;
      ovEl.hidden = false;
      const b = ovEl.querySelector('.mt-up'); if (b) b.focus({ preventScroll: true });
    }
    function gameOver() {
      if (overShown) return;
      overShown = true;
      saveRec(s);
      buzz(80);
      if (s.overSt >= 0) { const o = s.st[s.overSt]; uz = 1.8; pan = cam ? [o.x - cam.cx, o.y - cam.cy] : [0, 0]; }
      changed();
      if (M.isWon(s)) { later(() => ctx.win && ctx.win(), 1300); return; }
      sfx('lose');
      later(() => {
        ov = 'over';
        const best = (recs()[s.city] || {}).best || s.score;
        ovEl.innerHTML = `<div class="mt-panel mt-over" role="dialog" aria-label="${esc(L('mt_over'))}"><span class="mt-pic big">${HH.mascot ? HH.mascot.mini() : ''}<span class="mt-cap">${CAP}</span></span>
          <h2>${esc(L('mt_over'))}</h2><p class="mt-big">${IC.pax}<b>${s.score}</b></p><p class="mt-goals mt-ovg" role="img" aria-label="${M.rate(s)}/3">${M.goals(s).map((x, i) => `<i class="${i < M.rate(s) ? 'on' : ''}">${IC.berry}</i>`).join('')}</p><p>${esc(L('best'))}: ${best} · ${esc(M.goals(s).find((x) => s.score < x) ? L('mt_next', { n: M.goals(s).find((x) => s.score < x) }) : L('mt_endless'))}</p>
          <div class="mt-acts"><button type="button" class="mt-btn mt-pill" data-act="cities">${IC.map}<span>${esc(L('mt_change'))}</span></button>
          <button type="button" class="mt-btn mt-pill main" data-act="retry">${esc(L('retry'))}</button></div></div>`;
        ovEl.hidden = false;
      }, 1500);
    }
    ovEl.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.close) { sfx('tap'); closeOv(); return; }
      if (b.dataset.up != null) { if (M.choose(s, +b.dataset.up)) { sfx('place'); closeOv(); if (spd === 0) setSpd(1); changed(); } return; }
      if (b.dataset.act === 'retry') { closeOv(); restart(); return; }
      if (b.dataset.act === 'cities') { showCities(false); return; }
      if (b.dataset.city) {
        const id = b.dataset.city;
        if (!unlocked().includes(id)) { sfx('bad'); return; }
        sfx('tap');
        if (s && id === s.city && !s.over) { closeOv(); return; }
        sset('metro:city', id);
        if (s && id === s.city) { closeOv(); restart(); return; }
        if (ctx.reslot) ctx.reslot(); else { closeOv(); boot(null); }
      }
    });

    /* ---------- input ---------- */
    const toW = (x, y) => [(x - V.ox) / V.k, (y - V.oy) / V.k];
    const toS = (x, y) => [V.ox + x * V.k, V.oy + y * V.k];
    function local(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function hitStation(x, y, rr) {
      let best = -1, bd = Math.max(rr || 22, 0.85 * V.k);
      s.st.forEach((o, i) => { const [sx, sy] = toS(o.x, o.y), d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    function hitHandle(x, y) {
      let best = null, bd = Math.max(24, 0.6 * V.k);
      for (const h of hs) { const [sx, sy] = toS(h.x, h.y), d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = h; } }
      return best;
    }
    function hitSeg(x, y) {
      let best = null, bd = Math.max(18, 0.5 * V.k);
      for (const q of geom) {
        const p = q.p;
        for (let i = 0; i + 3 < p.length; i += 2) {
          const [ax, ay] = toS(p[i], p[i + 1]), [bx, by] = toS(p[i + 2], p[i + 3]);
          const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
          const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
          const d = Math.hypot(ax + t * dx - x, ay + t * dy - y);
          if (d < bd) { bd = d; best = q; }
        }
      }
      if (!best) return null;
      const L1 = s.ln[best.li], k = M.segs(L1).findIndex(([a, b]) => a === best.a && b === best.b);
      return { li: best.li, k, a: best.a, b: best.b, d: bd };
    }
    const why = (r) => { if (r === 'tk') { sfx('bad'); hint('mt_e_tk', true); buzz(25); } else if (r === 'noline') { sfx('bad'); hint('mt_h_full', true); } };
    function endOf(li, end) { const L1 = s.ln[li]; return end ? L1.st[L1.st.length - 1] : L1.st[0]; }
    function nearEnd(li, end) { const L1 = s.ln[li]; return end ? L1.st[L1.st.length - 2] : L1.st[1]; }
    // due dita: zoom e spostamento (il disegno col dito si annulla)
    function pinchStart() {
      const [a, b] = [...touches.values()];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, [wx, wy] = toW(mx, my);
      pz = { d0: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, uz0: uz, wx, wy };
      drag = null;
    }
    function pinchMove() {
      const [a, b] = [...touches.values()];
      uz = Math.max(1, Math.min(4, pz.uz0 * (Math.hypot(a[0] - b[0], a[1] - b[1]) / pz.d0)));
      pinch = { mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2, wx: pz.wx, wy: pz.wy };
      updateView(0); pinch = null;
      if (uz < 1.04) { uz = 1; pan = [0, 0]; }
    }
    function onDown(e) {
      if (!s || ov) return;
      touches.set(e.pointerId, local(e));
      if (touches.size === 2) { pinchStart(); return; }
      if (touches.size > 2 || s.over) return;
      if (drag && drag.id2 !== e.pointerId) return;
      e.preventDefault();
      const [x, y] = local(e);
      const base = { pid: e.pointerId, x0: x, y0: y, fx: 0, fy: 0, moved: false, from: null, bad: false, warned: false };
      const h = hitHandle(x, y);
      const st = hitStation(x, y);
      const dist = (wx, wy) => { const [sx, sy] = toS(wx, wy); return Math.hypot(sx - x, sy - y); };
      // il tappo vince sulla stazione se è il più vicino al dito
      if (h && (st < 0 || dist(h.x, h.y) < dist(s.st[st].x, s.st[st].y))) drag = Object.assign(base, { mode: 'ext', li: h.li, end: h.end });
      else {
        // la linea vince sulla stazione se il dito è sulla linea e fuori dal disegno della stazione:
        // così una linea si prende in qualsiasi punto, anche vicino alle fermate, e si trascina su un'altra fermata
        const q = hitSeg(x, y), rSt = Math.max(8, 0.48 * V.k) * 1.15;
        const onSeg = q && (st < 0 || (dist(s.st[st].x, s.st[st].y) > rSt && q.d < dist(s.st[st].x, s.st[st].y) * 0.6));
        if (onSeg) drag = Object.assign(base, { mode: 'mid' }, q);
        else if (st >= 0) drag = Object.assign(base, { mode: sel >= 0 && s.ln[sel] && s.ln[sel].st.includes(st) ? 'st' : 'new', id: st, li: M.freeSlot(s) });
        else drag = Object.assign(base, { mode: 'none' });
      }
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* vecchi browser */ }
    }
    function onMove(e) {
      if (touches.has(e.pointerId)) touches.set(e.pointerId, local(e));
      if (pz && touches.size >= 2) { pinchMove(); return; }
      if (!drag || e.pointerId !== drag.pid || !s) return;
      const [x, y] = local(e);
      drag.fx = x; drag.fy = y;
      if (!drag.moved && Math.hypot(x - drag.x0, y - drag.y0) > 9) {
        drag.moved = true;
        if (drag.mode === 'st') { drag.mode = 'new'; drag.li = M.freeSlot(s); }
        if (drag.mode === 'new' && drag.li < 0) { why('noline'); drag.mode = 'none'; }
      }
      if (!drag.moved) return;
      const T = hitStation(x, y, 20);
      if (drag.mode === 'new') {
        drag.from = [drag.id];
        if (T >= 0 && T !== drag.id) {
          const r = M.newLine(s, drag.id, T);
          if (r === '') {
            const li = s.ln.findIndex((L1) => L1 && L1.st[0] === drag.id && L1.st[1] === T && L1.st.length === 2);
            drag.mode = 'ext'; drag.li = li; drag.end = 1;
            sfx('place'); buzz(12); changed();
            if (!seen.shapes) { seen.shapes = 1; later(() => hint('mt_h_shapes'), 2500); }
          } else if (!drag.warned) { drag.warned = true; why(r); }
        }
        drag.bad = M.tkFree(s) <= 0 && T < 0 && GEO.crossings(P, GEO.path(s.st[drag.id].x, s.st[drag.id].y, ...toW(x, y))) > 0;
      }
      if (drag.mode === 'ext' && M.lineOk(s.ln[drag.li])) {
        const L1 = s.ln[drag.li];
        if (L1.loop) { drag.from = null; return; }
        const E = endOf(drag.li, drag.end);
        drag.from = [E];
        if (T >= 0 && T !== E) {
          if (T === nearEnd(drag.li, drag.end)) {
            M.removeStation(s, drag.li, E); sfx('tap'); changed();
            if (!M.lineOk(s.ln[drag.li])) { drag.mode = 'none'; drag.from = null; }
          } else {
            const r = M.extend(s, drag.li, drag.end, T);
            if (r === '') {
              sfx('place'); buzz(12); changed();
              if (s.ln[drag.li].loop) { drag.mode = 'none'; drag.from = null; }
            } else if (r !== 'dup' && !drag.warned) { drag.warned = true; why(r); }
          }
        }
        if (drag.mode === 'ext') { const E2 = endOf(drag.li, drag.end); drag.bad = M.tkFree(s) <= 0 && GEO.crossings(P, GEO.path(s.st[E2].x, s.st[E2].y, ...toW(x, y))) > 0; }
      }
      if (drag.mode === 'mid') drag.from = [drag.a, drag.b];
    }
    function onUp(e) {
      touches.delete(e.pointerId);
      if (pz) { if (touches.size < 2) pz = null; drag = null; return; }
      if (!drag || e.pointerId !== drag.pid || !s) return;
      const d = drag;
      drag = null;
      const [x, y] = local(e);
      if (!d.moved) {
        if (d.mode === 'mid' || d.mode === 'ext') { sel = sel === d.li ? -1 : d.li; sfx('tap'); hudKey = ''; hud(); return; }
        if (d.mode === 'st') { if (M.removeStation(s, sel, d.id) === '') { sfx('tap'); changed(); if (!M.lineOk(s.ln[sel])) sel = -1; } hudKey = ''; hud(); return; }
        if (sel >= 0) { sel = -1; hudKey = ''; hud(); return; }
        if (d.mode === 'new' && !s.ln.some(M.lineOk)) hint('mt_h_start', true);
        return;
      }
      if (d.mode === 'mid') {
        const T = hitStation(x, y, 20);
        if (T >= 0) { const r = M.insert(s, d.li, d.k, T); if (r === '') { sfx('place'); buzz(12); changed(); } else if (r !== 'dup') why(r); else hint('mt_e_dup'); }
      }
    }
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', (e) => { touches.delete(e.pointerId); if (touches.size < 2) pz = null; drag = null; });
    cv.addEventListener('wheel', (e) => { if (!s || ov) return; e.preventDefault(); const [x, y] = local(e); zoomAt(x, y, e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    $('.mt-top').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !s) return;
      if (b.classList.contains('mt-city')) { sfx('tap'); showCities(false); return; }
      if (b.dataset.spd != null) { setSpd(+b.dataset.spd); sfx('tap'); }
    });
    $('.mt-bot').addEventListener('click', (e) => {
      if (e.target.closest('.mt-fin')) { if (s && M.finish(s)) { sfx('milestone'); gameOver(); } return; }
      const b = e.target.closest('[data-line]');
      if (!b) return;
      const i = +b.dataset.line;
      sel = sel === i ? -1 : i; sfx('tap'); hudKey = ''; hud();
    });
    $('.mt-tools').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('mt-del') && sel >= 0) { M.deleteLine(s, sel); sel = -1; sfx('boing'); changed(); }
      else sel = -1;
      hudKey = ''; hud();
    });
    function setSpd(v) { spd = v; if (s) s.spd = v; hudKey = ''; hud(); if (v > 0) bubble.hidden = true; }
    function onKey(e) {
      if (!alive || !el.isConnected) { destroy(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey || !s) return;
      if (document.querySelector('.overlay:not([hidden])')) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === ' ' && !(e.target && e.target.closest && e.target.closest('button'))) { e.preventDefault(); setSpd(spd ? 0 : 1); }
      else if (e.key === '1' || e.key === '2') setSpd(+e.key);
      else if (e.key === 'Escape') { if (ov === 'cities' && s) closeOv(); sel = -1; }
    }
    function onVis() { if (document.hidden && s && !s.over) setSpd(0); }
    const mq = G.matchMedia ? G.matchMedia('(prefers-color-scheme: dark)') : null;
    const onTheme = () => { theme(false); };
    G.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVis);
    if (mq && mq.addEventListener) mq.addEventListener('change', onTheme);
    let ro = null;
    if (G.ResizeObserver) { ro = new G.ResizeObserver(() => { if (alive) { measure(); cam = null; } }); ro.observe(cv); }

    /* ---------- avvio ---------- */
    function begin(state, paused) {
      s = state; P = GEO.prep(s.city); names = P.names.map((n) => n.n);
      s._rate = M.rate(s);
      cam = null; sel = -1; drag = null; overShown = false; uz = 1; pan = [0, 0]; closeOv();
      $('.mt-osm').hidden = !P.D.osm;
      theme(true); measure();
      setSpd(paused ? 0 : 1);
      if (paused) hint('pa_tap', true);
      else if (!s.ln.some(M.lineOk)) later(() => hint('mt_h_start', true), 700);
      start();
    }
    function fresh() { if (!s) return; begin(M.newGame(s.city, Math.floor(Math.random() * 1e9) + 1)); changed(true); }
    function restart() { if (!s) { boot(null); return; } begin(M.newGame(s.city, Math.floor(Math.random() * 1e9) + 1)); changed(true); }
    function boot(sv) {
      const id = sv && sv.city && GEO.city(sv.city) ? sv.city : curCity();
      ovEl.innerHTML = `<div class="mt-panel mt-load"><p>${esc(L('dr_loading'))}</p></div>`; ovEl.hidden = false; ov = 'load';
      loadCity(id).then(() => {
        if (!alive) return;
        ov = ''; ovEl.hidden = true;
        let st = null;
        try { st = sv && M.restore(sv); } catch (e) { st = null; }
        // partita finita per la folla (o rovinata): si riparte; chiusa con la bandierina: l'app assegna la vittoria
        if (st && st.over && !M.isWon(st)) st = null;
        begin(st || M.newGame(id, Math.floor(Math.random() * 1e9) + 1), !!st && !st.over);
        if (!st) changed(true);
        const first = !sget('metro:seen', 0);
        if (first) { sset('metro:seen', 1); setSpd(0); showCities(true); }
      }).catch(() => {
        if (!alive) return;
        ovEl.innerHTML = `<div class="mt-panel mt-load"><p>${esc(L('dr_map_err'))}</p><div class="mt-acts"><button type="button" class="mt-btn mt-pill main" data-act="cities">${IC.map}<span>${esc(L('mt_change'))}</span></button></div></div>`;
      });
    }
    function destroy() {
      if (!alive) return;
      alive = false;
      if (raf) G.cancelAnimationFrame(raf);
      raf = 0;
      timers.forEach(clearTimeout); timers = [];
      clearTimeout(bubble._t);
      G.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVis);
      if (mq && mq.removeEventListener) mq.removeEventListener('change', onTheme);
      if (ro) { ro.disconnect(); ro = null; }
    }
    // per i controlli di qualità (Playwright): stato, vista, prestazioni, passi diretti
    el._metro = {
      state: () => s, view: () => V, M, screen: (id) => toS(s.st[id].x, s.st[id].y), handles: () => hs.map((h) => ({ li: h.li, end: h.end, xy: toS(h.x, h.y) })),
      info: () => ({ frame: perf.n ? +(perf.sum / perf.n).toFixed(3) : 0, frameMax: +perf.max.toFixed(2), frames: perf.n, st: s ? s.st.length : 0, tr: s ? s.tr.length : 0 }),
      perfReset: () => { perf.n = 0; perf.sum = 0; perf.max = 0; }, step: (n) => events(M.step(s, n)), speed: setSpd, load: (st) => begin(st), cities: () => showCities(false), gift: showGift,
    };
    boot(saved);

    return {
      fresh, restart,
      undo() { setSpd(spd ? 0 : 1); },        // in tempo reale non si torna indietro: "Annulla" = pausa / riprendi
      pause() { setSpd(0); },
      paused: () => spd === 0 || !!(s && s.over),   // il tempo di gioco non conta a orologio fermo
      resume() { if (s && !s.over && !ov) setSpd(1); },
      destroy,
      snapshot: () => (s ? Object.assign({}, s, { _rate: undefined }) : null),
    };
  }

  HH.games.push({
    id: 'metro', name: 'Hari Metro', rules: 'r_metro', rulesEn: A.EN.r_metro,
    art: A.art, create, tutorial: A.TUT,
    fill: true,
    slot,
    rate: (s) => (s ? HH.metro.rate(s) : 0),
    parTime: (s) => (s ? Math.round(s.score * 0.4) : 0),
    solved: (s) => !!s && HH.metro.isWon(s),
    progress: (s) => (s ? HH.metro.progress(s) : 0),
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
