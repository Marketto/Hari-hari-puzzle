/* Giochi di carte — tavolo comune (UI): HH.cardTable(el, ctx, saved, spec) monta un gioco di carte completo e
 * restituisce l'istanza del contratto dei giochi { fresh, restart, undo, snapshot, pause, resume, destroy }.
 * Documentazione: docs/cards.md.
 *
 * Zone (CSS grid, cards.css): barra dei punti · avversari (in alto, a sinistra, a destra; mani coperte col dorso del
 * mazzo, mucchio delle prese) · tavolo di feltro (lo disegna spec.center: carte in tavola o carte della mano, mazzo e
 * briscola) · la mia mano a ventaglio (tocca per scegliere, tocca di nuovo o trascina in su per giocare) · riga delle
 * spiegazioni (perché una presa è possibile o obbligata) · strumenti (mazzo, nuova partita, rete).
 * Animazioni: ogni giocata arriva come eventi (cards-core: lay/take/deal/rest, play/trick/draw, hand); la UI li mostra
 * in coda con stati intermedi (la carta calata, le carte prese che si illuminano e volano nel mucchio, le carte nuove
 * che partono dal mazzo). Ogni carta ha data-k = "c<id>": tra un disegno e l'altro si anima con FLIP (proprietà
 * translate, indipendente dal transform del ventaglio).
 * Mazzo regionale: scelta condivisa da tutti i giochi di carte (HH.store 'cd:deck'), elenco con ricerca come nel
 * Mahjong; si scarica con HH.loadDeck (src/themes), con una carta di riserva finché non arriva.
 * Avversari al computer: facile, normale, esperto (regole del gioco, bot che vede solo la sua vista).
 * Rete (HH.mp + cards-net.js): chi ospita tiene la partita vera e manda a ciascuno solo la sua vista; il posto di chi
 * esce passa al computer, "Invita di nuovo" lo restituisce a un amico. In rete la partita non si salva.
 *
 * spec = { id, name, rules, targetKey, variants: [{ k, key, need }], center(d, T), seatExtra(d, seat, T), hint(d, c, T),
 *          choices(d, c) → mosse possibili con quella carta (una mossa può essere una lista: si mandano di fila),
 *          summary(res, d, T), sfxFor(ev), tools(d, T), onTool(act, b, X) (X.send(mv) manda una mossa), playable(d), hot(d),
 *          turnHint(d, T) (riga quando tocca a me), anim: { tipo: async (ev, d, H) → vista } (eventi propri del gioco:
 *          accuso, furto), sigHTML(k, T, seat), sigAll, players: [ammessi], ... }  (T = helper del tavolo: card(), back(), name(), L())
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const label = (k, en) => { const v = HH.i18n && HH.i18n.t ? HH.i18n.t(k) : k; return v && v !== k ? v : en; };
  const EN = {
    cd_deck: 'Deck', cd_lv0: 'Easy', cd_lv1: 'Normal', cd_lv2: 'Expert', cd_level: 'Computer', cd_players: 'Players', cd_teams: 'in pairs',
    cd_target: 'Points to win', cd_variants: 'Variants', cd_start: 'Play', cd_net: 'Play together', cd_new: 'New match', cd_you: 'You',
    cd_friend: 'Friend', cd_turn_you: 'Your turn!', cd_turn: "{n}'s turn", cd_pick: 'Tap a card, then tap it again (or drag it up) to play it.', cd_tap2: 'Tap it again or drag it up to play it.',
    cd_hand_end: 'End of the hand', cd_next: 'Next hand', cd_total: 'Total', cd_won: 'You won the match!', cd_lost: 'The others won this time. Try again!', cd_rejoin: 'Your friend is back!',
    cd_again: 'Rematch', cd_wait_host: 'Waiting for the host…', cd_wait_friend: 'Waiting for your friend…', cd_left: 'Your friend left: the computer plays for them.',
    cd_lost_link: 'Connection lost: back to playing alone.', cd_invite: 'Invite again', cd_leave: 'Play alone', cd_mate: 'Friend as my partner',
    cd_hand_n: 'Hand {n}', cd_draw: 'Draw!', cd_s_denari: 'coins', cd_s_coppe: 'cups', cd_s_bastoni: 'clubs', cd_s_spade: 'swords', cd_s_cuori: 'hearts',
    cd_s_quadri: 'diamonds', cd_s_fiori: 'clubs', cd_s_picche: 'spades', cd_s_ghiande: 'acorns', cd_s_foglie: 'leaves', cd_s_campanelli: 'bells',
    th_search: 'Search', th_close: 'Close', th_none: 'Nothing found', th_offline: 'This theme is not available offline yet', lf_cancel: 'Cancel',
    ry_who_bunny: 'Bunny', ry_who_fox: 'Fox', ry_who_panda: 'Panda', ry_who_kitty: 'Kitty',
  };
  HH.cardsEN = EN;
  const A = () => HH.cardsArt, C = () => HH.cards;
  const norm = (x) => String(x).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const reduce = () => G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clone = (x) => JSON.parse(JSON.stringify(x));

  /* ---------- scelta del mazzo regionale, condivisa da tutti i giochi di carte (anche dal solitario) ----------
   * HH.cardDecks(wrap, { L, sfx, later, onChange(deck), onClose() }) → { id(), deck(), open(), close(), isOpen(), pick(id), toast(t) }
   * Elenco dei 16 mazzi italiani con ricerca senza accenti e anteprima, come l'elenco dei temi del Mahjong; la scelta
   * è ricordata in HH.store ('cd:deck') e il mazzo si scarica con HH.loadDeck (carta di riserva finché non arriva). */
  HH.cardDecks = function (wrap, o) {
    const L = o.L, sfx = o.sfx || (() => {}), later = o.later || ((fn, ms) => setTimeout(fn, ms));
    const store = HH.store || { get: (k, d) => d, set() {} };
    let deckId = A().DECKS.includes(store.get('cd:deck', '')) ? store.get('cd:deck', '') : 'napoletane';
    let deck = (HH.decks && HH.decks[deckId]) || null;
    let alive = true;
    const PREV = [0, 16, 29, 38];
    const deckReady = (id) => !!(HH.decks && HH.decks[id]);
    function deckRow(id) {
      const d = HH.decks && HH.decks[id];
      const pv = d ? PREV.slice(0, 3).map((c) => `<i class="cd-pk-t">${A().face(d, c)}</i>`).join('') : `<i class="cd-pk-t cd-pk-ph">${L('th_d_' + id).replace(/^.*\s/, '').charAt(0).toUpperCase()}</i>`;
      return `<button type="button" class="cd-pk-o" role="option" data-deck="${id}" aria-selected="${id === deckId}"><span class="cd-pk-ts">${pv}</span><span class="cd-pk-n"><b>${L('th_d_' + id)}</b></span></button>`;
    }
    let pick = null;
    function open() {
      if (pick) return;
      sfx('tap');
      const coll = typeof Intl !== 'undefined' && Intl.Collator ? new Intl.Collator((HH.i18n && HH.i18n.code) || 'en') : null;
      const ids = A().DECKS.slice().sort((a, b) => (coll ? coll.compare(L('th_d_' + a), L('th_d_' + b)) : 0));
      pick = document.createElement('div');
      pick.className = 'cd-pick';
      pick.setAttribute('role', 'dialog'); pick.setAttribute('aria-modal', 'true'); pick.setAttribute('aria-label', L('cd_deck'));
      pick.innerHTML = `<div class="cd-pk-box"><div class="cd-pk-head"><b>${L('cd_deck')}</b><button type="button" class="cd-tb cd-pk-x" data-pk="close" aria-label="${L('th_close')}">✕</button></div>
        <div class="cd-pk-prev" aria-hidden="true"></div>
        <input type="search" class="cd-pk-q" placeholder="${L('th_search')}" aria-label="${L('th_search')}" autocomplete="off">
        <div class="cd-pk-list" role="listbox" aria-label="${L('cd_deck')}">${ids.map(deckRow).join('')}<p class="cd-pk-none" hidden>${L('th_none')}</p></div></div>`;
      wrap.appendChild(pick);
      prev();
      const q = pick.querySelector('.cd-pk-q');
      q.oninput = () => {
        const w = norm(q.value); let any = false;
        pick.querySelectorAll('.cd-pk-o').forEach((x) => { x.hidden = !!w && !norm(`${L('th_d_' + x.dataset.deck)} ${x.dataset.deck}`).includes(w); any = any || !x.hidden; });
        pick.querySelector('.cd-pk-none').hidden = any;
      };
      pick.onkeydown = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
      pick.onclick = (e) => {
        e.stopPropagation();
        if (e.target === pick || e.target.closest('[data-pk="close"]')) { close(); return; }
        const x = e.target.closest('.cd-pk-o');
        if (x) choose(x.dataset.deck);
      };
      const s0 = pick.querySelector('[aria-selected="true"]');
      if (s0) { if (s0.scrollIntoView) s0.scrollIntoView({ block: 'nearest' }); s0.focus({ preventScroll: true }); }
    }
    function prev() {
      if (!pick) return;
      pick.querySelector('.cd-pk-prev').innerHTML = `${PREV.map((c) => `<i class="cd-pk-t">${A().face(deck, c)}</i>`).join('')}<i class="cd-pk-t">${A().back(deck)}</i><span>${L('th_d_' + deckId)}</span>`;
      pick.querySelectorAll('.cd-pk-o').forEach((x) => {
        x.setAttribute('aria-selected', String(x.dataset.deck === deckId));
        if (deckReady(x.dataset.deck) && x.querySelector('.cd-pk-ph')) x.outerHTML = deckRow(x.dataset.deck);
      });
    }
    function choose(id) {
      if (id === deckId) { close(); return; }
      deckId = id; store.set('cd:deck', id);
      deck = (HH.decks && HH.decks[id]) || null;
      sfx('cdShuffle', 'blip');
      ensure();
      prev(); if (o.onChange) o.onChange(deck);
      const x = pick && pick.querySelector(`.cd-pk-o[data-deck="${id}"]`);
      if (x && !deckReady(id)) x.classList.add('loading');
    }
    function close() {
      if (!pick) return;
      pick.remove(); pick = null;
      if (o.onClose) o.onClose();
    }
    function ensure() {
      if (deck && deck.id === deckId) return;
      const want = deckId;
      if (!HH.loadDeck) return;
      HH.loadDeck(want).then((d) => { if (!alive || deckId !== want) return; deck = d; prev(); if (o.onChange) o.onChange(deck); })
        .catch(() => { if (!alive || deckId !== want) return; toast(L('th_offline')); });
    }
    function toast(text) {
      const t = document.createElement('div');
      t.className = 'cd-toast'; t.setAttribute('role', 'status'); t.textContent = text;
      wrap.appendChild(t);
      later(() => t.remove(), 2800);
    }
    ensure();
    return { id: () => deckId, deck: () => deck, open, close, isOpen: () => !!pick, pick: (id) => { open(); choose(id); close(); }, toast,
      destroy() { alive = false; if (pick) { pick.remove(); pick = null; } } };
  };

  HH.cardTable = function (el, ctx, saved, spec) {
    const L = (k) => label(k, (spec.EN && spec.EN[k]) || EN[k] || k);
    const fmt = (k, o) => L(k).replace(/\{(\w+)\}/g, (_, x) => (o[x] !== undefined ? o[x] : ''));
    const store = HH.store || { get: (k, d) => d, set() {} };
    const optKey = 'cd:opts:' + spec.id;
    let alive = true, paused = false, busy = false;
    let m = null;               // partita (locale o di chi ospita)
    let mode = 'local';         // 'local' · 'host' · 'guest'
    let net = null, netLink = null, guestSeat = 1, gview = null;
    let shown = null;           // vista disegnata adesso
    let sel = -1;               // carta della mano scelta
    let deck = null;            // mazzo scelto (HH.cardDecks, più sotto)
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); return t; };
    const wait = (ms) => new Promise((r) => later(r, reduce() ? Math.min(ms, 120) : ms));
    const sfx = (name, alt) => { const f = (ctx.sfx && (ctx.sfx[name] || (alt && ctx.sfx[alt]))); if (f) try { f(); } catch (e) { /* audio */ } };

    /* ---------- impalcatura ---------- */
    el.innerHTML = `<div class="cd-wrap cd-${spec.id}">
      <div class="cd-bar" role="status"></div>
      <div class="cd-top"></div><div class="cd-left"></div><div class="cd-right"></div>
      <div class="cd-felt" dir="ltr"></div>
      <div class="cd-me"><div class="cd-hand" dir="ltr"></div><div class="cd-mine"></div></div>
      <div class="cd-info" aria-live="polite"></div>
      <div class="cd-tools"></div>
      <div class="cd-sheet" hidden></div>
    </div>`;
    const wrap = el.querySelector('.cd-wrap');
    const $ = (s) => wrap.querySelector(s);
    const Z = { bar: $('.cd-bar'), top: $('.cd-top'), left: $('.cd-left'), right: $('.cd-right'), felt: $('.cd-felt'), hand: $('.cd-hand'),
      mine: $('.cd-mine'), info: $('.cd-info'), tools: $('.cd-tools'), sheet: $('.cd-sheet') };

    // dimensione delle carte dalla misura vera del riquadro (contratto fill)
    let W = 360, H = 640;
    function measure() {
      const r = wrap.getBoundingClientRect();
      if (r.width < 50 || r.height < 50) return false;
      W = r.width; H = r.height;
      const land = W > H * 1.15;
      const cw = Math.round(Math.max(44, Math.min(land ? H / 4.3 : W / 4.6, land ? 118 : 112, H / 5.6)));
      wrap.style.setProperty('--cw', cw + 'px');
      wrap.classList.toggle('cd-land', land);
      return true;
    }

    /* ---------- helper per le specifiche dei giochi ---------- */
    const mySeat = () => (mode === 'guest' ? (gview ? gview.seat : 1) : 0);
    const nameOf = (d, s) => {
      if (s === d.seat) return L('cd_you');
      const kind = d.opts.seats[s];
      if (kind === 'net' || (mode === 'guest' && kind === 'me')) return (netLink && netLink.peer && netLink.peer.name) || L('cd_friend');
      return L('ry_who_' + d.opts.who[s]);
    };
    const whoOf = (d, s) => (s === d.seat ? 'hari' : (d.opts.seats[s] === 'net' || (mode === 'guest' && d.opts.seats[s] === 'me')) ? 'kitty' : d.opts.who[s]);
    const suitName = (c) => (deck ? L('cd_s_' + A().suitOf(deck, c)) : L('cd_s_' + ['denari', 'coppe', 'bastoni', 'spade'][Math.floor(c / 10)]));
    const cardName = (c) => `${A().label(deck, c, HH.i18n && HH.i18n.code)} ${suitName(c)}`;
    const card = (c, cls = '', extra = '') => `<span class="cd-c ${cls}" data-k="c${c}" data-c="${c}" role="img" aria-label="${cardName(c)}" ${extra}>${A().face(deck, c)}</span>`;
    const back = (cls = '', k = '') => `<span class="cd-c cd-b ${cls}"${k ? ` data-k="${k}"` : ''} aria-hidden="true">${A().back(deck)}</span>`;
    const mini = (c) => `<span class="cd-mini" role="img" aria-label="${cardName(c)}">${A().face(deck, c)}</span>`;
    const T = { L, fmt, card, back, mini, cardName, suitName, nameOf, whoOf, deck: () => deck, mode: () => mode, sel: () => sel, mySeat };

    /* ---------- disegno di una vista ---------- */
    const rel = (d, s) => (s - d.seat + d.h.n) % d.h.n;
    const zoneOf = (d, s) => { const r = rel(d, s), n = d.h.n; return n === 2 ? 'top' : n === 3 ? (r === 1 ? 'top r' : 'top l') : ['', 'right', 'top', 'left'][r]; };
    function seatHTML(d, s, mark) {
      const on = d.phase === 'play' && d.turn === s;
      const k = d.h.counts[s], fan = Array.from({ length: Math.min(k, 10) }, (_, i) => back('cd-fb', i === 0 ? `h${s}` : '')).join('');
      // segnali: solo quelli del compagno (gli avversari non si vedono)
      const sig = d.h.sig && d.h.sig[s] && spec.sigHTML && (spec.sigAll || (C().pairsOf(d.opts) && s % 2 === d.seat % 2)) ? spec.sigHTML(d.h.sig[s], T, s) : '';
      return `<div class="cd-seat${on ? ' on' : ''}${mark && mark.win === s ? ' joy' : ''}" data-seat="${s}">
        <i class="cd-face">${A().who(whoOf(d, s), mark && mark.win === s)}</i>
        <b class="cd-nm">${nameOf(d, s)}</b>
        <span class="cd-fan" data-hand="${s}" aria-label="${k}">${fan}<em>${k}</em></span>
        ${spec.seatExtra ? spec.seatExtra(d, s, T) : ''}${sig}</div>`;
    }
    // ventaglio della mano: posizioni calcolate (left, rotazione, abbassamento ai lati)
    function handHTML(d) {
      const hand = d.h.hand, k = hand.length;
      const cw = parseFloat(wrap.style.getPropertyValue('--cw')) || 70;
      const avail = Math.max(cw * 1.4, Z.hand.getBoundingClientRect().width || W * 0.8);
      const step = k > 1 ? Math.min(cw * 0.86, (avail - cw - 8) / (k - 1)) : 0;
      const can = myTurn(d) ? new Set((spec.playable ? spec.playable(d) : hand)) : new Set();
      const hot = myTurn(d) && spec.hot ? new Set(spec.hot(d)) : new Set();
      return hand.map((c, i) => {
        const off = i - (k - 1) / 2, rot = (off * Math.min(5, 26 / Math.max(1, k))).toFixed(1), dy = (Math.abs(off) ** 2 * Math.min(2.2, 9 / k)).toFixed(1);
        const x = (avail / 2 + off * step - cw / 2).toFixed(1);
        return `<button type="button" class="cd-c cd-h${sel === c ? ' sel' : ''}${can.has(c) ? '' : ' off'}${hot.has(c) ? ' hot' : ''}" data-k="c${c}" data-c="${c}" style="left:${x}px;--r:${rot}deg;--y:${dy}px;z-index:${i + 1}" aria-label="${cardName(c)}" aria-pressed="${sel === c}">${A().face(deck, c)}</button>`;
      }).join('');
    }
    const myTurn = (d) => !!d && d.phase === 'play' && d.turn === d.seat && !busy;
    function barHTML(d) {
      const nT = d.scores.length, hands = !!(spec.rules && spec.rules.targetsHands);
      const team = (t) => Array.from({ length: d.h.n }, (_, s) => s).filter((s) => C().teamOf(d.opts, s) === t);
      const teams = Array.from({ length: nT }, (_, t) => `<span class="cd-sc${team(t).includes(d.seat) ? ' me' : ''}">${team(t).map((s) => `<i class="cd-face">${A().who(whoOf(d, s))}</i>`).join('')}<b>${hands ? d.won[t] : d.scores[t]}</b></span>`).join('');
      return `<span class="cd-hn">${fmt('cd_hand_n', { n: d.hand + 1 })}</span>${teams}<span class="cd-tg">/ ${d.opts.target}</span>`;
    }
    function render(d, o = {}) {
      if (!d) return;
      const n = d.h.n;
      Z.bar.innerHTML = barHTML(d);
      const seats = { top: [], left: [], right: [] };
      for (let s = 0; s < n; s++) if (s !== d.seat) { const z = zoneOf(d, s); seats[z.split(' ')[0]].push(seatHTML(d, s, o.mark)); }
      Z.top.innerHTML = seats.top.join(''); Z.left.innerHTML = seats.left.join(''); Z.right.innerHTML = seats.right.join('');
      wrap.dataset.n = n;
      Z.felt.innerHTML = spec.center(d, T, o);
      Z.hand.innerHTML = handHTML(d);
      const me = d.seat, on = d.phase === 'play' && d.turn === me;
      const sig = d.h.sig && d.h.sig[me] && spec.sigHTML ? spec.sigHTML(d.h.sig[me], T) : '';
      Z.mine.innerHTML = `<div class="cd-seat cd-self${on ? ' on' : ''}" data-seat="${me}"><i class="cd-face">${A().who('hari', o.mark && o.mark.win === me)}</i>
        <b class="cd-nm">${L('cd_you')}</b>${spec.seatExtra ? spec.seatExtra(d, me, T) : ''}${sig}</div>`;
      if (o.marks) o.marks.forEach((c) => { const e = wrap.querySelector(`.cd-felt [data-k="c${c}"]`); if (e) e.classList.add('tk'); });
      picked.forEach((c) => { const e = wrap.querySelector(`.cd-felt [data-k="c${c}"]`); if (e) e.classList.add('pk'); });
      info(d);
      tools(d);
      shown = d;
    }
    function info(d) {
      let t = '';
      if (d.phase === 'play') {
        if (d.turn === d.seat) t = sel >= 0 && spec.hint ? spec.hint(d, sel, T) : (spec.turnHint && spec.turnHint(d, T)) || `<b>${L('cd_turn_you')}</b> <small>${L('cd_pick')}</small>`;
        else if (d.turn >= 0) t = `<span>${fmt('cd_turn', { n: nameOf(d, d.turn) })}</span>`;
      }
      Z.info.innerHTML = t;
    }
    function tools(d) {
      // strumenti compatti: icona con l'etichetta come aria-label e title (il tutorial li spiega)
      const b = (act, icon, key, extra = '') => `<button type="button" class="cd-tb cd-ic" data-act="${act}" aria-label="${L(key)}" title="${L(key)}" ${extra}>${icon}</button>`;
      let h = `<button type="button" class="cd-tb" data-act="deck" aria-haspopup="dialog" aria-label="${L('cd_deck')}: ${L('th_d_' + decks.id())}"><i class="cd-mini">${A().face(deck, 6)}</i><span>${L('th_d_' + decks.id())}</span></button>`;
      if (mode === 'local') h += b('opts', A().icon.gear, 'cd_new');
      if (HH.mp && HH.mp.pair && HH.cardsNet) {
        if (mode === 'local') h += b('net', A().icon.phones, 'cd_net');
        else if (mode === 'host' && (!net || net.closed())) h += b('invite', A().icon.phones, 'cd_invite');
        if (mode !== 'local') h += b('leave', A().icon.exit, 'cd_leave');
      }
      if (spec.tools && d) h += spec.tools(d, T);
      Z.tools.innerHTML = h;
    }

    /* ---------- animazioni: FLIP tra due disegni, carte che volano al mucchio ---------- */
    const rectsOf = () => { const o = new Map(); wrap.querySelectorAll('[data-k]').forEach((e) => o.set(e.dataset.k, e.getBoundingClientRect())); return o; };
    function flipFrom(e, r0, delay = 0, dur = 340) {
      const r1 = e.getBoundingClientRect();
      const dx = r0.left + r0.width / 2 - (r1.left + r1.width / 2), dy = r0.top + r0.height / 2 - (r1.top + r1.height / 2);
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      const sc = r0.width && r1.width ? r0.width / r1.width : 1;
      if (reduce() || !e.animate) return;
      e.animate([{ translate: `${dx}px ${dy}px`, scale: String(sc) }, { translate: '0 0', scale: '1' }], { duration: dur, delay, easing: 'cubic-bezier(.3,.9,.35,1.05)', fill: 'backwards' });
    }
    function anchorRect(sel2) { const e = wrap.querySelector(sel2); return e ? e.getBoundingClientRect() : null; }
    // disegna d e anima: carte già viste (FLIP), carte nuove dalla mano dell'avversario (from) o dal mazzo (fromDeck),
    // carte che spariscono verso un mucchio (fly: { keys, to })
    function show(d, o = {}) {
      const before = rectsOf();
      const ghosts = [];
      if (o.fly && !reduce()) {
        const wr = wrap.getBoundingClientRect();
        o.fly.keys.forEach((k) => {
          const old = wrap.querySelector(`[data-k="${k}"]`), r = before.get(k);
          if (!old || !r) return;
          const g = old.cloneNode(true);
          g.removeAttribute('data-k'); g.classList.add('cd-ghost'); g.classList.remove('tk', 'sel');
          Object.assign(g.style, { left: `${r.left - wr.left}px`, top: `${r.top - wr.top}px`, width: `${r.width}px`, height: `${r.height}px`, transform: 'none' });
          ghosts.push(g);
        });
      }
      render(d, o);
      const deckR = anchorRect('[data-k="deck"]');
      let nNew = 0;
      wrap.querySelectorAll('[data-k]').forEach((e) => {
        const k = e.dataset.k, r0 = before.get(k);
        if (r0) { flipFrom(e, r0); return; }
        if (k[0] !== 'c') return;
        if (o.from !== undefined) { const fr = before.get(`h${o.from}`) || anchorRect(`[data-seat="${o.from}"]`); if (fr) flipFrom(e, fr, 0, 420); }
        else if (o.fromDeck && deckR && e.closest('.cd-hand, .cd-felt')) flipFrom(e, deckR, 60 * nNew++, 380);
      });
      if (o.fromDeck && deckR && !reduce()) {
        // le carte pescate dagli altri: dorsi che volano verso la loro mano
        wrap.querySelectorAll('.cd-fan').forEach((f, i) => { const b = f.querySelector('.cd-c'); if (b) flipFrom(b, deckR, 80 * i, 380); });
      }
      if (ghosts.length) {
        const wr = wrap.getBoundingClientRect();
        const to = anchorRect(`[data-seat="${o.fly.to}"] .cd-face`) || anchorRect(`[data-seat="${o.fly.to}"]`);
        ghosts.forEach((g, i) => {
          wrap.appendChild(g);
          if (!to || !g.animate) { g.remove(); return; }
          const r = g.getBoundingClientRect();
          const dx = to.left + to.width / 2 - (r.left + r.width / 2), dy = to.top + to.height / 2 - (r.top + r.height / 2);
          const a = g.animate([{ translate: '0 0', scale: '1', opacity: 1 }, { translate: `${dx}px ${dy}px`, scale: '.35', opacity: 0.2 }], { duration: 480, delay: i * 45, easing: 'cubic-bezier(.5,0,.7,.4)', fill: 'forwards' });
          a.onfinish = () => g.remove();
          later(() => g.remove(), 1200);
        });
        void wr;
      }
      return wait(o.fly ? 520 : o.fromDeck ? 460 : 360);
    }

    // stati intermedi di una vista per un evento (solo per disegnare)
    function step(d, ev) {
      const x = clone(d), h = x.h;
      const fromHand = (s, c) => { if (s === x.seat) h.hand = h.hand.filter((y) => y !== c); else h.counts[s] = Math.max(0, h.counts[s] - 1); if (s === x.seat) h.counts[s] = h.hand.length; };
      if (ev.t === 'lay' || ev.t === 'take') { fromHand(ev.seat, ev.c); h.table = (h.table || []).concat(ev.c); }
      if (ev.t === 'play') { fromHand(ev.seat, ev.c); h.trick = (h.trick || []).concat([[ev.seat, ev.c]]); if (ev.sig && h.sig) h.sig[ev.seat] = ev.sig; }
      if (ev.t === 'steal') { fromHand(ev.seat, ev.c); h.table = (h.table || []).concat(ev.c); }
      x.turn = -1;
      return x;
    }
    const queue = [];
    function enqueue(fn) { queue.push(fn); if (!busy) runQueue(); }
    async function runQueue() {
      busy = true;
      while (queue.length && alive) { try { await queue.shift()(); } catch (e) { if (G.console) G.console.error(e); } }
      busy = false;
      if (!alive) return;
      if (shown) { info(shown); Z.hand.innerHTML = handHTML(shown); }
      pump();
    }
    // mostra il passaggio da una vista all'altra con gli eventi di una giocata
    function animate(next, events) {
      enqueue(async () => {
        let d = shown || next;
        let handEv = null;
        for (const ev of events) {
          if (!alive) return;
          if (spec.sfxFor) spec.sfxFor(ev, sfx);
          if (ev.t === 'lay' || ev.t === 'play') { d = step(d, ev); await show(d, { from: ev.seat }); }
          else if (ev.t === 'take') {
            d = step(d, ev);
            await show(d, { from: ev.seat, marks: [ev.c, ...ev.cards] });
            if (ev.scopa && spec.burst) spec.burst(ev, T, wrap);
            await wait(ev.scopa ? 900 : 620);
            const x = clone(d), gone = new Set([ev.c, ...ev.cards]);
            x.h.table = x.h.table.filter((c) => !gone.has(c));
            d = x;
            await show(d, { fly: { keys: [...gone].map((c) => 'c' + c), to: ev.seat } });
          } else if (ev.t === 'trick') {
            await wait(720);
            const x = clone(d); x.h.trick = [];
            d = x;
            await show(d, { fly: { keys: ev.cards.map((c) => 'c' + c), to: ev.win }, mark: { win: ev.win } });
          } else if (ev.t === 'rest') {
            if (ev.cards.length && ev.seat >= 0) { const x = clone(d); x.h.table = []; d = x; await show(d, { fly: { keys: ev.cards.map((c) => 'c' + c), to: ev.seat } }); }
          } else if (ev.t === 'deal' || ev.t === 'draw') {
            d = next;
            await show(d, { fromDeck: true });
          } else if (ev.t === 'hand') handEv = ev;
          else if (spec.anim && spec.anim[ev.t]) d = (await spec.anim[ev.t](ev, d, { show, wait, step, clone, T, wrap, next })) || d;
        }
        sel = -1;
        render(next);
        if (handEv || next.phase !== 'play') summary(next);
      });
    }

    /* ---------- riepilogo di fine mano e di fine partita ---------- */
    function summary(d) {
      if (!d.res) return;
      const over = d.phase === 'over';
      const myT = C().teamOf(d.opts, d.seat);
      const won = over && d.winner === myT;
      let btn = '';
      if (mode === 'guest') btn = `<p class="cd-note">${L('cd_wait_host')}</p>`;
      else if (!over) btn = `<button type="button" class="candy cd-go" data-act="next"><span>${L('cd_next')}</span></button>`;
      else if (!won || mode !== 'local') btn = `<div class="cd-row"><button type="button" class="candy cd-go" data-act="again"><span>${L('cd_again')}</span></button>${mode === 'local' ? `<button type="button" class="cd-tb" data-act="opts">${A().icon.gear}<span>${L('cd_new')}</span></button>` : ''}</div>`;
      const head = over ? `<h3 class="cd-big${won ? ' win' : ''}">${won ? L('cd_won') : d.winner < 0 ? L('cd_draw') : L('cd_lost')}</h3>` : `<h3>${L('cd_hand_end')}</h3>`;
      sheet(`<div class="cd-sum">${head}${spec.summary(d.res, d, T)}${btn}</div>`, 'sum');
      if (over && mode === 'local') {
        if (won) { sfx('cdScopa', 'cupDone'); if (ctx.react) ctx.react('happy'); later(() => { hideSheet(); ctx.win(); }, 2400); }
        else { sfx('lose'); if (ctx.react) ctx.react('oops'); }
      } else if (over) { sfx(won ? 'cupDone' : 'lose'); }
      else sfx('blip');
    }
    let sheetKind = '';
    function sheet(html, kind) { Z.sheet.innerHTML = `<div class="cd-box">${html}</div>`; Z.sheet.hidden = false; sheetKind = kind; const f = Z.sheet.querySelector('button, input'); if (f) f.focus({ preventScroll: true }); }
    function hideSheet() { Z.sheet.hidden = true; Z.sheet.innerHTML = ''; sheetKind = ''; }

    /* ---------- partita locale o di chi ospita ---------- */
    function loadOpts() {
      const o = store.get(optKey, null) || {};
      const d = spec.defaults;
      return { players: (spec.players || [2, 3, 4]).includes(o.players) ? o.players : d.players, level: [0, 1, 2].includes(o.level) ? o.level : d.level,
        target: spec.rules.targets.includes(o.target) ? o.target : d.target, variants: Object.assign({}, d.variants, o.variants || {}), mate: o.mate !== false };
    }
    let opts = loadOpts();
    const seatsFor = (o, netOn) => {
      const n = o.players, s = Array.from({ length: n }, (_, i) => (i === 0 ? 'me' : 'bot'));
      if (netOn) { guestSeat = n === 4 && o.mate && spec.rules.pairs !== false ? 2 : 1; s[guestSeat] = 'net'; }
      return s;
    };
    function newMatch(seed, netOn) {
      m = C().newMatch(spec.id, { players: opts.players, level: opts.level, target: opts.target, variants: opts.variants, seats: seatsFor(opts, netOn) }, seed);
      sel = -1; shown = null;
      hideSheet();
      begin(true, true);
    }
    const seedNow = () => (Math.random() * 2147483647) >>> 0;
    function begin(fresh, reset) {
      const d = C().view(m, 0);
      sfx('cdShuffle', 'pour');
      if (fresh) {
        // distribuzione: si parte da una vista senza carte e le carte arrivano dal mazzo
        const empty = clone(d); empty.h.hand = []; empty.h.counts = empty.h.counts.map(() => 0); if (empty.h.table) empty.h.table = [];
        render(empty);
        enqueue(async () => { await wait(120); await show(d, { fromDeck: true }); });
      } else enqueue(async () => { render(d); if (d.phase !== 'play') summary(d); });
      // al client: la nuova distribuzione (le sue carte arrivano dal mazzo)
      if (mode === 'host' && net) net.push(fresh ? [{ t: 'deal' }] : []);
      if (mode === 'local') ctx.changed(reset ? { reset: true } : undefined);
    }
    // giocata di un posto (locale o del client in rete); restituisce true se applicata
    function doMove(seat, mv) {
      if (!m) return false;
      const r = C().play(m, seat, mv);
      if (!r.ok) return false;
      sel = -1;
      animate(C().view(m, 0), r.events);
      if (mode === 'host' && net) net.push(r.events);
      if (mode === 'local') ctx.changed();
      return true;
    }
    // il computer gioca il suo turno (dopo le animazioni)
    let pumpT = null;
    function pump() {
      if (!alive || paused || busy || mode === 'guest' || !m || m.phase !== 'play') return;
      const s = C().turn(m);
      if (!C().isBot(m, s) || pumpT) return;
      pumpT = later(() => { pumpT = null; if (busy || paused || !m || m.phase !== 'play' || C().turn(m) !== s || !C().isBot(m, s)) { pump(); return; } doMove(s, C().botMove(m, s)); }, reduce() ? 250 : 650);
    }
    function nextHand() {
      if (mode === 'guest' || !m || m.phase !== 'end') return;
      hideSheet();
      C().nextHand(m);
      shown = null;
      begin(true);
    }

    /* ---------- mosse del giocatore ---------- */
    // carte del tavolo già toccate per scegliere tra più prese (si azzera cambiando carta o giocando)
    let picked = [];
    function tapCard(c) {
      const d = shown;
      if (!d || !myTurn(d) || !d.h.hand.includes(c)) { sfx('mark'); return; }
      if (sel !== c) { sel = c; picked = []; sfx('tap'); render(d); return; }
      playCard(c);
    }
    function playCard(c) {
      const d = shown;
      if (!d || !myTurn(d)) return;
      const moves = spec.choices(d, c);
      if (!moves.length) { sfx('bad'); return; }
      if (moves.length === 1) { send(moves[0]); return; }
      // più prese possibili: si sceglie quale
      sheet(spec.chooser(d, c, moves, T), 'choose');
    }
    /* Con una carta scelta si può toccare direttamente la carta del tavolo (o il mazzetto) da prendere: se una sola presa la
     * contiene si gioca subito, altrimenti la carta resta segnata e si tocca la successiva finché la presa è una sola.
     * spec.takes(mossa) → { cards: [carte del tavolo prese], pile: posto derubato o undefined }. */
    function tapTarget(card, pile) {
      const d = shown;
      if (!d || !myTurn(d) || sel < 0 || !spec.takes) return false;
      const moves = spec.choices(d, sel);
      if (!moves.length) return false;
      const tk = (mv) => spec.takes(mv) || { cards: [] };
      if (pile !== undefined) {
        if (!moves.some((x) => tk(x).pile !== undefined)) return false;
        const mv = moves.find((x) => tk(x).pile === pile);
        if (!mv) { sfx('bad'); return true; }
        picked = []; send(mv); return true;
      }
      const has = (mv, set) => set.every((x) => tk(mv).cards.includes(x));
      if (!moves.some((x) => tk(x).cards.includes(card))) { sfx('bad'); return true; }
      let want = picked.includes(card) ? picked.filter((x) => x !== card) : [...picked, card];
      if (!moves.some((x) => has(x, want))) want = [card];           // combinazione impossibile: si riparte da questa carta
      const cand = moves.filter((x) => has(x, want));
      const exact = cand.filter((x) => tk(x).cards.length === want.length);
      if (cand.length === 1 || (exact.length === 1 && cand.length === exact.length)) { picked = []; send(cand.length === 1 ? cand[0] : exact[0]); return true; }
      picked = want; sfx('tap'); render(d);
      return true;
    }
    function send(mv) {
      if (Array.isArray(mv)) { mv.forEach((x) => send(x)); return; }     // più mosse di fila (es. accuso e carta)
      hideSheet(); picked = [];
      if (mode === 'guest') {
        if (!net) return;
        sel = -1;
        // la vista arriva da chi ospita; intanto la carta resta in mano finché non torna la conferma
        net.move(mv);
        busy = true; later(() => { if (busy && !queue.length) { busy = false; if (shown) render(shown); } }, 2500);
        return;
      }
      if (!doMove(mySeat(), mv)) sfx('bad');
    }

    /* ---------- input: tocco, trascinamento, pulsanti ---------- */
    let drag = null;
    Z.hand.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.cd-h');
      if (!b) return;
      drag = { b, c: +b.dataset.c, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
      try { b.setPointerCapture(e.pointerId); } catch (er) { /* niente */ }
    });
    Z.hand.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 12) drag.moved = true;
      if (drag.moved && myTurn(shown)) drag.b.style.translate = `${dx}px ${Math.min(0, dy)}px`;
    });
    const endDrag = (e, cancel) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      const d0 = drag; drag = null;
      d0.b.style.translate = '';
      if (cancel) return;
      if (d0.moved) {
        const dy = e.clientY - d0.y;
        if (dy < -Math.max(40, (parseFloat(wrap.style.getPropertyValue('--cw')) || 70) * 0.6) && myTurn(shown)) { sel = d0.c; playCard(d0.c); }
        d0.b.dataset.drag = '1';
      }
    };
    Z.hand.addEventListener('pointerup', (e) => endDrag(e));
    Z.hand.addEventListener('pointercancel', (e) => endDrag(e, true));
    wrap.addEventListener('click', (e) => {
      const h = e.target.closest('.cd-h');
      if (h) { if (h.dataset.drag) { delete h.dataset.drag; return; } tapCard(+h.dataset.c); return; }
      if (sel >= 0 && !e.target.closest('[data-act]')) {
        const tc = e.target.closest('.cd-felt .cd-t'), pl = e.target.closest('[data-pile]');
        if (tc && tapTarget(+tc.dataset.c)) return;
        if (pl && +pl.dataset.pile !== (shown && shown.seat) && tapTarget(-1, +pl.dataset.pile)) return;
      }
      const b = e.target.closest('[data-act]');
      if (!b || !wrap.contains(b)) {
        // tocco sul feltro: si deseleziona
        if (sel >= 0 && e.target.closest('.cd-felt') && shown) { sel = -1; picked = []; render(shown); }
        return;
      }
      const act = b.dataset.act;
      if (act === 'deck') openDecks();
      else if (act === 'opts') { sfx('tap'); setup(); }
      else if (act === 'next') { sfx('tap'); nextHand(); }
      else if (act === 'again') { sfx('tap'); if (mode === 'local') newMatch(seedNow()); else if (mode === 'host') newMatch(seedNow(), true); }
      else if (act === 'start') { sfx('tap'); readSetup(); mode = 'local'; newMatch(seedNow()); }
      else if (act === 'net' || act === 'netgo') { sfx('tap'); if (act === 'netgo') readSetup(); startNet(); }
      else if (act === 'invite') { sfx('tap'); startNet(true); }
      else if (act === 'leave') { sfx('tap'); leaveNet(); }
      else if (act === 'close') { sfx('tap'); hideSheet(); if (!m && mode === 'local') newMatch(seedNow()); }
      else if (act === 'pick') send(JSON.parse(b.dataset.mv));
      else if (act === 'opt') { sfx('tap'); setOpt(b); }
      else if (spec.onTool) spec.onTool(act, b, { m: () => m, shown: () => shown, rerender: () => { if (m && mode === 'local') render(C().view(m, 0)); }, mode: () => mode, send: (mv) => send(mv), changed: () => ctx.changed(), sfx, T, sheet, hide: hideSheet });
    });
    wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !Z.sheet.hidden && sheetKind !== 'sum') { e.stopPropagation(); hideSheet(); } });

    /* ---------- nuova partita: opzioni ---------- */
    let draft = null;
    function setup() {
      draft = clone(opts);
      paintSetup();
    }
    function paintSetup() {
      const o = draft;
      const seg = (name, vals, cur, fmtV) => `<div class="cd-seg" role="radiogroup">${vals.map((v) => `<button type="button" class="cd-opt" data-act="opt" data-o="${name}" data-v="${v}" role="radio" aria-checked="${v === cur}">${fmtV(v)}</button>`).join('')}</div>`;
      const vs = (spec.variants || []).filter((v) => !v.need || v.need === o.players);
      sheet(`<div class="cd-setup"><h3>${spec.name}</h3>
        <label>${L('cd_players')}</label>${seg('players', spec.players || [2, 3, 4], o.players, (v) => (v === 4 && spec.rules.pairs !== false ? `4 <small>${L('cd_teams')}</small>` : String(v)))}
        <label>${L('cd_level')}</label>${seg('level', [0, 1, 2], o.level, (v) => L('cd_lv' + v))}
        <label>${L(spec.targetKey || 'cd_target')}</label>${seg('target', spec.rules.targets, o.target, String)}
        ${vs.length ? `<label>${L('cd_variants')}</label><div class="cd-vars">${vs.map((v) => `<button type="button" class="cd-opt cd-var" data-act="opt" data-o="var" data-v="${v.k}" role="switch" aria-checked="${!!o.variants[v.k]}"><b>${L(v.key)}</b>${v.info ? `<small>${L(v.info)}</small>` : ''}</button>`).join('')}</div>` : ''}
        ${o.players === 4 && spec.rules.pairs !== false && HH.mp && HH.mp.pair ? `<button type="button" class="cd-opt cd-var" data-act="opt" data-o="mate" role="switch" aria-checked="${!!o.mate}"><b>${L('cd_mate')}</b></button>` : ''}
        <div class="cd-row"><button type="button" class="cd-tb" data-act="deck"><i class="cd-mini">${A().face(deck, 6)}</i><span>${L('th_d_' + decks.id())}</span></button></div>
        <div class="cd-row"><button type="button" class="candy cd-go" data-act="start"><span>${L('cd_start')}</span></button>
        ${HH.mp && HH.mp.pair && HH.cardsNet ? `<button type="button" class="cd-tb" data-act="netgo">${A().icon.phones}<span>${L('cd_net')}</span></button>` : ''}</div>
        ${m ? `<button type="button" class="cd-x" data-act="close" aria-label="${L('th_close')}">✕</button>` : ''}</div>`, 'setup');
    }
    function setOpt(b) {
      if (!draft) return;
      const k = b.dataset.o, v = b.dataset.v;
      if (k === 'var') {
        const def = (spec.variants || []).find((x) => x.k === v);
        draft.variants[v] = !draft.variants[v];
        if (draft.variants[v] && def && def.excl) def.excl.forEach((x) => { draft.variants[x] = false; });
      } else if (k === 'mate') draft.mate = !draft.mate;
      else draft[k] = +v;
      paintSetup();
    }
    function readSetup() {
      if (!draft) return;
      opts = draft; draft = null;
      store.set(optKey, opts);
    }

    /* ---------- scelta del mazzo (condivisa tra i giochi di carte: HH.cardDecks) ---------- */
    const decks = HH.cardDecks(wrap, { L, sfx, later, onChange: (d) => { deck = d; repaint(); }, onClose: () => { if (back2 === 'setup' && draft) paintSetup(); } });
    deck = decks.deck();
    let back2 = '';
    const openDecks = () => { back2 = sheetKind === 'setup' ? 'setup' : ''; decks.open(); };
    function repaint() { if (shown) render(shown); if (sheetKind === 'setup' && draft) paintSetup(); }
    const toast = (text) => decks.toast(text);

    /* ---------- rete locale (HH.mp + cards-net.js) ---------- */
    let pairing = false;
    function startNet(reinvite) {
      if (pairing || !HH.mp || !HH.mp.pair || !HH.cardsNet) return;
      pairing = true;
      hideSheet();
      Promise.resolve(HH.mp.pair({ game: spec.id, players: 2, title: spec.name })).then((link) => {
        pairing = false;
        if (!alive) { if (link) try { link.close(); } catch (e) { /* già chiuso */ } return; }
        if (!link) { if (!m) setup(); return; }
        netLink = link;
        if (link.role === 'host') {
          const keep = reinvite && mode === 'host' && m && m.opts.seats.includes('bot');
          // posto dell'amico deciso PRIMA di creare l'ospite (a 4 a coppie con "Amico in coppia con me" è il 2)
          if (!keep) seatsFor(opts, true);
          mode = 'host';
          net = HH.cardsNet.host(link, {
            seat: guestSeat, game: spec.id,
            view: (s) => C().view(m, s),
            move: (s, mv) => !!m && C().turn(m) === s && m.opts.seats[s] === 'net' && doMove(s, mv),
            onJoin: () => {
              if (keep) { m.opts.seats[guestSeat] = 'net'; toast(L('cd_rejoin')); render(C().view(m, 0)); }
              else newMatch(seedNow(), true);
            },
            onDrop: netDrop,
          });
          if (!keep) sheet(`<div class="cd-wait"><b>${L('cd_wait_friend')}</b><span class="cd-dots" aria-hidden="true"><i></i><i></i><i></i></span><button type="button" class="cd-tb" data-act="leave"><span>${L('lf_cancel')}</span></button></div>`, 'wait');
        } else {
          mode = 'guest'; m = null; gview = null;
          net = HH.cardsNet.guest(link, {
            game: spec.id,
            onView: (v, ev) => {
              const first = !gview || v.hand !== gview.hand || (v.phase === 'play' && gview.phase !== 'play') || v.seq < gview.seq;
              gview = v;
              busy = false;
              if (sheetKind === 'wait' || (sheetKind === 'sum' && v.phase === 'play')) hideSheet();
              if (first && !ev.length) { shown = null; enqueue(async () => { render(v); if (v.phase !== 'play') summary(v); }); }
              else animate(v, ev);
            },
            onReject: () => { busy = false; if (shown) render(shown); sfx('bad'); },
            onDrop: netDrop,
          });
          sheet(`<div class="cd-wait"><b>${L('cd_wait_host')}</b><span class="cd-dots" aria-hidden="true"><i></i><i></i><i></i></span><button type="button" class="cd-tb" data-act="leave"><span>${L('lf_cancel')}</span></button></div>`, 'wait');
        }
        if (shown) tools(shown);
      }).catch(() => { pairing = false; if (!m && alive) setup(); });
    }
    // il collegamento è caduto (o l'altro è uscito): chi ospita continua col computer al posto dell'amico,
    // il client torna a giocare da solo
    function netDrop(why) {
      if (!alive) return;
      el._cards.lastDrop = String(why || '');
      const was = mode;
      net = null; netLink = null;
      if (was === 'host' && !m) { mode = 'local'; hideSheet(); toast(L('cd_lost_link')); later(() => { if (alive && !m) setup(); }, 400); return; }
      if (was === 'host' && m) {
        if (m.opts.seats.includes('net')) m.opts.seats = m.opts.seats.map((k) => (k === 'net' ? 'bot' : k));
        if (sheetKind === 'wait') { hideSheet(); mode = 'local'; }
        toast(L(why === 'local' ? 'cd_leave' : 'cd_left'));
        if (shown) render(C().view(m, 0));
        pump();
        return;
      }
      if (was === 'guest') { mode = 'local'; gview = null; m = null; shown = null; toast(L('cd_lost_link')); later(() => { if (alive && !m) setup(); }, 400); }
    }
    function leaveNet() {
      const n = net;
      net = null; netLink = null;
      if (n) n.close();
      const was = mode;
      mode = 'local';
      if (was === 'host' && m) {
        m.opts.seats = m.opts.seats.map((k) => (k === 'net' ? 'bot' : k));
        hideSheet();
        // la partita in rete non si salva: si torna alle opzioni per una partita da soli
      }
      m = null; shown = null; gview = null;
      setup();
    }

    /* ---------- avvio ---------- */
    const ro = G.ResizeObserver ? new G.ResizeObserver(() => { if (!el.isConnected) { ro.disconnect(); return; } if (measure() && shown && !busy) render(shown); }) : null;
    if (ro) ro.observe(wrap);
    measure();
    // aggancio per le prove nel browser (Playwright): stato, vista, mossa forzata, posizione di una carta
    el._cards = {
      match: () => m, view: () => shown, refresh: () => { if (m && mode === 'local') { sel = -1; picked = []; render(C().view(m, mySeat())); } }, mode: () => mode, busy: () => busy || queue.length > 0, deck: () => decks.id(), lastDrop: '',
      state: () => ({ busy, queue: queue.length, paused, pump: !!pumpT, sheet: sheetKind }),
      pickDeck: (id) => decks.pick(id),
      // punto dove un dito toccherebbe davvero quella carta (nel ventaglio le carte si coprono: il centro della striscia
      // che si vede, così anche la correzione del tocco del browser sceglie questa carta)
      at: (k) => {
        const e = wrap.querySelector(`[data-k="${k}"]`);
        if (!e) return null;
        const r = e.getBoundingClientRect();
        for (const fy of [0.45, 0.25, 0.65]) {
          const y = r.top + r.height * fy;
          let best = null, run = null;
          for (let x = r.left + 1; x < r.right - 1; x += 2) {
            const hit = document.elementFromPoint(x, y), mine = !!hit && hit.closest('[data-k]') === e;
            if (mine) { if (!run) run = [x, x]; else run[1] = x; } else if (run) { if (!best || run[1] - run[0] > best[1] - best[0]) best = run; run = null; }
          }
          if (run && (!best || run[1] - run[0] > best[1] - best[0])) best = run;
          if (best && best[1] - best[0] >= 6) return [(best[0] + best[1]) / 2, y];
        }
        return [r.left + r.width / 2, r.top + r.height / 2];
      },
      legal: () => (shown && myTurn(shown) ? shown.h.hand.flatMap((c) => spec.choices(shown, c)) : []),
      net: () => net,
    };
    if (saved && C().validate(saved) && saved.game === spec.id) { m = saved; opts = Object.assign(opts, { players: m.opts.players, level: m.opts.level, target: m.opts.target, variants: m.opts.variants }); m.opts.seats = m.opts.seats.map((k) => (k === 'net' ? 'bot' : k)); begin(false); }
    else { later(() => setup(), 30); }

    return {
      fresh() { if (mode === 'host') { newMatch(seedNow(), true); return; } if (mode === 'guest') return; setup(); },
      restart() { if (mode !== 'local' || !m) return; newMatch(m.seed); },
      undo() { /* nelle carte non si torna indietro */ },
      snapshot: () => (mode === 'local' && m ? m : null),
      pause() { paused = true; if (pumpT) { clearTimeout(pumpT); timers.delete(pumpT); pumpT = null; } },
      resume() { paused = false; measure(); if (shown && !busy) render(shown); pump(); },
      destroy() {
        alive = false;
        timers.forEach(clearTimeout); timers.clear();
        if (ro) ro.disconnect();
        if (net) { try { net.close(); } catch (e) { /* già chiuso */ } net = null; }
        decks.destroy();
      },
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
