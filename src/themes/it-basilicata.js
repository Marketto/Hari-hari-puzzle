/* Tema "Basilicata": mazzo napoletane. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * sassi, cristo-maratea, tavole-palatine, castello-melfi · vulture, pino-loricato, dolomiti-lucane · peperone-crusco, pane-matera, lucanica, aglianico
 * · cuccu, tricarico, volo-angelo, caciocavallo. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // Sassi di Matera: case di tufo scavate nella roccia, una sopra l'altra, col campanile in cima
    sassi: () => path('M4 70V40L56 30V70Z', 'sand', 1.2) + [[6, 58, 10], [16, 60, 9], [26, 56, 10], [38, 58, 9], [47, 56, 9], [10, 46, 9], [20, 48, 10], [31, 44, 9], [41, 46, 10], [24, 36, 8], [34, 34, 9]]
      .map(([x, y, w]) => rect(x, y - 7, w, 8, 'stone', 1) + rect(x + w / 2 - 1.2, y - 4, 2.4, 4, 'navy', 0)).join('')
      + P.tower({ x: 46, base: 36, w: 6, h: 20, fill: 'stone', top: 'pyramid', topFill: 'stone-2', windows: 1 }),
    // Cristo Redentore di Maratea sul monte, sopra il mare
    'cristo-maratea': () => P.sea({ y: 62 }) + path('M4 64L20 46L36 50L56 64Z', 'rock', 1.2) + path('M26 48L28 22H32L34 48Z', 'marble', 1.2)
      + path('M28 26L16 26L16 29L28 30ZM32 26L44 26L44 29L32 30Z', 'marble', 1.1) + circ(30, 18, 4, 'marble', 1.1),
    // Tavole Palatine di Metaponto: colonne doriche del tempio greco senza tetto
    'tavole-palatine': () => P.ground(68, 'grass') + rect(8, 64, 44, 4, 'sand', 1) + each(5, (i) => P.column(12 + i * 9, 64, 30 - (i === 4 ? 6 : 0), 5, 'sand')) + rect(10, 34, 28, 4, 'sand', 1.1),
    // castello di Melfi, torri quadrate di Federico II
    'castello-melfi': () => P.castle({ x: 30, base: 66, w: 40, h: 22, fill: 'stone-2', towers: 3, tw: 10, th: 32 }) + path('M4 70Q30 62 56 70V74H4Z', 'grass', 1),
    // Monte Vulture, vulcano spento coi laghi di Monticchio
    vulture: () => P.volcano({ x: 30, base: 58, w: 50, h: 34, crater: 12, fill: 'leaf', smoke: false, lava: false }) + P.lake({ x: 20, y: 64, rx: 12, ry: 4 }) + P.lake({ x: 42, y: 66, rx: 10, ry: 3.4 })
      + [[14, 50], [44, 48], [30, 40]].map(([x, y]) => P.tree({ x, base: y, h: 10, kind: 'fir' })).join('') + face(30, 50, .8),
    // pino loricato del Pollino, albero a corteccia a scaglie sulle rocce
    'pino-loricato': () => path('M4 70L14 58L28 62L42 54L56 70Z', 'rock', 1.2) + path('M28 64C26 50 22 42 18 34M28 64C30 50 36 42 42 34M28 50L30 30', 'none', 0)
      + line('M28 64C26 50 22 42 16 34M28 52C32 44 38 40 44 36M27 46L30 26', 'grey-2', 3) + [[14, 30], [26, 22], [44, 32], [34, 24]].map(([x, y]) => ell(x, y, 8, 5, 'cypress', 1.1)).join(''),
    // Dolomiti Lucane: guglie di arenaria con il paesino di Pietrapertosa
    'dolomiti-lucane': () => P.mountain({ pts: [[4, 70], [8, 40], [12, 30], [16, 44], [22, 22], [28, 40], [34, 18], [40, 38], [46, 26], [52, 44], [56, 70]], fill: 'stone-2' })
      + [[18, 58], [26, 56], [34, 58]].map(([x, y]) => rect(x, y, 6, 5, 'cream', .9) + path(`M${x - .5} ${y}l3.5 -3 3.5 3Z`, 'roof', .8)).join(''),
    // peperoni cruschi: rossi, secchi e croccanti, appesi in filza
    'peperone-crusco': () => line('M30 6V20', 'green-2', 1.2) + each(5, (i) => g(path('M0 0C6 2 6 12 2 26C0 30 -2 30 -2 26C-6 12 -6 2 0 0Z', 'chili', 1.2) + path('M-3 0H3L1 -4H-1Z', 'green', .8), `translate(${16 + i * 7} ${20 + (i % 2) * 6}) rotate(${-18 + i * 9})`)),
    // pane di Matera: il "cornetto" di grano duro
    'pane-matera': () => path('M8 50C8 32 22 26 30 32C38 26 52 32 52 50C46 60 14 60 8 50Z', 'crust', 1.3) + path('M30 32C28 40 28 48 30 56', 'none', 1.2)
      + path('M14 46C16 38 22 36 26 40M46 46C44 38 38 36 34 40', 'none', 1) + dots([[18, 44], [42, 44], [30, 46]], .8, 'cream') + face(30, 48, .7),
    // lucanica: la salsiccia a ferro di cavallo
    lucanica: () => path('M14 56C6 40 18 20 32 22C46 24 54 40 46 56L40 52C46 40 40 30 32 30C22 30 16 42 20 52Z', 'meat', 1.4) + each(5, (i) => line('M30 22v8', 'cream', 1).replace('/>', ` transform="rotate(${-80 + i * 40} 32 42)"/>`))
      + line('M14 56l-2 6M46 56l2 6', 'cream', 1.4) + face(32, 40, .6),
    // Aglianico del Vulture
    aglianico: () => P.bottle({ x: 24, base: 70, h: 54, w: 16, fill: 'wine', label: 'cream', cap: 'gold' }) + P.glass({ x: 46, base: 70, h: 24, w: 12, drink: 'wine' }),
    // cuccù di Matera: il fischietto di terracotta a forma di galletto, dipinto
    cuccu: () => path('M14 60C10 44 18 32 28 34C30 24 40 20 44 28L50 26L46 32C50 40 48 56 40 62Z', 'snow', 1.3) + path('M28 26C26 18 34 16 36 22C38 16 44 18 42 24Z', 'red', 1)
      + each(3, (i) => line(`M${20 + i * 6} 44q2 6 0 12`, ['red', 'green', 'blue'][i], 2)) + circ(38, 30, 1.3, 'ink', 0) + rect(18, 60, 22, 6, 'terracotta', 1.1, 2) + line('M50 26h6', 'grey', 1),
    // maschere del carnevale di Tricarico: la mucca coi nastri colorati
    tricarico: () => each(9, (i) => line(`M${14 + i * 4} 40C${12 + i * 4} 54 ${16 + i * 4} 62 ${14 + i * 4} 72`, ['red', 'yellow', 'green', 'sky', 'pink', 'orange', 'purple', 'red', 'yellow'][i], 2.6))
      + path('M18 22C18 10 42 10 42 22V40H18Z', 'snow', 1.3) + path('M14 18q-6 -6 -2 -12M46 18q6 -6 2 -12', 'none', 2) + face(30, 26, .9) + ell(30, 34, 6, 3.6, 'pinkstone', 1) + path('M16 12C20 6 40 6 44 12Q30 10 16 12Z', 'red', 1),
    // Volo dell'Angelo: in volo col cavo d'acciaio tra Castelmezzano e Pietrapertosa
    'volo-angelo': () => P.mountain({ pts: [[4, 70], [8, 30], [16, 38], [18, 70]], fill: 'stone-2' }) + P.mountain({ pts: [[42, 70], [46, 34], [52, 26], [56, 70]], fill: 'stone-2' })
      + line('M10 30L52 28', 'grey-2', 1) + line('M30 29v6', 'grey-2', 1) + P.person({ x: 30, base: 52, k: .5, robe: 'red', hat: 'cap', hatFill: 'blue' }) + P.cloud(26, 64, .8),
    // caciocavallo podolico appeso per la legatura
    caciocavallo: () => line('M30 6V14', 'wood-2', 1.4) + circ(30, 18, 4, 'cheese', 1.1) + path('M26 20L22 26H38L34 20Z', 'cheese', 1.1) + path('M20 28C12 40 14 64 30 66C46 64 48 40 40 28Z', 'cheese', 1.3)
      + line('M22 28H38', 'wood-2', 1.6) + line('M24 36q-4 10 0 22', 'shine', 1.4) + face(30, 50, .9),
  };
  P.region({
    id: 'it-basilicata', name: 'th_r_basilicata', deck: 'napoletane', icons: I,
    names: {
      sassi: ['Sassi of Matera', 'Sassi di Matera'], 'cristo-maratea': ['Christ the Redeemer of Maratea', 'Cristo Redentore di Maratea'], 'tavole-palatine': ['Tavole Palatine', 'Tavole Palatine'],
      'castello-melfi': ['Melfi Castle', 'Castello di Melfi'], vulture: ['Mount Vulture', 'Monte Vulture'], 'pino-loricato': ['Bosnian pine of Pollino', 'Pino loricato'], 'dolomiti-lucane': ['Lucanian Dolomites', 'Dolomiti lucane'],
      'peperone-crusco': ['Crusco pepper', 'Peperone crusco'], 'pane-matera': ['Matera bread', 'Pane di Matera'], lucanica: ['Lucanica sausage', 'Lucanica'], aglianico: ['Aglianico wine', 'Aglianico del Vulture'],
      cuccu: ['Cuccù whistle', 'Cuccù'], tricarico: ['Tricarico carnival mask', 'Maschera di Tricarico'], 'volo-angelo': ['Angel Flight', "Volo dell'Angelo"], caciocavallo: ['Caciocavallo cheese', 'Caciocavallo podolico'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
