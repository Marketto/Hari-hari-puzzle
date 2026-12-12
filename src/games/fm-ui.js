/* Hari Calcio Manager — interfaccia: carriera (schede di fm-hub.js) e partite (motore fm-match.js + campo fm-pitch.js).
 *
 * Una partita si gioca in tre modi: "Risultato immediato" (HH.fm.play senza disegno), "Guarda" (il motore gira a ogni
 * fotogramma, ×1 o ×2; pausa con cambi e tattica, mentalità al volo coi bottoni in basso) e "Gioca" (il giocatore
 * attivo è tuo: levetta a sinistra dove appoggi il pollice, pulsanti Passaggio e Tiro a destra, tiro più forte tenendo
 * premuto, after-touch con la levetta subito dopo il calcio, oppure trascina per tirare; tastiera: frecce/WASD,
 * Z passaggio, X o spazio tiro, P/Esc pausa). Sul rigore: se tiri, levetta per mirare e Tiro tenuto per la forza (o
 * trascina); se pari, tre pulsanti per il tuffo (o frecce + Tiro). Fuorigioco: bandierina del guardalinee e Hari.
 * In coppa, dopo il pareggio, la lotteria dei rigori si guarda o si gioca (col risultato immediato resta simulata).
 * La partita in corso sta in s.live e si salva con la carriera: riaprendo
 * l'app riparte in pausa dallo stesso punto. Pausa automatica se la pagina si nasconde; ridisegno dopo
 * visibilitychange, pageshow e contesto perso.
 *
 * "Livelli" = stagioni: a fine stagione ctx.win() con 1–3 fragoline per l'obiettivo (HH.fm.rate); "Avanti" = stagione
 * dopo con la stessa squadra. La carriera è anche in HH.store('fm:career'), così sopravvive alla vittoria (che
 * cancella il salvataggio dell'app).
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.games = HH.games || [];
  const A = HH.fmArt, Hb = HH.fmHub, Mt = HH.fmMatch, PT = HH.fmPitch;
  const { L, F, esc, IC, kitSvg, art, TUT } = A;
  const KEY = 'fm:career';
  const storeGet = (k, d) => { try { return HH.store && HH.store.get ? HH.store.get(k, d) : d; } catch (e) { return d; } };
  const storeSet = (k, v) => { try { if (HH.store && HH.store.set) HH.store.set(k, v); } catch (e) { /* niente salvataggio */ } };
  const reduceMotion = () => !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const DIR = () => (G.document && G.document.documentElement.getAttribute('dir')) || 'ltr';
  const KEYS = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };

  function create(el, ctx, saved) {
    const FM = HH.fm;
    let s = null, world = null, wseed = 0, undoJ = null, timers = [];
    const ui = { tab: 'match', sel: -1, mk: 'buy', tb: 0 };
    let wrap, hubEl, confEl, mt = null;
    const sfx = (k, ...a) => { try { const S1 = ctx.sfx && ctx.sfx[k] ? ctx.sfx : HH.audio && HH.audio.sfx; if (S1 && typeof S1[k] === 'function') S1[k](...a); } catch (e) { /* niente audio */ } };
    const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };

    /* ---------- costruzione e disegno del gestionale ---------- */
    function build() {
      el.innerHTML = `<div class="fm-wrap" dir="${DIR()}"><div class="fm-hubv" style="display:contents"></div><div class="fm-ov fm-conf" hidden></div></div>`;
      wrap = el.querySelector('.fm-wrap'); hubEl = el.querySelector('.fm-hubv'); confEl = el.querySelector('.fm-conf');
    }
    function render() {
      if (!wrap) build();
      const body = hubEl.querySelector('.fm-body'), keep = body && body.dataset.tab === ui.tab ? body.scrollTop : 0;
      hubEl.innerHTML = s ? Hb.hub(s, ui) : Hb.setup(world);
      const nb = hubEl.querySelector('.fm-body');
      if (nb) { nb.dataset.tab = s ? ui.tab : 'setup'; nb.scrollTop = keep; }
    }
    // dopo ogni azione: salvataggio (app + copia della carriera), indicatori, musica
    function changed(reset) {
      if (s) storeSet(KEY, s);
      ctx.changed(reset ? { reset: true } : undefined);
    }
    const pushUndo = () => { undoJ = JSON.stringify(s); };
    function newWorld() { wseed = (Math.random() * 4294967296) >>> 0; world = HH.fmGen.world(wseed); }

    /* ---------- azioni ---------- */
    function act(a, id) {
      if (a === 'pick') { s = FM.newCareer(wseed, +id); ui.tab = 'match'; undoJ = null; sfx('fmWhistle'); render(); changed(true); return; }
      if (a === 'reroll') { newWorld(); sfx('tap'); render(); return; }
      if (!s) return;
      if (a === 'tab') { ui.tab = id; ui.sel = -1; sfx('tap'); render(); const b = hubEl.querySelector('.fm-body'); if (b) b.scrollTop = 0; return; }
      if (a === 'mk') { ui.mk = id; sfx('tap'); render(); return; }
      if (a === 'sq') { ui.sq = id; ui.sel = -1; sfx('tap'); render(); return; }
      if (a === 'tb') { ui.tb = +id; sfx('tap'); render(); return; }
      if (a === 'go') { if (id === 'watch' || id === 'play') startMatch(id); else quick(); return; }
      if (a === 'nextseason') { if (!s.awarded) award(); else season(); return; }
      if (a === 'newcareer') { confirmNew(); return; }
      let ok = true;
      pushUndo();
      if (a === 'slot' || a === 'res') {
        const k = a === 'res' ? 1000 + +id : +id;
        if (ui.sel < 0) { ui.sel = k; undoJ = null; sfx('tap'); render(); return; }
        if (ui.sel === k) { ui.sel = -1; undoJ = null; render(); return; }
        if (k >= 1000 && ui.sel >= 1000) { ui.sel = k; undoJ = null; render(); return; }
        ok = k >= 1000 ? FM.swap(s, ui.sel, k) : FM.swap(s, k, ui.sel);
        ui.sel = -1;
      } else if (a === 'auto') { FM.autoXI(s, s.me); s.moves++; }
      else if (a === 'form') FM.setTactic(s, { form: id });
      else if (a === 'ment') FM.setTactic(s, { ment: +id });
      else if (a === 'press') FM.setTactic(s, { press: +id });
      else if (a === 'train') FM.setTrain(s, id);
      else if (FM[{ buy: 'buy', sell: 'sell', loanin: 'loanIn', loanout: 'loanOut', promote: 'promote', release: 'release' }[a]]) {
        ok = FM[{ buy: 'buy', sell: 'sell', loanin: 'loanIn', loanout: 'loanOut', promote: 'promote', release: 'release' }[a]](s, +id);
        if (ok) sfx(a === 'buy' || a === 'loanin' ? 'cash' : 'place');
      } else { undoJ = null; return; }
      if (!ok) {
        undoJ = null; sfx('bad'); if (ctx.react) ctx.react('oops');
        // perché no: poche ghiande, rosa piena o troppo corta
        const p = s.pl[+id], sq = FM.squadOf(s, s.me).length;
        const why = /buy|loanin|promote/.test(a) ? (sq >= FM.SQUAD_MAX ? 'fm_full' : p && s.cash < (a === 'buy' ? FM.price(s, p) : FM.loanFee(p)) ? 'fm_nocash' : '') : /sell|loanout/.test(a) && sq <= FM.SQUAD_MIN ? 'fm_few' : '';
        render(); if (why) toast(L(why));
        return;
      }
      if (a !== 'buy' && a !== 'loanin') sfx('tap');
      render(); changed();
    }
    // Risultato immediato (o giornata senza la nostra partita): l'animazione di attesa parte prima del calcolo
    function quick() {
      const b = hubEl.querySelector('[data-act="go"]');
      if (b) { b.disabled = true; b.innerHTML = `${IC.whistle}<span>…</span>`; }
      sfx('fmWhistle');
      later(() => { if (!s || !el.isConnected) return; done(FM.play(s)); }, 60);
    }
    // dopo una giornata: suoni, Hari, fine stagione
    function done(rows) {
      undoJ = null; ui.tab = 'match'; ui.sel = -1;
      const mine = rows && rows.find((r) => r.ours);
      if (mine) {
        const gf = mine.h === s.me ? mine.hg : mine.ag, ga = mine.h === s.me ? mine.ag : mine.hg;
        if (gf > ga || mine.w === s.me) { sfx('fmCheer'); if (ctx.react) ctx.react('happy'); } else if (gf < ga) sfx('lose');
      }
      render();
      changed();
      if (s.phase === 'over') later(award, 1800);
    }
    function award() {
      if (!s || s.phase !== 'over' || s.awarded) return;
      s.awarded = 1;
      storeSet(KEY, s);
      ctx.win();
    }
    function season() {
      if (!s || s.phase !== 'over') return;
      FM.nextSeason(s);
      ui.tab = 'match'; undoJ = null;
      render(); changed(true);
      sfx('fmWhistle');
    }
    function toast(txt) {
      let t = wrap.querySelector('.fm-toast');
      if (!t) { t = G.document.createElement('div'); t.className = 'fm-toast'; t.setAttribute('role', 'status'); wrap.appendChild(t); }
      t.textContent = txt; t.hidden = false;
      clearTimeout(t._t); t._t = setTimeout(() => { t.hidden = true; }, 2400);
    }
    function confirmNew() {
      confEl.innerHTML = `<div class="fm-sheet" role="dialog" aria-modal="true" aria-labelledby="fmConfT"><h3 id="fmConfT">${esc(L('fm_newcareer'))}</h3><p style="text-align:center">${esc(L('fm_confirm_new'))}</p>
        <div class="fm-big"><button class="fm-btn" data-act="cno">${esc(L('fm_no'))}</button><button class="fm-btn main" data-act="cyes">${esc(L('fm_yes'))}</button></div></div>`;
      confEl.hidden = false;
    }
    function newCareer() {
      stopMatch();
      s = null; undoJ = null; ui.tab = 'match';
      storeSet(KEY, null);
      newWorld(); render();
      ctx.changed({ reset: true });
    }

    /* ---------- partita in tempo reale ---------- */
    function startMatch(mode, resume) {
      const T = resume ? null : FM.matchTeams(s, mode === 'play');
      if (!resume && !T) return;
      const m = resume ? resume.m : Mt.create(T.home, T.away, { seed: T.seed, human: mode === 'play' ? T.side : null, ko: T.kind === 'C' });
      const side = resume ? resume.side : T.side;
      s.live = { mode, side, m };
      undoJ = null;
      mt = matchView(m, mode, side, !!resume);
      changed();
    }
    function stopMatch() { if (mt) { mt.destroy(); mt = null; } }
    function finishMatch(m) {
      const res = Mt.result(m);
      stopMatch();
      s.live = null;
      const rows = FM.play(s, res);
      done(rows);
    }

    function matchView(m, mode, side, resumed) {
      const play = mode === 'play';
      const box = G.document.createElement('div');
      box.className = 'fm-match';
      box.setAttribute('dir', 'ltr');
      box.innerHTML = `<canvas class="fm-cv" role="img" aria-label="${esc(L('fm_board'))}"></canvas>
        <div class="fm-hud"><button class="fm-hb fm-pz" aria-label="${esc(L('pa_pause'))}">${IC.pause}</button>
          <div class="fm-score" aria-live="polite"></div>${play ? '' : `<button class="fm-hb fm-spd" aria-label="${esc(L('fm_speed'))}">×1</button>`}</div>
        <div class="fm-pkt" hidden></div>
        <div class="fm-name"></div><div class="fm-say" hidden>${HH.mascot && HH.mascot.mini ? HH.mascot.mini() : ''}<span></span></div>
        ${play ? `<div class="fm-joyhint" aria-hidden="true"></div><div class="fm-joy" hidden><i></i></div>
          <div class="fm-btns"><button class="fm-ba" aria-label="${esc(L('fm_pass'))}">${esc(L('fm_pass'))}</button><button class="fm-bb" aria-label="${esc(L('fm_shoot'))}"><span class="fm-pow"></span>${esc(L('fm_shoot'))}</button></div>
          <div class="fm-dive" hidden>${[-1, 0, 1].map((v) => `<button class="fm-dv" data-dv="${v}" aria-label="${esc(v ? L('fm_dive') : L('fm_pk_stay'))}"><i></i></button>`).join('')}</div>
          <div class="fm-help" dir="${DIR()}">${esc(L('fm_ctrl'))}</div>`
        : `<div class="fm-quick" dir="${DIR()}">${[-1, 0, 1].map((v) => `<button class="fm-chip" data-ment="${v}">${esc(L({ '-1': 'fm_m_def', 0: 'fm_m_bal', 1: 'fm_m_att' }[v]))}</button>`).join('')}</div>`}
        <div class="fm-ov fm-pov" hidden></div>`;
      wrap.appendChild(box);
      const $ = (q) => box.querySelector(q);
      const cv = $('.fm-cv'), scoreEl = $('.fm-score'), sayEl = $('.fm-say'), nameEl = $('.fm-name'), pov = $('.fm-pov');
      const pitch = PT.create(cv);
      let C = {}, themeKey = '', raf = 0, last = 0, acc = 0, speed = 1, paused = false, over = false, hudKey = '', sayT = 0, crowdT = 0, kickT = 0, helpT = 0;
      let joy = null, held = { a: false, b: false }, keys = {}, kA = false, kB = false, swipe = null, pendSw = null, selOut = null, holdB = 0, pendDv = null, penKey = '';
      const inp = { mx: 0, my: 0, a: false, b: false, sw: null, dive: null };
      const calm = reduceMotion();

      function theme(force) {
        const cs = G.getComputedStyle(box);
        const key = PT.TOK.map((t) => cs.getPropertyValue('--fm-' + t).trim()).join('|');
        if (!force && key === themeKey) return;
        themeKey = key; C = {};
        PT.TOK.forEach((t) => { C[t] = cs.getPropertyValue('--fm-' + t).trim() || cs.getPropertyValue('--ink').trim(); });
        pitch.theme(C);
      }
      function measure() { const r = box.getBoundingClientRect(); pitch.resize(r.width || 300, r.height || 300, G.devicePixelRatio || 1); }
      // rigore da tirare nel modo Gioca: mirino sulla porta
      const aimOpt = () => (play && m.ph === 'set' && m.set && m.set.k === 'pen' && m.set.t === side && !m.set.go ? { aim: m.set.aim, gx: m.set.gx } : null);
      function frame(now, dt) { pitch.draw(m, paused || over ? 1 : Math.min(1, acc / Mt.DT), now, dt, { act: play ? m.act : -1, mine: side, calm, radarTop: play, pen: aimOpt() }); }
      function redraw() { theme(true); measure(); frame(performance.now(), 0); }

      /* HUD, Hari, eventi */
      function hud() {
        const so = m.so;
        const key = `${m.sc[0]}|${m.sc[1]}|${Mt.minute(m)}|${m.ph}|${so ? so.seq.length : -1}`;
        if (key === hudKey) return;
        hudKey = key;
        const T0 = m.tm[0], T1 = m.tm[1];
        const tag = so ? `${esc(L('fm_pens'))} ${so.g[0]}–${so.g[1]}` : m.ph === 'end' ? esc(L('fm_fulltime')) : m.ph === 'half' ? esc(L('fm_half')) : Mt.minute(m) + "'";
        scoreEl.innerHTML = `${kitSvg(T0.kit)}<span>${esc(T0.short)}</span><b>${m.sc[0]}–${m.sc[1]}</b><span>${esc(T1.short)}</span>${kitSvg(T1.kit)}<em>${tag}</em>`;
        box.querySelectorAll('[data-ment]').forEach((b) => b.classList.toggle('on', +b.dataset.ment === m.tm[side].ment));
        // lotteria dei rigori: una fila di pallini per squadra (segnato, sbagliato, da tirare), almeno 5
        const pkt = $('.fm-pkt');
        if (!so) { pkt.hidden = true; return; }
        const row = (t) => {
          const mine = so.seq.filter((x) => x[0] === t), n = Math.max(5, so.n[0], so.n[1]);
          return `<div>${kitSvg(m.tm[t].kit)}${Array.from({ length: n }, (_, i) => (i < mine.length ? (mine[i][2] ? '<i class="ok">●</i>' : '<i class="ko">✕</i>') : '<i>○</i>')).join('')}</div>`;
        };
        pkt.innerHTML = row(0) + row(1);
        pkt.setAttribute('aria-label', `${L('fm_pens')} ${so.g[0]}–${so.g[1]}`);
        pkt.hidden = false;
      }
      // controlli del rigore nel modo Gioca: pulsanti del tuffo (pari) o mirino e Tiro (tiri), aiuto in basso
      function penUi() {
        if (!play) return;
        const S = m.set, on = m.ph === 'set' && S && S.k === 'pen' && !S.go;
        const k = !on ? '' : S.t === side ? (S.w <= 0 ? 'shoot' : 'wait') : S.dv == null ? 'dive' : 'wait';
        if (k === penKey) return;
        penKey = k;
        const dv = $('.fm-dive'), help = $('.fm-help'), ba = $('.fm-ba'), bb = $('.fm-bb');
        dv.hidden = k !== 'dive';
        if (k === 'dive') {
          // frecce nel verso del campo sullo schermo: la porta di sopra/sotto (verticale) o a lato (orizzontale)
          const port = pitch.port;
          dv.classList.toggle('col', !port);
          dv.querySelectorAll('[data-dv]').forEach((b) => { const v = +b.dataset.dv; b.firstChild.textContent = v ? (port ? (v < 0 ? '←' : '→') : (v < 0 ? '↑' : '↓')) : '●'; });
        }
        if (ba) ba.hidden = !!k;
        if (bb) bb.hidden = k === 'dive';
        if (k === 'shoot' || k === 'dive') { help.textContent = L(k === 'shoot' ? 'fm_pk_aim' : 'fm_pk_dive'); help.hidden = false; helpT = performance.now(); }
        else if (!k) { help.textContent = L('fm_ctrl'); help.hidden = true; }
      }
      function say(txt, ms) {
        sayEl.querySelector('span').textContent = txt;
        sayEl.hidden = false;
        clearTimeout(sayT); sayT = setTimeout(() => { sayEl.hidden = true; }, ms || 2200);
      }
      function onEvent(e) {
        pitch.event(e);
        if (e.k === 'kick') { const t = performance.now(); if (t - kickT > 90) { kickT = t; sfx('fmKick', Math.min(1, e.v / 28)); } }
        else if (e.k === 'goal') { sfx('fmGoal'); say(e.side === side ? L('fm_h_goal') : L('fm_h_goalthem'), 2600); if (e.side === side && ctx.react) ctx.react('happy'); crowd(1); }
        else if (e.k === 'save') { sfx('fmSave'); if (Math.random() < 0.5) say(L('fm_h_save')); }
        else if (e.k === 'post') { sfx('fmPost'); say(L('fm_h_post')); }
        else if (e.k === 'half') { sfx('fmWhistle', 2); say(L('fm_h_halft'), 2600); }
        else if (e.k === 'end') { sfx('fmWhistle', 3); }
        else if (e.k === 'foul') sfx('fmWhistle', 1);
        else if (e.k === 'offside') { sfx('fmWhistle', 1); say(L('fm_h_offside')); }
        else if (e.k === 'pen') { sfx('fmWhistle', 2); say(L('fm_h_pen'), 2600); crowd(0.9); }
        else if (e.k === 'whistle') sfx('fmWhistle', 3);
        else if (e.k === 'so') { say(L('fm_h_so'), 3000); }
        else if (e.k === 'pk') {
          if (e.r === 'goal') { sfx('fmGoal'); if (e.side === side) say(L('fm_h_goal'), 1500); }
          else if (e.r === 'save') { sfx('fmSave'); say(L('fm_h_save'), 1500); }
          else say(L('fm_h_pkmiss'), 1500);
          crowd(e.r === 'goal' ? 1 : 0.6);
        }
        else if (e.k === 'card') { if (m.pl[e.p] && m.pl[e.p].t === side) say(L('fm_h_card')); }
        else if (e.k === 'inj') { const p = m.pl[e.p]; if (p && p.t === side) say(F('fm_h_inj', { name: p.n }), 3000); }
        else if (e.k === 'sub') { if (e.side === side) say(L('fm_h_sub')); }
      }
      // coro del pubblico: cresce con le azioni vicino alle porte, i tiri e i gol
      function crowd(force) {
        const b = m.b, near = Math.max(0, 1 - Math.min(b.x, Mt.LEN - b.x) / 30);
        const lv = force || Math.min(1, 0.2 + near * 0.45 + pitch.excitement * 0.3);
        if (HH.music && HH.music.crowd) HH.music.crowd(lv);
      }
      // verso l'ora di gioco Hari suggerisce un cambio se tre dei nostri sono stanchi (una volta per partita)
      let saidTired = false;
      function tired() {
        if (saidTired || Mt.minute(m) < 60 || m.subs[side] >= Mt.MAX_SUBS || !m.bench[side].length) return;
        if (m.pl.filter((p) => p.t === side && !p.off && p.s && p.st < 0.55).length >= 3) { saidTired = true; say(L('fm_h_tired'), 3200); }
      }
      function nameTag() {
        const i = m.b.own >= 0 ? m.b.own : play ? m.act : -1;
        const txt = i >= 0 && m.pl[i] ? `${m.pl[i].num} · ${m.pl[i].n}` : '';
        if (nameEl.textContent !== txt) nameEl.textContent = txt;
      }

      /* ciclo */
      function input() {
        let mx = 0, my = 0;
        if (joy) { const r = joyR(), dx = joy.x - joy.x0, dy = joy.y - joy.y0, d = Math.hypot(dx, dy); if (d > 6) { const k = Math.min(1, d / r) / d; mx = dx * k; my = dy * k; } }
        for (const k in keys) if (keys[k] && KEYS[k]) { mx += KEYS[k][0]; my += KEYS[k][1]; }
        const d = Math.hypot(mx, my);
        if (d > 1) { mx /= d; my /= d; }
        const w = pitch.toWorld(mx, my);
        inp.mx = w[0]; inp.my = w[1]; inp.a = held.a || kA; inp.b = held.b || kB; inp.sw = pendSw; pendSw = null;
        inp.dive = pendDv; pendDv = null;
        return inp;
      }
      const joyR = () => Math.max(40, Math.min(64, Math.min(box.clientWidth, box.clientHeight) * 0.13));
      let frameMs = 0;   // tempo di JavaScript per fotogramma (motore + disegno), media mobile, per i controlli di qualità
      function loop(now) {
        if (!el.isConnected) { destroy(); return; }
        const tf = performance.now();
        const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        if (Math.floor(now / 1000) !== Math.floor((now - dt * 1000) / 1000)) theme(false);
        if (!paused && !over) {
          acc += dt * speed;
          let n = 0;
          while (acc >= Mt.DT && n++ < 10) {
            pitch.snap(m);
            Mt.step(m, play ? input() : null);
            for (const e of m.ev) onEvent(e);
            m.ev.length = 0;
            acc -= Mt.DT;
            if (m.ph === 'end') { over = true; acc = 0; later(endSheet, 1200); break; }
          }
          if (play) { holdB = held.b || kB ? holdB + dt : 0; const pw = $('.fm-pow'); if (pw) pw.style.setProperty('--p', Math.min(1, holdB / 0.7).toFixed(2)); }
          hud(); nameTag(); penUi();
          if (now - crowdT > 250) { crowdT = now; crowd(); tired(); }
          if (play && helpT === 0) helpT = now; else if (play && !penKey && now - helpT > 9000) { const h = $('.fm-help'); if (h) h.hidden = true; }
        }
        frame(now, dt);
        frameMs = frameMs * 0.9 + (performance.now() - tf) * 0.1;
        raf = (!paused && (!over || now - last < 2000)) ? requestAnimationFrame(loop) : 0;
      }
      function start() { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
      function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

      /* pausa: riprendi, cambi, tattica */
      function pause() {
        if (paused || over) return;
        paused = true; joy = null; held = { a: false, b: false }; keys = {}; kA = kB = false;
        $('.fm-pz').innerHTML = IC.play;
        stop(); sheet(); frame(performance.now(), 0);
        if (HH.music && HH.music.crowd) HH.music.crowd(0.1);
        changed();
      }
      function resume() {
        if (!paused) return;
        paused = false; selOut = null;
        pov.hidden = true;
        $('.fm-pz').innerHTML = IC.pause;
        sfx('tap'); start();
      }
      function sheet() {
        const T = m.tm[side], mine = m.pl.map((p, i) => [p, i]).filter(([p]) => p.t === side && !p.off);
        const left = Mt.MAX_SUBS - m.subs[side];
        const prow = (p, act, id, sel, extra) => `<button class="fm-pl${sel ? ' sel' : ''}" data-act="${act}" data-id="${id}" style="grid-template-columns:30px 22px 1fr auto">
          <span class="fm-role r${p.r}">${esc(L('fm_r_' + p.r))}</span>${A.face(p.sp)}<span class="fm-nm"><b>${p.num} · ${esc(p.n)}</b></span>${extra}</button>`;
        const stam = (v) => `<span class="fm-bar${v < 0.6 ? ' low' : ''}"><i style="width:${Math.round(v * 100)}%"></i></span>`;
        const chips = (k, list, cur, lab) => `<div class="fm-chips">${list.map((v) => `<button class="fm-chip${v === cur ? ' on' : ''}" data-act="${k}" data-id="${v}">${esc(lab(v))}</button>`).join('')}</div>`;
        pov.innerHTML = `<div class="fm-sheet" dir="${DIR()}" role="dialog" aria-modal="true" aria-labelledby="fmPauseT"><h3 id="fmPauseT">${esc(L('pa_paused'))} · ${m.sc[0]}–${m.sc[1]} · ${Mt.minute(m)}'</h3>
          <button class="fm-btn main" data-act="resume">${IC.play}<span>${esc(L('pa_tap'))}</span></button>
          <h4 style="margin:0">${esc(L('fm_subs'))} · ${left}</h4><p class="fm-sub" style="margin:0">${esc(left ? L('fm_sub_pick') : L('fm_nosubs'))}</p>
          <div class="fm-subs"><div><p class="fm-sub" style="margin:0 0 2px">${esc(L('fm_xi'))}</p>${mine.map(([p]) => prow(p, 'out', p.id, selOut === p.id, p.inj ? IC.ankle : stam(p.st))).join('')}</div>
          <div><p class="fm-sub" style="margin:0 0 2px">${esc(L('fm_bench'))}</p>${m.bench[side].map((p) => prow(p, 'in', p.id, false, `<span class="fm-ovr">${HH.fmGen.ovr(p)}</span>`)).join('') || '<p class="fm-sub">—</p>'}</div></div>
          <h4 style="margin:0">${esc(L('fm_tactic'))}</h4>${chips('mform', Mt.FORMS, T.form, (v) => v)}
          ${chips('mment', [-1, 0, 1], T.ment, (v) => L({ '-1': 'fm_m_def', 0: 'fm_m_bal', 1: 'fm_m_att' }[v]))}
          ${chips('mpress', [0, 1, 2], T.press, (v) => L('fm_press') + ': ' + L('fm_p_' + v))}</div>`;
        pov.hidden = false;
      }
      function endSheet() {
        if (!box.isConnected) return;
        over = true;
        const r = Mt.result(m), T = (k) => m.tm[k];
        // con i rigori di coppa conta la lotteria
        const gf = side ? r.ag : r.hg, ga = side ? r.hg : r.ag, pf = r.pen ? r.pen[side] : 0, pa = r.pen ? r.pen[1 - side] : 0;
        const evs = r.log.filter((e) => e.k === 'goal' || e.k === 'red').map((e) => {
          const p = e.id != null ? s.pl[e.id] : null;
          const n = p ? p.n : '—';
          return `<div class="fm-ev">${e.k === 'goal' ? IC.ball : IC.red}<b>${e.min}'</b> ${esc(n)} <small>(${esc(T(e.side).short)}${e.pen ? ' · ' + esc(L('fm_pen')) : ''})</small></div>`;
        }).join('');
        const sayK = gf > ga || pf > pa ? 'fm_h_win1' : gf === ga && pf === pa ? 'fm_h_draw' : 'fm_h_loss1';
        const stat = (k, a, b) => `<span>${a}</span><span>${esc(L(k))}</span><span>${b}</span>`;
        pov.innerHTML = `<div class="fm-sheet" dir="${DIR()}" role="dialog" aria-modal="true" aria-labelledby="fmEndT"><h3 id="fmEndT">${esc(L('fm_fulltime'))}</h3>
          <div class="fm-score-big">${kitSvg(T(0).kit, null, 'fm-kit big')}<span>${r.hg}–${r.ag}</span>${kitSvg(T(1).kit, null, 'fm-kit big')}</div>
          ${r.pen ? `<p class="fm-pens">${esc(L('fm_pens'))} ${r.pen[0]}–${r.pen[1]}</p>` : ''}
          <div class="fm-stats"><b>${esc(T(0).short)}</b><span></span><b>${esc(T(1).short)}</b>${stat('fm_shots', r.shots[0], r.shots[1])}
          ${stat('fm_poss', r.poss[0] + '%', r.poss[1] + '%')}${r.offs[0] + r.offs[1] ? stat('fm_offside', r.offs[0], r.offs[1]) : ''}</div>${evs}${Hb.hari(L(sayK))}
          <button class="fm-btn main" data-act="fin">${esc(L('fm_continue'))}</button></div>`;
        pov.hidden = false;
        if (HH.music && HH.music.crowd) HH.music.crowd(gf > ga ? 0.8 : 0.2);
      }

      /* controlli */
      const local = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      function cap(e) { try { e.target.setPointerCapture(e.pointerId); } catch (x) { /* vecchi browser */ } }
      box.addEventListener('pointerdown', (e) => {
        const t = e.target, a = t.closest('[data-act]');
        if (a) { e.preventDefault(); sheetAct(a.dataset.act, a.dataset.id); return; }
        if (t.closest('.fm-pz')) { e.preventDefault(); paused ? resume() : pause(); return; }
        if (t.closest('.fm-spd')) { e.preventDefault(); speed = speed === 1 ? 2 : 1; t.closest('.fm-spd').textContent = '×' + speed; sfx('tap'); return; }
        const mb = t.closest('[data-ment]');
        if (mb) { e.preventDefault(); Mt.tactic(m, side, { ment: +mb.dataset.ment }); FM.setTactic(s, { ment: +mb.dataset.ment }); hudKey = ''; sfx('tap'); return; }
        if (paused) { if (!t.closest('.fm-sheet')) resume(); return; }
        if (!play || over) return;
        const dvb = t.closest('[data-dv]');
        if (dvb) {
          // tuffo scelto sullo schermo → verso nel mondo (y del campo)
          e.preventDefault();
          const v = +dvb.dataset.dv, w = pitch.port ? pitch.toWorld(v, 0) : pitch.toWorld(0, v);
          pendDv = v ? Math.sign(w[1]) : 0; sfx('tap');
          return;
        }
        if (t.closest('.fm-ba')) { e.preventDefault(); held.a = true; t.closest('.fm-ba').classList.add('on'); cap(e); held.aid = e.pointerId; return; }
        if (t.closest('.fm-bb')) { e.preventDefault(); held.b = true; t.closest('.fm-bb').classList.add('on'); cap(e); held.bid = e.pointerId; return; }
        e.preventDefault();
        const [x, y] = local(e);
        if (x < box.clientWidth * 0.5 && !joy) { joy = { id: e.pointerId, x0: x, y0: y, x, y }; showJoy(); cap(e); }
        else if (!swipe) { swipe = { id: e.pointerId, x, y, t: performance.now() }; cap(e); }
      });
      box.addEventListener('pointermove', (e) => {
        if (joy && e.pointerId === joy.id) {
          const [x, y] = local(e); joy.x = x; joy.y = y;
          const r = joyR(), dx = x - joy.x0, dy = y - joy.y0, d = Math.hypot(dx, dy);
          if (d > r * 1.4) { joy.x0 = x - dx / d * r * 1.4; joy.y0 = y - dy / d * r * 1.4; }
          showJoy();
        }
      });
      const up = (e) => {
        if (joy && e.pointerId === joy.id) { joy = null; $('.fm-joy') && ($('.fm-joy').hidden = true); }
        if (held.a && e.pointerId === held.aid) { held.a = false; const b = $('.fm-ba'); if (b) b.classList.remove('on'); }
        if (held.b && e.pointerId === held.bid) { held.b = false; const b = $('.fm-bb'); if (b) b.classList.remove('on'); }
        if (swipe && e.pointerId === swipe.id) {
          const [x, y] = local(e), dx = x - swipe.x, dy = y - swipe.y, d = Math.hypot(dx, dy), ms = performance.now() - swipe.t;
          if (d > 28 && ms < 700) { const w = pitch.toWorld(dx / d, dy / d); pendSw = { dx: w[0], dy: w[1], p: Math.min(1, d / 200 + (ms < 200 ? 0.2 : 0)) }; }
          swipe = null;
        }
      };
      box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
      box.addEventListener('contextmenu', (e) => e.preventDefault());
      function showJoy() {
        const j = $('.fm-joy'); if (!j) return;
        const r = joyR();
        j.hidden = false; j.style.setProperty('--r', r + 'px'); j.style.left = joy.x0 + 'px'; j.style.top = joy.y0 + 'px';
        const dx = joy.x - joy.x0, dy = joy.y - joy.y0, d = Math.hypot(dx, dy), k = d > r ? r / d : 1;
        j.firstChild.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      }
      function sheetAct(a, id) {
        if (a === 'resume') { resume(); return; }
        if (a === 'fin') { finishMatch(m); return; }
        if (a === 'out') { selOut = +id; sfx('tap'); sheet(); return; }
        if (a === 'in') {
          if (selOut == null) return;
          if (Mt.sub(m, side, selOut, +id)) { m.tm[side].man = 1; sfx('fmWhistle', 1); }
          else sfx('bad');
          selOut = null; sheet(); return;
        }
        if (a === 'mform') { Mt.tactic(m, side, { form: id }); FM.setTactic(s, { form: id }); }
        else if (a === 'mment') { Mt.tactic(m, side, { ment: +id }); FM.setTactic(s, { ment: +id }); }
        else if (a === 'mpress') { Mt.tactic(m, side, { press: +id }); FM.setTactic(s, { press: +id }); }
        sfx('tap'); sheet();
      }
      function onKey(e) {
        if (!el.isConnected) { detach(); return; }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (G.document.querySelector('.overlay:not([hidden])')) return;
        if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { e.preventDefault(); if (e.key === 'Escape' || !paused) pause(); else resume(); return; }
        if (paused || over || !play) return;
        if (KEYS[e.key]) { e.preventDefault(); keys[e.key] = true; return; }
        if (e.key === 'z' || e.key === 'Z' || e.key === 'k' || e.key === 'K') { e.preventDefault(); kA = true; return; }
        if (e.key === 'x' || e.key === 'X' || e.key === ' ' || e.key === 'l' || e.key === 'L') { e.preventDefault(); kB = true; }
      }
      function onKeyUp(e) {
        if (KEYS[e.key]) keys[e.key] = false;
        if (e.key === 'z' || e.key === 'Z' || e.key === 'k' || e.key === 'K') kA = false;
        if (e.key === 'x' || e.key === 'X' || e.key === ' ' || e.key === 'l' || e.key === 'L') kB = false;
      }
      function onVis() { if (!el.isConnected) { detach(); return; } if (G.document.hidden) pause(); else redraw(); }
      function onShow(e) { if (e && e.persisted) redraw(); }
      function onBlur() { keys = {}; joy = null; held = { a: false, b: false }; kA = kB = false; }
      cv.addEventListener('contextlost', (e) => e.preventDefault());
      cv.addEventListener('contextrestored', redraw);
      let ro = null;
      if (G.ResizeObserver) { ro = new G.ResizeObserver(() => { measure(); frame(performance.now(), 0); }); ro.observe(box); }
      function detach() {
        G.removeEventListener('keydown', onKey); G.removeEventListener('keyup', onKeyUp); G.removeEventListener('blur', onBlur);
        G.document.removeEventListener('visibilitychange', onVis); G.removeEventListener('pageshow', onShow);
        if (ro) { ro.disconnect(); ro = null; }
      }
      G.addEventListener('keydown', onKey); G.addEventListener('keyup', onKeyUp); G.addEventListener('blur', onBlur);
      G.document.addEventListener('visibilitychange', onVis); G.addEventListener('pageshow', onShow);
      function destroy() { stop(); detach(); clearTimeout(sayT); if (HH.music && HH.music.crowd) HH.music.crowd(0); box.remove(); }

      theme(true); measure(); hud();
      if (m.ph === 'end') { over = true; frame(performance.now(), 0); endSheet(); }
      else if (resumed) { paused = false; pause(); }
      else { say(L('fm_h_start')); sfx('fmWhistle', 2); start(); }
      // per i controlli di qualità (Playwright): stato e comandi
      el._fm = Object.assign(el._fm || {}, { m: () => m, pause, resume, pitch: () => pitch, speed: (v) => { speed = v; }, frameMs: () => frameMs });
      return { destroy, pause, resume, get paused() { return paused || over; } };
    }

    /* ---------- delega degli eventi del gestionale ---------- */
    el.onclick = (e) => {
      const b = e.target.closest('[data-act]');
      if (!b || b.disabled || (mt && e.target.closest('.fm-match'))) return;
      const a = b.dataset.act;
      if (a === 'cyes') { confEl.hidden = true; newCareer(); return; }
      if (a === 'cno') { confEl.hidden = true; return; }
      act(a, b.dataset.id);
    };

    /* ---------- avvio ---------- */
    build();
    const stored = storeGet(KEY, null);
    // il salvataggio dell'app ha la precedenza; senza (dopo una vittoria) si riparte dalla copia della carriera
    let st = saved && FM.okSaved(saved) ? saved : stored && FM.okSaved(stored) ? stored : null;
    if (st) {
      s = st;
      if (saved && s === saved && s.phase === 'over' && !s.awarded) { s.awarded = 1; storeSet(KEY, s); }   // la vittoria la assegna l'app
      else if (s.phase === 'over' && s.awarded) FM.nextSeason(s);
      render();
      if (s.live && s.live.m) startMatch(s.live.mode, s.live);
      else if (s.phase === 'over' && !s.awarded) later(award, 1200);
    } else { newWorld(); render(); }
    el._fm = Object.assign(el._fm || {}, { state: () => s, act, world: () => world, award });

    return {
      // a stagione finita: la stagione dopo; altrimenti chiede se cominciare una carriera nuova
      fresh() { if (s && s.phase === 'over') season(); else if (s) confirmNew(); },
      restart() { if (s) confirmNew(); },
      // annulla l'ultima azione del gestionale (formazione, tattica, mercato); in partita mette in pausa
      undo() {
        if (mt) { mt.paused ? mt.resume() : mt.pause(); return; }
        if (!undoJ) { sfx('bad'); return; }
        s = JSON.parse(undoJ); undoJ = null; ui.sel = -1; render(); changed(); sfx('tap');
      },
      pause() { if (mt) mt.pause(); },
      resume() { if (mt) mt.resume(); },
      paused: () => !!(mt && mt.paused),
      destroy() { timers.forEach(clearTimeout); timers = []; if (s) storeSet(KEY, s); stopMatch(); el.onclick = null; },
      snapshot: () => s,
    };
  }

  HH.games.push({
    id: 'fm', name: 'Hari Calcio Manager', rules: 'r_fm',
    rulesEn: 'Choose a club of kawaii animals and guide it for many seasons: league with promotions and relegations, cup, formation and tactics, training, market and acorn budget. Play every match as you like: instant result, watch it from above with substitutions, or play it yourself with stick and buttons!',
    art, create, fill: true,
    tutorial: TUT,
    rate: (s) => (s && HH.fm ? HH.fm.rate(s) : 1),
    parTime: () => 1800,
    solved: (s) => !!s && s.phase === 'over' && !s.awarded,
    progress: (s) => {
      if (!s || !HH.fm) return 0;
      if (s.live && s.live.m && s.phase === 'season') return Math.min(0.99, (s.slot + Math.min(1, ((s.live.m.half - 1) * s.live.m.hl + s.live.m.t) / (s.live.m.hl * 2))) / s.cal.length);
      return HH.fm.progress(s);
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
