/* Hari Briscola — interfaccia. Il tavolo comune (src/cards/cards-table.js) fa quasi tutto: qui ci sono le parti della
 * briscola (mazzo con la briscola girata sotto, carte della mano in corso, chi prende con quale carta, segnali tra
 * compagni, riepilogo dei punti), l'illustrazione della card, il tutorial e la registrazione del gioco.
 * Regole: briscola-logic.js, docs/games/briscola.md.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.games = HH.games || [];
  const label = (k, en) => { const v = HH.i18n && HH.i18n.t ? HH.i18n.t(k) : k; return v && v !== k ? v : en; };
  const EN = {
    br_trump: 'Trump (briscola)', br_lead: 'You lead: any card. {p} points.', br_wins: 'This card takes the trick: +{p} points.', br_loses: "This card doesn't take the trick.",
    br_points: 'Points', br_cards: 'Cards taken', br_hands: 'Hands won', br_target: 'Hands to win', br_hand_win: 'Hand won by', br_tie: '60 to 60: a draw!',
    br_v_signals: 'Signals between partners', br_v_signals_i: '4 players: show your partner what you hold (against the computer only)',
    br_sig: 'Signal', br_sig_top: 'I have a high trump!', br_sig_load: 'I have an ace or a three', br_sig_trump: 'I have trumps', br_sig_none: 'Nothing good',
   
    tu_briscola_1: 'The card under the deck shows the trump suit, the briscola. Everyone plays one card per trick: any card is allowed.',
    tu_briscola_2: 'The highest trump takes the trick; with no trumps, the highest card of the suit led. Order: Ace, 3, King, Knight, Jack, then 7 down to 2.',
    tu_briscola_3: 'Points: Ace 11, 3 10, King 4, Knight 3, Jack 2. There are 120 in all: score more than 60 to win the hand.',
    tu_briscola_4: 'Whoever takes the trick draws first and leads the next one. In pairs, help your partner: against the computer you can send signals!',
  };
  const L = (k) => label(k, EN[k] || (HH.cardsEN && HH.cardsEN[k]) || k);
  const B = () => HH.briscola;
  const suitOf = (c) => Math.floor(c / 10), rankOf = (c) => (c % 10) + 1;
  const pts = (c) => B().POINTS[rankOf(c)];
  const teamOf = (d, s) => (d.h.n === 4 ? s % 2 : s);

  /* ---------- parti del tavolo ---------- */
  function center(d, T) {
    const h = d.h;
    const rel = (s) => (s - d.seat + h.n) % h.n;
    const pos = (s) => { const r = rel(s); return h.n === 2 ? ['b', 't'][r] : h.n === 3 ? ['b', 'tr', 'tl'][r] : ['b', 'r', 't', 'l'][r]; };
    const deck = h.deck ? `<span class="cd-deck br-deck" data-k="deck" aria-label="${T.L('cd_deck')}: ${h.deck}">${T.card(h.trump, 'br-trump', 'data-trump="1"')}${T.back('br-stack')}<em>${h.deck}</em></span>` : '';
    const ts = `<span class="br-ts" aria-label="${L('br_trump')}: ${T.suitName(h.trump)}"><small>${L('br_trump')}</small>${T.mini(h.trump)}</span>`;
    return `<div class="cd-side">${deck}${h.deck ? `<small class="br-cap">${L('br_trump')}: ${T.suitName(h.trump)}</small>` : ts}</div><div class="br-trick" data-n="${h.n}">${h.trick.map(([s, c]) => T.card(c, `br-p br-${pos(s)}`)).join('')}</div>`;
  }
  // (la carta di briscola sotto il mazzo ha data-k proprio: quando il mazzo finisce va in mano a chi la pesca)
  function seatExtra(d, s, T) {
    const t = teamOf(d, s), h = d.h;
    return `<span class="cd-pile" data-pile="${s}" aria-label="${L('br_points')}: ${h.pts[t]}">${T.back('cd-pb')}<b>${h.pts[t]}</b></span>`;
  }
  const choices = (d, c) => (d.h.hand.includes(c) ? [{ c }] : []);
  function hint(d, c, T) {
    const h = d.h, tap = `<small>${L('cd_tap2')}</small>`;
    const trump = suitOf(c) === h.tsuit ? ` <small class="cd-hot">${L('br_trump')}</small>` : '';
    if (!h.trick.length) return `<span class="cd-why">${T.mini(c)}<b>${T.fmt('br_lead', { p: pts(c) })}</b>${trump}</span>${tap}`;
    const win = B().winnerOf(h.trick.concat([[d.seat, c]]), h.tsuit) === d.seat;
    const p = h.trick.reduce((a, x) => a + pts(x[1]), 0) + pts(c);
    return `<span class="cd-why">${T.mini(c)}<b>${win ? T.fmt('br_wins', { p }) : L('br_loses')}</b>${trump}</span>${tap}`;
  }
  function summary(res, d, T) {
    const D = res.detail, nT = D.pts.length;
    const faces = (t) => Array.from({ length: d.h.n }, (_, s) => s).filter((s) => teamOf(d, s) === t).map((s) => `<i class="cd-face">${HH.cardsArt.who(T.whoOf(d, s))}</i>`).join('');
    const line = res.win >= 0 ? `<p class="cd-note">${L('br_hand_win')} ${faces(res.win)}</p>` : `<p class="cd-note">${L('br_tie')}</p>`;
    const rows = `<tr><th>${L('br_points')}</th>${D.pts.map((p, t) => `<td${t === res.win ? ' class="cd-pt"' : ''}>${p}</td>`).join('')}</tr>`
      + `<tr><th>${L('br_cards')}</th>${D.cards.map((x) => `<td>${x}</td>`).join('')}</tr>`
      + `<tr class="cd-tot"><th>${L('br_hands')}</th>${d.won.map((w) => `<td>${w}<small>/${d.opts.target}</small></td>`).join('')}</tr>`;
    return `${line}<table class="cd-tab" style="--n:${nT}"><thead><tr><th></th>${Array.from({ length: nT }, (_, t) => `<th>${faces(t)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
  }
  function sfxFor(ev, sfx) {
    if (ev.t === 'play') sfx('cdPlay', 'tap');
    else if (ev.t === 'trick') sfx(ev.pts >= 20 ? 'cdScopa' : 'cdTake', 'place');
    else if (ev.t === 'draw') sfx('cdDeal', 'tap');
  }
  const sigHTML = (k) => `<span class="cd-sig" role="note">${L('br_sig_' + k)}</span>`;
  // segnali: solo a 4 contro il computer, con la variante attiva
  function tools(d, T) {
    if (T.mode() !== 'local' || d.h.n !== 4 || !d.opts.variants.signals || d.phase !== 'play') return '';
    return `<button type="button" class="cd-tb" data-act="sig" aria-haspopup="dialog">${HH.cardsArt.icon.chat}<span>${L('br_sig')}</span></button>`;
  }
  function onTool(act, b, X) {
    if (act === 'sig') {
      X.sfx('tap');
      X.sheet(`<div class="cd-choose"><h3>${L('br_sig')}</h3>${['top', 'load', 'trump', 'none'].map((k) => `<button type="button" class="cd-ch" data-act="sigk" data-k2="${k}"><b>${L('br_sig_' + k)}</b></button>`).join('')}
        <button type="button" class="cd-tb" data-act="close"><span>${X.T.L('lf_cancel')}</span></button></div>`, 'choose');
    } else if (act === 'sigk') {
      const m = X.m();
      if (m && m.phase === 'play') { B().signal(m.h, 0, b.dataset.k2); X.changed(); }
      X.hide(); X.rerender(); X.sfx('blip');
    }
  }

  /* ---------- illustrazione della card (120×90) e tutorial ---------- */
  const A = () => HH.cardsArt;
  const deckNow = () => { const id = HH.store ? HH.store.get('cd:deck', 'napoletane') : 'napoletane'; return (HH.decks && HH.decks[id]) || null; };
  const tc = (x, y, w, c, cls = '', d = null, rot = 0) => `<g class="${cls}"${rot ? ` transform="rotate(${rot} ${x + w / 2} ${y + w * 2 / 3})"` : ''}><svg x="${x}" y="${y}" width="${w}" height="${w * 4 / 3}" viewBox="0 0 60 80">${A().face(d, c).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`;
  const tb = (x, y, w, d = null) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 4 / 3}" viewBox="0 0 60 80">${A().back(d).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
  const art = () => `<svg viewBox="0 0 120 90" class="br-art" aria-hidden="true">
    <ellipse cx="60" cy="62" rx="56" ry="24" fill="var(--cd-felt)"/><ellipse cx="60" cy="62" rx="50" ry="19" fill="none" stroke="var(--cd-felt-line)" stroke-width="1.6" stroke-dasharray="3 4"/>
    ${tc(12, 30, 26, 30, '', null, -90)}${tb(16, 22, 26)}<g class="br-a-up">${tc(54, 26, 26, 0)}</g>${tc(80, 34, 26, 12)}
    <path d="M67 14l2.4 5 5.4.6-4 3.8 1.1 5.4-4.9-2.7-4.9 2.7 1.1-5.4-4-3.8 5.4-.6z" fill="var(--cd-star)" class="br-a-tw"/></svg>`;
  const tut = (inner) => `<svg viewBox="0 0 120 90" class="cd-tu" aria-hidden="true"><rect x="2" y="2" width="116" height="86" rx="14" fill="var(--cd-felt)"/>${inner}</svg>`;
  const tutorial = [
    { key: 'tu_briscola_1', en: EN.tu_briscola_1, art: () => { const d = deckNow(); return tut(`${tc(30, 26, 30, 30, 'cd-tu-blink', d, -90)}${tb(36, 16, 30, d)}<text x="92" y="50" text-anchor="middle" class="cd-tu-t">${A().label(d, 30)}</text>`); } },
    { key: 'tu_briscola_2', en: EN.tu_briscola_2, art: () => { const d = deckNow(); return tut(`${tc(14, 22, 26, 2, '', d)}${tc(46, 22, 26, 0, '', d)}${tc(78, 22, 26, 31, 'cd-tu-blink', d)}<text x="91" y="76" text-anchor="middle" class="cd-tu-t">★</text>`); } },
    { key: 'tu_briscola_3', en: EN.tu_briscola_3, art: () => { const d = deckNow(); return tut(`${tc(6, 18, 20, 10, '', d)}${tc(28, 18, 20, 12, '', d)}${tc(50, 18, 20, 19, '', d)}${tc(72, 18, 20, 28, '', d)}${tc(94, 18, 20, 37, '', d)}
      <text x="16" y="62" text-anchor="middle" class="cd-tu-t">11</text><text x="38" y="62" text-anchor="middle" class="cd-tu-t">10</text><text x="60" y="62" text-anchor="middle" class="cd-tu-t">4</text><text x="82" y="62" text-anchor="middle" class="cd-tu-t">3</text><text x="104" y="62" text-anchor="middle" class="cd-tu-t">2</text>
      <text x="60" y="82" text-anchor="middle" class="cd-tu-t big">&gt; 60</text>`); } },
    { key: 'tu_briscola_4', en: EN.tu_briscola_4, art: () => tut(['hari', 'panda', 'bunny', 'fox'].map((w, i) => `<svg x="${[43, 84, 43, 2][i]}" y="${[50, 26, 2, 26][i]}" width="34" height="34" viewBox="0 0 100 100">${A().FACES[w](i % 2 === 0)}</svg>`).join('')
      + '<path d="M60 38v8" stroke="var(--cd-ink)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="2 3"/>') },
  ];
  tutorial.forEach((t) => { const f = t.art; Object.defineProperty(t, 'art', { get: f, enumerable: true }); });

  const spec = {
    id: 'briscola', name: 'Hari Briscola', rules: null, EN, targetKey: 'br_target',
    defaults: { players: 2, level: 1, target: 2, variants: { signals: true } },
    variants: [{ k: 'signals', key: 'br_v_signals', info: 'br_v_signals_i', need: 4 }],
    center, seatExtra, choices, hint, summary, sfxFor, sigHTML, tools, onTool,
    chooser: () => '',
  };
  // fragoline: vittoria e margine medio di punti carta per mano
  function rate(m) {
    if (!m || !m.scores) return 1;
    const others = m.scores.filter((_, t) => t !== 0);
    const diff = (m.scores[0] - Math.max(...others)) / (m.hand + 1);
    return diff >= 40 ? 3 : diff >= 15 ? 2 : 1;
  }

  HH.games.push({
    id: 'briscola', name: 'Hari Briscola', rules: 'r_briscola', art, tutorial, fill: true,
    rulesEn: 'The classic Italian trick-taking game with the 40-card regional decks: the card under the deck sets the trump suit. The highest trump takes the trick, otherwise the highest card of the suit led. Aces and threes are worth the most: score more than 60 of the 120 points! 2 players, 4 in pairs, or 3.',
    create(el, ctx, saved) { spec.rules = HH.briscola.rules; return HH.cardTable(el, ctx, saved, spec); },
    rate, parTime: (m) => 200 * (m && m.hand >= 0 ? m.hand + 1 : 2),
    progress: (m) => (m ? HH.cards.progress(m) : 0.5),
    solved: (m) => !!m && m.phase === 'over' && m.winner === 0,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
