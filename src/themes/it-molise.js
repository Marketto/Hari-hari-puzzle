/* Tema "Molise": mazzo napoletane. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * castello-monforte, pietrabbondante, campane-agnone, termoli · matese, ndocciata, zampogna · cavatelli, pampanella, tintilia, fiadone
 * · tartufo, pecora, cavallo, spiga. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // castello Monforte di Campobasso sul colle
    'castello-monforte': () => P.hills({ y: 54, fill: 'grass', fill2: 'leaf' }) + P.castle({ x: 30, base: 54, w: 34, h: 16, fill: 'stone', towers: 2, tw: 9, th: 26, merlon: 'swallow' }),
    // teatro sannitico di Pietrabbondante: gradinate a semicerchio sul monte
    pietrabbondante: () => P.mountain({ pts: [[4, 40], [20, 22], [36, 28], [56, 40]], fill: 'leaf' }) + each(5, (i) => path(`M${8 + i * 2} ${40 + i * 5}Q30 ${58 + i * 3} ${52 - i * 2} ${40 + i * 5}`, 'none', 0)
      + path(`M${6 + i * 2.6} ${40 + i * 5}Q30 ${56 + i * 4} ${54 - i * 2.6} ${40 + i * 5}L${54 - i * 2.6 - 2} ${44 + i * 5}Q30 ${60 + i * 4} ${8 + i * 2.6} ${44 + i * 5}Z`, 'stone', 1)) + rect(14, 68, 32, 4, 'stone-2', 1),
    // campane di Agnone, fuse nella fonderia pontificia
    'campane-agnone': () => line('M10 12H50', 'wood-2', 2.4) + [[20, 16, 1], [42, 20, .8]].map(([x, y, k]) => g(line('M0 -4V2', 'wood-2', 2) + path('M-10 30C-10 20 -8 6 0 4C8 6 10 20 10 30Z', 'gold', 1.3) + rect(-12, 28, 24, 4, 'gold-2', 1.1, 2) + circ(0, 35, 3, 'gold-2', 1) + line('M-7 14h14', 'gold-2', 1) + face(0, 20, .7), `translate(${x} ${y}) scale(${k})`)).join(''),
    // Termoli: il castello svevo e il borgo sul mare
    termoli: () => P.sea({ y: 60, fill: 'sea' }) + path('M4 62V50H20V44H38V50H56V62Z', 'sand', 1.1) + P.tower({ x: 30, base: 50, w: 16, h: 22, fill: 'stone', top: 'merlons', windows: 1 })
      + [[8, 'yellow'], [44, 'pink']].map(([x, c]) => rect(x, 44, 8, 6, c, .9)).join(''),
    // Matese: monti e il lago
    matese: () => P.mountain({ pts: [[4, 60], [16, 32], [26, 40], [36, 24], [56, 60]], fill: 'mount', snow: 36 }) + P.lake({ x: 30, y: 66, rx: 22, ry: 5 }),
    // 'Ndocciata di Agnone: la grande torcia a ventaglio di legno che brucia
    ndocciata: () => path('M22 72L26 38H34L38 72Z', 'wood', 1.2) + each(5, (i) => rect(19 + i * 4.6, 30, 3.6, 12, 'wood-2', .9)) + line('M18 44H42M18 54H42', 'cream', 1.4)
      + each(5, (i) => path(`M${20.8 + i * 4.6} 30C${18 + i * 4.6} 22 ${22 + i * 4.6} 16 ${21 + i * 4.6} 10C${26 + i * 4.6} 16 ${26 + i * 4.6} 24 ${22.6 + i * 4.6} 30Z`, 'lava', .9)) + dots([[16, 14], [44, 18], [30, 6]], 1.2, 'yellow'),
    // zampogna di Scapoli: otre e canne
    zampogna: () => path('M10 30C6 46 14 62 30 60C44 58 50 44 44 32C40 24 18 22 10 30Z', 'wood', 1.4) + each(3, (i) => line('M14 34q16 -4 28 2', 'wood-2', 1).replace('/>', ` transform="translate(0 ${i * 7})"/>`))
      + [[24, 58, 70], [32, 58, 72], [40, 54, 66]].map(([x, t, b]) => rect(x - 2, t, 4, b - t, 'bread', 1, 1.4)).join('') + rect(18, 10, 4, 22, 'bread', 1, 1.4) + rect(46, 14, 4, 20, 'bread', 1, 1.4) + face(28, 42, .8),
    // cavatelli col sugo
    cavatelli: () => P.bowl({ x: 30, y: 44, w: 40, h: 20, fill: 'snow', band: 'red', food: 'tomato' }) + each(7, (i) => ell(16 + i * 4.6, 43 + (i % 2) * 2, 2.6, 1.4, 'pasta', .8, 30)) + P.leaf({ x: 34, y: 40, len: 6, rot: -30, fill: 'basil' }),
    // pampanella: carne di maiale al peperone, rossa e piccante, nel coccio
    pampanella: () => path('M8 50C8 64 52 64 52 50Z', 'terracotta', 1.3) + ell(30, 50, 22, 6, 'terracotta', 1.1) + each(5, (i) => ell(16 + i * 7, 49, 4, 2.4, 'chili', .8)) + P.steam(30, 40)
      + g(path('M0 0C4 1 4 8 1 16C0 18 -1 18 -1 16C-4 8 -4 1 0 0Z', 'chili', 1) + path('M-2 0H2L1 -3H-1Z', 'green', .7), 'translate(48 20) rotate(30)'),
    // Tintilia, il vino rosso del Molise
    tintilia: () => P.bottle({ x: 20, base: 70, h: 54, w: 15, fill: 'wine', label: 'cream', cap: 'red' }) + P.grapes({ x: 42, y: 34, r: 3.4, fill: 'night' }) + P.glass({ x: 42, base: 70, h: 20, w: 12, drink: 'wine' }),
    // fiadone: fagottino al formaggio di Pasqua
    fiadone: () => path('M10 52C10 32 50 32 50 52Z', 'crust', 1.3) + path('M10 52H50', 'none', 1.3) + each(9, (i) => line(`M${12 + i * 4.4} 52v3`, 'crust', 2)) + line('M10 52H50', 'gold-2', 1.4)
      + path('M22 36q8 -6 16 0', 'cheese', 3) + line('M20 42l4 -3M28 40l4 -3M36 42l4 -3', 'gold-2', 1) + face(30, 46, .7),
    // tartufo bianco del Molise col coltellino da tartufo
    tartufo: () => path('M14 50C10 36 22 26 32 30C42 26 52 38 46 52C42 62 18 62 14 50Z', 'cream-2', 1.4) + dots([[20, 44], [26, 38], [36, 36], [42, 46], [32, 52], [22, 54]], 1.6, 'crust') + face(30, 46, .8)
      + g(rect(-1, -10, 2, 14, 'wood', .9) + path('M-4 -10H4L0 -20Z', 'grey', .9), 'translate(48 24) rotate(30)'),
    // transumanza: la pecora sul tratturo
    pecora: () => P.ground(70, 'grass') + line('M4 66Q30 60 56 66', 'sand', 3) + P.critter({ x: 34, y: 48, k: 1.2, fill: 'snow', ears: 'round', tail: 'short', legs: 'grey-2' })
      + each(6, (i) => circ(26 + (i % 3) * 7, 42 + Math.floor(i / 3) * 6, 3.4, 'snow', .8)) + circ(17, 39, 6.4, 'grey-2', 1) + P.eyes(18, 38, .5),
    // cavallo pentro, piccolo cavallo dei monti del Molise
    cavallo: () => P.critter({ x: 38, y: 46, k: 1.05, fill: 'wood-2', ears: 'point', tail: 'long', legs: 'black', mane: 'black', snout: 'long' }) + P.ground(70, 'grass'),
    // spighe di grano (e farro) dei campi molisani
    spiga: () => each(3, (k) => g(line('M0 30V-20', 'gold-2', 1.4) + each(6, (i) => ell(-2.6, -18 + i * 6, 2, 3.6, 'gold', .8, -30) + ell(2.6, -18 + i * 6, 2, 3.6, 'gold', .8, 30)) + line('M0 -20l-3 -8M0 -20l3 -8', 'gold-2', .8), `translate(${20 + k * 10} ${40 + Math.abs(k - 1) * 4}) rotate(${-16 + k * 16})`)),
  };
  P.region({
    id: 'it-molise', name: 'th_r_molise', deck: 'napoletane', icons: I,
    names: {
      'castello-monforte': ['Monforte Castle', 'Castello Monforte'], pietrabbondante: ['Samnite theatre of Pietrabbondante', 'Teatro di Pietrabbondante'], 'campane-agnone': ['Bells of Agnone', 'Campane di Agnone'],
      termoli: ['Termoli', 'Termoli'], matese: ['Matese mountains', 'Monti del Matese'], ndocciata: ["'Ndocciata torches", "'Ndocciata"], zampogna: ['Zampogna bagpipe', 'Zampogna'],
      cavatelli: ['Cavatelli', 'Cavatelli'], pampanella: ['Pampanella', 'Pampanella'], tintilia: ['Tintilia wine', 'Tintilia'], fiadone: ['Fiadone', 'Fiadone'],
      tartufo: ['White truffle', 'Tartufo bianco'], pecora: ['Transhumance sheep', 'Pecora della transumanza'], cavallo: ['Pentro horse', 'Cavallo pentro'], spiga: ['Wheat ears', 'Spighe di grano'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
