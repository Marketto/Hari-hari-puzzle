/* Tema "Lombardia": mazzo lombarde (anche bergamasche e bresciane). Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * duomo-milano, castello-sforzesco, torrazzo, lago-como · madonnina, violino, risotto · panettone, cotoletta, polenta, gorgonzola
 * · tram, stelvio, risaia, torrone. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // Duomo di Milano: facciata bianca a capanna con tante guglie
    'duomo-milano': () => path('M6 68V40L30 26L54 40V68Z', 'marble', 1.3) + each(7, (i) => { const x = 8 + i * 7.3, top = 40 - (3 - Math.abs(i - 3)) * 4.6; return rect(x - 1.4, top - 8, 2.8, 8 + (68 - top) * 0, 'marble', .9) + path(`M${x - 1.4} ${top - 8}L${x} ${top - 14}L${x + 1.4} ${top - 8}Z`, 'marble', .8); })
      + P.tower({ x: 30, base: 26, w: 3, h: 10, fill: 'marble', top: 'spire', topFill: 'marble', windows: 0 }) + circ(30, 4.4, 1.6, 'gold', .7)
      + each(5, (i) => path(`M${12 + i * 8} 68V58a2.6 2.6 0 0 1 5.2 0V68Z`, 'wood-2', .8)) + P.windows(12, 44, 36, 8, 5, 1, { ww: 3, wh: 6, fill: 'sky' }),
    // Castello Sforzesco: la torre del Filarete al centro dei muri di mattoni
    'castello-sforzesco': () => rect(4, 46, 52, 22, 'brick', 1.3) + P.merlons(4, 46, 52, 9, 'brick', 'swallow') + P.tower({ x: 30, base: 52, w: 14, h: 26, fill: 'brick', top: 'flat', windows: 0 })
      + rect(25, 18, 10, 8, 'brick', 1.1) + rect(27, 12, 6, 6, 'brick', 1) + path('M26 12L30 6L34 12Z', 'copper', 1) + circ(30, 34, 3.6, 'snow', 1) + line('M30 34v-2.4M30 34h2', 'ink', .8)
      + path('M25 68V58a5 5 0 0 1 10 0V68Z', 'wood-2', 1),
    // Torrazzo di Cremona: il campanile di mattoni più alto d'Italia con la ghirlanda in cima
    torrazzo: () => P.ground(70, 'grass') + P.tower({ x: 30, base: 70, w: 14, h: 46, fill: 'brick', top: 'flat', windows: 3, belfry: true }) + rect(25, 14, 10, 10, 'marble', 1.1) + P.arches(25, 15, 10, 7, 2, { fill: 'marble', sw: 0 })
      + path('M24 14L30 4L36 14Z', 'marble', 1.1) + circ(30, 36, 3.6, 'snow', 1),
    // lago di Como: villa, montagne e la barchetta
    'lago-como': () => P.mountain({ pts: [[4, 50], [16, 26], [30, 36], [42, 20], [56, 50]], fill: 'green-2' }) + P.sea({ y: 52, fill: 'lagoon', foam: false })
      + rect(6, 40, 16, 12, 'cream', 1.1) + path('M5 40L14 34L23 40Z', 'roof', 1) + P.windows(8, 43, 12, 3, 3, 1, { ww: 2.2, wh: 3 }) + P.tree({ x: 26, base: 52, h: 14, kind: 'cypress' }) + P.boat({ x: 40, y: 64, w: 18, fill: 'wood' }) + P.waves(70, 10, 50, 'snow', .9),
    // la Madonnina dorata in cima al Duomo
    madonnina: () => path('M24 72L28 30H32L36 72Z', 'marble', 1.1) + path('M22 30L30 6L38 30', 'none', 0) + path('M24 30C24 20 28 18 30 18C32 18 36 20 36 30L34 50H26Z', 'gold', 1.3)
      + circ(30, 14, 4, 'gold', 1.2) + line('M34 22L44 8', 'gold', 1.6) + path('M42 6l3 4 2 -5Z', 'gold', .8) + each(6, (i) => line('M30 14v-8', 'gold', .9).replace('/>', ` transform="rotate(${-50 + i * 20} 30 14)"/>`)) + P.sparkle(14, 20, 3) + P.sparkle(46, 40, 2.4),
    // violino di Cremona (Stradivari)
    violino: () => g(path('M0 -26C7 -26 9 -20 7 -14C5 -10 6 -6 9 -2C13 4 12 18 0 20C-12 18 -13 4 -9 -2C-6 -6 -5 -10 -7 -14C-9 -20 -7 -26 0 -26Z', 'saffron', 1.3)
      + rect(-1.6, -44, 3.2, 20, 'black', 1) + circ(0, -46, 2.4, 'black', 1) + line('M-1 -42V14M1 -42V14', 'cream', .5) + path('M-4 -4q-2 4 0 8M4 -4q2 4 0 8', 'none', 1) + rect(-3.4, 6, 6.8, 2, 'black', .6), 'translate(26 46) rotate(-14)')
      + line('M36 14L52 66', 'wood', 1.4) + line('M38 14L54 66', 'cream', .6),
    // risotto alla milanese con lo zafferano
    risotto: () => P.plate({ x: 30, y: 54, rx: 24, ry: 10 }) + path('M12 52C12 42 48 42 48 52C44 56 16 56 12 52Z', 'saffron', 1.1) + dots([[16, 50], [22, 47], [28, 50], [34, 47], [40, 50], [26, 45], [36, 52]], 1.1, 'yellow')
      + line('M24 46l2 -4M32 46l1 -3', 'chili', 1) + face(30, 50, .7),
    // panettone: alto, con l'uvetta e la cupola dorata
    panettone: () => path('M14 40V66H46V40Z', 'honey', 1.3) + path('M12 42C10 26 50 26 48 42C42 46 18 46 12 42Z', 'crust', 1.3) + line('M24 32l12 6M36 32l-12 6', 'choco', 1.6)
      + dots([[18, 52], [26, 58], [36, 50], [42, 60], [22, 62]], 1.4, 'choco') + line('M14 46H46', 'wood-2', 1) + path('M14 40V66H46V40', 'none', 1.3) + face(30, 54, .7),
    // cotoletta alla milanese con l'osso e il limone
    cotoletta: () => P.plate({ x: 30, y: 54, rx: 24, ry: 10 }) + path('M12 50C10 38 30 34 42 40C48 44 46 54 36 56C26 58 14 58 12 50Z', 'crust', 1.3) + rect(42, 42, 12, 4, 'snow', 1, 2)
      + dots([[18, 46], [26, 42], [34, 46], [22, 52], [32, 52]], .9, 'gold-2') + path('M38 56L48 50L46 58Z', 'yellow', 1) + face(26, 48, .7),
    // polenta sul tagliere col filo per tagliarla
    polenta: () => rect(6, 50, 48, 16, 'wood', 1.2, 4) + path('M12 54C10 36 50 36 48 54C40 58 20 58 12 54Z', 'cheese', 1.3) + line('M8 40L52 46', 'ink', .8)
      + line('M18 44q2 -3 4 -2', 'shine', 1.6) + face(30, 48, .8),
    // gorgonzola: spicchio venato di blu
    gorgonzola: () => path('M6 54L44 26L54 54Z', 'cream', 1.3) + path('M6 54L54 54V62L6 62Z', 'cream-2', 1.2) + line('M18 48q6 -4 4 -10M30 50q8 -6 6 -14M42 50q4 -4 4 -10M28 40l6 -4', 'teal', 1.6)
      + dots([[24, 44], [40, 44], [34, 48]], 1.2, 'teal') + face(30, 56, .6),
    // il tram di Milano (la "carrelli" arancione)
    tram: () => line('M4 70H56', 'grey-2', 1.6) + rect(8, 30, 44, 34, 'saffron', 1.3, 4) + rect(8, 54, 44, 4, 'cream', 0) + line('M30 30L36 18M30 30l-6 -12M20 18h20', 'ink', 1)
      + P.windows(12, 34, 36, 4, 5, 1, { ww: 5, wh: 9, fill: 'sky' }) + circ(16, 66, 3.4, 'black', 1) + circ(44, 66, 3.4, 'black', 1) + rect(26, 46, 8, 18, 'wood', 1) + rect(8, 30, 44, 34, 'none', 1.3, 4),
    // passo dello Stelvio: i tornanti verso la cima
    stelvio: () => P.mountain({ pts: [[4, 70], [20, 30], [30, 20], [40, 30], [56, 70]], fill: 'mount', snow: 32 })
      + line('M30 70L22 64L38 58L22 52L36 46L26 40L32 36', 'sand', 2.2) + line('M30 70L22 64L38 58L22 52L36 46L26 40L32 36', 'grey-2', .6),
    // risaia della Lomellina con l'airone
    risaia: () => rect(4, 48, 52, 24, 'lagoon', 1.1) + each(6, (i) => line(`M${8 + i * 8} 70V60M${10 + i * 8} 66V56`, 'green', 1.6))
      + line('M22 40V52M22 40l-3 12', 'grey-2', 1) + ell(26, 36, 7, 5, 'snow', 1.2) + path('M20 34C16 30 16 22 22 20L30 18L24 22C20 24 22 30 24 32Z', 'snow', 1.1) + path('M30 18L38 20L30 21Z', 'yellow', .8) + circ(25, 20.6, .8, 'ink', 0),
    // torrone di Cremona con mandorle
    torrone: () => path('M8 40L40 32L52 38L20 46Z', 'snow', 1.3) + path('M8 40V52L20 58V46Z', 'cream', 1.2) + path('M20 46V58L52 50V38Z', 'cream-2', 1.2)
      + [[16, 40], [26, 38], [36, 36], [44, 38], [30, 42]].map(([x, y]) => ell(x, y, 2.4, 1.4, 'crust', .7)).join('') + rect(26, 48, 18, 6, 'red', 0) + face(34, 50, .6).replace(/var\(--th-ink\)/g, 'var(--th-snow)'),
  };
  P.region({
    id: 'it-lombardia', name: 'th_r_lombardia', deck: 'lombarde', icons: I,
    names: {
      'duomo-milano': ['Milan Cathedral', 'Duomo di Milano'], 'castello-sforzesco': ['Sforza Castle', 'Castello Sforzesco'], torrazzo: ['Torrazzo of Cremona', 'Torrazzo di Cremona'], 'lago-como': ['Lake Como', 'Lago di Como'],
      madonnina: ['Madonnina', 'Madonnina'], violino: ['Cremona violin', 'Violino di Cremona'], risotto: ['Milanese risotto', 'Risotto alla milanese'], panettone: ['Panettone', 'Panettone'],
      cotoletta: ['Milanese cutlet', 'Cotoletta alla milanese'], polenta: ['Polenta', 'Polenta'], gorgonzola: ['Gorgonzola', 'Gorgonzola'], tram: ['Milan tram', 'Tram di Milano'],
      stelvio: ['Stelvio Pass', 'Passo dello Stelvio'], risaia: ['Rice paddy with heron', 'Risaia con airone'], torrone: ['Cremona nougat', 'Torrone di Cremona'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
