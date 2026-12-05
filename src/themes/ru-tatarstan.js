/* Tema "Tatarstan", distretto del Volga, mazzo russo. Icone: Cremlino di Kazan', moschea Kul Šarif, torre Sjujumbike,
 * Svijažsk · Centro della famiglia "Kazan" (il calderone), Zilant, stivali ičigi · čak-čak, ečpočmak, gubadija, kystyby
 * · kalfak, Sabantuj, Bolgar, tulipano tataro. Significati in docs/themes.md. */
(function (G) {
  const HH = G.HH, P = HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-tatarstan', [
    ['kazan-kremlin', () => R.kremlin({ fill: 'snow', roof: 'green', dome: 'sky', domes: 5, center: 'tent' }), 'Kazan Kremlin', "Cremlino di Kazan'", 'Казанский кремль'],
    ['kul-sharif', () => R.mosque({ x: 30, base: 72, w: 26, h: 16, minarets: 4, mh: 58, dome: 'sky', fill: 'snow' }), 'Kul Sharif Mosque', 'Moschea Kul Šarif', 'Мечеть Кул-Шариф'],
    // torre di Söyembikä: sette piani di mattoni rossi, guglia verde, un poco pendente
    ['syuyumbike', () => g(R.belfry({ x: 30, base: 72, w: 18, h: 40, fill: 'brick', tiers: 4, top: 'spire', dome: 'green', spire: .7, trim: 'snow' }), 'rotate(3 30 72)') + P.ground(72, 'grass'), 'Söyembikä Tower', 'Torre Sjujumbike', 'Башня Сююмбике'],
    // Svijažsk: isola-città sul fiume con le chiese bianche
    ['sviyazhsk', () => P.sea({ y: 60, fill: 'sea' }) + path('M6 62C10 48 20 44 30 44C40 44 50 48 54 62Z', 'grass', 1.2) + R.church({ x: 22, base: 54, w: 16, h: 10, domes: 1, dome: 'green' }) + R.belfry({ x: 40, base: 54, w: 8, h: 26, tiers: 3, top: 'tent', dome: 'green' }), 'Sviyazhsk island', 'Isola di Svijažsk', 'Остров-град Свияжск'],
    // Centro della famiglia "Kazan": calderone (kazan) gigante su un palazzo
    ['kazan-cauldron', () => rect(10, 52, 40, 20, 'stone', 1.2) + P.windows(13, 56, 34, 12, 6, 2, { ww: 2.4, wh: 4 }) + path('M8 30H52C52 46 42 52 30 52C18 52 8 46 8 30Z', 'gold', 1.3) + P.ell(30, 30, 22, 4, 'gold-2', 1.2)
      + line('M14 38q16 6 32 0', 'snow', 1, ' stroke-dasharray="2 1.6"') + rect(26, 46, 8, 8, 'stone', 1), 'Kazan Family Centre (the cauldron)', 'Centro della famiglia "Kazan"', 'Центр семьи «Казан»'],
    // Zilant: il drago alato della leggenda di Kazan', qui un draghetto tondo
    ['zilant', () => path('M14 44C10 30 22 22 30 30L36 24L38 32C48 30 52 42 46 50C40 58 22 58 14 50Z', 'green', 1.3) + path('M28 34L22 18L36 26Z', 'leaf', 1.1) + path('M40 34L46 20L50 34Z', 'leaf', 1.1)
      + line('M46 50Q56 56 52 64l4 2', 'green', 3) + path('M12 46l-6 -2 4 6Z', 'green', 1) + each(4, (i) => path(`M${18 + i * 7} 34l2 -4 2 4Z`, 'red', .7)) + face(22, 44, .8) + line('M20 56v6M34 57v6', 'green-2', 2.2), 'Zilant dragon', 'Drago Zilant', 'Зилант'],
    // ičigi: stivali morbidi di cuoio a mosaico colorato
    ['ichigi', () => [-9, 9].map((dx, i) => g(path('M-6 -24H6V4C6 8 12 8 16 10V16H-6Z', i ? 'green' : 'red', 1.3) + P.flower({ x: 0, y: -10, r: 4, petals: 4, fill: 'gold', center: i ? 'red' : 'green', w: .5 }) + line('M-6 -18h12M-6 0h12', 'gold', 1.2), `translate(${30 + dx - 4} 46)`)).join(''), 'Ichigi leather boots', 'Stivali ičigi', 'Ичиги'],
    ['chak-chak', () => R.pie({ kind: 'chak' }), 'Chak-chak', 'Čak-čak', 'Чак-чак'],
    ['echpochmak', () => R.pie({ kind: 'triangle', x: 30, y: 48 }), 'Echpochmak', 'Ečpočmak', 'Эчпочмак'],
    // gubadija: torta alta e rotonda a strati (riso, uova, kort, uvetta)
    ['gubadiya', () => P.plate({ x: 30, y: 62, rx: 24, ry: 8 }) + path('M10 58V44C10 30 50 30 50 44V58C50 64 10 64 10 58Z', 'crust', 1.3) + line('M12 48q18 4 36 0M12 54q18 4 36 0', 'cheese', 1.6) + line('M18 38q12 -6 24 0', 'bread', 1.2) + face(30, 46, .8), 'Gubadiya', 'Gubadija', 'Губадия'],
    // kystyby: focaccine ripiegate col purè di patate
    ['kystyby', () => P.plate({ x: 30, y: 58, rx: 24, ry: 9 }) + each(3, (i) => g(path('M-12 0A12 7 0 0 1 12 0Z', 'bread', 1.1) + path('M-10 0q10 3 20 0', 'cream', 1), `translate(${30} ${54 - i * 6})`)) + face(30, 52, .7), 'Kystyby', 'Kystyby', 'Кыстыбый'],
    // kalfak: copricapo femminile di velluto con la punta e la nappa, ricamato in oro
    ['kalfak', () => path('M10 56C10 44 18 38 30 38C42 38 50 44 50 56Z', 'wine', 1.3) + path('M30 38C40 30 46 22 52 18L50 26C46 32 40 38 34 40Z', 'wine', 1.1) + circ(52, 16, 3, 'gold', .9) + line('M12 52q18 -6 36 0', 'gold', 1.4)
      + P.flower({ x: 30, y: 47, r: 4.4, petals: 6, fill: 'gold', center: 'snow', w: .5 }) + each(6, (i) => circ(13 + i * 6.8, 57, 1.4, 'snow', .4)), 'Kalfak headdress', 'Kalfak', 'Калфак'],
    // Sabantuj: la festa d'estate, l'albero della cuccagna col premio in cima (il gallo)
    ['sabantuy', () => line('M30 72V20', 'wood', 3) + line('M30 72V20', 'ink', .6) + R.bird2({ x: 30, y: 14, k: .55, kind: 'rooster' }) + line('M30 24l-8 -3M30 24l8 -3', 'red', 1.4) + P.ground(72, 'grass')
      + [[12, 'red'], [48, 'blue']].map(([x, c]) => P.person({ x, base: 72, k: .42, robe: c, hat: 'cap', hatFill: 'green' })).join(''), 'Sabantuy festival', 'Festa Sabantuj', 'Сабантуй'],
    // Bolgar: la Piccola Torre / il minareto bianco dell'antica capitale del Volga Bulgaria, sul fiume
    ['bolgar', () => P.sea({ y: 64, fill: 'sea', foam: false }) + R.mosque({ x: 26, base: 64, w: 26, h: 14, minarets: 1, mh: 40, dome: 'snow', fill: 'snow', domeH: .7 }), 'Bolgar White Mosque', 'Bolgar, la Moschea Bianca', 'Белая мечеть в Болгаре'],
    ['tulip', () => line('M30 72V40', 'green-2', 2) + P.leaf({ x: 30, y: 62, len: 14, rot: -40, fill: 'green' }) + P.leaf({ x: 30, y: 58, len: 14, rot: -140, fill: 'green' })
      + path('M18 22C18 38 22 44 30 44C38 44 42 38 42 22L36 28L30 18L24 28Z', 'red', 1.3) + path('M24 28L30 18L36 28L30 40Z', 'gold', 1) + face(30, 34, .7), 'Tatar tulip ornament', 'Tulipano tataro', 'Татарский тюльпан'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
