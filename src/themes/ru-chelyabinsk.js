/* Tema "Oblast' di Čeljabinsk", distretto degli Urali: la ghisa artistica di Kasli, l'acciaio inciso e la torre
 * dell'orologio di Zlatoust, il parco del Taganaj, Arkaim, il lago Turgojak, il meteorite del 2013, i minerali della
 * riserva dell'Il'men', la cresta di Zjuratkul', la vecchia centrale di Porogi, il cammello di Čeljabinsk, il monte
 * Magnitnaja, l'oro di Miass, la siviera, la linfa di betulla. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-chelyabinsk', [
    ['kasli', () => rect(12, 62, 36, 8, 'black', 1.2) + R.horse({ x: 32, y: 46, k: 1, fill: 'black', mane: 'grey-2' }) + each(3, (i) => line(`M${16 + i * 12} 66h6`, 'grey-2', .8)) + P.sparkle(48, 22, 2.4, 'snow'), 'Kasli cast-iron sculpture', 'Scultura in ghisa di Kasli', 'Каслинское литьё'],
    ['zlatoust-engraving', () => R.blade({ x: 30, y: 42, kind: 'engraved', rot: -30, fill: 'grey', handle: 'wood-2' }), 'Zlatoust engraved steel', 'Acciaio inciso di Zlatoust', 'Златоустовская гравюра на стали'],
    ['zlatoust-tower', () => R.belfry({ x: 30, base: 72, w: 16, h: 50, tiers: 3, top: 'ball', dome: 'green', fill: 'cream', trim: 'snow' }) + circ(30, 40, 4, 'snow', .9) + line('M30 40v-3M30 40h2', 'ink', .7), 'Zlatoust clock tower', 'La torre dell\'orologio di Zlatoust', 'Златоустовская часовая башня'],
    ['taganay', () => R.range({ peaks: [[14, 30], [30, 20], [48, 28]], base: 60, fill: 'rock', snow: 0 }) + each(3, (i) => path(`M${22 + i * 8} 22l2 -4 2 4Z`, 'stone-2', .8)) + R.taiga({ y: 72, n: 6, h: 16 }), 'Taganay national park', 'Parco nazionale del Taganaj', 'Таганай'],
    ['arkaim', () => R.steppe({ y: 62, fill: 'grass' }) + [24, 16, 8].map((r) => P.ell(30, 46, r, r * .5, 'none', 1.6)).join('') + each(8, (i) => line(`M30 46l${24 * Math.cos(i * .785)} ${12 * Math.sin(i * .785)}`, 'wood', .7)), 'Arkaim ancient settlement', 'Arkaim, l\'antico insediamento', 'Аркаим'],
    ['turgoyak', () => P.lake({ x: 30, y: 56, rx: 24, ry: 10, fill: 'lagoon' }) + R.range({ peaks: [[16, 30], [44, 26]], base: 50, fill: 'leaf' }) + path('M40 56Q44 52 48 56Q44 58 40 56Z', 'rock', .9), 'Lake Turgoyak', 'Lago Turgojak', 'Озеро Тургояк'],
    ['meteorite', () => P.cloud(20, 60, 1, 'smoke') + line('M50 10L22 50', 'orange', 6) + line('M50 10L22 50', 'yellow', 2.4) + circ(20, 52, 7, 'stone-2', 1.2) + dots([[18, 50], [22, 54]], 1.2, 'wood') + face(20, 52, .5), 'Chelyabinsk meteorite', 'Il meteorite di Čeljabinsk', 'Челябинский метеорит'],
    ['ilmen-minerals', () => R.gem({ kind: 'crystal', x: 22, y: 46 }) + path('M36 58L40 40L48 34L54 44L50 60Z', 'purple', 1.2) + line('M40 40L46 46L48 34M46 46L50 60', 'pink', .8), 'Ilmen reserve minerals', 'I minerali della riserva dell\'Il\'men\'', 'Ильменские минералы'],
    ['zyuratkul', () => P.lake({ x: 30, y: 60, rx: 24, ry: 6, fill: 'sea-2' }) + R.range({ peaks: [[12, 36], [30, 28], [50, 34]], base: 56, fill: 'mount-2', snow: 0 }) + R.taiga({ y: 56, n: 5, h: 10 }), 'Zyuratkul ridge and lake', 'La cresta e il lago di Zjuratkul\'', 'Зюраткуль'],
    ['porogi', () => P.sea({ y: 30, fill: 'sea-2', bottom: 44 }) + rect(10, 34, 30, 22, 'brick', 1.2) + P.windows(13, 38, 24, 10, 4, 1, { ww: 3, wh: 6 }) + P.sea({ y: 58, fill: 'sea', foam: true }) + R.taiga({ y: 34, n: 2, h: 12, x1: 40, x2: 56 }), 'Porogi old hydroelectric plant', 'La vecchia centrale idroelettrica di Porogi', 'Пороги'],
    ['chelyabinsk-camel', () => R.camel({ x: 32, y: 44, k: 1.1, fill: 'copper' }) + rect(12, 62, 40, 6, 'stone', 1.1), 'Camel monument of Chelyabinsk', 'Il monumento del cammello a Čeljabinsk', 'Челябинский верблюд'],
    ['magnitnaya', () => path('M4 66C14 50 22 36 30 34C38 36 46 50 56 66Z', 'terracotta', 1.2) + each(4, (i) => line(`M${12 + i * 3} ${60 - i * 6}h${36 - i * 6}`, 'wine', 1)) + path('M22 26L26 18L34 18L38 26Z', 'grey', 1) + line('M24 22h12', 'red', 1.4) + P.ground(66, 'grass'), 'Magnitnaya mountain of Magnitogorsk', 'Il monte Magnitnaja di Magnitogorsk', 'Гора Магнитная'],
    ['miass-gold', () => R.gem({ kind: 'gold', x: 30, y: 44 }), 'Miass gold', 'L\'oro di Miass', 'Миасское золото'],
    ['steel-ladle', () => path('M14 30H46L42 60H18Z', 'grey-2', 1.3) + ell(30, 30, 16, 4, 'lava', 1) + line('M10 28Q30 12 50 28', 'grey', 2) + path('M46 36Q54 40 54 52', 'orange', 3) + P.sparkle(18, 22, 2.4, 'yellow') + P.sparkle(42, 18, 2, 'yellow'), 'Ural steel ladle', 'La siviera dell\'acciaio degli Urali', 'Уральская сталь'],
    ['birch-sap', () => R.birch({ x: 20, base: 72, h: 56 }) + line('M22 44l8 2', 'grey-2', 1.2) + line('M30 46v6', 'sky', 1.2) + path('M28 52h14l-2 18h-10Z', 'ice', 1.2) + path('M29 58h12l-1.4 12h-9.2Z', 'ice', 0) + face(35, 64, .5), 'Birch sap', 'Linfa di betulla', 'Берёзовый сок'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
