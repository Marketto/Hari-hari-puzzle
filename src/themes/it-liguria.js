/* Tema "Liguria": mazzo genovesi. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * lanterna, cinque-terre, san-fruttuoso, cristo-abissi · basilico, gozzo, acciughe · pesto, focaccia, farinata, pandolce
 * · olive, balena, terrazze, fiori-sanremo. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // la Lanterna di Genova: torre a due tronchi quadrati sullo scoglio
    lanterna: () => P.sea({ y: 62, fill: 'sea' }) + path('M14 64L18 56H42L46 64Z', 'rock', 1.1) + rect(22, 34, 16, 22, 'marble', 1.2) + rect(20, 32, 20, 3, 'stone-2', 1)
      + rect(24, 14, 12, 18, 'marble', 1.2) + rect(22, 12, 16, 2.6, 'stone-2', 1) + rect(26, 6, 8, 6, 'yellow', 1) + path('M25 6L30 2L35 6Z', 'red', .9)
      + line('M22 8l-10 -4M38 8l10 -4', 'gold', 1.4) + P.windows(28, 18, 4, 30, 1, 4, { ww: 2.4, wh: 3 }),
    // Cinque Terre: case colorate a picco sul mare (Manarola)
    'cinque-terre': () => path('M4 70V40L56 26V70Z', 'olive', 1.1) + P.houses({ x: 8, base: 62, w: 44, n: 5, h: [16, 22, 26, 20, 28], colors: ['yellow', 'pink', 'orange', 'sky', 'terracotta'] })
      + P.sea({ y: 64, fill: 'sea' }) + P.boat({ x: 14, y: 70, w: 10, fill: 'red' }),
    // abbazia di San Fruttuoso nella baia, tra gli alberi
    'san-fruttuoso': () => P.mountain({ pts: [[4, 56], [8, 24], [30, 14], [52, 24], [56, 56]], fill: 'cypress' }) + P.sea({ y: 60, fill: 'lagoon' })
      + rect(14, 40, 32, 20, 'stone', 1.2) + P.arches(14, 50, 32, 10, 4, { fill: 'stone', sw: 1 }) + P.tower({ x: 30, base: 40, w: 8, h: 12, fill: 'stone', top: 'cone', topFill: 'grey', windows: 0 }) + path('M14 40L30 34L46 40Z', 'roof', 1),
    // Cristo degli Abissi: statua sul fondo del mare, coi pesci
    'cristo-abissi': () => rect(4, 8, 52, 66, 'sea-2', 1.1) + each(4, (i) => line(`M${8 + i * 14} 12l4 6`, 'sky', 1.4)) + path('M24 70L26 34H34L36 70Z', 'teal', 1.2) + path('M27 36L18 18L21 16L29 32ZM33 36L42 18L39 16L31 32Z', 'teal', 1.1)
      + circ(30, 28, 4.4, 'teal', 1.1) + P.fish({ x: 14, y: 50, len: 12, fill: 'yellow' }) + P.fish({ x: 46, y: 40, len: 12, fill: 'orange', dir: -1 }) + dots([[44, 24], [46, 20], [43, 16]], 1, 'ice'),
    // basilico genovese in vaso
    basilico: () => path('M18 50H42L38 70H22Z', 'terracotta', 1.3) + rect(16, 46, 28, 6, 'terracotta', 1.2, 1.4)
      + [[30, 22, 0], [20, 30, -40], [40, 30, 40], [24, 40, -70], [36, 40, 70], [30, 34, 0]].map(([x, y, r]) => ell(x, y, 6, 8.6, 'basil', 1.1, r) + line(`M${x} ${y - 6}v10`, 'green-2', .7).replace('/>', ` transform="rotate(${r} ${x} ${y})"/>`)).join('') + face(30, 60, .7),
    // gozzo ligure: la barca di legno dei pescatori
    gozzo: () => P.sea({ y: 56, fill: 'sea' }) + path('M6 44H54Q52 58 40 60H18Q8 58 6 44Z', 'snow', 1.3) + path('M6 44H54L53 48H7Z', 'sky', 1) + path('M6 44Q4 38 8 36L10 44M54 44Q56 38 52 36L50 44', 'snow', 1.1)
      + line('M16 52h28', 'red', 1.6) + line('M24 44l-6 -14M36 44l6 -14', 'wood', 1.4) + face(30, 52, .7),
    // acciughe di Monterosso in fila
    acciughe: () => each(4, (i) => P.fish({ x: 30 + (i % 2) * 4, y: 22 + i * 14, len: 34, fill: 'sky', dir: i % 2 ? -1 : 1, k: .9 })) + line('M10 72h40', 'grey', 1),
    // pesto alla genovese nel mortaio di marmo col pestello
    pesto: () => path('M10 44C10 64 50 64 50 44Z', 'marble', 1.3) + ell(30, 44, 20, 5, 'basil', 1.1) + rect(12, 62, 36, 4, 'marble', 1.1, 2)
      + g(rect(-3, -22, 6, 26, 'wood', 1.2, 3), 'translate(40 36) rotate(30)') + P.leaf({ x: 10, y: 34, len: 9, rot: -60, fill: 'basil' }) + dots([[22, 42], [28, 45], [34, 42]], 1, 'cream') + face(30, 54, .8),
    // focaccia genovese con i buchi e l'olio
    focaccia: () => path('M6 40L42 30L54 38L18 50Z', 'bread', 1.3) + path('M6 40V48L18 58V50Z', 'crust', 1.2) + path('M18 50V58L54 46V38Z', 'crust', 1.2)
      + [[14, 41], [22, 38], [30, 36], [38, 34], [20, 44], [28, 42], [36, 40], [44, 38], [26, 46], [34, 44]].map(([x, y]) => ell(x, y, 1.8, 1.1, 'honey', .6)).join('') + face(36, 50, .6),
    // farinata di ceci nel testo di rame
    farinata: () => ell(30, 50, 24, 12, 'copper', 1.3) + ell(30, 47, 21, 10, 'honey', 1.1) + line('M30 47L51 47M30 47L18 38', 'crust', 1.2) + dots([[24, 50], [36, 44], [40, 52], [22, 44]], .8, 'ink') + rect(50, 46, 8, 3, 'copper', 1, 1),
    // pandolce genovese col rametto d'alloro
    pandolce: () => path('M8 52C8 30 52 30 52 52C46 60 14 60 8 52Z', 'crust', 1.4) + path('M22 38L30 46L38 38', 'none', 1.2) + line('M22 38L30 46L38 38M30 46V34', 'gold-2', 1.4)
      + dots([[16, 46], [20, 52], [40, 50], [44, 46], [26, 52], [36, 54]], 1.4, 'choco') + dots([[18, 40], [42, 42]], 1.2, 'red') + line('M30 32V22', 'wood', 1.4) + P.leaf({ x: 30, y: 24, len: 8, rot: -40, fill: 'green' }) + P.leaf({ x: 30, y: 26, len: 8, rot: -140, fill: 'green' }),
    // olive taggiasche col ramo e l'olio
    olive: () => line('M8 22Q30 18 52 30', 'wood', 1.6) + each(5, (i) => P.leaf({ x: 12 + i * 9, y: 21 + i * 1.6, len: 10, rot: i % 2 ? 30 : -40, fill: 'olive' }))
      + [[18, 32], [30, 34], [40, 36]].map(([x, y]) => P.fruit({ x, y, r: 4.4, fill: 'night', kind: 'olive', leaf: false })).join('') + P.bottle({ x: 30, base: 72, h: 28, w: 14, fill: 'olive', label: 'cream', kind: 'wine', cap: 'gold' }),
    // balena del Santuario dei Cetacei
    balena: () => P.sea({ y: 56, fill: 'sea-2' }) + path('M6 46C6 30 30 24 44 34C48 36 50 38 50 42L56 34L54 48L48 46C40 56 10 58 6 46Z', 'blue', 1.4) + path('M10 46C18 52 34 52 44 44', 'sky', 1.2)
      + P.eyes(18, 40, .7) + P.blush(18, 40, .7) + line('M22 30q-2 -8 -6 -10M22 30q2 -8 6 -10', 'sky', 1.6),
    // terrazze di vigneti a picco sul mare, coi muretti a secco
    terrazze: () => P.sea({ y: 60, fill: 'sea' }) + each(5, (i) => path(`M4 ${56 - i * 9}L56 ${46 - i * 9}V${50 - i * 9}L4 ${60 - i * 9}Z`, 'stone-2', 1) + each(5, (j) => circ(10 + j * 10, 52 - i * 9 - j * 2, 2.2, 'leaf', .7))),
    // fiori di Sanremo: il garofano
    'fiori-sanremo': () => line('M30 38V72', 'green', 2) + P.leaf({ x: 30, y: 58, len: 12, rot: -150, fill: 'green' }) + P.leaf({ x: 30, y: 50, len: 12, rot: -30, fill: 'green' })
      + path('M30 38L18 28L22 24L20 18L26 20L30 12L34 20L40 18L38 24L42 28Z', 'red', 1.3) + path('M22 30L30 22L38 30Z', 'pink', .9) + path('M26 38H34L32 42H28Z', 'green', 1),
  };
  P.region({
    id: 'it-liguria', name: 'th_r_liguria', deck: 'genovesi', icons: I,
    names: {
      lanterna: ['Lanterna of Genoa', 'Lanterna di Genova'], 'cinque-terre': ['Cinque Terre', 'Cinque Terre'], 'san-fruttuoso': ['Abbey of San Fruttuoso', 'Abbazia di San Fruttuoso'],
      'cristo-abissi': ['Christ of the Abyss', 'Cristo degli Abissi'], basilico: ['Genoese basil', 'Basilico genovese'], gozzo: ['Gozzo boat', 'Gozzo'], acciughe: ['Anchovies', 'Acciughe'],
      pesto: ['Pesto', 'Pesto alla genovese'], focaccia: ['Focaccia', 'Focaccia genovese'], farinata: ['Farinata', 'Farinata'], pandolce: ['Pandolce', 'Pandolce genovese'],
      olive: ['Taggiasca olives', 'Olive taggiasche'], balena: ['Whale of the Cetacean Sanctuary', 'Balena del Santuario dei Cetacei'], terrazze: ['Terraced vineyards', 'Terrazze di vigneti'], 'fiori-sanremo': ['Sanremo carnation', 'Garofano di Sanremo'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
