/* Tema "Umbria": mazzo piacentine. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * assisi, duomo-orvieto, fontana-maggiore, marmore · ceri, trasimeno, tartufo-nero · torta-testo, lenticchie, sagrantino, norcia
 * · fioritura, ceramica-deruta, uccellini, sassofono. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // basilica di San Francesco ad Assisi sugli archi del sacro convento
    assisi: () => path('M4 70L10 52H56V70Z', 'grass', 1.1) + rect(10, 46, 46, 14, 'pinkstone', 1.2) + P.arches(10, 48, 46, 10, 9, { fill: 'pinkstone', sw: 0 })
      + P.facade({ x: 20, base: 46, w: 18, h: 18, fill: 'pinkstone', gable: 'triangle', gh: 8, rose: true, trim: '' }) + P.tower({ x: 36, base: 46, w: 7, h: 26, fill: 'pinkstone', top: 'pyramid', topFill: 'roof', windows: 1, belfry: true }),
    // Duomo di Orvieto: facciata a punte con i mosaici d'oro e le fasce
    'duomo-orvieto': () => path('M6 68V28L14 14L22 28L30 8L38 28L46 14L54 28V68Z', 'marble', 1.3) + path('M26 30L30 16L34 30Z', 'gold', 1) + path('M10 30L14 20L18 30ZM42 30L46 20L50 30Z', 'gold', 1)
      + circ(30, 38, 6, 'sky', 1.1) + circ(30, 38, 2.6, 'gold', .7) + each(3, (i) => path(`M${12 + i * 13} 68V56a5 5 0 0 1 10 0V68Z`, 'wood-2', 1)) + each(4, (i) => rect(6, 46 + i * 2.6, 48, 1.2, 'stone-2', 0)),
    // Fontana Maggiore di Perugia: vasche sovrapposte a pannelli
    'fontana-maggiore': () => path('M6 60H54L50 70H10Z', 'pinkstone', 1.2) + each(7, (i) => rect(8 + i * 6.4, 54, 5, 6, 'marble', .7)) + path('M4 54H56L54 50H6Z', 'pinkstone', 1.1)
      + path('M14 50H46L42 40H18Z', 'marble', 1.1) + rect(26, 28, 8, 12, 'gold-2', 1) + path('M22 28H38L36 24H24Z', 'gold', 1) + line('M30 24V18', 'gold-2', 1.6) + line('M26 32q-6 4 -8 8M34 32q6 4 8 8', 'sky', 1.4),
    // cascata delle Marmore
    marmore: () => path('M4 8H56V74H4Z', 'green-2', 1.1) + path('M20 8H38L42 40L36 74H22L18 40Z', 'sky', 1.2) + each(4, (i) => line(`M${22 + i * 4} 10V70`, 'snow', 1.2))
      + path('M14 66Q30 58 46 66V74H14Z', 'snow', 1) + P.tree({ x: 10, base: 40, h: 14, kind: 'round' }) + P.tree({ x: 50, base: 46, h: 14, kind: 'round' }) + face(30, 40, .7),
    // Ceri di Gubbio: i tre ceri di legno coi santi in cima
    ceri: () => [[16, 'yellow'], [30, 'sky'], [44, 'snow']].map(([x, c]) => path(`M${x - 4} 70V40L${x - 6} 30H${x + 6}L${x + 4} 40V70Z`, c, 1.2) + line(`M${x - 4} 50h8M${x - 4} 60h8`, 'red', 1.2)
      + circ(x, 24, 3, 'skin', .9) + path(`M${x - 3} 30C${x - 3} 26 ${x + 3} 26 ${x + 3} 30Z`, 'red', .9)).join('') + rect(8, 68, 44, 4, 'wood', 1),
    // lago Trasimeno con l'isola Maggiore
    trasimeno: () => P.hills({ y: 30, fill: 'grass', fill2: 'leaf' }).replace('V75H4Z', 'V75H4Z') + rect(4, 44, 52, 30, 'sea', 1.1) + path('M20 52Q30 44 40 52Z', 'green', 1.1) + P.tree({ x: 30, base: 50, h: 8, kind: 'cypress' }) + P.boat({ x: 44, y: 64, w: 12, sail: 'snow', fill: 'wood' }),
    // tartufo nero di Norcia
    'tartufo-nero': () => path('M12 50C8 36 20 26 30 30C40 26 52 38 46 52C42 62 16 62 12 50Z', 'black', 1.4) + dots([[18, 44], [26, 38], [34, 36], [40, 46], [30, 52], [22, 54]], 1.6, 'grey-2')
      + face(30, 46, .8).replace(/var\(--th-ink\)/g, 'var(--th-snow)') + P.leaf({ x: 40, y: 26, len: 10, rot: -40, fill: 'green' }),
    // torta al testo farcita
    'torta-testo': () => path('M6 54A24 10 0 0 1 54 54Z', 'bread', 1.3) + path('M10 50H50L48 56H12Z', 'basil', 1) + path('M10 47H50L49 51H11Z', 'ham', 1) + path('M6 44A24 10 0 0 1 54 44H6Z', 'bread', 1.3)
      + dots([[18, 40], [30, 38], [42, 40]], 1.4, 'crust') + face(30, 48, .6),
    // lenticchie di Castelluccio nella ciotola
    lenticchie: () => P.bowl({ x: 30, y: 44, w: 40, h: 20, fill: 'terracotta', band: 'cream', food: 'wood' }) + each(10, (i) => ell(14 + i * 3.4, 44 + ((i * 7) % 3) - 1, 1.6, 1, 'wood-2', 0))
      + each(5, (i) => ell(20 + i * 6, 62 + (i % 2) * 2, 2, 1.3, 'wood', .6)),
    // Sagrantino di Montefalco
    sagrantino: () => P.bottle({ x: 22, base: 70, h: 54, w: 16, fill: 'wine', label: 'cream', cap: 'black' }) + P.grapes({ x: 44, y: 46, r: 3.8, fill: 'night' }),
    // norcineria: il prosciutto di Norcia e il salame
    norcia: () => path('M14 18C24 16 44 32 46 46C48 60 38 68 26 68C12 68 8 56 10 44C12 32 10 24 14 18Z', 'crust', 1.4) + path('M14 50C14 40 38 40 40 50C40 62 16 64 14 50Z', 'ham', 1.2) + line('M16 52C20 46 34 46 38 52', 'snow', 1.6)
      + P.salami({ x: 46, y: 62, w: 18, h: 9, fill: 'meat', rot: -60, slice: false }) + face(28, 32, .7),
    // fioritura di Castelluccio: campi a strisce colorate sotto il monte
    fioritura: () => P.mountain({ pts: [[4, 40], [20, 18], [32, 26], [44, 14], [56, 40]], fill: 'leaf' }) + [['yellow', 40], ['red', 46], ['purple', 52], ['snow', 58], ['yellow', 64], ['red', 70]].map(([c, y]) => path(`M4 ${y}Q30 ${y - 3} 56 ${y}V${y + 6}Q30 ${y + 3} 4 ${y + 6}Z`, c, .9)).join('')
      + rect(26, 30, 8, 6, 'stone', 1) + path('M25 30L30 26L35 30Z', 'roof', .9),
    // ceramica di Deruta: piatto decorato a racemi
    'ceramica-deruta': () => circ(30, 42, 22, 'snow', 1.3) + circ(30, 42, 22, 'none', 0) + each(8, (i) => path('M30 22C34 26 34 30 30 32C26 30 26 26 30 22Z', i % 2 ? 'blue' : 'saffron', .8).replace('/>', ` transform="rotate(${i * 45} 30 42)"/>`))
      + circ(30, 42, 9, 'blue', 1) + P.flower({ x: 30, y: 42, r: 6, petals: 6, fill: 'yellow', center: 'red' }),
    // uccellini: la predica di San Francesco
    uccellini: () => line('M6 56Q30 46 54 58', 'wood', 2.4) + P.leaf({ x: 12, y: 54, len: 8, rot: -60 }) + P.leaf({ x: 46, y: 54, len: 8, rot: -120 })
      + [[18, 44, 'sky'], [32, 42, 'yellow'], [44, 46, 'pink']].map(([x, y, c], i) => P.bird({ x, y, k: .8, fill: c, dir: i === 2 ? -1 : 1 })).join('') + P.sparkle(30, 18, 3),
    // Umbria Jazz: il sassofono d'oro
    sassofono: () => path('M34 8L38 10L38 46C38 58 30 66 22 64C14 62 12 54 16 50L20 52C18 56 20 58 24 58C28 58 32 52 32 46V14Z', 'gold', 1.3) + path('M16 50C10 48 8 56 12 60C16 64 24 66 28 62', 'none', 0)
      + ell(17, 52, 6, 4, 'gold-2', 1.2, -30) + each(5, (i) => circ(35, 20 + i * 6, 1.6, 'gold-2', .8)) + line('M34 8l-6 -4', 'black', 2) + each(3, (i) => P.sparkle(46, 22 + i * 12, 2.4, 'pink')),
  };
  P.region({
    id: 'it-umbria', name: 'th_r_umbria', deck: 'piacentine', icons: I,
    names: {
      assisi: ['Basilica of St Francis, Assisi', 'Basilica di San Francesco ad Assisi'], 'duomo-orvieto': ['Orvieto Cathedral', 'Duomo di Orvieto'], 'fontana-maggiore': ['Fontana Maggiore', 'Fontana Maggiore'],
      marmore: ['Marmore Falls', 'Cascata delle Marmore'], ceri: ['Ceri of Gubbio', 'Ceri di Gubbio'], trasimeno: ['Lake Trasimeno', 'Lago Trasimeno'], 'tartufo-nero': ['Black truffle', 'Tartufo nero'],
      'torta-testo': ['Torta al testo', 'Torta al testo'], lenticchie: ['Castelluccio lentils', 'Lenticchie di Castelluccio'], sagrantino: ['Sagrantino wine', 'Sagrantino di Montefalco'], norcia: ['Norcia cured meats', 'Norcineria'],
      fioritura: ['Castelluccio in bloom', 'Fioritura di Castelluccio'], 'ceramica-deruta': ['Deruta pottery', 'Ceramica di Deruta'], uccellini: ['Little birds of St Francis', 'Uccellini di San Francesco'], sassofono: ['Umbria Jazz saxophone', 'Sassofono di Umbria Jazz'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
