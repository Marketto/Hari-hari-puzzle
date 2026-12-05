/* Tema "Repubblica del Baškortostan", distretto del Volga: il monumento a Salavat Julaev, la moschea Ljalja-Tjul'pan, la
 * grotta di Šul'gan-Taš con le pitture, lo šichan Toratau, il lago Asly-Kul', l'apicoltura nei tronchi (bort'), il miele,
 * il kumys, il kuraj, il bešbarmak, il cavallo baschiro, Akbuzat (il cavallo alato dell'epica), la jurta, il kazy, il
 * ricamo baschiro. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-bashkortostan', [
    ['salavat-yulaev', () => P.sea({ y: 64, fill: 'sea', foam: false }) + path('M4 64V52Q30 44 56 52V64Z', 'grass', 1.1) + R.statue({ x: 30, base: 52, kind: 'rider', fill: 'grey-2', ped: 'stone', k: .95 }), 'Salavat Yulaev monument, Ufa', 'Monumento a Salavat Julaev a Ufa', 'Памятник Салавату Юлаеву'],
    ['lyalya-tyulpan', () => [16, 44].map((x) => rect(x - 2.4, 22, 4.8, 48, 'snow', 1.1) + path(`M${x - 5} 22C${x - 6} 14 ${x - 2} 10 ${x} 6C${x + 2} 10 ${x + 6} 14 ${x + 5} 22Z`, 'pink', 1.1)).join('') + rect(20, 52, 20, 18, 'snow', 1.2) + R.onion({ x: 30, y: 52, w: 14, fill: 'pink', h: .8, top: 'crescent' }) + P.ground(70, 'grass'), 'Lyalya-Tyulpan Mosque, Ufa', 'Moschea Ljalja-Tjul\'pan a Ufa', 'Мечеть Ляля-Тюльпан'],
    ['shulgan-tash', () => path('M4 72V22Q30 10 56 22V72Z', 'rock', 1.2) + path('M12 72V40Q30 24 48 40V72Z', 'navy', 1.1) + R.mammoth({ x: 30, y: 54, k: .45, fill: 'red' }).replace(/var\(--th-ink\)/g, 'var(--th-red-2)'), 'Shulgan-Tash cave paintings', 'Le pitture della grotta di Šul\'gan-Taš', 'Пещера Шульган-Таш'],
    ['toratau', () => path('M4 66C14 50 20 30 30 24C40 30 46 50 56 66Z', 'leaf', 1.2) + R.steppe({ y: 66, fill: 'grass', grass: 'green-2' }) + P.sun(46, 16, 4), 'Shikhan Toratau', 'Lo šichan Toratau', 'Шихан Торатау'],
    ['asly-kul', () => P.lake({ x: 30, y: 56, rx: 24, ry: 10, fill: 'sea-2' }) + P.hills({ y: 34, fill: 'olive', fill2: 'grass' }).replace(/V75/g, 'V48') + P.boat({ x: 40, y: 58, w: 10, fill: 'snow', sail: 'red' }), 'Lake Asly-Kul', 'Lago Asly-Kul\'', 'Озеро Аслыкуль'],
    ['bort', () => rect(22, 14, 16, 58, 'wood', 1.3) + rect(26, 30, 8, 12, 'wood-2', 1) + line('M22 26h16M22 46h16', 'wood-2', .8) + R.bee(18, 34) + R.bee(44, 28) + R.bee(40, 44) + P.ground(72, 'grass'), 'Wild-hive beekeeping in tree trunks (bort)', 'Apicoltura nei tronchi (bort\')', 'Бортничество'],
    ['bashkir-honey', () => R.honey({ kind: 'pot', fill: 'tan', x: 30, base: 70 }), 'Bashkir honey', 'Miele baschiro', 'Башкирский мёд'],
    ['kumis', () => g(path('M-14 -16C-18 -4 -18 12 -10 18H10C18 12 18 -4 14 -16Z', 'tan', 1.3) + rect(-8, -24, 16, 8, 'tan', 1.1) + each(3, (i) => line(`M-14 ${-6 + i * 8}h28`, 'red', 1, ' stroke-dasharray="2 1.4"')), 'translate(26 48)') + P.bowl({ x: 46, y: 58, w: 14, h: 7, fill: 'wood', band: '', food: 'snow' }), 'Kumis in a leather flask', 'Kumys nell\'otre di cuoio', 'Кумыс'],
    ['kuray', () => R.flute({ x: 30, y: 40, rot: 26, fill: 'olive', holes: 5 }) + each(3, (i) => path(`M${44 + i * 3} ${18 - i * 4}h2v-5l3 -1v5`, 'ink', .6)), 'Kuray reed flute', 'Kuraj, il flauto di canna', 'Курай'],
    ['beshbarmak', () => P.plate({ x: 30, y: 56, rx: 24, ry: 10 }) + each(5, (i) => rect(12 + i * 7, 50, 6, 6, 'pasta', .8, 1)) + [[24, 46], [34, 46]].map(([x, y]) => rect(x - 4, y - 3, 8, 6, 'meat', .9, 2)).join('') + line('M20 44h4M36 44h4', 'snow', 1) + face(30, 60, .5), 'Beshbarmak', 'Bešbarmak', 'Бешбармак'],
    ['bashkir-horse', () => R.horse({ x: 34, y: 46, k: 1.15, fill: 'tan', mane: 'wood-2' }) + R.steppe({ y: 66 }), 'Bashkir horse', 'Cavallo baschiro', 'Башкирская лошадь'],
    ['akbuzat', () => R.horse({ x: 32, y: 46, k: 1.05, fill: 'snow', mane: 'gold' }) + path('M30 40C32 26 42 16 52 14C48 22 46 28 40 34C46 32 50 34 52 36C44 40 38 42 32 44Z', 'snow', 1.1) + P.sparkle(12, 18, 2.4) + P.cloud(14, 64, .8), 'Akbuzat, the winged horse of the epic', 'Akbuzat, il cavallo alato dell\'epica', 'Акбузат'],
    ['bashkir-yurt', () => R.yurt({ x: 30, base: 68, w: 40, h: 16, fill: 'snow', band: 'green' }) + R.steppe({ y: 70, fill: 'grass', grass: 'green-2' }), 'Bashkir yurt', 'Jurta baschira', 'Башкирская юрта'],
    ['kazy', () => P.plate({ x: 30, y: 58, rx: 24, ry: 9 }) + P.salami({ x: 28, y: 46, w: 34, h: 12, fill: 'wine', rot: -10 }) + each(3, (i) => ell(16 + i * 12, 58, 4, 3, 'ham', .8)) + face(28, 46, .55).replace(/var\(--th-ink\)/g, 'var(--th-snow)'), 'Kazy horse-meat sausage', 'Kazy, salsiccia di cavallo', 'Казы'],
    ['bashkir-embroidery', () => R.cloth({ kind: 'embroidery', fill: 'green', fill2: 'gold' }).replace(/var\(--th-snow\)/, 'var(--th-red)'), 'Bashkir embroidery', 'Ricamo baschiro', 'Башкирская вышивка'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
