/* Hari Scopa — interfaccia. Il tavolo comune (src/cards/cards-table.js) fa quasi tutto: qui ci sono le parti della
 * scopa (carte in tavola, perché una presa è possibile o obbligata, scelta tra più prese, riepilogo dei punti),
 * l'illustrazione della card, il tutorial e la registrazione del gioco. Regole: scopa-logic.js, docs/games/scopa.md.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.games = HH.games || [];
  const label = (k, en) => { const v = HH.i18n && HH.i18n.t ? HH.i18n.t(k) : k; return v && v !== k ? v : en; };
  const EN = {
    sc_lay: "This card can't capture: it goes on the table.", sc_must: 'Same value on the table: you must take that card.',
    sc_sum: 'Capture by sum.', sc_many: '{n} captures possible: you choose.', sc_choose: 'Which cards do you take?', sc_scopa: 'Scopa!',
    sc_cards: 'Cards', sc_den: 'Coins (denari)', sc_sette: 'Settebello (7 of coins)', sc_prim: 'Primiera', sc_scope: 'Scope (sweeps)',
    sc_rebello: 'Re bello (king of coins)', sc_napola: 'Napola (ace-2-3 of coins…)', sc_hand: 'Hand points',
    sc_v_scopone: 'Scopone scientifico', sc_v_scopone_i: '4 players, 10 cards each, empty table', sc_v_scopone9: 'Classic scopone',
    sc_v_scopone9_i: '4 players, 9 cards each, 4 on the table', sc_v_rebello: 'Re bello', sc_v_rebello_i: 'the king of coins is worth a point',
    sc_v_napola: 'Napola', sc_v_napola_i: 'ace, 2 and 3 of coins: 3 points, +1 for each next coin',
    tu_scopa_1: 'Play one card per turn. It captures a card of the same value from the table: a 7 takes a 7!',
    tu_scopa_2: 'No equal card? Capture several cards that add up to your card: 3 + 4 takes a 7.',
    tu_scopa_3: 'If a card of the same value is on the table you must take it, not a sum. A card that can capture must capture; otherwise it goes on the table.',
    tu_scopa_4: 'Take every card on the table: it is a scopa, one point! At the end, the cards left go to whoever captured last.',
    tu_scopa_5: 'After each hand: one point each for most cards, most coins, the settebello (7 of coins), the best primiera and every scopa. Reach the target to win!',
    tu_scopa_6: 'Below you choose the deck of your region, a new match (computer level, players, variants) and play with a friend on two phones.',
  };
  const L = (k) => label(k, EN[k] || (HH.cardsEN && HH.cardsEN[k]) || k);
  const S = () => HH.scopa;
  const rankOf = (c) => (c % 10) + 1;
  const teamOf = (d, s) => (d.h.n === 4 ? s % 2 : s);

  /* ---------- parti del tavolo ---------- */
  function center(d, T) {
    const sel = T.sel(), h = d.h;
    let can = new Set(), must = false;
    if (sel >= 0 && d.phase === 'play' && d.turn === d.seat) {
      const cs = S().captures(h.table, sel);
      cs.forEach((g) => g.forEach((c) => can.add(c)));
      must = cs.length > 0 && cs[0].length === 1 && rankOf(cs[0][0]) === rankOf(sel);
    }
    const deck = h.deck ? `<span class="cd-deck" data-k="deck" aria-label="${T.L('cd_deck')}: ${h.deck}">${T.back()}<em>${h.deck}</em></span>` : '';
    return `<div class="cd-side">${deck}</div><div class="cd-table">${h.table.map((c) => T.card(c, `cd-t${can.has(c) ? (must ? ' must' : ' can') : ''}`)).join('')}</div>`;
  }
  function seatExtra(d, s, T) {
    const t = teamOf(d, s), h = d.h;
    return `<span class="cd-pile" data-pile="${s}" aria-label="${L('sc_cards')}: ${h.caps[t]}">${T.back('cd-pb')}<b>${h.caps[t]}</b></span>${h.scope[t] ? `<span class="cd-scope" aria-label="${L('sc_scope')}: ${h.scope[t]}">${'★'.repeat(Math.min(4, h.scope[t]))}${h.scope[t] > 4 ? h.scope[t] : ''}</span>` : ''}`;
  }
  const choices = (d, c) => S().legalView(d.h).filter((m) => m.c === c);
  const hot = (d) => d.h.hand.filter((c) => S().captures(d.h.table, c).length);
  function hint(d, c, T) {
    const cs = S().captures(d.h.table, c);
    const tap = `<small>${L('cd_tap2')}</small>`;
    if (!cs.length) return `<span class="cd-why">${T.mini(c)}<b>${L('sc_lay')}</b></span>${tap}`;
    const all = (g) => g.length === d.h.table.length && d.h.played + 1 < d.h.total;
    const eq = cs[0].length === 1 && rankOf(cs[0][0]) === rankOf(c);
    if (cs.length > 1) return `<span class="cd-why">${T.mini(c)}<b>${T.fmt('sc_many', { n: cs.length })}</b>${eq ? `<small>${L('sc_must')}</small>` : ''}</span>${tap}`;
    const g = cs[0];
    return `<span class="cd-why">${T.mini(c)}<i>=</i>${g.map(T.mini).join('<i>+</i>')}<b>${eq ? L('sc_must') : L('sc_sum')}</b>${all(g) ? `<b class="cd-hot">${L('sc_scopa')}</b>` : ''}</span>${tap}`;
  }
  const takes = (m) => ({ cards: m.t || [] });
  function chooser(d, c, moves, T) {
    const sum = (g) => (g.length > 1 ? g.map(rankOf).join(' + ') + ' = ' + rankOf(c) : '=' + rankOf(c));
    return `<div class="cd-choose"><h3>${L('sc_choose')}</h3>${moves.map((m) => `<button type="button" class="cd-ch" data-act="pick" data-mv='${JSON.stringify(m)}'>${T.mini(c)}<i>→</i>${m.t.map(T.mini).join('')}<small>${sum(m.t)}${m.t.length === d.h.table.length ? ` · ${L('sc_scopa')}` : ''}</small></button>`).join('')}
      <button type="button" class="cd-tb" data-act="close"><span>${T.L('lf_cancel')}</span></button></div>`;
  }
  function summary(res, d, T) {
    const D = res.detail, nT = D.teams.length, v = d.opts.variants;
    const faces = (t) => Array.from({ length: d.h.n }, (_, s) => s).filter((s) => teamOf(d, s) === t).map((s) => `<i class="cd-face">${HH.cardsArt.who(T.whoOf(d, s))}</i>`).join('');
    const pt = (on) => (on ? ' class="cd-pt"' : '');
    const row = (key, get, winKey) => `<tr><th>${L(key)}</th>${D.teams.map((x, t) => `<td${pt(winKey !== null && D.win[winKey] === t)}>${get(x, t)}</td>`).join('')}</tr>`;
    let rows = row('sc_cards', (x) => x.cards, 'cards') + row('sc_den', (x) => x.den, 'den') + row('sc_sette', (x) => (x.sette ? '✓' : '–'), 'sette')
      + row('sc_prim', (x) => x.prim || '–', 'prim') + `<tr><th>${L('sc_scope')}</th>${D.teams.map((x) => `<td${pt(x.scope > 0)}>${x.scope}</td>`).join('')}</tr>`;
    if (v.rebello) rows += row('sc_rebello', (x) => (x.rebello ? '✓' : '–'), 'rebello');
    if (v.napola) rows += `<tr><th>${L('sc_napola')}</th>${D.teams.map((x) => `<td${pt(x.napola > 0)}>${x.napola || '–'}</td>`).join('')}</tr>`;
    rows += `<tr class="cd-sub"><th>${L('sc_hand')}</th>${res.pts.map((p) => `<td>+${p}</td>`).join('')}</tr>`;
    rows += `<tr class="cd-tot"><th>${T.L('cd_total')}</th>${d.scores.map((p) => `<td>${p}<small>/${d.opts.target}</small></td>`).join('')}</tr>`;
    return `<table class="cd-tab" style="--n:${nT}"><thead><tr><th></th>${Array.from({ length: nT }, (_, t) => `<th>${faces(t)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
  }
  function sfxFor(ev, sfx) {
    if (ev.t === 'lay') sfx('cdPlay', 'tap');
    else if (ev.t === 'take') sfx(ev.scopa ? 'cdScopa' : 'cdTake', 'place');
    else if (ev.t === 'deal') sfx('cdShuffle', 'pour');
    else if (ev.t === 'rest' && ev.cards.length) sfx('cdTake', 'place');
  }
  function burst(ev, T, wrap) {
    const b = document.createElement('div');
    b.className = 'cd-burst';
    b.innerHTML = `<b>${L('sc_scopa')}</b>${[0, 1, 2, 3, 4, 5].map((k) => `<i style="--k:${k}"></i>`).join('')}`;
    wrap.appendChild(b);
    setTimeout(() => b.remove(), 1500);
  }

  /* ---------- illustrazione della card (120×90) e tutorial ---------- */
  const A = () => HH.cardsArt;
  const deckNow = () => { const id = HH.store ? HH.store.get('cd:deck', 'napoletane') : 'napoletane'; return (HH.decks && HH.decks[id]) || null; };
  const tc = (x, y, w, c, cls = '', d = null) => `<g class="${cls}"><svg x="${x}" y="${y}" width="${w}" height="${w * 4 / 3}" viewBox="0 0 60 80">${A().face(d, c).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`;
  const art = () => `<svg viewBox="0 0 120 90" class="sc-art" aria-hidden="true">
    <ellipse cx="60" cy="62" rx="56" ry="24" fill="var(--cd-felt)"/><ellipse cx="60" cy="62" rx="50" ry="19" fill="none" stroke="var(--cd-felt-line)" stroke-width="1.6" stroke-dasharray="3 4"/>
    ${tc(14, 34, 24, 2)}${tc(42, 40, 24, 13)}<g class="sc-a-up">${tc(70, 18, 28, 6)}</g>
    <g class="sc-a-broom"><path d="M96 10l-14 44" stroke="var(--cd-wood)" stroke-width="3.4" stroke-linecap="round"/><path d="M78 50l12 4-4 14c-6 2-12 0-16-4z" fill="var(--cd-gold)" stroke="var(--cd-ink)" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M73 60l3 5M78 61l1 6M83 62l-1 6" stroke="var(--cd-ink)" stroke-width="1.2" stroke-linecap="round"/></g>
    <path d="M104 22l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="var(--cd-star)" class="sc-a-tw"/></svg>`;
  const tut = (inner) => `<svg viewBox="0 0 120 90" class="cd-tu" aria-hidden="true"><rect x="2" y="2" width="116" height="86" rx="14" fill="var(--cd-felt)"/>${inner}</svg>`;
  const arrow = '<path d="M50 44h14M58 38l7 6-7 6" fill="none" stroke="var(--cd-ink)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
  const tutorial = [
    { key: 'tu_scopa_1', en: EN.tu_scopa_1, art: () => { const d = deckNow(); return tut(`${tc(14, 22, 30, 6, 'cd-tu-go', d)}${arrow}${tc(74, 22, 30, 36, 'cd-tu-blink', d)}`); } },
    { key: 'tu_scopa_2', en: EN.tu_scopa_2, art: () => { const d = deckNow(); return tut(`${tc(8, 24, 28, 6, 'cd-tu-go', d)}${arrow}${tc(68, 14, 24, 12, 'cd-tu-blink', d)}${tc(88, 34, 24, 23, 'cd-tu-blink', d)}<text x="92" y="30" class="cd-tu-t">3+4</text>`); } },
    { key: 'tu_scopa_3', en: EN.tu_scopa_3, art: () => { const d = deckNow(); return tut(`${tc(8, 24, 28, 6, 'cd-tu-go', d)}${arrow}${tc(68, 10, 22, 16, '', d)}${tc(90, 10, 22, 32, '', d)}${tc(78, 44, 24, 26, 'cd-tu-blink', d)}<path d="M70 42l40-30" stroke="var(--cd-no)" stroke-width="3" stroke-linecap="round"/>`); } },
    { key: 'tu_scopa_4', en: EN.tu_scopa_4, art: () => { const d = deckNow(); return tut(`${tc(10, 24, 28, 9, 'cd-tu-go', d)}${arrow}${tc(70, 18, 22, 3, 'cd-tu-blink', d)}${tc(90, 30, 22, 25, 'cd-tu-blink', d)}<text x="60" y="80" text-anchor="middle" class="cd-tu-t big">Scopa!</text>`); } },
    { key: 'tu_scopa_5', en: EN.tu_scopa_5, art: () => { const d = deckNow(); return tut(`${tc(10, 16, 26, 6, '', d)}${tc(40, 20, 26, 0, '', d)}${tc(70, 16, 26, 25, '', d)}<text x="60" y="80" text-anchor="middle" class="cd-tu-t">+1 +1 +1</text>`); } },
    { key: 'tu_scopa_6', en: EN.tu_scopa_6, art: () => tut(['hari', 'fox', 'kitty'].map((w, i) => `<svg x="${8 + i * 36}" y="14" width="34" height="34" viewBox="0 0 100 100">${A().FACES[w](i === 0)}</svg>`).join('')
      + `<g transform="translate(18 54)">${A().icon.deck.replace('<svg', '<svg width="22" height="22" color="var(--cd-ink)"')}</g><g transform="translate(49 54)">${A().icon.gear.replace('<svg', '<svg width="22" height="22" color="var(--cd-ink)"')}</g><g transform="translate(80 54)">${A().icon.phones.replace('<svg', '<svg width="22" height="22" color="var(--cd-ink)"')}</g>`) },
  ];
  tutorial.forEach((t) => { const f = t.art; Object.defineProperty(t, 'art', { get: f, enumerable: true }); });

  const spec = {
    id: 'scopa', name: 'Hari Scopa', rules: null, EN, targetKey: 'cd_target',
    defaults: { players: 2, level: 1, target: 11, variants: { scopone: false, scopone9: false, rebello: false, napola: false } },
    variants: [
      { k: 'scopone', key: 'sc_v_scopone', info: 'sc_v_scopone_i', need: 4, excl: ['scopone9'] },
      { k: 'scopone9', key: 'sc_v_scopone9', info: 'sc_v_scopone9_i', need: 4, excl: ['scopone'] },
      { k: 'rebello', key: 'sc_v_rebello', info: 'sc_v_rebello_i' },
      { k: 'napola', key: 'sc_v_napola', info: 'sc_v_napola_i' },
    ],
    center, seatExtra, choices, takes, hot, hint, chooser, summary, sfxFor, burst,
  };
  // fragoline: vittoria e margine sul secondo (a 3 giocatori), o sull'altra coppia
  function rate(m) {
    if (!m || !m.scores) return 1;
    const me = 0, others = m.scores.filter((_, t) => t !== me);
    const diff = m.scores[me] - Math.max(...others);
    if (diff <= 0) return 1;
    return diff >= Math.max(4, Math.ceil(m.opts.target / 3)) ? 3 : diff >= 2 ? 2 : 1;
  }

  HH.games.push({
    id: 'scopa', name: 'Hari Scopa', rules: 'r_scopa', art, tutorial, fill: true,
    rulesEn: 'The classic Italian card game with the 40-card regional decks: capture table cards of the same value or that add up to your card. Sweep the table for a scopa! Points for cards, coins, the settebello, the primiera and every scopa. 2, 3 or 4 players in pairs, against the computer or a friend.',
    create(el, ctx, saved) { spec.rules = HH.scopa.rules; return HH.cardTable(el, ctx, saved, spec); },
    rate, parTime: (m) => 240 * (m && m.hand >= 0 ? m.hand + 1 : 3),
    progress: (m) => (m ? HH.cards.progress(m) : 0.5),
    solved: (m) => !!m && m.phase === 'over' && m.winner === 0,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
