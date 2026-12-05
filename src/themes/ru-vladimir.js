/* Tema "Oblast' di Vladimir", distretto Centrale: l'Anello d'oro di pietra bianca (Porta d'oro, cattedrali della Dormizione
 * e di San Demetrio, chiesa dell'Intercessione sulla Nerl', Suzdal'), Il'ja Muromec, cristallo di Gus', lacche di Mstëra.
 * Significati in docs/themes.md. */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-vladimir', [
    ['golden-gate', () => R.gate({ x: 30, base: 70, w: 38, h: 30, fill: 'snow', top: 'dome', trim: 'gold' }) + P.ground(70, 'grass'), 'Golden Gate of Vladimir', 'Porta d\'oro di Vladimir', 'Золотые ворота'],
    ['assumption-vladimir', () => R.church({ x: 30, base: 70, w: 38, h: 24, wall: 'snow', dome: 'gold', domes: 5, drum: 1.3, trim: 'gold' }), 'Dormition Cathedral of Vladimir', 'Cattedrale della Dormizione', 'Успенский собор во Владимире'],
    ['dmitrievsky', () => R.church({ x: 30, base: 70, w: 30, h: 28, wall: 'stone', dome: 'gold', domes: 1, drum: 1.2 }) + each(3, (i) => dots([[16 + i * 10, 50], [19 + i * 10, 53], [16 + i * 10, 56]], .9, 'stone-2')), 'Cathedral of St Demetrius', 'Cattedrale di San Demetrio', 'Дмитриевский собор'],
    ['pokrova-nerl', () => P.sea({ y: 56, fill: 'lagoon', foam: false }) + R.church({ x: 30, base: 56, w: 20, h: 16, wall: 'snow', dome: 'grey', domes: 1, drum: 1.3 }) + g(R.church({ x: 30, base: 56, w: 20, h: 6, wall: 'ice', dome: 'ice', domes: 1, drum: .4 }), 'translate(0 112) scale(1 -1)').replace(/stroke-width="[\d.]+"/g, 'stroke-width=".4"'), 'Church of the Intercession on the Nerl', 'Chiesa dell\'Intercessione sulla Nerl\'', 'Покрова на Нерли'],
    ['suzdal', () => R.church({ x: 26, base: 70, w: 30, h: 20, wall: 'snow', dome: 'blue', domes: 5, stars: 'gold' }) + R.tentChurch({ x: 50, base: 70, w: 9, h: 48, fill: 'snow', roof: 'green', dome: 'gold' }), 'Suzdal Kremlin, Nativity Cathedral', 'Cremlino di Suzdal\'', 'Суздальский кремль'],
    ['ilya-muromets', () => R.statue({ x: 30, base: 72, kind: 'raised', fill: 'grey-2', ped: 'stone', k: 1.3 }) + path('M27 39l3 -10 3 10Z', 'grey', .8), 'Ilya Muromets monument, Murom', 'Il\'ja Muromec a Murom', 'Илья Муромец в Муроме'],
    ['suzdal-mill', () => R.windmill({ x: 24, base: 70 }) + R.isba({ x: 46, base: 70, w: 18, h: 12, shutter: 'green' }) + P.ground(70, 'grass'), 'Suzdal Museum of Wooden Architecture', 'Museo del legno di Suzdal\'', 'Музей деревянного зодчества'],
    ['pickles', () => path('M12 70L10 34H50L48 70Z', 'wood', 1.3) + line('M11 44h38M11 60h38', 'grey-2', 1.6) + ell(30, 34, 20, 4, 'olive', 1.1) + [[22, 30, -30], [32, 28, 20], [40, 31, -10]].map(([x, y, r]) => ell(x, y, 4, 8, 'green', 1, r)).join('') + line('M26 30l4 -6M36 28l2 -5', 'basil', 1) + face(30, 52, .8), 'Suzdal pickled cucumbers', 'Cetrioli salati di Suzdal\'', 'Суздальские огурцы'],
    ['medovukha', () => R.jug({ x: 28, base: 70, fill: 'wood', drink: 'honey', band: 'gold' }) + R.bee(46, 24), 'Suzdal mead (medovukha)', 'Idromele di Suzdal\'', 'Суздальская медовуха'],
    ['vladimir-cherry', () => R.berries({ kind: 'cherry', x: 30, y: 44 }), 'Vladimir cherries', 'Ciliegie di Vladimir', 'Владимирская вишня'],
    ['murom-kalach', () => R.bread2({ kind: 'kalach', x: 30, y: 46, fill: 'crust' }) + P.plate({ x: 30, y: 62, rx: 22, ry: 6, rim: 'red' }), 'Murom kalach', 'Kalač di Murom', 'Муромский калач'],
    ['gus-crystal', () => path('M18 20H42L38 40Q30 48 22 40Z', 'ice', 1.3) + rect(28.4, 44, 3.2, 14, 'ice', 1) + ell(30, 60, 10, 3, 'ice', 1.1) + line('M20 24l4 12M26 22l2 18M34 22l-2 18M40 24l-4 12', 'sky', .8) + P.sparkle(44, 18, 3, 'sky') + P.sparkle(14, 42, 2, 'sky'), 'Gus-Khrustalny crystal', 'Cristallo di Gus\'-Chrustal\'nyj', 'Гусевской хрусталь'],
    ['mstyora', () => R.paint({ obj: 'box', style: 'mstyora', y: 46 }), 'Mstyora lacquer miniature', 'Miniatura di Mstëra', 'Мстёрская миниатюра'],
    ['vladimir-horn', () => g(path('M-2 -24H2L4 14Q10 22 12 28H-12Q-10 22 -4 14Z', 'wood', 1.2) + each(4, (i) => circ(0, -14 + i * 6, 1, 'ink', 0)) + line('M-4 18h8', 'wood-2', .8), 'translate(30 42) rotate(20)') + each(3, (i) => path(`M${44 + i * 3} ${20 + i * 4}q3 -2 0 -4`, 'none', .9)), 'Vladimir horn', 'Corno di Vladimir', 'Владимирский рожок'],
    ['stone-lion', () => rect(8, 18, 44, 48, 'snow', 1.3, 2) + path('M14 56C14 44 20 38 28 40C30 32 40 30 44 38C48 44 46 56 46 56Z', 'stone', 1.1) + path('M40 32C46 28 50 36 46 40', 'none', 1) + each(5, (i) => line(`M${32 + i * 2.6} 32l1 -3`, 'stone-2', .9)) + circ(42, 38, .9, 'ink', 0) + line('M14 56q-4 -10 2 -14', 'stone-2', 1.2), 'White-stone lion carving', 'Leone di pietra bianca scolpito', 'Белокаменный лев'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
