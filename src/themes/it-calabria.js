/* Tema "Calabria": mazzo napoletane. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * bronzi-riace, tropea, le-castella, cattolica-stilo · pesce-spada, sila, peperoncino · nduja, cipolla-tropea, tartufo-pizzo, liquirizia
 * · bergamotto, cedro, fichi, lira. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // Bronzi di Riace: testa di bronzo con barba e capelli ricci
    'bronzi-riace': () => path('M14 74C14 60 20 54 30 54C40 54 46 60 46 74Z', 'gold-2', 1.3) + circ(30, 36, 14, 'gold-2', 1.3)
      + each(9, (i) => circ(18 + i * 3, 22 + Math.abs(i - 4) * 1.4, 2.6, 'wood', 1)) + path('M17 40C18 54 42 54 43 40C38 46 22 46 17 40Z', 'wood', 1.1)
      + each(6, (i) => circ(20 + i * 4, 48 + (i % 2) * 2, 1.6, 'wood-2', 0)) + P.eyes(30, 34, .9) + line('M27 40q3 1.4 6 0', 'ink', 1),
    // Tropea: il santuario di Santa Maria dell'Isola sullo scoglio e il mare cristallino
    tropea: () => P.sea({ y: 58, fill: 'lagoon' }) + path('M10 60C10 40 20 30 32 30C44 30 50 42 50 60Z', 'sand', 1.3)
      + P.facade({ x: 30, base: 32, w: 14, h: 10, fill: 'marble', gable: 'triangle', gh: 5, rose: false, trim: '' }) + P.tower({ x: 40, base: 32, w: 5, h: 14, fill: 'marble', top: 'pyramid', topFill: 'roof', windows: 0 })
      + P.tree({ x: 18, base: 36, h: 8, kind: 'round' }) + line('M20 36q4 10 8 22', 'sand', 1),
    // castello aragonese di Le Castella, sul mare
    'le-castella': () => P.sea({ y: 60, fill: 'sea' }) + path('M8 62Q12 54 20 54H48Q54 56 54 62Z', 'rock', 1.1) + P.castle({ x: 30, base: 56, w: 30, h: 14, fill: 'sand', towers: 1, tw: 14, th: 30 })
      + circ(30, 30, 5, 'sand', 0),
    // Cattolica di Stilo: chiesetta bizantina di mattoni con cinque cupolette
    'cattolica-stilo': () => P.ground(70, 'grass') + rect(12, 40, 36, 28, 'brick', 1.3) + each(3, (i) => path(`M${16 + i * 10} 68V56a3 3 0 0 1 6 0V68Z`, 'navy', .9))
      + [[18, 40, 5], [42, 40, 5], [30, 32, 7], [18, 30, 0], [42, 30, 0]].filter((d) => d[2]).map(([x, b, r]) => rect(x - r, b - 4, 2 * r, 4, 'brick', 1) + path(`M${x - r} ${b - 4}A${r} ${r} 0 0 1 ${x + r} ${b - 4}Z`, 'terracotta', 1.1)).join('')
      + rect(24, 26, 12, 6, 'brick', 1) + path('M24 26A6 7 0 0 1 36 26Z', 'terracotta', 1.1),
    // pesce spada dello Stretto
    'pesce-spada': () => P.sea({ y: 66, fill: 'sea-2', foam: true }) + P.fish({ x: 36, y: 40, len: 34, fill: 'sky', sword: true, k: 1 }),
    // Sila: lago tra i pini larici
    sila: () => P.lake({ x: 30, y: 62, rx: 24, ry: 7, fill: 'lagoon' }) + [[10, 54, 26], [20, 52, 30], [40, 52, 28], [50, 54, 24], [30, 50, 22]].map(([x, b, h]) => P.tree({ x, base: b, h, kind: 'fir' })).join('') + P.cloud(44, 16, .9),
    // peperoncino calabrese, rosso e piccante
    peperoncino: () => path('M30 20C40 22 44 32 40 44C36 56 26 66 14 70C22 60 26 50 26 40C26 30 24 24 30 20Z', 'chili', 1.4) + path('M26 22C26 14 34 12 36 18L34 22Z', 'green', 1.1) + line('M33 14q2 -6 6 -6', 'green-2', 1.6)
      + line('M30 28q2 12 -4 24', 'shine', 1.4) + face(32, 38, .7).replace(/var\(--th-ink\)/g, 'var(--th-snow)') + each(3, (i) => P.sparkle(46 + (i % 2) * 4, 50 + i * 7, 2, 'orange')),
    // 'nduja di Spilinga spalmata sul pane
    nduja: () => path('M8 58C8 52 52 52 52 58C52 64 8 64 8 58Z', 'crust', 1.2) + path('M10 56C12 50 48 50 50 56C44 58 16 58 10 56Z', 'bread', 1)
      + path('M18 30C10 30 10 54 22 54C30 54 32 46 32 40C32 32 26 30 18 30Z', 'chili', 1.3) + path('M32 50C36 44 44 46 48 52Z', 'chili', 1) + line('M14 32l-4 -6', 'cream', 1.6) + face(22, 42, .7).replace(/var\(--th-ink\)/g, 'var(--th-snow)'),
    // cipolla rossa di Tropea, dolce, con il gambo verde
    'cipolla-tropea': () => path('M30 22C42 30 48 40 46 52C44 64 16 64 14 52C12 40 18 30 30 22Z', 'purple', 1.4) + line('M30 24C24 34 22 48 26 62M30 24C36 34 38 48 34 62', 'pink', 1)
      + path('M28 22L26 6M30 22L32 4M32 22L38 8', 'none', 0) + line('M28 24L24 6M31 24L32 4M33 24L40 8', 'green', 2.4) + line('M24 64l-2 4M30 64v5M36 64l2 4', 'wood', 1) + face(30, 46, .8).replace(/var\(--th-ink\)/g, 'var(--th-snow)'),
    // tartufo di Pizzo: gelato a palla col cuore di cioccolato e cacao
    'tartufo-pizzo': () => P.plate({ x: 30, y: 60, rx: 22, ry: 7 }) + circ(30, 42, 16, 'choco', 1.4) + path('M30 42L46 42A16 16 0 0 1 30 58Z', 'none', 0)
      + path('M30 42H46A16 16 0 0 1 38 56Z', 'cream-2', 1) + circ(37, 47, 3, 'coffee', .8) + dots([[22, 34], [28, 30], [36, 32], [24, 44]], .9, 'coffee') + face(26, 42, .7).replace(/var\(--th-ink\)/g, 'var(--th-cream)'),
    // liquirizia di Calabria: radici e rotelline nere
    liquirizia: () => [[18, 46], [42, 46], [30, 60]].map(([x, y]) => circ(x, y, 9, 'black', 1.2) + line(`M${x} ${y}m-1 0a1 1 0 1 1 2 0a3 3 0 1 1 -6 0a5 5 0 1 1 10 0`, 'grey-2', 1)).join('')
      + each(3, (i) => g(rect(-2, -14, 4, 28, 'wood', 1.1, 1.6) + line('M0 -12V12', 'wood-2', .7), `translate(${20 + i * 10} 24) rotate(${-30 + i * 30})`)),
    // bergamotto di Reggio Calabria con la foglia
    bergamotto: () => P.fruit({ x: 30, y: 46, r: 17, fill: 'yellow', kind: 'round', leaf: false }) + P.leaf({ x: 31, y: 28, len: 14, rot: -40, fill: 'green' }) + P.leaf({ x: 31, y: 28, len: 12, rot: -150, fill: 'leaf' })
      + dots([[22, 52], [36, 56], [40, 44], [26, 40]], .9, 'gold-2') + face(30, 48, .9),
    // cedro di Santa Maria del Cedro: grande e bitorzoluto
    cedro: () => path('M14 36C14 26 24 22 32 24C44 26 50 36 48 48C46 62 30 66 22 60C14 54 12 46 14 36Z', 'yellow', 1.4) + P.leaf({ x: 26, y: 24, len: 14, rot: -60, fill: 'green' })
      + dots([[20, 34], [26, 30], [36, 32], [42, 42], [40, 54], [24, 56], [18, 46]], 1.6, 'cheese') + face(31, 46, .9),
    // fichi secchi a crocetta (fichi di Cosenza)
    fichi: () => P.leaf({ x: 6, y: 64, len: 48, rot: -10, fill: 'green' }) + [[22, 40], [38, 44]].map(([x, y]) => path(`M${x} ${y - 14}C${x + 10} ${y - 8} ${x + 12} ${y + 8} ${x} ${y + 12}C${x - 12} ${y + 8} ${x - 10} ${y - 8} ${x} ${y - 14}Z`, 'purple', 1.3) + line(`M${x} ${y - 14}v-4`, 'wood-2', 1.4)).join('')
      + path('M30 52C34 46 42 48 44 54C40 60 32 58 30 52Z', 'crust', 1) + dots([[36, 53], [39, 52], [37, 55]], .7, 'red'),
    // lira calabrese: lo strumento ad arco a tre corde
    lira: () => path('M30 12C40 12 44 20 42 30C40 38 44 46 42 56C40 66 20 66 18 56C16 46 20 38 18 30C16 20 20 12 30 12Z', 'wood', 1.3) + path('M26 14h8v-6h-8Z', 'wood-2', 1)
      + line('M27 16V60M30 16V60M33 16V60', 'cream', .7) + circ(24, 40, 1.8, 'ink', 0) + circ(36, 40, 1.8, 'ink', 0) + rect(24, 52, 12, 2.6, 'wood-2', .8) + line('M8 36Q30 26 54 40', 'wood-2', 1.4),
  };
  P.region({
    id: 'it-calabria', name: 'th_r_calabria', deck: 'napoletane', icons: I,
    names: {
      'bronzi-riace': ['Riace Bronzes', 'Bronzi di Riace'], tropea: ['Tropea', 'Tropea'], 'le-castella': ['Le Castella castle', 'Castello di Le Castella'], 'cattolica-stilo': ['Cattolica of Stilo', 'Cattolica di Stilo'],
      'pesce-spada': ['Swordfish', 'Pesce spada'], sila: ['Sila', 'Sila'], peperoncino: ['Calabrian chili', 'Peperoncino'], nduja: ["'Nduja", "'Nduja"], 'cipolla-tropea': ['Tropea red onion', 'Cipolla di Tropea'],
      'tartufo-pizzo': ['Tartufo of Pizzo', 'Tartufo di Pizzo'], liquirizia: ['Calabrian liquorice', 'Liquirizia'], bergamotto: ['Bergamot', 'Bergamotto'], cedro: ['Citron', 'Cedro'], fichi: ['Dried figs', 'Fichi secchi'], lira: ['Calabrian lyre', 'Lira calabrese'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
