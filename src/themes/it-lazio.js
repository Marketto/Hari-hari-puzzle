/* Tema "Lazio": Roma e dintorni, mazzo piacentine. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * san-pietro, pantheon, trevi, castel-sant-angelo · colosseo, lupa, bocca-verita · carbonara, suppli, carciofo, maritozzo
 * · porchetta, gatto, nasone, pecorino. Significati in docs/themes.md. Primitive: prims.js (HH.themePrims).
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face, happy } = P;
  const I = {
    // San Pietro: cupola di Michelangelo grigio-azzurra su tamburo, facciata con colonne e statue
    'san-pietro': () => P.dome({ x: 30, base: 44, w: 28, h: 18, fill: 'grey', drum: 7, drumFill: 'stone', ribs: 3 })
      + rect(7, 44, 46, 24, 'stone', 1.2) + path('M20 44L30 37L40 44Z', 'stone', 1.1) + each(8, (i) => P.column(10 + i * 5.7, 68, 20, 2.6, 'marble'))
      + each(7, (i) => circ(10 + i * 6.6, 42.6, 1.1, 'stone-2', .6)) + rect(5, 68, 50, 3, 'stone-2', 1),
    // Pantheon: pronao con colonne e frontone davanti alla cupola bassa
    pantheon: () => path('M10 44C10 28 50 28 50 44Z', 'stone-2', 1.2) + circ(30, 30.6, 2, 'navy', .8)
      + P.temple({ x: 30, base: 66, w: 40, h: 26, cols: 6, fill: 'stone' }) + line('M24 37.6h12', 'stone-2', 1),
    // Fontana di Trevi: facciata, nicchia con Nettuno, scogli e vasca con le monetine
    trevi: () => rect(6, 22, 48, 30, 'marble', 1.2) + rect(5, 18, 50, 4.4, 'marble', 1.1) + each(4, (i) => P.column(10 + i * 13.3 + (i > 1 ? 0 : 0), 52, 30, 2.6, 'marble'))
      + path('M23 52V32a7 7 0 0 1 14 0V52Z', 'stone-2', 1) + P.person({ x: 30, base: 52, k: .42, robe: 'marble', hat: 'crown', hair: 'grey', blouse: 'marble' })
      + path('M8 58C12 50 20 52 24 56C28 50 34 50 38 56C42 52 50 50 52 58Z', 'rock', 1.1)
      + path('M4 58H56V70Q30 74 4 70Z', 'sea', 1.2) + P.waves(63, 8, 52, 'snow', 1) + dots([[18, 67], [32, 68], [42, 66]], 1.4, 'gold'),
    // Castel Sant'Angelo: mausoleo rotondo, torretta con l'angelo, ponte sul Tevere
    'castel-sant-angelo': () => P.bridge({ x1: 4, x2: 56, y: 58, h: 10, n: 4, fill: 'stone' })
      + rect(10, 34, 40, 24, 'stone-2', 1.2) + P.merlons(10, 34, 40, 7, 'stone-2') + each(5, (i) => rect(13 + i * 7.4, 42, 2.4, 4, 'navy', 0))
      + rect(22, 22, 16, 12, 'stone', 1.1) + rect(27, 14, 6, 8, 'stone', 1)
      + path('M30 4L32 9H28Z', 'grey', .8) + path('M26 8Q30 5 34 8L30 11Z', 'snow', .8) + circ(30, 4, 1.4, 'skin', .6),
    // Colosseo: anello di archi su tre ordini più l'attico, con il lato rovinato più basso
    colosseo: () => path('M5 66V26Q16 20 34 20V30L38 30V36L44 36V40L50 40V44L55 46V66Z', 'stone', 1.3)
      + P.arches(7, 44, 46, 10, 6, { fill: 'stone', sw: 0 }) + P.arches(7, 33, 27, 9, 4, { fill: 'stone', sw: 0 }) + P.arches(36, 37, 6, 5, 1, { fill: 'stone', sw: 0 })
      + P.arches(7, 56, 46, 9, 6, { fill: 'stone', sw: 0 }) + each(5, (i) => rect(8 + i * 5, 25, 2.4, 3, 'navy', 0))
      + line('M5 31H34M5 43H55M5 55H55', 'stone-2', 1.1) + path('M5 66V26Q16 20 34 20V30L38 30V36L44 36V40L50 40V44L55 46V66Z', 'none', 1.3) + P.ground(68, 'grass'),
    // Lupa capitolina con i gemelli Romolo e Remo
    lupa: () => P.critter({ x: 37, y: 40, k: 1.2, fill: 'tan', ears: 'point', tail: 'long', legs: 'tan', snout: 'long', mane: 'wood' })
      + each(2, (i) => { const x = 25 + i * 11; return path(`M${x - 4} 66C${x - 4} 58 ${x + 4} 58 ${x + 4} 66Z`, 'skin', 1) + circ(x, 54, 4.2, 'skin', 1) + happy(x, 53.6, .45); })
      + rect(10, 66, 42, 4, 'stone', 1),
    // Bocca della Verità: grande disco di marmo con il volto e la bocca aperta
    'bocca-verita': () => circ(30, 42, 23, 'stone', 1.4) + circ(30, 42, 19.6, 'none', .9)
      + path('M20 33q4 -3 8 0q-4 3 -8 0ZM32 33q4 -3 8 0q-4 3 -8 0Z', 'navy', 1) + path('M28 38L30 45H27Z', 'stone-2', .9)
      + ell(30, 51, 6, 4, 'ink', 1) + line('M15 38q-1 8 4 14M45 38q1 8 -4 14M22 26q8 -5 16 0', 'stone-2', 1.2) + each(5, (i) => line(`M${19 + i * 5.5} 57q1 4 0 7`, 'stone-2', 1)),
    // spaghetti alla carbonara: pasta gialla d'uovo, guanciale, pepe
    carbonara: () => P.plate({ x: 30, y: 54, rx: 24, ry: 10 }) + path('M12 52C12 40 48 40 48 52C44 56 16 56 12 52Z', 'pasta', 1.1)
      + each(6, (i) => line(`M${14 + i * 5.6} 51q3 -6 6 -2t5 -3`, 'cheese', 1.2)) + each(5, (i) => line(`M${15 + i * 6} 47q3 -4 6 0`, 'crust', .9))
      + [[20, 45], [33, 43], [40, 49], [26, 50]].map(([x, y]) => rect(x, y, 4, 3, 'ham', .8, .8)).join('') + dots([[17, 49], [24, 44], [36, 47], [44, 50], [30, 52], [28, 46]], .7, 'ink')
      + line('M44 38l8 -14M47 39l8 -14', 'grey', 1.4),
    // supplì: crocchetta di riso fritta col filo di mozzarella "al telefono"
    suppli: () => g(ell(0, 0, 13, 22, 'crust', 1.3) + dots([[-5, -12], [4, -8], [-7, 2], [5, 6], [-2, 14], [6, -16]], 1, 'gold-2')
      + path('M-9 -15C-6 -24 6 -24 9 -15C6 -12 -6 -12 -9 -15Z', 'tomato', 1) + ell(0, -16, 4, 2, 'snow', .8), 'translate(28 48) rotate(-14)')
      + line('M30 32C32 24 38 26 40 18', 'snow', 2.2) + line('M30 32C32 24 38 26 40 18', 'ink', .5) + circ(40.6, 16.6, 2.4, 'snow', .9) + face(27, 50, .85),
    // carciofo alla romana / alla giudia: brattee viola e verdi aperte
    carciofo: () => line('M30 72V60', 'green-2', 3) + each(7, (i) => ell(30, 46, 6, 15, i % 2 ? 'green' : 'purple', 1.1, -60 + i * 20).replace(/rotate\(([-\d.]+) 30 46\)/, 'rotate($1 30 60)'))
      + ell(30, 46, 7, 12, 'green', 1.1) + path('M24 40Q30 32 36 40', 'none', 1) + face(30, 48, .8),
    // maritozzo: brioche aperta e piena di panna montata
    maritozzo: () => path('M8 50C8 34 52 34 52 50Z', 'crust', 1.3) + path('M8 50C10 42 50 42 52 50C50 46 44 44 38 46C34 42 26 42 22 46C16 44 10 46 8 50Z', 'cream', 1)
      + path('M10 50C10 44 50 44 50 50C48 58 12 58 10 50Z', 'snow', 1.2) + path('M10 52C10 64 50 64 50 52C46 60 14 60 10 52Z', 'crust', 1.3)
      + dots([[16, 38], [24, 36], [34, 36], [42, 38]], .8, 'snow') + face(30, 50, .8),
    // porchetta di Ariccia: fetta con la spirale di carne ed erbe e la cotenna croccante
    porchetta: () => circ(30, 44, 19, 'crust', 1.3) + circ(30, 44, 15.4, 'ham', 1)
      + line('M30 44m-2 0a2 2 0 1 1 4 0a4 4 0 1 1 -8 0a6 6 0 1 1 12 0a8 8 0 1 1 -16 0a10 10 0 1 1 20 0', 'meat', 1.4)
      + dots([[24, 38], [36, 48], [26, 52], [38, 38]], .9, 'basil') + rect(10, 64, 40, 5, 'wood', 1, 2),
    // gatto romano tra le rovine (colonna spezzata)
    gatto: () => P.column(30, 70, 26, 14, 'marble') + path('M22 44L24 48H36L38 44Z', 'stone-2', 1)
      + path('M20 44C18 34 22 26 30 26C38 26 42 34 40 44Z', 'orange', 1.2) + path('M22 28l-1 -8 6 4ZM38 28l1 -8 -6 4Z', 'orange', 1.1)
      + face(30, 32, .8) + line('M24 36l-6 -1M24 37.4l-6 1M36 36l6 -1M36 37.4l6 1', 'ink', .6) + line('M40 40q8 2 6 -8', 'orange', 2.4) + line('M27 41v-4M33 41v-4', 'wood-2', .8),
    // nasone: fontanella di ghisa con il becco ricurvo e lo zampillo
    nasone: () => rect(20, 26, 16, 42, 'grey-2', 1.3, 2) + rect(18, 22, 20, 5, 'grey-2', 1.2, 1.4) + path('M36 38C42 38 44 40 44 44L41 44C41 41 40 41 36 41Z', 'grey-2', 1)
      + line('M43 44C44 52 46 60 48 66', 'sky', 2) + ell(46, 68, 6, 2, 'sea', 1) + rect(14, 68, 28, 4, 'stone', 1) + circ(28, 32, 2.6, 'grey', .8) + face(28, 48, .8),
    // pecorino romano: forma con la crosta scura
    pecorino: () => P.cheese({ x: 30, y: 40, w: 42, h: 18, fill: 'cream-2', rind: 'black', cut: true }) + face(28, 54, .9).replace(/var\(--th-ink\)/g, 'var(--th-snow)'),
  };
  P.region({
    id: 'it-lazio', name: 'th_r_lazio', deck: 'piacentine', icons: I,
    names: {
      'san-pietro': ["St Peter's Basilica", 'San Pietro'], pantheon: ['Pantheon', 'Pantheon'], trevi: ['Trevi Fountain', 'Fontana di Trevi'],
      'castel-sant-angelo': ["Castel Sant'Angelo", "Castel Sant'Angelo"], colosseo: ['Colosseum', 'Colosseo'], lupa: ['Capitoline Wolf', 'Lupa capitolina'],
      'bocca-verita': ['Mouth of Truth', 'Bocca della Verità'], carbonara: ['Carbonara', 'Carbonara'], suppli: ['Supplì', 'Supplì'],
      carciofo: ['Roman artichoke', 'Carciofo alla romana'], maritozzo: ['Maritozzo', 'Maritozzo'], porchetta: ['Porchetta', 'Porchetta'],
      gatto: ['Roman cat', 'Gatto romano'], nasone: ['Nasone fountain', 'Nasone'], pecorino: ['Pecorino Romano', 'Pecorino romano'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
