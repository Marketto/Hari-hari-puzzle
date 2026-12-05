/* Tema "Repubblica di Tuva", distretto Siberiano: l'obelisco del Centro dell'Asia a Kyzyl, il tempio buddista Cečenling,
 * la confluenza dei due Enisej, il kurgan reale di Aržaan, il canto di gola chöömej, l'igil', la danza dell'aquila della
 * lotta chüreš, lo yak, la pietra saponaria intagliata (agal'matolite), la jurta, il lago salato Dus-Chol', le renne di
 * Todža, il tè tuvano salato col latte, il monte Mongun-Tajga, i sette massi del Šagaa. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-tuva', [
    ['center-of-asia', () => P.ground(68, 'grass') + rect(16, 62, 28, 6, 'stone', 1.1) + rect(26, 36, 8, 26, 'snow', 1.1) + circ(30, 30, 7, 'gold', 1.1) + line('M30 23V14', 'gold', 1.6), 'Centre of Asia obelisk, Kyzyl', 'L\'obelisco del Centro dell\'Asia a Kyzyl', 'Центр Азии'],
    ['tsechenling', () => R.datsan({ x: 30, base: 70, w: 40, fill: 'snow', roof: 'red', tiers: 2, cols: 'gold', top: 'gold' }), 'Tsechenling Buddhist temple', 'Il tempio buddista Cečenling', 'Цеченлинг'],
    ['yenisei-confluence', () => path('M4 20H56V72H4Z', 'grass', 1.2) + path('M4 30C18 36 24 44 30 50C36 44 42 36 56 30V40C46 44 40 50 34 56V72H26V56C20 50 14 44 4 40Z', 'sea-2', 1.1) + rect(28, 44, 4, 8, 'snow', .7), 'Confluence of the Big and Small Yenisei', 'La confluenza del Grande e del Piccolo Enisej', 'Слияние Бий-Хема и Каа-Хема'],
    ['arzhaan', () => R.steppe({ y: 60, fill: 'grass' }) + ell(30, 52, 24, 10, 'stone-2', 1.2) + each(8, (i) => line(`M30 52l${22 * Math.cos(i * .785)} ${9 * Math.sin(i * .785)}`, 'stone', 1)) + circ(30, 52, 4, 'stone', 1) + R.beast({ x: 30, y: 28, k: .5, fill: 'gold', ears: 'point', tail: 'long' }), 'Arzhaan royal Scythian kurgan', 'Aržaan, il kurgan reale scita', 'Курган Аржаан'],
    ['khoomei', () => P.person({ x: 26, base: 74, k: 1.1, robe: 'blue', hat: 'cone', hatFill: 'gold', hair: 'hair' }) + each(4, (i) => path(`M${38 + i * 4} ${42 - i}q3 4 0 8`, 'none', 1.1)) + line('M16 54h20', 'gold', 1.4), 'Khoomei throat singing', 'Il canto di gola chöömej', 'Хоомей'],
    ['igil', () => g(path('M-8 -2H8V18Q0 24 -8 18Z', 'wood', 1.2) + rect(-1.8, -32, 3.6, 30, 'wood-2', 1) + R.horse({ x: 0, y: -34, k: .16, fill: 'wood-2', mane: 'wood-2' }) + line('M-1 -30V18M1 -30V18', 'snow', .4), 'translate(26 46) rotate(-8)') + line('M38 24Q50 44 40 66', 'wood-2', 1.4) + line('M38 24L40 66', 'snow', .6), 'Igil fiddle', 'Igil\', il violino tuvano', 'Игил'],
    ['eagle-dance', () => P.person({ x: 30, base: 74, k: 1.1, robe: 'red', hat: 'cap', hatFill: 'gold', hair: 'hair', mood: 'happy' }) + path('M18 48C10 40 4 38 2 40C6 46 10 50 18 54Z', 'red', 1) + path('M42 48C50 40 56 38 58 40C54 46 50 50 42 54Z', 'red', 1), 'Eagle dance of khuresh wrestling', 'La danza dell\'aquila della lotta chüreš', 'Танец орла в хуреше'],
    ['yak', () => R.beast({ x: 32, y: 46, k: 1.2, fill: 'black', belly: 'grey-2', horns: 'yak', hump: true, ears: '', tail: 'bushy', legs: 'black', mane: 'grey-2' }) + P.ground(70, 'grass'), 'Tuvan yak', 'Lo yak di Tuva', 'Тувинский як'],
    ['agalmatolite', () => rect(12, 62, 36, 6, 'wood-2', 1.1) + R.camel({ x: 32, y: 46, k: .9, fill: 'pinkstone' }).replace(/var\(--th-wood-2\)/g, 'var(--th-pinkstone)') + P.sparkle(48, 24, 2.4), 'Tuvan agalmatolite stone carving', 'Intaglio tuvano in agal\'matolite', 'Тувинская резьба по агальматолиту'],
    ['tuvan-yurt', () => R.yurt({ x: 30, base: 68, w: 42, h: 15, fill: 'snow', band: 'blue', roof: 'cream' }) + P.ground(70, 'grass'), 'Tuvan yurt', 'La jurta tuvana', 'Тувинская юрта'],
    ['dus-khol', () => P.lake({ x: 30, y: 56, rx: 22, ry: 8, fill: 'lagoon' }) + R.steppe({ y: 68, fill: 'sand' }) + P.person({ x: 30, base: 58, k: .24, robe: 'yellow', hat: 'none', mood: 'happy' }), 'Dus-Khol salt lake', 'Il lago salato Dus-Chol\'', 'Озеро Дус-Холь'],
    ['todzha-reindeer', () => R.beast({ x: 32, y: 46, k: 1.1, fill: 'wood', belly: 'snow', antlers: 'reindeer', ears: 'point', legs: 'wood-2' }) + rect(26, 32, 12, 4, 'red', .8, 1) + R.taiga({ y: 72, n: 3, h: 14, x1: 4, x2: 20 }), 'Todzha reindeer', 'Le renne di Todža', 'Тоджинский олень'],
    ['tuvan-tea', () => R.tea({ kind: 'bowl', drink: 'cream' }) + rect(44, 22, 8, 10, 'wood-2', .8) + dots([[24, 49], [36, 48]], 1, 'snow'), 'Tuvan salted milk tea', 'Il tè tuvano salato col latte', 'Тувинский чай'],
    ['mongun-taiga', () => P.mountain({ pts: [[4, 66], [18, 40], [26, 30], [30, 26], [34, 30], [42, 40], [56, 66]], fill: 'grey', snow: 44 }) + R.steppe({ y: 66, fill: 'sand', grass: 'olive' }), 'Mount Mongun-Taiga', 'Monte Mongun-Tajga', 'Монгун-Тайга'],
    ['shagaa-stones', () => P.ground(66, 'grass') + each(7, (i) => ell(10 + i * 6.6, 60 - (i % 2) * 3, 3, 2.4, 'stone', .9)) + P.sun(30, 30, 7) + line('M16 50h28', 'gold', 1), 'Shagaa New Year sun and stones', 'Il sole e i sassi del Capodanno Šagaa', 'Шагаа'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
