/* Tema "Oblast' di Brjansk", distretto Centrale: il monastero di Svensk sulla Desna, la casa di Tjutčev a Ovstug, i
 * locomotori di Bežica, la foresta di Brjansk, il cristallo di Djat'kovo, le patate e i draniki. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-bryansk', [
    ['svensky', () => P.sea({ y: 64, fill: 'sea-2', foam: false }) + R.kwall({ x1: 6, x2: 54, y: 52, base: 64, fill: 'snow', merlon: '' }) + R.church({ x: 26, base: 52, w: 22, h: 14, domes: 5, dome: 'gold', wall: 'snow' }) + R.belfry({ x: 46, base: 52, w: 8, h: 30, tiers: 3, dome: 'gold' }), 'Svensky Monastery on the Desna', 'Monastero di Svensk', 'Свенский монастырь'],
    ['ovstug', () => P.temple({ x: 30, base: 64, w: 44, h: 20, cols: 6, fill: 'cream' }) + rect(6, 64, 48, 4, 'stone-2', 1) + P.tree({ x: 52, base: 66, h: 26, kind: 'round', fill: 'leaf' }) + P.ground(70, 'grass'), "Tyutchev's estate at Ovstug", 'Tenuta di Tjutčev a Ovstug', 'Усадьба Тютчева в Овстуге'],
    ['pokrovsky', () => R.church({ x: 30, base: 70, w: 30, h: 22, wall: 'snow', dome: 'green', domes: 5 }) + R.belfry({ x: 52, base: 70, w: 6, h: 32, tiers: 3, dome: 'green' }), 'Pokrovsky Cathedral', 'Cattedrale dell\'Intercessione', 'Покровский собор'],
    ['bezhitsa-loco', () => R.train({ x: 30, y: 58, fill: 'red', fill2: 'green', smoke: false }) + rect(4, 66, 52, 3, 'stone-2', 1), 'Bezhitsa locomotive works', 'Locomotive di Bežica', 'Брянский машиностроительный завод'],
    ['bryansk-forest', () => R.taiga({ y: 70, n: 6, h: 40, fill: 'cypress' }) + P.ground(70, 'grass'), 'Bryansk Forest', 'Foresta di Brjansk', 'Брянский лес'],
    ['desna', () => R.river({ fill: 'sea-2', bank: 'leaf' }) + P.tree({ x: 14, base: 30, h: 14, kind: 'round', fill: 'green' }) + P.tree({ x: 46, base: 56, h: 14, kind: 'round', fill: 'green' }), 'Desna river', 'Fiume Desna', 'Река Десна'],
    ['dyatkovo-crystal', () => R.gem({ kind: 'crystal', x: 30, y: 44 }) + rect(16, 64, 28, 4, 'ice', 1, 2), 'Dyatkovo crystal', 'Cristallo di Djat\'kovo', 'Дятьковский хрусталь'],
    ['potato', () => R.veg({ kind: 'potato', x: 24, y: 50 }) + ell(42, 56, 9, 7, 'crust', 1.1, -20) + P.leaf({ x: 40, y: 40, len: 10, rot: -60 }), 'Bryansk potatoes', 'Patate di Brjansk', 'Брянская картошка'],
    ['draniki', () => P.plate({ x: 30, y: 56, rx: 24, ry: 9 }) + [[-8, -2], [6, -4], [0, 3]].map(([a, b]) => ell(30 + a, 52 + b, 10, 5, 'crust', 1) + line(`M${24 + a} ${51 + b}l4 -1M${30 + a} ${53 + b}l4 -1`, 'wood', .7)).join('') + ell(42, 58, 4, 2, 'snow', .8) + face(30, 54, .7), 'Draniki potato pancakes', 'Draniki di patate', 'Драники'],
    ['porcini-bryansk', () => R.mushroom({ kind: 'porcini', x: 24 }) + R.mushroom({ kind: 'porcini', x: 44, base: 70 }), 'Forest porcini', 'Porcini del bosco', 'Белые грибы'],
    ['bilberry-bryansk', () => R.berries({ kind: 'blueberry' }), 'Bilberries', 'Mirtilli', 'Черника'],
    ['tyutchev-quill', () => rect(12, 46, 36, 24, 'cream', 1.2, 2) + each(4, (i) => line(`M16 ${52 + i * 4}h${24 - (i % 2) * 6}`, 'grey-2', .8)) + path('M38 50C44 34 50 20 56 12C52 24 48 36 40 52Z', 'snow', 1) + line('M40 52L54 16', 'grey', .7), "Tyutchev's poems", 'Le poesie di Tjutčev', 'Стихи Тютчева'],
    ['krasny-rog', () => rect(10, 44, 40, 24, 'snow', 1.2) + path('M8 44L30 32L52 44Z', 'green', 1.2) + R.ktower({ x: 30, base: 44, w: 8, h: 10, fill: 'snow', roof: 'green', top: 'cone', merlon: '' }) + P.windows(14, 50, 32, 12, 5, 2, { ww: 2.6, wh: 4 }) + P.ground(70, 'grass'), 'Krasny Rog estate of A. K. Tolstoy', 'Krasnyj Rog, tenuta di A. K. Tolstoj', 'Красный Рог'],
    ['bryansk-boar', () => R.beast({ x: 32, y: 48, k: 1.1, fill: 'wood-2', belly: 'wood', ears: 'point', tail: 'short', legs: 'wood-2', snout: 'tan', mane: 'black' }) + line('M18 44l-2 -4M14 44l-1 -4', 'snow', 1.4) + R.taiga({ y: 72, n: 3, h: 14, x1: 4, x2: 26 }), 'Wild boar of the Bryansk Forest', 'Cinghiale della foresta di Brjansk', 'Кабан Брянского леса'],
    ['kurgan-bryansk', () => P.hills({ y: 50, fill: 'grass', fill2: 'leaf' }) + R.obelisk({ x: 30, base: 56, h: 40, w: 7, fill: 'snow', top: 'gold' }), 'Kurgan on the Desna bank', 'Tumulo sulla Desna', 'Курган на Десне'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
