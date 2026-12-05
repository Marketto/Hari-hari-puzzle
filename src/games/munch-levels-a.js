/* Hari Merenda — livelli 1–4 (dati, scaricati in lazy load solo aprendo il gioco).
 * Formato (docs/games/munch.md): una griglia di caratteri; geometria e cose usano caratteri diversi e una cosa sta sul
 * pavimento della casella libera più vicina alla sua sinistra. Zone rettangolari [x0, y0, x1, y1] per cielo, soffitto,
 * luce, pavimento, segreti e arena del boss. Ogni livello è verificato dall'oracolo e dal bot di tests/munch.test.mjs.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.munchLevels = HH.munchLevels || {};

  // 1 · Giardino delle fragole: conigli e scoiattoli, il biscotto cuore apre la serra, Orsone nel prato in fondo
  HH.munchLevels[1] = {
    id: 1, name: 'mu_lv_1', theme: 'garden', boss: 'bear', extra: 'bunny', news: ['bunny', 'squirrel'], par: 260, start: 0,
    sky: 1, ceil: 1.5, light: 1,
    tex: { '#': 'hedge', '%': 'fence', '&': 'brick', O: 'trunk', floor: 'grass', ceil: 'beams', step: 'brick', door: 'door', win: 'fence' },
    zones: [
      { r: [7, 11, 13, 16], sky: 0, ceil: 1.5, floor: 'wood', light: 0.85 },
      { r: [1, 8, 3, 10], sky: 0, ceil: 1.25, floor: 'dirt', light: 0.7, secret: 1 },
      { r: [15, 9, 22, 14], arena: 1, floor: 'flowers' },
      { r: [15, 16, 22, 16], floor: 'path' },
    ],
    map: [
      '########################',
      '#*....#j......#.......*#',
      '#.....#.O.b.O.W.1s1111.#',
      '#..@..D.......#.122221.#',
      '#.....#.......D.123x21.#',
      '#.....#.O...O.#.122221.#',
      '#.....#...b...#.11111s.#',
      '##S####....b..#..F.....#',
      '#..c###.s...*.####R##W##',
      '#J..###.......#.......c#',
      '#...######D####.E......#',
      '#######.......#....Z...#',
      '#c..b.#.b..s..#........#',
      '#.....#.......#.......E#',
      '#..I..D...+...#.*......#',
      '#.....#.....s.#####G####',
      '#.....#......*#...X....#',
      '########################',
    ],
  };

  // 2 · Cucina dei biscotti: arrivano orsetti e procioni (rubano le munizioni!), l'interruttore apre la dispensa,
  // l'ascensore porta al ripiano del biscotto stella; Gattone aspetta nella sala da pranzo
  HH.munchLevels[2] = {
    id: 2, name: 'mu_lv_2', theme: 'kitchen', boss: 'cat', extra: 'raccoon', news: ['bearcub', 'raccoon'], par: 300, start: 0,
    sky: 0, ceil: 1.5, light: 0.9,
    tex: { '#': 'tiles', '%': 'cabinet', '&': 'brick', O: 'fridge', floor: 'checker', ceil: 'plaster', step: 'cabinet', door: 'door', win: 'tiles', tdoor: 'tdoor' },
    lifts: { L: [0, 1] },
    zones: [
      { r: [8, 16, 14, 18], ceil: 2.25, floor: 'wood', light: 0.8 },
      { r: [1, 14, 6, 18], secret: 1, light: 0.7, floor: 'rug' },
      { r: [16, 7, 24, 12], arena: 1, ceil: 2, light: 1, floor: 'rug' },
      { r: [16, 14, 24, 18], floor: 'rug', light: 1 },
      { r: [1, 7, 6, 12], floor: 'wood', light: 0.8 },
    ],
    map: [
      '##########################',
      '#*.....#.......#........*#',
      '#......#...u...#......u..#',
      '#..@...D.......D.........#',
      '#......#.......#..r......#',
      '#....b.#.....s.#....F...j#',
      '###D####.......#####B#####',
      '#*.....#.r.....#E.......k#',
      '#......#.....k.#.........#',
      '#..K...####T####....Z....#',
      '#......#..u...k#.........#',
      '#.b....!.......W.........#',
      '#....r.#.r..+..#*.......E#',
      '########.......#####G#####',
      '#......#.....s.#.........#',
      '#....c.S.......#.........#',
      '#.J....#%%%L%%%#.........#',
      '#......#*444444#....X....#',
      '#..k...#444v44k#.........#',
      '##########################',
    ],
  };

  // 3 · Bosco dei gufi: gufi in volo e volpi che si nascondono; un burrone divide il bosco e il ponte sale solo con
  // l'interruttore della casetta (biscotto luna nella tana); Ranona nello stagno
  HH.munchLevels[3] = {
    id: 3, name: 'mu_lv_3', theme: 'forest', boss: 'frog', extra: 'fox', news: ['owl', 'fox'], par: 330, start: 0,
    sky: 1, ceil: 1.5, light: 0.95,
    tex: { '#': 'leaves', '%': 'bark', '&': 'rock', O: 'trunk', floor: 'moss', ceil: 'beams', step: 'rock', door: 'door', win: 'bark' },
    raise: { '^': [-1, 0, 1] },
    zones: [
      { r: [1, 10, 5, 14], sky: 0, ceil: 1.4, floor: 'dirt', light: 0.6 },
      { r: [7, 10, 11, 14], sky: 0, ceil: 1.5, floor: 'wood', light: 0.8 },
      { r: [26, 1, 28, 3], secret: 1, floor: 'flowers' },
      { r: [13, 1, 14, 20], floor: 'stone', light: 0.75 },
      { r: [10, 20, 12, 20], floor: 'stone', light: 0.8 },
      { r: [16, 13, 24, 20], arena: 1, floor: 'grass' },
      { r: [26, 13, 28, 20], floor: 'path' },
    ],
    map: [
      '##############################',
      '#*........_-;,,..........#J.y#',
      '#.@.O...O....,,...o..O...#...#',
      '#.....b...f..,,......*...#c..#',
      '#..O....O....,,..f.......##S##',
      '#....s.......^^....o.......*.#',
      '#..y.........,,..........s...#',
      '#.O..b...O...,,..O....O....o.#',
      '#*.........j.,,.........+....#',
      '###D#####Y###,,......f.......#',
      '#.....#.....#,y..k.....b.....#',
      '#.f...#..H..#,,.....F........#',
      '#.....#.....!,,#####D#########',
      '#.i...#.y.y.#,,#.........#...#',
      '#....*#...j.#,,#...E.....#...#',
      '###D#########,,#.........#...#',
      '#....c...f...,,#....Z....#...#',
      '#.o..........,,#.........G.X.#',
      '#......*.....,,#........E#...#',
      '#.........###,,#..k......#...#',
      '#........._-;,,#.....*...#...#',
      '##############################',
    ],
  };

  // 4 · Grotta dei cristalli: talpe che spuntano da terra, poca luce, laghetto, ascensore al ripiano del biscotto
  // cuore, interruttore per la stanza del cannone di torte; Balenona di terra nella caverna grande
  HH.munchLevels[4] = {
    id: 4, name: 'mu_lv_4', theme: 'cave', boss: 'whale', extra: 'mole', news: ['mole'], par: 360, start: 0,
    sky: 0, ceil: 1.5, light: 0.55,
    tex: { '#': 'rock', '%': 'rock2', '&': 'rock', O: 'crystal', floor: 'stone', ceil: 'rockc', step: 'rock', door: 'door', win: 'crystal', tdoor: 'tdoor' },
    lifts: { L: [0, 1] },
    zones: [
      { r: [15, 1, 19, 5], ceil: 2.5, light: 0.85, floor: 'crystalf' },
      { r: [1, 7, 17, 13], ceil: 2.5, light: 0.6 },
      { r: [18, 8, 26, 10], ceil: 2.5, light: 0.7 },
      { r: [19, 12, 26, 13], ceil: 2.2, light: 0.95, secret: 1, floor: 'crystalf' },
      { r: [8, 15, 20, 20], arena: 1, ceil: 2.5, light: 0.75 },
      { r: [22, 15, 26, 20], light: 0.9, floor: 'crystalf' },
      { r: [21, 1, 26, 6], light: 0.7 },
    ],
    map: [
      '############################',
      '#....*.#.....c#.....#.....J#',
      '#.@....#..m...#..r..#......#',
      '#......D......D.....#...v..#',
      '#......#....s.#...u.R......#',
      '#....m.#......#k....#..u...#',
      '###D########D####W###y.....#',
      '#.................##########',
      '#j..m..~~~......*.#4*444444#',
      '#.....~~~~~.r.....L444444x4#',
      '?......~~~........#444c4444#',
      '#.......o...+.....######S###',
      '#.b...........m...#4J444444#',
      '#..y......F.....k.#444c44C4#',
      '###t######B#################',
      '#*.....#.E.........k.#.....#',
      '#......#.............#.....#',
      '#..N...#......Z......#.....#',
      '#......#.............G..X..#',
      '#.m..C.#.............#.....#',
      '#......#.y....C....E.#.....#',
      '############################',
    ],
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
