/* Tema "Trentino-Alto Adige": mazzo trentine (per l'Alto Adige anche salisburghesi, in `alt`). Icone (ordine = Mahjong):
 * buonconsiglio, santa-maddalena, lago-braies, maso · enrosadira, mela, stella-alpina · canederli, strudel, speck, krapfen
 * · marmotta, funivia, mercatino, castagne. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // castello del Buonconsiglio di Trento: la torre tonda e il palazzo
    buonconsiglio: () => rect(8, 34, 38, 34, 'stone', 1.2) + P.merlons(8, 34, 38, 7, 'stone', 'swallow') + P.windows(12, 40, 30, 16, 5, 2, { ww: 3, wh: 4.4 })
      + rect(40, 18, 14, 50, 'stone-2', 1.2) + P.merlons(40, 18, 14, 3, 'stone-2', 'swallow') + P.windows(45.6, 24, 3, 30, 1, 4, { ww: 2.6, wh: 4 }) + P.ground(70, 'grass'),
    // chiesetta di Santa Maddalena in Val di Funes, davanti alle Odle
    'santa-maddalena': () => P.mountain({ pts: [[4, 50], [10, 22], [14, 30], [20, 16], [26, 28], [32, 14], [38, 28], [44, 18], [50, 30], [56, 50]], fill: 'rock', snow: 26 })
      + P.hills({ y: 50, fill: 'grass', fill2: 'leaf' }) + rect(24, 50, 12, 8, 'snow', 1) + path('M23 50L30 45L37 50Z', 'roof', 1) + P.tower({ x: 38, base: 58, w: 4, h: 14, fill: 'snow', top: 'spire', topFill: 'roof', windows: 0 }),
    // lago di Braies con la casetta delle barche
    'lago-braies': () => P.mountain({ pts: [[4, 50], [16, 18], [26, 30], [36, 12], [56, 50]], fill: 'rock', snow: 24 }) + rect(4, 48, 52, 26, 'teal', 1.1)
      + P.waves(58, 10, 50, 'lagoon', 1) + rect(10, 42, 14, 8, 'wood', 1.1) + path('M8 42L17 36L26 42Z', 'roof', 1) + line('M10 50V54M24 50V54', 'wood-2', 1.2) + P.boat({ x: 40, y: 64, w: 14, fill: 'wood' }),
    // maso: la casa di montagna col balcone fiorito di gerani
    maso: () => rect(10, 34, 40, 34, 'snow', 1.3) + rect(10, 22, 40, 14, 'wood', 1.2) + path('M4 26L30 8L56 26Z', 'wood-2', 1.3) + rect(12, 42, 36, 4, 'wood', 1)
      + each(8, (i) => circ(14 + i * 4.6, 41, 1.8, 'red', .6)) + P.windows(16, 50, 28, 6, 3, 1, { ww: 5, wh: 7 }) + rect(26, 58, 8, 10, 'wood', 1) + P.ground(70, 'grass'),
    // enrosadira: le Dolomiti che al tramonto diventano rosa (Catinaccio)
    enrosadira: () => P.sun(46, 16, 5) + P.mountain({ pts: [[4, 66], [10, 30], [16, 38], [22, 20], [28, 34], [34, 16], [40, 32], [46, 26], [52, 40], [56, 66]], fill: 'pinkstone' })
      + line('M22 20l1 16M34 16l1 18M46 26v12', 'terracotta', 1.2) + P.hills({ y: 62, fill: 'grass', fill2: 'leaf' }) + face(32, 44, .8),
    // mela della Val di Non
    mela: () => P.fruit({ x: 30, y: 44, r: 20, fill: 'red', kind: 'apple', leaf: true }) + line('M20 34q-3 6 -1 12', 'shine', 2) + face(30, 48, 1),
    // stella alpina (edelweiss)
    'stella-alpina': () => line('M30 46V72', 'green-2', 2) + P.leaf({ x: 30, y: 64, len: 10, rot: -150, fill: 'olive' }) + P.leaf({ x: 30, y: 60, len: 10, rot: -30, fill: 'olive' })
      + each(8, (i) => path('M30 34C27 26 28 16 30 12C32 16 33 26 30 34Z', 'snow', 1).replace('/>', ` transform="rotate(${i * 45} 30 34)"/>`)) + circ(30, 34, 5, 'yellow', 1) + dots([[28, 33], [32, 33], [30, 36]], .9, 'gold-2'),
    // canederli (knödel) in brodo
    canederli: () => P.bowl({ x: 30, y: 46, w: 42, h: 20, fill: 'snow', band: 'red', food: 'honey' }) + [[22, 42], [36, 41]].map(([x, y]) => circ(x, y, 7.6, 'bread', 1.2) + dots([[x - 3, y - 2], [x + 2, y + 2], [x + 3, y - 3]], 1, 'ham')).join('')
      + dots([[30, 46], [16, 46], [44, 46]], .9, 'basil') + face(22, 42, .5) + face(36, 41, .5) + P.steam(30, 28),
    // strudel di mele con lo zucchero a velo
    strudel: () => path('M6 50C6 36 50 34 54 46L50 60C40 62 14 62 8 58Z', 'crust', 1.3) + path('M50 46C54 46 56 54 50 60C46 56 46 50 50 46Z', 'cream', 1.1) + line('M50 50q2 2 0 6M48 52l2 2', 'honey', 1)
      + each(4, (i) => line(`M${14 + i * 9} 42l6 10`, 'honey', 1.2)) + dots([[12, 44], [22, 40], [32, 40], [42, 42], [26, 44]], .9, 'snow') + face(26, 50, .7),
    // speck dell'Alto Adige sul tagliere
    speck: () => rect(6, 50, 48, 16, 'wood', 1.2, 4) + path('M10 30H40L44 50H14Z', 'meat', 1.3) + path('M10 30H40L41 34H11Z', 'black', 0) + line('M12 40H42M13 45H43', 'snow', 1.2)
      + [[44, 34], [48, 42]].map(([x, y]) => ell(x, y, 5, 3, 'ham', 1)).join('') + path('M10 30H40L44 50H14Z', 'none', 1.3) + face(27, 40, .6),
    // krapfen con la marmellata
    krapfen: () => path('M8 48C8 32 52 32 52 48C52 60 8 60 8 48Z', 'honey', 1.3) + path('M8 46C14 50 46 50 52 46', 'cream', 2.4) + path('M48 46C54 44 56 50 52 52Z', 'red', 1)
      + dots([[16, 38], [24, 36], [34, 36], [42, 38], [30, 40]], .9, 'snow') + face(28, 50, .7),
    // marmotta in piedi davanti alla tana
    marmotta: () => P.mountain({ pts: [[4, 70], [14, 58], [26, 64], [40, 54], [56, 70]], fill: 'rock' }) + path('M18 66C14 46 20 30 30 30C40 30 46 46 42 66Z', 'tan', 1.3) + path('M24 66C22 54 26 46 30 46C34 46 38 54 36 66Z', 'cream', 0)
      + circ(22, 32, 3, 'tan', 1) + circ(38, 32, 3, 'tan', 1) + face(30, 40, .9) + ell(30, 46, 3, 2, 'cream', .8) + line('M24 50q-4 2 -4 6M36 50q4 2 4 6', 'wood-2', 1.4),
    // funivia sulle montagne
    funivia: () => P.mountain({ pts: [[4, 70], [20, 44], [32, 54], [46, 30], [56, 70]], fill: 'leaf' }) + line('M4 20L56 36', 'grey-2', 1.2) + line('M30 28v6', 'grey-2', 1.2)
      + rect(22, 34, 16, 14, 'red', 1.2, 2) + P.windows(24, 36, 12, 3, 2, 1, { ww: 5, wh: 5, fill: 'sky' }) + P.cloud(14, 14, .7),
    // mercatino di Natale: la casetta di legno con l'abete e le stelle
    mercatino: () => rect(4, 8, 52, 66, 'night', 1.1) + rect(10, 42, 30, 24, 'wood', 1.2) + path('M6 44L25 30L44 44Z', 'snow', 1.2) + rect(14, 48, 22, 8, 'yellow', 1) + dots([[17, 52], [22, 52], [27, 52], [32, 52]], 1.2, 'red')
      + P.tree({ x: 48, base: 66, h: 26, kind: 'fir' }) + P.sparkle(48, 38, 2.6) + each(5, (i) => circ(10 + i * 9, 18 + (i % 2) * 6, 1, 'snow', 0)),
    // caldarroste del Törggelen nella padella bucata
    castagne: () => rect(36, 48, 22, 4, 'wood', 1, 1.4) + path('M6 46H38C38 58 30 62 22 62C14 62 6 58 6 46Z', 'black', 1.3) + dots([[12, 52], [20, 56], [28, 52]], .9, 'grey-2')
      + [[14, 42], [24, 40], [32, 43], [20, 34]].map(([x, y]) => path(`M${x - 5} ${y + 2}C${x - 5} ${y - 4} ${x} ${y - 7} ${x} ${y - 7}C${x} ${y - 7} ${x + 5} ${y - 4} ${x + 5} ${y + 2}Z`, 'wood', 1.1) + path(`M${x - 5} ${y + 2}H${x + 5}L${x + 4} ${y + 4}H${x - 4}Z`, 'cream-2', .8)).join('') + P.steam(22, 26),
  };
  P.region({
    id: 'it-trentino', name: 'th_r_trentino', deck: 'trentine', icons: I,
    names: {
      buonconsiglio: ['Buonconsiglio Castle', 'Castello del Buonconsiglio'], 'santa-maddalena': ['Santa Maddalena, Val di Funes', 'Santa Maddalena in Val di Funes'], 'lago-braies': ['Lake Braies', 'Lago di Braies'],
      maso: ['Mountain farmhouse', 'Maso'], enrosadira: ['Pink Dolomites at sunset', 'Enrosadira'], mela: ['Val di Non apple', 'Mela della Val di Non'], 'stella-alpina': ['Edelweiss', 'Stella alpina'],
      canederli: ['Canederli dumplings', 'Canederli'], strudel: ['Apple strudel', 'Strudel di mele'], speck: ['Speck', 'Speck'], krapfen: ['Krapfen', 'Krapfen'],
      marmotta: ['Marmot', 'Marmotta'], funivia: ['Cable car', 'Funivia'], mercatino: ['Christmas market', 'Mercatino di Natale'], castagne: ['Roast chestnuts', 'Caldarroste'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
