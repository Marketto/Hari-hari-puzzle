/* Tema "Repubblica dei Komi", distretto Nord-Ovest: i pilastri di Manpupuner, le foreste vergini dei Komi (Jugyd Va), gli
 * allevatori di renne di Ižma, la festa Gorka di Ust'-Cil'ma, i pel'meni (dal komi "pel'n'an'", pane-orecchio), le
 * šan'gi, il salmone della Pečora, la maglia di Ižma. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-komi', [
    ['manpupuner', () => R.pillars({ cols: [[8, 6, 30], [16, 7, 40], [24, 6, 34], [32, 8, 46], [40, 6, 36], [48, 7, 42], [54, 4, 26]], fill: 'stone-2', ground: 'olive' }), 'Manpupuner rock pillars', 'Pilastri di Manpupuner', 'Маньпупунёр'],
    ['yugyd-va', () => R.range({ peaks: [[14, 26], [34, 16], [50, 28]], base: 54, fill: 'mount', snow: 30 }) + R.taiga({ y: 66, n: 6, h: 18 }) + path('M4 68C20 64 40 72 56 66V74H4Z', 'sea', 1), 'Yugyd Va and the Virgin Komi Forests', 'Jugyd Va, foreste vergini dei Komi', 'Югыд ва'],
    ['syktyvkar-stefan', () => R.church({ x: 30, base: 70, w: 34, h: 22, wall: 'snow', dome: 'blue', domes: 5, stars: 'snow' }), 'Stefan of Perm Cathedral, Syktyvkar', 'Cattedrale di Stefano di Perm\' a Syktyvkar', 'Стефановский собор'],
    ['pechora', () => path('M4 20H56V72H4Z', 'olive', 1.2) + path('M14 20C24 36 8 44 22 56S40 64 36 72H48C50 62 38 52 32 44S30 30 28 20Z', 'sea-2', 1.1) + R.taiga({ y: 34, n: 2, h: 12, x1: 36, x2: 54 }) + P.boat({ x: 30, y: 60, w: 10, fill: 'wood' }), 'Pechora river', 'Fiume Pečora', 'Река Печора'],
    ['izhma-reindeer', () => R.beast({ x: 34, y: 44, k: 1.2, fill: 'grey', belly: 'snow', antlers: 'reindeer', ears: 'point', tail: 'short', legs: 'grey-2' }) + P.ground(70, 'snow'), 'Izhma reindeer', 'Renna di Ižma', 'Ижемский олень'],
    ['ust-tsilma-gorka', () => P.hills({ y: 54, fill: 'grass', fill2: 'leaf' }) + [[16, 'red'], [30, 'blue'], [44, 'gold']].map(([x, c]) => P.person({ x, base: 66, k: .5, robe: c, hat: 'hood', hatFill: 'snow', mood: 'happy' })).join('') + line('M16 50h28', 'gold', 1.2), 'Ust-Tsilma Gorka festival', 'Festa Gorka di Ust\'-Cil\'ma', 'Устьцилемская Горка'],
    ['izhma-knitting', () => [-10, 10].map((dx) => g(path('M-8 18V-6C-8 -14 8 -14 8 -6V18Z', 'snow', 1.2) + path('M8 0C14 -2 14 8 8 8', 'snow', 1.1) + each(3, (r) => each(3, (c) => path(`M${-5 + c * 5} ${-6 + r * 7}l2 -2 2 2-2 2Z`, r === 1 ? 'red' : 'navy', 0))) + rect(-8, 14, 16, 4, 'red', .8), `translate(${30 + dx} 42)`)).join(''), 'Izhma knitted mittens', 'Muffole a maglia di Ižma', 'Ижемские варежки'],
    ['komi-pelmeni', () => R.dumplings({ kind: 'pelmeni', plate: 'blue', extra: 'cream' }), 'Pelmeni, the "ear bread" of the Komi', 'Pel\'meni, il "pane-orecchio" dei Komi', 'Пельмени (пельнянь)'],
    ['komi-shanga', () => P.plate({ x: 30, y: 58, rx: 24, ry: 9 }) + R.pie({ kind: 'shanga', x: 30, y: 52 }), 'Shanga', 'Šan\'ga', 'Шаньга'],
    ['pechora-salmon', () => R.salmon({ x: 30, y: 40, len: 44, fill: 'stone' }) + P.sea({ y: 60, fill: 'sea-2' }), 'Pechora salmon', 'Salmone della Pečora', 'Печорская сёмга'],
    ['cherinyan', () => P.plate({ x: 30, y: 60, rx: 24, ry: 8 }) + R.pie({ kind: 'fish', y: 52, fill: 'bread' }), 'Komi fish pie (cherinyan)', 'Torta di pesce komi (čerin\'an\')', 'Черинянь'],
    ['komi-ornament', () => rect(8, 22, 44, 44, 'cream', 1.3, 3) + each(3, (r) => each(3, (c) => path(`M${18 + c * 12} ${32 + r * 12}l5 -5 5 5-5 5Z`, 'none', 1.2) + path(`M${18 + c * 12} ${32 + r * 12}h10M${23 + c * 12} ${27 + r * 12}v10`, 'none', 0))) + each(9, (i) => path(`M${18 + (i % 3) * 12} ${32 + Math.floor(i / 3) * 12}l5 -5 5 5-5 5Z`, i % 2 ? 'red' : 'navy', .8)), 'Komi ornament', 'Ornamento komi', 'Коми орнамент'],
    ['parma', () => R.range({ peaks: [[20, 34], [42, 30]], base: 50, fill: 'grey', snow: 0 }) + R.taiga({ y: 70, n: 7, h: 26, fill: 'green-2' }) + P.ground(70, 'olive'), 'Parma, the Komi taiga', 'Parma, la taiga dei Komi', 'Парма'],
    ['komi-ryzhiki', () => P.bowl({ x: 30, y: 50, w: 36, h: 16, fill: 'wood', band: 'red', food: 'cream-2' }) + [[22, 47], [30, 45], [38, 48]].map(([x, y]) => ell(x, y, 5, 2.6, 'saffron', .9)).join('') + line('M24 44l-2 -3M36 44l2 -3', 'basil', 1) + face(30, 60, .7), 'Salted saffron milk caps (ryzhiki)', 'Funghi salati (ryžiki)', 'Солёные рыжики'],
    ['vorkuta-tundra-fox', () => R.tundra({ y: 60 }) + R.beast({ x: 32, y: 48, k: .9, fill: 'snow', belly: 'snow', ears: 'point', tail: 'bushy', legs: 'snow', snout: 'long' }), 'Arctic fox of the Komi tundra', 'Volpe artica della tundra komi', 'Песец в коми тундре'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
