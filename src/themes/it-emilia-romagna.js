/* Tema "Emilia-Romagna": mazzo romagnole (in Emilia anche piacentine). Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * due-torri, mosaico-ravenna, castello-estense, ombrelloni · parmigiano, prosciutto, aceto-balsamico · tortellini, lasagne, piadina, mortadella
 * · lambrusco, portici, ceramica-faenza, sale-cervia. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // le Due Torri di Bologna: l'Asinelli alta e la Garisenda bassa e pendente
    'due-torri': () => P.houses({ x: 4, base: 70, w: 52, n: 4, h: [12, 10, 14, 11], colors: ['terracotta', 'saffron', 'brick', 'crust'] })
      + P.tower({ x: 25, base: 64, w: 9, h: 56, fill: 'brick', top: 'merlons', windows: 3 }) + P.tower({ x: 38, base: 64, w: 9, h: 30, fill: 'brick', top: 'flat', windows: 1, tilt: 5 }),
    // mosaici di Ravenna: il pavone d'oro e blu a tessere
    'mosaico-ravenna': () => rect(6, 10, 48, 62, 'gold', 1.3) + each(8, (r) => each(6, (c) => rect(8 + c * 7.4, 12 + r * 7.4, 6.4, 6.4, (r + c) % 3 ? 'gold' : 'honey', 0)))
      + path('M30 64C14 60 10 40 18 30C22 40 26 46 30 48C34 46 38 40 42 30C50 40 46 60 30 64Z', 'teal', 1.1) + dots([[20, 44], [40, 44], [24, 56], [36, 56], [30, 60]], 2, 'sky')
      + path('M30 50C26 44 26 34 30 30C34 34 34 44 30 50Z', 'blue', 1.1) + circ(30, 26, 4, 'blue', 1.1) + line('M30 22l-2 -5M30 22v-6M30 22l2 -5', 'blue', 1) + circ(29, 25.4, .9, 'ink', 0),
    // castello Estense di Ferrara: quattro torri, il fossato
    'castello-estense': () => P.sea({ y: 60, fill: 'sea-2', foam: false }) + P.castle({ x: 30, base: 60, w: 40, h: 20, fill: 'brick', towers: 2, tw: 11, th: 30 }) + P.tower({ x: 30, base: 40, w: 8, h: 12, fill: 'brick', top: 'merlons', windows: 0 })
      + path('M24 60H36V66H24Z', 'wood', 1),
    // Riviera romagnola: ombrelloni colorati in fila sulla spiaggia
    ombrelloni: () => P.sea({ y: 22, x1: 4, x2: 56, bottom: 34, fill: 'sea' }) + path('M4 34H56V72H4Z', 'sand', 1.1)
      + [[14, 44, 'red'], [34, 42, 'yellow'], [22, 60, 'sky'], [44, 58, 'green']].map(([x, y, c]) => line(`M${x} ${y}v14`, 'wood-2', 1.2) + path(`M${x - 10} ${y}Q${x} ${y - 10} ${x + 10} ${y}Z`, c, 1.1) + line(`M${x} ${y - 6}L${x - 4} ${y}M${x} ${y - 6}L${x + 4} ${y}`, 'snow', 1)).join(''),
    // Parmigiano Reggiano: la forma con la scritta a puntini sulla crosta
    parmigiano: () => P.cheese({ x: 30, y: 38, w: 46, h: 22, fill: 'cheese', rind: 'crust' }) + each(3, (r) => each(10, (c) => circ(11 + c * 4.2, 50 + r * 4, .7, 'gold-2', 0))) + face(30, 44, .7),
    // prosciutto di Parma: la coscia stagionata
    prosciutto: () => path('M20 14C30 14 48 30 50 46C52 60 42 70 30 70C16 70 10 58 12 46C14 32 16 20 20 14Z', 'crust', 1.4)
      + path('M18 50C18 40 42 40 44 50C44 62 20 64 18 50Z', 'ham', 1.2) + path('M20 52C24 46 38 46 42 52', 'snow', 1.6) + line('M20 14L18 6', 'wood-2', 2) + circ(18, 5, 2, 'none', 1.2) + face(31, 32, .7),
    // aceto balsamico di Modena: ampolla col cucchiaino e la goccia
    'aceto-balsamico': () => path('M24 10H36V22C46 26 48 40 44 50C40 58 20 58 16 50C12 40 14 26 24 22Z', 'coffee', 1.3) + rect(23, 6, 14, 5, 'gold', 1) + line('M20 30q-2 10 0 18', 'shine', 1.4)
      + rect(18, 34, 24, 10, 'cream', .9) + path('M10 66H38Q42 66 42 62H46', 'none', 1.4) + ell(24, 64, 10, 3.4, 'grey', 1.1) + ell(24, 63.6, 7, 2, 'coffee', 0) + path('M44 52q2 4 0 6q-2 -2 0 -6Z', 'coffee', .8),
    // tortellini in brodo
    tortellini: () => P.bowl({ x: 30, y: 44, w: 42, h: 20, fill: 'snow', band: 'blue', food: 'honey' }) + [[20, 43], [30, 41], [40, 43], [26, 46], [35, 46]].map(([x, y]) => g(path('M-4 1C-4 -4 4 -4 4 1C2 3 -2 3 -4 1Z', 'pasta', .9) + circ(0, 1.6, 1.4, 'pasta', .8), `translate(${x} ${y})`)).join('')
      + P.steam(30, 30),
    // lasagne alla bolognese: fetta a strati di sfoglia verde, ragù e besciamella
    lasagne: () => path('M8 40L40 32L52 38V60L20 68L8 62Z', 'pasta', 1.3) + path('M8 40L40 32L52 38L20 46Z', 'crust', 1.1) + path('M20 46V68', 'none', 1)
      + each(3, (i) => path(`M8 ${46 + i * 6}L20 ${52 + i * 6}L52 ${44 + i * 6}V${46 + i * 6}L20 ${54 + i * 6}L8 ${48 + i * 6}Z`, i % 2 ? 'cream' : 'tomato', 0)) + path('M8 40L40 32L52 38V60L20 68L8 62Z', 'none', 1.3) + line('M20 46V68', 'ink', 1) + face(36, 48, .7),
    // piadina romagnola piegata col prosciutto e lo squacquerone
    piadina: () => path('M6 54A24 24 0 0 1 54 54Z', 'bread', 1.4) + path('M10 54A20 20 0 0 1 50 54', 'none', 0) + path('M12 50Q20 34 30 32Q42 34 48 50', 'none', 0) + line('M12 50Q20 36 30 34Q40 36 48 50', 'ham', 3) + line('M14 52Q22 40 30 39Q38 40 46 52', 'basil', 2)
      + dots([[18, 46], [26, 44], [36, 44], [44, 48], [30, 50]], 1.4, 'crust') + path('M6 54H54', 'none', 1.4) + face(30, 48, .7),
    // mortadella di Bologna: fetta grande coi quadretti di grasso e il pistacchio
    mortadella: () => circ(28, 44, 20, 'ham', 1.4) + circ(28, 44, 17.6, 'none', .8) + [[20, 36], [32, 32], [36, 46], [22, 52], [28, 44], [16, 44], [38, 38], [30, 56]].map(([x, y]) => rect(x - 1.4, y - 1.4, 2.8, 2.8, 'snow', 0, .6)).join('')
      + dots([[26, 38], [34, 52], [18, 50]], 1.2, 'basil') + P.salami({ x: 46, y: 64, w: 18, h: 10, fill: 'ham', rot: -20, slice: false }) + face(28, 44, .7),
    // Lambrusco: bottiglia e calice frizzante
    lambrusco: () => P.bottle({ x: 22, base: 70, h: 54, w: 16, fill: 'wine', label: 'cream', cap: 'red' }) + P.glass({ x: 46, base: 70, h: 26, w: 13, drink: 'wine' }) + dots([[44, 50], [47, 52], [46, 48]], .7, 'pink'),
    // portici di Bologna: la fila di archi che si allontana
    portici: () => rect(4, 14, 52, 58, 'saffron', 1.3) + each(4, (i) => { const k = 1 - i * .2, w = 40 * k, h = 44 * k, x = 30 - w / 2, y = 70 - h; return path(`M${x} 70V${y + w / 4}a${w / 4} ${w / 4} 0 0 1 ${w / 2} 0a${w / 4} ${w / 4} 0 0 1 ${w / 2} 0V70`, 'none', 1.2) + line(`M${x} ${y + w / 4}V70M${x + w / 2} ${y + w / 4}V70M${x + w} ${y + w / 4}V70`, 'terracotta', 2.6 * k); }) + path('M4 70L22 52H38L56 70Z', 'stone-2', 1),
    // ceramica di Faenza: piatto decorato a compendiario
    'ceramica-faenza': () => circ(30, 42, 22, 'snow', 1.3) + circ(30, 42, 18, 'blue', 1) + circ(30, 42, 14, 'snow', .9) + each(8, (i) => P.leaf({ x: 30, y: 42, len: 12, rot: i * 45, fill: i % 2 ? 'saffron' : 'green' })) + circ(30, 42, 4, 'yellow', 1),
    // sale di Cervia: il mucchio di sale bianco nella salina col badile
    'sale-cervia': () => P.sea({ y: 60, fill: 'lagoon', foam: false }) + path('M8 62L26 26L44 62Z', 'snow', 1.3) + path('M30 62L44 38L56 62Z', 'snow', 1.3) + dots([[22, 44], [28, 52], [18, 56], [44, 50], [46, 56]], .8, 'smoke')
      + line('M48 30L36 54', 'wood', 1.6) + path('M46 26L52 28L50 34L44 32Z', 'grey', 1) + face(26, 50, .7),
  };
  P.region({
    id: 'it-emilia-romagna', name: 'th_r_emilia_romagna', deck: 'romagnole', icons: I,
    names: {
      'due-torri': ['Two Towers of Bologna', 'Due Torri di Bologna'], 'mosaico-ravenna': ['Ravenna mosaic', 'Mosaico di Ravenna'], 'castello-estense': ['Este Castle of Ferrara', 'Castello Estense'],
      ombrelloni: ['Romagna beach umbrellas', 'Ombrelloni della Riviera'], parmigiano: ['Parmigiano Reggiano', 'Parmigiano Reggiano'], prosciutto: ['Parma ham', 'Prosciutto di Parma'],
      'aceto-balsamico': ['Balsamic vinegar of Modena', 'Aceto balsamico di Modena'], tortellini: ['Tortellini in broth', 'Tortellini in brodo'], lasagne: ['Lasagne', 'Lasagne alla bolognese'],
      piadina: ['Piadina', 'Piadina romagnola'], mortadella: ['Mortadella', 'Mortadella di Bologna'], lambrusco: ['Lambrusco', 'Lambrusco'], portici: ['Porticoes of Bologna', 'Portici di Bologna'],
      'ceramica-faenza': ['Faenza pottery', 'Ceramica di Faenza'], 'sale-cervia': ['Cervia salt', 'Sale di Cervia'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
