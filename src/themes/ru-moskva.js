/* Tema "Mosca" (città federale), distretto Centrale, mazzo russo. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori,
 * 4 stagioni): torre Spasskaja del Cremlino, San Basilio, Università MGU, Bol'šoj · Ostankino, metropolitana, Cristo
 * Salvatore · torta Praga, Ptič'e moloko, kalač, gelato plombir · Campana dello Zar, GUM, Moskva-City, Kolomenskoe.
 * Significati in docs/themes.md; primitive in prims.js e prims-ru*.js. */
(function (G) {
  const HH = G.HH, P = HH.themePrims, R = P.ru;
  const { path, line, rect, each, dots } = P;
  R.region('ru-moskva', [
    // torre del Salvatore: mattoni rossi, orologio, piani a gradoni, tenda verde; mura merlate ai lati
    ['spasskaya', () => R.kwall({ x1: 4, x2: 56, y: 56, base: 72 }) + R.ktower({ x: 30, base: 72, w: 15, h: 34, tiers: 2, clock: true, roof: 'green' }), 'Spasskaya Tower', 'Torre Spasskaja', 'Спасская башня'],
    // cattedrale di San Basilio: cupole a spirale di colori diversi attorno alla tenda centrale
    ['st-basil', () => rect(8, 52, 44, 20, 'brick', 1.2) + each(4, (i) => R.slit(13 + i * 11.4, 57, 3, 9)) + R.tentChurch({ x: 30, base: 52, w: 12, h: 46, fill: 'brick', roof: 'brick', dome: 'gold' })
      + [[12, 52, 10, 'green', 'gold'], [48, 52, 10, 'gold', 'green'], [20, 44, 11, 'red', 'snow'], [40, 44, 11, 'blue', 'snow']].map(([x, y, w, f, s]) => rect(x - 3, y - 8, 6, 9, 'brick', 1) + R.onion({ x, y: y - 8, w, fill: f, stripes: s })).join(''), "St Basil's Cathedral", 'San Basilio', 'Храм Василия Блаженного'],
    ['mgu', () => R.stalin({ x: 30, base: 72, w: 48, h: 62, fill: 'cream' }), 'Moscow State University', 'Università MGU', 'Главное здание МГУ'],
    // teatro Bol'šoj: pronao a otto colonne con la quadriga di Apollo
    ['bolshoi', () => P.temple({ x: 30, base: 66, w: 46, h: 30, cols: 8, fill: 'cream' }) + path('M22 26l3 -6 4 -1 1 3 2 -4 4 1 2 7Z', 'copper', 1) + line('M24 26l2 -9', 'copper', 1.2), 'Bolshoi Theatre', "Teatro Bol'šoj", 'Большой театр'],
    ['ostankino', () => R.tvtower({ x: 30, base: 72, h: 68 }), 'Ostankino Tower', 'Torre di Ostankino', 'Останкинская башня'],
    // metropolitana: volta dorata della stazione col lampadario, treno che arriva
    ['metro', () => path('M4 72V30Q30 4 56 30V72Z', 'cream', 1.3) + path('M10 72V34Q30 14 50 34V72Z', 'gold', 1) + line('M30 18v8', 'ink', .8)
      + path('M24 26h12l-2 5h-8Z', 'yellow', .9) + dots([[25, 32], [30, 33], [35, 32]], 1.2, 'yellow') + rect(16, 44, 28, 26, 'blue', 1.3, 6) + rect(20, 48, 20, 9, 'sky', 1, 2)
      + P.circ(21, 63, 2.2, 'yellow', .8) + P.circ(39, 63, 2.2, 'yellow', .8) + rect(4, 70, 52, 3, 'stone-2', 1), 'Moscow Metro', 'Metropolitana', 'Московское метро'],
    ['christ-saviour', () => R.church({ x: 30, base: 72, w: 40, h: 24, wall: 'snow', dome: 'gold', domes: 5, drum: 1.15 }), 'Cathedral of Christ the Saviour', 'Cristo Salvatore', 'Храм Христа Спасителя'],
    ['praga', () => R.cake({ fill: 'choco', cream: 'cream-2', top: 'choco', deco: 'drip' }), 'Prague cake', 'Torta Praga', 'Торт «Прага»'],
    ['ptichye-moloko', () => R.cake({ fill: 'cream', cream: 'snow', top: 'choco', layers: 2, h: 18, deco: '' }), "Bird's milk cake", "Torta Ptič'e moloko", 'Торт «Птичье молоко»'],
    ['kalach', () => R.bread2({ kind: 'kalach' }), 'Moscow kalach', 'Kalač di Mosca', 'Московский калач'],
    ['plombir', () => R.icecream({ kind: 'cup', fill: 'cream', top: 'pink' }), 'Plombir ice cream', 'Gelato plombir', 'Пломбир в стаканчике'],
    ['tsar-bell', () => R.bell({ x: 30, y: 16, w: 34, crack: true }) + path('M44 66l6 -6 4 8Z', 'gold', 1) + rect(8, 70, 44, 3, 'stone', 1), 'Tsar Bell', 'Campana dello Zar', 'Царь-колокол'],
    // GUM: lunga facciata chiara con le torrette e il tetto a volte di vetro
    ['gum', () => rect(4, 44, 52, 26, 'stone', 1.2) + each(3, (i) => path(`M${6 + i * 17} 44Q${14.5 + i * 17} 34 ${23 + i * 17} 44Z`, 'ice', 1)) + each(4, (i) => R.ktower({ x: 5 + i * 16.6, base: 46, w: 5, h: 8, fill: 'stone', top: 'tent', roof: 'green', merlon: '' }))
      + P.windows(7, 50, 46, 14, 8, 2, { ww: 2.6, wh: 4 }), 'GUM', 'GUM', 'ГУМ'],
    ['moscow-city', () => rect(8, 30, 10, 42, 'sea-2', 1.2) + path('M22 72V14L28 8L34 14V72Z', 'sky', 1.2) + path('M38 72V22Q44 16 50 22V72Z', 'teal', 1.2) + each(6, (i) => line(`M23 ${18 + i * 9}h10M39 ${28 + i * 7}h10M9 ${36 + i * 6}h8`, 'ice', .8)) + rect(4, 70, 52, 3, 'grey-2', 1), 'Moscow City', 'Moskva-City', 'Москва-Сити'],
    ['kolomenskoye', () => R.tentChurch({ x: 30, base: 70, w: 30, h: 62, fill: 'snow', roof: 'snow', dome: 'gold' }) + P.ground(70, 'grass'), 'Church of the Ascension, Kolomenskoye', 'Kolomenskoe', 'Коломенское'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
