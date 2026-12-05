/* Tema "Oblast' di Sverdlovsk", distretto degli Urali: la chiesa sul Sangue e Ganina Jama, il confine Europa-Asia, la
 * torre pendente di Nev'jansk, il cremlino di Verchotur'e, la diga (Plotinka) di Ekaterinburg, il monumento alla
 * tastiera, lo scrigno di malachite e lo Zoccolo d'argento di Bažov, i vassoi di Nižnij Tagil, lo smeraldo degli Urali, il
 * parco Olenyi Ruč'i, il sidecar di Irbit, la porcellana di Sysert'. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-sverdlovsk', [
    ['church-on-blood', () => R.church({ x: 30, base: 70, w: 36, h: 24, wall: 'snow', dome: 'gold', domes: 5, drum: 1.3, trim: 'sky' }), 'Church on the Blood, Yekaterinburg', 'Chiesa sul Sangue a Ekaterinburg', 'Храм на Крови'],
    ['ganina-yama', () => R.taiga({ y: 72, n: 6, h: 30, fill: 'cypress' }) + R.church({ x: 30, base: 58, w: 18, h: 12, wall: 'wood', dome: 'gold', domes: 3 }), 'Ganina Yama wooden monastery', 'Il monastero di legno di Ganina Jama', 'Ганина Яма'],
    ['europe-asia', () => R.taiga({ y: 72, n: 4, h: 16 }) + rect(14, 62, 32, 6, 'stone', 1.1) + R.obelisk({ x: 30, base: 62, h: 40, w: 8, fill: 'snow', top: 'gold' }) + line('M4 70H56', 'red', 1.4, ' stroke-dasharray="2 2"'), 'Europe-Asia border obelisk', 'L\'obelisco del confine Europa-Asia', 'Граница Европа — Азия'],
    ['nevyansk-tower', () => g(R.belfry({ x: 30, base: 72, w: 16, h: 54, tiers: 4, top: 'spire', dome: 'gold', spire: .35, fill: 'brick', trim: 'snow' }), 'rotate(4 30 72)') + P.ground(72, 'grass'), 'Leaning tower of Nevyansk', 'La torre pendente di Nev\'jansk', 'Невьянская башня'],
    ['verkhoturye', () => R.kremlin({ fill: 'snow', roof: 'green', dome: 'green', domes: 1, center: 'gate', side: 'tent' }), 'Verkhoturye Kremlin', 'Cremlino di Verchotur\'e', 'Верхотурский кремль'],
    ['plotinka', () => P.sea({ y: 30, fill: 'sea-2', bottom: 44 }) + rect(4, 42, 52, 10, 'stone', 1.2) + P.sea({ y: 56, fill: 'sea', foam: true }) + each(4, (i) => line(`M${10 + i * 12} 52v4`, 'snow', 2)) + P.tree({ x: 10, base: 42, h: 12, kind: 'round' }), 'The Plotinka dam of Yekaterinburg', 'La diga Plotinka di Ekaterinburg', 'Плотинка'],
    ['keyboard-monument', () => P.ground(66, 'grass') + each(4, (r) => each(6, (c) => rect(6 + c * 8 + r * 2, 34 + r * 8, 7, 7, 'grey', .9, 1.2))) + line('M14 62h30', 'grey-2', 2), 'Keyboard monument, Yekaterinburg', 'Il monumento alla tastiera a Ekaterinburg', 'Памятник клавиатуре'],
    ['malachite-box', () => R.paint({ obj: 'box', style: 'malachite', y: 44 }) + P.sparkle(46, 26, 2.4, 'gold'), 'Bazhov\'s malachite box', 'Lo scrigno di malachite di Bažov', 'Малахитовая шкатулка'],
    ['silver-hoof', () => R.beast({ x: 32, y: 44, k: 1.1, fill: 'snow', belly: 'snow', horns: 'goat', ears: 'point', legs: 'grey' }) + each(4, (i) => P.sparkle(12 + i * 10, 64 - (i % 2) * 4, 2.2, ['red', 'teal', 'blue', 'gold'][i])) + rect(24, 54, 4, 4, 'grey', .6), 'Silver Hoof, the magic goat', 'Lo Zoccolo d\'argento, la capretta magica', 'Серебряное копытце'],
    ['tagil-tray', () => R.paint({ obj: 'tray', style: 'tagil', y: 42 }), 'Nizhny Tagil painted tray', 'Vassoio dipinto di Nižnij Tagil', 'Тагильский поднос'],
    ['ural-emerald', () => R.gem({ kind: 'diamond', fill: 'green', x: 30, y: 42 }).replace(/var\(--th-sky\)/g, 'var(--th-green-2)'), 'Ural emerald', 'Smeraldo degli Urali', 'Уральский изумруд'],
    ['olenyi-ruchyi', () => path('M4 72V24Q30 14 56 24V72Z', 'rock', 1.2) + path('M18 56V40Q30 30 42 40V56Z', 'navy', 1) + R.taiga({ y: 26, n: 4, h: 10 }) + P.sea({ y: 62, fill: 'sea' }), 'Olenyi Ruchyi nature park', 'Il parco naturale Olenyi Ruč\'i', 'Оленьи Ручьи'],
    ['irbit-sidecar', () => circ(14, 58, 8, 'black', 1.2) + circ(40, 58, 8, 'black', 1.2) + circ(52, 60, 6, 'black', 1.1) + line('M14 58L22 44H34L40 58', 'green-2', 2.4) + rect(20, 38, 14, 7, 'green-2', 1.1, 3) + path('M42 46H56V56H44Z', 'green-2', 1.2) + P.person({ x: 26, base: 44, k: .28, robe: 'wood', hat: 'cap', hatFill: 'black' }), 'Irbit sidecar motorcycle', 'Il sidecar di Irbit', 'Ирбитский мотоцикл с коляской'],
    ['sysert-porcelain', () => R.paint({ obj: 'vase', style: 'finift', y: 42 }) + line('M18 64h24', 'gold', 1.4), 'Sysert porcelain', 'Porcellana di Sysert\'', 'Сысертский фарфор'],
    ['ural-pelmeni', () => R.dumplings({ kind: 'pelmeni', plate: 'green', fill: 'snow', extra: 'cream' }), 'Ural pelmeni', 'Pel\'meni degli Urali', 'Уральские пельмени'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
