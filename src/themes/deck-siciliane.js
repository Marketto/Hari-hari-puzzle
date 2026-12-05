/* Mazzo di carte siciliane (40 carte: denari, coppe, bastoni, spade × 1–7, Fante, Cavallo, Re), disegnato a mano in SVG.
 * Illustrazioni nuove e kawaii ispirate ai semi regionali italiani: nessuna copia di mazzi o editori esistenti.
 * I semi si distinguono per forma (moneta, coppa, bastone, spada), non solo per colore; le figure hanno la veste del
 * colore del seme e il simbolo del seme in mano. Nell'angolo il valore della carta (1–7, Fante 8, Cavallo 9, Re 10).
 *
 * HH.registerDeck({ id: 'siciliane', suits, ranks, draw(suit, rank) → contenuto di <svg viewBox="0 0 60 80">, label })
 * Usato dai temi regionali (es. it-sicilia.js). Colori solo da token --th-* (themes.css); il dorso usa deck-kit.js.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const C = (n) => `var(--th-${n})`;
  const ix = (t) => `<text class="th-ix" x="4.5" y="11.5">${t}</text>`;
  const INK = (w) => `stroke="${C('ink')}" stroke-width="${w}" stroke-linejoin="round"`;

  /* ---------- simboli dei semi (riquadro 20×20 centrato in 0,0) ---------- */
  const SYM = {
    denari: (w) => `<circle r="9.4" fill="${C('gold')}" ${INK(w)}/><circle r="7" fill="none" stroke="${C('gold-2')}" stroke-width="${w * 1.1}"/>`
      + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cy="-3.5" rx="1.45" ry="2.5" fill="${C('red')}" transform="rotate(${a})"/>`).join('')
      + `<circle r="1.7" fill="${C('cream')}"/><circle cx="-5" cy="-5.2" r="1.1" fill="${C('shine')}"/>`,
    coppe: (w) => `<path d="M-1.6 3.6V7.6H1.6V3.6Z" fill="${C('gold')}" ${INK(w)}/><ellipse cy="5.6" rx="2.6" ry="1.1" fill="${C('gold-2')}" ${INK(w * .8)}/>`
      + `<path d="M-6.4 9.8Q0 5.4 6.4 9.8Z" fill="${C('gold')}" ${INK(w)}/>`
      + `<path d="M-8 -7.6H8C8 0.4 4.4 4 0 4C-4.4 4 -8 0.4 -8 -7.6Z" fill="${C('gold')}" ${INK(w)}/>`
      + `<path d="M-7.6 -4.6H7.6" stroke="${C('red')}" stroke-width="2.4"/><ellipse cy="-7.6" rx="8" ry="1.8" fill="${C('gold-2')}" ${INK(w * .8)}/>`
      + `<circle cx="0" cy="-1" r="1.3" fill="${C('red')}"/><path d="M-5.4 -3V0" stroke="${C('shine')}" stroke-width="1.1" stroke-linecap="round"/>`,
    bastoni: (w) => `<path d="M-3 9.6L-2.2 -3.2C-5.8 -5.2 -5.6 -9.8 0 -10C5.6 -9.8 5.8 -5.2 2.2 -3.2L3 9.6Z" fill="${C('wood')}" ${INK(w)}/>`
      + `<circle cx="-2.3" cy="-.2" r="1.4" fill="${C('wood-2')}"/><circle cx="2.4" cy="4" r="1.4" fill="${C('wood-2')}"/><circle cx="-1.8" cy="-7" r="1.3" fill="${C('shine')}"/>`
      + `<path d="M1.6 -.8C4.8 -3.4 7.6 -1.6 7.8 .8C5 1 3.2 .4 1.6 -.8Z" fill="${C('green')}" ${INK(w * .7)}/>`,
    spade: (w) => `<path d="M0 -10C2.6 -6 2.8 0 1.7 4H-1.7C-2.8 0 -2.6 -6 0 -10Z" fill="${C('sky')}" ${INK(w)}/><path d="M0 -8V3" stroke="${C('shine')}" stroke-width="${w * .9}"/>`
      + `<rect x="-5.6" y="3.8" width="11.2" height="2.4" rx="1.2" fill="${C('gold')}" ${INK(w * .9)}/>`
      + `<rect x="-1.25" y="6.2" width="2.5" height="2.9" fill="${C('wood-2')}"/><circle cy="9.8" r="1.5" fill="${C('gold')}" ${INK(w * .7)}/>`,
  };
  const SUITS = ['denari', 'coppe', 'bastoni', 'spade'];
  const ROBE = { denari: 'red', coppe: 'blue', bastoni: 'green', spade: 'purple' };
  const ROT = { denari: 0, coppe: 0, bastoni: 28, spade: -28 };
  const sym = (s, x, y, size, rot = ROT[s]) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${(size / 20).toFixed(3)})">${SYM[s]((1.15 * 20) / size)}</g>`;

  /* ---------- carte numerali 1–7 ---------- */
  const PIPS = [
    null,
    [[30, 44, 34]],
    [[30, 27, 22], [30, 61, 22]],
    [[30, 21, 18], [30, 43, 18], [30, 65, 18]],
    [[19, 28, 18], [41, 28, 18], [19, 58, 18], [41, 58, 18]],
    [[18, 24, 16], [42, 24, 16], [30, 43, 16], [18, 62, 16], [42, 62, 16]],
    [19, 41].flatMap((x) => [22, 43, 64].map((y) => [x, y, 16])),
    [[18, 22, 14], [42, 22, 14], [30, 33, 14], [18, 46, 14], [42, 46, 14], [18, 68, 14], [42, 68, 14]],
  ];
  const GROW = { denari: 1, coppe: 1.08, bastoni: 1.22, spade: 1.2 };     // bastoni e spade sono sottili: un po' più grandi
  const pips = (s, n) => PIPS[n].map(([x, y, z]) => sym(s, x, y, z * (n > 1 ? GROW[s] : 1))).join('');

  /* ---------- figure: Fante, Cavallo, Re (veste del colore del seme, simbolo in mano) ---------- */
  const face2 = (x, y, k = 1) => `<circle cx="${x - 3.4 * k}" cy="${y}" r="${1.4 * k}" fill="${C('ink')}"/><circle cx="${x + 3.4 * k}" cy="${y}" r="${1.4 * k}" fill="${C('ink')}"/>`
    + `<circle cx="${x - 3 * k}" cy="${y - .5 * k}" r="${.5 * k}" fill="${C('shine')}"/><circle cx="${x + 3.8 * k}" cy="${y - .5 * k}" r="${.5 * k}" fill="${C('shine')}"/>`
    + `<ellipse cx="${x - 5.6 * k}" cy="${y + 3 * k}" rx="${1.8 * k}" ry="${1.1 * k}" fill="${C('blush')}"/><ellipse cx="${x + 5.6 * k}" cy="${y + 3 * k}" rx="${1.8 * k}" ry="${1.1 * k}" fill="${C('blush')}"/>`;
  function king(s) {
    return `<path d="M15 74C15 56 20 44 30 44C40 44 45 56 45 74Z" fill="${C(ROBE[s])}" ${INK(1.2)}/>
      <path d="M30 46V74" stroke="${C('gold')}" stroke-width="2.4"/>
      <ellipse cx="30" cy="45.5" rx="10" ry="3.4" fill="${C('snow')}" ${INK(1)}/><circle cx="26" cy="45.5" r=".8" fill="${C('ink')}"/><circle cx="33" cy="45.8" r=".8" fill="${C('ink')}"/>
      <circle cx="30" cy="31" r="10" fill="${C('skin')}" ${INK(1.2)}/>
      <path d="M21 33C21 44 39 44 39 33C36 37 24 37 21 33Z" fill="${C('snow')}" ${INK(1)}/>
      ${face2(30, 30)}<path d="M28 35q2 1.2 4 0" fill="none" stroke="${C('ink')}" stroke-width="1"/>
      <path d="M19.5 23L21 12L25.5 18L30 9.5L34.5 18L39 12L40.5 23Z" fill="${C('gold')}" ${INK(1.2)}/>
      <circle cx="30" cy="18" r="1.6" fill="${C('red')}"/><circle cx="23.5" cy="20" r="1.1" fill="${C('blue')}"/><circle cx="36.5" cy="20" r="1.1" fill="${C('blue')}"/>
      <circle cx="30" cy="60" r="10.5" fill="${C('paper')}" ${INK(1)}/>${sym(s, 30, 60, 16)}`;
  }
  function horse(s) {
    return `<path d="M44 74C44 60 42 50 39 43C36 34 31 27 22 27C15 27 10.5 31 11 36C11.5 40 15 42 20 41C25 40.5 27 44 27 50C27 58 24 66 21 74Z" fill="${C('cream')}" ${INK(1.2)}/>
      <path d="M38 42C44 34 42 24 33 21C30 20 27 21 26 23C31 23 35 27 37 32C38 35 38 38 38 42Z" fill="${C('wood-2')}" ${INK(1)}/>
      <path d="M27.5 24C26 18 28 13.5 31.5 14C33.5 17 33.5 21 32.5 25Z" fill="${C('cream')}" ${INK(1)}/><path d="M29.4 22C28.8 19 29.6 17 31 17C31.8 19 31.8 21 31.4 22.6Z" fill="${C('blush')}"/>
      <circle cx="25" cy="31" r="1.7" fill="${C('ink')}"/><circle cx="25.6" cy="30.4" r=".6" fill="${C('shine')}"/>
      <circle cx="13.6" cy="35" r=".9" fill="${C('ink')}"/><ellipse cx="21" cy="36" rx="2" ry="1.2" fill="${C('blush')}"/>
      <path d="M14 39.5q3 1.8 6 .4" fill="none" stroke="${C('ink')}" stroke-width="1" stroke-linecap="round"/>
      <path d="M12 33L27 28M27 28L33 34" fill="none" stroke="${C(ROBE[s])}" stroke-width="2" stroke-linecap="round"/>
      <path d="M22 74V60C22 55 26 52 33 52C40 52 45 55 45 60V74Z" fill="${C(ROBE[s])}" ${INK(1.2)}/>
      <path d="M22 60H45" stroke="${C('gold')}" stroke-width="2"/>
      <circle cx="34" cy="64" r="8.6" fill="${C('paper')}" ${INK(1)}/>${sym(s, 34, 64, 13)}`;
  }
  function page(s) {
    return `<path d="M17 74C17 58 22 48 30 48C38 48 43 58 43 74Z" fill="${C(ROBE[s])}" ${INK(1.2)}/>
      <path d="M17 66H43" stroke="${C('gold')}" stroke-width="2"/>
      <circle cx="30" cy="35" r="10" fill="${C('skin')}" ${INK(1.2)}/>
      <path d="M20.5 33C21 25 26 23 30 23C34 23 39 25 39.5 33C36 29 33 28 30 30C27 28 24 29 20.5 33Z" fill="${C('wood-2')}" ${INK(1)}/>
      ${face2(30, 36, .95)}<path d="M28.2 40.4q1.8 1.2 3.6 0" fill="none" stroke="${C('ink')}" stroke-width="1"/>
      <ellipse cx="30" cy="22" rx="12" ry="4.6" fill="${C(ROBE[s])}" ${INK(1.2)}/>
      <path d="M38 20C42 12 48 10 51 12C48 13 44 16 40 21Z" fill="${C('snow')}" ${INK(1)}/>
      <circle cx="30" cy="61" r="9.6" fill="${C('paper')}" ${INK(1)}/>${sym(s, 30, 61, 15)}`;
  }

  const FIG = { fante: [8, page], cavallo: [9, horse], re: [10, king] };
  function draw(suit, rank) {
    if (FIG[rank]) return ix(FIG[rank][0]) + FIG[rank][1](suit);
    // asso di spade: la spada grande e dritta
    if (rank === 1 && suit === 'spade') return ix(1) + sym('spade', 30, 44, 46, 0);
    return ix(rank) + pips(suit, rank);
  }
  const label = (suit, rank) => String(FIG[rank] ? FIG[rank][0] : rank);
  (HH.registerDeck || ((d) => { (HH.decks = HH.decks || {})[d.id] = d; }))({
    id: 'siciliane', name: 'th_d_siciliane', system: 'italian', family: 'spanish', suits: SUITS, ranks: [1, 2, 3, 4, 5, 6, 7, 'fante', 'cavallo', 're'], draw, label, robe: ROBE,
    value: (rank) => (FIG[rank] ? FIG[rank][0] : rank), symbol: (s, size = 20) => sym(s, 0, 0, size, 0),
    // dorso: rosso e oro a rombi con la Trinacria stilizzata (tre gambe) nel medaglione
    back: () => (HH.deckKit ? HH.deckKit.back({ fill: 'red-2', fill2: 'gold', line: 'red', pattern: 'diamond',
      emblem: [0, 120, 240].map((a) => `<path d="M30 40V31L35 28" fill="none" stroke="${C('ink')}" stroke-width="2.6" stroke-linecap="round" transform="rotate(${a} 30 40)"/>`).join('') + `<circle cx="30" cy="40" r="3.4" fill="${C('gold')}" ${INK(1)}/>` }) : ''),
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
