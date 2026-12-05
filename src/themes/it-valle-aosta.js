/* Tema "Valle d'Aosta": mazzo valdostane. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * monte-bianco, cervino, castello-fenis, forte-bard · stambecco, grolla, fontina · fonduta, lardo, tegole, genepy
 * · reine, sabot, arco-augusto, sci. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // Monte Bianco: la grande cupola di ghiaccio, la vetta più alta delle Alpi
    'monte-bianco': () => P.mountain({ pts: [[4, 68], [12, 46], [18, 40], [24, 30], [30, 26], [38, 28], [44, 36], [50, 44], [56, 68]], fill: 'mount', snow: 54 })
      + line('M20 44l4 6M40 38l-2 8M30 34v6', 'ice', 1.2) + face(31, 40, .9) + P.ground(70, 'grass'),
    // Cervino: la piramide di roccia con la punta piegata
    cervino: () => P.mountain({ pts: [[4, 68], [16, 50], [26, 30], [30, 12], [36, 16], [40, 30], [56, 68]], fill: 'rock', snow: 0 })
      + path('M26 30L30 12L36 16L40 30L36 26L32 32L28 26Z', 'snow', 1) + path('M16 50L22 42L26 48L20 54Z', 'snow', .9) + path('M44 46L48 50L42 52Z', 'snow', .9)
      + line('M30 34L28 64M36 32L44 58', 'mount-2', 1) + P.ground(70, 'grass'),
    // castello di Fénis: mura doppie, tante torri tonde e quadrate coi merli
    'castello-fenis': () => P.castle({ x: 30, base: 66, w: 44, h: 18, fill: 'stone', towers: 3, tw: 9, th: 30 })
      + P.tower({ x: 30, base: 66, w: 12, h: 42, fill: 'stone', top: 'merlons', windows: 2 }) + rect(4, 62, 52, 6, 'stone-2', 1.1) + P.merlons(4, 62, 52, 9, 'stone-2'),
    // Forte di Bard: fortezza a gradoni sulla rocca
    'forte-bard': () => path('M4 70L10 50L22 44L40 42L52 48L56 70Z', 'rock', 1.2) + rect(10, 38, 18, 10, 'stone', 1.1) + rect(24, 30, 18, 14, 'stone', 1.1) + rect(38, 36, 14, 10, 'stone', 1.1)
      + P.windows(12, 41, 14, 3, 4, 1, { ww: 2, wh: 3 }) + P.windows(26, 33, 14, 6, 4, 2, { ww: 2, wh: 3 }) + P.windows(40, 39, 10, 3, 3, 1, { ww: 2, wh: 3 })
      + path('M10 38L19 33L28 38ZM24 30L33 24L42 30ZM38 36L45 32L52 36Z', 'grey', 1),
    // stambecco del Gran Paradiso con le grandi corna
    stambecco: () => P.mountain({ pts: [[4, 70], [14, 54], [24, 60], [34, 50], [56, 70]], fill: 'rock' }) + P.critter({ x: 36, y: 42, k: 1.05, fill: 'tan', horns: 'ibex', ears: 'point', legs: 'wood-2', snout: 'tan' }),
    // grolla: la coppa dell'amicizia di legno con il coperchio e i beccucci
    grolla: () => path('M10 44C10 62 50 62 50 44Z', 'wood', 1.3) + ell(30, 44, 20, 5, 'wood-2', 1.1) + path('M14 44C14 32 46 32 46 44Z', 'wood', 1.3)
      + each(4, (i) => path(`M${16 + i * 9.4} 46l-1.6 -6h3.2Z`, 'wood-2', .9)) + circ(30, 30, 3, 'wood', 1) + line('M14 50q16 6 32 0', 'gold', 1.2) + path('M22 60L20 70H40L38 60Z', 'wood', 1.2) + face(30, 50, .7),
    // fontina: forma di formaggio con la crosta arancio
    fontina: () => P.cheese({ x: 30, y: 38, w: 44, h: 16, fill: 'cheese', rind: 'saffron', holes: true }) + face(30, 54, .9),
    // fonduta valdostana: pentolino, crostino di pane sulla forchetta lunga
    fonduta: () => path('M10 44C10 66 50 66 50 44Z', 'red', 1.3) + ell(30, 44, 20, 5, 'cheese', 1.1) + rect(50, 44, 8, 3, 'wood', 1, 1)
      + line('M30 42L44 14', 'grey', 1.4) + rect(26, 38, 8, 7, 'bread', 1, 1) + path('M26 42q4 4 8 0', 'cheese', .8) + P.steam(20, 34) + face(30, 54, .8),
    // lardo di Arnad: fette bianche con la venatura rosa e le erbe
    lardo: () => rect(6, 44, 48, 24, 'wood', 1.2, 4) + [[18, 50], [30, 46], [42, 50]].map(([x, y]) => rect(x - 7, y - 10, 12, 20, 'snow', 1.1, 1.4) + line(`M${x - 7} ${y + 6}h12`, 'ham', 2)).join('')
      + dots([[14, 42], [28, 38], [40, 42], [20, 46]], .9, 'basil') + face(30, 50, .6),
    // tegole: biscotti sottili e curvi come le tegole dei tetti
    tegole: () => each(4, (i) => path(`M${10 + i * 3} ${60 - i * 9}Q30 ${48 - i * 9} ${50 - i * 3} ${60 - i * 9}L${48 - i * 3} ${64 - i * 9}Q30 ${53 - i * 9} ${12 + i * 3} ${64 - i * 9}Z`, i % 2 ? 'bread' : 'crust', 1.2)) + face(30, 58, .6),
    // genepì: la piantina argentata delle rocce e il liquore
    genepy: () => P.bottle({ x: 22, base: 70, h: 50, w: 14, fill: 'lagoon', label: 'cream', kind: 'slim', cap: 'green' })
      + each(5, (i) => P.leaf({ x: 44, y: 64 - i * 7, len: 8, rot: i % 2 ? -50 : 230, fill: 'olive' })) + line('M44 68V30', 'olive', 1.4) + dots([[44, 28], [42, 32], [46, 33]], 1.6, 'yellow'),
    // bataille des reines: la mucca valdostana col campanaccio
    reine: () => P.critter({ x: 34, y: 46, k: 1.2, fill: 'black', belly: 'snow', horns: 'cow', ears: 'round', legs: 'black', snout: 'pinkstone' })
      + path('M14 50L12 60H22L20 50Z', 'gold', 1.1) + line('M14 44q3 4 6 0', 'red', 1.6) + P.ground(70, 'grass'),
    // sabot: lo zoccolo di legno intagliato della fiera di Sant'Orso
    sabot: () => path('M8 52C8 40 20 38 26 40L48 44C54 46 54 58 48 60H14C10 60 8 56 8 52Z', 'wood', 1.3) + path('M26 40C26 32 44 32 46 44Z', 'wood-2', 1.2)
      + line('M12 54q16 -4 38 0', 'wood-2', 1) + P.flower({ x: 20, y: 48, r: 3, fill: 'cream', center: 'red' }) + rect(12, 60, 8, 6, 'wood-2', 1) + rect(38, 60, 8, 6, 'wood-2', 1),
    // Arco d'Augusto ad Aosta, col tetto
    'arco-augusto': () => rect(8, 26, 44, 42, 'stone', 1.3) + path('M20 68V44a10 10 0 0 1 20 0V68Z', 'sky', 1.1) + P.column(12, 68, 40, 3, 'stone') + P.column(48, 68, 40, 3, 'stone')
      + path('M6 26L30 16L54 26Z', 'roof', 1.2) + line('M8 32h44', 'stone-2', 1) + P.ground(70, 'grass'),
    // sci e bastoncini sulla neve
    sci: () => g(rect(-2, -26, 4, 52, 'red', 1.1, 2) + path('M-2 -26q2 -6 4 0', 'red', 1), 'translate(24 42) rotate(-16)') + g(rect(-2, -26, 4, 52, 'red', 1.1, 2) + path('M-2 -26q2 -6 4 0', 'red', 1), 'translate(36 42) rotate(16)')
      + line('M14 70L22 16M46 70L38 16', 'grey-2', 1.4) + circ(15, 64, 2.4, 'none', 1) + circ(45, 64, 2.4, 'none', 1) + each(3, (i) => P.sparkle(12 + i * 18, 14 + (i % 2) * 8, 2.4, 'ice')),
  };
  P.region({
    id: 'it-valle-aosta', name: 'th_r_valle_aosta', deck: 'valdostane', icons: I,
    names: {
      'monte-bianco': ['Mont Blanc', 'Monte Bianco'], cervino: ['Matterhorn', 'Cervino'], 'castello-fenis': ['Fénis Castle', 'Castello di Fénis'], 'forte-bard': ['Fort Bard', 'Forte di Bard'],
      stambecco: ['Alpine ibex', 'Stambecco'], grolla: ['Grolla (friendship cup)', 'Grolla'], fontina: ['Fontina cheese', 'Fontina'], fonduta: ['Fondue', 'Fonduta valdostana'],
      lardo: ['Lardo di Arnad', 'Lardo di Arnad'], tegole: ['Tegole biscuits', 'Tegole'], genepy: ['Génépy', 'Genepì'], reine: ['Battle of the Queens cow', 'Bataille des reines'],
      sabot: ['Wooden clog', 'Sabot'], 'arco-augusto': ['Arch of Augustus', "Arco d'Augusto"], sci: ['Skis', 'Sci'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
