/* Tema "Repubblica del Daghestan", distretto del Caucaso settentrionale: la fortezza Naryn-Kala di Derbent, la moschea
 * Džuma di Machačkala, il villaggio abbandonato di Gamsutl', il canyon del Sulak, la duna di Sarykum, la cascata di Tobot,
 * il tur del Daghestan, la foca del Caspio, l'argento di Kubači, la ceramica di Balchar, il tappeto di Tabasaran, il legno
 * intarsiato di Unclukul, il chinkal, il čudu, l'urbeč. docs/themes.md */
(function (G) {
  const P = G.HH.themePrims, R = P.ru;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  R.region('ru-dagestan', [
    ['derbent', () => P.hills({ y: 50, fill: 'olive', fill2: 'grass' }) + R.kwall({ x1: 6, x2: 54, y: 34, base: 56, fill: 'sand', merlon: 'square' }) + [8, 30, 52].map((x) => R.ktower({ x, base: 56, w: 9, h: 28, fill: 'sand', merlon: 'square', top: 'flat' })).join('') + P.sea({ y: 66, fill: 'sea', foam: false }), 'Naryn-Kala fortress of Derbent', 'Fortezza Naryn-Kala di Derbent', 'Нарын-Кала в Дербенте'],
    ['juma-makhachkala', () => R.mosque({ x: 30, base: 70, w: 30, h: 18, minarets: 2, mh: 56, dome: 'sky', fill: 'snow', top: 'cone' }), 'Juma Mosque of Makhachkala', 'Moschea Džuma di Machačkala', 'Джума-мечеть Махачкалы'],
    ['gamsutl', () => path('M4 72L10 30L30 18L50 26L56 72Z', 'mount', 1.2) + [[16, 38], [26, 30], [36, 34], [22, 48], [34, 46], [44, 52], [18, 60], [30, 58]].map(([x, y]) => rect(x - 4, y - 4, 8, 8, 'stone', .9) + rect(x - 1, y - 2, 2, 3, 'navy', 0)).join(''), 'Gamsutl ghost village', 'Gamsutl\', il villaggio fantasma', 'Гамсутль'],
    ['sulak-canyon', () => path('M4 20H24L26 72H4ZM56 20H36L34 72H56Z', 'stone-2', 1.2) + path('M24 72C26 56 22 40 28 24H32C36 40 32 56 36 72Z', 'lagoon', 1.1) + line('M4 34h18M38 40h16', 'stone', 1), 'Sulak canyon', 'Canyon del Sulak', 'Сулакский каньон'],
    ['sarykum', () => P.sun(46, 18, 5) + R.dunes({ y: 46, fill: 'sand', fill2: 'crust' }) + R.dunes({ y: 58, fill: 'crust', fill2: 'tan' }), 'Sarykum sand dune', 'Duna di Sarykum', 'Бархан Сарыкум'],
    ['tobot', () => R.waterfall({ x: 30, y: 14, h: 44, w: 10, rock: 'mount-2' }) + P.flower({ x: 10, y: 66, r: 3, fill: 'red', center: 'gold' }), 'Tobot waterfall at Khunzakh', 'Cascata di Tobot a Chunzach', 'Водопад Тобот'],
    ['dagestan-tur', () => R.range({ peaks: [[30, 52]], base: 72, fill: 'rock' }) + R.beast({ x: 32, y: 38, k: 1, fill: 'wood', belly: 'tan', horns: 'argali', ears: 'point', beard: 'wood-2', legs: 'wood-2' }), 'East Caucasian tur', 'Tur del Caucaso orientale', 'Дагестанский тур'],
    ['caspian-seal', () => P.sea({ y: 58, fill: 'sea' }) + R.seal({ x: 30, y: 50, k: 1, fill: 'stone-2', belly: 'stone' }) + dots([[16, 46], [28, 44], [40, 48]], 1.2, 'grey-2'), 'Caspian seal', 'Foca del Caspio', 'Каспийский тюлень'],
    ['kubachi', () => R.paint({ obj: 'jug', style: 'kubachi', y: 40 }), 'Kubachi silver', 'Argento di Kubači', 'Кубачинское серебро'],
    ['balkhar', () => g(path('M-10 20C-16 10 -14 -4 -6 -8V-14H6V-8C14 -4 16 10 10 20Z', 'terracotta', 1.3) + line('M-10 0h20M-8 10q8 -6 16 0', 'snow', 1.2) + dots([[-6, 4], [0, 6], [6, 4]], 1, 'snow') + path('M6 -10C14 -12 16 -4 12 0', 'none', 1.6), 'translate(30 46)'), 'Balkhar ceramics', 'Ceramica di Balchar', 'Балхарская керамика'],
    ['tabasaran-carpet', () => R.cloth({ kind: 'carpet', fill: 'wine', fill2: 'navy', motif: 'gold' }), 'Tabasaran carpet', 'Tappeto di Tabasaran', 'Табасаранский ковёр'],
    ['untsukul', () => g(path('M-14 -4H14V18C14 22 -14 22 -14 18Z', 'wood-2', 1.3) + path('M-16 -4L-12 -10H12L16 -4Z', 'wood-2', 1.2) + each(4, (i) => line(`M${-10 + i * 6.6} 0l3 6-3 6`, 'grey', 1)) + line('M-12 16h24', 'grey', 1), 'translate(30 44)'), 'Untsukul wood with metal inlay', 'Legno intarsiato di metallo di Unclukul', 'Унцукульская насечка'],
    ['khinkal', () => R.dumplings({ kind: 'khinkal', plate: 'red' }), 'Dagestani khinkal', 'Chinkal daghestano', 'Хинкал'],
    ['chudu', () => P.plate({ x: 30, y: 58, rx: 24, ry: 9 }) + ell(30, 52, 20, 7, 'crust', 1.3) + each(3, (i) => line(`M${18 + i * 12} 50l4 4`, 'wood', .8)) + rect(28, 46, 6, 3, 'cheese', .6, 1) + face(30, 53, .6), 'Chudu flatbread pie', 'Čudu, focaccia ripiena', 'Чуду'],
    ['urbech', () => rect(18, 30, 24, 36, 'coffee', 1.3, 4) + rect(16, 24, 28, 7, 'cream', 1.1, 2) + rect(18, 40, 24, 12, 'cream', .8) + line('M44 30L54 16', 'wood', 1.6) + ell(43, 31, 3, 1.6, 'coffee', .7) + dots([[22, 44], [28, 47], [36, 44]], 1.2, 'wood') + face(30, 58, .7).replace(/var\(--th-ink\)/g, 'var(--th-cream)'), 'Urbech seed paste', 'Urbeč, crema di semi', 'Урбеч'],
  ]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
