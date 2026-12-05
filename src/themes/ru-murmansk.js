/* Tema "Oblast' di Murmansk", distretto Nord-Ovest: il rompighiaccio "Lenin", l'aurora boreale e la notte polare, i monti
 * Chibiny, Teriberka, i Sami di Lovozero con le renne, i pulcinella di mare delle Sette Isole, il salmone della Varzuga, il
 * merluzzo, la moroška, l'apatite. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-murmansk', [
    ['lenin-icebreaker', () => P.sea({ y: 58, fill: 'sea-2' }) + R.ship({ x: 30, y: 56, w: 50, kind: 'ice', fill: 'red', deck: 'snow' }) + R.ice({ x: 10, y: 64, w: 12, h: 6 }), 'Nuclear icebreaker Lenin', 'Rompighiaccio nucleare "Lenin"', 'Атомный ледокол «Ленин»'],
    ['aurora', () => R.aurora({ c1: 'aurora', c2: 'lagoon', c3: 'purple' }) + R.taiga({ y: 70, n: 5, h: 16, fill: 'black' }), 'Northern lights', 'Aurora boreale', 'Северное сияние'],
    ['khibiny', () => R.range({ peaks: [[14, 28], [30, 20], [46, 26]], base: 66, fill: 'grey', snow: 40 }) + P.ground(66, 'snow') + P.person({ x: 46, base: 66, k: .3, robe: 'red', hat: 'cap', hatFill: 'blue' }) + line('M40 66l12 -2', 'blue', 1.2), 'Khibiny mountains', 'Monti Chibiny', 'Хибины'],
    ['teriberka', () => P.sea({ y: 52, fill: 'sea-2', bottom: 60 }) + path('M4 58Q30 54 56 58V72H4Z', 'sand', 1.1) + g(path('M-18 6Q0 -4 18 6L14 10H-14Z', 'wood', 1.2) + line('M-10 6l2 -8M0 4V-6M10 6l-2 -8', 'wood-2', 1), 'translate(30 60)') + each(4, (i) => path(`M${8 + i * 3} 70C${6 + i * 3} 60 ${10 + i * 3} 56 ${14 + i * 3} 54`, 'none', 1.4)), 'Teriberka on the Barents Sea', 'Teriberka sul Mare di Barents', 'Териберка'],
    ['sami-sled', () => R.beast({ x: 22, y: 44, k: .85, fill: 'tan', antlers: 'reindeer', ears: 'point', legs: 'wood-2' }) + rect(34, 48, 18, 6, 'wood', 1.1) + line('M32 56H54Q58 56 56 50', 'wood-2', 1.4) + line('M28 48L34 50', 'red', 1) + P.ground(62, 'snow') + R.flake(46, 20, 4), 'Sami reindeer sled, Lovozero', 'Slitta di renne dei Sami a Lovozero', 'Саамская упряжка'],
    ['puffin', () => path('M4 66Q30 58 56 66V74H4Z', 'rock', 1.2) + R.bird2({ x: 30, y: 46, k: 1.1, kind: 'puffin' }), 'Atlantic puffin of the Seven Islands', 'Pulcinella di mare delle Sette Isole', 'Тупик Семи островов'],
    ['varzuga-salmon', () => P.sea({ y: 30, fill: 'sea-2', bottom: 75 }) + R.salmon({ x: 30, y: 50, len: 42, fill: 'snow' }) + line('M48 14C52 24 50 34 40 44', 'grey-2', 1), 'Varzuga Atlantic salmon', 'Salmone atlantico della Varzuga', 'Варзугская сёмга'],
    ['barents-cod', () => P.fish({ x: 30, y: 44, len: 44, fill: 'olive' }) + dots([[24, 40], [30, 38], [36, 42], [28, 46]], 1, 'green-2') + line('M14 50l-2 4', 'ink', .8) + P.waves(66, 8, 52, 'sea', 1.4), 'Barents Sea cod', 'Merluzzo del Mare di Barents', 'Баренцевоморская треска'],
    ['cloudberry', () => R.berries({ kind: 'cloudberry' }), 'Cloudberry (moroshka)', 'Moroška (camemoro)', 'Морошка'],
    ['apatite', () => path('M12 60L18 30L30 20L44 28L48 58L30 66Z', 'lagoon', 1.3) + path('M18 30L30 38L44 28M30 38V66', 'none', 1) + P.sparkle(46, 18, 2.6, 'snow') + face(30, 50, .7), 'Khibiny apatite', 'Apatite dei Chibiny', 'Хибинский апатит'],
    ['varzuga-church', () => R.tentChurch({ x: 30, base: 70, w: 22, h: 60, fill: 'wood', roof: 'wood-2', dome: 'grey', wood: true }) + P.ground(70, 'snow'), 'Wooden church of Varzuga', 'Chiesa di legno di Varzuga', 'Варзуга, Успенская церковь'],
    ['polar-night', () => R.night({ y1: 6, y2: 70, stars: 9 }) + path('M44 14a8 8 0 1 0 6 12a6 6 0 1 1 -6 -12Z', 'yellow', 1) + path('M4 70V58Q20 52 30 58Q42 50 56 58V70Z', 'snow', 1.1) + R.isba({ x: 22, base: 64, w: 14, h: 8, snow: true, shutter: 'yellow' }), 'Polar night', 'Notte polare', 'Полярная ночь'],
    ['sami-drum', () => R.drum({ x: 30, y: 40, fill: 'tan', rim: 'wood-2', sign: 'wine' }) + R.beast({ x: 30, y: 44, k: .3, fill: 'wine', antlers: 'reindeer' }), 'Sami shaman drum', 'Tamburo sciamanico sami', 'Саамский бубен'],
    ['kola-reindeer', () => R.beast({ x: 32, y: 46, k: 1.15, fill: 'snow', belly: 'smoke', antlers: 'reindeer', ears: 'point', tail: 'short', legs: 'grey' }) + R.tundra({ y: 62 }), 'Kola reindeer in the tundra', 'Renna della Penisola di Kola', 'Кольский олень'],
    ['kuvaksa', () => R.chum({ x: 30, base: 70, w: 34, h: 38, fill: 'grey', poles: 'wood', snow: true }) + line('M18 62h24', 'red', 1.6), 'Sami tent (kuvaksa)', 'Tenda sami (kuvaksa)', 'Саамская кувакса'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
