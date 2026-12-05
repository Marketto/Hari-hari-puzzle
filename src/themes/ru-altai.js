/* Tema "Repubblica dell'Altaj", distretto Siberiano: la Beluha, il lago Teleckoe, la Katun' turchese, la valle di Marte
 * (Kyzyl-Čin), i petroglifi di Kalbak-Taš, l'ail di legno esagonale, il topšur e il canto kaj, l'irbis (leopardo delle
 * nevi), il maral, il talkan, il cavallo altaico, lo stambecco siberiano, la steppa di Kuraj, il ghiacciaio Aktru, il
 * feltro. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-altai', [
    ['belukha', () => P.mountain({ pts: [[4, 66], [16, 40], [24, 22], [30, 30], [38, 18], [46, 36], [56, 66]], fill: 'mount', snow: 40 }) + R.taiga({ y: 72, n: 6, h: 12 }), 'Mount Belukha', 'Monte Beluha', 'Белуха'],
    ['teletskoye', () => P.lake({ x: 30, y: 56, rx: 24, ry: 10, fill: 'sea-2' }) + R.range({ peaks: [[12, 28], [30, 22], [48, 30]], base: 48, fill: 'leaf' }) + P.boat({ x: 24, y: 58, w: 12, fill: 'snow', sail: 'red' }), 'Lake Teletskoye', 'Lago Teleckoe', 'Телецкое озеро'],
    ['katun', () => path('M4 20H24V72H4ZM56 20H38V72H56Z', 'rock', 1.2) + path('M24 20C28 36 22 50 26 72H38C34 52 40 36 38 20Z', 'lagoon', 1.1) + P.waves(44, 26, 36, 'snow', 1) + R.taiga({ y: 22, n: 2, h: 10, x1: 4, x2: 22 }), 'Turquoise Katun river', 'La Katun\' turchese', 'Катунь'],
    ['mars-valley', () => path('M4 72V40L14 32L24 40L34 28L46 38L56 32V72Z', 'terracotta', 1.2) + path('M4 56L18 48L30 54L44 46L56 52V72H4Z', 'saffron', 1) + path('M4 64L20 60L34 64L56 58V72H4Z', 'snow', 1) + P.sun(48, 16, 4), 'Mars valley (Kyzyl-Chin)', 'La valle di Marte (Kyzyl-Čin)', 'Долина Марса'],
    ['kalbak-tash', () => path('M4 70L10 30L50 26L56 70Z', 'mount-2', 1.2) + R.beast({ x: 30, y: 46, k: .7, fill: 'mount-2', antlers: 'maral', ears: 'point', legs: 'mount-2' }).replace(/var\(--th-ink\)/g, 'var(--th-snow)'), 'Kalbak-Tash petroglyphs', 'I petroglifi di Kalbak-Taš', 'Калбак-Таш'],
    ['ail', () => path('M10 70V48L30 40L50 48V70Z', 'wood', 1.2) + path('M8 48L30 26L52 48Z', 'wood-2', 1.2) + each(4, (i) => line(`M10 ${54 + i * 4}h40`, 'wood-2', .6)) + R.door(30, 70, 7) + P.steam(30, 22) + P.ground(70, 'grass'), 'Altai wooden ail', 'L\'ail, la casa di legno altaica', 'Алтайский аил'],
    ['topshur', () => g(path('M-8 2C-12 12 -6 20 0 20C6 20 12 12 8 2C6 -4 -6 -4 -8 2Z', 'wood', 1.2) + rect(-1.8, -32, 3.6, 32, 'wood-2', 1) + R.horse({ x: 0, y: -36, k: .16, fill: 'wood-2', mane: 'wood-2' }) + line('M-.6 -30V18M.6 -30V18', 'snow', .4), 'translate(28 46) rotate(-14)') + each(3, (i) => path(`M${44 + i * 3} ${22 - i * 4}h2v-5l3 -1v5`, 'ink', .6)), 'Topshur and kai throat singing', 'Il topšur e il canto di gola kaj', 'Топшур и кай'],
    ['irbis', () => R.beast({ x: 32, y: 46, k: 1.15, fill: 'smoke', belly: 'snow', coat: 'rosettes', ears: 'round', tail: 'long', legs: 'smoke', snout: 'snow' }) + line('M40 47q12 2 14 -10', 'smoke', 4) + path('M4 72L20 60L40 64L56 72Z', 'rock', 1.1), 'Snow leopard (irbis)', 'Leopardo delle nevi (irbis)', 'Ирбис'],
    ['maral', () => R.beast({ x: 32, y: 46, k: 1.15, fill: 'tan', belly: 'cream', antlers: 'maral', ears: 'point', tail: 'short', legs: 'wood' }) + P.ground(70, 'grass'), 'Altai maral deer', 'Il maral dell\'Altaj', 'Алтайский марал'],
    ['talkan', () => P.bowl({ x: 30, y: 46, w: 34, h: 16, fill: 'wood', band: 'red', food: 'crust' }) + dots([[22, 45], [28, 44], [34, 46], [38, 44]], 1, 'wood') + P.glass({ x: 46, base: 36, h: 12, w: 8, kind: 'cup', drink: 'cream-2' }) + face(30, 58, .6), 'Talkan roasted barley', 'Talkan, orzo tostato', 'Талкан'],
    ['altai-horse', () => R.horse({ x: 34, y: 46, k: 1.15, fill: 'grey', mane: 'snow', spots: 'grey-2' }) + P.ground(70, 'grass'), 'Altai horse', 'Il cavallo altaico', 'Алтайская лошадь'],
    ['siberian-ibex', () => P.mountain({ pts: [[4, 72], [16, 52], [34, 58], [56, 72]], fill: 'mount' }) + R.beast({ x: 30, y: 40, k: 1, fill: 'wood', belly: 'tan', horns: 'ibex', ears: 'point', beard: 'wood-2', legs: 'wood-2' }), 'Siberian ibex', 'Stambecco siberiano', 'Сибирский горный козёл'],
    ['kurai-steppe', () => R.range({ peaks: [[12, 30], [28, 24], [44, 26]], base: 46, fill: 'grey', snow: 32 }) + R.steppe({ y: 54, fill: 'sand', grass: 'olive' }) + P.cloud(46, 18, .7), 'Kurai steppe', 'La steppa di Kuraj', 'Курайская степь'],
    ['aktru', () => R.range({ peaks: [[18, 22], [40, 18]], base: 48, fill: 'grey-2', snow: 38 }) + path('M22 40C26 50 22 60 18 72H42C38 60 34 50 38 40Z', 'ice', 1.1) + line('M24 54l12 2M22 64l16 1', 'sky', .8), 'Aktru glacier', 'Il ghiacciaio Aktru', 'Ледник Актру'],
    ['altai-felt', () => rect(8, 22, 44, 46, 'red', 1.3, 2) + rect(12, 26, 36, 38, 'cream', 1) + each(2, (r) => each(2, (c) => path(`M${21 + c * 18} ${36 + r * 18}c-5 0 -5 -6 0 -6c5 0 5 6 0 6c-5 0 -5 6 0 6c5 0 5 -6 0 -6Z`, 'navy', 1))), 'Altai felt rug', 'Tappeto di feltro altaico', 'Алтайский войлок'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
