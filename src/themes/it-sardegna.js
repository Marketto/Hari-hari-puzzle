/* Tema "Sardegna": mazzo sarde. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * nuraghe, roccia-elefante, saccargia, gennargentu · mamuthones, fenicottero, asinello · carasau, porceddu, seadas, culurgiones
 * · launeddas, mirto, pattadese, corallo. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face, happy } = P;
  const I = {
    // nuraghe: torre di pietra a tronco di cono dell'età del bronzo
    nuraghe: () => P.ground(70, 'grass') + P.nuraghe({ x: 30, base: 70, w: 38, h: 40 }) + P.tree({ x: 52, base: 70, h: 14, kind: 'olive' }),
    // Roccia dell'Elefante (Castelsardo): masso di trachite rossa a forma di elefante
    'roccia-elefante': () => P.ground(70, 'sand') + path('M10 70C6 50 12 30 30 28C46 26 54 40 52 54C50 62 46 70 46 70H38V60H22V70Z', 'terracotta', 1.4)
      + path('M14 48C6 52 6 62 10 70H16C12 64 14 58 18 54Z', 'terracotta', 1.2) + ell(22, 40, 8, 10, 'brick', 1.1) + line('M36 36l6 4M40 48l6 2', 'brick', 1.2) + face(28, 44, .8),
    // basilica di Saccargia: facciata e campanile a fasce bianche e nere
    saccargia: () => rect(38, 14, 12, 54, 'marble', 1.2) + each(9, (i) => rect(38, 16 + i * 6, 12, 2.6, 'black', 0)) + rect(38, 14, 12, 54, 'none', 1.2) + path('M37 14L44 8L51 14Z', 'roof', 1)
      + P.facade({ x: 21, base: 68, w: 28, h: 30, fill: 'marble', stripes: 'black', gable: 'triangle', gh: 10, trim: '' }) + P.ground(70, 'grass'),
    // Gennargentu: i monti più alti dell'isola, tondi, con un muflone
    gennargentu: () => P.mountain({ pts: [[4, 66], [14, 36], [22, 30], [30, 38], [38, 24], [46, 28], [56, 66]], fill: 'mount', snow: 34 })
      + P.critter({ x: 38, y: 62, k: .6, fill: 'wood', horns: 'ibex', ears: 'round', legs: 'wood-2' }) + P.ground(70, 'grass'),
    // mamuthones di Mamoiada: maschera di legno scura, pelli di pecora nere e campanacci
    mamuthones: () => path('M10 74C8 52 14 40 30 40C46 40 52 52 50 74Z', 'black', 1.3) + each(8, (i) => line(`M${12 + i * 5} 50q-2 8 0 18`, 'grey-2', 1))
      + path('M18 22C18 12 42 12 42 22V36C42 46 18 46 18 36Z', 'wood-2', 1.3) + path('M22 26q3 -2 6 0M32 26q3 -2 6 0', 'none', 1.2) + ell(25, 28, 2, 1.4, 'ink', 0) + ell(35, 28, 2, 1.4, 'ink', 0)
      + line('M30 28v6M26 39q4 -2 8 0', 'ink', 1.2) + path('M14 22C14 8 46 8 46 22C42 16 18 16 14 22Z', 'black', 1.2)
      + [[14, 60], [24, 64], [36, 64], [46, 60]].map(([x, y]) => path(`M${x - 4} ${y}L${x - 3} ${y - 8}H${x + 3}L${x + 4} ${y}Z`, 'gold', 1)).join(''),
    // fenicottero rosa degli stagni (Cagliari, Molentargius)
    fenicottero: () => P.lake({ x: 30, y: 68, rx: 24, ry: 5 }) + P.bird({ x: 32, y: 38, k: 1.1, kind: 'flamingo', fill: 'pink' }),
    // asinello bianco dell'Asinara
    asinello: () => P.critter({ x: 34, y: 50, k: 1.15, fill: 'snow', ears: 'long', tail: 'long', legs: 'smoke', mane: 'smoke', snout: 'smoke' }) + P.ground(70, 'sand'),
    // pane carasau: sfoglie sottili e croccanti impilate e un pezzo spezzato
    carasau: () => each(4, (i) => ell(28, 60 - i * 3.4, 22, 7, i % 2 ? 'bread' : 'crust', 1.1)) + path('M30 20L50 28L44 44L24 40Z', 'bread', 1.2) + dots([[34, 30], [40, 34], [30, 36]], 1, 'crust') + face(28, 58, .7),
    // porceddu: maialino arrosto allo spiedo con il mirto
    porceddu: () => line('M4 44H56', 'grey-2', 2) + P.critter({ x: 32, y: 44, k: 1.05, fill: 'crust', ears: 'point', tail: 'short', legs: 'crust', snout: 'ham' })
      + path('M10 70L16 58L22 70M38 70L44 58L50 70', 'none', 1.4) + dots([[20, 72], [28, 72], [36, 72]], 2, 'lava') + P.leaf({ x: 44, y: 30, len: 8, rot: -30, fill: 'green' }),
    // seadas: frittella tonda col formaggio dentro e il miele sopra
    seadas: () => P.plate({ x: 30, y: 54, rx: 24, ry: 10 }) + ell(30, 48, 18, 9, 'bread', 1.3) + each(12, (i) => line('M30 39.6v-1.6', 'crust', 1).replace('/>', ` transform="rotate(${i * 30} 30 48) translate(0 0)"/>`))
      + path('M18 46Q24 40 30 46T42 46', 'none', 0) + line('M16 46q6 -4 10 0t10 0t8 0', 'honey', 2.4) + path('M38 50q1 6 -1 9q-2 -3 -1 -9Z', 'honey', .8) + face(30, 50, .7),
    // culurgiones: ravioli a goccia chiusi a spighetta
    culurgiones: () => [[20, 52, -20], [40, 52, 20], [30, 36, 0]].map(([x, y, r]) => g(path('M0 -14C10 -6 10 8 0 12C-10 8 -10 -6 0 -14Z', 'pasta', 1.2) + each(5, (i) => line(`M-2 ${-10 + i * 4.4}l2 1.6l2 -1.6`, 'crust', .9)), `translate(${x} ${y}) rotate(${r})`)).join('') + P.leaf({ x: 44, y: 66, len: 7, rot: -20, fill: 'basil' }),
    // launeddas: lo strumento a tre canne
    launeddas: () => [[22, 14, 62, 5], [30, 22, 66, 4.2], [37, 26, 58, 3.4]].map(([x, t, b, w]) => rect(x - w / 2, t, w, b - t, 'bread', 1.1, 1.4) + each(4, (i) => circ(x, b - 6 - i * 5, .9, 'ink', 0)) + line(`M${x - w / 2} ${t + 6}h${w}`, 'crust', 1)).join('')
      + line('M20 36Q28 30 39 34', 'red', 1.6) + each(3, (i) => P.sparkle(46, 18 + i * 10, 2)),
    // mirto: liquore viola scuro e rametto con le bacche
    mirto: () => P.bottle({ x: 22, base: 70, h: 52, w: 16, fill: 'purple', label: 'cream', cap: 'black' }) + line('M38 64L50 24', 'wood-2', 1.4)
      + each(4, (i) => P.leaf({ x: 40 + i * 2.6, y: 56 - i * 9, len: 7, rot: i % 2 ? -30 : 200, fill: 'green' })) + dots([[44, 62], [48, 58], [46, 54]], 2.4, 'night'),
    // coltello pattadese: lama a foglia di mirto e manico di corno
    pattadese: () => g(path('M0 0C8 -2 26 -2 34 -6C30 2 14 6 0 6Z', 'smoke', 1.3) + line('M4 2H28', 'shine', 1) + rect(-26, -1, 26, 8, 'cream-2', 1.3, 3) + line('M-22 1v4M-6 1v4', 'gold', 1.6), 'translate(30 44) rotate(-30)'),
    // corallo rosso di Alghero
    corallo: () => P.sea({ y: 64, fill: 'sea-2', foam: false }) + line('M30 66V40M30 52L20 40M20 40L18 28M20 40L12 34M30 46L40 34M40 34L44 24M40 34L48 34M30 40L28 24M28 24L34 16', 'red', 4)
      + dots([[18, 27], [12, 34], [44, 23], [48, 34], [34, 15], [28, 23]], 2.2, 'red') + face(30, 56, .7).replace(/var\(--th-ink\)/g, 'var(--th-snow)'),
  };
  P.region({
    id: 'it-sardegna', name: 'th_r_sardegna', deck: 'sarde', icons: I,
    names: {
      nuraghe: ['Nuraghe', 'Nuraghe'], 'roccia-elefante': ['Elephant Rock', "Roccia dell'Elefante"], saccargia: ['Saccargia Basilica', 'Basilica di Saccargia'], gennargentu: ['Gennargentu mountains', 'Gennargentu'],
      mamuthones: ['Mamuthones', 'Mamuthones'], fenicottero: ['Pink flamingo', 'Fenicottero rosa'], asinello: ['Asinara white donkey', "Asinello bianco dell'Asinara"],
      carasau: ['Carasau bread', 'Pane carasau'], porceddu: ['Porceddu (roast piglet)', 'Porceddu'], seadas: ['Seadas', 'Seadas'], culurgiones: ['Culurgiones', 'Culurgiones'],
      launeddas: ['Launeddas', 'Launeddas'], mirto: ['Myrtle liqueur', 'Mirto'], pattadese: ['Pattada knife', 'Coltello pattadese'], corallo: ['Alghero coral', 'Corallo di Alghero'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
