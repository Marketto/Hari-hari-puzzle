/* Hari Atlas — interfaccia.
 * Cinque prove alternate a livelli (logica in atlas-logic.js):
 *   quiz     bandiera grande + pulsanti con i nomi: una risposta sbagliata si spegne, si riprova
 *   pairs    due colonne (bandiere · nomi): tocca un elemento a sinistra e il suo compagno a destra (o viceversa)
 *   caps     come pairs, ma a sinistra bandiera + paese e a destra le capitali
 *   map      il nome del paese in alto, si tocca il paese sulla mappa politica (SVG)
 *   mapflag  come map, ma in alto c'è la bandiera
 * Mappa: pizzico o rotellina per lo zoom, trascinamento per spostarsi, pulsanti + − e ⟲. Un tocco sul mare vicino a un
 * paese piccolo vale come tocco sul paese più vicino. Un tocco sbagliato mostra il nome del paese toccato (si impara).
 * Nomi dei paesi (CLDR) e capitali (Wikidata) nella lingua dell'app, dai dati generati (atlas-data.js); niente
 * stringhe fisse: i testi dell'interfaccia passano da HH.i18n.t.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.games = HH.games || [];

  const NEXT_MS = 650;         // pausa dopo una risposta giusta prima della domanda seguente
  const label = (k, en) => { const v = HH.i18n && HH.i18n.t ? HH.i18n.t(k) : k; return v && v !== k ? v : en; };
  const EN = {
    at_quiz: 'Which country has this flag?', at_pairs: 'Match each flag with its country', at_caps: 'Match each country with its capital',
    at_map: 'Find it on the map', at_mapflag: 'Whose flag is this? Find it on the map', at_wrong: 'That is {c}!', at_sea: 'That is the sea!',
    at_reveal: 'Here it is!', at_zoom_in: 'Zoom in', at_zoom_out: 'Zoom out', at_zoom_reset: 'Whole map', at_zoom_tip: 'Pinch or use + to zoom in',
    at_flag: 'Flag', at_new: 'New!', at_c_eu: 'Europe', at_c_af: 'Africa', at_c_as: 'Asia', at_c_na: 'North and Central America',
    at_c_sa: 'South America', at_c_oc: 'Oceania', at_c_world: 'World',
  };
  const L = (k) => label(k, EN[k]);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lang = () => (HH.i18n && HH.i18n.code) || 'en';
  // nome del paese e capitale nella lingua dell'app (0 = uguale all'inglese)
  const name = (i) => { const D = HH.atlasData; return (D.names[lang()] && D.names[lang()][i]) || D.names.en[i]; };
  const cap = (i) => { const D = HH.atlasData; return (D.caps[lang()] && D.caps[lang()][i]) || D.caps.en[i]; };
  const flag = (i, cls = '') => `<span class="at-flag ${cls}" data-k="${i}" role="img" aria-label="${esc(L('at_flag'))}">${HH.atlasFlags[i]}</span>`;
  const MODE_ICON = {
    quiz: '<path d="M5 4v16M5 5h11l-2 3.5 2 3.5H5" />',
    pairs: '<path d="M4 7h6M14 7h6M4 17h6M14 17h6M10 7l4 10M10 17l4-10" />',
    caps: '<path d="M12 3l1.8 4.6 4.9.3-3.8 3.1 1.2 4.8L12 13.2 7.9 15.8l1.2-4.8-3.8-3.1 4.9-.3z" /><path d="M12 16v5" />',
    map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z M9 4v14 M15 6v14" />',
    mapflag: '<path d="M12 21s-6-5.6-6-10a6 6 0 0 1 12 0c0 4.4-6 10-6 10z" /><circle cx="12" cy="11" r="2.2" />',
  };
  const icon = (m) => `<svg viewBox="0 0 24 24" class="at-ico" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${MODE_ICON[m]}</svg>`;

  /* ---------- illustrazione della card (120×90): mappamondo, bandierina e Hari esploratore ---------- */
  const art = () => `<svg viewBox="0 0 120 90" class="at-art" aria-hidden="true">
    <ellipse cx="60" cy="82" rx="30" ry="4" fill="var(--at-shadow)"/>
    <path d="M60 74v6M48 81h24" stroke="var(--at-wood-2)" stroke-width="4" stroke-linecap="round"/>
    <path d="M28 44a32 32 0 0 0 64 0" fill="none" stroke="var(--at-wood)" stroke-width="3.5" stroke-linecap="round"/>
    <g class="at-a-spin"><circle cx="60" cy="44" r="26" fill="var(--at-sea)" stroke="var(--at-line)" stroke-width="2.5"/>
      <path d="M42 30c6-4 12-3 15 1s-1 8-6 9-4 6-9 6-6-4-4-8 0-6 4-8z" fill="var(--at-land)" stroke="var(--at-line)" stroke-width="1.6"/>
      <path d="M63 26c5-2 11 0 14 4 2 3 0 5-4 5s-3 4-1 7-1 8-5 9-5-4-4-8-4-5-3-9 1-6 3-8z" fill="var(--at-land-2)" stroke="var(--at-line)" stroke-width="1.6"/>
      <path d="M70 58c3-1 7 0 8 3s-2 4-5 3-5-5-3-6z" fill="var(--at-land-3)" stroke="var(--at-line)" stroke-width="1.4"/>
      <path d="M36 44h48M60 18c-9 8-9 44 0 52M60 18c9 8 9 44 0 52" fill="none" stroke="var(--at-grid)" stroke-width="1"/></g>
    <g class="at-a-pin"><path d="M76 12v22" stroke="var(--at-line)" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M77 12h16l-4 5 4 5H77z" fill="var(--at-flag)" stroke="var(--at-line)" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="76" cy="35" r="3" fill="var(--at-pin)" stroke="var(--at-line)" stroke-width="1.6"/></g>
    <g transform="translate(14 50)">
      <ellipse cx="11" cy="16" rx="12" ry="9" fill="var(--at-hog)" stroke="var(--at-line)" stroke-width="1.8"/>
      <path d="M2 12l-3-5 5 2-1-6 5 4 1-6 4 5 3-5 1 6" fill="var(--at-hog-2)" stroke="var(--at-line)" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="17" cy="14" r="1.6" fill="var(--at-line)"/><circle cx="23" cy="17" r="1.7" fill="var(--at-line)"/>
      <path d="M7 6c2-5 10-6 12-1z" fill="var(--at-hat)" stroke="var(--at-line)" stroke-width="1.5"/><path d="M4 7h18" stroke="var(--at-line)" stroke-width="1.6" stroke-linecap="round"/></g>
  </svg>`;

  /* ---------- tutorial ---------- */
  const tFlag = (x, y, w, a, b, c) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${w * .75}" rx="2" fill="var(--at-card)" stroke="var(--at-line)" stroke-width="1.6"/>
    <rect x="1" y="1" width="${w / 3 - .5}" height="${w * .75 - 2}" fill="${a}"/><rect x="${w / 3 + .5}" y="1" width="${w / 3}" height="${w * .75 - 2}" fill="${b}"/><rect x="${(2 * w) / 3}" y="1" width="${w / 3 - 1}" height="${w * .75 - 2}" fill="${c}"/></g>`;
  const tBtn = (x, y, w, cls = '') => `<rect x="${x}" y="${y}" width="${w}" height="12" rx="6" class="${cls}" fill="var(--at-btn)" stroke="var(--at-line)" stroke-width="1.4"/><path d="M${x + 6} ${y + 6}h${w - 12}" stroke="var(--at-text)" stroke-width="2" stroke-linecap="round" opacity=".5"/>`;
  const tutorial = [
    { key: 'tu_atlas_1', en: 'Every level is a different geography game, chosen at random: flags, countries, capitals and maps!',
      art: () => `<svg viewBox="0 0 120 90" class="at-tu" aria-hidden="true">${tFlag(10, 14, 30, 'var(--at-t1)', 'var(--at-t2)', 'var(--at-t3)')}
        <rect x="52" y="10" width="58" height="40" rx="6" fill="var(--at-sea)" stroke="var(--at-line)" stroke-width="1.6"/><path d="M60 20c8-4 14 0 18 4s10 0 14 4-2 10-10 10-8 4-14 2-10-6-8-12z" fill="var(--at-land)" stroke="var(--at-line)" stroke-width="1.4"/>
        ${tBtn(10, 60, 46)}${tBtn(64, 60, 46)}</svg>` },
    { key: 'tu_atlas_2', en: 'Look at the flag and tap the right country. A wrong answer goes grey: try again!',
      art: () => `<svg viewBox="0 0 120 90" class="at-tu" aria-hidden="true">${tFlag(36, 6, 48, 'var(--at-t1)', 'var(--at-t2)', 'var(--at-t3)')}
        ${tBtn(8, 50, 50, 'at-tu-off')}${tBtn(62, 50, 50, 'at-tu-ok')}${tBtn(8, 68, 50)}${tBtn(62, 68, 50)}${HH.tutHand ? HH.tutHand(92, 60) : ''}</svg>` },
    { key: 'tu_atlas_3', en: 'Matching games: tap a flag (or a country), then its partner in the other column.',
      art: () => `<svg viewBox="0 0 120 90" class="at-tu" aria-hidden="true">${tFlag(10, 10, 28, 'var(--at-t1)', 'var(--at-t2)', 'var(--at-t3)')}${tFlag(10, 50, 28, 'var(--at-t3)', 'var(--at-t2)', 'var(--at-t1)')}
        ${tBtn(66, 14, 46)}${tBtn(66, 56, 46)}<path class="at-tu-link" d="M40 20C54 20 52 62 64 62" fill="none" stroke="var(--at-ok)" stroke-width="3" stroke-linecap="round"/></svg>` },
    { key: 'tu_atlas_4', en: 'Map games: tap the country on the map. Pinch or use + to zoom. After 3 misses Hari shows you where it is.',
      art: () => `<svg viewBox="0 0 120 90" class="at-tu" aria-hidden="true"><rect x="6" y="8" width="108" height="74" rx="8" fill="var(--at-sea)" stroke="var(--at-line)" stroke-width="1.6"/>
        <path d="M18 24l20-6 14 8-4 14-18 4-12-8z" fill="var(--at-land)" stroke="var(--at-line)" stroke-width="1.4"/><path class="at-tu-hit" d="M52 26l22-4 18 10-6 16-22 2-16-10z" fill="var(--at-land-2)" stroke="var(--at-line)" stroke-width="1.4"/>
        <path d="M30 48l18 2 8 16-14 10-16-6z" fill="var(--at-land)" stroke="var(--at-line)" stroke-width="1.4"/>${HH.tutHand ? HH.tutHand(72, 40) : ''}</svg>` },
  ];
  tutorial.forEach((t) => { const f = t.art; Object.defineProperty(t, 'art', { get: f, enumerable: true }); });

  /* ---------- gioco ---------- */
  // la lingua cambia mentre si gioca: nomi e capitali si ridisegnano (un solo ascoltatore per tutte le partite)
  let live = null;
  if (HH.i18n && HH.i18n.onChange) HH.i18n.onChange(() => { if (live) live(); });
  function create(el, ctx, saved) {
    const A = HH.atlas;
    let s, won = false, busy = false, winT = 0;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (el.isConnected) fn(); }, ms); timers.add(t); return t; };
    const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); clearTimeout(winT); };
    let map = null;            // stato della vista della mappa (viewBox, puntatori)

    function fresh() {
      s = A.newGame(ctx.level, (Math.random() * 2147483647) | 0);
      build();
      ctx.changed({ reset: true });
    }
    function restart() {
      s = A.newGame(s.level, s.seed);
      build();
      ctx.changed({ reset: true });
    }

    /* ---------- disegno ---------- */
    function build() {
      clearTimers();
      busy = false;
      won = A.isSolved(s);
      const view = s.view ? `<span class="at-where">${esc(L('at_c_' + s.view))}</span>` : '';
      el.innerHTML = `<div class="at-wrap at-m-${s.mode}">
        <div class="at-bar">
          <span class="at-mode">${icon(s.mode)}<span>${esc(L('at_' + s.mode))}</span></span>
        </div>
        <div class="at-bar at-bar2">${view}<span class="at-track" aria-hidden="true"><span class="at-fill"></span></span><span class="at-count" role="status"></span></div>
        <div class="at-body"></div>
      </div>`;
      const body = el.querySelector('.at-body');
      if (s.q) body.innerHTML = `<div class="at-quiz"><div class="at-big"></div><div class="at-opts"></div></div>`;
      else if (s.left) body.innerHTML = `<div class="at-cols" dir="ltr"><div class="at-col at-L"></div><div class="at-col at-R"></div></div>`;
      else buildMap(body);
      paint();
    }

    function bar() {
      const d = A.done(s), n = A.total(s);
      el.querySelector('.at-fill').style.width = `${Math.round((100 * d) / n)}%`;
      el.querySelector('.at-count').textContent = `${d}/${n}`;
    }

    function paint() {
      bar();
      if (s.q) paintQuiz();
      else if (s.left) paintPairs();
      else paintMap();
      if (won) el.querySelector('.at-wrap').classList.add('solved');
    }

    /* ----- quiz ----- */
    function paintQuiz() {
      const q = A.current(s) || s.q[s.q.length - 1];
      el.querySelector('.at-big').innerHTML = flag(q.a, 'at-flag-big');
      el.querySelector('.at-opts').innerHTML = q.opts.map((i) => {
        const out = !won && s.out.includes(i), ok = won && i === q.a;
        return `<button type="button" class="at-opt${out ? ' out' : ''}${ok ? ' ok' : ''}" data-o="${i}"${out ? ' disabled' : ''}>${esc(name(i))}</button>`;
      }).join('');
      el.querySelector('.at-opts').classList.toggle('c1', q.opts.some((i) => name(i).length > 22));
    }
    function onOpt(btn) {
      if (busy || won) return;
      const i = +btn.dataset.o;
      const r = A.answer(s, i);
      if (r.type === 'invalid') return;
      if (r.type === 'wrong') {
        ctx.sfx.mark();
        btn.classList.add('out', 'shake'); btn.disabled = true;
        ctx.react('oops');
        ctx.changed();
        return;
      }
      btn.classList.add('ok');
      burst(btn);
      ctx.sfx.place();
      ctx.react('happy');
      bar();
      ctx.changed();
      busy = true;
      if (r.solved) { celebrate(); return; }
      later(() => { busy = false; paintQuiz(); retrigger(el.querySelector('.at-big'), 'in'); }, NEXT_MS);
    }

    /* ----- abbinamenti (bandiere ↔ nomi, paesi ↔ capitali) ----- */
    function paintPairs() {
      const caps = s.mode === 'caps';
      const colour = (k) => s.matched.indexOf(k) % 6;
      const item = (side, k) => {
        const m = s.matched.includes(k), sel = s.sel && s.sel.side === side && s.sel.k === k;
        const inner = side === 'L'
          ? (caps ? `${flag(k, 'at-flag-s')}<span class="at-nm">${esc(name(k))}</span>` : flag(k, 'at-flag-m'))
          : `<span class="at-nm">${esc(caps ? cap(k) : name(k))}</span>`;
        return `<button type="button" class="at-it${m ? ' done c' + colour(k) : ''}${sel ? ' sel' : ''}" data-s="${side}" data-k="${k}"${m ? ' disabled' : ''} aria-pressed="${sel}">${inner}</button>`;
      };
      el.querySelector('.at-L').innerHTML = s.left.map((k) => item('L', k)).join('');
      el.querySelector('.at-R').innerHTML = s.right.map((k) => item('R', k)).join('');
    }
    function onItem(btn) {
      if (won) return;
      const side = btn.dataset.s, k = +btn.dataset.k;
      const r = A.pick(s, side, k);
      if (r.type === 'invalid') return;
      if (r.type === 'select') { ctx.sfx.tap(); paintPairs(); return; }
      const find = (sd, kk) => el.querySelector(`.at-it[data-s="${sd}"][data-k="${kk}"]`);
      if (r.type === 'match') {
        paintPairs();
        [find('L', k), find('R', k)].forEach((b) => { retrigger(b, 'pop'); burst(b); });
        ctx.sfx.cupDone();
        ctx.react('happy');
        bar();
        ctx.changed();
        if (r.solved) celebrate();
        return;
      }
      paintPairs();
      ctx.sfx.mark();
      [find('L', r.l), find('R', r.r)].forEach((b) => retrigger(b, 'shake'));
      ctx.react('oops');
      ctx.changed();
    }

    /* ----- mappa ----- */
    function buildMap(body) {
      const M = HH.atlasMap, v = M.views[s.view];
      const sw = (v[2] / 700).toFixed(2);
      body.innerHTML = `<div class="at-ask" aria-live="polite"></div>
        <div class="at-map" style="--ar:${Math.max(0.75, Math.min(1.6, v[2] / v[3])).toFixed(3)}">
          <svg class="at-svg" viewBox="${v.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(L('at_c_' + s.view))}">
            <rect class="at-sea" x="-100" y="-100" width="${M.W + 200}" height="${M.H + 200}"/>
            <g class="at-other" stroke-width="${sw}">${M.other.map((d) => `<path d="${d}"/>`).join('')}</g>
            <g class="at-land" stroke-width="${sw}">${M.paths.map((d, i) => (d ? `<path d="${d}" data-i="${i}"/>` : '')).join('')}</g>
            <g class="at-labels"></g>
          </svg>
          <div class="at-tag" hidden></div>
          <div class="at-zoom"><button type="button" data-z="in" aria-label="${esc(L('at_zoom_in'))}">+</button><button type="button" data-z="out" aria-label="${esc(L('at_zoom_out'))}">−</button><button type="button" data-z="reset" aria-label="${esc(L('at_zoom_reset'))}">⟲</button></div>
        </div>
        ${s.view === 'world' ? `<p class="at-tip">${esc(L('at_zoom_tip'))}</p>` : ''}`;
      map = { vb: v.slice(), home: v.slice(), ptr: new Map(), moved: false, start: null };
      const svg = body.querySelector('.at-svg');
      svg.addEventListener('pointerdown', onDown);
      svg.addEventListener('pointermove', onMove);
      svg.addEventListener('pointerup', onUp);
      svg.addEventListener('pointercancel', onCancel);
      svg.addEventListener('wheel', onWheel, { passive: false });
    }
    const pathEl = (i) => el.querySelector(`.at-land path[data-i="${i}"]`);
    function paintMap() {
      const t = A.current(s);
      const ask = el.querySelector('.at-ask');
      ask.dataset.k = t === null ? '' : t;
      if (t === null) ask.innerHTML = '';
      else ask.innerHTML = s.mode === 'mapflag' ? flag(t, 'at-flag-ask') : `<span class="at-name">${esc(name(t))}</span>`;
      if (t !== null) retrigger(ask, 'in');
      el.querySelectorAll('.at-land path.f, .at-land path.sh').forEach((p) => p.classList.remove('f', 'sh', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5'));
      s.found.forEach((i, k) => { const p = pathEl(i); if (p) p.classList.add(s.shown.includes(i) ? 'sh' : 'f', 'c' + (k % 6)); });
      labels();
    }
    // nomi dei paesi trovati, al centro del loro pezzo principale (dimensione in proporzione allo zoom)
    function labels() {
      const g = el.querySelector('.at-labels');
      if (!g || !map) return;
      const fs = map.vb[2] / 32;
      g.innerHTML = s.found.map((i) => {
        const b = HH.atlasMap.boxes[i];
        return `<text x="${b[4]}" y="${b[5]}" font-size="${fs.toFixed(1)}" stroke-width="${(fs / 5).toFixed(1)}">${esc(name(i))}</text>`;
      }).join('');
    }
    function setVB(vb) {
      const h = map.home, minW = h[2] / 8;
      let [x, y, w, hh] = vb;
      const k = Math.min(1, Math.max(minW / w, w / h[2] > 1 ? h[2] / w : 1));
      if (k !== 1) { const cx = x + w / 2, cy = y + hh / 2; w *= k; hh *= k; x = cx - w / 2; y = cy - hh / 2; }
      // non si esce dalla vista di partenza
      x = Math.max(h[0] - w * 0.1, Math.min(h[0] + h[2] - w * 0.9, x));
      y = Math.max(h[1] - hh * 0.1, Math.min(h[1] + h[3] - hh * 0.9, y));
      map.vb = [x, y, w, hh];
      const svg = el.querySelector('.at-svg');
      svg.setAttribute('viewBox', map.vb.map((n) => n.toFixed(1)).join(' '));
      const sw = (w / 700).toFixed(2);
      el.querySelectorAll('.at-land, .at-other').forEach((g) => g.setAttribute('stroke-width', sw));
      labels();
    }
    function zoomAt(f, px, py) {
      const [x, y, w, h] = map.vb;
      const nw = w * f, nh = h * f;
      setVB([px - (px - x) * f, py - (py - y) * f, nw, nh]);
    }
    // punto dello schermo → coordinate della mappa (tiene conto del riquadro "meet")
    function toMap(cx, cy) {
      const svg = el.querySelector('.at-svg');
      const m = svg.getScreenCTM();
      if (!m) return [map.vb[0], map.vb[1]];
      const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
      return [p.x, p.y];
    }
    function onDown(e) {
      e.preventDefault();
      e.currentTarget.setPointerCapture && e.currentTarget.setPointerCapture(e.pointerId);
      map.ptr.set(e.pointerId, [e.clientX, e.clientY]);
      if (map.ptr.size === 1) { map.moved = false; map.start = [e.clientX, e.clientY]; map.vb0 = map.vb.slice(); map.target = e.target; }
      if (map.ptr.size === 2) { map.moved = true; map.pinch = pinchInfo(); map.vb0 = map.vb.slice(); }
    }
    function pinchInfo() {
      const [a, b] = [...map.ptr.values()];
      return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
    }
    function onMove(e) {
      if (!map.ptr.has(e.pointerId)) return;
      map.ptr.set(e.pointerId, [e.clientX, e.clientY]);
      const svg = el.querySelector('.at-svg'), r = svg.getBoundingClientRect();
      const scale = Math.max(map.vb0[2] / r.width, map.vb0[3] / r.height);
      if (map.ptr.size >= 2 && map.pinch) {
        const p = pinchInfo(), f = map.pinch.d / p.d;
        const [x, y, w, h] = map.vb0;
        const ax = x + (map.pinch.c[0] - r.left - (r.width - w / scale) / 2) * scale, ay = y + (map.pinch.c[1] - r.top - (r.height - h / scale) / 2) * scale;
        const dx = (p.c[0] - map.pinch.c[0]) * scale, dy = (p.c[1] - map.pinch.c[1]) * scale;
        setVB([ax - (ax - x) * f - dx * f, ay - (ay - y) * f - dy * f, w * f, h * f]);
        return;
      }
      const dx = e.clientX - map.start[0], dy = e.clientY - map.start[1];
      if (!map.moved && Math.hypot(dx, dy) < 8) return;
      map.moved = true;
      setVB([map.vb0[0] - dx * scale, map.vb0[1] - dy * scale, map.vb0[2], map.vb0[3]]);
    }
    function onUp(e) {
      if (!map.ptr.has(e.pointerId)) return;
      map.ptr.delete(e.pointerId);
      if (map.ptr.size === 1) { const [p] = [...map.ptr.values()]; map.start = p; map.vb0 = map.vb.slice(); map.pinch = null; return; }
      if (map.ptr.size) return;
      map.pinch = null;
      if (map.moved) return;
      const hit = document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : e.target;
      const p = hit && hit.closest && hit.closest('.at-land path');
      let i = p ? +p.dataset.i : -1;
      // tocco sul mare: vale il paese più vicino se è proprio lì accanto (isole e paesi piccoli)
      if (i < 0) i = nearest(toMap(e.clientX, e.clientY));
      tapCountry(i, e.clientX, e.clientY);
    }
    function onCancel(e) { map.ptr.delete(e.pointerId); if (!map.ptr.size) map.pinch = null; }
    function onWheel(e) {
      e.preventDefault();
      const [px, py] = toMap(e.clientX, e.clientY);
      zoomAt(e.deltaY > 0 ? 1.2 : 1 / 1.2, px, py);
    }
    function nearest([x, y]) {
      const B = HH.atlasMap.boxes, R = map.vb[2] * 0.035;
      let best = -1, bd = Infinity;
      for (let i = 0; i < B.length; i++) {
        const b = B[i];
        if (!b) continue;
        // distanza dal riquadro del pezzo principale (0 se dentro)
        const dx = Math.max(b[0] - x, 0, x - b[2]), dy = Math.max(b[1] - y, 0, y - b[3]);
        const d = Math.hypot(dx, dy);
        if (d < R && d < bd && (b[2] - b[0]) * (b[3] - b[1]) < (R * 4) ** 2) { bd = d; best = i; }
      }
      return best;
    }
    function tapCountry(i, cx, cy) {
      if (won || busy) return;
      const r = A.tapMap(s, i);
      if (r.type === 'invalid') { if (i >= 0) tag(name(i), cx, cy, 'ok'); return; }
      if (r.type === 'hit') {
        ctx.sfx.place();
        ctx.react('happy');
        paintMap();
        const p = pathEl(i);
        if (p) retrigger(p, 'pop');
        tag(name(i), cx, cy, 'ok');
        bar();
        ctx.changed();
        if (r.solved) celebrate();
        return;
      }
      ctx.sfx.mark();
      ctx.react('oops');
      if (i >= 0) { const p = pathEl(i); if (p) retrigger(p, 'bad'); }
      tag(i >= 0 ? L('at_wrong').replace('{c}', name(i)) : L('at_sea'), cx, cy, 'bad');
      retrigger(el.querySelector('.at-ask'), 'shake');
      if (r.type === 'reveal') {
        // Hari mostra dov'era: la mappa torna intera e il paese lampeggia
        busy = true;
        setVB(map.home);
        const p = pathEl(r.t);
        later(() => {
          if (p) retrigger(p, 'blink');
          const b = HH.atlasMap.boxes[r.t];
          tagAt(L('at_reveal') + ' ' + name(r.t), b[4], b[5], 'reveal');
          ctx.sfx.lightOn();
        }, 300);
        later(() => { busy = false; paintMap(); bar(); if (r.solved) celebrate(); }, 1500);
      }
      ctx.changed();
    }
    // fumetto con il nome del paese toccato, vicino al dito
    function tag(text, cx, cy, kind) {
      const t = el.querySelector('.at-tag'), box = el.querySelector('.at-map').getBoundingClientRect();
      if (!t) return;
      t.textContent = text;
      t.className = 'at-tag ' + kind;
      t.hidden = false;
      const half = Math.min(box.width / 2, t.offsetWidth / 2 + 6);       // il fumetto resta dentro la mappa
      t.style.left = `${Math.max(half, Math.min(box.width - half, cx - box.left))}px`;
      t.style.top = `${Math.max(40, cy - box.top - 18)}px`;
      retrigger(t, 'in');
      clearTimeout(map.tagT);
      map.tagT = later(() => { t.hidden = true; }, 1400);
    }
    function tagAt(text, x, y, kind) {
      const svg = el.querySelector('.at-svg'), m = svg.getScreenCTM();
      if (!m) return;
      const p = new DOMPoint(x, y).matrixTransform(m);
      tag(text, p.x, p.y, kind);
    }

    /* ---------- effetti ---------- */
    function retrigger(n, cls) { if (!n) return; n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); }
    const BURST = ['heart', 'star', 'heart', 'star', 'heart', 'star'];
    const ICON = {
      heart: '<svg viewBox="0 0 20 20"><path d="M10 17C2 11 2 6 5.5 4.5C8 3.5 10 6 10 6C10 6 12 3.5 14.5 4.5C18 6 18 11 10 17Z" fill="var(--at-heart)" stroke="var(--at-line)" stroke-width="1.2"/></svg>',
      star: '<svg viewBox="0 0 20 20"><path d="M10 1.5L12.6 7L18.5 7.6L14 11.6L15.3 17.6L10 14.5L4.7 17.6L6 11.6L1.5 7.6L7.4 7Z" fill="var(--at-star)" stroke="var(--at-line)" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    };
    function burst(n) {
      if (!n) return;
      const b = document.createElement('span');
      b.className = 'at-burst';
      b.innerHTML = BURST.map((k, j) => {
        const a = (j / BURST.length) * Math.PI * 2 - Math.PI / 2 + (Math.random() - .5) * .5, d = 26 + Math.random() * 16;
        return `<i style="--k:${j};--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px">${ICON[k]}</i>`;
      }).join('');
      n.appendChild(b);
      later(() => b.remove(), 1300);
    }
    function celebrate() {
      won = true;
      ctx.sfx.cupDone();
      later(() => el.querySelector('.at-wrap') && el.querySelector('.at-wrap').classList.add('solved'), 400);
      winT = setTimeout(() => { if (el.isConnected) ctx.win(); }, 1400);
    }

    /* ---------- input ---------- */
    el.onclick = (e) => {
      const o = e.target.closest('.at-opt');
      if (o && !o.disabled) { onOpt(o); return; }
      const it = e.target.closest('.at-it');
      if (it && !it.disabled) { onItem(it); return; }
      const z = e.target.closest('[data-z]');
      if (z && map) {
        const [x, y, w, h] = map.vb;
        if (z.dataset.z === 'reset') setVB(map.home);
        else zoomAt(z.dataset.z === 'in' ? 1 / 1.5 : 1.5, x + w / 2, y + h / 2);
      }
    };
    // la lingua cambia mentre si gioca: nomi e capitali si ridisegnano
    live = () => { if (el.isConnected && s) paint(); };

    if (saved && A.validate(saved)) {
      s = saved;
      if (s.sel) s.sel = null;
      build();
    } else fresh();

    return {
      fresh,
      restart,
      undo() { /* un errore resta un errore: niente annulla */ },
      destroy() { clearTimers(); map = null; live = null; },
      snapshot: () => s,
    };
  }

  HH.games.push({
    id: 'atlas', name: 'Hari Atlas', rules: 'r_atlas', art, create, tutorial,
    rulesEn: 'A trip around the world with Hari! Every level is a different geography game, chosen at random: guess the country from its flag, match flags and names, find countries on the map, match countries and capitals, put flags on the map. Levels get harder: less known countries, whole continents, then the whole world.',
    rate: (s) => HH.atlas.rate(s),
    parTime: (s) => HH.atlas.parTime(s),
    solved: (s) => HH.atlas.isSolved(s),
    progress: (s) => HH.atlas.progress(s),
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
