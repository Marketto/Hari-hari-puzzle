/* Tema "Marche": mazzo piacentine. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * loreto, urbino, conero, frasassi · fisarmonica, sibillini, infinito · olive-ascolane, vincisgrassi, brodetto, ciauscolo
 * · verdicchio, cappello, carta-fabriano, rossini. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { C, path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // basilica della Santa Casa di Loreto: la cupola e il campanile
    loreto: () => P.dome({ x: 26, base: 42, w: 26, h: 18, fill: 'copper', drum: 7, drumFill: 'stone', ribs: 2 }) + rect(6, 42, 40, 26, 'stone', 1.2) + P.merlons(6, 42, 40, 7, 'stone')
      + P.tower({ x: 50, base: 68, w: 8, h: 44, fill: 'stone', top: 'cone', topFill: 'copper', windows: 2, belfry: true }) + P.windows(9, 48, 34, 10, 5, 2, { ww: 3, wh: 4.4 }),
    // Palazzo Ducale di Urbino: la facciata dei Torricini con le logge
    urbino: () => P.hills({ y: 58, fill: 'grass', fill2: 'leaf' }) + rect(18, 26, 24, 36, 'brick', 1.2) + [14, 46].map((x) => P.tower({ x, base: 62, w: 8, h: 46, fill: 'brick', top: 'cone', topFill: 'roof', windows: 3 })).join('')
      + each(3, (i) => rect(22, 30 + i * 9, 16, 6, 'marble', 1) + path(`M25 ${36 + i * 9}V${33 + i * 9}a2 2 0 0 1 4 0V${36 + i * 9}ZM31 ${36 + i * 9}V${33 + i * 9}a2 2 0 0 1 4 0V${36 + i * 9}Z`, 'navy', 0)),
    // Conero: il promontorio verde a picco e gli scogli delle Due Sorelle
    conero: () => path('M4 60L8 30Q20 18 34 26L44 60Z', 'cypress', 1.3) + path('M30 26L44 60H36Z', 'stone', 1) + P.sea({ y: 58, fill: 'lagoon' })
      + path('M44 62L46 48L49 46L50 62ZM50 62L51 52L54 50L55 62Z', 'marble', 1.1) + path('M8 60H40L44 64H4Z', 'sand', 1),
    // grotte di Frasassi: stalattiti e stalagmiti illuminate
    frasassi: () => rect(4, 8, 52, 66, 'night', 1.1) + each(6, (i) => path(`M${8 + i * 8} 8L${12 + i * 8} ${22 + (i % 3) * 8}L${16 + i * 8} 8Z`, 'stone-2', 1))
      + each(5, (i) => path(`M${10 + i * 9} 74L${14 + i * 9} ${56 - (i % 2) * 10}L${18 + i * 9} 74Z`, 'stone', 1)) + P.lake({ x: 30, y: 66, rx: 14, ry: 3.4, fill: 'teal' }) + dots([[20, 30], [42, 26], [30, 44]], 1.2, 'yellow'),
    // fisarmonica di Castelfidardo
    fisarmonica: () => rect(6, 24, 12, 32, 'red', 1.3, 2) + rect(42, 24, 12, 32, 'red', 1.3, 2) + path('M18 26L42 26L42 54L18 54Z', 'snow', 1.2) + each(6, (i) => line(`M${21 + i * 3.6} 26L${21 + i * 3.6} 54`, 'black', 1.2))
      + each(5, (i) => rect(8.6, 28 + i * 5, 7, 3.6, 'snow', .7, 1)) + each(9, (i) => circ(45 + (i % 2) * 5, 28 + Math.floor(i / 2) * 5.6, 1.4, 'snow', .6)) + face(30, 40, .7) + line('M6 58q24 8 48 0', 'wood-2', 1.4),
    // Monti Sibillini e il lago di Pilato
    sibillini: () => P.mountain({ pts: [[4, 64], [16, 34], [24, 40], [34, 20], [44, 34], [56, 64]], fill: 'mount', snow: 34 }) + path('M24 46q6 4 12 0', 'teal', 3) + P.hills({ y: 62, fill: 'grass', fill2: 'leaf' }),
    // "L'Infinito" di Leopardi a Recanati: il colle, la siepe e la luna
    infinito: () => rect(4, 8, 52, 66, 'night', 1.1) + path('M38 18A8 8 0 1 0 46 30A6 6 0 1 1 38 18Z', 'yellow', 1) + dots([[12, 16], [22, 24], [16, 34], [50, 44]], .9, 'snow')
      + path('M4 56Q22 42 40 52T56 50V74H4Z', 'green-2', 1.1) + each(6, (i) => circ(10 + i * 7, 54 - Math.sin(i) * 2, 4, 'cypress', .9)) + P.person({ x: 40, base: 64, k: .36, robe: 'navy', hat: 'none', hair: 'black' }),
    // olive all'ascolana: fritte e ripiene
    'olive-ascolane': () => P.bowl({ x: 30, y: 56, w: 40, h: 14, fill: 'snow', band: 'green', food: 'crust' }) + [[20, 46], [30, 44], [40, 46], [25, 38], [35, 38], [30, 32]].map(([x, y]) => circ(x, y, 5.6, 'crust', 1.1) + dots([[x - 2, y - 1], [x + 2, y + 1]], .7, 'gold-2')).join('')
      + path('M34 34C36 30 40 30 41 34', 'olive', 1.4) + face(30, 44, .6),
    // vincisgrassi: la lasagna marchigiana nella teglia
    vincisgrassi: () => path('M6 40H54L50 62H10Z', 'grey', 1.3) + rect(8, 38, 44, 6, 'crust', 1) + each(4, (i) => path(`M9 ${46 + i * 4}H51L50.6 ${48 + i * 4}H9.4Z`, i % 2 ? 'cream' : 'tomato', 0))
      + dots([[14, 40], [24, 39], [34, 41], [44, 39]], 1.6, 'wood') + P.steam(30, 30),
    // brodetto all'anconetana: zuppa di pesce nel tegame
    brodetto: () => path('M8 44C8 62 52 62 52 44Z', 'terracotta', 1.3) + ell(30, 44, 22, 6, 'tomato', 1.1) + P.fish({ x: 24, y: 42, len: 14, fill: 'sky' }) + path('M36 40C40 36 46 38 46 42Z', 'navy', 1)
      + circ(32, 44, 2, 'orange', .7) + rect(4, 42, 6, 3, 'terracotta', 1, 1) + rect(50, 42, 6, 3, 'terracotta', 1, 1) + P.steam(30, 32),
    // ciauscolo: salame morbido da spalmare, sul pane
    ciauscolo: () => P.salami({ x: 28, y: 36, w: 36, h: 16, fill: 'ham', rot: -12, slice: true }) + path('M10 62C10 54 50 54 50 62C50 68 10 68 10 62Z', 'crust', 1.2) + path('M14 58C20 54 40 54 46 58C40 62 20 62 14 58Z', 'ham', 1) + face(26, 36, .6),
    // Verdicchio: la bottiglia ad anfora
    verdicchio: () => path('M26 8H34V18C46 26 48 46 40 60L36 70H24L20 60C12 46 14 26 26 18Z', 'teal', 1.3) + rect(25, 4, 10, 5, 'gold', 1) + rect(18, 36, 24, 12, 'cream', .9)
      + line('M20 28q-3 10 -1 20', 'shine', 1.4) + P.grapes({ x: 46, y: 64, r: 2.6, fill: 'gold' }),
    // cappello di paglia di Montappone, il distretto dei cappelli
    cappello: () => ell(30, 50, 26, 9, 'bread', 1.3) + path('M16 48C16 30 44 30 44 48Z', 'bread', 1.3) + path('M16 44Q30 48 44 44V48Q30 52 16 48Z', 'red', 1) + each(4, (i) => line(`M${10 + i * 12} 52l6 -2`, 'crust', 1)) + P.flower({ x: 38, y: 44, r: 4, fill: 'yellow', center: 'orange' }),
    // carta di Fabriano con la filigrana in controluce
    'carta-fabriano': () => path('M12 14H44L50 20V68H12Z', 'snow', 1.3) + path('M44 14V20H50', 'smoke', 1) + circ(31, 40, 9, 'none', 0) + path('M31 32C36 32 38 38 34 42C38 44 36 50 31 48C26 50 24 44 28 42C24 38 26 32 31 32Z', 'smoke', .6)
      + line('M18 24h20M18 58h26M18 62h20', 'grey', .9) + g(rect(-1.4, -20, 2.8, 22, 'navy', .9) + path('M-1.4 2L0 6L1.4 2Z', 'gold', .7), 'translate(46 50) rotate(30)'),
    // Gioachino Rossini di Pesaro: le note dell'opera
    rossini: () => each(5, (i) => line(`M6 ${26 + i * 5}H54`, 'ink', .7)) + path('M10 24C6 30 8 40 14 46C10 50 8 54 12 56M12 18C16 26 10 34 10 44', 'none', 1.4)
      + [[22, 41], [32, 36], [42, 46]].map(([x, y]) => ell(x, y, 3.2, 2.4, 'ink', 0, -20) + line(`M${x + 3} ${y}V${y - 16}`, 'ink', 1.2)).join('') + path('M25 25L35 20V24L25 29Z', 'ink', 0) + line('M45 30q4 2 4 8', 'ink', 1.2)
      + P.sparkle(48, 60, 3) + P.sparkle(14, 64, 2.4, 'pink'),
  };
  P.region({
    id: 'it-marche', name: 'th_r_marche', deck: 'piacentine', icons: I,
    names: {
      loreto: ['Basilica of Loreto', 'Basilica di Loreto'], urbino: ['Ducal Palace of Urbino', 'Palazzo Ducale di Urbino'], conero: ['Monte Conero', 'Monte Conero'], frasassi: ['Frasassi Caves', 'Grotte di Frasassi'],
      fisarmonica: ['Castelfidardo accordion', 'Fisarmonica di Castelfidardo'], sibillini: ['Sibillini Mountains', 'Monti Sibillini'], infinito: ["Leopardi's Infinite hill", "L'Infinito di Leopardi"],
      'olive-ascolane': ['Ascoli fried olives', "Olive all'ascolana"], vincisgrassi: ['Vincisgrassi', 'Vincisgrassi'], brodetto: ['Fish brodetto', 'Brodetto'], ciauscolo: ['Ciauscolo salami', 'Ciauscolo'],
      verdicchio: ['Verdicchio wine', 'Verdicchio'], cappello: ['Montappone straw hat', 'Cappello di Montappone'], 'carta-fabriano': ['Fabriano paper', 'Carta di Fabriano'], rossini: ["Rossini's music", 'Musica di Rossini'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
