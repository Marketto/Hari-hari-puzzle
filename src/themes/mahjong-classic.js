/* Tema "Classico" (mahjong): semi e onori tradizionali disegnati a mano in SVG, stile kawaii, colori solo da token.
 * Simboli tradizionali (di pubblico dominio) ridisegnati da zero: i caratteri cinesi sono tratti di pennello come
 * percorsi SVG (niente font CJK richiesti). Nell'angolo un indice piccolo (numero arabo, lettera del vento).
 *
 * Interfaccia comune dei temi (src/themes/index.js): HH.registerTheme({ id: 'mahjong-classic', deck, icons, draw })
 *   deck.suits  dots (cerchi: l'1 è un mochi con la faccina) · bamboo (canne: l'1 è un uccellino) · characters (numero + 萬)
 *   deck.ranks  1–9
 *   icons       wind-e/s/w/n (東南西北) · dragon-red/green/white (中 发 白) · plum, orchid, chrysanthemum, bamboo-leaf (fiori)
 *               · spring, summer, autumn, winter (stagioni). Le cornici dei gruppi le aggiunge il gioco.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const C = (n) => `var(--mj-${n})`;
  const ix = (t) => `<text class="mj-ix" x="4.5" y="11.5">${t}</text>`;

  /* ---------- cerchi ---------- */
  const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C(c)}" stroke="${C('ink')}" stroke-width="1.2"/>`
    + `<circle cx="${x}" cy="${y}" r="${(r * 0.62).toFixed(2)}" fill="${C('paper')}"/><circle cx="${x}" cy="${y}" r="${(r * 0.32).toFixed(2)}" fill="${C(c)}"/>`
    + `<circle cx="${(x - r * 0.42).toFixed(2)}" cy="${(y - r * 0.45).toFixed(2)}" r="${(r * 0.16).toFixed(2)}" fill="${C('shine')}"/>`;
  const DOTS = [
    null,
    [[30, 27, 10.5, 'green'], [30, 59, 10.5, 'blue']],
    [[17, 23, 8.5, 'blue'], [30, 43, 8.5, 'red'], [43, 63, 8.5, 'green']],
    [[19, 28, 9.5, 'blue'], [41, 28, 9.5, 'green'], [19, 58, 9.5, 'green'], [41, 58, 9.5, 'blue']],
    [[18, 24, 8.5, 'blue'], [42, 24, 8.5, 'green'], [30, 43, 8.5, 'red'], [18, 62, 8.5, 'green'], [42, 62, 8.5, 'blue']],
    [[19, 22, 8.5, 'green'], [41, 22, 8.5, 'green'], [19, 43, 8.5, 'red'], [41, 43, 8.5, 'red'], [19, 64, 8.5, 'red'], [41, 64, 8.5, 'red']],
    [[17, 19, 6.5, 'green'], [30, 26, 6.5, 'green'], [43, 33, 6.5, 'green'], [19, 51, 7.5, 'red'], [41, 51, 7.5, 'red'], [19, 68, 7.5, 'red'], [41, 68, 7.5, 'red']],
    [19, 41].flatMap((x) => [18, 34, 50, 66].map((y) => [x, y, 7.5, 'blue'])),
    [[22, 'blue'], [43, 'red'], [64, 'green']].flatMap(([y, c]) => [15, 30, 45].map((x) => [x, y, 7.4, c])),
  ];
  function dots(n) {
    if (n === 1) {
      // il mochi: pallina grande con la faccina kawaii
      return `<circle cx="30" cy="43" r="19" fill="${C('blue')}" stroke="${C('ink')}" stroke-width="1.4"/>
        <circle cx="30" cy="43" r="14.5" fill="${C('paper')}"/>
        ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<circle cx="${(30 + Math.cos(a * Math.PI / 180) * 16.8).toFixed(2)}" cy="${(43 + Math.sin(a * Math.PI / 180) * 16.8).toFixed(2)}" r="1.6" fill="${C('red')}"/>`).join('')}
        <circle cx="30" cy="43" r="11" fill="${C('green')}" stroke="${C('ink')}" stroke-width="1.2"/>
        <circle cx="26" cy="41.5" r="1.8" fill="${C('ink')}"/><circle cx="34" cy="41.5" r="1.8" fill="${C('ink')}"/>
        <circle cx="26.6" cy="40.8" r=".6" fill="${C('shine')}"/><circle cx="34.6" cy="40.8" r=".6" fill="${C('shine')}"/>
        <path d="M28 45.6q2 1.8 4 0" fill="none" stroke="${C('ink')}" stroke-width="1.2" stroke-linecap="round"/>
        <ellipse cx="23" cy="45.5" rx="2.2" ry="1.3" fill="${C('blush')}"/><ellipse cx="37" cy="45.5" rx="2.2" ry="1.3" fill="${C('blush')}"/>`;
    }
    return DOTS[n - 1].map(([x, y, r, c]) => dot(x, y, r, c)).join('');
  }

  /* ---------- bambù ---------- */
  const stick = (x, y, h, c = 'green') => `<rect x="${x - 3.4}" y="${y}" width="6.8" height="${h}" rx="3.4" fill="${C(c)}" stroke="${C('ink')}" stroke-width="1.1"/>`
    + `<path d="M${x - 3.4} ${y + h / 2}h6.8M${x - 2} ${y + 2.4}h4M${x - 2} ${y + h - 2.4}h4" stroke="${C('ink')}" stroke-width="1"/>`
    + `<rect x="${x - 1.8}" y="${y + 3.4}" width="1.3" height="${h / 2 - 5}" rx=".6" fill="${C('shine')}"/>`;
  const BAMBOO = [
    null,
    [[30, 14, 26], [30, 44, 26, 'blue']],
    [[30, 14, 26], [19, 44, 26], [41, 44, 26]],
    [[19, 14, 26], [41, 14, 26, 'blue'], [19, 44, 26, 'blue'], [41, 44, 26]],
    [[17, 14, 24], [43, 14, 24], [30, 30, 24, 'red'], [17, 46, 24], [43, 46, 24]],
    [15, 30, 45].flatMap((x) => [[x, 14, 26, x === 30 ? 'blue' : 'green'], [x, 44, 26, x === 30 ? 'blue' : 'green']]),
    [[30, 10, 19, 'red'], ...[15, 30, 45].flatMap((x) => [[x, 33, 19], [x, 55, 19]])],
    [13, 24, 36, 47].flatMap((x, k) => [[x, 14, 26, k % 3 ? 'green' : 'blue'], [x, 44, 26, k % 3 ? 'blue' : 'green']]),
    [15, 30, 45].flatMap((x) => [10, 32, 54].map((y) => [x, y, 19, x === 30 ? 'red' : x === 15 ? 'green' : 'blue'])),
  ];
  function bamboo(n) {
    if (n === 1) {
      // l'uccellino del bambù 1, rotondo come un mochi
      return `<path d="M17 50C8 46 7 34 12 30C15 38 18 42 22 44Z" fill="${C('blue')}" stroke="${C('ink')}" stroke-width="1.1"/>
        <path d="M18 56C8 58 5 48 8 42C13 48 17 50 22 50Z" fill="${C('red')}" stroke="${C('ink')}" stroke-width="1.1"/>
        <ellipse cx="32" cy="50" rx="15" ry="13" fill="${C('green')}" stroke="${C('ink')}" stroke-width="1.3"/>
        <path d="M24 50q6 7 14 1" fill="none" stroke="${C('green-2')}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="38" cy="32" r="9.5" fill="${C('green')}" stroke="${C('ink')}" stroke-width="1.3"/>
        <path d="M35 23.4c1-4 4-5 6-3M38 22.6c2-3 5-3 6-1" fill="none" stroke="${C('ink')}" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M46.6 31.5l6 2-6 2.2Z" fill="${C('orange')}" stroke="${C('ink')}" stroke-width="1" stroke-linejoin="round"/>
        <circle cx="40.5" cy="31" r="2" fill="${C('ink')}"/><circle cx="41.2" cy="30.3" r=".7" fill="${C('shine')}"/>
        <ellipse cx="41" cy="36" rx="2.3" ry="1.3" fill="${C('blush')}"/>
        <path d="M28 62l-2 6M35 62l1 6M23 68h6M33 68h6" stroke="${C('orange')}" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    return BAMBOO[n - 1].map(([x, y, h, c]) => stick(x, y, h, c)).join('');
  }

  /* ---------- caratteri (tratti di pennello in un riquadro 100×100) ---------- */
  const brush = (d, x, y, size, c, w = 11) => `<g transform="translate(${x} ${y}) scale(${size / 100})"><path d="${d}" fill="none" stroke="${C(c)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const NUM = [
    'M14 52H86',
    'M26 32H74M12 72H88',
    'M22 22H78M28 50H72M12 80H88',
    'M16 24V84M16 24H84V84M16 82H84M40 26C40 50 36 58 28 64M60 26V52C60 60 66 62 76 62',
    'M18 16H82M46 16L38 80M26 46H70V80M8 82H92',
    'M48 6L56 22M10 36H90M38 52L18 84M62 52L84 84',
    'M8 54L92 38M42 10V72C42 86 52 88 88 86',
    'M40 18C38 50 30 70 10 86M60 18C62 48 72 70 92 84',
    'M10 40H58C58 62 58 80 66 86H90V70M42 10C42 50 32 72 10 88',
  ];
  const WAN = 'M8 16H92M32 4V28M68 4V28M28 34H72V56H28ZM28 45H72M50 34V56M16 92V66H84V88C84 94 78 95 70 92M50 58V80M34 84L66 72';
  const characters = (n) => brush(NUM[n - 1], 12, 7, 36, 'navy', 12) + brush(WAN, 12, 41, 36, 'red', 9);

  /* ---------- venti e draghi ---------- */
  const WIND = [
    'M10 26H90M50 6V96M24 38H76V66H24ZM24 52H76M46 66L12 92M54 66L88 92',
    'M10 18H90M50 4V30M18 34V96M18 34H82V90C82 96 76 96 70 94M38 44L44 54M62 44L56 54M30 62H70M30 78H70M50 62V96',
    'M10 14H90M14 34V94M14 34H86V94M14 90H86M40 14V52C40 60 34 64 26 66M60 14V60C60 66 66 68 74 68',
    'M38 8V90M14 36H38M38 66L10 82M62 8V82C62 92 70 94 88 90M88 30L62 48',
  ];
  const winds = (k) => brush(WIND[k], 9, 22, 42, 'navy', 10);
  function dragon(k) {
    if (k === 0) return brush('M16 30H84V70H16ZM50 6V96', 8, 18, 44, 'red', 12);
    if (k === 1) return brush('M30 12L18 30M10 36H90M60 8L72 24M48 36C44 64 30 84 10 94M40 56H76C68 76 54 88 30 95M50 64C60 80 74 90 92 95', 8, 18, 44, 'green', 10);
    // drago bianco: la cornice blu
    return `<rect x="13" y="16" width="34" height="50" rx="4" fill="none" stroke="${C('blue')}" stroke-width="3.2"/>
      <rect x="18.5" y="21.5" width="23" height="39" rx="2" fill="none" stroke="${C('blue')}" stroke-width="1.6" stroke-dasharray="4 2.6"/>`;
  }

  /* ---------- fiori e stagioni ---------- */
  const petals = (cx, cy, n, r, rx, ry, c, rot = 0) => Array.from({ length: n }, (_, k) => `<ellipse cx="${cx}" cy="${cy - r}" rx="${rx}" ry="${ry}" fill="${C(c)}" stroke="${C('ink')}" stroke-width=".9" transform="rotate(${rot + (k * 360) / n} ${cx} ${cy})"/>`).join('');
  const FLOWER = [
    // pruno: cinque petali tondi su un rametto
    () => `<path d="M14 66C22 56 26 50 30 42M30 42C36 36 42 34 48 28" fill="none" stroke="${C('wood')}" stroke-width="2.6" stroke-linecap="round"/>
      ${petals(30, 40, 5, 7.5, 6, 6.4, 'pink')}<circle cx="30" cy="40" r="3.4" fill="${C('yellow')}" stroke="${C('ink')}" stroke-width=".8"/>
      ${petals(46, 25, 5, 3.6, 3, 3.2, 'pink')}<circle cx="46" cy="25" r="1.6" fill="${C('yellow')}"/>`,
    // orchidea: petali lunghi viola e due foglie
    () => `<path d="M18 70C20 58 26 52 30 50M42 70C40 60 34 54 30 50" fill="none" stroke="${C('green')}" stroke-width="3" stroke-linecap="round"/>
      ${petals(30, 38, 5, 8.5, 4, 9, 'purple', 36)}
      <circle cx="30" cy="38" r="3.4" fill="${C('yellow')}" stroke="${C('ink')}" stroke-width=".8"/>`,
    // crisantemo: tanti petali stretti
    () => `<path d="M30 52V72" stroke="${C('green')}" stroke-width="2.6" stroke-linecap="round"/><path d="M30 64q-9-1-11-8q8 0 11 8Z" fill="${C('green')}" stroke="${C('ink')}" stroke-width=".8"/>
      ${petals(30, 36, 14, 10, 2.6, 7, 'orange')}${petals(30, 36, 10, 6, 2.2, 4.6, 'yellow', 18)}<circle cx="30" cy="36" r="3.6" fill="${C('orange')}" stroke="${C('ink')}" stroke-width=".8"/>`,
    // bambù del gruppo fiori: canna con foglie (diversa dalle canne del seme)
    () => `<path d="M26 72V16" stroke="${C('green')}" stroke-width="5" stroke-linecap="round"/><path d="M23.5 34h5M23.5 52h5" stroke="${C('ink')}" stroke-width="1.1"/>
      <path d="M27 30C36 22 44 22 50 24C44 30 36 32 27 30Z" fill="${C('green')}" stroke="${C('ink')}" stroke-width=".9"/>
      <path d="M27 48C36 42 44 44 50 48C42 52 34 52 27 48Z" fill="${C('green-2')}" stroke="${C('ink')}" stroke-width=".9"/>
      <path d="M25 40C18 34 12 34 9 36C14 42 20 42 25 40Z" fill="${C('green')}" stroke="${C('ink')}" stroke-width=".9"/>`,
  ];
  const SEASON = [
    // primavera: germoglio nel vasetto
    () => `<path d="M20 56h20l-3 16H23Z" fill="${C('orange')}" stroke="${C('ink')}" stroke-width="1.1"/><rect x="18" y="52" width="24" height="6" rx="2" fill="${C('orange')}" stroke="${C('ink')}" stroke-width="1.1"/>
      <path d="M30 52V34" stroke="${C('green')}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M30 40C22 40 16 34 16 26C24 26 30 32 30 40Z" fill="${C('green')}" stroke="${C('ink')}" stroke-width="1"/>
      <path d="M30 36C38 36 44 30 44 22C36 22 30 28 30 36Z" fill="${C('green-2')}" stroke="${C('ink')}" stroke-width="1"/>
      <circle cx="26" cy="63" r="1.2" fill="${C('ink')}"/><circle cx="34" cy="63" r="1.2" fill="${C('ink')}"/><path d="M28.5 66q1.5 1.2 3 0" fill="none" stroke="${C('ink')}" stroke-width="1"/>`,
    // estate: sole con la faccina
    () => `${Array.from({ length: 10 }, (_, k) => `<path d="M30 15l3 7h-6Z" fill="${C('orange')}" transform="rotate(${k * 36} 30 40)"/>`).join('')}
      <circle cx="30" cy="40" r="13" fill="${C('yellow')}" stroke="${C('ink')}" stroke-width="1.3"/>
      <path d="M24 38.5q1.6-2 3.2 0M32.8 38.5q1.6-2 3.2 0" fill="none" stroke="${C('ink')}" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M26.5 43.5q3.5 3.4 7 0" fill="none" stroke="${C('ink')}" stroke-width="1.3" stroke-linecap="round"/>
      <ellipse cx="22.8" cy="43" rx="2.2" ry="1.3" fill="${C('blush')}"/><ellipse cx="37.2" cy="43" rx="2.2" ry="1.3" fill="${C('blush')}"/>`,
    // autunno: foglia d'acero
    () => `<path d="M30 14L34 26L44 22L40 34L50 36L42 44L46 52L34 50L32 62H28L26 50L14 52L18 44L10 36L20 34L16 22L26 26Z" fill="${C('red')}" stroke="${C('ink')}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M30 70V30M30 46L20 38M30 46L40 38" fill="none" stroke="${C('wood')}" stroke-width="1.6" stroke-linecap="round"/>`,
    // inverno: fiocco di neve
    () => `${[0, 60, 120].map((a) => `<g transform="rotate(${a} 30 40)"><path d="M30 18V62M30 24l-5-5M30 24l5-5M30 56l-5 5M30 56l5 5M30 31l-4-3M30 31l4-3M30 49l-4 3M30 49l4 3" fill="none" stroke="${C('sky')}" stroke-width="3" stroke-linecap="round"/></g>`).join('')}
      <circle cx="30" cy="40" r="5" fill="${C('paper')}" stroke="${C('sky')}" stroke-width="2"/>`,
  ];

  /* ---------- registrazione ---------- */
  const SUITS = { dots, bamboo, characters };
  const deck = {
    id: 'mahjong-classic', suits: ['dots', 'bamboo', 'characters'], ranks: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    draw: (suit, rank) => ix(rank) + SUITS[suit](rank),
    label: (suit, rank) => String(rank),
  };
  const ICON = {
    'wind-e': () => ix('E') + winds(0), 'wind-s': () => ix('S') + winds(1), 'wind-w': () => ix('W') + winds(2), 'wind-n': () => ix('N') + winds(3),
    'dragon-red': () => dragon(0), 'dragon-green': () => dragon(1), 'dragon-white': () => dragon(2),
    plum: FLOWER[0], orchid: FLOWER[1], chrysanthemum: FLOWER[2], 'bamboo-leaf': FLOWER[3],
    spring: SEASON[0], summer: SEASON[1], autumn: SEASON[2], winter: SEASON[3],
  };
  const LABEL = { 'wind-e': 'E', 'wind-s': 'S', 'wind-w': 'W', 'wind-n': 'N', 'dragon-red': '中', 'dragon-green': '发', 'dragon-white': '白' };
  (HH.registerTheme || ((t) => { (HH.themes = HH.themes || {})[t.id] = t; }))({
    id: 'mahjong-classic', name: 'mj_th_classic', deck, icons: Object.keys(ICON),
    draw: (icon) => (ICON[icon] ? ICON[icon]() : ''),
    label: (icon) => LABEL[icon] || '',
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
