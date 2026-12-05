/* Tema "Veneto": Venezia, Verona, le Dolomiti, mazzo trevigiane. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * san-marco, arena, rialto, tre-cime · gondola, leone, maschera · tiramisu, pandoro, prosecco, sarde-saor
 * · murano, burano, giulietta, radicchio. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face, happy } = P;
  const I = {
    // Basilica di San Marco: cinque cupole, archi dorati in facciata
    'san-marco': () => [[12, 36, 8], [30, 30, 11], [48, 36, 8], [21, 34, 7], [39, 34, 7]].map(([x, b, r]) => path(`M${x - r} ${b}C${x - r} ${b - r * 1.2} ${x - 1} ${b - r * 1.4} ${x} ${b - r * 1.6}C${x + 1} ${b - r * 1.4} ${x + r} ${b - r * 1.2} ${x + r} ${b}Z`, 'copper', 1.1) + line(`M${x} ${b - r * 1.6}v-3`, 'gold', 1)).join('')
      + rect(5, 36, 50, 32, 'stone', 1.2) + each(5, (i) => path(`M${7 + i * 9.6} 54V44a4 4 0 0 1 8 0V54Z`, 'gold', .9)) + each(5, (i) => path(`M${8 + i * 9.6} 68V60a3 3 0 0 1 6 0V68Z`, 'navy', .8))
      + line('M5 56H55', 'stone-2', 1),
    // Arena di Verona: anfiteatro rosato basso con l'"ala", il frammento alto dell'anello esterno
    arena: () => path('M6 66V44Q30 38 54 44V66Z', 'pinkstone', 1.3) + P.arches(8, 47, 44, 8, 7, { fill: 'pinkstone', sw: 0 }) + P.arches(8, 57, 44, 8, 7, { fill: 'pinkstone', sw: 0 })
      + rect(34, 22, 14, 22, 'pinkstone', 1.2) + P.arches(34, 24, 14, 8, 2, { fill: 'pinkstone', sw: 0 }) + P.arches(34, 34, 14, 8, 2, { fill: 'pinkstone', sw: 0 }) + line('M6 56H54', 'stone-2', 1) + P.ground(68, 'grass'),
    // Ponte di Rialto: un solo grande arco di pietra con le botteghe coperte nel mezzo
    rialto: () => P.sea({ y: 58, fill: 'lagoon' }) + path('M4 60Q30 30 56 60H48Q30 42 12 60Z', 'marble', 1.3)
      + rect(20, 34, 20, 10, 'marble', 1.2) + path('M18 34L30 26L42 34Z', 'roof', 1.1) + P.arches(21, 36, 18, 7, 3, { fill: 'marble', sw: 0 }) + each(3, (i) => rect(10 + i * 4, 52 - i * 4, 3, 2, 'stone-2', .7)),
    // Tre Cime di Lavaredo (Dolomiti): le tre torri di roccia
    'tre-cime': () => P.mountain({ pts: [[8, 70], [12, 36], [16, 28], [20, 34], [22, 70]], fill: 'rock', snow: 0 }) + P.mountain({ pts: [[18, 70], [22, 26], [28, 14], [34, 24], [38, 70]], fill: 'rock', snow: 0 })
      + P.mountain({ pts: [[34, 70], [38, 40], [44, 32], [50, 42], [52, 70]], fill: 'rock', snow: 0 }) + line('M26 24l2 10M42 40l2 8M14 36l2 8', 'stone-2', 1.1)
      + path('M4 64Q30 56 56 64V74H4Z', 'grass', 1.1) + dots([[20, 22], [31, 18], [45, 36]], 1.3, 'snow'),
    // gondola col gondoliere (maglia a righe, paglietta) e il remo
    gondola: () => P.sea({ y: 60, fill: 'lagoon' }) + P.gondola({ x: 30, y: 58, w: 48 }) + line('M44 52L30 20', 'wood', 1.6)
      + P.person({ x: 40, base: 54, k: .62, robe: 'snow', hat: 'beret', hatFill: 'bread' }) + each(3, (i) => line(`M33.6 ${44 - i * 3.4}h12.8`, 'navy', 1.1)) + line('M33 34.6h14', 'red', 1.2),
    // leone di San Marco: alato, con l'aureola e il libro
    leone: () => path('M10 30C4 22 8 14 16 18C14 22 18 26 22 28ZM50 30C56 22 52 14 44 18C46 22 42 26 38 28Z', 'gold', 1.2) + circ(30, 20, 12, 'yellow', 1)
      + P.critter({ x: 34, y: 50, k: 1.05, fill: 'gold', ears: 'round', tail: 'long', legs: 'gold-2', mane: 'gold-2' }) + circ(19, 41, 11, 'gold-2', 1.2) + circ(19, 41, 7.6, 'gold', 1.1) + P.face(19.6, 40.4, .6)
      + rect(30, 56, 14, 10, 'snow', 1.1) + line('M37 56v10', 'ink', .8),
    // maschera del Carnevale di Venezia con le piume
    maschera: () => path('M38 24C40 10 48 6 52 8C50 14 46 20 40 28Z', 'purple', 1) + path('M40 26C46 14 54 14 56 18C52 20 48 24 42 30Z', 'pink', 1)
      + P.mask({ x: 30, y: 40, w: 38, fill: 'gold', kind: 'venetian', trim: 'purple' }) + line('M30 48V72', 'wood-2', 1.6),
    // tiramisù: fetta a strati di savoiardi al caffè e crema, cacao sopra
    tiramisu: () => path('M10 38L40 30L50 36V62L20 70L10 64Z', 'cream', 1.3) + path('M10 38L40 30L50 36L20 44Z', 'choco', 1.1)
      + path('M10 50L20 56L50 48V54L20 62L10 56Z', 'coffee', 0) + line('M20 44V70', 'ink', 1) + path('M10 38L40 30L50 36V62L20 70L10 64Z', 'none', 1.3) + dots([[22, 38], [30, 36], [38, 35], [28, 40]], .8, 'cream') + face(35, 46, .7),
    // pandoro di Verona: stella a otto punte alta, zucchero a velo
    pandoro: () => path('M14 66L20 30L26 26L30 14L34 26L40 30L46 66L36 70H24Z', 'honey', 1.3) + line('M20 30L24 70M30 14V70M40 30L36 70', 'gold-2', 1)
      + path('M22 28C24 22 36 22 38 28L34 26L30 16L26 26Z', 'snow', 1) + dots([[18, 40], [42, 44], [26, 34], [34, 36]], 1, 'snow') + face(30, 50, .8),
    // prosecco: bottiglia e flûte con le bollicine
    prosecco: () => P.bottle({ x: 20, base: 70, h: 56, w: 15, fill: 'green-2', label: 'cream', cap: 'gold' })
      + P.glass({ x: 42, base: 70, h: 34, w: 16, drink: 'cheese', kind: 'flute' }) + dots([[41, 46], [43, 50], [42, 42]], .8, 'snow'),
    // sarde in saor: sarde fritte con le cipolle in agrodolce e l'uvetta
    'sarde-saor': () => P.plate({ x: 30, y: 54, rx: 24, ry: 10 }) + P.fish({ x: 26, y: 48, len: 26, fill: 'crust', k: .9 }) + P.fish({ x: 34, y: 54, len: 26, fill: 'crust', dir: -1, k: .9 })
      + each(4, (i) => ell(18 + i * 8, 58 - (i % 2) * 2, 3.6, 1.6, 'cream', .7)) + dots([[22, 54], [40, 48]], 1, 'choco'),
    // vetro di Murano: vaso soffiato a fasce colorate
    murano: () => path('M24 14H36L34 22C46 28 46 54 38 64H22C14 54 14 28 26 22Z', 'sky', 1.3) + path('M18 34C26 30 34 38 42 34', 'none', 0)
      + line('M17 34Q30 28 43 34', 'pink', 3) + line('M16 44Q30 38 44 44', 'yellow', 3) + line('M18 54Q30 48 42 54', 'green', 3)
      + path('M24 14H36L34 22C46 28 46 54 38 64H22C14 54 14 28 26 22Z', 'none', 1.3) + line('M22 30q-3 10 0 22', 'shine', 1.6) + rect(20, 64, 20, 4, 'sky', 1.1, 1.4),
    // Burano: case dai colori vivaci sul canale
    burano: () => P.houses({ x: 6, base: 58, w: 48, n: 4, h: [26, 32, 24, 30], colors: ['pink', 'yellow', 'sky', 'green'] }) + P.sea({ y: 60, fill: 'lagoon' }) + P.boat({ x: 30, y: 66, w: 18, fill: 'red' }),
    // balcone di Giulietta a Verona, con l'edera
    giulietta: () => rect(8, 10, 44, 62, 'pinkstone', 1.2) + path('M20 44V24a10 10 0 0 1 20 0V44Z', 'navy', 1.1)
      + P.person({ x: 30, base: 52, k: .6, robe: 'red', hat: 'none', hair: 'honey', blouse: 'snow' }) + path('M12 44H48L44 54H16Z', 'marble', 1.3) + each(6, (i) => line(`M${18 + i * 5} 46v7`, 'stone-2', 1))
      + each(5, (i) => P.leaf({ x: 10 + (i % 2) * 2, y: 20 + i * 9, len: 6, rot: 30 - (i % 2) * 60, fill: 'leaf' })),
    // radicchio rosso di Treviso tardivo: foglie lunghe e arricciate, rosse con la costa bianca
    radicchio: () => each(7, (i) => { const a = -36 + i * 12; return g(path('M0 0C-5 -12 -4 -30 0 -40C4 -30 5 -12 0 0Z', 'wine', 1.1) + line('M0 -2V-34', 'snow', 1.8), `translate(30 68) rotate(${a})`); })
      + line('M26 70h8', 'snow', 3) + face(30, 50, .7).replace(/var\(--th-ink\)/g, 'var(--th-snow)'),
  };
  P.region({
    id: 'it-veneto', name: 'th_r_veneto', deck: 'trevigiane', icons: I,
    names: {
      'san-marco': ["St Mark's Basilica", 'Basilica di San Marco'], arena: ['Verona Arena', 'Arena di Verona'], rialto: ['Rialto Bridge', 'Ponte di Rialto'], 'tre-cime': ['Three Peaks of Lavaredo', 'Tre Cime di Lavaredo'],
      gondola: ['Gondola', 'Gondola'], leone: ['Lion of St Mark', 'Leone di San Marco'], maschera: ['Venetian carnival mask', 'Maschera veneziana'], tiramisu: ['Tiramisù', 'Tiramisù'],
      pandoro: ['Pandoro', 'Pandoro'], prosecco: ['Prosecco', 'Prosecco'], 'sarde-saor': ['Sardines in saor', 'Sarde in saor'], murano: ['Murano glass', 'Vetro di Murano'],
      burano: ['Houses of Burano', 'Case di Burano'], giulietta: ["Juliet's balcony", 'Balcone di Giulietta'], radicchio: ['Treviso radicchio', 'Radicchio di Treviso'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
