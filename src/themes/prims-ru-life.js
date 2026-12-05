/* Primitive dei temi russi, parte 2: animali, cibi e artigianato (HH.themePrims.ru, dopo prims-ru.js).
 * Stesse regole di prims.js: SVG per <svg viewBox="0 0 60 80">, colori per nome di token, faccine kawaii su cibi,
 * oggetti e animali (mai sui monumenti). Esempi:
 *   R.bear({ fill: 'snow' })                         orso polare seduto
 *   R.beast({ fill: 'tan', antlers: 'reindeer' })    renna (quadrupede di P.critter con palchi, corna, strisce, macchie)
 *   R.paint({ obj: 'teapot', style: 'gzhel' })       teiera dipinta di Gžel'
 *   R.dumplings({ kind: 'pozy' })                    buuzy buriati nel piatto
 * Elenco completo: docs/themes.md, "Primitive russe".
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const P = HH.themePrims, R = P && P.ru;
  if (!R || R.bear) return;
  const { path, line, circ, ell, rect, g, each, dots, face, happy, sparkle } = P;
  const T = R.T;

  /* ---------- animali ---------- */
  // orso seduto visto di fronte: fill wood (bruno) | snow (polare) | black (dal collare, Estremo Oriente); fish = pesce tra le zampe
  R.bear = ({ x = 30, y = 46, k = 1, fill = 'wood', belly = '', fish = '', collar = '' } = {}) => {
    let o = ell(-8, 20, 6, 4, fill, 1.1) + ell(8, 20, 6, 4, fill, 1.1) + ell(0, 8, 14, 15, fill, 1.2) + (belly ? ell(0, 11, 8, 9, belly, 0) : '');
    if (collar) o += path('M-10 -2Q0 6 10 -2L7 3Q0 8 -7 3Z', collar, .8);
    if (fish) o += g(P.fish({ x: 0, y: 0, len: 22, fill: fish }), 'translate(0 10) rotate(-12)');
    o += ell(-11, 8, 4, 6, fill, 1.1, 20) + ell(11, 8, 4, 6, fill, 1.1, -20);
    o += circ(-8, -18, 4, fill, 1.1) + circ(8, -18, 4, fill, 1.1) + circ(-8, -18, 1.8, 'blush', 0) + circ(8, -18, 1.8, 'blush', 0) + circ(0, -10, 11, fill, 1.2);
    o += ell(0, -6, 5, 3.8, belly || (fill === 'snow' ? 'cream' : 'tan'), .9) + ell(0, -7.4, 1.8, 1.2, 'ink', 0) + P.eyes(0, -12, .7) + P.blush(0, -12, .62) + line('M-1.4 -4.4q1.4 1.2 2.8 0', 'ink', .8);
    return g(o, `translate(${x} ${y}) scale(${k})`);
  };
  // quadrupede (P.critter) con aggiunte: antlers reindeer | moose | maral · horns argali | goat | bison | saiga | yak
  // · coat stripes (tigre) | spots (leopardo) | rosettes (irbis) · hump (bisonte, yak) · beard
  R.beast = ({ x = 30, y = 48, k = 1, fill = 'tan', antlers = '', horns = '', coat = '', hump = false, beard = '', mark = 'ink', ...o } = {}) => {
    let back = '', top = '';
    if (hump) back += ell(-4, -8, 11, 7, fill, 1.2);
    if (antlers === 'reindeer') back += line('M-16 -16C-22 -24 -20 -34 -12 -38M-19 -24l-6 -3M-17 -31l-5 -6M-11 -16C-6 -24 -2 -30 2 -36M-6 -24l5 -3M-3 -30l-1 -6M-16 -17l-4 2', 'wood-2', 1.8);
    else if (antlers === 'moose') back += path('M-16 -16L-22 -20L-30 -18L-26 -24L-30 -28L-22 -27L-20 -32L-16 -24ZM-11 -16L-4 -21L4 -20L1 -26L6 -30L-2 -29L-4 -33L-9 -25Z', 'tan', 1);
    else if (antlers === 'maral') back += line('M-16 -16L-20 -32M-18 -24l-6 -4M-19 -29l-5 -2M-11 -16L-6 -32M-8 -24l5 -4M-7 -29l5 -2', 'wood-2', 1.6);
    if (horns === 'argali') top += line('M-12 -15C-6 -24 6 -18 2 -10C-1 -6 -6 -8 -4 -11', 'ink', 4.6) + line('M-12 -15C-6 -24 6 -18 2 -10C-1 -6 -6 -8 -4 -11', 'stone-2', 3);
    else if (horns === 'goat') top += line('M-14 -16L-8 -30M-11 -16L-2 -28', 'ink', 2.6) + line('M-14 -16L-8 -30M-11 -16L-2 -28', 'stone', 1.4);
    else if (horns === 'bison') top += line('M-20 -12q-4 -4 -2 -8M-8 -12q4 -4 2 -8', 'ink', 2.2);
    else if (horns === 'saiga') top += line('M-15 -16L-14 -26M-12 -16L-9 -25', 'honey', 2) + ell(-25, -5, 4, 3.4, fill, 1);
    else if (horns === 'yak') top += line('M-21 -14q-6 -2 -4 -9M-7 -14q6 -2 4 -9', 'ink', 3) + line('M-21 -14q-6 -2 -4 -9M-7 -14q6 -2 4 -9', 'snow', 1.6);
    if (coat === 'stripes') top += line('M-6 -8l2 5M0 -9l1 6M6 -8l-1 6M11 -6l-2 5M-17 -16l1 3M-11 -16l-1 3M15 -2q3 1 5 4', mark, 1.4);
    else if (coat === 'spots') top += dots([[-6, -4], [0, -6], [6, -3], [3, 2], [-3, 3], [10, 0], [-10, 1]], 1.2, mark);
    else if (coat === 'rosettes') top += [[-6, -4], [2, -5], [8, 1], [-2, 3]].map(([a, b]) => circ(a, b, 1.8, 'none', .9)).join('');
    if (beard) top += path('M-18 -3L-14 6L-11 -2Z', beard, .8);
    return g(back + P.critter(Object.assign({ x: 0, y: 0, k: 1, fill }, o)) + top, `translate(${x} ${y}) scale(${k})`);
  };
  // cavallo di profilo (collo lungo, muso allungato, criniera e coda): fill mantello, mane criniera, socks calzini
  R.horse = ({ x = 30, y = 46, k = 1, fill = 'wood', mane = 'wood-2', socks = '', spots = '' } = {}) => g(line('M13 -3C20 0 21 8 19 14', mane, 3.4) + [-10, -5, 6, 11].map((lx) => rect(lx - 1.6, 4, 3.2, 14, fill, 1, 1) + (socks ? rect(lx - 1.6, 14, 3.2, 4, socks, .6) : '')).join('')
    + ell(0, 0, 15, 8, fill, 1.2) + path('M-10 -3C-12 -10 -14 -16 -16 -20L-9 -22C-6 -16 -4 -10 -2 -6Z', fill, 1.2) + path('M-16 -20C-20 -20 -25 -16 -26 -13C-26 -11 -24 -10 -22 -11L-13 -14C-11 -16 -11 -19 -12 -21Z', fill, 1.1)
    + path('M-12 -22l1 -5 2.4 4Z', fill, .9) + line('M-10 -22C-6 -18 -4 -12 -1 -6', mane, 2.6) + circ(-17, -18, 1, 'ink', 0) + circ(-24.4, -12.6, .6, 'ink', 0) + ell(-19, -15, 1.4, .8, 'blush', 0)
    + (spots ? dots([[-6, -2], [2, -4], [8, 0], [-2, 3]], 1.6, spots) : ''), `translate(${x} ${y}) scale(${k})`);
  // tigre dell'Amur, leopardo dell'Estremo Oriente, irbis, lince
  R.tiger = (o = {}) => R.beast(Object.assign({ fill: 'orange', belly: 'snow', coat: 'stripes', ears: 'round', tail: 'long', legs: 'orange', snout: 'snow' }, o));
  // foca (nerpa del Bajkal, foca degli anelli): sdraiata, testa tonda con gli occhioni
  R.seal = ({ x = 30, y = 52, k = 1, fill = 'grey', belly = 'smoke' } = {}) => g(path('M-20 2C-20 -8 -6 -10 6 -6C14 -3 20 2 24 -2L22 6C16 8 10 10 0 10C-12 10 -20 8 -20 2Z', fill, 1.2) + ell(-4, 6, 12, 3.4, belly, 0)
    + path('M22 -2l6 -4-2 6 4 2-6 1Z', fill, 1) + ell(4, 9, 5, 2, fill, 1, 20) + circ(-16, -6, 9, fill, 1.2) + P.eyes(-17, -7, .9) + ell(-17, -2.4, 1.6, 1.1, 'ink', 0)
    + line('M-21 -2l-6 -1M-21 -1l-6 2M-13 -2l6 -1M-13 -1l6 2', 'ink', .5) + ell(-23, -4, 1.6, 1, 'blush', 0) + ell(-11, -4, 1.6, 1, 'blush', 0), `translate(${x} ${y}) scale(${k})`);
  // tricheco
  R.walrus = ({ x = 30, y = 50, k = 1, fill = 'tan' } = {}) => g(path('M-16 10C-20 -6 -12 -16 0 -16C12 -16 20 -6 18 10Z', fill, 1.2) + ell(-8, 12, 7, 3, fill, 1) + ell(8, 12, 7, 3, fill, 1)
    + ell(-3.4, -2, 4.4, 3.4, 'tan', 1) + ell(3.4, -2, 4.4, 3.4, 'tan', 1) + line('M-3 1V12M3 1V12', 'ink', 2.6) + line('M-3 1V12M3 1V12', 'snow', 1.4) + P.eyes(0, -9, .7) + dots([[-5, -2], [-3, -3], [3, -3], [5, -2]], .5, 'ink'), `translate(${x} ${y}) scale(${k})`);
  // cetacei: beluga (bianca, fronte tonda) | humpback (megattera, pinne lunghe) | orca
  R.whale = ({ x = 30, y = 46, k = 1, kind = 'beluga' } = {}) => {
    const fill = kind === 'beluga' ? 'snow' : kind === 'orca' ? 'black' : 'grey-2';
    let o = path('M-22 0C-22 -10 -10 -12 4 -10C14 -9 20 -4 24 -8L28 -12L27 -4L30 0L24 -2C18 4 8 8 -4 8C-14 8 -22 6 -22 0Z', fill, 1.2);
    if (kind === 'orca') o += ell(-12, -4, 3, 1.6, 'snow', 0) + path('M-12 4Q0 8 10 3Q0 2 -12 4Z', 'snow', 0) + path('M2 -10L6 -22L10 -9Z', fill, 1);
    if (kind === 'humpback') o += path('M-8 4L-4 16L0 5Z', fill, 1) + each(4, (i) => line(`M${-16 + i * 3} 3v4`, 'smoke', .6));
    if (kind === 'beluga') o += ell(-17, -6, 5, 4, 'snow', .9);
    o += circ(-15, -3, 1.3, kind === 'orca' ? 'snow' : 'ink', 0) + ell(-13, 1, 1.8, 1, 'blush', 0) + line('M-22 1q3 2 6 1', 'ink', .7) + line('M-8 -12q-2 -6 2 -9M-6 -12q2 -6 6 -7', 'sky', 1);
    return g(o, `translate(${x} ${y}) scale(${k})`);
  };
  // mammut (Jacuzia): pelo lungo, zanne ricurve, proboscide
  R.mammoth = ({ x = 30, y = 46, k = 1, fill = 'wood' } = {}) => g(each(4, (i) => rect(-12 + i * 7, 6, 5, 12, fill, 1, 1.6)) + path('M-16 4C-20 -14 -8 -22 4 -20C16 -18 20 -8 18 6C10 10 -10 10 -16 4Z', fill, 1.2)
    + path('M-14 -14C-22 -12 -24 -2 -22 6C-22 12 -18 16 -14 14L-12 12C-16 10 -16 4 -14 -2Z', fill, 1.1) + line('M-16 -2C-26 2 -24 12 -16 12', 'ink', 3.2) + line('M-16 -2C-26 2 -24 12 -16 12', 'cream', 2)
    + each(5, (i) => line(`M${-12 + i * 6} 4l-1 4`, 'wood-2', .8)) + ell(-4, -12, 5, 6, fill, 1) + P.eyes(-11, -10, .55) + ell(-14, -7, 1.2, .8, 'blush', 0), `translate(${x} ${y}) scale(${k})`);
  // cammello battriano a due gobbe (Kalmykia, Astrachan')
  R.camel = ({ x = 30, y = 48, k = 1, fill = 'tan' } = {}) => g(each(4, (i) => rect(-10 + i * 6, 4, 3.4, 14, fill, 1, 1.2)) + ell(-6, -8, 5, 6, fill, 1.1) + ell(6, -8, 5, 6, fill, 1.1) + ell(0, 0, 14, 8, fill, 1.2)
    + path('M-12 -2C-16 -8 -16 -16 -18 -20L-22 -20C-26 -20 -26 -14 -22 -14L-20 -14C-20 -8 -18 -2 -14 3Z', fill, 1.1) + P.eyes(-21, -18, .5) + circ(-20, -22, 1.6, fill, .8) + line('M12 -2q4 4 2 10', 'wood-2', 1.4), `translate(${x} ${y}) scale(${k})`);
  // granchio reale della Kamčatka
  R.crab = ({ x = 30, y = 46, k = 1, fill = 'red' } = {}) => g(each(3, (i) => line(`M-8 ${-2 + i * 4}l-12 ${-6 + i * 6}l-2 6M8 ${-2 + i * 4}l12 ${-6 + i * 6}l2 6`, fill, 2.4)) + ell(0, 0, 13, 10, fill, 1.2)
    + dots([[-6, -4], [0, -6], [6, -4], [-4, 2], [4, 2]], 1, 'red-2') + path('M-8 -8l-6 -8 3 -2 2 4 2 -4 2 2ZM8 -8l6 -8 -3 -2 -2 4 -2 -4 -2 2Z', fill, 1) + P.face(0, -1, .7), `translate(${x} ${y}) scale(${k})`);
  // storione (caviale nero, Volga e Caspio): muso lungo, file di scudi ossei
  R.sturgeon = ({ x = 30, y = 42, k = 1, fill = 'grey' } = {}) => g(path('M-26 0L-14 -5C-4 -9 10 -8 18 -3L24 -9L23 0L26 6L18 3C10 6 -4 7 -14 4Z', fill, 1.2) + dots([[-8, -6], [-2, -7], [4, -7], [10, -5]], 1.1, 'snow')
    + line('M-12 1h24', 'snow', .8, ' stroke-dasharray="1.6 1.6"') + circ(-16, -2, 1.1, 'ink', 0) + line('M-22 2l-1 3M-20 2l0 3', 'ink', .6), `translate(${x} ${y}) scale(${k})`);
  // salmone (keta, nerka): pesce di P.fish con le macchie e la mascella a uncino (nerka rossa dalla testa verde)
  R.salmon = ({ x = 30, y = 42, len = 40, fill = 'pink', head = '' } = {}) => P.fish({ x, y, len, fill }) + (head ? g(path('M-20 0C-18 -6 -12 -7 -8 -6V6C-12 7 -18 6 -20 0Z', head, 1), `translate(${x} ${y}) scale(${len / 40})`) + circ(x - len * .32, y - 1, 1.3, 'ink', 0) : '')
    + dots([[x - 2, y - 4], [x + 4, y - 3], [x + 8, y - 5], [x + 2, y + 1]], .9, 'ink');
  // uccelli: crane (gru siberiana bianca) | eagle (aquila di mare di Steller) | owl (gufo) | swan | puffin | duck | falcon | goose | rooster | grouse (gallo cedrone) | bustard
  R.bird2 = ({ x = 30, y = 44, k = 1, kind = 'eagle', fill = '' } = {}) => {
    let o = '';
    if (kind === 'crane') o = line('M2 8V30M-2 8l-3 22', 'red-2', 1.2) + ell(0, 2, 12, 7, fill || 'snow', 1.2) + path('M8 0L16 4L10 6Z', 'black', .9) + line('M-8 -2C-12 -14 -10 -26 -4 -28', fill || 'snow', 3) + line('M-8 -2C-12 -14 -10 -26 -4 -28', 'ink', .5)
      + circ(-4, -29, 3, fill || 'snow', 1) + circ(-4.6, -30.4, 1.4, 'red', 0) + path('M-2 -29l9 2-9 1Z', 'red-2', .7) + circ(-4, -28.6, .7, 'ink', 0);
    else if (kind === 'eagle') o = path('M-12 16L-14 -4C-14 -14 -6 -18 0 -18C8 -18 14 -12 14 -2L12 16Z', fill || 'black', 1.2) + path('M-14 -2C-22 0 -26 8 -24 14L-14 8ZM14 -2C22 0 26 8 24 14L14 8Z', 'snow', 1)
      + path('M-6 16l-2 6h16l-2 -6Z', 'snow', 1) + circ(0, -10, 7, fill || 'black', 1) + path('M2 -12C10 -12 12 -6 8 -2L4 -6Z', 'gold', 1) + circ(-2, -12, 1.2, 'snow', 0) + circ(-2, -12, .6, 'ink', 0) + line('M-4 22l-1 3M4 22l1 3', 'gold', 1.4);
    else if (kind === 'owl') o = ell(0, 4, 12, 15, fill || 'stone', 1.2) + path('M-10 -8L-12 -16L-5 -11ZM10 -8L12 -16L5 -11Z', fill || 'stone', 1) + circ(-5, -4, 4.4, 'snow', 1) + circ(5, -4, 4.4, 'snow', 1)
      + circ(-5, -4, 2, 'ink', 0) + circ(5, -4, 2, 'ink', 0) + circ(-4.4, -4.8, .7, 'shine', 0) + circ(5.6, -4.8, .7, 'shine', 0) + path('M-1.4 0L0 3L1.4 0Z', 'gold', .6) + each(3, (i) => path(`M${-6 + i * 6} ${8 + (i % 2) * 3}l2 2 2 -2`, 'none', .7)) + line('M-4 19v2M4 19v2', 'gold', 1.4);
    else if (kind === 'swan') o = path('M-16 4C-16 14 14 14 18 2C10 6 2 4 -2 0Z', fill || 'snow', 1.2) + line('M-2 2C-6 -8 -4 -20 4 -20C8 -20 9 -16 7 -14', fill || 'snow', 3.4) + line('M-2 2C-6 -8 -4 -20 4 -20C8 -20 9 -16 7 -14', 'ink', .5)
      + path('M7 -15l5 2-5 1Z', 'orange', .7) + circ(4, -18, .7, 'ink', 0) + P.waves(14, -16, 16, 'sky', 1);
    else if (kind === 'puffin') o = ell(0, 4, 10, 13, 'black', 1.2) + ell(1, 8, 6, 9, 'snow', 0) + circ(0, -10, 8, 'black', 1.1) + ell(-1, -9, 5, 4.4, 'snow', 0) + path('M5 -12C12 -12 13 -6 7 -5Z', 'orange', 1) + line('M6 -11l3 4', 'gold', .8)
      + circ(-1, -10, 1, 'ink', 0) + line('M-3 17v3M3 17v3', 'orange', 1.6);
    else if (kind === 'duck') o = path('M-14 2C-14 12 12 12 14 0C8 2 2 0 0 -2Z', fill || 'tan', 1.2) + circ(-4, -8, 7, 'green', 1.1) + path('M-10 -8l-7 1 7 2Z', 'gold', .8) + ell(-6, -1, 5, 1.2, 'snow', 0) + P.eyes(-4, -9, .5);
    else if (kind === 'falcon') o = path('M-8 16L-10 -2C-10 -12 -4 -16 2 -16C8 -16 10 -10 10 -2L8 16Z', fill || 'snow', 1.2) + dots([[-4, 2], [2, 4], [-2, 8], [4, 10], [0, -2]], 1, 'grey-2')
      + circ(0, -9, 6.4, fill || 'snow', 1.1) + path('M5 -10C9 -10 9 -6 6 -5Z', 'gold', .8) + circ(1, -10, 1.1, 'ink', 0) + path('M-10 0C-18 4 -18 12 -14 16L-9 8ZM10 0C18 4 18 12 14 16L9 8Z', 'stone', 1);
    else if (kind === 'goose') o = path('M-16 2C-16 14 14 14 16 2C8 6 0 2 -4 -2Z', fill || 'grey', 1.2) + line('M-4 0C-6 -10 -4 -18 2 -18', 'black', 3.2) + circ(2, -18, 3, 'black', .9) + path('M4 -18l5 1-5 1.6Z', 'black', .6) + ell(2, -16, 1.6, 1, 'snow', 0) + line('M-2 13v4M4 13v4', 'orange', 1.4);
    else if (kind === 'rooster') o = path('M-12 0C-14 12 10 14 12 2L6 -8C4 -14 -2 -14 -2 -8C-2 -4 -8 -4 -12 0Z', fill || 'snow', 1.2) + path('M10 2C16 -10 22 -4 18 4C22 2 22 10 14 8Z', 'black', 1) + path('M-4 -14l1 -4 2 3 2 -4 1 5Z', 'red', .8)
      + path('M-5 -9l-4 1 4 1.4Z', 'gold', .7) + ell(-3, -6, 1.4, 2, 'red', 0) + circ(-2, -10, .8, 'ink', 0) + line('M-2 12v6M4 12v6', 'gold', 1.4);
    else if (kind === 'grouse') o = path('M-14 6C-14 -6 -6 -10 2 -8L10 -16L12 -4C20 -2 22 6 16 12C6 16 -10 14 -14 6Z', fill || 'black', 1.2) + each(5, (i) => path(`M${14 + i} ${-6 + i * 3}l6 -10 2 2-6 10Z`, fill || 'black', .7)) + circ(-6, -8, 2, 'red', 0) + path('M-14 -6l-5 2 5 1Z', 'snow', .7) + circ(-8, -7, .8, 'shine', 0);
    else o = path('M-12 4C-12 -4 -4 -8 4 -6L14 0L6 8C-2 12 -12 10 -12 4Z', fill || 'tan', 1.2) + line('M-6 -6L-8 -16', 'grey', 2.4) + circ(-8, -18, 3, 'grey', .9) + path('M-10 -18l-4 1 4 1Z', 'gold', .6) + dots([[0, 0], [4, 2], [-4, 4]], .9, 'ink') + line('M-2 10v6M2 10v6', 'gold', 1.2);
    return g(o, `translate(${x} ${y}) scale(${k})`);
  };
  // ape (miele della Baškiria, dell'Altaj)
  R.bee = (x, y, k = 1) => g(ell(-3, -5, 4, 2.6, 'ice', .8, -30) + ell(3, -5, 4, 2.6, 'ice', .8, 30) + ell(0, 0, 6, 4.4, 'honey', 1) + line('M-2 -4v8M2 -4v8', 'ink', 1.2) + circ(-6, -1, 2.6, 'ink', 0), `translate(${x} ${y}) scale(${k})`);

  /* ---------- cibi ---------- */
  // ravioli nel piatto: pelmeni (tondi) | vareniki (mezzelune) | pozy (buuzy col buco in cima) | khinkal (pezzi di pasta dagestani)
  // | manti (a fagotto) | chuchvara (piccolissimi nel brodo)
  R.dumplings = ({ x = 30, y = 56, kind = 'pelmeni', plate = 'sky', fill = 'pasta', extra = '' } = {}) => {
    let o = P.plate({ x, y, rx: 24, ry: 9, rim: plate });
    const pos = [[-10, -2], [0, -4], [10, -2], [-5, 2], [6, 2]];
    const one = ([dx, dy], i) => {
      const X = x + dx, Y = y + dy;
      if (kind === 'vareniki') return path(T`M${X - 6} ${Y}A6 4.4 0 0 1 ${X + 6} ${Y}Z`, fill, 1) + line(T`M${X - 5} ${Y - .6}q5 -6 10 0`, 'crust', .6, ' stroke-dasharray="1 1"');
      if (kind === 'pozy') return path(T`M${X - 7} ${Y + 1}C${X - 7} ${Y - 6} ${X - 2} ${Y - 9} ${X} ${Y - 9}C${X + 2} ${Y - 9} ${X + 7} ${Y - 6} ${X + 7} ${Y + 1}Z`, fill, 1) + circ(X, Y - 8, 1.2, 'meat', .6) + line(T`M${X - 3} ${Y - 7}l2 4M${X + 3} ${Y - 7}l-2 4`, 'crust', .6);
      if (kind === 'khinkal') return rect(X - 5, Y - 3, 10, 6, fill, 1, 2) + line(T`M${X - 3} ${Y - 1}h6`, 'crust', .6);
      if (kind === 'manti') return path(T`M${X - 6} ${Y + 1}Q${X} ${Y - 10} ${X + 6} ${Y + 1}Z`, fill, 1) + line(T`M${X} ${Y - 6}v5M${X - 3} ${Y - 2}l3 -4 3 4`, 'crust', .6);
      return ell(X, Y, 5, 4, fill, 1) + line(T`M${X - 4} ${Y + 1}q4 2 8 0`, 'crust', .6) + (i === 1 ? '' : '');
    };
    o += (kind === 'chuchvara' ? ell(x, y - 1, 18, 5, 'cream-2', .9) + each(9, (i) => ell(x - 14 + i * 3.5, y - 1 + (i % 2) * 2, 2.2, 1.6, fill, .6)) : pos.map(one).join(''));
    if (kind === 'khinkal') o += P.bowl({ x: x + 13, y: y - 16, w: 14, h: 7, food: 'tomato', band: '' });
    if (extra === 'cream') o += ell(x + 12, y + 3, 4, 2, 'snow', .8);
    if (extra === 'dill') o += line(T`M${x - 14} ${y - 6}l3 2M${x + 2} ${y - 9}l2 3`, 'basil', 1);
    return o + face(x, y - 3, .7);
  };
  // pila di bliny con la guarnizione: honey | caviar | cream (smetana) | berries | butter
  R.bliny = ({ x = 30, y = 56, top = 'cream', plate = 'sky' } = {}) => {
    let o = P.plate({ x, y: y + 4, rx: 24, ry: 9, rim: plate });
    o += each(4, (i) => ell(x, y - i * 3, 18, 5.4, i % 2 ? 'cheese' : 'crust', 1));
    const ty = y - 9;
    if (top === 'honey') o += path(T`M${x - 10} ${ty}Q${x} ${ty - 6} ${x + 10} ${ty}L${x + 8} ${ty + 6}L${x + 6} ${ty + 2}L${x} ${ty + 4}Z`, 'honey', .8);
    else if (top === 'caviar') o += ell(x, ty - 1, 8, 2.6, 'orange', .8) + dots([[x - 4, ty - 2], [x, ty - 2.4], [x + 4, ty - 1.6]], .9, 'red');
    else if (top === 'berries') o += dots([[x - 4, ty - 1], [x + 1, ty - 2], [x + 5, ty]], 2, 'red') + P.leaf({ x: x + 6, y: ty - 3, len: 5, rot: -40 });
    else if (top === 'butter') o += rect(x - 4, ty - 3, 8, 4, 'cheese', .8, 1);
    else o += path(T`M${x - 7} ${ty}C${x - 6} ${ty - 6} ${x + 6} ${ty - 6} ${x + 7} ${ty}Z`, 'snow', .8);
    return o + face(x, y - 2, .75);
  };
  // zuppa nella scodella: soup beet (boršč) | cabbage (šči) | fish (ucha) | gold (brodo) | okroshka (fredda) | solyanka
  R.soup = ({ x = 30, y = 44, soup = 'beet', garnish = 'cream', bowl = 'snow', band = 'red', spoon = true } = {}) => {
    const FILL = { beet: 'beet', cabbage: 'olive', fish: 'cheese', gold: 'honey', okroshka: 'cream', solyanka: 'orange', shurpa: 'crust' };
    let o = P.bowl({ x, y, w: 40, h: 20, fill: bowl, band, food: FILL[soup] || soup });
    if (garnish === 'cream') o += ell(x - 2, y - 1, 5, 1.8, 'snow', .7);
    if (garnish === 'dill' || garnish === 'cream') o += line(T`M${x + 5} ${y - 1}l3 -1M${x - 9} ${y}l2 -1`, 'basil', 1);
    if (garnish === 'fish') o += ell(x + 4, y, 4, 1.6, 'snow', .7) + circ(x - 6, y, 1.4, 'orange', .5);
    if (garnish === 'egg') o += circ(x + 4, y, 2.4, 'snow', .7) + circ(x + 4, y, 1.1, 'yellow', 0);
    if (garnish === 'lemon') o += circ(x + 5, y - .6, 2.6, 'yellow', .7) + circ(x - 6, y, 1.2, 'black', 0);
    if (garnish === 'meat') o += rect(x - 3, y - 1.6, 5, 2.6, 'meat', .7, .8);
    if (spoon) o += line(T`M${x + 14} ${y - 2}L${x + 22} ${y - 18}`, 'grey-2', 1.6) + ell(x + 13, y - .4, 3, 1.6, 'grey', .8);
    return o + P.steam(x, y - 8) + face(x, y + 10, .75);
  };
  // pasticci: pirozhok (a barchetta) | triangle (eč­počmak) | round (vatruška col ripieno) | kurnik (cupola) | shanga | fish (rybnik)
  // | cheburek (mezzaluna ondulata) | kalitka (aperta, carelia) | chak (pila di čak-čak)
  R.pie = ({ x = 30, y = 50, kind = 'pirozhok', fill = 'crust', inner = 'cream', k = 1 } = {}) => {
    let o;
    if (kind === 'triangle') o = path('M0 -18L18 10Q0 14 -18 10Z', fill, 1.3) + circ(0, -4, 2.4, 'cream-2', .8) + line('M0 -16L-1 -6M-16 9L-3 -2M16 9L3 -2', 'crust', .7);
    else if (kind === 'round') o = ell(0, 0, 18, 9, fill, 1.3) + ell(0, -1, 11, 5, inner, 1);
    else if (kind === 'kurnik') o = path('M-18 8C-18 -14 18 -14 18 8Z', fill, 1.3) + rect(-19, 6, 38, 5, 'crust', 1, 2) + path('M-6 -10l6 -4 6 4M-10 -2h20', 'none', .8) + circ(0, -12, 2.4, fill, .8);
    else if (kind === 'shanga') o = ell(0, 0, 16, 8, fill, 1.3) + ell(0, -1.4, 11, 5, 'cheese', 1) + dots([[-4, -2], [3, -1], [0, -3]], .8, 'crust');
    else if (kind === 'fish') o = path('M-20 2C-14 -10 8 -10 16 -2L22 -8V8L16 4C8 12 -14 12 -20 2Z', fill, 1.3) + line('M-8 -2l3 4 3 -4 3 4 3 -4', 'crust', .8);
    else if (kind === 'cheburek') o = path('M-20 4A20 14 0 0 1 20 4Z', fill, 1.3) + line('M-20 4h40', 'crust', 1) + each(8, (i) => circ(-17.5 + i * 5, 4, 1.6, 'cream-2', .6));
    else if (kind === 'kalitka') o = path('M-17 0C-18 -8 -12 -9 -10 -6C-8 -10 -3 -10 0 -7C3 -10 8 -10 10 -6C12 -9 18 -8 17 0C16 8 -16 8 -17 0Z', 'bread', 1.3) + ell(0, -2, 11, 4, inner, 1);
    else if (kind === 'chak') return P.plate({ x, y: y + 8, rx: 22, ry: 8 }) + path(T`M${x - 18} ${y + 6}C${x - 16} ${y - 14} ${x - 4} ${y - 24} ${x} ${y - 24}C${x + 4} ${y - 24} ${x + 16} ${y - 14} ${x + 18} ${y + 6}Z`, 'honey', 1.2)
      + each(14, (i) => ell(x - 12 + (i % 5) * 6, y + 2 - Math.floor(i / 5) * 6 - (i % 2), 2.4, 1.6, 'crust', .6)) + face(x, y - 4, .8);
    else o = path('M-20 2C-20 -8 -8 -10 0 -10C8 -10 20 -8 20 2C20 8 10 9 0 9C-10 9 -20 8 -20 2Z', fill, 1.3) + line('M-14 -4q14 -6 28 0', 'crust', .8) + circ(-12, 0, 1, 'shine', 0);
    return g(o + face(0, 2, .75), `translate(${x} ${y}) scale(${k})`);
  };
  // caviale: tin (scatoletta) | bowl (ciotolina di cristallo) | spoon
  R.caviar = ({ x = 30, y = 50, fill = 'orange', kind = 'tin' } = {}) => {
    const eggs = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, fill, 1) + dots([[cx - rx * .5, cy], [cx, cy - ry * .3], [cx + rx * .5, cy], [cx - rx * .2, cy + ry * .4], [cx + rx * .3, cy + ry * .4]], Math.min(1.4, rx * .12), fill === 'black' ? 'grey-2' : 'red');
    if (kind === 'bowl') return path(T`M${x - 16} ${y - 4}C${x - 14} ${y + 10} ${x + 14} ${y + 10} ${x + 16} ${y - 4}Z`, 'ice', 1.2) + rect(x - 3, y + 6, 6, 8, 'ice', 1) + ell(x, y + 15, 9, 2.4, 'ice', 1) + eggs(x, y - 4, 16, 4.4) + P.leaf({ x: x + 6, y: y - 6, len: 6, rot: -30 }) + face(x, y + 2, .6);
    if (kind === 'spoon') return line(T`M${x - 18} ${y + 14}L${x + 4} ${y}`, 'gold', 2.4) + ell(x + 8, y - 3, 9, 5.4, 'gold', 1.2, -30) + eggs(x + 8, y - 3, 7, 4) + face(x - 2, y + 14, .6);
    return ell(x, y + 6, 20, 8, 'grey', 1.2) + rect(x - 20, y - 2, 40, 8, 'grey', 0) + line(T`M${x - 20} ${y - 2}v8M${x + 20} ${y - 2}v8`, 'ink', 1.2) + eggs(x, y - 2, 20, 7.4) + face(x, y + 8, .7);
  };
  // miele: pot (bariletto di legno, Baškiria) | comb (favo) | jar
  R.honey = ({ x = 30, base = 70, kind = 'pot', fill = 'wood' } = {}) => {
    if (kind === 'comb') return each(7, (i) => { const cx = x - 12 + (i % 3) * 12 + (Math.floor(i / 3) % 2) * 6, cy = base - 36 + Math.floor(i / 3) * 10; return path(T`M${cx - 6} ${cy}l3 -5h6l3 5-3 5h-6Z`, 'honey', 1); }) + path(T`M${x - 4} ${base - 20}q0 8 2 12q2 -4 2 -12Z`, 'honey', .8) + R.bee(x + 14, base - 46, .9) + face(x, base - 26, .7);
    if (kind === 'jar') return rect(x - 13, base - 32, 26, 30, 'honey', 1.3, 4) + rect(x - 14, base - 38, 28, 6, 'cream', 1.1, 2) + path(T`M${x - 14} ${base - 36}l-2 4 6 -1 4 3 4 -3 6 1 4 -3 6 1 -2 -4Z`, 'red', .8) + face(x, base - 16, .85) + R.bee(x + 16, base - 44, .9);
    return path(T`M${x - 14} ${base}C${x - 18} ${base - 14} ${x - 18} ${base - 24} ${x - 13} ${base - 34}H${x + 13}C${x + 18} ${base - 24} ${x + 18} ${base - 14} ${x + 14} ${base}Z`, fill, 1.3) + line(T`M${x - 16} ${base - 10}h32M${x - 16} ${base - 26}h32`, 'wood-2', 1.4)
      + path(T`M${x - 13} ${base - 34}Q${x} ${base - 40} ${x + 13} ${base - 34}L${x + 9} ${base - 28}Q${x + 6} ${base - 24} ${x + 4} ${base - 30}Q${x} ${base - 30} ${x - 5} ${base - 31}Z`, 'honey', 1) + face(x, base - 18, .85) + R.bee(x + 15, base - 42, .9);
  };
  // pan di zenzero: rect (Tula, con la scritta a rilievo) | round | heart | fish (Arkhangelsk "kozuli": renna) | house | horse
  R.pryanik = ({ x = 30, y = 42, shape = 'rect', fill = 'crust', glaze = 'snow' } = {}) => {
    let o;
    if (shape === 'round') o = circ(x, y, 18, fill, 1.3) + circ(x, y, 13, 'none', .8) + P.flower({ x, y, r: 6, petals: 6, fill: glaze, center: 'red', w: .6 });
    else if (shape === 'heart') o = path(T`M${x} ${y + 16}C${x - 22} ${y + 2} ${x - 18} ${y - 18} ${x} ${y - 8}C${x + 18} ${y - 18} ${x + 22} ${y + 2} ${x} ${y + 16}Z`, fill, 1.3) + line(T`M${x - 8} ${y - 4}q8 6 16 0`, glaze, 1.2, ' stroke-dasharray="1.4 1.4"');
    else if (shape === 'deer') o = path(T`M${x - 14} ${y + 14}L${x - 12} ${y - 2}L${x - 18} ${y - 8}L${x - 12} ${y - 10}L${x - 10} ${y - 20}L${x - 6} ${y - 12}L${x + 10} ${y - 6}L${x + 14} ${y + 14}H${x + 9}L${x + 7} ${y + 2}H${x - 6}L${x - 9} ${y + 14}Z`, fill, 1.3) + line(T`M${x - 10} ${y - 20}l-4 -6M${x - 10} ${y - 20}l4 -6`, fill, 1.6) + line(T`M${x - 6} ${y - 6}h12M${x - 4} ${y - 2}h10`, glaze, 1, ' stroke-dasharray="1 1.4"');
    else if (shape === 'house') o = path(T`M${x - 16} ${y + 14}V${y - 4}L${x} ${y - 18}L${x + 16} ${y - 4}V${y + 14}Z`, fill, 1.3) + line(T`M${x - 13} ${y - 4}L${x} ${y - 15}L${x + 13} ${y - 4}`, glaze, 1.2, ' stroke-dasharray="1.6 1.2"') + rect(x - 4, y + 2, 8, 12, glaze, .8);
    else if (shape === 'horse') o = path(T`M${x - 16} ${y + 14}L${x - 12} ${y}C${x - 14} ${y - 8} ${x - 8} ${y - 18} ${x} ${y - 16}L${x + 8} ${y - 6}H${x + 14}L${x + 16} ${y + 14}H${x + 10}L${x + 8} ${y + 4}H${x - 6}L${x - 10} ${y + 14}Z`, fill, 1.3) + line(T`M${x - 4} ${y - 12}l4 4M${x - 2} ${y - 2}h10`, glaze, 1.2);
    else o = rect(x - 18, y - 14, 36, 28, fill, 1.3, 4) + rect(x - 14, y - 10, 28, 20, 'none', .8, 2) + each(3, (i) => line(T`M${x - 9} ${y - 5 + i * 5}h18`, glaze, 1.1, ' stroke-dasharray="2 1.2"'));
    return o + face(x, y + (shape === 'rect' ? 3 : 4), .75);
  };
  // pani: kalach (a lucchetto) | karavai (pagnotta della festa col sale) | bubliki (ciambelle in filza) | baton
  R.bread2 = ({ x = 30, y = 48, kind = 'kalach', fill = 'bread' } = {}) => {
    if (kind === 'karavai') return P.plate({ x, y: y + 10, rx: 24, ry: 8, rim: 'red' }) + ell(x, y, 20, 12, fill, 1.3) + each(5, (i) => ell(x - 12 + i * 6, y - 4, 2.6, 1.6, 'crust', .6)) + rect(x - 4, y - 12, 8, 4, 'snow', .8, 1) + dots([[x - 2, y - 13], [x + 1, y - 13.4]], .7, 'snow') + face(x, y + 2, .8);
    if (kind === 'bubliki') return line(T`M${x - 20} ${y - 22}Q${x} ${y + 30} ${x + 20} ${y - 22}`, 'wood-2', 1) + [[-12, 0], [0, 6], [12, 0], [-6, -12], [6, -12]].map(([a, b]) => circ(x + a, y + b, 6.4, fill, 1.1) + circ(x + a, y + b, 2, 'paper', .8) + dots([[x + a - 3, y + b - 3], [x + a + 3, y + b - 2]], .6, 'ink')).join('') + face(x, y + 6, .6);
    if (kind === 'baton') return ell(x, y, 24, 8, fill, 1.3, -14) + each(4, (i) => line(T`M${x - 14 + i * 9} ${y + 4 - i * 2}l4 -7`, 'crust', 1.2)) + face(x, y + 2, .8);
    return path(T`M${x - 20} ${y + 6}C${x - 22} ${y - 14} ${x + 22} ${y - 14} ${x + 20} ${y + 6}C${x + 12} ${y + 8} ${x + 6} ${y - 4} ${x} ${y - 4}C${x - 6} ${y - 4} ${x - 12} ${y + 8} ${x - 20} ${y + 6}Z`, fill, 1.3)
      + path(T`M${x - 6} ${y - 4}C${x - 6} ${y - 16} ${x + 6} ${y - 16} ${x + 6} ${y - 4}`, 'none', 0) + line(T`M${x - 5} ${y - 4}C${x - 5} ${y - 14} ${x + 5} ${y - 14} ${x + 5} ${y - 4}`, 'crust', 3) + face(x, y - 1, .7) + dots([[x - 14, y - 2], [x + 14, y - 2]], .8, 'snow');
  };
  // pastila (Kolomna, Belëv): mattoncino a strati con lo zucchero a velo
  R.pastila = ({ x = 30, y = 46, fill = 'cream', fill2 = 'pink', layers = 3 } = {}) => each(layers, (i) => rect(x - 18, y - 6 - i * 6, 36, 6, i % 2 ? fill2 : fill, 1)) + path(T`M${x - 18} ${y - 6 - layers * 6}L${x - 12} ${y - 12 - layers * 6}H${x + 24}L${x + 18} ${y - 6 - layers * 6}Z`, fill, 1)
    + path(T`M${x + 18} ${y}V${y - 6 - layers * 6}L${x + 24} ${y - 12 - layers * 6}V${y - 6}Z`, fill2, 1) + rect(x - 18, y, 36, 1, 'none', 0) + face(x, y - 12, .7) + dots([[x - 8, y - 22], [x + 4, y - 24], [x + 12, y - 21]], .7, 'snow');
  // ortaggi e frutta: cucumber (cetriolo di Luchovicy, Suzdal') | watermelon (Astrachan', Kamyšin) | tomato | cabbage | potato
  // | apple (antonovka) | onion | pumpkin | pear | apricot | grape
  R.veg = ({ x = 30, y = 46, kind = 'cucumber', fill = '' } = {}) => {
    let o;
    if (kind === 'cucumber') o = ell(x, y, 20, 8, fill || 'green', 1.3, -24) + dots([[x - 10, y + 2], [x - 2, y - 2], [x + 6, y - 6], [x + 2, y + 2], [x - 6, y - 4]], .9, 'leaf') + path(T`M${x + 16} ${y - 10}l4 -4 2 2Z`, 'green-2', .8) + P.flower({ x: x + 20, y: y - 14, r: 3.6, fill: 'yellow', center: 'gold', w: .5 });
    else if (kind === 'watermelon') o = path(T`M${x - 20} ${y - 4}A20 18 0 0 0 ${x + 20} ${y - 4}Z`, 'green', 1.3) + path(T`M${x - 17} ${y - 4}A17 15 0 0 0 ${x + 17} ${y - 4}Z`, 'tomato', .9) + dots([[x - 8, y + 2], [x, y + 6], [x + 8, y + 2], [x - 4, y + 8], [x + 4, y + 8]], 1, 'black') + line(T`M${x - 20} ${y - 4}h40`, 'green-2', 1);
    else if (kind === 'tomato') o = circ(x, y, 16, fill || 'tomato', 1.3) + path(T`M${x - 8} ${y - 15}l8 4 8 -4-4 6-4 -2-4 2Z`, 'green', .9);
    else if (kind === 'cabbage') o = circ(x, y, 18, 'leaf', 1.3) + path(T`M${x - 14} ${y}Q${x} ${y - 20} ${x + 14} ${y}Q${x} ${y - 8} ${x - 14} ${y}Z`, 'grass', 1) + line(T`M${x} ${y - 16}v26M${x} ${y - 4}l-8 -6M${x} ${y + 2}l8 -6`, 'green-2', .8);
    else if (kind === 'potato') o = ell(x, y, 18, 13, fill || 'crust', 1.3, 10) + dots([[x - 8, y - 4], [x + 6, y + 4], [x + 2, y - 7]], 1, 'wood');
    else if (kind === 'onion') o = path(T`M${x} ${y - 20}C${x + 4} ${y - 12} ${x + 18} ${y - 6} ${x + 16} ${y + 8}C${x + 12} ${y + 18} ${x - 12} ${y + 18} ${x - 16} ${y + 8}C${x - 18} ${y - 6} ${x - 4} ${y - 12} ${x} ${y - 20}Z`, fill || 'gold', 1.3) + line(T`M${x - 6} ${y - 6}q-4 12 0 20M${x + 6} ${y - 6}q4 12 0 20`, 'gold-2', .8);
    else if (kind === 'pumpkin') o = ell(x, y, 20, 14, 'orange', 1.3) + line(T`M${x - 8} ${y - 13}q-4 13 0 26M${x + 8} ${y - 13}q4 13 0 26M${x} ${y - 14}v28`, 'saffron', 1) + rect(x - 2, y - 19, 4, 6, 'green-2', .9);
    else if (kind === 'grape') return P.grapes({ x, y: y + 4, r: 4.4, fill: fill || 'purple' }) + face(x, y + 2, .6);
    else o = P.fruit({ x, y, r: 15, fill: fill || 'grass', kind: kind === 'pear' ? 'pear' : kind === 'apricot' ? 'round' : 'apple' });
    return o + face(x, y + (kind === 'watermelon' ? 8 : 2), .8);
  };
  // bacche: cranberry (mirtillo rosso, kljukva) | cloudberry (moroška) | lingonberry | seabuckthorn (olivello spinoso) | cherry | blueberry | currant
  R.berries = ({ x = 30, y = 46, kind = 'cranberry' } = {}) => {
    if (kind === 'cloudberry') return P.leaf({ x: x - 4, y: y + 10, len: 14, rot: 160 }) + P.leaf({ x: x + 4, y: y + 10, len: 14, rot: 20 }) + line(T`M${x} ${y + 24}V${y + 8}`, 'green-2', 1.4)
      + [[0, -6], [-5, -2], [5, -2], [-3, 3], [3, 3], [0, 0]].map(([a, b]) => circ(x + a, y + b, 4, 'saffron', .9)).join('') + face(x, y, .6);
    if (kind === 'seabuckthorn') return line(T`M${x - 18} ${y + 20}L${x + 14} ${y - 22}`, 'wood', 2) + each(10, (i) => ell(x - 14 + i * 3, y + 15 - i * 4, 2.6, 2, 'saffron', .7)) + each(4, (i) => P.leaf({ x: x - 10 + i * 8, y: y + 8 - i * 10, len: 10, rot: -100 + (i % 2) * 140, fill: 'olive' }));
    if (kind === 'cherry') return line(T`M${x} ${y - 18}Q${x - 8} ${y - 6} ${x - 9} ${y + 4}M${x} ${y - 18}Q${x + 8} ${y - 6} ${x + 9} ${y + 4}`, 'green-2', 1.2) + circ(x - 9, y + 8, 7, 'red-2', 1.2) + circ(x + 9, y + 8, 7, 'red-2', 1.2) + P.leaf({ x, y: y - 18, len: 12, rot: -20 }) + face(x - 9, y + 8, .5) + face(x + 9, y + 8, .5);
    const fill = kind === 'lingonberry' ? 'red' : kind === 'blueberry' ? 'blue' : kind === 'currant' ? 'black' : 'red-2';
    return P.leaf({ x: x - 2, y: y - 8, len: 12, rot: 200, fill: 'cypress' }) + P.leaf({ x: x + 2, y: y - 10, len: 12, rot: -30, fill: 'cypress' }) + [[-8, 0], [0, -2], [8, 0], [-4, 7], [4, 7], [0, 14], [-10, 10], [10, 10]].map(([a, b]) => circ(x + a, y + b, 4.4, fill, 1) + circ(x + a - 1.4, y + b - 1.4, 1, 'shine', 0)).join('') + face(x, y + 7, .5);
  };
  // funghi: porcini (porcino) | fly (ovolaccio) | chanterelle (gallinaccio) | milk (lattario per i salati)
  R.mushroom = ({ x = 30, base = 66, kind = 'porcini' } = {}) => {
    if (kind === 'chanterelle') return path(T`M${x - 4} ${base}L${x - 2} ${base - 18}C${x - 16} ${base - 20} ${x - 18} ${base - 30} ${x - 14} ${base - 32}C${x - 6} ${base - 28} ${x + 6} ${base - 28} ${x + 14} ${base - 32}C${x + 18} ${base - 30} ${x + 16} ${base - 20} ${x + 2} ${base - 18}L${x + 4} ${base}Z`, 'saffron', 1.3) + face(x, base - 10, .7) + P.ground(base, 'grass');
    const cap = kind === 'fly' ? 'red' : kind === 'milk' ? 'cream' : 'wood';
    return path(T`M${x - 7} ${base}C${x - 9} ${base - 10} ${x - 6} ${base - 18} ${x - 5} ${base - 22}H${x + 5}C${x + 6} ${base - 18} ${x + 9} ${base - 10} ${x + 7} ${base}Z`, 'cream', 1.2) + path(T`M${x - 20} ${base - 20}C${x - 20} ${base - 40} ${x + 20} ${base - 40} ${x + 20} ${base - 20}Z`, cap, 1.3)
      + (kind === 'fly' ? dots([[x - 10, base - 28], [x, base - 33], [x + 9, base - 27], [x - 2, base - 25]], 1.8, 'snow') : '') + face(x, base - 10, .7) + P.ground(base, 'grass') + P.leaf({ x: x + 12, y: base - 1, len: 9, rot: -20 });
  };
  // tè nel bicchiere col portabicchiere di metallo (podstakannik) | ciotola (tè buriato col latte) | cup
  R.tea = ({ x = 30, base = 70, kind = 'glass', drink = 'coffee', holder = 'grey', lemon = true } = {}) => {
    if (kind === 'bowl') return P.bowl({ x, y: base - 20, w: 34, h: 16, fill: 'snow', band: 'blue', food: drink }) + P.steam(x, base - 26) + face(x, base - 10, .7);
    return path(T`M${x - 10} ${base - 40}H${x + 10}L${x + 9} ${base - 4}H${x - 9}Z`, 'ice', 1.2) + path(T`M${x - 9.6} ${base - 34}H${x + 9.6}L${x + 9} ${base - 4}H${x - 9}Z`, drink, 0)
      + (lemon ? circ(x - 2, base - 32, 3.4, 'yellow', .8) + line(T`M${x - 2} ${base - 35}v6M${x - 5} ${base - 32}h6`, 'cream', .5) : '') + line(T`M${x + 4} ${base - 46}L${x + 1} ${base - 30}`, 'grey', 1.2)
      + path(T`M${x - 11} ${base - 20}H${x + 11}L${x + 10} ${base}H${x - 10}Z`, holder, 1.2) + each(3, (i) => line(T`M${x - 6 + i * 6} ${base - 18}v16`, 'grey-2', .8)) + path(T`M${x + 11} ${base - 18}c8 0 8 12 0 12`, 'none', 1.6) + P.steam(x, base - 44);
  };
  // brocca / bottiglia di bevanda tipica: jug (kvas, kumis, airan) | glass
  R.jug = ({ x = 30, base = 70, fill = 'terracotta', drink = 'crust', band = 'cream', smile = true } = {}) => path(T`M${x - 12} ${base}C${x - 18} ${base - 14} ${x - 14} ${base - 28} ${x - 6} ${base - 32}V${base - 40}H${x + 6}V${base - 32}C${x + 14} ${base - 28} ${x + 18} ${base - 14} ${x + 12} ${base}Z`, fill, 1.3)
    + path(T`M${x + 13} ${base - 26}c8 2 8 14 -1 16`, 'none', 1.8) + line(T`M${x - 14} ${base - 16}h28`, band, 1.6) + ell(x, base - 40, 6, 1.8, drink, 1) + path(T`M${x - 6} ${base - 40}l-4 -2 2 3Z`, fill, .8) + (smile ? face(x, base - 20, .8) : '');
  // spiedini (šašlyk) sulla brace
  R.skewer = ({ x = 30, y = 40, meat = 'meat', n = 2 } = {}) => each(n, (i) => g(line('M-24 0H24', 'grey-2', 1.4) + each(5, (j) => rect(-16 + j * 7, -4, 5.4, 8, j % 2 ? meat : 'tomato', 1, 1.6)) + rect(-28, -1.6, 5, 3.2, 'wood', .8), `translate(${x} ${y + i * 12}) rotate(-8)`))
    + rect(x - 22, y + n * 12 + 2, 44, 6, 'black', 1.1) + dots([[x - 12, y + n * 12 + 4], [x, y + n * 12 + 5], [x + 12, y + n * 12 + 4]], 1.2, 'lava') + face(x, y + 2, .6);
  // pesce lavorato: smoked (affumicato, appeso) | dried (vobla essiccata) | stroganina (trucioli di pesce gelato) | sprats (scatola di spratti) | herring
  R.fishdish = ({ x = 30, y = 44, kind = 'smoked', fill = 'gold' } = {}) => {
    if (kind === 'stroganina') return P.plate({ x, y: y + 10, rx: 24, ry: 8, rim: 'sky' }) + each(5, (i) => g(path('M-3 0C-3 -8 3 -8 3 0C3 6 -3 6 -3 0Z', 'snow', .9) + line('M-1 -5q2 3 0 7', 'pinkstone', .7), `translate(${x - 14 + i * 7} ${y + 4}) rotate(${-30 + i * 15})`)) + R.flake(x + 14, y - 16, 5) + face(x, y + 10, .6);
    if (kind === 'sprats') return rect(x - 20, y - 10, 40, 22, 'gold', 1.3, 6) + rect(x - 17, y - 7, 34, 16, 'saffron', .9, 4) + each(4, (i) => ell(x - 10 + i * 6.6, y + 1, 2.6, 7, 'crust', .8, 10)) + line(T`M${x + 16} ${y - 10}q6 -6 2 -10`, 'grey', 1.6) + face(x, y + 6, .6);
    if (kind === 'herring') return P.plate({ x, y: y + 8, rx: 24, ry: 9 }) + each(4, (i) => rect(x - 16 + i * 8, y, 6, 4, 'stone', .8, 1.4)) + dots([[x - 12, y - 2], [x - 2, y - 3], [x + 8, y - 2]], 1.6, 'purple') + line(T`M${x - 8} ${y - 4}l4 -2M${x + 4} ${y - 4}l3 -2`, 'basil', 1) + face(x, y + 10, .6);
    const f = kind === 'dried' ? 'stone-2' : fill;
    return line(T`M${x - 16} ${y - 26}H${x + 16}`, 'wood-2', 1.4) + [-8, 8].map((dx) => g(P.fish({ x: 0, y: 0, len: 32, fill: f }), `translate(${x + dx} ${y + 2}) rotate(90)`) + line(T`M${x + dx} ${y - 26}v10`, 'wood-2', .8)).join('');
  };
  // torta: layers (strati), top (glassa), fill
  R.cake = ({ x = 30, base = 68, fill = 'choco', cream = 'cream', top = 'choco', h = 26, layers = 3, deco = '' } = {}) => {
    let o = ell(x, base, 22, 5, 'snow', 1) + rect(x - 18, base - h, 36, h, fill, 1.2) + ell(x, base - h, 18, 4.4, top, 1.1);
    o += each(layers - 1, (i) => line(T`M${x - 18} ${base - h + (i + 1) * h / layers}h36`, cream, 1.6));
    if (deco === 'cherry') o += circ(x, base - h - 4, 3, 'red', .9);
    if (deco === 'berries') o += dots([[x - 8, base - h - 1], [x, base - h - 2], [x + 8, base - h - 1]], 2, 'red');
    if (deco === 'drip') o += path(T`M${x - 18} ${base - h}v4q2 3 4 0v2q2 3 4 0v-2q2 4 4 0v3q2 3 4 0v-4q2 3 4 0v2q2 3 4 0v-3q2 3 4 0v2q2 3 4 0v-4Z`, top, .8);
    return o + face(x, base - h * .4, .8);
  };
  // gelato: cone (cono) | cup (coppetta di cialda, plombir) | stick (eskimo)
  R.icecream = ({ x = 30, base = 72, kind = 'cup', fill = 'cream', top = '' } = {}) => {
    if (kind === 'stick') return rect(x - 1.6, base - 14, 3.2, 14, 'wood', .8) + rect(x - 10, base - 44, 20, 32, 'choco', 1.2, 8) + path(T`M${x - 10} ${base - 34}h20`, 'none', 0) + ell(x - 3, base - 38, 3, 4, 'shine', 0) + face(x, base - 26, .8);
    if (kind === 'cone') return path(T`M${x - 10} ${base - 34}L${x} ${base}L${x + 10} ${base - 34}Z`, 'crust', 1.2) + line(T`M${x - 6} ${base - 26}l10 8M${x + 6} ${base - 26}l-10 8`, 'wood', .7) + circ(x, base - 40, 11, fill, 1.2) + (top ? circ(x + 3, base - 48, 3, top, .8) : '') + face(x, base - 39, .8);
    return path(T`M${x - 14} ${base - 30}L${x - 9} ${base}H${x + 9}L${x + 14} ${base - 30}Z`, 'crust', 1.2) + each(3, (i) => line(T`M${x - 12 + i * 2} ${base - 24 + i * 8}h${24 - i * 4}`, 'wood', .7))
      + path(T`M${x - 15} ${base - 30}C${x - 16} ${base - 44} ${x + 16} ${base - 44} ${x + 15} ${base - 30}Z`, fill, 1.2) + (top ? path(T`M${x - 6} ${base - 40}q6 -4 12 0`, top, 1) : '') + face(x, base - 34, .8);
  };
  // caramelle e cioccolato: candy (incartata) | bar (tavoletta) | sweets (in scatola)
  R.candy = ({ x = 30, y = 44, kind = 'candy', fill = 'red', fill2 = 'gold' } = {}) => {
    if (kind === 'bar') return rect(x - 14, y - 22, 28, 44, fill, 1.3, 2) + rect(x - 14, y - 22, 28, 14, 'choco', 1.1, 2) + each(2, (i) => line(T`M${x - 14 + (i + 1) * 9.3} ${y - 22}v14`, 'coffee', .8)) + rect(x - 10, y, 20, 10, fill2, .8, 2) + face(x, y + 4, .7);
    return path(T`M${x - 26} ${y - 8}L${x - 14} ${y}L${x - 26} ${y + 8}ZM${x + 26} ${y - 8}L${x + 14} ${y}L${x + 26} ${y + 8}Z`, fill2, 1.1) + ell(x, y, 15, 10, fill, 1.3) + line(T`M${x - 6} ${y - 9}q-3 9 0 18M${x + 6} ${y - 9}q3 9 0 18`, fill2, 1) + face(x, y, .7);
  };

  /* ---------- artigianato ---------- */
  // oggetto dipinto: obj bowl | spoon | plate | teapot | tray | box | vase | board (tagliere) | egg | jug · style khokhloma (oro, rosso, nero)
  // | gzhel (blu su bianco) | zhostovo (fiori su nero) | palekh (scatola laccata nera con la troika) | gorodets (cavallini e rose) | mezen (rosso e nero a segni)
  // | polkhov (rose rosa) | finift (smalto di Rostov) | malachite | kubachi (argento cesellato) | birchbark (corteccia di betulla traforata)
  R.paint = ({ x = 30, y = 44, obj = 'bowl', style = 'khokhloma' } = {}) => {
    const S = {
      khokhloma: ['black', 'gold', 'red'], gzhel: ['snow', 'blue', 'blue'], zhostovo: ['black', 'red', 'green'], palekh: ['black', 'gold', 'red'], gorodets: ['honey', 'red', 'blue'],
      mezen: ['cream', 'red', 'black'], polkhov: ['honey', 'pink', 'green'], finift: ['snow', 'blue', 'pink'], malachite: ['teal', 'green-2', 'lagoon'], kubachi: ['grey', 'snow', 'gold'],
      birchbark: ['honey', 'wood', 'cream'], mstyora: ['cream', 'gold', 'green'], kholuy: ['wine', 'gold', 'orange'], fedoskino: ['black', 'gold', 'snow'], tagil: ['black', 'red', 'gold'], skopin: ['olive', 'green-2', 'honey'], kasli: ['black', 'grey-2', 'grey'],
    }[style] || ['snow', 'red', 'green'];
    const [bg, c1, c2] = S;
    const deco = (cx, cy, r) => {
      if (style === 'khokhloma' || style === 'polkhov') return line(T`M${cx - r} ${cy + r * .3}C${cx - r * .4} ${cy - r * .6} ${cx + r * .4} ${cy + r * .6} ${cx + r} ${cy - r * .3}`, c1, 1.2) + dots([[cx - r * .5, cy - r * .3], [cx + r * .5, cy + r * .2]], r * .18, c2) + P.leaf({ x: cx, y: cy, len: r * .6, rot: -60, fill: c1 }) + circ(cx + r * .1, cy - r * .1, r * .22, c2, .5);
      if (style === 'gzhel' || style === 'finift') return P.flower({ x: cx, y: cy, r: r * .7, petals: 6, fill: c1 === 'blue' ? 'sky' : c2, center: c1, w: .6 }) + line(T`M${cx - r} ${cy + r * .6}q${r} ${-r * .4} ${r * 2} 0`, c1, .9);
      if (style === 'zhostovo' || style === 'tagil') return [[-.4, 0, 'red'], [.35, -.15, 'orange'], [0, .35, 'pink']].map(([a, b, c]) => P.flower({ x: cx + a * r, y: cy + b * r, r: r * .38, petals: 5, fill: c, center: 'gold', w: .4 })).join('') + P.leaf({ x: cx + r * .1, y: cy + r * .1, len: r * .5, rot: 160, fill: c2 });
      if (style === 'palekh' || style === 'mstyora' || style === 'kholuy' || style === 'fedoskino') return path(T`M${cx - r * .7} ${cy + r * .3}l${r * .3} ${-r * .5}h${r * .5}l${r * .2} ${-r * .2}l${r * .2} ${r * .2}h${r * .3}l${r * .2} ${r * .5}Z`, c2, .5) + line(T`M${cx - r * .5} ${cy + r * .3}v${r * .3}M${cx + r * .4} ${cy + r * .3}v${r * .3}`, c1, .8) + sparkle(cx, cy - r * .5, r * .2, c1);
      if (style === 'gorodets') return P.flower({ x: cx - r * .4, y: cy, r: r * .4, petals: 6, fill: c1, center: 'snow', w: .5 }) + P.flower({ x: cx + r * .4, y: cy, r: r * .4, petals: 6, fill: c2, center: 'snow', w: .5 }) + P.leaf({ x: cx, y: cy + r * .3, len: r * .4, rot: 90, fill: 'green' });
      if (style === 'mezen') return line(T`M${cx - r} ${cy}h${r * 2}M${cx - r * .7} ${cy - r * .4}l${r * .3} ${r * .4} ${r * .3} ${-r * .4} ${r * .3} ${r * .4} ${r * .3} ${-r * .4} ${r * .3} ${r * .4}`, c1, 1) + dots([[cx - r * .5, cy + r * .35], [cx, cy + r * .35], [cx + r * .5, cy + r * .35]], r * .1, c2);
      if (style === 'malachite' || style === 'skopin') return each(3, (i) => line(T`M${cx - r} ${cy - r * .4 + i * r * .4}q${r * .5} ${-r * .4} ${r} 0t${r} 0`, c1, 1.1)) + circ(cx + r * .3, cy, r * .2, c2, .5);
      if (style === 'kubachi' || style === 'kasli') return each(4, (i) => line(T`M${cx - r * .8 + i * r * .5} ${cy - r * .5}q${r * .25} ${r * .5} 0 ${r}`, c1, .9)) + line(T`M${cx - r} ${cy}h${r * 2}`, c2, .9);
      return each(6, (i) => circ(cx - r * .75 + i * r * .3, cy + (i % 2 ? r * .2 : -r * .2), r * .12, c2, 0)) + line(T`M${cx - r} ${cy}h${r * 2}`, c1, .9, ' stroke-dasharray="1.6 1"');
    };
    let o;
    if (obj === 'spoon') o = g(ell(0, -14, 9, 13, bg, 1.3) + rect(-2, -2, 4, 30, bg, 1.2, 2) + deco(0, -14, 7) + line('M0 6v18', c1, 1.4), `translate(${x} ${y}) rotate(-20)`);
    else if (obj === 'plate') o = circ(x, y, 22, bg, 1.3) + circ(x, y, 16, 'none', .8) + deco(x, y, 12) + each(12, (i) => circ(x + 19 * Math.cos(i * .524), y + 19 * Math.sin(i * .524), 1.2, c1, 0));
    else if (obj === 'teapot') o = path(T`M${x - 16} ${y}C${x - 18} ${y + 18} ${x + 18} ${y + 18} ${x + 16} ${y}C${x + 14} ${y - 10} ${x - 14} ${y - 10} ${x - 16} ${y}Z`, bg, 1.3) + path(T`M${x + 15} ${y + 2}C${x + 22} ${y} ${x + 24} ${y - 6} ${x + 26} ${y - 8}L${x + 24} ${y + 8}Z`, bg, 1.1)
      + path(T`M${x - 16} ${y}c-8 0 -8 12 0 12`, 'none', 1.6) + path(T`M${x - 8} ${y - 7}Q${x} ${y - 14} ${x + 8} ${y - 7}Z`, bg, 1) + circ(x, y - 12, 2, bg, .8) + deco(x, y + 4, 10);
    else if (obj === 'tray') o = ell(x, y, 24, 17, bg, 1.4) + ell(x, y, 20, 13.4, 'none', .8).replace('stroke-width="0.8"', 'stroke-width=".8" stroke-dasharray="1.6 1"') + deco(x, y, 13);
    else if (obj === 'box') o = rect(x - 20, y - 6, 40, 22, bg, 1.3, 2) + path(T`M${x - 22} ${y - 6}L${x - 18} ${y - 14}H${x + 18}L${x + 22} ${y - 6}Z`, bg, 1.2) + deco(x, y + 4, 12) + line(T`M${x - 18} ${y - 3}h36`, c1, .8);
    else if (obj === 'vase') o = path(T`M${x - 6} ${y - 24}H${x + 6}V${y - 18}C${x + 18} ${y - 10} ${x + 18} ${y + 14} ${x + 8} ${y + 22}H${x - 8}C${x - 18} ${y + 14} ${x - 18} ${y - 10} ${x - 6} ${y - 18}Z`, bg, 1.3) + deco(x, y + 2, 11) + line(T`M${x - 7} ${y - 18}h14`, c1, 1);
    else if (obj === 'board') o = path(T`M${x - 14} ${y + 22}V${y - 10}C${x - 14} ${y - 22} ${x + 14} ${y - 22} ${x + 14} ${y - 10}V${y + 22}Z`, bg, 1.3) + circ(x, y - 14, 2.4, 'paper', .8) + deco(x, y + 4, 11);
    else if (obj === 'egg') o = path(T`M${x} ${y - 22}C${x + 14} ${y - 22} ${x + 17} ${y + 4} ${x + 14} ${y + 12}C${x + 10} ${y + 22} ${x - 10} ${y + 22} ${x - 14} ${y + 12}C${x - 17} ${y + 4} ${x - 14} ${y - 22} ${x} ${y - 22}Z`, bg, 1.3) + line(T`M${x - 15} ${y}h30M${x - 12} ${y - 10}h24`, c1, 1) + deco(x, y + 8, 9) + rect(x - 8, y + 20, 16, 4, 'gold', 1);
    else if (obj === 'jug') o = R.jug({ x, base: y + 26, fill: bg, band: c1, drink: c2, smile: false }) + deco(x, y + 8, 9);
    else o = path(T`M${x - 22} ${y - 6}C${x - 20} ${y + 16} ${x + 20} ${y + 16} ${x + 22} ${y - 6}Z`, bg, 1.3) + ell(x, y - 6, 22, 5, bg, 1.2) + ell(x, y - 6, 18, 3.4, c1, .8) + deco(x, y + 4, 11) + rect(x - 8, y + 11, 16, 3, bg, 1);
    return o;
  };
  // giocattoli popolari: dymkovo (signora a campana a pois) | filimonovo (fischietto cavallino a righe) | bogorodsk (orso di legno col martello)
  // | kargopol (polkan) | abashevo (fischietto caprone blu) | toy-horse (cavallino di legno)
  R.toy = ({ x = 30, base = 72, kind = 'dymkovo', fill = '' } = {}) => {
    if (kind === 'dymkovo') return path(T`M${x - 16} ${base}C${x - 16} ${base - 20} ${x - 8} ${base - 30} ${x} ${base - 30}C${x + 8} ${base - 30} ${x + 16} ${base - 20} ${x + 16} ${base}Z`, 'snow', 1.3) + dots([[x - 10, base - 6], [x - 3, base - 10], [x + 4, base - 6], [x + 10, base - 12], [x - 6, base - 18], [x + 4, base - 20], [x + 11, base - 4]], 1.6, fill || 'red')
      + line(T`M${x - 15} ${base - 2}h30`, 'blue', 1.4) + circ(x, base - 36, 6, 'skin', 1) + path(T`M${x - 8} ${base - 40}Q${x} ${base - 52} ${x + 8} ${base - 40}L${x + 6} ${base - 38}H${x - 6}Z`, 'gold', 1) + face(x, base - 36, .55) + ell(x - 11, base - 28, 3, 4, 'yellow', .8);
    if (kind === 'filimonovo' || kind === 'abashevo') return g(path('M-16 4L-12 -4C-14 -14 -10 -26 -4 -30L0 -26L-4 -10H10L12 4H8L6 -4H-6L-10 4Z', fill || (kind === 'abashevo' ? 'blue' : 'snow'), 1.2) + line('M-10 -2h20M-8 -8h16M-6 -18l4 -6', kind === 'abashevo' ? 'gold' : 'red', 1.2) + line('M-9 -6h18', 'green', 1) + circ(-4, -22, .9, 'ink', 0) + (kind === 'abashevo' ? line('M-4 -30q4 -6 8 -2', 'gold', 1.4) : ''), `translate(${x} ${base - 16}) scale(1.3)`);
    if (kind === 'bogorodsk') return rect(x - 22, base - 6, 44, 6, 'wood', 1.1) + R.bear({ x: x - 8, y: base - 26, k: .62, fill: 'tan' }) + rect(x + 6, base - 18, 10, 6, 'grey-2', 1) + line(T`M${x - 2} ${base - 34}L${x + 12} ${base - 20}`, 'wood-2', 1.8) + rect(x + 9, base - 22, 6, 4, 'grey', .8);
    if (kind === 'kargopol') return R.beast({ x, y: base - 22, k: 1, fill: fill || 'snow', ears: 'point', tail: 'long', legs: 'snow' }) + line(T`M${x - 8} ${base - 26}l2 6M${x} ${base - 28}l1 6M${x + 8} ${base - 26}l-1 6`, 'red', 1.2) + line(T`M${x - 10} ${base - 18}h20`, 'green', 1);
    return R.beast({ x, y: base - 22, k: 1, fill: fill || 'red', ears: 'point', tail: 'long', mane: 'black', legs: fill || 'red' }) + rect(x - 18, base - 8, 36, 4, 'wood', 1, 2) + line(T`M${x - 8} ${base - 22}h14`, 'gold', 1.2, ' stroke-dasharray="1.6 1"');
  };
  // tessuti: shawl (scialle a fiori di Pavlovskij Posad, frange) | down (scialle di piuma d'Orenburg, a ragnatela) | lace (merletto di Vologda)
  // | carpet (tappeto dagestano a rombi) | embroidery (ricamo a punto croce su tela) | towel (rušnik)
  R.cloth = ({ x = 30, y = 42, kind = 'shawl', fill = 'red', fill2 = 'gold', motif = 'red' } = {}) => {
    if (kind === 'down') return path(T`M${x - 24} ${y - 16}H${x + 24}L${x} ${y + 24}Z`, 'snow', 1.3) + each(4, (i) => path(T`M${x - 18 + i * 3} ${y - 13 + i * 5}H${x + 18 - i * 3}L${x} ${y + 17 - i * 2}Z`, 'none', .6).replace('stroke-width="0.6"', 'stroke-width=".6" stroke-dasharray="1 1"'))
      + each(9, (i) => line(T`M${x - 22 + i * 2.6} ${y - 14 + i * 4.4}l-2 3`, 'smoke', .8)) + each(9, (i) => line(T`M${x + 22 - i * 2.6} ${y - 14 + i * 4.4}l2 3`, 'smoke', .8)) + face(x, y - 6, .6);
    if (kind === 'lace') return each(8, (i) => circ(x + 18 * Math.cos(i * .785), y + 18 * Math.sin(i * .785), 5, 'snow', 1)) + circ(x, y, 15, 'snow', 1.2) + P.flower({ x, y, r: 8, petals: 8, fill: 'snow', center: 'snow', w: .7 })
      + each(8, (i) => circ(x + 18 * Math.cos(i * .785), y + 18 * Math.sin(i * .785), 2, 'paper', .6)) + circ(x, y, 12, 'none', .6).replace('stroke-width="0.6"', 'stroke-width=".6" stroke-dasharray="1 1.2"');
    if (kind === 'carpet') return rect(x - 20, y - 26, 40, 52, fill, 1.3, 1) + rect(x - 16, y - 22, 32, 44, fill2, 1) + path(T`M${x} ${y - 16}L${x + 10} ${y}L${x} ${y + 16}L${x - 10} ${y}Z`, motif, 1) + path(T`M${x} ${y - 8}L${x + 5} ${y}L${x} ${y + 8}L${x - 5} ${y}Z`, fill2, .8)
      + each(6, (i) => line(T`M${x - 18 + i * 7.2} ${y + 26}v4M${x - 18 + i * 7.2} ${y - 26}v-4`, fill, 1)) + dots([[x - 12, y - 18], [x + 12, y - 18], [x - 12, y + 18], [x + 12, y + 18]], 1.6, motif);
    if (kind === 'embroidery' || kind === 'towel') return rect(x - 18, y - 26, 36, 52, 'snow', 1.3) + each(3, (r) => each(5, (i) => path(T`M${x - 12 + i * 6} ${y - 18 + r * 14}l3 -3 3 3-3 3Z`, r === 1 ? fill2 : fill, .4))) + (kind === 'towel' ? each(7, (i) => line(T`M${x - 16 + i * 5.3} ${y + 26}v5`, fill, 1)) : line(T`M${x - 18} ${y + 20}h36`, fill, 1.6));
    return path(T`M${x - 24} ${y - 16}H${x + 24}L${x} ${y + 24}Z`, fill, 1.3) + path(T`M${x - 18} ${y - 13}H${x + 18}L${x} ${y + 16}Z`, 'none', .7) + [[-10, -8, 'pink'], [8, -8, 'yellow'], [0, 4, 'pink']].map(([a, b, c]) => P.flower({ x: x + a, y: y + b, r: 4.4, petals: 6, fill: c, center: 'gold', w: .5 })).join('')
      + P.leaf({ x: x - 4, y: y - 2, len: 6, rot: 200, fill: 'green' }) + each(10, (i) => line(T`M${x - 23 + i * 2.4} ${y - 14 + i * 3.8}l-2 3`, fill2, .9)) + each(10, (i) => line(T`M${x + 23 - i * 2.4} ${y - 14 + i * 3.8}l2 3`, fill2, .9));
  };
  // pietre e metalli: diamond (diamanti della Jacuzia) | amber (ambra di Kaliningrad, con l'insetto) | malachite | charoite (viola) | gold (pepita) | jasper | crystal (cristallo di Gus')
  R.gem = ({ x = 30, y = 42, kind = 'diamond', fill = '' } = {}) => {
    if (kind === 'diamond') return path(T`M${x - 18} ${y - 6}L${x - 10} ${y - 16}H${x + 10}L${x + 18} ${y - 6}L${x} ${y + 18}Z`, fill || 'ice', 1.3) + line(T`M${x - 18} ${y - 6}H${x + 18}M${x - 10} ${y - 16}L${x - 4} ${y - 6}L${x} ${y + 18}L${x + 4} ${y - 6}L${x + 10} ${y - 16}M${x - 4} ${y - 6}L${x} ${y - 16}L${x + 4} ${y - 6}`, 'sky', .8) + sparkle(x + 16, y - 18, 3, 'sky') + sparkle(x - 18, y + 8, 2.4, 'sky') + face(x, y - 1, .6);
    if (kind === 'amber') return path(T`M${x - 14} ${y - 6}C${x - 16} ${y - 18} ${x + 4} ${y - 22} ${x + 14} ${y - 12}C${x + 22} ${y - 2} ${x + 14} ${y + 16} ${x} ${y + 16}C${x - 14} ${y + 16} ${x - 18} ${y + 6} ${x - 14} ${y - 6}Z`, 'honey', 1.3) + ell(x + 2, y + 2, 3, 2, 'wood-2', .5) + line(T`M${x - 1} ${y}l-3 -3M${x + 5} ${y}l3 -3M${x} ${y + 3}l-3 2M${x + 4} ${y + 3}l3 2`, 'wood-2', .6) + ell(x - 7, y - 8, 3, 2, 'shine', 0) + face(x - 4, y + 8, .5);
    if (kind === 'gold') return path(T`M${x - 16} ${y + 8}L${x - 12} ${y - 6}L${x - 2} ${y - 12}L${x + 10} ${y - 8}L${x + 16} ${y + 4}L${x + 6} ${y + 12}H${x - 8}Z`, 'gold', 1.3) + line(T`M${x - 6} ${y - 6}l4 6M${x + 6} ${y - 4}l-2 6`, 'gold-2', .9) + sparkle(x + 14, y - 14, 3) + face(x, y + 2, .6);
    if (kind === 'crystal') return path(T`M${x - 10} ${y + 18}L${x - 14} ${y - 8}L${x - 6} ${y - 20}H${x + 6}L${x + 14} ${y - 8}L${x + 10} ${y + 18}Z`, 'ice', 1.3) + line(T`M${x - 14} ${y - 8}H${x + 14}M${x - 6} ${y - 20}L${x - 4} ${y - 8}L${x - 6} ${y + 18}M${x + 6} ${y - 20}L${x + 4} ${y - 8}L${x + 6} ${y + 18}`, 'sky', .8) + sparkle(x + 16, y - 20, 3, 'sky');
    const f = { malachite: ['teal', 'green-2'], charoite: ['purple', 'pink'], jasper: ['terracotta', 'wine'], lazurite: ['blue', 'sky'] }[kind] || ['teal', 'green-2'];
    return path(T`M${x - 18} ${y + 4}C${x - 20} ${y - 12} ${x - 4} ${y - 18} ${x + 8} ${y - 14}C${x + 20} ${y - 10} ${x + 20} ${y + 8} ${x + 8} ${y + 14}C${x - 4} ${y + 18} ${x - 16} ${y + 14} ${x - 18} ${y + 4}Z`, f[0], 1.3)
      + each(4, (i) => line(T`M${x - 14 + i * 2} ${y + 10 - i * 2}C${x - 10 + i * 3} ${y - 8 + i * 2} ${x + 4} ${y - 12 + i * 3} ${x + 14 - i * 2} ${y - 4 + i * 2}`, f[1], 1)) + face(x, y + 4, .6);
  };
  // lame: knife (coltello, Pavlovo) | engraved (acciaio inciso di Zlatoust) | dagger (pugnale caucasico, kinžal)
  R.blade = ({ x = 30, y = 40, kind = 'knife', rot = -30, fill = 'grey', handle = 'wood' } = {}) => g(kind === 'dagger'
    ? path('M-2.6 -30L0 -36L2.6 -30V8H-2.6Z', fill, 1.2) + line('M0 -32V6', 'snow', .7) + rect(-7, 8, 14, 3, 'gold', 1) + rect(-2.4, 11, 4.8, 14, handle, 1) + circ(0, 27, 3, 'gold', .9)
    : path('M-3 -32C2 -30 4 -14 4 6H-3Z', fill, 1.2) + (kind === 'engraved' ? each(4, (i) => line(`M-1.6 ${-22 + i * 6}q2 2 4 0`, 'gold', .7)) + sparkle(1, -26, 1.6, 'gold') : line('M-1 -28V4', 'snow', .7)) + rect(-4.4, 6, 9.6, 3, 'gold', 1) + rect(-3.6, 9, 8, 18, handle, 1.1, 2) + dots([[.4, 14], [.4, 21]], .9, 'gold'), `translate(${x} ${y}) rotate(${rot})`);
  // indumenti: valenki (stivali di feltro) | lapti (scarpe di corteccia) | ushanka | kokoshnik | papakha (colbacco del Caucaso) | tubeteika | burka | malakhai | kosovorotka
  R.wear = ({ x = 30, y = 44, kind = 'valenki', fill = '', fill2 = '' } = {}) => {
    if (kind === 'valenki') return [-9, 9].map((dx, i) => g(path('M-6 -22H6V6C6 10 10 10 14 12V18H-6Z', fill || 'grey', 1.3) + line('M-6 -18H6', fill2 || 'red', 1.6) + (i ? P.flower({ x: 0, y: -8, r: 3, fill: 'red', center: 'yellow', w: .5 }) : ''), `translate(${x + dx - 4} ${y})`)).join('') + face(x - 13, y + 8, .5);
    if (kind === 'lapti') return [-8, 10].map((dx) => g(path('M-14 6C-16 -2 -10 -6 -2 -6H8C14 -6 16 0 14 6Z', fill || 'stone-2', 1.3) + each(4, (i) => line(`M${-10 + i * 6} -6l4 12M${-6 + i * 6} -6l-4 12`, 'wood', .7)), `translate(${x + dx} ${y + (dx > 0 ? 6 : -6)})`)).join('') + line(T`M${x - 4} ${y - 10}q8 -10 16 0`, 'wood-2', .9);
    if (kind === 'ushanka') return path(T`M${x - 18} ${y + 2}C${x - 20} ${y - 22} ${x + 20} ${y - 22} ${x + 18} ${y + 2}Z`, fill || 'wood', 1.3) + path(T`M${x - 20} ${y - 4}H${x + 20}V${y + 4}H${x - 20}Z`, fill2 || 'tan', 1.2) + path(T`M${x - 20} ${y}V${y + 16}Q${x - 14} ${y + 18} ${x - 12} ${y + 12}V${y}ZM${x + 20} ${y}V${y + 16}Q${x + 14} ${y + 18} ${x + 12} ${y + 12}V${y}Z`, fill2 || 'tan', 1.1) + face(x, y - 8, .7);
    if (kind === 'kokoshnik') return path(T`M${x - 20} ${y + 10}C${x - 22} ${y - 10} ${x - 10} ${y - 24} ${x} ${y - 24}C${x + 10} ${y - 24} ${x + 22} ${y - 10} ${x + 20} ${y + 10}Z`, fill || 'red', 1.3) + path(T`M${x - 14} ${y + 8}C${x - 16} ${y - 6} ${x - 8} ${y - 16} ${x} ${y - 16}C${x + 8} ${y - 16} ${x + 16} ${y - 6} ${x + 14} ${y + 8}`, 'none', 0).replace('fill="none"', `fill="none" stroke="var(--th-gold)" stroke-width="1.6"`)
      + dots([[x, y - 20], [x - 10, y - 14], [x + 10, y - 14], [x - 16, y - 2], [x + 16, y - 2]], 1.6, 'snow') + P.flower({ x, y: y - 4, r: 5, petals: 6, fill: fill2 || 'gold', center: 'snow', w: .6 }) + each(7, (i) => circ(x - 18 + i * 6, y + 12, 1.6, 'snow', .5));
    if (kind === 'papakha') return path(T`M${x - 16} ${y + 6}V${y - 10}C${x - 16} ${y - 20} ${x + 16} ${y - 20} ${x + 16} ${y - 10}V${y + 6}Z`, fill || 'snow', 1.3) + each(12, (i) => circ(x - 13 + (i % 4) * 8.6, y - 12 + Math.floor(i / 4) * 7, 2.4, 'smoke', .5)) + rect(x - 17, y + 4, 34, 4, fill2 || 'grey', 1, 2) + face(x, y - 2, .6);
    if (kind === 'tubeteika') return path(T`M${x - 18} ${y + 6}V${y - 4}Q${x} ${y - 20} ${x + 18} ${y - 4}V${y + 6}Z`, fill || 'green', 1.3) + each(4, (i) => line(T`M${x - 10 + i * 7} ${y + 6}V${y - 8 + Math.abs(i - 1.5) * 2}`, fill2 || 'gold', .8)) + each(4, (i) => P.flower({ x: x - 12 + i * 8, y: y + 1, r: 2.4, petals: 5, fill: 'snow', center: fill2 || 'gold', w: .4 }));
    return path(T`M${x - 22} ${y + 24}L${x - 18} ${y - 12}L${x - 8} ${y - 18}H${x + 8}L${x + 18} ${y - 12}L${x + 22} ${y + 24}Z`, fill || 'snow', 1.3) + path(T`M${x - 8} ${y - 18}L${x} ${y - 10}L${x + 8} ${y - 18}`, 'none', 1) + line(T`M${x - 6} ${y - 14}V${y + 4}`, fill2 || 'red', 1.4, ' stroke-dasharray="1.6 1"') + line(T`M${x - 22} ${y + 20}h44`, fill2 || 'red', 1.6, ' stroke-dasharray="2 1.2"');
  };
  // scultura in osso o legno (osso di tricheco della Čukotka, legno di Bogorodskoe): fill, subject (testa di renna, orso, balena)
  R.carving = ({ x = 30, base = 70, fill = 'cream', kind = 'bear' } = {}) => rect(x - 16, base - 6, 32, 6, 'wood-2', 1.1) + (kind === 'whale' ? R.whale({ x, y: base - 18, k: .8, kind: 'beluga' }).replace(/var\(--th-snow\)/g, `var(--th-${fill})`)
    : kind === 'walrus' ? R.walrus({ x, y: base - 20, k: .7, fill }) : R.bear({ x, y: base - 26, k: .6, fill })) + line(T`M${x - 12} ${base - 8}h24`, 'stone-2', .8, ' stroke-dasharray="1 1.4"');
  // uovo di Fabergé (gioielleria, San Pietroburgo e Kostroma)
  R.egg = ({ x = 30, y = 40, fill = 'pink' } = {}) => R.paint({ x, y, obj: 'egg', style: 'finift' }).replace('var(--th-snow)', `var(--th-${fill})`) + sparkle(x + 14, y - 18, 2.6) + dots([[x - 6, y - 14], [x, y - 16], [x + 6, y - 14]], 1.2, 'gold');
})(typeof globalThis !== 'undefined' ? globalThis : window);
