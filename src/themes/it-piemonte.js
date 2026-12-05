/* Tema "Piemonte": mazzo piemontesi. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * mole, superga, sacra-san-michele, monviso · tartufo-alba, barolo, gianduiotto · bagna-cauda, agnolotti, vitello-tonnato, bicerin
 * · nocciola, grissini, langhe, arance-ivrea. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // Mole Antonelliana di Torino: la cupola altissima a punta con la guglia
    mole: () => rect(14, 56, 32, 14, 'stone', 1.2) + P.windows(16, 59, 28, 8, 6, 1, { ww: 2.6, wh: 6 }) + rect(18, 50, 24, 6, 'stone', 1.1)
      + path('M18 50C20 34 26 22 28 14H32C34 22 40 34 42 50Z', 'grey', 1.3) + line('M24 50C26 36 28 24 29 14M36 50C34 36 32 24 31 14', 'stone-2', .9)
      + rect(27, 10, 6, 4, 'stone', 1) + path('M28 10L30 2L32 10Z', 'stone', .9) + circ(30, 1.6, 1, 'gold', .5) + P.ground(70, 'grass'),
    // basilica di Superga sulla collina di Torino
    superga: () => P.hills({ y: 54, fill: 'grass', fill2: 'leaf' }) + P.dome({ x: 30, base: 40, w: 22, h: 14, fill: 'copper', drum: 6, drumFill: 'cream', ribs: 2 })
      + rect(10, 40, 40, 14, 'cream', 1.2) + [14, 46].map((x) => P.tower({ x, base: 54, w: 6, h: 24, fill: 'cream', top: 'lantern', topFill: 'copper', windows: 1 })).join('') + P.temple({ x: 30, base: 54, w: 16, h: 12, cols: 4, fill: 'cream' }),
    // Sacra di San Michele: l'abbazia in cima al monte Pirchiriano
    'sacra-san-michele': () => path('M4 70L18 40L26 30L34 34L42 44L56 70Z', 'rock', 1.3) + rect(20, 18, 18, 16, 'stone-2', 1.2) + rect(16, 26, 8, 10, 'stone-2', 1.1)
      + P.tower({ x: 36, base: 26, w: 7, h: 14, fill: 'stone-2', top: 'pyramid', topFill: 'roof', windows: 1 }) + P.windows(22, 22, 12, 6, 3, 2, { ww: 2, wh: 3 }) + path('M19 18L29 12L39 18Z', 'roof', 1),
    // Monviso: la piramide di roccia da cui nasce il Po
    monviso: () => P.mountain({ pts: [[4, 64], [18, 38], [30, 12], [42, 36], [56, 64]], fill: 'mount', snow: 32 }) + line('M30 12L28 48', 'mount-2', 1) + line('M10 70Q30 60 40 66T56 64', 'sea', 2.6) + P.hills({ y: 62, fill: 'grass', fill2: 'leaf' }).replace('V75H4Z', 'V75H4Z'),
    // tartufo bianco d'Alba con la grattugia a lamelle
    'tartufo-alba': () => path('M12 50C8 36 20 26 30 30C40 26 52 38 46 52C42 62 16 62 12 50Z', 'cream-2', 1.4) + dots([[18, 44], [26, 38], [34, 36], [40, 46], [30, 52], [22, 54]], 1.6, 'crust')
      + face(30, 46, .8) + g(rect(-4, -14, 8, 18, 'grey', 1) + each(3, (i) => line(`M-2 ${-10 + i * 5}h4`, 'ink', .7)) + rect(-1.4, 4, 2.8, 10, 'wood', .9), 'translate(48 24) rotate(24)'),
    // Barolo: bottiglia rosso granato e calice
    barolo: () => P.bottle({ x: 22, base: 70, h: 56, w: 15, fill: 'wine', label: 'cream', cap: 'wine' }) + P.glass({ x: 45, base: 70, h: 28, w: 15, drink: 'wine' }) + P.grapes({ x: 46, y: 22, r: 2.8, fill: 'night' }),
    // gianduiotto: cioccolatino a barchetta incartato d'oro
    gianduiotto: () => path('M12 52L22 22Q30 15 38 22L48 52Z', 'choco', 1.4) + line('M24 26q-4 10 -6 22', 'coffee', 1.2) + line('M27 25q-3 8 -4 14', 'cream', 1.4)
      + path('M6 48L14 44L22 48L30 44L38 48L46 44L54 48L50 64H10Z', 'gold', 1.3) + line('M14 52l2 10M24 52l1 10M36 52l-1 10M46 52l-2 10', 'gold-2', 1)
      + face(31, 36, .8).replace(/var\(--th-ink\)/g, 'var(--th-cream)'),
    // bagna cauda nel fujot di coccio con la fiammella e le verdure
    'bagna-cauda': () => path('M18 34H42L40 52H20Z', 'terracotta', 1.3) + ell(30, 34, 12, 3.6, 'crust', 1) + path('M20 52H40L42 66H18Z', 'terracotta', 1.2) + path('M28 62q2 -6 4 0q-2 2 -4 0Z', 'lava', .8)
      + g(rect(-2, -14, 4, 16, 'orange', 1, 2), 'translate(46 40) rotate(20)') + g(ell(0, 0, 3, 8, 'cream', 1), 'translate(12 40) rotate(-20)') + face(30, 44, .7),
    // agnolotti del plin, pizzicati
    agnolotti: () => P.plate({ x: 30, y: 56, rx: 24, ry: 9 }) + [[18, 50], [26, 54], [34, 50], [42, 54], [22, 46], [38, 46], [30, 44]].map(([x, y]) => g(path('M-4 -3H4V3H-4Z', 'pasta', .9) + line('M-4 0q-2 0 -3 -2M4 0q2 0 3 -2', 'pasta', 1.4), `translate(${x} ${y})`)).join('')
      + dots([[20, 52], [34, 52], [28, 48]], .8, 'basil'),
    // vitello tonnato con la salsa e i capperi
    'vitello-tonnato': () => P.plate({ x: 30, y: 54, rx: 24, ry: 10 }) + [[20, 50], [32, 46], [40, 54]].map(([x, y]) => ell(x, y, 9, 5, 'ham', 1.1)).join('') + path('M12 50C18 40 46 42 48 50C40 56 20 58 12 50Z', 'cream', 1) + dots([[18, 48], [28, 46], [36, 50], [42, 48]], 1.2, 'olive') + face(30, 50, .6),
    // bicerin di Torino: caffè, cioccolato e crema nel bicchierino
    bicerin: () => path('M20 18H40L37 60H23Z', 'ice', 1.3) + path('M21 44H39L37.6 59H22.4Z', 'choco', 0) + path('M21.6 30H38.4L39 44H21Z', 'coffee', 0) + path('M20 18H40L39 30H21Z', 'snow', 0)
      + path('M20 18H40L37 60H23Z', 'none', 1.3) + rect(18, 60, 24, 5, 'ice', 1.1, 1) + rect(24, 65, 12, 3, 'ice', 1) + line('M25 24v30', 'shine', 1.2),
    // nocciola Tonda Gentile delle Langhe
    nocciola: () => [[22, 46], [40, 42]].map(([x, y]) => path(`M${x} ${y - 14}C${x + 10} ${y - 12} ${x + 12} ${y + 4} ${x} ${y + 12}C${x - 12} ${y + 4} ${x - 10} ${y - 12} ${x} ${y - 14}Z`, 'wood', 1.3) + path(`M${x - 8} ${y + 2}C${x - 6} ${y + 10} ${x + 6} ${y + 10} ${x + 8} ${y + 2}Z`, 'cream-2', 1)).join('')
      + path('M30 20C24 12 34 8 38 16C42 10 50 16 44 22', 'green', 1.2) + face(22, 42, .7).replace(/var\(--th-ink\)/g, 'var(--th-cream)'),
    // grissini torinesi
    grissini: () => path('M18 40H42L40 70H20Z', 'sky', 1.3) + each(6, (i) => g(rect(-1.6, -34, 3.2, 40, 'bread', .9, 1.6) + dots([[0, -26], [0, -14], [0, -4]], .5, 'crust'), `translate(${22 + i * 3.4} 60) rotate(${-14 + i * 5.6})`)) + path('M18 40H42L40 70H20Z', 'none', 1.3) + line('M18 48h24', 'snow', 1.4),
    // Langhe: colline a vigneti col castello di Grinzane
    langhe: () => P.hills({ y: 46, fill: 'grass', fill2: 'leaf', vines: true }) + rect(36, 30, 12, 12, 'brick', 1.1) + P.merlons(36, 30, 12, 3, 'brick') + P.tower({ x: 42, base: 30, w: 5, h: 8, fill: 'brick', top: 'merlons', windows: 0 }) + P.sun(14, 20, 5),
    // arance della battaglia del Carnevale di Ivrea
    'arance-ivrea': () => [[20, 50], [38, 52], [30, 36]].map(([x, y]) => P.fruit({ x, y, r: 10, fill: 'orange', kind: 'round', leaf: false })).join('') + P.leaf({ x: 30, y: 26, len: 10, rot: -40, fill: 'green' })
      + P.leaf({ x: 30, y: 26, len: 9, rot: -150, fill: 'leaf' }) + face(30, 37, .7) + path('M14 22L18 18L22 22L18 26Z', 'red', 1),
  };
  P.region({
    id: 'it-piemonte', name: 'th_r_piemonte', deck: 'piemontesi', icons: I,
    names: {
      mole: ['Mole Antonelliana', 'Mole Antonelliana'], superga: ['Basilica of Superga', 'Basilica di Superga'], 'sacra-san-michele': ['Sacra di San Michele', 'Sacra di San Michele'], monviso: ['Monviso', 'Monviso'],
      'tartufo-alba': ['Alba white truffle', "Tartufo bianco d'Alba"], barolo: ['Barolo wine', 'Barolo'], gianduiotto: ['Gianduiotto', 'Gianduiotto'], 'bagna-cauda': ['Bagna cauda', 'Bagna cauda'],
      agnolotti: ['Agnolotti del plin', 'Agnolotti del plin'], 'vitello-tonnato': ['Vitello tonnato', 'Vitello tonnato'], bicerin: ['Bicerin', 'Bicerin'], nocciola: ['Piedmont hazelnut', 'Nocciola Tonda Gentile'],
      grissini: ['Grissini', 'Grissini'], langhe: ['Langhe vineyards', 'Langhe'], 'arance-ivrea': ['Oranges of the Ivrea Carnival', "Arance del Carnevale d'Ivrea"],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
