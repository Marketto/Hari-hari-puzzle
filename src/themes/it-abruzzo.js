/* Tema "Abruzzo": mazzo napoletane. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * gran-sasso, rocca-calascio, collemaggio, trabocco · orso, camoscio, presentosa · arrosticini, chitarra, confetti, montepulciano
 * · zafferano, ceramica-castelli, lupo, pizzelle. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // Gran Sasso: il Corno Grande, la vetta più alta dell'Appennino
    'gran-sasso': () => P.mountain({ pts: [[4, 66], [12, 48], [20, 42], [26, 22], [32, 30], [38, 18], [44, 32], [56, 66]], fill: 'rock', snow: 36 }) + P.hills({ y: 60, fill: 'grass', fill2: 'leaf' }),
    // Rocca Calascio: la rocca in cima al monte, con la chiesetta ottagonale sotto
    'rocca-calascio': () => path('M4 70L18 46L30 40L44 46L56 70Z', 'grass', 1.2) + rect(18, 28, 20, 16, 'stone', 1.2) + P.merlons(18, 28, 20, 4, 'stone')
      + P.tower({ x: 28, base: 40, w: 9, h: 24, fill: 'stone', top: 'merlons', windows: 1 }) + [17, 39].map((x) => circ(x, 38, 4, 'stone', 1.1)).join('')
      + rect(42, 52, 8, 7, 'stone', 1) + path('M41 52L46 47L51 52Z', 'grey', 1),
    // basilica di Collemaggio (L'Aquila): facciata a scacchi rosa e bianchi con tre rosoni
    collemaggio: () => rect(6, 24, 48, 44, 'marble', 1.3) + each(10, (r) => each(10, (c) => ((r + c) % 2 ? rect(6 + c * 4.8, 24 + r * 4.4, 4.8, 4.4, 'pinkstone', 0) : ''))) + rect(6, 24, 48, 44, 'none', 1.3)
      + [[30, 36, 6], [16, 40, 3.6], [44, 40, 3.6]].map(([x, y, r]) => circ(x, y, r, 'sky', 1) + circ(x, y, r * .4, 'gold', .6)).join('') + path('M25 68V56a5 5 0 0 1 10 0V68Z', 'wood-2', 1) + rect(5, 22, 50, 3, 'marble', 1),
    // trabocco: la macchina da pesca di legno sulle palafitte, con la rete
    trabocco: () => P.sea({ y: 58, fill: 'sea' }) + line('M14 64V40M24 64V40M34 64V40', 'wood-2', 1.6) + rect(10, 38, 30, 4, 'wood', 1) + rect(16, 30, 12, 8, 'wood', 1) + path('M15 30L22 25L29 30Z', 'roof', 1)
      + line('M28 34L54 20M40 40L54 20M54 20V46', 'wood-2', 1.2) + path('M46 46H58L56 54H48Z', 'none', 1) + line('M48 48h8M50 51h5M49 46l2 8M53 46l1 8', 'grey-2', .7) + line('M4 40H10', 'wood', 1.6),
    // orso bruno marsicano
    orso: () => P.critter({ x: 34, y: 48, k: 1.3, fill: 'wood', belly: 'tan', ears: 'round', tail: 'short', legs: 'wood-2', snout: 'tan' }),
    // camoscio d'Abruzzo con le corna a uncino
    camoscio: () => P.mountain({ pts: [[4, 70], [16, 56], [26, 62], [40, 52], [56, 70]], fill: 'rock' })
      + P.critter({ x: 34, y: 42, k: 1.05, fill: 'tan', belly: 'cream', horns: 'chamois', ears: 'point', legs: 'wood-2', snout: 'cream' }),
    // presentosa: il gioiello d'oro a stella con i cuori, dono di fidanzamento
    presentosa: () => line('M30 8V18', 'gold-2', 1.4) + circ(30, 40, 20, 'gold', 1.4) + each(16, (i) => circ(30, 21, 1.8, 'gold', .8).replace('/>', ` transform="rotate(${i * 22.5} 30 40)"/>`))
      + circ(30, 40, 15, 'yellow', 1) + path('M30 52C22 46 20 42 22 38C24 35 28 36 30 39C32 36 36 35 38 38C40 42 38 46 30 52Z', 'red', 1.1) + face(30, 43, .6).replace(/var\(--th-ink\)/g, 'var(--th-snow)'),
    // arrosticini: spiedini di pecora sulla brace, nella "canala"
    arrosticini: () => rect(6, 56, 48, 10, 'grey-2', 1.2, 2) + dots([[12, 56], [20, 57], [30, 56], [40, 57], [48, 56]], 1.6, 'lava')
      + each(5, (i) => line(`M${12 + i * 9} 70L${16 + i * 9} 18`, 'wood', 1.2) + each(5, (j) => rect(12 + i * 9 + j * .6, 24 + j * 6, 5, 5, j % 2 ? 'meat' : 'crust', .8, 1))),
    // maccheroni alla chitarra: lo strumento a corde e la pasta quadrata
    chitarra: () => rect(8, 14, 32, 52, 'wood', 1.3, 2) + each(9, (i) => line(`M${12 + i * 3} 18V62`, 'grey', .8)) + rect(8, 40, 32, 3, 'wood-2', 0)
      + P.bowl({ x: 42, y: 56, w: 26, h: 14, fill: 'snow', band: 'blue', food: 'pasta' }) + each(4, (i) => line(`M${33 + i * 5} 56q2 -3 4 0`, 'tomato', 1.2)),
    // confetti di Sulmona: i fiori di confetti colorati
    confetti: () => [[30, 26, 'pink'], [20, 40, 'sky'], [40, 40, 'yellow'], [30, 52, 'snow'], [18, 56, 'green'], [42, 56, 'pink']].map(([x, y, c]) => ell(x, y, 6, 4.2, c, 1.1) + line(`M${x - 3} ${y - 1.4}q2 -1 4 0`, 'shine', 1)).join('')
      + P.leaf({ x: 30, y: 62, len: 10, rot: 90 }) + line('M30 30V70', 'green-2', 1.2),
    // Montepulciano d'Abruzzo: bottiglia e grappolo
    montepulciano: () => P.bottle({ x: 22, base: 70, h: 54, w: 15, fill: 'wine', label: 'cream', cap: 'wine' }) + P.grapes({ x: 44, y: 50, r: 3.6, fill: 'purple' }),
    // zafferano dell'Aquila: il fiore di croco viola con gli stimmi rossi
    zafferano: () => line('M30 46V72', 'green-2', 2) + P.leaf({ x: 30, y: 70, len: 18, rot: -110 }) + P.leaf({ x: 30, y: 70, len: 18, rot: -70 })
      + each(6, (i) => ell(30, 34, 6, 14, 'purple', 1.1, -40 + i * 16).replace(/rotate\(([-\d.]+) 30 34\)/, 'rotate($1 30 46)')) + line('M30 44L24 22M30 44L30 20M30 44L36 22', 'saffron', 1.6) + face(30, 40, .6).replace(/var\(--th-ink\)/g, 'var(--th-snow)'),
    // ceramica di Castelli: piatto dipinto a mano
    'ceramica-castelli': () => circ(30, 42, 22, 'snow', 1.3) + circ(30, 42, 18, 'none', 1) + each(12, (i) => P.leaf({ x: 30, y: 23, len: 4, rot: 90, fill: 'blue' }).replace(/translate\(30 23\)/, `rotate(${i * 30} 30 42) translate(30 22)`))
      + circ(30, 42, 10, 'yellow', 1) + P.flower({ x: 30, y: 42, r: 6, petals: 6, fill: 'blue', center: 'orange' }),
    // lupo appenninico
    lupo: () => P.critter({ x: 36, y: 46, k: 1.15, fill: 'grey', belly: 'snow', ears: 'point', tail: 'bushy', legs: 'grey-2', snout: 'long' }) + P.ground(70, 'grass'),
    // pizzelle (ferratelle): cialde col disegno della piastra
    pizzelle: () => [[22, 34], [38, 52]].map(([x, y]) => circ(x, y, 15, 'bread', 1.3) + each(8, (i) => line(`M${x} ${y}l0 -12`, 'crust', 1).replace('/>', ` transform="rotate(${i * 45} ${x} ${y})"/>`)) + circ(x, y, 5, 'crust', 1) + circ(x, y, 10, 'none', .8)).join(''),
  };
  P.region({
    id: 'it-abruzzo', name: 'th_r_abruzzo', deck: 'napoletane', icons: I,
    names: {
      'gran-sasso': ['Gran Sasso', 'Gran Sasso'], 'rocca-calascio': ['Rocca Calascio', 'Rocca Calascio'], collemaggio: ['Collemaggio Basilica', 'Basilica di Collemaggio'], trabocco: ['Trabocco', 'Trabocco'],
      orso: ['Marsican brown bear', 'Orso marsicano'], camoscio: ['Abruzzo chamois', "Camoscio d'Abruzzo"], presentosa: ['Presentosa jewel', 'Presentosa'],
      arrosticini: ['Arrosticini', 'Arrosticini'], chitarra: ['Maccheroni alla chitarra', 'Maccheroni alla chitarra'], confetti: ['Sulmona sugared almonds', 'Confetti di Sulmona'],
      montepulciano: ["Montepulciano d'Abruzzo", "Montepulciano d'Abruzzo"], zafferano: ['Saffron of L\'Aquila', "Zafferano dell'Aquila"], 'ceramica-castelli': ['Castelli pottery', 'Ceramica di Castelli'],
      lupo: ['Apennine wolf', 'Lupo appenninico'], pizzelle: ['Pizzelle', 'Pizzelle'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
