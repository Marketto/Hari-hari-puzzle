/* Hari Mahjong — interfaccia.
 * Tessere come <button> posizionati in assoluto su un tavolo di feltro (dir="ltr"), scala adattata allo spazio
 * (contratto fill) con lo zoom per le forme larghe (il tavolo si sposta trascinando). Tocca una tessera libera, poi
 * un'altra uguale: la coppia vola via. Strumenti: tema delle tessere (Classico, una regione italiana o russa, scelto da un
 * elenco per paese — la Russia anche per distretto federale — con ricerca e anteprima, ricordato con HH.store; temi in src/themes, scaricati a richiesta con HH.loadTheme),
 * mostra libere (velo sulle bloccate, ricordato), zoom, suggerimento, rimescola, annulla.
 * Nessuna mossa: avviso con Rimescola e Annulla. Stato (snapshot JSON): vedi mahjong-logic.js.
 * Disegni delle tessere: mahjong-tiles.js + src/themes/*; musica 'mahjong' (variante mediterranea per i temi italiani, russa per quelli russi).
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.games = HH.games || [];

  const label = (k, en) => { const v = HH.i18n && HH.i18n.t ? HH.i18n.t(k) : k; return v && v !== k ? v : en; };
  const EN = {
    mj_hint: 'Hint', mj_shuffle: 'Shuffle', mj_free: 'Free tiles', mj_theme: 'Tiles', mj_th_classic: 'Classic', mj_th_sicily: 'Sicilian',
    mj_zoom: 'Zoom', mj_tile: 'Tile', mj_pairs: 'Pairs left', mj_blocked: 'This tile is blocked: it needs a free left or right side, with nothing on top.',
    mj_nomoves: 'No pairs left to take! Shuffle the tiles or undo a move.', mj_noshuffle: "Shuffling can't help here: undo a move.",
    mj_l_mochi: 'Mochi', mj_l_heart: 'Heart', mj_l_berry: 'Strawberry', mj_l_pyramid: 'Pyramid', mj_l_hari: 'Hari', mj_l_etna: 'Etna',
    mj_l_trinacria: 'Trinacria', mj_l_turtle: 'Turtle', undo: 'Undo',
    th_search: 'Search', th_close: 'Close', th_none: 'Nothing found', th_offline: 'This theme is not available offline yet', th_c_it: 'Italy', th_c_ru: 'Russia', th_disputed: 'disputed',
  };
  const L = (k) => label(k, EN[k] || k);
  const ART = () => HH.mahjongArt;
  // temi delle tessere: 'classic', 'sicily' (chiavi storiche, salvate in mj:theme) e i temi regionali per id ('it-lazio'…)
  const TT = () => HH.mahjongTiles.THEMES;
  const theme = () => { const t = HH.store ? HH.store.get('mj:theme', 'classic') : 'classic'; return TT()[t] ? t : 'classic'; };
  const themeId = (th) => TT()[th].theme;
  const info = (th) => (HH.THEME_INFO || {})[themeId(th)] || {};
  const nameKey = (th) => (th === 'classic' ? 'mj_th_classic' : info(th).name);
  // il tema è pronto? (i temi regionali si scaricano a richiesta con HH.loadTheme, src/themes/index.js)
  const ready = (th) => !!(HH.themes && HH.themes[themeId(th)] && HH.mahjongArt[th]);
  const loadTheme = (th) => (ready(th) ? Promise.resolve() : HH.loadTheme ? HH.loadTheme(themeId(th)) : Promise.reject(new Error('no loader')));
  const faceSvg = (th, f) => `<svg viewBox="0 0 60 80" aria-hidden="true">${ART()[ready(th) ? th : 'classic'].face(f)}</svg>`;
  // musica: variante russa (minore, balalajka) per i temi russi, mediterranea per gli altri temi regionali
  const music = (th) => { if (HH.music && HH.music.variant) HH.music.variant('mahjong', !th || th === 'classic' ? null : info(th).country === 'ru' ? 'mahjongRussia' : 'mahjongSicily'); };
  // ricerca senza accenti né maiuscole ("Valle d'Aosta" ← "valle aosta")
  const norm = (x) => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  /* ---------- icone (24×24, currentColor) ---------- */
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICON = {
    bulb: ic('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'),
    shuffle: ic('<path d="M3 7h3.5c2.5 0 3.7 1.2 5 3.5l1 1.8c1.3 2.3 2.5 3.7 5 3.7H21"/><path d="M18 13l3 3-3 3"/><path d="M3 17h3.5c1.6 0 2.6-.6 3.5-1.6M14 8.6c.9-1 1.9-1.6 3.5-1.6H21"/><path d="M18 4l3 3-3 3"/>'),
    undo: ic('<path d="M9 7H5V3"/><path d="M5.6 7A8 8 0 1 1 4 13"/>'),
    eye: ic('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    zoom: ic('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/>'),
  };

  /* ---------- illustrazione della card (120×90) e tutorial ---------- */
  const tile = (x, y, w, f, th = 'classic', cls = '') => {
    const h = w * 4 / 3, d = w * 0.1;
    return `<g class="mj-a-t ${cls}"><rect x="${x + d}" y="${y + d}" width="${w}" height="${h}" rx="${w * .14}" fill="var(--mj-edge-2)"/>
      <rect x="${x + d / 2}" y="${y + d / 2}" width="${w}" height="${h}" rx="${w * .14}" fill="var(--mj-edge)"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * .14}" fill="var(--mj-face)" stroke="var(--mj-line)" stroke-width="1"/>
      ${f == null ? '' : `<svg x="${x + w * .05}" y="${y + h * .04}" width="${w * .9}" height="${h * .92}" viewBox="0 0 60 80">${ART()[ready(th) ? th : 'classic'].face(f)}</svg>`}</g>`;
  };
  const art = () => `<svg viewBox="0 0 120 90" class="mj-art" aria-hidden="true">
    ${tile(14, 30, 30, 9)}${tile(44, 30, 30, 31, 'classic', 'mj-a-up')}${tile(74, 30, 30, 27)}
    ${tile(29, 12, 30, 31, 'classic', 'mj-a-up2')}${tile(59, 12, 30, 0)}</svg>`;
  const tutorial = [
    { key: 'tu_mahjong_1', en: 'Tap a free tile, then another one with the same picture: the pair flies away!',
      art: () => `<svg viewBox="0 0 120 90" class="mj-tu" aria-hidden="true">${tile(10, 24, 28, 4)}<g class="mj-tu-go">${tile(46, 24, 28, 31)}</g>${tile(82, 24, 28, 22)}
        <g class="mj-tu-go">${tile(46, 2, 28, 31)}</g>${HH.tutHand ? HH.tutHand(62, 50) : ''}</svg>` },
    { key: 'tu_mahjong_2', en: 'A tile is free when nothing is on top of it and its left or right side is open.',
      art: () => `<svg viewBox="0 0 120 90" class="mj-tu" aria-hidden="true">${tile(6, 30, 26, 2)}${tile(32, 30, 26, 12)}${tile(58, 30, 26, 20)}${tile(84, 30, 26, 2)}
        ${tile(45, 18, 26, 27)}<g class="mj-tu-blink"><circle cx="19" cy="22" r="6" fill="var(--mj-fill)"/><path d="M16 22l2 2 4-4" fill="none" stroke="var(--mj-paper)" stroke-width="2"/>
        <circle cx="97" cy="22" r="6" fill="var(--mj-fill)"/><path d="M94 22l2 2 4-4" fill="none" stroke="var(--mj-paper)" stroke-width="2"/></g></svg>` },
    { key: 'tu_mahjong_3', en: 'Flowers go with any flower and seasons with any season: look for the same frame.',
      art: () => `<svg viewBox="0 0 120 90" class="mj-tu" aria-hidden="true">${tile(8, 22, 26, 34)}${tile(36, 22, 26, 36)}<path d="M60 47h4" stroke="var(--mj-text)" stroke-width="2"/>${tile(66, 22, 26, 38)}${tile(94, 22, 22, 41)}</svg>` },
    { key: 'tu_mahjong_4', en: 'Stuck? The bulb shows a pair, Shuffle mixes the tiles and Undo goes back. Change the tile theme with the tile button!',
      art: () => `<svg viewBox="0 0 120 90" class="mj-tu" aria-hidden="true">${tile(12, 20, 28, 31)}<path d="M48 48h22M62 41l8 7-8 7" fill="none" stroke="var(--mj-text)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${tile(80, 20, 28, 31, 'sicily')}</svg>` },
  ];
  tutorial.forEach((t) => { const f = t.art; Object.defineProperty(t, 'art', { get: f, enumerable: true }); });

  /* ---------- gioco ---------- */
  function create(el, ctx, saved) {
    const M = HH.mahjong;
    let s, g, th = theme(), stage, board, tiles = [], fillEl, countEl, msgEl, toastEl, zoom = false, hintPair = null, won = false, busy = false;
    let freeOn = HH.store ? HH.store.get('mj:free', true) !== false : true;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
    const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };
    let alive = true;
    music(th);
    // tema siciliano non ancora scaricato: si gioca col Classico finché arriva (offline e mai scaricato: resta il Classico)
    function ensureTheme() {
      if (ready(th)) return;
      const want = th;
      loadTheme(want).then(() => { if (alive && th === want && s) { paintFaces(); themeBtn(); sync(); } })
        .catch(() => { if (alive && th === want) { th = 'classic'; music(th); if (s) { paintFaces(); themeBtn(); sync(); pickPrev(); toast(L('th_offline')); } } });
    }

    function fresh() {
      s = M.newGame(ctx.level, (Math.random() * 2147483647) | 0);
      build();
      ctx.changed({ reset: true });
    }
    function restart() {
      s = M.newGame(s.level, s.seed);
      build();
      ctx.changed({ reset: true });
    }

    function build() {
      clearTimers();
      g = M.geometry(s.layout);
      won = M.isWon(s); hintPair = null; busy = false;
      const tb = (act, icon, key, extra = '') => `<button type="button" class="mj-b" data-act="${act}" ${extra}>${icon}<span>${L(key)}</span></button>`;
      el.innerHTML = `<div class="mj-wrap${freeOn ? ' mj-free-on' : ''}">
        <div class="mj-bar"><span class="mj-name">${L(g.name)}</span><span class="mj-track" aria-hidden="true"><span class="mj-fill"></span></span>
          <span class="mj-count" role="status" aria-label="${L('mj_pairs')}"></span></div>
        <div class="mj-stage"><div class="mj-pad"><div class="mj-board" dir="ltr">${g.pos.map((p, i) => `<button type="button" class="mj-t" data-i="${i}"></button>`).join('')}</div></div></div>
        <div class="mj-tools">
          <button type="button" class="mj-b" data-act="theme"><i class="mj-mini"></i><span></span></button>
          ${tb('free', ICON.eye, 'mj_free', `aria-pressed="${freeOn}"`)}
          ${tb('zoom', ICON.zoom, 'mj_zoom', 'aria-pressed="false"')}
          ${tb('hint', ICON.bulb, 'mj_hint')}
          ${tb('shuffle', ICON.shuffle, 'mj_shuffle')}
          ${tb('undo', ICON.undo, 'undo')}
        </div>
        <div class="mj-msg" role="alert" hidden></div>
      </div>`;
      stage = el.querySelector('.mj-stage');
      board = el.querySelector('.mj-board');
      tiles = [...board.children];
      fillEl = el.querySelector('.mj-fill');
      countEl = el.querySelector('.mj-count');
      msgEl = el.querySelector('.mj-msg');
      stage.classList.toggle('zoom', zoom);
      el.querySelector('[data-act="zoom"]').setAttribute('aria-pressed', String(zoom));
      paintFaces(); themeBtn(); layout(); sync();
      if (!won && M.isStuck(s)) later(stuck, 300);
    }
    function paintFaces() { tiles.forEach((b, i) => { b.innerHTML = faceSvg(th, s.faces[i]); }); }
    function themeBtn() {
      const b = el.querySelector('[data-act="theme"]');
      if (!b) return;
      b.querySelector('.mj-mini').innerHTML = faceSvg(th, th === 'sicily' ? 32 : 31);
      b.querySelector('span').textContent = L(nameKey(th));
      b.setAttribute('aria-label', `${L('mj_theme')}: ${L(nameKey(th))}`);
      b.setAttribute('aria-haspopup', 'dialog');
    }

    /* scala: la tessera più grande per cui tutta la forma (con il rilievo degli strati) entra nel tavolo;
     * con lo zoom almeno 1,7 volte (min 46 px) e il tavolo si sposta trascinando */
    function layout() {
      if (!stage) return;
      const r = stage.getBoundingClientRect();
      const pad = 10, dz = 0.12, cw = g.w / 2, ch = g.h / 2, lift = (g.depth - 1) * dz + 0.12;
      const aw = Math.max(60, r.width - 2 * pad), ah = Math.max(60, r.height - 2 * pad);
      let tw = Math.min(aw / (cw + lift), ah / (ch * 4 / 3 + lift), 92);
      if (zoom) tw = Math.max(tw * 1.7, 46);
      tw = Math.max(14, Math.floor(tw));
      const th2 = Math.round(tw * 4 / 3), off = (g.depth - 1) * dz * tw;
      board.style.width = `${Math.ceil(cw * tw + off + tw * 0.12)}px`;
      board.style.height = `${Math.ceil(ch * th2 + off + tw * 0.12)}px`;
      board.style.setProperty('--tw', `${tw}px`); board.style.setProperty('--th', `${th2}px`);
      board.style.setProperty('--d1', `${(tw * .04).toFixed(1)}px`); board.style.setProperty('--d2', `${(tw * .07).toFixed(1)}px`); board.style.setProperty('--d3', `${(tw * .1).toFixed(1)}px`);
      g.pos.forEach(([x, y, z], i) => {
        const b = tiles[i];
        b.style.left = `${(x / 2) * tw - z * dz * tw + off}px`;
        b.style.top = `${(y / 2) * th2 - z * dz * tw + off}px`;
        b.style.zIndex = i + 1;
      });
    }
    let ro = null;
    if (G.ResizeObserver) ro = new G.ResizeObserver(() => { if (!el.isConnected) { ro.disconnect(); return; } if (s) layout(); });
    const watch = () => { if (ro && stage) { ro.disconnect(); ro.observe(stage); } };
    const onResize = () => { if (!el.isConnected) { G.removeEventListener('resize', onResize); return; } if (s) layout(); };
    G.addEventListener('resize', onResize);

    // classi di ogni tessera (tolta, bloccata, selezionata, suggerita) + barra
    function sync() {
      const free = new Set(M.freeTiles(s));
      tiles.forEach((b, i) => {
        const gone = !!s.gone[i];
        if (gone && !b.classList.contains('out')) b.classList.add('gone');
        if (!gone) b.classList.remove('gone', 'out');
        b.classList.toggle('blk', !gone && !free.has(i));
        b.classList.toggle('sel', s.sel === i);
        b.classList.toggle('hint', !!hintPair && hintPair.includes(i));
        b.tabIndex = gone ? -1 : 0;
        b.setAttribute('aria-label', `${L('mj_tile')} ${ART()[th].label(s.faces[i])}`.trim());
        b.setAttribute('aria-pressed', String(s.sel === i));
        b.setAttribute('aria-disabled', String(!free.has(i)));
      });
      const got = M.progress(s) * s.gone.length / 2, all = s.gone.length / 2;
      fillEl.style.width = `${Math.round((100 * got) / all)}%`;
      countEl.textContent = `${all - got}`;
      el.querySelector('[data-act="undo"]').disabled = !s.hist.length || won;
      el.querySelector('[data-act="hint"]').disabled = won;
      el.querySelector('[data-act="shuffle"]').disabled = won;
      board.classList.toggle('won', won);
    }
    function retrigger(b, cls) { b.classList.remove(cls); void b.offsetWidth; b.classList.add(cls); }
    function toast(text) {
      if (toastEl) toastEl.remove();
      toastEl = document.createElement('div');
      toastEl.className = 'mj-toast'; toastEl.setAttribute('role', 'status'); toastEl.textContent = text;
      el.querySelector('.mj-wrap').appendChild(toastEl);
      const t = toastEl;
      later(() => t.remove(), 2600);
    }
    function burst(b) {
      const r = b.getBoundingClientRect(), rb = board.getBoundingClientRect();
      const x = r.left - rb.left + r.width / 2, y = r.top - rb.top + r.height / 3;
      const e = document.createElement('span');
      e.className = 'mj-burst'; e.style.left = `${x}px`; e.style.top = `${y}px`;
      e.innerHTML = [0, 1, 2, 3, 4].map((k) => {
        const a = (k / 5) * Math.PI * 2 - Math.PI / 2, d = 22 + Math.random() * 12;
        return `<i style="--k:${k};--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px;--r:${Math.round(Math.random() * 80 - 40)}deg"><svg viewBox="0 0 20 20"><path d="M10 1.5L12.6 7L18.5 7.6L14 11.6L15.3 17.6L10 14.5L4.7 17.6L6 11.6L1.5 7.6L7.4 7Z" fill="var(--mj-yellow)" stroke="var(--mj-ink)" stroke-width="1.2" stroke-linejoin="round"/></svg></i>`;
      }).join('');
      board.appendChild(e);
      later(() => e.remove(), 1100);
    }
    function hideMsg() { msgEl.hidden = true; msgEl.innerHTML = ''; }
    function stuck() {
      if (won || !M.isStuck(s)) return;
      msgEl.innerHTML = `<p style="margin:0">${L('mj_nomoves')}</p><div class="mj-row">
        <button type="button" class="mj-b" data-act="shuffle">${ICON.shuffle}<span>${L('mj_shuffle')}</span></button>
        <button type="button" class="mj-b" data-act="undo">${ICON.undo}<span>${L('undo')}</span></button></div>`;
      msgEl.hidden = false;
      ctx.react('oops');
    }

    /* ---------- mosse ---------- */
    function tap(i) {
      if (won || busy) return;
      const r = M.tap(s, i);
      if (r.type === 'invalid') return;
      if (r.type === 'blocked') {
        retrigger(tiles[i], 'no');
        sfx('mjNo', 'mark');
        toast(L('mj_blocked'));
        return;
      }
      hintPair = null;
      if (r.type === 'select' || r.type === 'switch') { sfx('mjClack', 'tap'); sync(); ctx.changed(); return; }
      if (r.type === 'deselect') { sfx('tap'); sync(); ctx.changed(); return; }
      // coppia: volano via
      hideMsg();
      [r.a, r.b].forEach((j) => { tiles[j].classList.remove('sel', 'hint'); retrigger(tiles[j], 'out'); burst(tiles[j]); });
      later(() => [r.a, r.b].forEach((j) => { if (s.gone[j]) tiles[j].classList.add('gone'); }), 480);
      sfx('mjPair', 'place');
      ctx.react('happy');
      sync();
      ctx.changed();
      if (r.won) { won = true; sync(); later(() => board.classList.add('won'), 400); later(ctx.win, 1300); return; }
      if (r.stuck) later(stuck, 650);
    }
    function sfx(name, alt) { const f = ctx.sfx[name] || (alt && ctx.sfx[alt]); if (f) f(); }
    function undo() {
      if (won) return;
      const r = M.undo(s);
      if (!r) return;
      hideMsg(); hintPair = null;
      if (r.type === 'pair') [r.a, r.b].forEach((j) => { tiles[j].classList.remove('gone', 'out'); retrigger(tiles[j], 'back'); });
      else paintFaces();
      sfx('mjClack', 'tap');
      sync();
      ctx.changed();
    }
    function doShuffle() {
      if (won || busy) return;
      hideMsg(); hintPair = null;
      if (!M.shuffle(s)) { toast(L('mj_noshuffle')); sfx('bad'); ctx.react('oops'); return; }
      busy = true;
      let k = 0;
      tiles.forEach((b, i) => { if (!s.gone[i]) { b.style.setProperty('--k', k++); retrigger(b, 'mix'); } });
      sfx('mjShuffle', 'pour');
      later(() => { paintFaces(); }, 250);
      later(() => { busy = false; tiles.forEach((b) => b.classList.remove('mix')); if (M.isStuck(s)) stuck(); }, 520 + k * 6);
      sync();
      ctx.changed();
    }
    function doHint() {
      if (won) return;
      const h = M.hint(s);
      if (!h) { stuck(); return; }
      s.hints++;
      hintPair = h.pair;
      sfx('blip');
      sync();
      // nello zoom la coppia suggerita viene portata in vista
      if (zoom) tiles[h.pair[0]].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      ctx.changed();
    }
    function setTheme(next) {
      if (!TT()[next] || next === th) return;
      th = next;
      if (HH.store) HH.store.set('mj:theme', th);
      music(th);
      if (HH.music && HH.music.current && /^mahjong/.test(HH.music.current())) HH.music.play('mahjong', M.progress(s));
      paintFaces(); themeBtn(); sync();
      ensureTheme();
      sfx('mjShuffle', 'blip');
    }

    /* ---------- scelta del tema: elenco per paese (Classico, poi Italia in ordine alfabetico localizzato), ricerca,
     * anteprima delle tessere. Un tema non ancora scaricato mostra la sua iniziale finché non lo si sceglie (niente
     * download di tutti i temi solo per l'anteprima). ---------- */
    let pick = null;
    const PREV = [31, 32, 33, 34, 38, 0];
    function pickTiles(t, n) {
      if (!ready(t)) return `<i class="mj-pk-t mj-pk-ph" aria-hidden="true">${L(nameKey(t)).charAt(0)}</i>`;
      return PREV.slice(0, n).map((f) => `<i class="mj-pk-t">${faceSvg(t, f)}</i>`).join('');
    }
    function pickRow(t) {
      const d = info(t).deck, dis = info(t).disputed ? ` · ${L('th_disputed')}` : '';
      return `<button type="button" class="mj-pk-o" role="option" data-th="${t}"${info(t).district ? ` data-d="${info(t).district}"` : ''} aria-selected="${t === th}">
        <span class="mj-pk-ts">${pickTiles(t, 3)}</span><span class="mj-pk-n"><b>${L(nameKey(t))}</b>${d ? `<small>${L('th_d_' + d)}${dis}</small>` : ''}</span></button>`;
    }
    function openPicker() {
      if (pick) return;
      const keys = Object.keys(TT()).filter((k) => k !== 'classic');
      const coll = typeof Intl !== 'undefined' && Intl.Collator ? new Intl.Collator((HH.i18n && HH.i18n.code) || 'en') : null;
      const byName = (a, b) => (coll ? coll.compare(L(nameKey(a)), L(nameKey(b))) : L(nameKey(a)) < L(nameKey(b)) ? -1 : 1);
      const byCountry = (HH.COUNTRIES || []).map((c) => [c, keys.filter((k) => info(k).country === c.id).sort(byName)]);
      // paesi divisi in distretti (Russia: distretti federali, poi il gruppo a parte della Crimea contesa)
      const rows = (c, ks) => (HH.DISTRICTS && HH.DISTRICTS[c.id]
        ? HH.DISTRICTS[c.id].map((d) => `<div class="mj-pk-d" data-c="${c.id}" data-d="${d.id}">${L(d.name)}</div>${ks.filter((k) => info(k).district === d.id).map(pickRow).join('')}`).join('')
        : ks.map(pickRow).join(''));
      pick = document.createElement('div');
      pick.className = 'mj-pick';
      pick.setAttribute('role', 'dialog'); pick.setAttribute('aria-modal', 'true'); pick.setAttribute('aria-label', L('mj_theme'));
      pick.innerHTML = `<div class="mj-pk-box">
        <div class="mj-pk-head"><b>${L('mj_theme')}</b><button type="button" class="mj-b mj-pk-x" data-pk="close" aria-label="${L('th_close')}">✕</button></div>
        <div class="mj-pk-prev" aria-hidden="true"></div>
        ${keys.length > 8 ? `<input type="search" class="mj-pk-q" placeholder="${L('th_search')}" aria-label="${L('th_search')}" autocomplete="off">` : ''}
        <div class="mj-pk-list" role="listbox" aria-label="${L('mj_theme')}">${pickRow('classic')}
          ${byCountry.map(([c, ks]) => `<div class="mj-pk-c" data-c="${c.id}">${L(c.name)}</div>${rows(c, ks)}`).join('')}
          <p class="mj-pk-none" hidden>${L('th_none')}</p></div></div>`;
      el.querySelector('.mj-wrap').appendChild(pick);
      pickPrev();
      const sel = pick.querySelector('[aria-selected="true"]');
      if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
      const q = pick.querySelector('.mj-pk-q');
      if (q) q.oninput = () => filter(q.value);
      pick.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); closePicker(); } };
      pick.onclick = (e) => {
        e.stopPropagation();
        if (e.target === pick || e.target.closest('[data-pk="close"]')) { closePicker(); return; }
        const o = e.target.closest('.mj-pk-o');
        if (o) choose(o.dataset.th);
      };
      (pick.querySelector('[aria-selected="true"]') || pick.querySelector('.mj-pk-o')).focus({ preventScroll: true });
      sfx('tap');
    }
    function pickPrev() {
      if (!pick) return;
      pick.querySelector('.mj-pk-prev').innerHTML = `${PREV.map((f) => `<i class="mj-pk-t">${faceSvg(th, f)}</i>`).join('')}<span>${L(nameKey(th))}</span>`;
      pick.querySelectorAll('.mj-pk-o').forEach((o) => {
        o.setAttribute('aria-selected', String(o.dataset.th === th));
        const ts = o.querySelector('.mj-pk-ts');
        if (ready(o.dataset.th) && ts.querySelector('.mj-pk-ph')) ts.innerHTML = pickTiles(o.dataset.th, 3);
      });
    }
    function filter(v) {
      const w = norm(v);
      let any = false;
      pick.querySelectorAll('.mj-pk-o').forEach((o) => {
        const t = o.dataset.th, i = info(t), hay = norm(`${L(nameKey(t))} ${i.deck ? L('th_d_' + i.deck) : ''} ${i.district ? L('th_fd_' + i.district) : ''} ${i.country ? L('th_c_' + i.country) : ''} ${themeId(t)}`);
        o.hidden = !!w && !hay.includes(w);
        any = any || !o.hidden;
      });
      pick.querySelectorAll('.mj-pk-c').forEach((c) => { c.hidden = !!w && !pick.querySelector(`.mj-pk-o:not([hidden])[data-th^="${c.dataset.c}-"]`); });
      pick.querySelectorAll('.mj-pk-d').forEach((c) => { c.hidden = !!w && !pick.querySelector(`.mj-pk-o:not([hidden])[data-d="${c.dataset.d}"]`); });
      pick.querySelector('.mj-pk-none').hidden = any;
    }
    function choose(t) {
      if (t === th) { closePicker(); return; }
      setTheme(t);
      pickPrev();
      if (ready(t)) return;
      const o = pick && pick.querySelector(`.mj-pk-o[data-th="${t}"]`);
      if (o) o.classList.add('loading');
      loadTheme(t).then(() => { if (o) o.classList.remove('loading'); pickPrev(); })
        .catch(() => { if (o) o.classList.remove('loading'); pickPrev(); });
    }
    function closePicker() {
      if (!pick) return;
      pick.remove(); pick = null;
      const b = el.querySelector('[data-act="theme"]');
      if (b) b.focus({ preventScroll: true });
    }

    /* ---------- input ---------- */
    el.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || !el.contains(b)) return;
      if (b.classList.contains('mj-t')) { tap(+b.dataset.i); return; }
      const act = b.dataset.act;
      if (act === 'hint') doHint();
      else if (act === 'shuffle') doShuffle();
      else if (act === 'undo') undo();
      else if (act === 'theme') openPicker();
      else if (act === 'free') {
        freeOn = !freeOn;
        if (HH.store) HH.store.set('mj:free', freeOn);
        b.setAttribute('aria-pressed', String(freeOn));
        el.querySelector('.mj-wrap').classList.toggle('mj-free-on', freeOn);
        sfx('tap');
      } else if (act === 'zoom') {
        zoom = !zoom;
        b.setAttribute('aria-pressed', String(zoom));
        stage.classList.toggle('zoom', zoom);
        layout();
        // centra la vista sul tavolo ingrandito
        if (zoom) { stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2; stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2; }
        sfx('tap');
      }
    };

    // aggancio per le prove nel browser (tools/mahjong-e2e.mjs): stato, posizione a schermo di una tessera, stato forzato
    el._mahjong = {
      state: () => s, theme: () => th, pick: (t) => choose(t), picker: () => !!pick,
      at: (i) => { const r = tiles[i].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
      set: (o) => { if (M.validate(o)) { s = o; build(); ctx.changed(); } },
    };
    if (saved && M.validate(saved)) { s = saved; build(); } else fresh();
    watch();
    // si scarica solo il tema scelto (va nella cache offline quando arriva): gli altri quando li si sceglie
    ensureTheme();
    // il riquadro a schermo intero si misura dopo il primo disegno
    later(layout, 60);

    return {
      fresh: () => { fresh(); watch(); },
      restart: () => { restart(); watch(); },
      undo,
      snapshot: () => s,
      pause() { /* nessun tempo interno da fermare: il cronometro è dell'app */ },
      resume() { if (s) layout(); },
      destroy() { alive = false; closePicker(); clearTimers(); if (ro) ro.disconnect(); G.removeEventListener('resize', onResize); music(null); },
    };
  }

  HH.games.push({
    id: 'mahjong', name: 'Hari Mahjong', rules: 'r_mahjong', art, create, tutorial, fill: true,
    rulesEn: 'Solitaire mahjong: tiles are stacked in layers. Take away pairs of identical tiles, but only free ones: nothing on top and an open left or right side. Flowers go with any flower, seasons with any season. Clear the whole shape! Choose classic tiles or a region of Italy or Russia.',
    rate: (s) => HH.mahjong.rate(s),
    parTime: (s) => HH.mahjong.parTime(s),
    solved: (s) => HH.mahjong.isWon(s),
    progress: (s) => HH.mahjong.progress(s),
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
