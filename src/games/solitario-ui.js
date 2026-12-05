/* Hari Solitario — interfaccia (un posto solo: non usa il tavolo a turni di cards-table.js, ma ne riprende i disegni
 * delle carte, i token cd-, il foglio delle opzioni e la scelta del mazzo condivisa HH.cardDecks).
 * Regole e solver: solitario-logic.js, docs/games/solitario.md.
 *
 * Klondike: in alto il mazzo, gli scarti e le 4 fondazioni; sotto le 7 colonne (carte coperte strette, scoperte larghe,
 * si stringono se la colonna è lunga). Piramide: la piramide in alto, sotto mazzo, scarti e giri rimasti.
 * Gioco touch-first: TRASCINA una carta (o una scala) dove vuoi; TOCCA una carta per la mossa automatica (in fondazione
 * se si può, altrimenti sulla colonna migliore; nella piramide: tocca due carte che fanno 11, o una sola se la sua
 * compagna libera è una sola); tocca il mazzo per girare una carta.
 * Aiuti: Annulla (pulsante del gioco), Suggerimento (prima mossa di una soluzione trovata dal solver da qui), In
 * fondazione (tutte le mosse sicure), fine automatica quando tutte le carte sono scoperte.
 * Salvataggio: { v, game, variant, seed, solvable, start, hist: [mosse], moves, hints, undos, t, won } (stato attuale =
 * start + hist rigiocate). Fragoline dal tempo e dagli aiuti usati (rate).
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.games = HH.games || [];
  const label = (k, en) => { const v = HH.i18n && HH.i18n.t ? HH.i18n.t(k) : k; return v && v !== k ? v : en; };
  const EN = {
    so_klondike: 'Klondike', so_klondike_i: '7 columns, down by one with a different suit, foundations Ace to King',
    so_piramide: 'Pyramid of 11', so_piramide_i: 'remove pairs of free cards that add up to 11, 3 rounds of the deck',
    so_game: 'Game', so_solvable: 'Only winnable deals', so_solvable_i: 'a solver checks that every new deal can be won',
    so_hint: 'Hint', so_auto: 'To the foundations', so_new: 'New deal', so_pick: 'Drag a card where you want it, or tap it for the best move.',
    so_pick_p: 'Tap two free cards that add up to 11 (ace + king, 2 + knight, 3 + jack, 4 + 7, 5 + 6).', so_draw: 'Turn a card from the deck.',
    so_try: 'Try this move!', so_stuck: 'No solution from here: try undoing a few moves.', so_none: 'No more moves: undo or start a new deal.',
    so_rounds: 'Deck rounds left: {n}', so_need: 'Needs a card that makes 11 with it.', so_cant: "That card can't go there.",
    so_unsure: 'Shuffled at random: it may not be winnable.',
    tu_solitario_1: 'Klondike: build the four foundations from Ace to King, one per suit. Turn the deck one card at a time, as often as you like.',
    tu_solitario_2: 'In the columns go down by one with a different suit: a 6 of cups on a 7 of coins. Only a King goes in an empty column.',
    tu_solitario_3: 'Pyramid: remove two free cards that add up to 11 (ace + king, 2 + knight, 3 + jack, 4 + 7, 5 + 6). Clear the whole pyramid!',
    tu_solitario_4: 'Drag cards or tap them for the automatic move. Stuck? Use Undo or a Hint. Fewer hints and less time = more strawberries!',
  };
  const L = (k) => label(k, EN[k] || (HH.cardsEN && HH.cardsEN[k]) || k);
  const fmt = (k, o) => L(k).replace(/\{(\w+)\}/g, (_, x) => (o[x] !== undefined ? o[x] : ''));
  const SO = () => HH.solitario;
  const A = () => HH.cardsArt;
  const suitOf = (c) => Math.floor(c / 10), rankOf = (c) => (c % 10) + 1;
  const reduce = () => G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAR = { klondike: 360, piramide: 200 };

  function create(el, ctx, saved) {
    const store = HH.store || { get: (k, d) => d, set() {} };
    let alive = true, paused = false;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); return t; };
    const sfx = (name, alt) => { const f = ctx.sfx && (ctx.sfx[name] || (alt && ctx.sfx[alt])); if (f) try { f(); } catch (e) { /* audio */ } };
    let opts = Object.assign({ variant: 'klondike', solvable: true }, store.get('so:opts', {}) || {});
    if (!SO().VARIANTS.includes(opts.variant)) opts.variant = 'klondike';
    let g = null;            // salvataggio
    let s = null;            // stato attuale
    let sel = null;          // piramide: carta scelta (indice, −1 scarti) · klondike: niente
    let mark = null;         // suggerimento: { keys: [data-k], drop: [data-drop] }
    let msg = '';
    let tick = 0;            // tempo di gioco: ultimo istante contato

    el.innerHTML = `<div class="so-wrap" dir="ltr"><div class="so-board"></div><div class="so-info" aria-live="polite"></div><div class="so-tools"></div><div class="cd-sheet" hidden></div></div>`;
    const wrap = el.querySelector('.so-wrap');
    const $ = (q) => wrap.querySelector(q);
    const Z = { board: $('.so-board'), info: $('.so-info'), tools: $('.so-tools'), sheet: $('.cd-sheet') };
    const decks = HH.cardDecks(wrap, { L, sfx, later, onChange: () => { if (s) render(); if (sheetKind === 'setup') paintSetup(); }, onClose: () => { if (sheetKind === 'setup') paintSetup(); } });
    const deck = () => decks.deck();
    const cardName = (c) => `${A().label(deck(), c, HH.i18n && HH.i18n.code)} ${L('cd_s_' + (deck() ? A().suitOf(deck(), c) : ['denari', 'coppe', 'bastoni', 'spade'][suitOf(c)]))}`;
    const mini = (c) => `<span class="cd-mini" role="img" aria-label="${cardName(c)}">${A().face(deck(), c)}</span>`;

    /* ---------- misura ---------- */
    let W = 360, H = 600, cw = 48;
    function measure() {
      const r = Z.board.getBoundingClientRect();
      if (r.width < 50 || r.height < 50) return false;
      W = r.width; H = r.height;
      cw = s && s.k === 'piramide' ? Math.min((W - 8) / 7.3, H / 6.4, 110) : Math.min((W - 10) / 7.25, H / 4.6, 104);
      cw = Math.max(30, Math.floor(cw));
      wrap.style.setProperty('--sw', cw + 'px');
      return true;
    }
    const chH = () => cw * 4 / 3;

    /* ---------- disegno ---------- */
    const face = (c, x, y, extra = '', cls = '') => `<span class="cd-c so-c ${cls}" data-k="c${c}" data-c="${c}" role="button" tabindex="0" aria-label="${cardName(c)}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" ${extra}>${A().face(deck(), c)}</span>`;
    const backC = (c, x, y, drop = '') => `<span class="cd-c so-c so-down" data-k="c${c}"${drop ? ` data-drop="${drop}"` : ''} aria-hidden="true" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px">${A().back(deck())}</span>`;
    const slot = (x, y, drop, inner = '', extra = '') => `<span class="so-slot" data-drop="${drop}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" ${extra}>${inner}</span>`;
    const hinted = (k) => mark && mark.keys.includes(k) ? ' so-hint' : '';
    function klondikeHTML() {
      const gap = (W - cw * 7) / 8, colX = (i) => gap + i * (cw + gap), top = 4;
      let h = '';
      // mazzo e scarti
      h += slot(colX(0), top, 'stock', s.stock.length ? '' : `<i class="so-re" aria-hidden="true">↻</i>`, `role="button" tabindex="0" aria-label="${L('so_draw')}" data-act="draw"`);
      if (s.stock.length) h += `<span class="cd-c so-c so-down so-stock${hinted('stock')}" data-k="stock" data-act="draw" role="button" tabindex="0" aria-label="${L('so_draw')}" style="left:${colX(0).toFixed(1)}px;top:${top}px">${A().back(deck())}<em>${s.stock.length}</em></span>`;
      h += slot(colX(1), top, 'w');
      const ws = s.waste.slice(-3);
      ws.forEach((c, i) => { const last = i === ws.length - 1; h += face(c, colX(1) + i * cw * 0.16, top, last ? 'data-src="w"' : 'tabindex="-1"', (last ? '' : 'so-under') + hinted('c' + c)); });
      for (let su = 0; su < 4; su++) {
        const x = colX(3 + su), f = s.found[su];
        h += slot(x, top, 'f' + su, `<i class="so-fs" aria-hidden="true">${A().face(deck(), su * 10).replace('<svg', '<svg opacity=".25"')}</i>`, `aria-label="${L('cd_s_' + (deck() ? A().suitOf(deck(), su * 10) : ['denari', 'coppe', 'bastoni', 'spade'][su]))}"`);
        if (f > 1) h += face(su * 10 + f - 2, x, top, 'tabindex="-1"', 'so-under');
        if (f > 0) h += face(su * 10 + f - 1, x, top, `data-src="f${su}"`, hinted('c' + (su * 10 + f - 1)));
      }
      // colonne: passo stretto per le coperte, largo per le scoperte, ridotto se la colonna non ci sta
      const y0 = top + chH() + Math.max(8, cw * 0.18), avail = H - y0 - 4;
      for (let i = 0; i < 7; i++) {
        const col = s.cols[i], dn = s.down[i], x = colX(i);
        let dStep = cw * 0.2, uStep = cw * 0.48;
        const need = dn * dStep + Math.max(0, col.length - dn - 1) * uStep + chH();
        if (need > avail && col.length > 1) { const k = Math.max(0.35, (avail - chH()) / (need - chH())); dStep *= k; uStep *= k; }
        h += slot(x, y0, 't' + i, `<i class="so-k" aria-hidden="true">${A().label(deck(), 9, HH.i18n && HH.i18n.code)}</i>`);
        let y = y0;
        col.forEach((c, j) => {
          if (j < dn) { h += backC(c, x, y, 't' + i); y += dStep; return; }
          const n = col.length - j, movable = n <= SO().runLen(s, i);
          h += face(c, x, y, movable ? `data-src="t${i}" data-n="${n}" data-drop="t${i}"` : `data-drop="t${i}" tabindex="-1"`, hinted('c' + c));
          y += uStep;
        });
      }
      return h;
    }
    function pyramidHTML() {
      const ch = chH(), hs = cw * 1.04, vs = ch * 0.42;
      const pw = 6 * hs + cw, x0 = (W - pw) / 2;
      let h = '';
      for (let i = 0; i < 28; i++) {
        const c = s.pyr[i];
        if (c < 0) continue;
        let r = 0;
        while ((r + 1) * (r + 2) / 2 <= i) r++;
        const k = i - (r * (r + 1)) / 2;
        const x = x0 + (6 - r) * hs / 2 + k * hs, y = 4 + r * vs;
        const free = SO().exposed(s, i);
        h += face(c, x, y, free ? `data-src="p${i}" data-drop="p${i}"` : 'tabindex="-1"', (free ? '' : 'so-blocked') + (sel === i ? ' sel' : '') + hinted('c' + c));
      }
      const yb = 4 + 6 * vs + ch + Math.max(10, cw * 0.3), xs = W / 2 - cw * 1.6;
      h += slot(xs, yb, 'stock', s.stock.length ? '' : `<i class="so-re" aria-hidden="true">${s.pass < SO().PASSES && s.waste.length ? '↻' : '×'}</i>`, `role="button" tabindex="0" aria-label="${L('so_draw')}" data-act="draw"`);
      if (s.stock.length) h += `<span class="cd-c so-c so-down so-stock${hinted('stock')}" data-k="stock" data-act="draw" role="button" tabindex="0" aria-label="${L('so_draw')}" style="left:${xs.toFixed(1)}px;top:${yb.toFixed(1)}px">${A().back(deck())}<em>${s.stock.length}</em></span>`;
      h += slot(xs + cw * 1.3, yb, 'w');
      const ws = s.waste.slice(-2);
      ws.forEach((c, i) => { const last = i === ws.length - 1; h += face(c, xs + cw * 1.3 + i * cw * 0.14, yb, last ? 'data-src="p-1" data-drop="p-1"' : 'tabindex="-1"', (last ? '' : 'so-under') + (last && sel === -1 ? ' sel' : '') + hinted('c' + c)); });
      h += `<span class="so-rounds" style="left:${(xs + cw * 2.7).toFixed(1)}px;top:${(yb + ch * 0.3).toFixed(1)}px">${fmt('so_rounds', { n: SO().PASSES - s.pass + 1 })}</span>`;
      return h;
    }
    const rects = () => { const o = new Map(); Z.board.querySelectorAll('[data-k]').forEach((e) => o.set(e.dataset.k, e.getBoundingClientRect())); return o; };
    function render(anim) {
      if (!s) return;
      measure();
      const before = anim ? rects() : null;
      wrap.classList.toggle('so-pyr', s.k === 'piramide');
      Z.board.innerHTML = s.k === 'piramide' ? pyramidHTML() : klondikeHTML();
      if (before && !reduce()) {
        const st = before.get('stock');
        Z.board.querySelectorAll('[data-k]').forEach((e) => {
          const r0 = before.get(e.dataset.k) || (anim === 'draw' && st && e.dataset.src === 'w' ? st : anim === 'draw' && st && e.dataset.src === 'p-1' ? st : null);
          if (!r0 || !e.animate) return;
          const r1 = e.getBoundingClientRect(), dx = r0.left - r1.left, dy = r0.top - r1.top;
          if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
          e.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.3,.9,.35,1.05)' });
        });
      }
      info(); tools();
    }
    function info() {
      let t = msg;
      if (!t) t = s.k === 'piramide' ? L('so_pick_p') : L('so_pick');
      Z.info.innerHTML = `<span>${t}</span>`;
    }
    function tools() {
      const b = (act, icon, key) => `<button type="button" class="cd-tb" data-act="${act}" aria-label="${L(key)}" title="${L(key)}">${icon}<span>${L(key)}</span></button>`;
      const ic = A().icon;
      let h = `<button type="button" class="cd-tb" data-act="deck" aria-haspopup="dialog" aria-label="${L('cd_deck')}: ${L('th_d_' + decks.id())}"><i class="cd-mini">${A().face(deck(), 6)}</i><span>${L('th_d_' + decks.id())}</span></button>`;
      h += `<button type="button" class="cd-tb cd-ic" data-act="opts" aria-label="${L('so_new')}" title="${L('so_new')}">${ic.gear}</button>`;
      h += b('hint', ICON.bulb, 'so_hint');
      if (s && s.k === 'klondike') h += b('auto', ICON.up, 'so_auto');
      Z.tools.innerHTML = h;
    }
    const ICON = {
      bulb: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
      up: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="9" rx="2"/><path d="M12 21v-6M9 17l3-3 3 3"/></svg>',
    };

    /* ---------- partita ---------- */
    function now() { return Date.now(); }
    function clock() { if (!g || g.won || paused) return; const t = now(); if (tick) g.t += Math.min(60, (t - tick) / 1000); tick = t; }
    function newGame(seed) {
      const gen = SO().generate(opts.variant, seed, opts.solvable);
      g = { v: 1, game: 'solitario', variant: opts.variant, seed, solvable: opts.solvable, start: gen.state, hist: [], moves: 0, hints: 0, undos: 0, t: 0, won: false };
      s = SO().clone(gen.state);
      sel = null; mark = null; msg = opts.solvable ? '' : L('so_unsure');
      tick = now();
      hideSheet();
      sfx('cdShuffle', 'pour');
      measure(); render();
      ctx.changed({ reset: true });
    }
    function rebuild() { s = SO().replay(g.start, g.hist) || SO().clone(g.start); }
    function doMove(mv, quiet) {
      if (!s || g.won || !SO().legal(s).some((x) => SO().same(x, mv))) return false;
      clock();
      const ev = SO().apply(s, mv);
      g.hist.push(mv); g.moves = g.hist.length;
      sel = null; mark = null; msg = '';
      if (!quiet) {
        const e = ev[0];
        if (e.t === 'draw' || e.t === 'recycle') sfx('cdDeal', 'tap');
        else if (e.t === 'f' || e.t === 'pair') sfx('soFound', 'place');
        else sfx('cdPlay', 'tap');
        if (e.flip >= 0) later(() => sfx('cdDeal', 'tap'), 120);
      }
      render(mv.t === 'draw' ? 'draw' : true);
      ctx.changed();
      after();
      return true;
    }
    function after() {
      if (SO().isWon(s)) {
        g.won = true;
        ctx.changed();
        sfx('cdScopa', 'cupDone');
        if (ctx.react) ctx.react('happy');
        later(() => ctx.win(), 900);
        return;
      }
      // Klondike: tutte le carte scoperte e mazzo finito → fine automatica
      if (s.k === 'klondike' && !s.stock.length && !s.waste.length && s.down.every((d) => d === 0)) { later(autoAll, 260); return; }
      if (!SO().legal(s).length) { msg = L('so_none'); info(); if (ctx.react) ctx.react('oops'); }
    }
    function autoAll(force) {
      if (!s || g.won || s.k !== 'klondike') return;
      const done = !s.stock.length && !s.waste.length && s.down.every((d) => d === 0);
      let mv = SO().auto(s);
      if (!mv && done) mv = SO().legal(s).find((x) => x.t === 'f');
      if (!mv) { if (force) sfx('mark'); return; }
      doMove(mv);
      later(() => autoAll(false), reduce() ? 60 : 170);
    }
    function undo() {
      if (!g || !g.hist.length || g.won) { sfx('mark'); return; }
      clock();
      g.hist.pop(); g.moves = g.hist.length; g.undos++;
      rebuild(); sel = null; mark = null; msg = '';
      sfx('tap');
      render(true);
      ctx.changed();
    }
    function hint() {
      if (!s || g.won) return;
      const r = SO().solve(s, s.k === 'piramide' ? 300000 : 40000);
      g.hints++;
      let mv = r.ok ? r.moves[0] : null;
      msg = r.ok ? L('so_try') : L('so_stuck');
      if (!mv) { const lg = SO().legal(s).filter((x) => x.t !== 'draw'); mv = lg[0] || SO().legal(s)[0] || null; }
      mark = mv ? markOf(mv) : null;
      if (mv && mv.t === 'draw') msg = r.ok ? L('so_draw') : msg;
      sfx(r.ok ? 'blip' : 'mark');
      render();
      ctx.changed();
      later(() => { if (mark) { mark = null; render(); } }, 3200);
    }
    // carte e posti da illuminare per una mossa
    function markOf(mv) {
      if (mv.t === 'draw') return { keys: ['stock'] };
      if (mv.t === 'p') return { keys: [mv.a, mv.b].map((i) => 'c' + (i < 0 ? s.waste[s.waste.length - 1] : s.pyr[i])) };
      if (mv.t === 'fb') return { keys: ['c' + (mv.s * 10 + s.found[mv.s] - 1)] };
      const c = mv.from < 0 ? s.waste[s.waste.length - 1] : s.cols[mv.from][s.cols[mv.from].length - (mv.n || 1)];
      const keys = ['c' + c];
      if (mv.t === 'm' && s.cols[mv.to].length) keys.push('c' + s.cols[mv.to][s.cols[mv.to].length - 1]);
      return { keys };
    }

    /* ---------- mosse dal tocco e dal trascinamento ---------- */
    const srcOf = (e) => { const x = e.closest('[data-src]'); return x ? { src: x.dataset.src, n: +(x.dataset.n || 1), c: +x.dataset.c } : null; };
    // mossa per una carta presa (src) lasciata su un posto (drop)
    function moveFor(src, drop) {
      const lg = SO().legal(s);
      if (s.k === 'piramide') {
        const a = +src.src.slice(1), b = drop && drop[0] === 'p' ? +drop.slice(1) : null;
        if (b === null || a === b) return null;
        return lg.find((m) => m.t === 'p' && ((m.a === a && m.b === b) || (m.a === b && m.b === a))) || null;
      }
      const from = src.src === 'w' ? -1 : src.src[0] === 't' ? +src.src.slice(1) : null;
      if (src.src[0] === 'f') { const su = +src.src.slice(1); if (drop && drop[0] === 't') return lg.find((m) => m.t === 'fb' && m.s === su && m.to === +drop.slice(1)) || null; return null; }
      if (!drop) return null;
      if (drop[0] === 'f') return src.n === 1 ? lg.find((m) => m.t === 'f' && m.from === from && suitOf(src.c) === +drop.slice(1)) || null : null;
      if (drop[0] === 't') return lg.find((m) => m.t === 'm' && m.from === from && m.to === +drop.slice(1) && (from < 0 || m.n === src.n)) || null;
      return null;
    }
    // mossa automatica di una carta toccata
    function autoFor(src) {
      const lg = SO().legal(s);
      if (s.k === 'piramide') {
        const a = +src.src.slice(1);
        const pairs = lg.filter((m) => m.t === 'p' && (m.a === a || m.b === a));
        if (sel !== null && sel !== a) { const m = lg.find((x) => x.t === 'p' && ((x.a === sel && x.b === a) || (x.a === a && x.b === sel))); if (m) return m; }
        if (pairs.length === 1) return pairs[0];
        return null;
      }
      const from = src.src === 'w' ? -1 : src.src[0] === 't' ? +src.src.slice(1) : null;
      if (src.src[0] === 'f') return lg.find((m) => m.t === 'fb' && m.s === +src.src.slice(1)) || null;
      if (src.n === 1) { const f = lg.find((m) => m.t === 'f' && m.from === from); if (f) return f; }
      const to = lg.filter((m) => m.t === 'm' && m.from === from && (from < 0 || m.n === src.n));
      // preferisce una colonna non vuota (il Re va nella vuota)
      to.sort((x, y) => (s.cols[y.to].length ? 1 : 0) - (s.cols[x.to].length ? 1 : 0));
      return to[0] || null;
    }
    function tap(e) {
      if (!s || g.won) return;
      const act = e.closest('[data-act]');
      if (act && act.dataset.act === 'draw') { if (!doMove({ t: 'draw' })) sfx('mark'); return; }
      const src = srcOf(e);
      if (!src) { if (sel !== null) { sel = null; render(); } return; }
      const mv = autoFor(src);
      if (mv) { doMove(mv); return; }
      if (s.k === 'piramide') {
        const a = +src.src.slice(1);
        if (sel === a) { sel = null; msg = ''; render(); return; }
        sel = a; sfx('tap');
        const c = a < 0 ? s.waste[s.waste.length - 1] : s.pyr[a];
        msg = `${mini(c)} ${L('so_need')}`;
        render();
        return;
      }
      sfx('bad'); msg = L('so_cant'); info();
    }
    let drag = null;
    Z.board.addEventListener('pointerdown', (e) => {
      if (!s || g.won || Z.sheet.hidden === false) return;
      const card = e.target.closest('[data-src]');
      if (!card) return;
      drag = { card, src: srcOf(card), x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, ghost: null };
      try { Z.board.setPointerCapture(e.pointerId); } catch (er) { /* niente */ }
    });
    Z.board.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 9) {
        drag.moved = true;
        // le carte trascinate: quella presa e quelle sopra (la scala)
        const els = [drag.card];
        if (drag.src.src[0] === 't') { let x = drag.card.nextElementSibling; while (x && x.dataset.src === drag.src.src) { els.push(x); x = x.nextElementSibling; } }
        drag.els = els;
        els.forEach((x) => x.classList.add('so-drag'));
      }
      if (drag.moved) drag.els.forEach((x) => { x.style.translate = `${dx}px ${dy}px`; });
    });
    const endDrag = (e, cancel) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      const d0 = drag; drag = null;
      if (!d0.moved) return;                     // è un tocco: ci pensa click
      d0.els.forEach((x) => { x.style.visibility = 'hidden'; });
      const under = cancel ? null : document.elementFromPoint(e.clientX, e.clientY);
      d0.els.forEach((x) => { x.style.visibility = ''; });
      const dropEl = under && under.closest('[data-drop]');
      const mv = dropEl && Z.board.contains(dropEl) ? moveFor(d0.src, dropEl.dataset.drop) : null;
      d0.card.dataset.dragged = '1';
      if (mv && doMove(mv)) return;
      d0.els.forEach((x) => { x.classList.remove('so-drag'); if (x.animate && !reduce()) x.animate([{ translate: x.style.translate }, { translate: '0 0' }], { duration: 200, easing: 'ease-out' }); x.style.translate = ''; });
      if (!cancel) sfx('mark');
    };
    Z.board.addEventListener('pointerup', (e) => endDrag(e));
    Z.board.addEventListener('pointercancel', (e) => endDrag(e, true));
    Z.board.addEventListener('click', (e) => {
      const c = e.target.closest('[data-src]');
      if (c && c.dataset.dragged) { delete c.dataset.dragged; return; }
      tap(e.target);
    });
    Z.board.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-src], [data-act]')) { e.preventDefault(); tap(e.target); } });
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b || Z.board.contains(b)) return;
      const act = b.dataset.act;
      if (act === 'deck') { back2 = sheetKind; decks.open(); }
      else if (act === 'opts') { sfx('tap'); setup(); }
      else if (act === 'hint') hint();
      else if (act === 'auto') autoAll(true);
      else if (act === 'opt') { sfx('tap'); const k = b.dataset.o; if (k === 'variant') draft.variant = b.dataset.v; else draft.solvable = !draft.solvable; paintSetup(); }
      else if (act === 'start') { sfx('tap'); opts = draft; store.set('so:opts', opts); newGame(seedNow()); }
      else if (act === 'close') { sfx('tap'); hideSheet(); }
    });
    let back2 = '';
    const seedNow = () => (Math.random() * 2147483647) >>> 0;

    /* ---------- opzioni (stesso foglio dei giochi di carte) ---------- */
    let sheetKind = '', draft = null;
    function sheet(html, kind) { Z.sheet.innerHTML = `<div class="cd-box">${html}</div>`; Z.sheet.hidden = false; sheetKind = kind; const f = Z.sheet.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
    function hideSheet() { Z.sheet.hidden = true; Z.sheet.innerHTML = ''; sheetKind = ''; }
    function setup() { draft = Object.assign({}, opts); paintSetup(); }
    function paintSetup() {
      if (!draft) return;
      const o = draft;
      sheet(`<div class="cd-setup"><h3>Hari Solitario</h3><label>${L('so_game')}</label>
        <div class="cd-vars">${SO().VARIANTS.map((v) => `<button type="button" class="cd-opt cd-var so-var" data-act="opt" data-o="variant" data-v="${v}" role="radio" aria-checked="${o.variant === v}"><b>${L('so_' + v)}</b><small>${L('so_' + v + '_i')}</small></button>`).join('')}</div>
        <button type="button" class="cd-opt cd-var" data-act="opt" data-o="solvable" role="switch" aria-checked="${!!o.solvable}"><b>${L('so_solvable')}</b><small>${L('so_solvable_i')}</small></button>
        <div class="cd-row"><button type="button" class="cd-tb" data-act="deck"><i class="cd-mini">${A().face(deck(), 6)}</i><span>${L('th_d_' + decks.id())}</span></button></div>
        <div class="cd-row"><button type="button" class="candy cd-go" data-act="start"><span>${L('cd_start')}</span></button></div>
        ${s ? `<button type="button" class="cd-x" data-act="close" aria-label="${L('th_close')}">✕</button>` : ''}</div>`, 'setup');
    }
    wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !Z.sheet.hidden && s) { e.stopPropagation(); hideSheet(); } });

    /* ---------- avvio ---------- */
    const ro = G.ResizeObserver ? new G.ResizeObserver(() => { if (!el.isConnected) { ro.disconnect(); return; } if (s && !drag) render(); }) : null;
    if (ro) ro.observe(Z.board);
    el._sol = { state: () => s, save: () => g, legal: () => (s ? SO().legal(s) : []), move: (mv) => doMove(mv), // punto toccabile di una carta: se altre carte la coprono (colonne), la striscia in alto che si vede
      at: (k) => { const e = Z.board.querySelector(`[data-k="${k}"]`); if (!e) return null; const r = e.getBoundingClientRect(); for (const fy of [0.5, 0.3, 0.15, 0.07]) { const x = r.left + r.width / 2, y = r.top + r.height * fy, h = document.elementFromPoint(x, y); if (h && h.closest('[data-k]') === e) return [x, y]; } return [r.left + r.width / 2, r.top + 4]; },
      dropAt: (d) => { const all = Z.board.querySelectorAll(`[data-drop="${d}"]`), e = all[all.length - 1]; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + Math.min(r.height / 2, 20)]; }, pickDeck: (id) => decks.pick(id), deck: () => decks.id() };
    if (saved && saved.game === 'solitario' && SO().validate(saved.start) && Array.isArray(saved.hist)) {
      g = saved; opts = Object.assign(opts, { variant: g.variant, solvable: g.solvable });
      rebuild(); tick = now();
      measure(); render();
      if (g.won) later(() => ctx.win(), 300);
    } else later(() => { if (!s) newGame(seedNow()); }, 20);

    return {
      fresh() { newGame(seedNow()); },
      restart() { if (!g) return; clock(); g.hist = []; g.moves = 0; g.won = false; rebuild(); sel = null; mark = null; msg = ''; render(true); ctx.changed({ reset: true }); },
      undo,
      snapshot: () => { clock(); return g; },
      pause() { clock(); paused = true; },
      resume() { paused = false; tick = now(); measure(); if (s) render(); },
      destroy() { alive = false; timers.forEach(clearTimeout); timers.clear(); if (ro) ro.disconnect(); decks.destroy(); },
    };
  }

  /* ---------- illustrazione della card (120×90) e tutorial ---------- */
  const deckNow = () => { const id = HH.store ? HH.store.get('cd:deck', 'napoletane') : 'napoletane'; return (HH.decks && HH.decks[id]) || null; };
  const tc = (x, y, w, c, cls = '', d = null) => `<g class="${cls}"><svg x="${x}" y="${y}" width="${w}" height="${w * 4 / 3}" viewBox="0 0 60 80">${A().face(d, c).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`;
  const tb = (x, y, w, d = null) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 4 / 3}" viewBox="0 0 60 80">${A().back(d).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
  const art = () => `<svg viewBox="0 0 120 90" class="so-art" aria-hidden="true">
    <rect x="4" y="8" width="112" height="78" rx="16" fill="var(--cd-felt)"/>
    ${tb(12, 18, 20)}${tb(12, 24, 20)}${tc(12, 32, 20, 6)}${tb(38, 18, 20)}${tc(38, 26, 20, 15)}${tc(38, 36, 20, 24, 'so-a-up')}
    ${tc(64, 18, 20, 0)}${tc(90, 18, 20, 10)}${tc(90, 46, 20, 1, 'so-a-fly')}
    <path d="M70 70l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="var(--cd-star)" class="so-a-tw"/></svg>`;
  const tut = (inner) => `<svg viewBox="0 0 120 90" class="cd-tu" aria-hidden="true"><rect x="2" y="2" width="116" height="86" rx="14" fill="var(--cd-felt)"/>${inner}</svg>`;
  const tutorial = [
    { key: 'tu_solitario_1', en: EN.tu_solitario_1, art: () => { const d = deckNow(); return tut(`${tc(10, 20, 22, 0, '', d)}${tc(36, 20, 22, 11, '', d)}${tc(62, 20, 22, 22, '', d)}${tc(88, 20, 22, 33, 'cd-tu-blink', d)}<text x="60" y="80" text-anchor="middle" class="cd-tu-t">1 → 10</text>`); } },
    { key: 'tu_solitario_2', en: EN.tu_solitario_2, art: () => { const d = deckNow(); return tut(`${tc(40, 8, 26, 6, '', d)}${tc(40, 26, 26, 15, 'cd-tu-go', d)}${tc(40, 44, 26, 34, '', d)}<path d="M76 40h22" stroke="var(--cd-can)" stroke-width="3" stroke-linecap="round"/>`); } },
    { key: 'tu_solitario_3', en: EN.tu_solitario_3, art: () => { const d = deckNow(); return tut(`${tc(46, 6, 22, 9, '', d)}${tc(34, 26, 22, 0, 'cd-tu-blink', d)}${tc(58, 26, 22, 13, '', d)}${tc(22, 46, 22, 21, '', d)}${tc(46, 46, 22, 39, 'cd-tu-blink', d)}${tc(70, 46, 22, 5, '', d)}<text x="104" y="50" text-anchor="middle" class="cd-tu-t big">11</text>`); } },
    { key: 'tu_solitario_4', en: EN.tu_solitario_4, art: () => { const d = deckNow(); return tut(`${tc(20, 30, 26, 3, 'cd-tu-go', d)}<path d="M52 40q16-14 30 0" fill="none" stroke="var(--cd-ink)" stroke-width="2.4" stroke-dasharray="3 4" stroke-linecap="round"/>${tc(78, 30, 26, 14, '', d)}<text x="60" y="84" text-anchor="middle" class="cd-tu-t">★★★</text>`); } },
  ];
  tutorial.forEach((t) => { const f = t.art; Object.defineProperty(t, 'art', { get: f, enumerable: true }); });

  // fragoline: tempo (rispetto al tempo di riferimento) e aiuti usati (suggerimenti; annulla conta metà)
  function rate(g) {
    if (!g) return 1;
    const aids = (g.hints || 0) + (g.undos || 0) / 2, par = PAR[g.variant] || 300;
    if (aids === 0 && g.t <= par) return 3;
    if (aids <= 3 && g.t <= par * 2) return 2;
    return 1;
  }

  HH.games.push({
    id: 'solitario', name: 'Hari Solitario', rules: 'r_solitario', art, tutorial, fill: true,
    rulesEn: 'Two solitaires with the 40-card regional decks: Klondike (build the foundations from Ace to King, columns going down with different suits) and the Pyramid of 11 (remove pairs of free cards that add up to 11). By default every deal is checked by a solver: it can always be won!',
    create, rate, parTime: (g) => (g && PAR[g.variant]) || 300,
    progress: (g) => { if (!g || !g.start) return 0; const s = HH.solitario.replay(g.start, g.hist || []); return s ? Math.min(g.won ? 1 : 0.97, HH.solitario.progress(s)) : 0; },
    solved: (g) => !!g && !!g.won,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
