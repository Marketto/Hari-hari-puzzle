/* Tema "Repubblica di Chakassia", distretto Siberiano: la diga Sajano-Šušenskaja, il kurgan di Salbyk, la stele Ulug
 * Churtujach Tas, i monti Sunduki, il lago Šira, il crollo di Tuim, il čatchan, la cattedrale della Trasfigurazione di
 * Abakan, la jurta, il lago Belë, il cavallo, il pettorale pogo, i petroglifi di Kazanovka, il larice, la lepre bianca.
 * docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-khakassia', [
    ['sayano-shushenskaya', () => path('M4 20H16L18 72H4ZM56 20H44L42 72H56Z', 'rock', 1.2) + path('M16 30Q30 26 44 30V64H16Z', 'stone', 1.3) + each(5, (i) => line(`M${20 + i * 5} 36v26`, 'stone-2', 1)) + P.sea({ y: 66, fill: 'sea', foam: true }), 'Sayano-Shushenskaya dam', 'La diga Sajano-Šušenskaja', 'Саяно-Шушенская ГЭС'],
    ['salbyk', () => R.steppe({ y: 64, fill: 'grass' }) + each(8, (i) => path(`M${8 + i * 6} 64V${44 + (i % 3) * 4}L${11 + i * 6} ${40 + (i % 3) * 4}L${14 + i * 6} ${44 + (i % 3) * 4}V64Z`, 'stone-2', 1)) + P.sun(46, 18, 5), 'Salbyk kurgan stone circle', 'Il cerchio di pietre del kurgan di Salbyk', 'Салбыкский курган'],
    ['ulug-khurtuyakh', () => path('M22 72V20Q30 14 38 20V72Z', 'stone', 1.3) + circ(26, 32, 1.6, 'wood-2', 0) + circ(34, 32, 1.6, 'wood-2', 0) + line('M30 34v5M26 44q4 3 8 0M24 54h12', 'wood-2', 1.2) + R.steppe({ y: 72, fill: 'grass' }), 'Ulug Khurtuyakh Tas stone idol', 'La stele Ulug Churtujach Tas', 'Улуг Хуртуях Тас'],
    ['sunduki', () => R.steppe({ y: 64, fill: 'grass' }) + [[16, 14, 16], [34, 18, 22], [50, 10, 12]].map(([x, w, h]) => rect(x - w / 2, 64 - h, w, h, 'terracotta', 1.2) + line(`M${x - w / 2} ${64 - h * .5}h${w}`, 'wine', .8)).join(''), 'Sunduki mountains', 'I monti Sunduki ("bauli")', 'Сундуки'],
    ['lake-shira', () => P.lake({ x: 30, y: 56, rx: 24, ry: 10, fill: 'sea' }) + R.steppe({ y: 46, fill: 'grass', grass: 'olive' }) + P.boat({ x: 30, y: 58, w: 12, fill: 'snow', sail: 'sky' }) + P.sun(46, 16, 4), 'Lake Shira', 'Lago Šira', 'Озеро Шира'],
    ['tuim', () => P.ground(40, 'grass') + path('M4 40H56V72H4Z', 'grass', 1) + ell(30, 54, 18, 12, 'rock', 1.2) + ell(30, 58, 12, 6, 'lagoon', 1) + R.taiga({ y: 40, n: 5, h: 12 }), 'Tuim sinkhole lake', 'Il lago nel crollo di Tuim', 'Туимский провал'],
    ['chatkhan', () => g(path('M-24 -5H24L22 5H-22Z', 'wood', 1.3) + each(6, (i) => line(`M-20 ${-3 + i}H20`, 'snow', .4)) + each(6, (i) => path(`M${-16 + i * 6} -5l-1.4 -3h2.8Z`, 'cream', .5)), 'translate(30 44) rotate(-10)') + each(3, (i) => path(`M${44 + i * 3} ${22 - i * 4}h2v-5l3 -1v5`, 'ink', .6)), 'Chatkhan zither', 'Il čatchan, la cetra chakassa', 'Чатхан'],
    ['abakan-cathedral', () => R.church({ x: 30, base: 70, w: 36, h: 24, wall: 'snow', dome: 'blue', domes: 5, drum: 1.2, stars: 'gold' }), 'Transfiguration Cathedral of Abakan', 'Cattedrale della Trasfigurazione di Abakan', 'Спасо-Преображенский собор Абакана'],
    ['khakass-yurt', () => R.yurt({ x: 30, base: 68, w: 36, h: 14, fill: 'wood', band: 'red', roof: 'tan' }) + R.steppe({ y: 70, fill: 'grass' }), 'Khakass yurt', 'La jurta chakassa', 'Хакасская юрта'],
    ['lake-belyo', () => P.lake({ x: 30, y: 54, rx: 24, ry: 9, fill: 'lagoon' }) + path('M24 54Q30 48 36 54Q30 58 24 54Z', 'grass', 1) + R.range({ peaks: [[16, 32], [42, 30]], base: 46, fill: 'olive' }), 'Lake Belyo with its island', 'Il lago Belë e la sua isola', 'Озеро Беле'],
    ['khakass-horse', () => R.horse({ x: 34, y: 46, k: 1.15, fill: 'wood-2', mane: 'black', socks: 'snow' }) + R.steppe({ y: 66 }), 'Khakass steppe horse', 'Il cavallo della steppa chakassa', 'Хакасская лошадь'],
    ['pogo', () => path('M10 24Q30 18 50 24L46 48Q30 56 14 48Z', 'black', 1.3) + each(5, (i) => circ(16 + i * 7, 32 + (i % 2) * 4, 3, 'snow', .8)) + each(4, (i) => circ(19 + i * 7, 42, 2.4, 'red', .6)) + each(5, (i) => line(`M${16 + i * 7} 50v8`, 'snow', 1)), 'Pogo, the Khakass beaded pectoral', 'Pogo, il pettorale di perline chakasso', 'Пого'],
    ['kazanovka', () => path('M4 70L10 30L50 26L56 70Z', 'terracotta', 1.2) + R.horse({ x: 30, y: 48, k: .7, fill: 'terracotta', mane: 'terracotta' }).replace(/var\(--th-ink\)/g, 'var(--th-wine)'), 'Kazanovka petroglyphs', 'I petroglifi di Kazanovka', 'Казановские петроглифы'],
    ['larch', () => [16, 30, 44].map((x, i) => P.tree({ x, base: 70, h: 44 + (i % 2) * 8, kind: 'fir', fill: 'gold' })).join('') + P.ground(70, 'olive'), 'Golden larches in autumn', 'Larici dorati d\'autunno', 'Осенние лиственницы'],
    ['white-hare', () => ell(30, 54, 14, 11, 'snow', 1.3) + circ(24, 40, 8, 'snow', 1.2) + ell(20, 26, 2.6, 8, 'snow', 1, -10) + ell(27, 26, 2.6, 8, 'snow', 1, 10) + circ(20, 20, 1.6, 'black', 0) + circ(27, 20, 1.6, 'black', 0) + P.face(24, 41, .55) + circ(44, 52, 3, 'snow', 1) + P.ground(66, 'snow'), 'Mountain hare in winter coat', 'Lepre variabile col manto invernale', 'Заяц-беляк'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
