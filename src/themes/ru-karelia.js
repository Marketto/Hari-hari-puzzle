/* Tema "Repubblica di Carelia", distretto Nord-Ovest: Kiži, Valaam, la cascata di Kivač, il canyon di marmo di Ruskeala,
 * i petroglifi dell'Onega, la foca del Ladoga, le Acque Marziali di Pietro, il kantele e il Kalevala, la betulla careliana,
 * la šungite, le kalitki. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-karelia', [
    ['kizhi', () => R.kizhi({ x: 30, base: 72 }), 'Kizhi Pogost', 'Kiži', 'Кижи'],
    ['valaam', () => P.sea({ y: 60, fill: 'sea-2' }) + path('M4 62V52Q30 44 56 52V62Z', 'cypress', 1.1) + R.church({ x: 30, base: 52, w: 26, h: 14, wall: 'snow', dome: 'blue', domes: 5 }) + P.tree({ x: 8, base: 54, h: 16, kind: 'fir' }), 'Valaam Monastery', 'Monastero di Valaam', 'Валаам'],
    ['kivach', () => R.waterfall({ x: 30, y: 18, h: 40, w: 12, rock: 'rock' }) + R.taiga({ y: 18, n: 4, h: 12, x1: 4, x2: 56 }), 'Kivach waterfall', 'Cascata di Kivač', 'Водопад Кивач'],
    ['ruskeala', () => path('M4 30H56V72H4Z', 'snow', 1.2) + path('M10 36H50V66H10Z', 'lagoon', 1.1) + each(4, (i) => line(`M${10 + i * 12} 30v6`, 'grey', 1)) + line('M4 30h52', 'grass', 3) + P.boat({ x: 30, y: 56, w: 12, fill: 'red' }) + R.taiga({ y: 30, n: 4, h: 14 }), 'Ruskeala marble canyon', 'Canyon di marmo di Ruskeala', 'Рускеала'],
    ['petroglyphs', () => path('M4 34C14 26 46 26 56 34V72H4Z', 'rock', 1.2) + line('M30 38C24 40 24 54 30 56C36 54 36 40 30 38ZM30 56L26 66M30 56L34 66M25 46l-8 -3M35 46l8 -3', 'wood-2', 1.6) + R.bird2({ x: 46, y: 60, k: .3, kind: 'swan', fill: 'rock' }).replace(/var\(--th-snow\)/g, 'var(--th-rock)'), 'Onega petroglyphs', 'Petroglifi dell\'Onega', 'Онежские петроглифы'],
    ['ladoga-seal', () => P.sea({ y: 60, fill: 'sea-2' }) + R.seal({ x: 30, y: 50, k: 1, fill: 'grey-2', belly: 'grey' }) + path('M4 62h18l-4 -6h-10Z', 'rock', 1), 'Ladoga ringed seal', 'Foca del Ladoga', 'Ладожская нерпа'],
    ['martial-waters', () => P.temple({ x: 30, base: 64, w: 32, h: 22, cols: 4, fill: 'snow', pediment: true }) + rect(26, 52, 8, 12, 'lagoon', 1) + line('M30 52v-4', 'sky', 1.6) + R.taiga({ y: 66, n: 2, h: 16, x1: 4, x2: 56 }), 'Martial Waters, first Russian spa', 'Acque Marziali, la prima stazione termale russa', 'Марциальные воды'],
    ['kalitka', () => P.plate({ x: 30, y: 58, rx: 24, ry: 9 }) + R.pie({ kind: 'kalitka', y: 52, inner: 'cheese' }), 'Karelian kalitka', 'Kalitka careliana', 'Калитки'],
    ['lingonberry', () => R.berries({ kind: 'lingonberry' }), 'Lingonberries', 'Mirtilli rossi (brusnika)', 'Брусника'],
    ['karelian-birch', () => rect(8, 30, 44, 34, 'honey', 1.3, 3) + each(6, (i) => P.ell(14 + (i % 3) * 16, 38 + Math.floor(i / 3) * 14, 4, 2.4, 'none', .8, 30)) + dots([[18, 46], [34, 40], [44, 52], [24, 56]], 1.4, 'wood') + path('M8 30L14 24H46L52 30Z', 'honey', 1.2), 'Karelian birch box', 'Scatola di betulla careliana', 'Карельская берёза'],
    ['kantele', () => g(path('M-20 8L-18 -6L16 -14L22 -2L16 10Z', 'wood', 1.2) + each(5, (i) => line(`M-16 ${-4 + i * 2.6}L18 ${-10 + i * 4.2}`, 'snow', .6)) + circ(-6, 2, 3, 'wood-2', .8), 'translate(30 40) rotate(-8)'), 'Kantele and the Kalevala', 'Kantele e il Kalevala', 'Кантеле'],
    ['shungite', () => path('M12 56L16 34L30 24L46 32L50 54L34 64Z', 'black', 1.3) + line('M16 34L30 40L46 32M30 40L34 64', 'grey-2', .9) + P.sparkle(46, 22, 2.6, 'snow') + face(30, 48, .7).replace(/var\(--th-ink\)/g, 'var(--th-snow)'), 'Shungite stone', 'Pietra di šungite', 'Шунгит'],
    ['kalakeitto', () => R.soup({ soup: 'fish', garnish: 'fish', band: 'blue' }), 'Karelian fish soup (kalakeitto)', 'Zuppa di pesce careliana', 'Карельская уха (калакейтто)'],
    ['ladoga-skerries', () => P.sea({ y: 40, fill: 'sea-2', bottom: 75 }) + [[14, 52, 10], [36, 46, 14], [48, 62, 8]].map(([x, y, w]) => path(`M${x - w} ${y + 4}Q${x} ${y - w * .6} ${x + w} ${y + 4}Z`, 'rock', 1.1) + P.tree({ x, base: y - w * .2, h: w * 1.2, kind: 'fir' })).join(''), 'Ladoga skerries', 'Scogli del Ladoga', 'Ладожские шхеры'],
    ['karelian-bear', () => R.bear({ x: 30, y: 46, k: .9, fill: 'wood-2', belly: 'wood', fish: 'sky' }) + R.taiga({ y: 72, n: 2, h: 14, x1: 44, x2: 56 }), 'Karelian brown bear', 'Orso bruno della Carelia', 'Карельский медведь'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
