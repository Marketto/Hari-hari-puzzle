/* Hari Tresette — interfaccia. Il tavolo comune (src/cards/cards-table.js) fa quasi tutto: qui ci sono le parti del
 * tresette (carte della mano in corso, obbligo di rispondere al seme, accusi col pulsante "Accusa", segnali busso, volo e
 * striscio, punti in terzi, carte pescate e mostrate nel tresette a 2, riepilogo), l'illustrazione della card, il
 * tutorial e la registrazione del gioco. Regole: tresette-logic.js, docs/games/tresette.md.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.games = HH.games || [];
  const label = (k, en) => { const v = HH.i18n && HH.i18n.t ? HH.i18n.t(k) : k; return v && v !== k ? v : en; };
  const EN = {
    ts_follow: 'You must follow suit: play {s}.', ts_lead: 'You lead: any card.', ts_wins: 'This card takes the trick.', ts_loses: "This card doesn't take the trick.",
    ts_acc: 'Declare', ts_acc_have: 'You have a declaration (accuso): tap “Declare” before playing!', ts_acc_play: 'Declare and play', ts_play: 'Play without a signal',
    ts_nap: 'Napoletana (ace, 2, 3 of {s})', ts_bg: 'Buongioco: {n} × {r}', ts_accusi: 'Declarations (accusi)', ts_cardpts: 'Card points', ts_last: 'Last trick',
    ts_sig_busso: 'Busso: I have the top card, take and lead it back!', ts_sig_volo: 'Volo: my last card of this suit', ts_sig_striscio: 'Striscio: I have more of this suit',
    ts_v_acc: 'Accusi (declarations)', ts_v_acc_i: 'napoletana and buongioco: 3 or 4 points at the start of the hand', ts_v_sig: 'Signals: busso, volo, striscio',
    ts_v_sig_i: 'the leader tells the partner about the suit (against the computer)', ts_seen: 'Cards shown',
    ts_k_busso: 'Busso!', ts_k_volo: 'Volo!', ts_k_striscio: 'Striscio!',
    tu_tresette_1: 'Tresette is played in pairs: your partner sits opposite you. Ten cards each; the player after the dealer leads.',
    tu_tresette_2: 'You must follow suit if you can! The highest card of the suit led takes the trick: 3, 2, Ace, King, Knight, Jack, 7, 6, 5, 4.',
    tu_tresette_3: 'Points: Ace 1, the 2, 3 and face cards ⅓ each, the last trick 1. That makes 11 points per hand.',
    tu_tresette_4: 'Accusi: ace, 2 and 3 of a suit (napoletana) or three or four 3s, 2s or aces (buongioco) are worth 3 or 4 points. Tap “Declare” at your first turn!',
    tu_tresette_5: 'Signals (Italian words): busso = take and come back to me, volo = my last card of the suit, striscio = I have more. First to 21 or 31 wins!',
  };
  const L = (k) => label(k, EN[k] || (HH.cardsEN && HH.cardsEN[k]) || k);
  const TS = () => HH.tresette;
  const suitOf = (c) => Math.floor(c / 10), rankOf = (c) => (c % 10) + 1;
  const teamOf = (d, s) => (d.h.n === 4 ? s % 2 : s);
  const fmtTh = (t) => (t >= 3 || t === 0 ? String(Math.floor(t / 3)) : '') + ['', '⅓', '⅔'][t % 3];
  const legal = (d) => TS().legalView(d.h);
  const accPending = (d) => d.phase === 'play' && d.turn === d.seat && legal(d).some((m) => m.acc);

  /* ---------- parti del tavolo ---------- */
  function center(d, T) {
    const h = d.h;
    const rel = (s) => (s - d.seat + h.n) % h.n;
    const pos = (s) => (h.n === 2 ? ['b', 't'][rel(s)] : ['b', 'r', 't', 'l'][rel(s)]);
    const deck = h.deck ? `<span class="cd-deck" data-k="deck" aria-label="${T.L('cd_deck')}: ${h.deck}">${T.back()}<em>${h.deck}</em></span>` : '';
    return `<div class="cd-side">${deck}</div><div class="br-trick ts-trick" data-n="${h.n}">${h.trick.map(([s, c]) => T.card(c, `br-p br-${pos(s)}`)).join('')}</div>`;
  }
  function seatExtra(d, s, T) {
    const t = teamOf(d, s), h = d.h;
    const acc = h.accPts[t] ? `<small class="ts-acc">+${h.accPts[t]}</small>` : '';
    // carte di quel giocatore che tutti conoscono (accusate, o pescate nel tresette a 2)
    const kn = s === d.seat ? [] : h.known.filter((p) => p[0] === s).map((p) => p[1]);
    const seen = kn.length ? `<span class="ts-known" aria-label="${L('ts_seen')}">${kn.slice(0, 6).map(T.mini).join('')}</span>` : '';
    return `<span class="cd-pile" data-pile="${s}" aria-label="${L('ts_cardpts')}: ${fmtTh(h.pts[t])}">${T.back('cd-pb')}<b>${fmtTh(h.pts[t])}</b>${acc}</span>${seen}`;
  }
  const playable = (d) => [...new Set(legal(d).filter((m) => m.c !== undefined).map((m) => m.c))];
  function choices(d, c) {
    const ms = legal(d), base = ms.filter((m) => m.c === c);
    if (!base.length) return [];
    if (ms.some((m) => m.acc)) return [...base.map((b) => [{ acc: 1 }, b]), ...base];
    return base;
  }
  function accName(a, T) {
    if (a.k === 'nap') return T.fmt('ts_nap', { s: T.suitName(a.s * 10) });
    return T.fmt('ts_bg', { n: a.cards.length, r: HH.cardsArt.label(T.deck(), a.r - 1, HH.i18n && HH.i18n.code) });
  }
  function hint(d, c, T) {
    const h = d.h, tap = `<small>${L('cd_tap2')}</small>`;
    const accNote = accPending(d) ? ` <small class="cd-hot">${L('ts_acc_have')}</small>` : '';
    if (!playable(d).includes(c)) return `<span class="cd-why">${T.mini(c)}<b>${T.fmt('ts_follow', { s: T.suitName(h.trick[0][1]) })}</b></span>`;
    if (!h.trick.length) return `<span class="cd-why">${T.mini(c)}<b>${L('ts_lead')}</b>${accNote}</span>${tap}`;
    const win = TS().winnerOf(h.trick.concat([[d.seat, c]])) === d.seat;
    return `<span class="cd-why">${T.mini(c)}<b>${win ? L('ts_wins') : L('ts_loses')}</b>${accNote}</span>${tap}`;
  }
  const suitName = (d, c) => { const dk = HH.store ? (HH.decks || {})[HH.store.get('cd:deck', 'napoletane')] : null; return L('cd_s_' + (dk ? HH.cardsArt.suitOf(dk, c) : ['denari', 'coppe', 'bastoni', 'spade'][suitOf(c)])); };
  function turnHint(d) {
    // accuso da dichiarare; se bisogna rispondere a un seme, lo si dice subito
    if (accPending(d)) return `<b>${L('cd_turn_you')}</b> <small class="cd-hot">${L('ts_acc_have')}</small>`;
    const h = d.h;
    if (h.trick.length && playable(d).every((c) => suitOf(c) === suitOf(h.trick[0][1]))) return `<b>${L('cd_turn_you')}</b> <small>${L('ts_follow').replace('{s}', suitName(d, h.trick[0][1]))}</small>`;
    return '';
  }
  function chooser(d, c, moves, T) {
    const lab = (m) => {
      const one = Array.isArray(m) ? m[1] : m;
      const sig = one.sig ? L('ts_sig_' + one.sig) : L('ts_play');
      return Array.isArray(m) ? `<b>${L('ts_acc_play')}</b><small>${one.sig ? sig : ''}</small>` : `<b>${sig}</b>`;
    };
    return `<div class="cd-choose"><h3>${T.mini(c)}</h3>${moves.map((m) => `<button type="button" class="cd-ch" data-act="pick" data-mv='${JSON.stringify(m)}'>${lab(m)}</button>`).join('')}
      <button type="button" class="cd-tb" data-act="close"><span>${T.L('lf_cancel')}</span></button></div>`;
  }
  function summary(res, d, T) {
    const D = res.detail, nT = D.cards.length;
    const faces = (t) => Array.from({ length: d.h.n }, (_, s) => s).filter((s) => teamOf(d, s) === t).map((s) => `<i class="cd-face">${HH.cardsArt.who(T.whoOf(d, s))}</i>`).join('');
    const row = (key, cells) => `<tr><th>${L(key)}</th>${cells.map((x) => `<td>${x}</td>`).join('')}</tr>`;
    let rows = row('ts_cardpts', D.thirds.map((x, t) => `${fmtTh(x)}<small> → ${D.cards[t]}</small>`))
      + row('ts_last', D.cards.map((_, t) => (D.last === t ? '✓' : '–')))
      + row('ts_accusi', D.acc.map((x) => (x ? '+' + x : '–')));
    rows += `<tr class="cd-sub"><th>${L('sc_hand')}</th>${res.pts.map((p, t) => `<td${t === res.win ? ' class="cd-pt"' : ''}>+${p}</td>`).join('')}</tr>`;
    rows += `<tr class="cd-tot"><th>${T.L('cd_total')}</th>${d.scores.map((p) => `<td>${p}<small>/${d.opts.target}</small></td>`).join('')}</tr>`;
    const accs = (D.accList || []).map((a) => `<p class="cd-note"><i class="cd-face">${HH.cardsArt.who(T.whoOf(d, a.seat))}</i>${a.list.map((x) => accName(x, T)).join(' · ')} <b>+${a.pts}</b></p>`).join('');
    return `<table class="cd-tab" style="--n:${nT}"><thead><tr><th></th>${Array.from({ length: nT }, (_, t) => `<th>${faces(t)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>${accs}`;
  }
  function sfxFor(ev, sfx) {
    if (ev.t === 'play') sfx('cdPlay', 'tap');
    else if (ev.t === 'trick') sfx(ev.pts >= 6 ? 'cdScopa' : 'cdTake', 'place');
    else if (ev.t === 'draw') sfx('cdDeal', 'tap');
    else if (ev.t === 'acc') sfx('cdAccuso', 'milestone');
  }
  const sigHTML = (k) => `<span class="cd-sig ts-sig" role="note" title="${L('ts_sig_' + k)}"><b>${L('ts_k_' + k)}</b></span>`;
  // accuso: fumetto grande con il nome e le carte (che da adesso tutti conoscono)
  const anim = {
    async acc(ev, d, H) {
      const b = document.createElement('div');
      b.className = 'cd-burst ts-burst';
      b.innerHTML = `<b>${L('ts_acc')}!</b><span>${ev.list.map((a) => `<em>${accName(a, H.T)}</em><span>${a.cards.map(H.T.mini).join('')}</span>`).join('')}</span><strong>+${ev.pts}</strong>`;
      H.wrap.appendChild(b);
      await H.wait(1600);
      b.remove();
      const x = H.clone(d);
      x.h.acc = x.h.acc.concat([{ seat: ev.seat, list: ev.list, pts: ev.pts }]);
      return x;
    },
  };
  function tools(d) {
    if (!accPending(d)) return '';
    return `<button type="button" class="cd-tb ts-accb" data-act="tsacc">${HH.cardsArt.icon.chat}<span>${L('ts_acc')}</span></button>`;
  }
  function onTool(act, b, X) {
    if (act === 'tsacc') { X.sfx('tap'); X.send({ acc: 1 }); }
  }

  /* ---------- illustrazione della card (120×90) e tutorial ---------- */
  const A = () => HH.cardsArt;
  const deckNow = () => { const id = HH.store ? HH.store.get('cd:deck', 'napoletane') : 'napoletane'; return (HH.decks && HH.decks[id]) || null; };
  const tc = (x, y, w, c, cls = '', d = null, rot = 0) => `<g class="${cls}"${rot ? ` transform="rotate(${rot} ${x + w / 2} ${y + w * 2 / 3})"` : ''}><svg x="${x}" y="${y}" width="${w}" height="${w * 4 / 3}" viewBox="0 0 60 80">${A().face(d, c).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`;
  const art = () => `<svg viewBox="0 0 120 90" class="ts-art" aria-hidden="true">
    <ellipse cx="60" cy="62" rx="56" ry="24" fill="var(--cd-felt)"/><ellipse cx="60" cy="62" rx="50" ry="19" fill="none" stroke="var(--cd-felt-line)" stroke-width="1.6" stroke-dasharray="3 4"/>
    ${tc(18, 30, 24, 0, '', null, -12)}${tc(40, 24, 24, 1, 'ts-a-up', null, -2)}${tc(62, 30, 24, 2, '', null, 10)}
    <g class="ts-a-knock"><path d="M96 26c6 0 10 4 10 9s-3 8-8 8h-6c-3 0-5-2-5-5v-6c0-4 4-6 9-6z" fill="var(--cd-face)" stroke="var(--cd-ink)" stroke-width="1.6"/>
    <path d="M90 52l4-5M100 54l0-6M108 51l-3-5" stroke="var(--cd-ink)" stroke-width="1.6" stroke-linecap="round"/></g>
    <text x="60" y="20" text-anchor="middle" class="cd-tu-t ts-a-tw">+3</text></svg>`;
  const tut = (inner) => `<svg viewBox="0 0 120 90" class="cd-tu" aria-hidden="true"><rect x="2" y="2" width="116" height="86" rx="14" fill="var(--cd-felt)"/>${inner}</svg>`;
  const face = (w, x, y, j) => `<svg x="${x}" y="${y}" width="30" height="30" viewBox="0 0 100 100">${A().FACES[w](j)}</svg>`;
  const tutorial = [
    { key: 'tu_tresette_1', en: EN.tu_tresette_1, art: () => tut(face('hari', 45, 56, true) + face('panda', 84, 30) + face('bunny', 45, 4, true) + face('fox', 6, 30) + '<path d="M60 36v18" stroke="var(--cd-can)" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 3"/>') },
    { key: 'tu_tresette_2', en: EN.tu_tresette_2, art: () => { const d = deckNow(); return tut(`${tc(10, 22, 26, 13, '', d)}${tc(40, 22, 26, 16, '', d)}${tc(70, 18, 30, 12, 'cd-tu-blink', d)}<text x="85" y="80" text-anchor="middle" class="cd-tu-t">★</text>`); } },
    { key: 'tu_tresette_3', en: EN.tu_tresette_3, art: () => { const d = deckNow(); return tut(`${tc(8, 16, 22, 0, '', d)}${tc(34, 16, 22, 2, '', d)}${tc(60, 16, 22, 9, '', d)}${tc(86, 16, 22, 6, '', d)}
      <text x="19" y="64" text-anchor="middle" class="cd-tu-t">1</text><text x="45" y="64" text-anchor="middle" class="cd-tu-t">⅓</text><text x="71" y="64" text-anchor="middle" class="cd-tu-t">⅓</text><text x="97" y="64" text-anchor="middle" class="cd-tu-t">0</text>
      <text x="60" y="82" text-anchor="middle" class="cd-tu-t big">11</text>`); } },
    { key: 'tu_tresette_4', en: EN.tu_tresette_4, art: () => { const d = deckNow(); return tut(`${tc(14, 20, 26, 20, 'cd-tu-go', d)}${tc(46, 20, 26, 21, 'cd-tu-go', d)}${tc(78, 20, 26, 22, 'cd-tu-go', d)}<text x="60" y="80" text-anchor="middle" class="cd-tu-t big">+3</text>`); } },
    { key: 'tu_tresette_5', en: EN.tu_tresette_5, art: () => tut(face('hari', 12, 30, false) + face('bunny', 78, 30, true)
      + '<rect x="44" y="18" width="34" height="18" rx="8" fill="var(--cd-sig)" stroke="var(--cd-panel-line)" stroke-width="1.6"/><text x="61" y="31" text-anchor="middle" class="cd-tu-t" style="font-size:9px">busso!</text>'
      + '<path d="M48 64l6-6M58 66v-8M68 64l-6-6" stroke="var(--cd-ink)" stroke-width="2" stroke-linecap="round" class="cd-tu-blink"/>') },
  ];
  tutorial.forEach((t) => { const f = t.art; Object.defineProperty(t, 'art', { get: f, enumerable: true }); });

  const spec = {
    id: 'tresette', name: 'Hari Tresette', rules: null, EN, targetKey: 'cd_target', players: [4, 2],
    defaults: { players: 4, level: 1, target: 21, variants: { accusi: true, signals: true } },
    variants: [{ k: 'accusi', key: 'ts_v_acc', info: 'ts_v_acc_i' }, { k: 'signals', key: 'ts_v_sig', info: 'ts_v_sig_i', need: 4 }],
    center, seatExtra, choices, playable, hint, turnHint, chooser, summary, sfxFor, sigHTML, sigAll: true, anim, tools, onTool,
  };
  // fragoline: vittoria e distacco dall'altra coppia
  function rate(m) {
    if (!m || !m.scores) return 1;
    const diff = m.scores[0] - Math.max(...m.scores.slice(1));
    if (diff <= 0) return 1;
    return diff >= Math.max(5, Math.ceil(m.opts.target / 3)) ? 3 : diff >= 2 ? 2 : 1;
  }

  HH.games.push({
    id: 'tresette', name: 'Hari Tresette', rules: 'r_tresette', art, tutorial, fill: true,
    rulesEn: 'The classic Italian trick-taking game, in pairs with the 40-card regional decks: follow suit, the 3 is the strongest card, then 2 and Ace. Aces are worth a point, 2, 3 and face cards a third. Declare your accusi and signal to your partner! 4 players in pairs or 2 players.',
    create(el, ctx, saved) { spec.rules = HH.tresette.rules; return HH.cardTable(el, ctx, saved, spec); },
    rate, parTime: (m) => 300 * (m && m.hand >= 0 ? m.hand + 1 : 3),
    progress: (m) => (m ? HH.cards.progress(m) : 0.5),
    solved: (m) => !!m && m.phase === 'over' && m.winner === 0,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
