/* Tema "Territorio della Kamčatka", distretto dell'Estremo Oriente: il vulcano Ključevskaja, la Valle dei Geyser, il
 * Korjakskij sopra Petropavlovsk, gli scogli dei Tre Fratelli, il lago Kuril'skoe, l'orso bruno col salmone, il salmone
 * rosso (nerka), il granchio reale, il caviale rosso, l'aquila di mare di Steller, la lontra marina, i cani da slitta della
 * Beringia, la caldera di Uzon, le fumarole del Mutnovskij, la festa koriaka Hololo. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-kamchatka', [
    ['klyuchevskaya', () => P.volcano({ x: 30, base: 68, w: 52, h: 46, crater: 7, fill: 'mount-2', smoke: true, lava: true, snow: true }) + P.ground(68, 'grass'), 'Klyuchevskaya Sopka volcano', 'Il vulcano Ključevskaja Sopka', 'Ключевская сопка'],
    ['valley-geysers', () => R.geyser({ x: 30, base: 66, h: 46, ground: 'terracotta' }) + R.geyser({ x: 48, base: 66, h: 20, ground: 'terracotta' }).replace(/<path d="M6 [^>]*\/>/, ''), 'Valley of Geysers', 'La Valle dei Geyser', 'Долина гейзеров'],
    ['koryaksky', () => P.sea({ y: 60, fill: 'sea-2' }) + P.volcano({ x: 30, base: 60, w: 50, h: 40, crater: 6, fill: 'mount', smoke: false, lava: false, snow: true }) + R.ship({ x: 44, y: 66, w: 14, kind: 'barge', fill: 'red', deck: 'snow' }), 'Koryaksky volcano above Petropavlovsk', 'Il vulcano Korjakskij sopra Petropavlovsk', 'Корякская сопка'],
    ['three-brothers', () => P.sea({ y: 52, fill: 'sea', bottom: 75 }) + [[16, 12, 30], [30, 10, 24], [44, 12, 32]].map(([x, w, h]) => path(`M${x - w / 2} 62L${x - w * .3} ${62 - h}Q${x} ${58 - h} ${x + w * .3} ${62 - h}L${x + w / 2} 62Z`, 'mount-2', 1.2)).join('') + P.waves(66, 8, 52, 'snow', 1.2), 'Three Brothers rocks', 'Gli scogli dei Tre Fratelli', 'Три брата'],
    ['kuril-lake', () => P.lake({ x: 30, y: 58, rx: 24, ry: 9, fill: 'sea-2' }) + P.volcano({ x: 30, base: 52, w: 36, h: 24, crater: 6, fill: 'mount', smoke: false, lava: false, snow: true }) + R.bear({ x: 14, y: 54, k: .32, fill: 'wood' }), 'Kurilskoye lake with its bears', 'Il lago Kuril\'skoe e i suoi orsi', 'Курильское озеро'],
    ['bear-salmon', () => P.sea({ y: 62, fill: 'sea-2' }) + R.bear({ x: 30, y: 44, k: 1, fill: 'wood', belly: 'tan', fish: 'red' }), 'Kamchatka brown bear with salmon', 'L\'orso bruno della Kamčatka col salmone', 'Камчатский медведь с лососем'],
    ['sockeye', () => R.salmon({ x: 30, y: 42, len: 44, fill: 'red', head: 'green' }) + P.waves(64, 8, 52, 'sea', 1.4), 'Sockeye salmon (nerka)', 'Il salmone rosso (nerka)', 'Нерка'],
    ['king-crab', () => R.crab({ x: 30, y: 44, k: 1.2, fill: 'red' }), 'Kamchatka king crab', 'Il granchio reale della Kamčatka', 'Камчатский краб'],
    ['red-caviar', () => R.caviar({ fill: 'orange', kind: 'bowl' }), 'Red salmon caviar', 'Il caviale rosso di salmone', 'Красная икра'],
    ['steller-eagle', () => R.bird2({ x: 30, y: 40, k: 1.15, kind: 'eagle', fill: 'black' }) + path('M4 72Q30 64 56 72', 'rock', 1.2), "Steller's sea eagle", 'L\'aquila di mare di Steller', 'Белоплечий орлан'],
    ['sea-otter', () => P.sea({ y: 40, fill: 'sea-2', bottom: 75 }) + g(ell(0, 0, 18, 8, 'wood-2', 1.3) + circ(-14, -4, 7, 'tan', 1.2) + P.face(-14, -4, .5) + ell(-2, -6, 4, 3, 'wood', 1) + circ(-2, -8, 2.4, 'grey', .8) + line('M12 2l6 -4', 'wood-2', 3), 'translate(32 50)'), 'Sea otter (kalan)', 'La lontra marina (kalan)', 'Калан'],
    ['beringia-dogs', () => P.ground(62, 'snow') + [12, 24].map((x) => R.beast({ x, y: 48, k: .45, fill: 'grey', belly: 'snow', ears: 'point', tail: 'bushy', legs: 'snow', snout: 'snow' })).join('') + rect(34, 48, 16, 5, 'wood', 1) + line('M32 55H52Q56 55 54 49', 'wood-2', 1.2) + P.person({ x: 46, base: 48, k: .3, robe: 'orange', hat: 'hood', hatFill: 'tan' }) + line('M18 44h16', 'red', 1), 'Beringia dog-sled race', 'La corsa delle slitte Beringia', 'Гонка «Берингия»'],
    ['uzon', () => path('M4 30Q30 20 56 30V72H4Z', 'olive', 1.2) + ell(18, 52, 8, 4, 'lagoon', 1) + ell(40, 58, 10, 4, 'saffron', 1) + ell(34, 44, 5, 2.4, 'sea', .9) + P.steam(18, 46) + P.steam(40, 52, 'smoke'), 'Uzon caldera hot pools', 'Le pozze calde della caldera di Uzon', 'Кальдера Узон'],
    ['mutnovsky', () => path('M4 72V40L14 28L30 34L46 26L56 36V72Z', 'stone-2', 1.2) + ell(30, 52, 18, 8, 'yellow', 1) + P.cloud(22, 42, .9, 'smoke') + P.cloud(36, 38, .7, 'smoke') + R.ice({ x: 48, y: 40, w: 12, h: 8 }), 'Mutnovsky fumaroles', 'Le fumarole del Mutnovskij', 'Мутновский вулкан'],
    ['hololo', () => P.sea({ y: 60, fill: 'sea-2', foam: false }) + R.drum({ x: 30, y: 38, fill: 'cream', rim: 'wood', sign: 'red' }) + R.seal({ x: 30, y: 38, k: .3, fill: 'grey' }), 'Koryak Hololo seal festival', 'La festa koriaka della foca Hololo', 'Хололо'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
