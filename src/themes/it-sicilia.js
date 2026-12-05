/* Tema "Sicilia": immagini tipiche dell'isola, disegnate a mano in SVG (stile kawaii, colori solo da token), più il mazzo
 * di carte siciliane (deck-siciliane.js, da caricare prima).
 *
 * HH.themePrims.region({ id: 'it-sicilia', deck: 'siciliane', icons, names })   (colori da token --th-*, themes.css)
 *   icons: etna, trinacria, carretto · cannolo, cassata, arancina, granita (granita con brioche)
 *          · fico-india, limoni, testa-di-moro, lapa · tempio-concordia, pupo, teatro-taormina, mandorlo (aggiunte: nel
 *          Mahjong i venti restano le spade del mazzo, queste quattro servono agli altri giochi, es. un Memory)
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const C = (n) => `var(--th-${n})`;
  const ix = (t) => `<text class="th-ix" x="4.5" y="11.5">${t}</text>`;
  const INK = (w) => `stroke="${C('ink')}" stroke-width="${w}" stroke-linejoin="round"`;
  const face2 = (x, y, k = 1) => `<circle cx="${x - 3.4 * k}" cy="${y}" r="${1.4 * k}" fill="${C('ink')}"/><circle cx="${x + 3.4 * k}" cy="${y}" r="${1.4 * k}" fill="${C('ink')}"/>`
    + `<circle cx="${x - 3 * k}" cy="${y - .5 * k}" r="${.5 * k}" fill="${C('shine')}"/><circle cx="${x + 3.8 * k}" cy="${y - .5 * k}" r="${.5 * k}" fill="${C('shine')}"/>`
    + `<ellipse cx="${x - 5.6 * k}" cy="${y + 3 * k}" rx="${1.8 * k}" ry="${1.1 * k}" fill="${C('blush')}"/><ellipse cx="${x + 5.6 * k}" cy="${y + 3 * k}" rx="${1.8 * k}" ry="${1.1 * k}" fill="${C('blush')}"/>`;

  /* ---------- Etna, Trinacria, carretto ---------- */
  const etna = () => `<circle cx="34" cy="16" r="5" fill="${C('grey')}"/><circle cx="41" cy="11" r="4" fill="${C('grey')}"/><circle cx="28" cy="13" r="3.6" fill="${C('grey')}"/>
    <path d="M5 70L24 27C26 23 34 23 36 27L55 70Z" fill="${C('mount')}" ${INK(1.3)}/>
    <path d="M17.5 42L24 27C26 23 34 23 36 27L42.5 42L38.5 38.5L34 43L30 38L26 43L21.5 38.5Z" fill="${C('snow')}" ${INK(1)}/>
    <path d="M27 25.5Q30 23 33 25.5L32 33Q31 37 30 33.4L29 30Q28 33 27.4 30Z" fill="${C('lava')}" ${INK(.9)}/>
    <path d="M23 54q2-2 4 0M33 54q2-2 4 0" fill="none" stroke="${C('ink')}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M27.5 58q2.5 2.2 5 0" fill="none" stroke="${C('ink')}" stroke-width="1.3" stroke-linecap="round"/>
    <ellipse cx="21" cy="58" rx="2.4" ry="1.4" fill="${C('blush')}"/><ellipse cx="39" cy="58" rx="2.4" ry="1.4" fill="${C('blush')}"/>
    <path d="M4 70H56V75H4Z" fill="${C('green')}" ${INK(1)}/>`;
  const trinacria = () => {
    const leg = (a) => `<g transform="rotate(${a} 30 43)"><path d="M30 43V22L41 16" fill="none" stroke="${C('ink')}" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M30 43V22L41 16" fill="none" stroke="${C('skin')}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="42.5" cy="15.2" rx="3.2" ry="2.2" fill="${C('red')}" ${INK(.9)} transform="rotate(-28 42.5 15.2)"/></g>`;
    return `${leg(0)}${leg(120)}${leg(240)}
      <path d="M19 37C14 33 13 28 16 26C18 30 21 33 23 34ZM41 37C46 33 47 28 44 26C42 30 39 33 37 34Z" fill="${C('snow')}" ${INK(1)}/>
      <circle cx="30" cy="43" r="11.5" fill="${C('gold')}" ${INK(1.3)}/>
      ${[-60, -30, 0, 30, 60].map((a) => `<path d="M30 31.5q-2-3 0-5" fill="none" stroke="${C('green')}" stroke-width="1.6" stroke-linecap="round" transform="rotate(${a} 30 43)"/>`).join('')}
      <circle cx="30" cy="44" r="7.6" fill="${C('skin')}" ${INK(1)}/>${face2(30, 43.5, .8)}<path d="M28.6 47q1.4 1 2.8 0" fill="none" stroke="${C('ink')}" stroke-width=".9"/>`;
  };
  const cart = () => `<path d="M50 48L58 40" stroke="${C('wood-2')}" stroke-width="3" stroke-linecap="round"/>
    <path d="M8 30H52L49 52H11Z" fill="${C('gold')}" ${INK(1.2)}/>
    <rect x="13" y="34" width="15" height="13" rx="2" fill="${C('red')}" ${INK(.9)}/><rect x="32" y="34" width="15" height="13" rx="2" fill="${C('blue')}" ${INK(.9)}/>
    <path d="M16 44l3.5-6 3.5 6M35 44l4-6 4 6" fill="none" stroke="${C('yellow')}" stroke-width="1.4"/>
    <path d="M8 30l4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5" fill="${C('green')}" ${INK(1)}/>
    <circle cx="30" cy="59" r="12.5" fill="${C('red')}" ${INK(1.3)}/>
    ${[0, 30, 60, 90, 120, 150].map((a) => `<path d="M30 48V70" stroke="${C('gold')}" stroke-width="1.6" transform="rotate(${a} 30 59)"/>`).join('')}
    <circle cx="30" cy="59" r="12.5" fill="none" stroke="${C('gold')}" stroke-width="1.4" stroke-dasharray="2 2"/>
    <circle cx="30" cy="59" r="3.2" fill="${C('gold')}" ${INK(1)}/>`;

  /* ---------- dolci (gruppo dei fiori) e isola (gruppo delle stagioni) ---------- */
  const smile = (x, y) => `<circle cx="${x - 4}" cy="${y}" r="1.4" fill="${C('ink')}"/><circle cx="${x + 4}" cy="${y}" r="1.4" fill="${C('ink')}"/>`
    + `<path d="M${x - 1.8} ${y + 3}q1.8 1.6 3.6 0" fill="none" stroke="${C('ink')}" stroke-width="1.1" stroke-linecap="round"/>`
    + `<ellipse cx="${x - 6.6}" cy="${y + 2.6}" rx="2" ry="1.2" fill="${C('blush')}"/><ellipse cx="${x + 6.6}" cy="${y + 2.6}" rx="2" ry="1.2" fill="${C('blush')}"/>`;
  const SWEET = [
    // cannolo: cialda in diagonale, ricotta e granella di pistacchio alle due estremità, ciliegina candita
    () => `<g transform="rotate(-32 30 42)"><rect x="12" y="34" width="36" height="15" rx="7.5" fill="${C('wood')}" ${INK(1.2)}/>
      ${[18, 24, 30, 36, 42].map((x) => `<path d="M${x} 36v11" stroke="${C('wood-2')}" stroke-width="1" stroke-dasharray="1.6 1.8"/>`).join('')}
      <ellipse cx="12.5" cy="41.5" rx="5" ry="7.6" fill="${C('cream')}" ${INK(1)}/><ellipse cx="47.5" cy="41.5" rx="5" ry="7.6" fill="${C('cream')}" ${INK(1)}/>
      ${[[10, 38], [13, 44], [11, 46], [46, 37], [49, 43], [46, 45]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${C('green')}"/>`).join('')}
      <circle cx="13.5" cy="40.5" r="2.4" fill="${C('red')}" ${INK(.8)}/><path d="M47 39.5a2.6 2.6 0 0 1 2.6 2.6h-2.6Z" fill="${C('orange')}" ${INK(.7)}/></g>
      ${smile(30, 43)}`,
    // cassata: cupola di glassa bianca, fascia di marzapane verde, frutta candita
    () => `<path d="M12 56C12 36 48 36 48 56Z" fill="${C('snow')}" ${INK(1.2)}/>
      <rect x="11" y="55" width="38" height="11" rx="2.5" fill="${C('green')}" ${INK(1.2)}/>
      <path d="M11 59q4.75 3 9.5 0t9.5 0t9.5 0t9.5 0" fill="none" stroke="${C('snow')}" stroke-width="1.6"/>
      <circle cx="30" cy="34" r="3.6" fill="${C('red')}" ${INK(.9)}/><circle cx="20" cy="44" r="2.6" fill="${C('red')}" ${INK(.8)}/><circle cx="40" cy="44" r="2.6" fill="${C('red')}" ${INK(.8)}/>
      <path d="M22 37a5 5 0 0 1 6-3l-1.4 4.2Z" fill="${C('orange')}" ${INK(.7)}/><path d="M38 37a5 5 0 0 0-6-3l1.4 4.2Z" fill="${C('orange')}" ${INK(.7)}/>
      <path d="M27 46C29 42 33 42 35 44C33 47 29 48 27 46Z" fill="${C('green')}" ${INK(.7)}/>
      <path d="M22 52q2-1.6 4 0M34 52q2-1.6 4 0" fill="none" stroke="${C('ink')}" stroke-width="1.1" stroke-linecap="round"/>`,
    // arancina a punta (come a Catania), dorata con la panatura
    () => `<path d="M30 15C40 32 45 43 45 52C45 62 38.5 68 30 68C21.5 68 15 62 15 52C15 43 20 32 30 15Z" fill="${C('orange')}" ${INK(1.3)}/>
      ${[[24, 30], [34, 32], [20, 44], [40, 46], [28, 40], [24, 60], [37, 61], [31, 64], [18, 54], [42, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${C('gold-2')}"/>`).join('')}
      <path d="M24 26C22 32 21 38 21.5 44" fill="none" stroke="${C('shine')}" stroke-width="1.6" stroke-linecap="round"/>
      ${smile(30, 52)}`,
    // granita con brioche col tuppo
    () => `<path d="M8 34H32L29 66H11Z" fill="${C('paper')}" ${INK(1.2)}/>
      <path d="M9.4 40H30.6L28.6 64H11.4Z" fill="${C('pink')}"/>
      <path d="M8 34C8 26 14 24 20 24C26 24 32 26 32 34Z" fill="${C('snow')}" ${INK(1)}/>
      <path d="M22 24L27 12" stroke="${C('red')}" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="42.5" cy="54" rx="11" ry="8.4" fill="${C('gold')}" ${INK(1.2)}/><circle cx="42.5" cy="44" r="5" fill="${C('gold')}" ${INK(1.1)}/>
      <path d="M35 51q3-3 6-3M40 42q1.6-1.6 3.2-1.4" fill="none" stroke="${C('shine')}" stroke-width="1.4" stroke-linecap="round"/>
      ${smile(20, 50).replace(/r="1.4"/g, 'r="1.2"')}`,
  ];
  const ISLAND = [
    // fico d'India: pale con le spine e i frutti
    () => `<ellipse cx="30" cy="56" rx="12" ry="14" fill="${C('green')}" ${INK(1.2)}/>
      <ellipse cx="18" cy="36" rx="7.6" ry="10" fill="${C('green')}" ${INK(1.1)} transform="rotate(-24 18 36)"/>
      <ellipse cx="42" cy="34" rx="7.6" ry="10" fill="${C('green')}" ${INK(1.1)} transform="rotate(24 42 34)"/>
      ${[[24, 50], [34, 48], [28, 60], [36, 62], [16, 36], [20, 42], [42, 30], [44, 38]].map(([x, y]) => `<path d="M${x - 1.4} ${y}h2.8M${x} ${y - 1.4}v2.8" stroke="${C('cream')}" stroke-width=".9"/>`).join('')}
      ${[[13, 24], [20, 23], [40, 20], [47, 24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="3.8" fill="${C('lava')}" ${INK(.9)}/>`).join('')}
      ${smile(30, 56).replace(/r="1.4"/g, 'r="1.2"')}`,
    // limoni con le foglie e un fiore di zagara
    () => `<path d="M30 16C22 18 18 24 18 28C24 28 28 24 30 16ZM30 16C36 20 40 24 40 30C34 28 31 24 30 16Z" fill="${C('green')}" ${INK(1)}/>
      <ellipse cx="22" cy="46" rx="11" ry="14" fill="${C('yellow')}" ${INK(1.2)} transform="rotate(-20 22 46)"/>
      <ellipse cx="39" cy="54" rx="11" ry="14" fill="${C('yellow')}" ${INK(1.2)} transform="rotate(18 39 54)"/>
      <path d="M17 34l-1.6-2.6M44 41.5l1.6-2.6" stroke="${C('ink')}" stroke-width="1.4" stroke-linecap="round"/>
      ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="30" cy="22.4" rx="1.6" ry="2.4" fill="${C('snow')}" stroke="${C('ink')}" stroke-width=".6" transform="rotate(${a} 30 25)"/>`).join('')}<circle cx="30" cy="25" r="1.2" fill="${C('yellow')}"/>
      ${smile(39, 55).replace(/r="1.4"/g, 'r="1.2"')}`,
    // testa di moro: vaso di ceramica a forma di testa con la corona e la pianta
    () => `<path d="M22 18C20 10 26 6 30 12C32 6 40 8 38 18Z" fill="${C('green')}" ${INK(1)}/><path d="M30 20C26 12 18 12 16 14C20 18 25 20 30 20ZM30 20C34 12 42 12 44 14C40 18 35 20 30 20Z" fill="${C('green-2')}" ${INK(.9)}/>
      <path d="M17 30L19 19L24 25L30 17L36 25L41 19L43 30Z" fill="${C('gold')}" ${INK(1.2)}/>
      <circle cx="30" cy="25" r="1.6" fill="${C('red')}"/><circle cx="22.5" cy="27" r="1.1" fill="${C('blue')}"/><circle cx="37.5" cy="27" r="1.1" fill="${C('blue')}"/>
      <path d="M17 30C15 44 18 56 30 57C42 56 45 44 43 30Z" fill="${C('tan')}" ${INK(1.2)}/>
      ${face2(30, 41, 1)}<path d="M27 47q3 2.4 6 0" fill="none" stroke="${C('ink')}" stroke-width="1.2" stroke-linecap="round"/>
      <circle cx="16" cy="44" r="2" fill="${C('gold')}" ${INK(.8)}/><circle cx="44" cy="44" r="2" fill="${C('gold')}" ${INK(.8)}/>
      <path d="M20 57H40L42 70H18Z" fill="${C('blue')}" ${INK(1.2)}/>
      <path d="M19 63.5H41M22 57l-1.6 13M38 57l1.6 13" stroke="${C('yellow')}" stroke-width="1.6"/><circle cx="30" cy="65" r="2.4" fill="${C('yellow')}"/>`,
    // lapa (l'Ape a tre ruote) carica di limoni
    () => `<g transform="translate(0 -5)"><path d="M8 62V42C8 32 15 27 24 27H31V62Z" fill="${C('sky')}" ${INK(1.3)}/>
      <path d="M12 42C12 36 16 32 22 32H27V42Z" fill="${C('paper')}" ${INK(1)}/>
      <circle cx="11" cy="52" r="2.4" fill="${C('yellow')}" ${INK(.8)}/>
      <path d="M31 46H53V62H31Z" fill="${C('wood')}" ${INK(1.2)}/><path d="M31 54H53M38 46V62M46 46V62" stroke="${C('wood-2')}" stroke-width="1"/>
      ${[[35, 42], [41, 41], [47, 42], [38, 37.5], [44, 37.5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2.8" fill="${C('yellow')}" ${INK(.9)}/>`).join('')}
      <circle cx="18" cy="63" r="6" fill="${C('ink')}"/><circle cx="18" cy="63" r="2.4" fill="${C('grey')}"/>
      <circle cx="44" cy="63" r="6" fill="${C('ink')}"/><circle cx="44" cy="63" r="2.4" fill="${C('grey')}"/>
      <path d="M17 39q1.6-1.6 3.2 0M23 39q1.6-1.6 3.2 0" fill="none" stroke="${C('ink')}" stroke-width="1.1" stroke-linecap="round"/></g>`,
  ];

  /* ---------- aggiunte (primitive condivise di prims.js) ---------- */
  const P = HH.themePrims;
  const EXTRA = {
    // Valle dei Templi di Agrigento: il tempio della Concordia, dorico e dorato
    'tempio-concordia': () => P.temple({ x: 30, base: 60, w: 46, h: 30, cols: 6, fill: 'sand' }) + P.tree({ x: 52, base: 66, h: 14, kind: 'olive' }) + P.ground(66, 'grass'),
    // Opera dei pupi: il paladino con l'elmo piumato, la corazza e la spada
    pupo: () => P.line('M30 4V14M22 6V16M38 6V16', 'ink', .7) + P.path('M18 74L20 44H40L42 74Z', 'red', 1.2) + P.path('M18 42C18 34 42 34 42 42L40 56H20Z', 'grey', 1.3)
      + P.circ(30, 40, 3, 'gold', .9) + P.circ(30, 26, 9, 'skin', 1.2) + P.face(30, 27, .8) + P.path('M20 24C20 12 40 12 40 24H36V20H24V24Z', 'grey', 1.2)
      + P.path('M30 14C34 6 42 6 44 10C40 10 36 12 32 16Z', 'red', 1) + P.line('M44 50L54 22', 'sky', 2.4) + P.line('M41 46l6 2', 'gold', 2) + P.path('M10 46C10 40 18 40 18 46V58C18 62 10 62 10 58Z', 'gold', 1.1),
    // teatro antico di Taormina con l'Etna sullo sfondo
    'teatro-taormina': () => P.volcano({ x: 40, base: 40, w: 36, h: 24, crater: 7, fill: 'mount', lava: false, snow: true }) + P.sea({ y: 50, x1: 4, x2: 56, bottom: 58, fill: 'sea', foam: false })
      + P.rect(6, 34, 22, 26, 'brick', 1.2) + P.arches(8, 38, 18, 9, 3, { fill: 'brick', sw: 0 }) + P.column(32, 60, 16, 3, 'stone') + P.column(40, 60, 12, 3, 'stone')
      + P.path('M4 60Q30 52 56 60V72H4Z', 'stone', 1.1) + P.each(3, (i) => P.line(`M8 ${63 + i * 3}Q30 ${57 + i * 3} 52 ${63 + i * 3}`, 'stone-2', .9)),
    // mandorlo in fiore della Valle dei Templi (febbraio)
    mandorlo: () => P.line('M30 72C28 60 32 52 30 44M30 54C24 48 18 44 14 36M30 50C36 44 42 40 46 32M30 44C28 36 30 28 32 20', 'wood-2', 2.4)
      + [[14, 34], [20, 40], [46, 30], [40, 38], [32, 18], [26, 26], [36, 24], [18, 28], [44, 22], [28, 34]].map(([x, y]) => P.flower({ x, y, r: 4.4, petals: 5, fill: 'snow', center: 'pink' })).join('') + P.ground(72, 'grass'),
  };
  const ICON = Object.assign({
    etna, trinacria, carretto: cart,
    cannolo: SWEET[0], cassata: SWEET[1], arancina: SWEET[2], granita: SWEET[3],
    'fico-india': ISLAND[0], limoni: ISLAND[1], 'testa-di-moro': ISLAND[2], lapa: ISLAND[3],
  }, EXTRA);
  P.region({
    id: 'it-sicilia', name: 'th_r_sicilia', deck: 'siciliane', icons: ICON,
    names: {
      etna: ['Mount Etna', 'Etna'], trinacria: ['Trinacria', 'Trinacria'], carretto: ['Sicilian cart', 'Carretto siciliano'], cannolo: ['Cannolo', 'Cannolo'], cassata: ['Cassata', 'Cassata'],
      arancina: ['Arancina', 'Arancina'], granita: ['Granita with brioche', 'Granita con brioche'], 'fico-india': ['Prickly pear', "Fico d'India"], limoni: ['Sicilian lemons', 'Limoni di Sicilia'],
      'testa-di-moro': ["Moor's head vase", 'Testa di moro'], lapa: ['Lapa three-wheeler', 'Lapa'], 'tempio-concordia': ['Temple of Concordia', 'Tempio della Concordia'],
      pupo: ['Sicilian puppet', 'Pupo siciliano'], 'teatro-taormina': ['Ancient theatre of Taormina', 'Teatro antico di Taormina'], mandorlo: ['Almond blossom', 'Mandorlo in fiore'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
