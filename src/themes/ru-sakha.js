/* Tema "Repubblica di Sacha (Jacuzia)", distretto dell'Estremo Oriente: i Pilastri della Lena, la miniera di diamanti di
 * Mirnyj, Ojmjakon polo del freddo, il permafrost, il mammut, il diamante, il khomus, il cavallo jacuto, la stroganina, il
 * calice choron, la casa balagan, la festa Ysyach, la gru siberiana, il coltello jacuto, la danza osuochai. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-sakha', [
    ['lena-pillars', () => P.sea({ y: 62, fill: 'sea-2' }) + R.pillars({ cols: [[10, 8, 40], [22, 10, 46], [34, 8, 38], [46, 10, 44]], base: 62, fill: 'terracotta', ground: 'olive' }), 'Lena Pillars', 'I Pilastri della Lena', 'Ленские столбы'],
    ['mirny-pipe', () => P.ground(30, 'grass') + path('M4 30H56V72H4Z', 'grass', 1) + [26, 20, 14, 8].map((r, i) => P.ell(30, 50, r, r * .7, ['stone-2', 'stone', 'rock', 'wood-2'][i], 1)).join('') + rect(42, 26, 8, 4, 'yellow', .8, 1), 'Mirny diamond pipe', 'Il pozzo dei diamanti di Mirnyj', 'Кимберлитовая трубка «Мир»'],
    ['oymyakon', () => P.ground(66, 'snow') + rect(26, 16, 8, 44, 'snow', 1.3, 4) + circ(30, 60, 6, 'snow', 1.3) + circ(30, 60, 4, 'blue', 0) + rect(28.4, 30, 3.2, 28, 'blue', 0) + each(6, (i) => line(`M34 ${20 + i * 6}h3`, 'ink', .8)) + R.flake(12, 22, 5) + R.flake(48, 26, 4) + P.steam(46, 54, 'ice'), 'Oymyakon, Pole of Cold', 'Ojmjakon, il polo del freddo', 'Оймякон — полюс холода'],
    ['permafrost', () => P.ground(26, 'olive') + path('M4 26H56V72H4Z', 'wood-2', 1.2) + path('M4 36H56V72H4Z', 'ice', 1) + each(6, (i) => line(`M${8 + i * 9} 40l3 8-3 6`, 'sky', 1)) + R.taiga({ y: 26, n: 4, h: 12, fill: 'olive' }), 'Permafrost', 'Il permafrost', 'Вечная мерзлота'],
    ['sakha-mammoth', () => R.mammoth({ x: 30, y: 46, k: 1.15, fill: 'wood' }) + P.ground(70, 'snow'), 'Mammoth of Yakutia', 'Il mammut della Jacuzia', 'Якутский мамонт'],
    ['yakut-diamond', () => R.gem({ kind: 'diamond', x: 30, y: 42 }), 'Yakut diamond', 'Diamante della Jacuzia', 'Якутский алмаз'],
    ['khomus', () => R.khomus({ x: 30, y: 40, fill: 'grey' }) + each(3, (i) => path(`M${42 + i * 3} ${22 - i * 4}h2v-5l3 -1v5`, 'ink', .6)), 'Khomus jaw harp', 'Il khomus, lo scacciapensieri jacuto', 'Хомус'],
    ['yakut-horse', () => R.horse({ x: 34, y: 46, k: 1.15, fill: 'snow', mane: 'grey' }) + each(8, (i) => line(`M${24 + i * 2.6} 52v4`, 'smoke', 1)) + P.ground(70, 'snow') + R.flake(12, 18, 3.6), 'Yakut horse', 'Il cavallo jacuto', 'Якутская лошадь'],
    ['stroganina', () => R.fishdish({ kind: 'stroganina' }), 'Stroganina', 'Stroganina, trucioli di pesce gelato', 'Строганина'],
    ['choron', () => path('M14 22H46C46 36 40 42 30 42C20 42 14 36 14 22Z', 'wood', 1.3) + ell(30, 22, 16, 3, 'snow', 1) + each(3, (i) => rect(20 + i * 8, 42, 4, 14, 'wood', 1)) + rect(16, 56, 28, 4, 'wood', 1) + line('M16 30h28', 'wood-2', 1, ' stroke-dasharray="2 1.4"'), 'Choron kumis goblet', 'Il choron, il calice del kumys', 'Чорон'],
    ['balagan', () => path('M8 70L12 42H48L52 70Z', 'wood', 1.2) + path('M10 42L30 34L50 42Z', 'olive', 1.1) + each(6, (i) => line(`M${12 + i * 7} 44L${10 + i * 8} 70`, 'wood-2', .7)) + rect(26, 54, 8, 16, 'wood-2', .9) + P.steam(40, 30) + P.ground(70, 'snow'), 'Yakut balagan log house', 'Il balagan, la casa jacuta', 'Балаган'],
    ['ysyakh', () => P.sun(30, 18, 6) + R.steppe({ y: 60, fill: 'grass', grass: 'green-2' }) + each(4, (i) => line(`M${12 + i * 12} 60V36`, 'wood', 1.6) + path(`M${12 + i * 12} 36l-3 4h6Z`, 'wood', .8)) + line('M12 40H48', 'snow', 1.2) + R.horse({ x: 30, y: 54, k: .3, fill: 'snow' }), 'Ysyakh summer festival', 'Ysyach, la festa d\'estate', 'Ысыах'],
    ['siberian-crane', () => R.bird2({ x: 30, y: 40, k: 1.05, kind: 'crane', fill: 'snow' }) + R.tundra({ y: 68 }), 'Siberian crane (sterkh)', 'La gru siberiana (sterch)', 'Стерх'],
    ['yakut-knife', () => R.blade({ x: 30, y: 42, kind: 'knife', rot: -40, fill: 'grey-2', handle: 'tan' }), 'Yakut knife', 'Il coltello jacuto', 'Якутский нож'],
    ['osuokhai', () => each(6, (i) => P.person({ x: 8 + i * 9, base: 70, k: .4, robe: ['snow', 'red', 'snow', 'blue', 'snow', 'gold'][i], hat: 'hood', hatFill: 'tan', mood: 'happy' })) + line('M8 54h44', 'red', 1) + P.ground(70, 'grass'), 'Osuokhai circle dance', 'L\'osuochai, la danza in cerchio', 'Осуохай'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
