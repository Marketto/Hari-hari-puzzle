/* Tema "Puglia": mazzo napoletane. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * trullo, castel-del-monte, lecce-barocco, polignano · ulivo, tamburello, pumo · orecchiette, burrata, taralli, pasticciotto
 * · luminarie, ricci-mare, cozze, faro-leuca. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // trulli di Alberobello
    trullo: () => P.ground(70, 'grass') + P.trullo({ x: 20, base: 68, w: 18, h: 12, roofH: 18, symbol: false }) + P.trullo({ x: 40, base: 68, w: 20, h: 14, roofH: 22, symbol: true }),
    // Castel del Monte: la fortezza ottagonale con le torri ottagonali
    'castel-del-monte': () => P.hills({ y: 58, fill: 'grass', fill2: 'leaf' }) + rect(14, 30, 32, 28, 'sand', 1.3) + [10, 22, 38, 50].map((x, i) => rect(x - 4, 26 + (i % 3 ? 4 : 0), 8, 32 - (i % 3 ? 4 : 0), 'sand', 1.2)).join('')
      + path('M26 58V48a4 4 0 0 1 8 0V58Z', 'wood-2', 1) + P.windows(16, 34, 28, 4, 3, 1, { ww: 3, wh: 5 }) + line('M6 30h48', 'crust', 1),
    // barocco di Lecce: facciata di pietra dorata con il rosone ricamato
    'lecce-barocco': () => P.facade({ x: 30, base: 68, w: 40, h: 34, fill: 'sand', gable: 'round', gh: 12, rose: false, trim: '' }) + circ(30, 36, 8, 'honey', 1.2) + each(12, (i) => ell(30, 30, 1.4, 3, 'crust', .6, i * 30).replace(/rotate\(([-\d.]+) 30 30\)/, 'rotate($1 30 36)'))
      + circ(30, 36, 2.6, 'gold', .8) + each(4, (i) => P.column(14 + i * 10.6, 68, 22, 3, 'sand')) + P.flower({ x: 30, y: 20, r: 3, fill: 'honey', center: 'crust' }),
    // Polignano a Mare: case bianche sulla scogliera a strapiombo
    polignano: () => P.sea({ y: 60, fill: 'lagoon' }) + path('M4 62V34H40L44 46L40 62Z', 'stone-2', 1.2) + [[6, 26], [16, 22], [26, 24], [34, 28]].map(([x, y]) => rect(x, y, 9, 34 - y + 10, 'snow', 1) + rect(x + 3, y + 3, 3, 3, 'sky', 0)).join('')
      + path('M40 62a6 8 0 0 1 0 -14', 'night', 1),
    // ulivo secolare dal tronco contorto
    ulivo: () => P.ground(70, 'sand') + path('M22 70C26 62 18 54 24 46C20 40 26 36 30 40C34 36 40 40 36 46C42 54 34 62 38 70Z', 'wood', 1.3) + line('M26 60q4 -4 2 -10M34 62q-2 -6 0 -10', 'wood-2', 1)
      + [[18, 30, 12], [32, 24, 14], [44, 32, 11], [28, 36, 10]].map(([x, y, r]) => ell(x, y, r, r * .6, 'olive', 1.1)).join('') + dots([[16, 30], [30, 22], [44, 32], [36, 28]], 1.3, 'night'),
    // tamburello della pizzica col ragno della taranta
    tamburello: () => circ(30, 40, 22, 'wood', 1.4) + circ(30, 40, 18, 'cream', 1.1) + each(6, (i) => { const a = i * 60 * Math.PI / 180; return circ(30 + 20 * Math.cos(a), 40 + 20 * Math.sin(a), 2.2, 'gold', .8); })
      + each(4, (i) => line(`M${30 + 22 * Math.cos(i)} ${40 + 22 * Math.sin(i)}l${4 * Math.cos(i)} ${4 * Math.sin(i) + 10}`, ['red', 'green', 'yellow', 'sky'][i], 2))
      + circ(30, 40, 4, 'black', 1) + each(8, (i) => line(`M30 40l${(i < 4 ? -1 : 1) * 8} ${-6 + (i % 4) * 4}`, 'black', 1)) + face(30, 40, .5).replace(/var\(--th-ink\)/g, 'var(--th-snow)'),
    // pumo di Grottaglie: il bocciolo di ceramica portafortuna
    pumo: () => path('M18 56H42L40 64H20Z', 'teal', 1.2) + path('M18 56C12 44 18 30 30 26C42 30 48 44 42 56Z', 'green', 1.3) + each(3, (i) => path(`M${20 + i * 10} 54C${18 + i * 10} 44 ${22 + i * 10} 36 ${25 + i * 10} 34C${28 + i * 10} 38 ${30 + i * 10} 46 ${26 + i * 10} 54Z`, 'leaf', 1))
      + path('M24 30C26 18 34 18 36 30C34 26 26 26 24 30Z', 'yellow', 1.1) + circ(30, 18, 3, 'yellow', 1) + rect(20, 64, 20, 4, 'teal', 1, 1.4),
    // orecchiette con le cime di rapa
    orecchiette: () => P.plate({ x: 30, y: 54, rx: 24, ry: 10 }) + [[18, 50], [26, 47], [34, 50], [42, 48], [22, 55], [30, 54], [38, 56], [30, 44]].map(([x, y]) => ell(x, y, 3.6, 2.6, 'pasta', .9) + ell(x, y + .4, 1.8, 1.2, 'cheese', 0)).join('')
      + [[20, 46], [36, 46], [28, 52], [44, 52]].map(([x, y]) => ell(x, y, 2.4, 1.6, 'basil', .7)).join(''),
    // burrata col cuore cremoso
    burrata: () => P.leaf({ x: 6, y: 62, len: 48, rot: -6, fill: 'green' }) + path('M14 50C12 36 22 30 30 30C38 30 48 36 46 50C44 60 16 60 14 50Z', 'snow', 1.4) + path('M24 30C26 22 34 22 36 30C33 28 27 28 24 30Z', 'snow', 1.2)
      + path('M30 44C38 44 44 50 42 56C36 60 24 60 18 56C18 50 24 44 30 44Z', 'cream', 1) + face(30, 40, .8),
    // taralli pugliesi
    taralli: () => [[20, 34], [40, 34], [30, 52], [16, 56], [44, 56]].map(([x, y]) => circ(x, y, 8, 'bread', 1.2) + circ(x, y, 3.6, 'paper', 1) + line(`M${x - 6} ${y - 2}q2 -4 6 -5`, 'crust', 1)).join('') + face(30, 52, .5),
    // pasticciotto leccese
    pasticciotto: () => path('M10 50C10 34 50 34 50 50L46 60H14Z', 'honey', 1.3) + path('M10 50H50', 'none', 0) + line('M14 46q16 -8 32 0', 'shine', 1.6) + path('M14 60H46L44 64H16Z', 'crust', 1.1)
      + path('M34 40C40 40 44 46 40 50C36 48 34 44 34 40Z', 'cheese', 1) + face(26, 48, .8),
    // luminarie delle feste patronali
    luminarie: () => rect(4, 8, 52, 66, 'night', 1.1) + path('M10 74V40C10 22 50 22 50 40V74', 'none', 0) + line('M10 74V40C10 22 50 22 50 40V74', 'gold', 2) + line('M18 74V44C18 32 42 32 42 44V74', 'gold', 1.6)
      + each(14, (i) => { const a = Math.PI * (1 - i / 13); return circ(30 + 20 * Math.cos(a), 40 - 16 * Math.sin(a), 1.4, ['yellow', 'red', 'sky', 'green'][i % 4], 0); }) + each(8, (i) => circ(i % 2 ? 50 : 10, 46 + Math.floor(i / 2) * 7, 1.4, 'yellow', 0)) + P.sparkle(30, 48, 3),
    // ricci di mare col pane
    'ricci-mare': () => [[22, 44], [40, 50]].map(([x, y]) => each(16, (i) => line(`M${x} ${y}l${12 * Math.cos(i * .4)} ${12 * Math.sin(i * .4)}`, 'purple', 1.4)) + circ(x, y, 8, 'night', 1.2) + circ(x, y, 4.4, 'saffron', .9)).join('') + face(22, 46, .5).replace(/var\(--th-ink\)/g, 'var(--th-snow)'),
    // cozze tarantine col limone
    cozze: () => P.bowl({ x: 30, y: 50, w: 44, h: 18, fill: 'snow', band: 'sky', food: 'navy' }) + [[18, 46, -30], [28, 44, 10], [38, 46, 40], [24, 50, -10], [36, 50, 20]].map(([x, y, r]) => g(path('M0 -6C5 -4 5 4 0 6C-5 4 -5 -4 0 -6Z', 'night', .9) + ell(0, 0, 2.6, 4, 'saffron', 0), `translate(${x} ${y}) rotate(${r})`)).join('')
      + P.fruit({ x: 46, y: 34, r: 5, fill: 'yellow', kind: 'lemon', leaf: false }),
    // faro di Santa Maria di Leuca, dove si incontrano due mari
    'faro-leuca': () => P.sea({ y: 60, fill: 'sea' }) + path('M18 62L24 54H40L46 62Z', 'rock', 1) + P.lighthouse({ x: 32, base: 56, h: 46, w: 10, fill: 'snow', stripe: '', light: 'yellow' }),
  };
  P.region({
    id: 'it-puglia', name: 'th_r_puglia', deck: 'napoletane', icons: I,
    names: {
      trullo: ['Trulli of Alberobello', 'Trulli di Alberobello'], 'castel-del-monte': ['Castel del Monte', 'Castel del Monte'], 'lecce-barocco': ['Lecce Baroque', 'Barocco leccese'], polignano: ['Polignano a Mare', 'Polignano a Mare'],
      ulivo: ['Ancient olive tree', 'Ulivo secolare'], tamburello: ['Pizzica tambourine', 'Tamburello della pizzica'], pumo: ['Pumo of Grottaglie', 'Pumo'], orecchiette: ['Orecchiette', 'Orecchiette'],
      burrata: ['Burrata', 'Burrata'], taralli: ['Taralli', 'Taralli'], pasticciotto: ['Pasticciotto', 'Pasticciotto leccese'], luminarie: ['Festival lights', 'Luminarie'],
      'ricci-mare': ['Sea urchins', 'Ricci di mare'], cozze: ['Taranto mussels', 'Cozze tarantine'], 'faro-leuca': ['Lighthouse of Leuca', 'Faro di Santa Maria di Leuca'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
