/* Tema "Repubblica di Mordovia", distretto del Volga: la cattedrale di San Teodoro Ušakov a Saransk, il monastero di
 * Sanaksar, il museo dello scultore Stepan Ėrz'ja, il costume e la cintura puláj delle donne erzja e mokša, i pačat',
 * la birra poza, il pane kši, il ricamo, l'eroe Tjuštja, il flauto veškema, il fiume Mokša, il parco Smol'nyj, la
 * fontana del Millennio. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-mordovia', [
    ['ushakov-cathedral', () => R.church({ x: 30, base: 70, w: 38, h: 26, wall: 'snow', dome: 'gold', domes: 5, drum: 1.3, trim: 'sky' }), 'Cathedral of St Theodore Ushakov, Saransk', 'Cattedrale di San Teodoro Ušakov a Saransk', 'Собор Феодора Ушакова'],
    ['sanaksar', () => R.kwall({ x1: 4, x2: 56, y: 56, base: 70, fill: 'snow', merlon: '' }) + R.church({ x: 26, base: 56, w: 24, h: 14, wall: 'snow', dome: 'green', domes: 5 }) + R.belfry({ x: 50, base: 70, w: 8, h: 40, tiers: 3, top: 'onion', dome: 'green' }), 'Sanaksar Monastery', 'Monastero di Sanaksar', 'Санаксарский монастырь'],
    ['erzya-sculpture', () => rect(14, 62, 32, 8, 'stone', 1.1) + path('M18 62C16 44 20 26 30 22C40 26 44 44 42 62Z', 'wood', 1.3) + each(4, (i) => path(`M${20 + i * 5} 30q2 10 0 30`, 'none', .8)) + circ(26, 38, 1.4, 'wood-2', 0) + circ(34, 38, 1.4, 'wood-2', 0) + line('M30 40v6M27 50q3 2 6 0', 'wood-2', 1), 'Stepan Erzya museum (sculpture in wood)', 'Museo di Stepan Ėrz\'ja (scultura in legno)', 'Музей Степана Эрьзи'],
    ['erzya-costume', () => P.person({ x: 30, base: 74, k: 1.1, robe: 'snow', hat: 'none', hair: 'hair', blouse: 'snow' }) + path('M18 30C18 16 42 16 42 30L38 26H22Z', 'red', 1.1) + line('M20 52h20M20 58h20', 'red', 1.6) + line('M20 55h20', 'black', 1), 'Erzya women\'s costume', 'Costume femminile erzja', 'Эрзянский костюм'],
    ['pulai', () => path('M10 30H50V40C50 44 10 44 10 40Z', 'black', 1.3) + each(6, (i) => line(`M${12 + i * 6.6} 42v20`, i % 2 ? 'red' : 'black', 2)) + each(5, (i) => circ(14 + i * 8, 34, 2, 'grey', .6)) + each(6, (i) => circ(12 + i * 6.6, 64, 1.6, 'red', .5)), 'Pulai belt ornament', 'Puláj, l\'ornamento a cintura', 'Пулай'],
    ['pachat', () => R.bliny({ top: 'butter', plate: 'red' }).replace(/var\(--th-cheese\)/g, 'var(--th-bread)'), 'Pachat pancakes', 'Pačat\', le frittelle mordvine', 'Пачат'],
    ['poza', () => g(path('M-12 -14H12L10 16H-10Z', 'wood', 1.3) + line('M-11 -4h22M-10.4 8h20.8', 'wood-2', 1.6) + ell(0, -14, 12, 3, 'honey', 1), 'translate(24 48)') + P.glass({ x: 46, base: 64, h: 16, w: 10, kind: 'tumbler', drink: 'honey' }), 'Poza rye-honey drink', 'Poza, bevanda di segale e miele', 'Поза'],
    ['kshi', () => P.plate({ x: 30, y: 60, rx: 24, ry: 8, rim: 'red' }) + path('M10 58C10 40 50 40 50 58Z', 'bread', 1.3) + line('M16 50q14 -8 28 0', 'crust', 1.2) + face(30, 52, .8), 'Kshi festive bread', 'Kši, il pane della festa', 'Кши'],
    ['mordovian-embroidery', () => R.cloth({ kind: 'embroidery', fill: 'black', fill2: 'red' }), 'Mordovian embroidery', 'Ricamo mordvino', 'Мордовская вышивка'],
    ['tyushtya', () => P.person({ x: 30, base: 74, k: 1.1, robe: 'grey', hat: 'cone', hatFill: 'black', hair: 'hair' }) + line('M44 70L50 30', 'wood', 2) + path('M48 30L54 22L52 32Z', 'grey', .8), 'Tyushtya, the Erzya-Moksha hero', 'Tjuštja, l\'eroe erzja e mokša', 'Тюштя'],
    ['veshkema', () => R.flute({ x: 30, y: 42, rot: -30, fill: 'tan', holes: 4 }) + R.flute({ x: 38, y: 44, rot: -30, fill: 'tan', holes: 3 }), 'Veshkema twin pipe', 'Veškema, il flauto doppio', 'Вешкема'],
    ['moksha-river', () => R.river({ fill: 'sea-2', bank: 'leaf' }) + P.tree({ x: 46, base: 30, h: 14, kind: 'round', fill: 'green' }) + R.bird2({ x: 16, y: 52, k: .35, kind: 'duck' }), 'Moksha river', 'Fiume Mokša', 'Река Мокша'],
    ['smolny-park', () => [12, 24, 36, 48].map((x, i) => P.tree({ x, base: 70, h: 40 + (i % 2) * 6, kind: 'fir', fill: 'green-2' })).join('') + R.beast({ x: 30, y: 62, k: .4, fill: 'tan', antlers: 'moose', ears: 'long' }) + P.ground(70, 'grass'), 'Smolny national park', 'Parco nazionale Smol\'nyj', 'Национальный парк Смольный'],
    ['millennium-fountain', () => P.ground(70, 'stone') + ell(30, 62, 24, 6, 'stone', 1.2) + ell(30, 60, 20, 4, 'sea', .9) + each(5, (i) => line(`M${14 + i * 8} 60q0 -14 ${i < 2 ? 4 : i > 2 ? -4 : 0} -22`, 'sky', 1.4)), 'Millennium Square fountain, Saransk', 'La fontana della piazza del Millennio a Saransk', 'Фонтан на площади Тысячелетия'],
    ['mordovian-pumpkin', () => R.veg({ kind: 'pumpkin' }), 'Mordovian pumpkin porridge harvest', 'Zucca per la pappa mordvina', 'Тыква для мордовской каши'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
