/* Hari Rubamazzo — interfaccia. Il tavolo comune (src/cards/cards-table.js) fa quasi tutto: qui ci sono le parti del
 * rubamazzo (carte in tavola, mazzetti scoperti con la carta in cima, che cosa prende o ruba la carta scelta, scelta
 * tra più possibilità, animazione del furto, riepilogo), l'illustrazione della card, il tutorial e la registrazione.
 * Regole: rubamazzo-logic.js, docs/games/rubamazzo.md.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.games = HH.games || [];
  const label = (k, en) => { const v = HH.i18n && HH.i18n.t ? HH.i18n.t(k) : k; return v && v !== k ? v : en; };
  const EN = {
    rb_lay: "This card takes nothing: it goes on the table.", rb_take: 'Same value on the table: you take it!', rb_steal: "Steal {n}'s pile: +{k} cards!",
    rb_many: '{n} choices: you pick.', rb_choose: 'What do you take?', rb_steal_btn: "Steal {n}'s pile ({k} cards)", rb_sum: 'Capture by sum.',
    rb_pile: 'Pile', rb_cards: 'Cards in the pile', rb_steals: 'Piles stolen', rb_left: 'Cards left on the table', rb_stolen: 'Stolen!',
    rb_v_sum: 'Capture by sum', rb_v_sum_i: 'with no equal card, take cards that add up to yours (like in scopa)', rb_v_all: 'Take all equal cards',
    rb_v_all_i: 'one card takes every card of the same value on the table',
    tu_rubamazzo_1: 'Play one card per turn. If a card of the same value is on the table, take it and put both on your pile, face up.',
    tu_rubamazzo_2: 'The top card of each pile is visible. If it has the same value as your card, steal the whole pile!',
    tu_rubamazzo_3: 'No capture? Your card goes on the table. A card that can take or steal must do it. Most cards at the end wins!',
  };
  const L = (k) => label(k, EN[k] || (HH.cardsEN && HH.cardsEN[k]) || k);
  const RB = () => HH.rubamazzo;
  const rankOf = (c) => (c % 10) + 1;
  const isCap = (m) => m.steal !== undefined || m.take.length > 0;

  /* ---------- parti del tavolo ---------- */
  function center(d, T) {
    const sel = T.sel(), h = d.h;
    const can = new Set();
    if (sel >= 0 && d.phase === 'play' && d.turn === d.seat) RB().legalView(h).filter((m) => m.c === sel && m.take && m.take.length).forEach((m) => m.take.forEach((c) => can.add(c)));
    const deck = h.deck ? `<span class="cd-deck" data-k="deck" aria-label="${T.L('cd_deck')}: ${h.deck}">${T.back()}<em>${h.deck}</em></span>` : '';
    return `<div class="cd-side">${deck}</div><div class="cd-table">${h.table.map((c) => T.card(c, `cd-t${can.has(c) ? ' can' : ''}`)).join('')}</div>`;
  }
  // mazzetto scoperto: la carta in cima (che si può rubare con lo stesso valore) e quante carte ha
  function seatExtra(d, s, T) {
    const p = d.h.piles[s], sel = T.sel();
    const steal = sel >= 0 && s !== d.seat && d.phase === 'play' && d.turn === d.seat && p.top >= 0 && rankOf(p.top) === rankOf(sel);
    const topC = p.top >= 0 ? `<span class="rb-top" data-k="c${p.top}" role="img" aria-label="${T.cardName(p.top)}">${HH.cardsArt.face(T.deck(), p.top)}</span>` : `<span class="rb-top rb-empty"></span>`;
    return `<span class="cd-pile rb-pile${steal ? ' steal' : ''}" data-k="p${s}" data-pile="${s}" aria-label="${L('rb_pile')}: ${p.n}">${topC}<b>${p.n}</b></span>`;
  }
  const choices = (d, c) => RB().legalView(d.h).filter((m) => m.c === c);
  const hot = (d) => [...new Set(RB().legalView(d.h).filter(isCap).map((m) => m.c))];
  function hint(d, c, T) {
    const ms = choices(d, c), tap = `<small>${L('cd_tap2')}</small>`;
    if (!ms.length) return '';
    if (ms.length > 1) return `<span class="cd-why">${T.mini(c)}<b>${T.fmt('rb_many', { n: ms.length })}</b></span>${tap}`;
    const m = ms[0];
    if (m.steal !== undefined) return `<span class="cd-why">${T.mini(c)}<i>=</i>${T.mini(d.h.piles[m.steal].top)}<b>${T.fmt('rb_steal', { n: T.nameOf(d, m.steal), k: d.h.piles[m.steal].n })}</b></span>${tap}`;
    if (m.take.length) return `<span class="cd-why">${T.mini(c)}<i>=</i>${m.take.map(T.mini).join('<i>+</i>')}<b>${m.take.length > 1 && !d.h.on.all ? L('rb_sum') : L('rb_take')}</b></span>${tap}`;
    return `<span class="cd-why">${T.mini(c)}<b>${L('rb_lay')}</b></span>${tap}`;
  }
  const takes = (m) => ({ cards: m.take || [], pile: m.steal });
  function chooser(d, c, moves, T) {
    const lab = (m) => (m.steal !== undefined
      ? `${T.mini(d.h.piles[m.steal].top)}<b>${T.fmt('rb_steal_btn', { n: T.nameOf(d, m.steal), k: d.h.piles[m.steal].n })}</b>`
      : `<i>→</i>${m.take.map(T.mini).join('')}<small>+${m.take.length + 1}</small>`);
    return `<div class="cd-choose"><h3>${L('rb_choose')}</h3>${moves.map((m) => `<button type="button" class="cd-ch" data-act="pick" data-mv='${JSON.stringify(m)}'>${T.mini(c)}${lab(m)}</button>`).join('')}
      <button type="button" class="cd-tb" data-act="close"><span>${T.L('lf_cancel')}</span></button></div>`;
  }
  function summary(res, d, T) {
    const D = res.detail, n = D.cards.length;
    const row = (key, cells, hi) => `<tr><th>${L(key)}</th>${cells.map((x, t) => `<td${hi && t === res.win ? ' class="cd-pt"' : ''}>${x}</td>`).join('')}</tr>`;
    let rows = row('rb_cards', D.cards, true) + row('rb_steals', D.stolen);
    rows += `<tr class="cd-tot"><th>${L('br_hands')}</th>${d.won.map((w) => `<td>${w}<small>/${d.opts.target}</small></td>`).join('')}</tr>`;
    const head = Array.from({ length: n }, (_, s) => `<th><i class="cd-face">${HH.cardsArt.who(T.whoOf(d, s))}</i></th>`).join('');
    const line = res.win >= 0 ? `<p class="cd-note">${L('br_hand_win')} <i class="cd-face">${HH.cardsArt.who(T.whoOf(d, res.win))}</i></p>` : `<p class="cd-note">${T.L('cd_draw')}</p>`;
    return `${line}<table class="cd-tab" style="--n:${n}"><thead><tr><th></th>${head}</tr></thead><tbody>${rows}</tbody></table>${D.left ? `<p class="cd-note">${L('rb_left')}: ${D.left}</p>` : ''}`;
  }
  function sfxFor(ev, sfx) {
    if (ev.t === 'lay') sfx('cdPlay', 'tap');
    else if (ev.t === 'take') sfx('cdTake', 'place');
    else if (ev.t === 'steal') sfx('cdSteal', 'pick');
    else if (ev.t === 'deal') sfx('cdShuffle', 'pour');
  }
  // furto: la carta arriva sul tavolo, la carta in cima al mazzetto derubato si illumina, poi il mazzetto vola via
  const anim = {
    async steal(ev, d, H) {
      let x = H.step(d, ev);
      await H.show(x, { from: ev.seat, marks: [ev.c] });
      const pile = H.wrap.querySelector(`[data-pile="${ev.from}"]`);
      if (pile) pile.classList.add('steal', 'tk');
      const b = document.createElement('div');
      b.className = 'cd-burst rb-burst';
      b.innerHTML = `<b>${L('rb_stolen')}</b>${[0, 1, 2, 3, 4, 5].map((k) => `<i style="--k:${k}"></i>`).join('')}`;
      H.wrap.appendChild(b);
      setTimeout(() => b.remove(), 1500);
      await H.wait(800);
      const top = d.h.piles[ev.from].top;
      x = H.clone(x);
      x.h.table = x.h.table.filter((c) => c !== ev.c);
      x.h.piles[ev.seat] = { n: x.h.piles[ev.seat].n + ev.n + 1, top: ev.c };
      x.h.piles[ev.from] = { n: 0, top: -1 };
      await H.show(x, { fly: { keys: ['c' + ev.c, 'c' + top, 'p' + ev.from], to: ev.seat } });
      return x;
    },
  };

  /* ---------- illustrazione della card (120×90) e tutorial ---------- */
  const A = () => HH.cardsArt;
  const deckNow = () => { const id = HH.store ? HH.store.get('cd:deck', 'napoletane') : 'napoletane'; return (HH.decks && HH.decks[id]) || null; };
  const tc = (x, y, w, c, cls = '', d = null, rot = 0) => `<g class="${cls}"${rot ? ` transform="rotate(${rot} ${x + w / 2} ${y + w * 2 / 3})"` : ''}><svg x="${x}" y="${y}" width="${w}" height="${w * 4 / 3}" viewBox="0 0 60 80">${A().face(d, c).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`;
  const tb = (x, y, w, d = null) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 4 / 3}" viewBox="0 0 60 80">${A().back(d).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
  const art = () => `<svg viewBox="0 0 120 90" class="rb-art" aria-hidden="true">
    <ellipse cx="60" cy="62" rx="56" ry="24" fill="var(--cd-felt)"/><ellipse cx="60" cy="62" rx="50" ry="19" fill="none" stroke="var(--cd-felt-line)" stroke-width="1.6" stroke-dasharray="3 4"/>
    ${tb(16, 36, 24)}${tb(18, 33, 24)}${tc(20, 30, 24, 14)}
    <g class="rb-a-grab">${tc(62, 22, 26, 34, '', null, 8)}<path d="M92 30q12 4 14 18" fill="none" stroke="var(--cd-ink)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 4"/>
    <path d="M100 44l6 6 3-8" fill="none" stroke="var(--cd-ink)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>
    <path d="M50 14l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="var(--cd-star)" class="rb-a-tw"/></svg>`;
  const tut = (inner) => `<svg viewBox="0 0 120 90" class="cd-tu" aria-hidden="true"><rect x="2" y="2" width="116" height="86" rx="14" fill="var(--cd-felt)"/>${inner}</svg>`;
  const arrow = '<path d="M50 44h14M58 38l7 6-7 6" fill="none" stroke="var(--cd-ink)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
  const tutorial = [
    { key: 'tu_rubamazzo_1', en: EN.tu_rubamazzo_1, art: () => { const d = deckNow(); return tut(`${tc(14, 22, 30, 4, 'cd-tu-go', d)}${arrow}${tc(74, 22, 30, 24, 'cd-tu-blink', d)}`); } },
    { key: 'tu_rubamazzo_2', en: EN.tu_rubamazzo_2, art: () => { const d = deckNow(); return tut(`${tc(10, 22, 30, 7, 'cd-tu-go', d)}${arrow}${tb(72, 30, 28, d)}${tb(74, 26, 28, d)}${tc(76, 22, 28, 37, 'cd-tu-blink', d)}<text x="90" y="84" text-anchor="middle" class="cd-tu-t big">!</text>`); } },
    { key: 'tu_rubamazzo_3', en: EN.tu_rubamazzo_3, art: () => { const d = deckNow(); return tut(`${tc(10, 18, 26, 2, '', d)}${tc(40, 18, 26, 15, '', d)}${tc(70, 18, 26, 29, 'cd-tu-go', d)}<text x="60" y="80" text-anchor="middle" class="cd-tu-t">40</text>`); } },
  ];
  tutorial.forEach((t) => { const f = t.art; Object.defineProperty(t, 'art', { get: f, enumerable: true }); });

  const spec = {
    id: 'rubamazzo', name: 'Hari Rubamazzo', rules: null, EN, targetKey: 'br_target', players: [2, 3, 4],
    defaults: { players: 2, level: 1, target: 2, variants: { sum: false, all: false } },
    variants: [{ k: 'sum', key: 'rb_v_sum', info: 'rb_v_sum_i' }, { k: 'all', key: 'rb_v_all', info: 'rb_v_all_i' }],
    center, seatExtra, choices, takes, hot, hint, chooser, summary, sfxFor, anim,
  };
  // fragoline: vittoria e carte di distacco medie per mano dal secondo
  function rate(m) {
    if (!m || !m.scores) return 1;
    const diff = (m.scores[0] - Math.max(...m.scores.slice(1))) / (m.hand + 1);
    return diff >= 10 ? 3 : diff >= 4 ? 2 : 1;
  }

  HH.games.push({
    id: 'rubamazzo', name: 'Hari Rubamazzo', rules: 'r_rubamazzo', art, tutorial, fill: true,
    rulesEn: 'The fun Italian card game with the 40-card regional decks: take the card of the same value from the table, or steal a whole pile when its top card matches yours! Whoever ends with the most cards wins. From 2 to 4 players, each for themselves.',
    create(el, ctx, saved) { spec.rules = HH.rubamazzo.rules; return HH.cardTable(el, ctx, saved, spec); },
    rate, parTime: (m) => 180 * (m && m.hand >= 0 ? m.hand + 1 : 2),
    progress: (m) => (m ? HH.cards.progress(m) : 0.5),
    solved: (m) => !!m && m.phase === 'over' && m.winner === 0,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
