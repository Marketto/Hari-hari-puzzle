/* Tema "Oblast' di Tambov", distretto Centrale: il lupo di Tambov del modo di dire, il palazzo Aseev, il monastero di
 * Kazan', Deržavin governatore, Ivanovka di Rachmaninov, Mičurin e i suoi frutteti a Mičurinsk, il prosciutto di Tambov.
 * docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-tambov', [
    ['kazan-monastery-tambov', () => R.kwall({ x1: 4, x2: 56, y: 58, base: 70, fill: 'snow', merlon: '' }) + R.church({ x: 22, base: 58, w: 22, h: 12, wall: 'snow', dome: 'gold', domes: 5 }) + R.belfry({ x: 44, base: 70, w: 12, h: 64, tiers: 5, top: 'spire', dome: 'gold', spire: .35, fill: 'snow' }), 'Kazan Monastery of Tambov', 'Monastero di Kazan\' a Tambov', 'Казанский монастырь'],
    ['aseev-palace', () => rect(8, 40, 44, 28, 'cream', 1.2) + path('M6 40H54L50 36H10Z', 'grey', 1) + R.ktower({ x: 30, base: 40, w: 10, h: 10, fill: 'cream', roof: 'grey-2', top: 'onion', merlon: '' }) + P.windows(11, 46, 38, 14, 7, 2, { ww: 2.6, wh: 5 }) + P.ground(70, 'grass'), 'Aseev palace', 'Palazzo Aseev', 'Усадьба Асеева'],
    ['transfiguration-tambov', () => R.church({ x: 30, base: 70, w: 36, h: 24, wall: 'snow', dome: 'gold', domes: 3, drum: 1.4 }), 'Transfiguration Cathedral of Tambov', 'Cattedrale della Trasfigurazione di Tambov', 'Спасо-Преображенский собор'],
    ['derzhavin', () => R.statue({ x: 30, base: 72, kind: 'person', fill: 'copper', ped: 'grey', k: 1.4 }) + path('M24 34l-4 6 6 -2Z', 'copper', .8), 'Derzhavin monument', 'Monumento a Deržavin', 'Памятник Державину'],
    ['tambov-wolf', () => R.beast({ x: 32, y: 46, k: 1.2, fill: 'grey-2', belly: 'smoke', ears: 'point', tail: 'bushy', legs: 'grey-2', snout: 'long' }) + path('M44 12a8 8 0 1 0 6 12a6 6 0 1 1 -6 -12Z', 'yellow', 1) + P.ground(70, 'snow'), 'Tambov wolf', 'Lupo di Tambov', 'Тамбовский волк'],
    ['ivanovka', () => rect(10, 44, 40, 24, 'snow', 1.2) + path('M8 44L30 32L52 44Z', 'green', 1.2) + P.temple({ x: 30, base: 68, w: 14, h: 22, cols: 4, fill: 'snow' }) + P.tree({ x: 54, base: 70, h: 26, kind: 'round' }) + P.ground(70, 'grass'), "Rachmaninoff's estate Ivanovka", 'Ivanovka, tenuta di Rachmaninov', 'Ивановка, усадьба Рахманинова'],
    ['rachmaninoff', () => rect(6, 50, 48, 14, 'snow', 1.3) + each(12, (i) => line(`M${10 + i * 4} 50v14`, 'grey', .6)) + each(7, (i) => rect(12.6 + i * 6, 50, 2.4, 8, 'black', 0)) + each(4, (i) => path(`M${12 + i * 10} ${36 - (i % 2) * 6}h2v-8l4 -1.4v8`, 'ink', .7)), 'Music of Rachmaninoff', 'La musica di Rachmaninov', 'Музыка Рахманинова'],
    ['michurin-garden', () => [[18, 44], [42, 44]].map(([x, y]) => rect(x - 1.6, y + 6, 3.2, 20, 'wood', 1) + circ(x, y, 11, 'leaf', 1.1) + dots([[x - 4, y], [x + 4, y + 3]], 2, 'red') + dots([[x, y - 4]], 2, 'yellow')).join('') + P.person({ x: 30, base: 72, k: .5, robe: 'grey', hat: 'cap', hatFill: 'snow', hair: 'snow' }) + P.ground(72, 'grass'), 'Michurin\'s orchards at Michurinsk', 'I frutteti di Mičurin a Mičurinsk', 'Сады Мичурина'],
    ['michurin-pear-apple', () => P.fruit({ x: 22, y: 46, r: 12, fill: 'yellow', kind: 'pear' }) + P.fruit({ x: 40, y: 50, r: 11, fill: 'red-2', kind: 'apple', leaf: false }) + face(22, 50, .55) + face(40, 52, .55), 'Michurin pears and apples', 'Pere e mele di Mičurin', 'Мичуринские груши и яблоки'],
    ['tambov-ham', () => path('M10 30C20 18 44 22 50 40C54 54 44 64 30 62C16 60 8 44 10 30Z', 'ham', 1.3) + path('M10 30C8 22 14 18 18 20L16 30Z', 'cream', 1) + line('M18 40q12 -6 24 4', 'meat', 1.2) + rect(12, 22, 6, 4, 'cream', .8, 1) + face(32, 46, .85), 'Tambov ham', 'Prosciutto di Tambov', 'Тамбовский окорок'],
    ['tsna', () => R.river({ fill: 'sea', bank: 'grass' }) + P.tree({ x: 46, base: 30, h: 16, kind: 'round', fill: 'green' }) + P.boat({ x: 30, y: 52, w: 10, fill: 'wood' }), 'Tsna river', 'Fiume Cna', 'Река Цна'],
    ['tambov-pines', () => [12, 24, 36, 48].map((x, i) => P.tree({ x, base: 70, h: 40 + (i % 2) * 8, kind: 'fir', fill: i % 2 ? 'cypress' : 'green-2' })).join('') + P.ground(70, 'sand'), 'Tambov pine forest', 'Pinete di Tambov', 'Тамбовский бор'],
    ['rye-sheaf', () => each(9, (i) => line(`M${30 + (i - 4) * 1.4} 72L${30 + (i - 4) * 3.6} 26`, 'gold', 1.4)) + each(9, (i) => P.ell(30 + (i - 4) * 3.6, 22, 1.6, 4.4, 'honey', .7, (i - 4) * 6)) + rect(24, 50, 12, 4, 'wood-2', .9) + face(30, 60, .6), 'Rye sheaf', 'Covone di segale', 'Ржаной сноп'],
    ['tambov-honey', () => R.honey({ kind: 'pot', fill: 'wood', x: 30, base: 70 }), 'Tambov honey', 'Miele di Tambov', 'Тамбовский мёд'],
    ['sbiten', () => R.samovar({ x: 30, base: 72, fill: 'copper', pot: 'wine' }) + P.steam(30, 14), 'Sbiten hot honey drink', 'Sbiten\', bevanda calda al miele', 'Сбитень'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
