/* Tema "Territorio dell'Altaj", distretto Siberiano: la colonna di Demidov a Barnaul, il Vaso di Kolyvan' (la "regina dei
 * vasi" di diaspro), il lago di Kolyvan' e le sue rocce, Belokurikha, Šukšin e Srostki, il miele e il formaggio dell'Altaj,
 * l'olivello spinoso, il lago rosa di Burlinskoe, i boschi a nastro, il grano saraceno, la strada della Čuja, la fortezza di
 * Bijsk, la chiesa di San Nicola di Barnaul, la sorgente dell'Ob'. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-altai-krai', [
    ['demidov-pillar', () => P.ground(70, 'stone') + R.obelisk({ x: 30, base: 70, h: 52, w: 8, fill: 'grey', top: 'gold' }) + rect(10, 44, 10, 26, 'yellow', 1) + rect(40, 44, 10, 26, 'yellow', 1), 'Demidov Pillar, Barnaul', 'La colonna di Demidov a Barnaul', 'Демидовский столп'],
    ['kolyvan-vase', () => path('M6 24H54C54 40 44 46 30 46C16 46 6 40 6 24Z', 'terracotta', 1.3) + ell(30, 24, 24, 5, 'pinkstone', 1.2) + rect(24, 46, 12, 12, 'terracotta', 1.1) + rect(16, 58, 28, 8, 'terracotta', 1.2) + each(3, (i) => line(`M${12 + i * 12} 30q6 6 12 0`, 'wine', .9)), 'Kolyvan Vase, the "Queen of Vases"', 'Il Vaso di Kolyvan\', la "regina dei vasi"', 'Колыванская ваза'],
    ['lake-kolyvan', () => P.lake({ x: 30, y: 60, rx: 24, ry: 7, fill: 'sea' }) + [[14, 52, 10, 22], [30, 50, 8, 30], [46, 52, 10, 20]].map(([x, b, w, h]) => path(`M${x - w / 2} ${b}Q${x - w / 2} ${b - h} ${x} ${b - h}Q${x + w / 2} ${b - h} ${x + w / 2} ${b}Z`, 'stone-2', 1.1)).join(''), 'Lake Kolyvan granite rocks', 'Le rocce di granito del lago di Kolyvan\'', 'Колыванское озеро'],
    ['belokurikha', () => R.range({ peaks: [[18, 26], [40, 22]], base: 52, fill: 'leaf' }) + rect(14, 44, 32, 22, 'snow', 1.2) + P.windows(17, 48, 26, 14, 5, 2, { ww: 2.4, wh: 4 }) + P.steam(30, 40) + P.ground(68, 'grass'), 'Belokurikha spa', 'Le terme di Belokuricha', 'Белокуриха'],
    ['shukshin', () => P.hills({ y: 54, fill: 'grass', fill2: 'leaf' }) + R.statue({ x: 30, base: 58, kind: 'person', fill: 'grey-2', ped: 'stone', k: 1 }) + R.birch({ x: 50, base: 64, h: 28 }), 'Shukshin monument at Srostki', 'Il monumento a Šukšin a Srostki', 'Шукшин в Сростках'],
    ['altai-honey', () => R.honey({ kind: 'jar', x: 30, base: 70 }).replace(/var\(--th-red\)/, 'var(--th-green)'), 'Altai honey', 'Miele dell\'Altaj', 'Алтайский мёд'],
    ['altai-cheese', () => P.cheese({ x: 30, y: 40, w: 40, h: 18, fill: 'cheese', rind: 'saffron', cut: true, holes: true }) + face(30, 58, .85), 'Altai cheese', 'Formaggio dell\'Altaj', 'Алтайский сыр'],
    ['sea-buckthorn', () => R.berries({ kind: 'seabuckthorn' }), 'Sea buckthorn', 'Olivello spinoso', 'Облепиха'],
    ['burlinskoye', () => P.lake({ x: 30, y: 54, rx: 26, ry: 12, fill: 'pink' }) + path('M4 70Q30 64 56 70V74H4Z', 'snow', 1) + R.steppe({ y: 44, fill: 'sand', grass: 'olive' }) + line('M14 52q8 -3 16 0', 'snow', 1.2), 'Burlinskoye pink salt lake', 'Il lago salato rosa di Burlinskoe', 'Бурлинское озеро'],
    ['ribbon-pine', () => R.steppe({ y: 70, fill: 'sand' }) + each(6, (i) => P.tree({ x: 8 + i * 9, base: 64, h: 32, kind: 'pine', fill: 'cypress' })), 'Ribbon pine forests', 'I boschi di pini a nastro', 'Ленточные боры'],
    ['buckwheat-field', () => path('M4 44Q30 38 56 44V72H4Z', 'green', 1.2) + each(5, (r) => each(6, (c) => circ(8 + c * 9 + (r % 2) * 4, 48 + r * 5, 1.6, 'snow', 0))) + P.sun(44, 18, 6) + R.bee(18, 26), 'Buckwheat fields in bloom', 'I campi di grano saraceno in fiore', 'Цветущая гречиха'],
    ['chuysky-trakt', () => R.range({ peaks: [[14, 28], [34, 20], [50, 30]], base: 50, fill: 'mount', snow: 32 }) + line('M20 72C24 62 36 58 32 50S38 44 42 40', 'grey', 4) + line('M20 72C24 62 36 58 32 50S38 44 42 40', 'snow', .8, ' stroke-dasharray="2 2"'), 'Chuysky Trakt road', 'La strada della Čuja', 'Чуйский тракт'],
    ['biysk-fortress', () => P.ground(70, 'grass') + each(9, (i) => path(`M${6 + i * 5.4} 70V52l2.7 -3 2.7 3V70Z`, 'wood', .9)) + R.ktower({ x: 14, base: 70, w: 10, h: 28, fill: 'wood', roof: 'wood-2', top: 'pyramid', merlon: '' }) + R.ktower({ x: 46, base: 70, w: 10, h: 28, fill: 'wood', roof: 'wood-2', top: 'pyramid', merlon: '' }), 'Biysk fortress', 'La fortezza di Bijsk', 'Бийская крепость'],
    ['nikolskaya-barnaul', () => R.church({ x: 30, base: 70, w: 30, h: 24, wall: 'brick', dome: 'green', domes: 5, trim: 'snow' }) + P.ground(70, 'grass'), 'St Nicholas Church of Barnaul', 'Chiesa di San Nicola a Barnaul', 'Никольская церковь Барнаула'],
    ['ob-source', () => path('M4 20H56V72H4Z', 'grass', 1.2) + path('M4 30C14 34 22 40 26 48L30 72H34L32 48C36 40 44 34 56 30V36C46 40 38 46 36 52H24C22 46 14 40 4 36Z', 'sea', 1.1), 'Source of the Ob at the Biya and Katun', 'La nascita dell\'Ob\' da Bija e Katun\'', 'Исток Оби'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
