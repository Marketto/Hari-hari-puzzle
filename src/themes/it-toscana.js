/* Tema "Toscana": mazzo toscane (fiorentine). Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * torre-pisa, duomo-firenze, ponte-vecchio, san-gimignano · cipressi, pinocchio, palio · bistecca, chianti, cantucci, panforte
 * · giglio, girasole, marmo, cinghiale. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // torre pendente di Pisa: cilindro bianco a loggette sovrapposte, cella campanaria, inclinata
    'torre-pisa': () => P.ground(70, 'grass') + g(rect(22, 22, 16, 46, 'marble', 1.3) + each(6, (i) => P.arches(22, 26 + i * 7, 16, 5, 4, { fill: 'marble', sw: .8, hole: 'stone-2' }))
      + rect(21, 66, 18, 3, 'marble', 1) + rect(24.5, 14, 11, 8, 'marble', 1.2) + P.arches(24.5, 15.6, 11, 5, 3, { fill: 'marble', sw: 0, hole: 'stone-2' }) + rect(24, 13, 12, 1.6, 'marble', .9), 'rotate(9 30 70)'),
    // Duomo di Firenze: cupola rossa del Brunelleschi, marmi bianchi e verdi, campanile di Giotto
    'duomo-firenze': () => rect(40, 18, 10, 50, 'marble', 1.2) + each(5, (i) => rect(41.6, 22 + i * 9, 6.8, 5, i % 2 ? 'pinkstone' : 'green', .6)) + rect(39, 16, 12, 2.4, 'marble', 1)
      + P.dome({ x: 24, base: 46, w: 30, h: 20, fill: 'brick', drum: 6, drumFill: 'marble', ribs: 2 }) + rect(6, 46, 36, 22, 'marble', 1.2)
      + each(4, (i) => rect(9 + i * 8.4, 50, 5, 14, 'green', .7)) + rect(22, 56, 4, 12, 'wood-2', .8),
    // Ponte Vecchio: tre archi sull'Arno e le botteghe colorate sopra
    'ponte-vecchio': () => P.bridge({ x1: 4, x2: 56, y: 46, h: 16, n: 3, fill: 'stone-2' })
      + P.houses({ x: 6, base: 46, w: 48, n: 6, h: [12, 14, 11, 15, 12, 13], colors: ['saffron', 'cream-2', 'terracotta', 'sand', 'honey', 'crust'] })
      + rect(22, 26, 16, 6, 'stone', 1) + P.windows(23, 27, 14, 2, 4, 1, { ww: 2, wh: 2.4 }),
    // San Gimignano: le torri medievali sulla collina
    'san-gimignano': () => P.hills({ y: 58, fill: 'grass', fill2: 'leaf' }) + [[14, 9, 34], [24, 8, 44], [33, 9, 38], [43, 8, 48], [50, 7, 30]]
      .map(([x, w, h]) => rect(x - w / 2, 62 - h, w, h, 'stone-2', 1.2) + P.windows(x - 1.2, 66 - h, 2.4, h - 14, 1, 3, { ww: 2.2, wh: 3 })).join(''),
    // Val d'Orcia: collina con la strada bianca tra i cipressi e il casale
    cipressi: () => P.sun(48, 14, 5) + P.hills({ y: 40, fill: 'grass', fill2: 'leaf' }) + line('M20 74C22 62 38 60 34 48C32 42 38 38 42 36', 'sand', 3)
      + [[16, 64], [24, 60], [42, 56], [30, 46], [44, 42], [38, 40]].map(([x, y], i) => P.tree({ x, base: y, h: 16 - i, kind: 'cypress' })).join('')
      + rect(8, 36, 10, 7, 'sand', 1) + path('M7 36L13 32L19 36Z', 'roof', 1),
    // Pinocchio: burattino di legno col nasone e il cappello a punta
    pinocchio: () => P.person({ x: 30, base: 74, k: 1, robe: 'red', skin: 'bread', hat: 'cone', hatFill: 'red', hair: 'wood-2', blouse: 'snow' })
      + path('M30 44L47 42.6L47 45L30 46.4Z', 'bread', .9) + line('M18 52l-6 8M42 52l6 8', 'bread', 3) + rect(22, 64, 16, 6, 'yellow', 1),
    // Palio di Siena: cavallo al galoppo e la bandiera di contrada
    palio: () => line('M44 70V12', 'wood-2', 1.6) + path('M44 12H58V30L51 26L44 30Z', 'yellow', 1) + path('M44 12H51V28L44 30Z', 'red', 0) + path('M44 12H58V30L51 26L44 30Z', 'none', 1)
      + P.critter({ x: 32, y: 52, k: .95, fill: 'wood', ears: 'point', tail: 'long', legs: 'wood-2', mane: 'black', snout: 'long' }) + path('M24 45h14v4h-14Z', 'green', .8),
    // bistecca alla fiorentina: la costata con l'osso a T sul tagliere, segni della griglia
    bistecca: () => rect(6, 30, 48, 36, 'wood', 1.2, 4) + path('M12 36C22 30 44 32 48 42C50 52 42 62 30 60C18 60 10 50 12 36Z', 'meat', 1.3)
      + path('M28 34L30 58M18 44H40', 'none', 0) + line('M30 34V58M20 45H40', 'snow', 3) + line('M30 34V58M20 45H40', 'ink', .5)
      + each(3, (i) => line(`M${16 + i * 9} 54l10 -14`, 'wine', 1.2)) + P.leaf({ x: 46, y: 60, len: 8, rot: -40, fill: 'basil' }),
    // vino Chianti nel fiasco impagliato e un calice
    chianti: () => P.bottle({ x: 24, base: 70, h: 54, w: 15, kind: 'fiasco', cap: 'red' }) + P.glass({ x: 46, base: 70, h: 26, w: 13, drink: 'wine' }),
    // cantucci di Prato con le mandorle e il bicchierino di vin santo
    cantucci: () => [[16, 50, -18], [30, 46, 6], [42, 56, 22]].map(([x, y, r]) => g(path('M-10 -5H10Q12 0 10 5H-10Q-12 0 -10 -5Z', 'bread', 1.2) + ell(-3, 0, 2.4, 1.6, 'crust', .7) + ell(4, 1, 2.4, 1.6, 'crust', .7), `translate(${x} ${y}) rotate(${r})`)).join('')
      + P.glass({ x: 44, base: 38, h: 20, w: 10, kind: 'tumbler', drink: 'honey' }),
    // panforte di Siena: torta bassa con frutta secca e zucchero a velo, una fetta tagliata
    panforte: () => path('M8 44V52A22 8 0 0 0 52 52V44Z', 'choco', 1.2) + ell(30, 44, 22, 8, 'cream', 1.2) + path('M30 44L52 44V52L30 52Z', 'none', 0)
      + path('M36 30L50 34V40L36 36Z', 'cream', 1.1) + path('M36 36L50 40L50 46L36 42Z', 'choco', 1.1) + dots([[40, 43], [46, 44], [43, 41]], 1, 'gold') + dots([[18, 42], [26, 46], [34, 42], [22, 44]], .8, 'snow') + face(24, 54, .7).replace(/var\(--th-ink\)/g, 'var(--th-snow)'),
    // giglio di Firenze: il fiore stilizzato rosso
    giglio: () => path('M30 14C35 22 35 32 30 42C25 32 25 22 30 14Z', 'red', 1.3) + path('M28 40C20 30 10 32 12 42C14 48 22 46 24 42C22 46 26 50 28 46Z', 'red', 1.3)
      + path('M32 40C40 30 50 32 48 42C46 48 38 46 36 42C38 46 34 50 32 46Z', 'red', 1.3) + rect(20, 44, 20, 4, 'red', 1.2, 1.4) + path('M28 48L30 64L32 48Z', 'red', 1.1)
      + line('M24 50l-6 10M36 50l6 10', 'red', 2.2) + circ(17.4, 61, 2, 'red', 1) + circ(42.6, 61, 2, 'red', 1),
    // girasole dei campi toscani
    girasole: () => line('M30 46V72', 'green-2', 2.6) + P.leaf({ x: 30, y: 62, len: 12, rot: -150 }) + P.leaf({ x: 30, y: 58, len: 12, rot: -30 })
      + P.flower({ x: 30, y: 32, r: 16, petals: 14, fill: 'yellow', center: 'choco' }) + face(30, 31, .75).replace(/var\(--th-ink\)/g, 'var(--th-cream)'),
    // marmo di Carrara: blocco bianco venato davanti alle Apuane con le cave
    marmo: () => P.mountain({ pts: [[4, 50], [16, 22], [26, 34], [36, 18], [56, 50]], fill: 'marble', snow: 0 }) + line('M12 34l6 2M30 26l6 3', 'grey', 1)
      + path('M10 46L40 42L50 48V68L20 72L10 66Z', 'marble', 1.3) + path('M10 46L40 42L50 48L20 52Z', 'snow', 1) + line('M20 52V72M14 58q6 2 4 8M28 56q6 4 2 10M38 52q4 6 -2 12', 'grey', .9) + face(34, 60, .8),
    // cinghiale della Maremma
    cinghiale: () => P.critter({ x: 35, y: 48, k: 1.1, fill: 'wood-2', ears: 'point', tail: 'short', legs: 'black', mane: 'black', snout: 'wood' })
      + line('M15 43q-2 -3 0 -5M19.4 43q2 -3 0 -5', 'snow', 1.4),
  };
  P.region({
    id: 'it-toscana', name: 'th_r_toscana', deck: 'toscane', icons: I,
    names: {
      'torre-pisa': ['Leaning Tower of Pisa', 'Torre di Pisa'], 'duomo-firenze': ['Florence Cathedral', 'Duomo di Firenze'], 'ponte-vecchio': ['Ponte Vecchio', 'Ponte Vecchio'],
      'san-gimignano': ['Towers of San Gimignano', 'Torri di San Gimignano'], cipressi: ["Cypresses of Val d'Orcia", "Cipressi della Val d'Orcia"], pinocchio: ['Pinocchio', 'Pinocchio'],
      palio: ['Palio di Siena', 'Palio di Siena'], bistecca: ['Florentine steak', 'Bistecca alla fiorentina'], chianti: ['Chianti wine', 'Vino Chianti'], cantucci: ['Cantucci', 'Cantucci'],
      panforte: ['Panforte', 'Panforte'], giglio: ['Florentine lily', 'Giglio di Firenze'], girasole: ['Sunflower', 'Girasole'], marmo: ['Carrara marble', 'Marmo di Carrara'], cinghiale: ['Wild boar', 'Cinghiale'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
