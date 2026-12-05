// Hari Merenda — costruttore delle mappe dei livelli (v2: spazi ampi). Scrive src/games/munch-levels-a.js (1–4) e
// munch-levels-b.js (5–8): i file dei livelli sono GENERATI, si modificano qui e poi
//   node tools/munch-maps.mjs && node --test tests/munch.test.mjs
// Le stanze si scavano con rettangoli in una griglia piena di muri: corridoi e passaggi larghi almeno 3 caselle (porte e
// brevi passaggi voluti esclusi: lo controlla widthCheck() dell'oracolo), stanze e arene grandi, soffitti alti al chiuso.
// Formato dei caratteri in docs/games/munch.md. Una cosa prende il pavimento della casella libera alla sua sinistra.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
class Grid {
  constructor(W, H, ch = '#') { this.W = W; this.H = H; this.g = Array.from({ length: H }, () => Array(W).fill(ch)); }
  // rettangolo pieno (estremi inclusi)
  f(x0, y0, x1, y1, ch = '.') { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, ch); return this; }
  set(x, y, ch) { if (x < 0 || y < 0 || x >= this.W || y >= this.H) throw new Error(`fuori mappa ${x},${y}`); this.g[y][x] = ch; return this; }
  // cose: [carattere, x, y], ...
  put(...list) { for (const [ch, x, y] of list) this.set(x, y, ch); return this; }
  rows() { return this.g.map((r) => r.join('')); }
}

const LV = {};

/* 1 · Giardino delle fragole (46×32): prato, frutteto, terrazza a gradini col biscotto cuore, orto, giardino fiorito
 * col laghetto, capanno, segreto dietro la siepe, finestra sull'arena di Orsone. */
LV[1] = () => {
  const g = new Grid(46, 32);
  g.f(1, 1, 13, 12);                    // prato (inizio)
  g.f(15, 1, 29, 12);                   // frutteto
  g.f(14, 4, 14, 8);                    // varco prato → frutteto (5)
  g.f(31, 1, 44, 12);                   // terrazza
  g.f(30, 4, 30, 8);                    // varco frutteto → terrazza
  g.f(33, 2, 42, 10, '1').f(34, 3, 41, 9, '2').f(35, 4, 40, 8, '3');   // piramide a gradini
  g.f(11, 14, 29, 22);                  // orto
  g.f(19, 13, 23, 13);                  // varco frutteto → orto
  g.f(1, 14, 9, 22);                    // capanno
  g.put(['D', 5, 13], ['D', 10, 18]);
  g.f(11, 24, 29, 30);                  // giardino fiorito
  g.f(15, 23, 19, 23);
  g.f(20, 26, 25, 28, '~');             // laghetto
  g.f(1, 24, 9, 30);                    // segreto
  g.put(['S', 10, 27]);
  g.f(31, 14, 44, 26);                  // arena
  g.put(['R', 30, 18], ['W', 36, 13], ['W', 37, 13], ['W', 38, 13], ['W', 39, 13]);
  g.f(31, 28, 44, 30);                  // uscita
  g.put(['G', 37, 27], ['X', 37, 29]);
  g.put(['O', 8, 3], ['O', 8, 9], ['O', 18, 4], ['O', 18, 9], ['O', 25, 4], ['O', 25, 9], ['O', 13, 16], ['O', 27, 16]);
  g.put(['@', 4, 6], ['*', 2, 2], ['*', 12, 11], ['b', 11, 5], ['b', 6, 10], ['j', 12, 2]);
  g.put(['b', 17, 6], ['s', 22, 3], ['b', 27, 10], ['s', 21, 10], ['*', 28, 2], ['*', 16, 11]);
  g.put(['x', 38, 6], ['s', 40, 11], ['*', 44, 1]);
  g.put(['I', 13, 20], ['b', 20, 17], ['s', 24, 20], ['b', 16, 15], ['+', 22, 15], ['F', 27, 18], ['*', 28, 21], ['c', 12, 15]);
  g.put(['b', 14, 27], ['s', 27, 25], ['+', 17, 29], ['*', 12, 30], ['c', 28, 30], ['p', 19, 25], ['p', 26, 25]);
  g.put(['c', 2, 15], ['j', 8, 21], ['*', 4, 21], ['l', 8, 15]);
  g.put(['J', 2, 25], ['c', 8, 29], ['*', 5, 27]);
  g.put(['E', 33, 16], ['E', 42, 24], ['Z', 38, 20], ['*', 43, 15]);
  return { id: 1, name: 'mu_lv_1', theme: 'garden', boss: 'bear', extra: 'bunny', news: ['bunny', 'squirrel'], par: 320, start: 0,
    sky: 1, ceil: 2.2, light: 1,
    tex: { '#': 'hedge', '%': 'fence', '&': 'brick', O: 'trunk', floor: 'grass', ceil: 'beams', step: 'brick', door: 'door', win: 'fence' },
    zones: [
      { r: [1, 14, 9, 22], sky: 0, ceil: 2.2, floor: 'wood', light: 0.85 },
      { r: [1, 24, 9, 30], sky: 0, ceil: 1.8, floor: 'dirt', light: 0.7, secret: 1 },
      { r: [31, 14, 44, 26], arena: 1, floor: 'flowers' },
      { r: [31, 28, 44, 30], floor: 'path' },
      { r: [11, 14, 29, 22], floor: 'dirt' },
    ], map: g.rows() };
};

/* 2 · Cucina dei biscotti (46×32): ingresso, cucina coi banconi, dispensa (si apre con l'interruttore) con l'ascensore
 * al ripiano del biscotto stella, ala ovest col lanciabiscotti, salotto, sala da pranzo di Gattone dietro la porta blu. */
LV[2] = () => {
  const g = new Grid(46, 32);
  g.f(1, 1, 12, 10);                    // ingresso
  g.f(14, 1, 30, 10);                   // cucina
  g.f(13, 4, 13, 6);
  g.f(18, 4, 19, 6, '%').f(25, 4, 26, 6, '%');   // banconi
  g.f(32, 1, 44, 10);                   // dispensa
  g.put(['T', 31, 6]);
  g.f(37, 1, 44, 4, '4');               // ripiano
  g.put(['L', 40, 5]);
  g.f(1, 12, 12, 21);                   // ala ovest
  g.put(['D', 6, 11], ['!', 13, 16]);
  g.f(14, 12, 30, 21);                  // salotto
  g.f(20, 11, 24, 11);
  g.f(32, 12, 44, 21);                  // uscita
  g.put(['X', 38, 17], ['G', 38, 22]);
  g.f(14, 23, 44, 30);                  // sala da pranzo (arena)
  g.put(['B', 22, 22]);
  g.f(1, 23, 12, 30);                   // segreto
  g.put(['S', 6, 22]);
  g.put(['O', 20, 26], ['O', 36, 26]);
  g.put(['@', 4, 5], ['s', 10, 3], ['*', 2, 9], ['j', 11, 9]);
  g.put(['u', 22, 2], ['r', 28, 8], ['s', 16, 8], ['u', 21, 8], ['k', 29, 2], ['*', 15, 2]);
  g.put(['v', 43, 2], ['k', 34, 9], ['r', 35, 7]);
  g.put(['K', 3, 15], ['r', 9, 14], ['b', 8, 19], ['*', 2, 20], ['k', 11, 20], ['s', 6, 13]);
  g.put(['u', 18, 15], ['r', 27, 18], ['+', 22, 19], ['F', 24, 20], ['*', 15, 20], ['c', 29, 20], ['k', 29, 13]);
  g.put(['E', 16, 25], ['E', 42, 29], ['Z', 29, 27], ['*', 17, 29], ['k', 43, 24]);
  g.put(['J', 2, 24], ['k', 11, 29], ['c', 6, 27]);
  return { id: 2, name: 'mu_lv_2', theme: 'kitchen', boss: 'cat', extra: 'raccoon', news: ['bearcub', 'raccoon'], par: 360, start: 0,
    sky: 0, ceil: 2.2, light: 0.9,
    tex: { '#': 'tiles', '%': 'cabinet', '&': 'brick', O: 'fridge', floor: 'checker', ceil: 'plaster', step: 'cabinet', door: 'door', win: 'tiles', tdoor: 'tdoor' },
    lifts: { L: [0, 1] },
    zones: [
      { r: [32, 1, 44, 10], ceil: 2.4, floor: 'wood', light: 0.8 },
      { r: [1, 23, 12, 30], secret: 1, light: 0.7, floor: 'rug', ceil: 2 },
      { r: [14, 23, 44, 30], arena: 1, ceil: 3, light: 1, floor: 'rug' },
      { r: [32, 12, 44, 21], floor: 'rug', light: 1 },
      { r: [1, 12, 12, 21], floor: 'wood', light: 0.8 },
    ], map: g.rows() };
};

/* 3 · Bosco dei gufi (46×32): bosco ovest, burrone profondo largo 3 (si esce solo dalle scale a sud), ponte che sale con
 * l'interruttore della casetta, tana col biscotto luna, sentiero sud, bosco est, stagno di Ranona dietro la porta luna. */
LV[3] = () => {
  const g = new Grid(46, 32);
  g.f(1, 1, 19, 14);                    // bosco ovest
  g.f(20, 1, 22, 22, ',');              // burrone (−1)
  g.f(20, 23, 22, 23, ';').f(20, 24, 22, 24, '-').f(20, 25, 22, 25, '_');   // scale
  g.f(20, 7, 22, 9, '^');               // ponte (sale con l'interruttore)
  g.f(20, 1, 20, 3, '_').f(21, 1, 21, 3, '-').f(22, 1, 22, 3, ';');   // scaletta nord (si risale verso ovest)
  g.f(23, 4, 44, 14).f(23, 1, 38, 3);   // bosco est
  g.f(40, 1, 44, 2);                    // radura segreta
  g.put(['S', 42, 3]);
  g.f(1, 16, 12, 24);                   // casetta
  g.put(['D', 6, 15], ['D', 4, 25], ['!', 8, 25]);
  g.f(14, 16, 19, 22);                  // tana
  g.put(['D', 13, 19]);
  g.f(1, 26, 22, 30);                   // sentiero sud
  g.f(24, 16, 44, 26);                  // stagno (arena)
  g.put(['Y', 33, 15], ['W', 23, 20]);
  g.f(24, 28, 44, 30);                  // uscita
  g.put(['G', 34, 27], ['X', 34, 29]);
  g.put(['O', 5, 6], ['O', 12, 4], ['O', 9, 10], ['O', 16, 11], ['O', 27, 8], ['O', 33, 11], ['O', 40, 8], ['O', 30, 3], ['O', 10, 28], ['O', 16, 29]);
  g.put(['@', 3, 3], ['*', 2, 2], ['b', 8, 4], ['f', 14, 8], ['o', 10, 12], ['s', 16, 3], ['*', 18, 13], ['y', 2, 13], ['u', 6, 12]);
  g.put(['H', 3, 18], ['y', 10, 23], ['j', 11, 17], ['c', 2, 23]);
  g.put(['i', 17, 19], ['y', 15, 21]);
  g.put(['f', 8, 28], ['o', 15, 27], ['*', 2, 30], ['k', 19, 29]);
  g.put(['o', 21, 14]);
  g.put(['o', 28, 6], ['f', 36, 10], ['b', 26, 12], ['s', 33, 6], ['+', 40, 12], ['F', 37, 14], ['*', 44, 8], ['y', 24, 2], ['c', 31, 14], ['f', 30, 9], ['o', 42, 6]);
  g.put(['E', 26, 18], ['E', 43, 25], ['Z', 34, 22], ['*', 43, 18]);
  g.put(['J', 41, 1], ['y', 44, 1]);
  return { id: 3, name: 'mu_lv_3', theme: 'forest', boss: 'frog', extra: 'fox', news: ['owl', 'fox'], par: 400, start: 0,
    sky: 1, ceil: 2.2, light: 0.95,
    tex: { '#': 'leaves', '%': 'bark', '&': 'rock', O: 'trunk', floor: 'moss', ceil: 'beams', step: 'rock', door: 'door', win: 'bark' },
    raise: { '^': [-1, 0, 1] },
    zones: [
      { r: [1, 16, 12, 24], sky: 0, ceil: 2.2, floor: 'wood', light: 0.8 },
      { r: [14, 16, 19, 22], sky: 0, ceil: 1.8, floor: 'dirt', light: 0.6 },
      { r: [40, 1, 44, 2], secret: 1, floor: 'flowers' },
      { r: [20, 1, 22, 25], floor: 'stone', light: 0.75 },
      { r: [24, 16, 44, 26], arena: 1, floor: 'grass' },
      { r: [24, 28, 44, 30], floor: 'path' },
      { r: [1, 26, 22, 30], floor: 'path' },
    ], map: g.rows() };
};

/* 4 · Grotta dei cristalli (46×32): grotta d'ingresso, sala dei cristalli, sporgenza del biscotto cuore (ascensore),
 * caverna del lago, stanza della stella dietro la porta cuore, stanza del cannone (interruttore 2), Balena nell'arena. */
LV[4] = () => {
  const g = new Grid(46, 32);
  g.f(1, 4, 14, 12);                    // ingresso
  g.f(1, 1, 8, 2);                      // segreto
  g.put(['S', 4, 3]);
  g.f(16, 1, 30, 12);                   // sala dei cristalli
  g.f(15, 4, 15, 8);
  g.f(32, 1, 44, 12);                   // sporgenza
  g.put(['D', 31, 6]);
  g.f(38, 1, 44, 5, '4');
  g.put(['L', 40, 6]);
  g.f(1, 14, 30, 22);                   // caverna del lago
  g.f(5, 13, 9, 13).f(20, 13, 24, 13);
  g.f(8, 16, 16, 20, '~');
  g.f(32, 14, 44, 22);                  // stanza della stella
  g.put(['R', 31, 18], ['?', 39, 23]);
  g.f(1, 24, 12, 30);                   // cannone
  g.put(['t', 6, 23]);
  g.f(14, 24, 36, 30);                  // arena
  g.put(['B', 22, 23]);
  g.f(38, 24, 44, 30);                  // uscita
  g.put(['G', 37, 27], ['X', 41, 27]);
  g.put(['O', 19, 4], ['O', 27, 4], ['O', 23, 9], ['O', 4, 15], ['O', 26, 19], ['O', 35, 17]);
  g.put(['@', 3, 6], ['m', 8, 8], ['b', 11, 10], ['*', 2, 11], ['j', 13, 5], ['s', 12, 7]);
  g.put(['m', 20, 6], ['r', 27, 10], ['o', 24, 3], ['*', 29, 12], ['k', 17, 11], ['f', 18, 9]);
  g.put(['x', 43, 2], ['u', 35, 9], ['c', 43, 11]);
  g.put(['m', 4, 20], ['f', 20, 15], ['m', 25, 21], ['+', 27, 16], ['F', 24, 21], ['y', 2, 15], ['c', 18, 21], ['r', 12, 21]);
  g.put(['v', 43, 16], ['m', 36, 20], ['k', 43, 21]);
  g.put(['N', 3, 26], ['C', 10, 29], ['m', 7, 28], ['y', 11, 25]);
  g.put(['E', 15, 25], ['E', 35, 29], ['Z', 25, 27], ['C', 16, 29]);
  g.put(['J', 2, 1], ['C', 7, 2]);
  return { id: 4, name: 'mu_lv_4', theme: 'cave', boss: 'whale', extra: 'mole', news: ['mole'], par: 420, start: 0,
    sky: 0, ceil: 2.5, light: 0.55,
    tex: { '#': 'rock', '%': 'rock2', '&': 'rock', O: 'crystal', floor: 'stone', ceil: 'rockc', step: 'rock', door: 'door', win: 'crystal', tdoor: 'tdoor' },
    lifts: { L: [0, 1] },
    zones: [
      { r: [16, 1, 30, 12], ceil: 3, light: 0.85, floor: 'crystalf' },
      { r: [1, 14, 30, 22], ceil: 3, light: 0.6 },
      { r: [32, 1, 44, 12], ceil: 2.8, light: 0.7 },
      { r: [1, 1, 8, 2], ceil: 2.2, light: 0.95, secret: 1, floor: 'crystalf' },
      { r: [14, 24, 36, 30], arena: 1, ceil: 3, light: 0.75 },
      { r: [38, 24, 44, 30], light: 0.9, floor: 'crystalf' },
      { r: [32, 14, 44, 22], light: 0.7 },
    ], map: g.rows() };
};

/* 5 · Spiaggia delle conchiglie (46×32): mare basso, spiaggia grande, capanna del biscotto luna, faro (porta luna) con
 * la scala larga fino al pianerottolo dell'interruttore che apre la spiaggia di Ippopotamone, dune col laghetto,
 * caletta segreta. */
LV[5] = () => {
  const g = new Grid(46, 32);
  g.f(1, 1, 44, 3, '~');                // mare
  g.f(1, 4, 44, 12);                    // spiaggia
  g.f(2, 14, 9, 19);                    // capanna
  g.put(['D', 5, 13], ['D', 5, 20]);
  g.f(11, 14, 12, 19);                  // nascondiglio segreto dietro la capanna
  g.put(['S', 10, 16]);
  g.f(1, 21, 12, 30);                   // dune
  g.f(7, 26, 10, 28, '~');
  g.f(14, 14, 21, 26).f(22, 14, 24, 19);   // faro: piano terra
  g.put(['Y', 20, 13]);
  // scala larga 3 verso sud lungo il muro est: da 0,25 a 2, poi il pianerottolo a 2 con l'interruttore
  ['1', '2', '3', '4', '5', '6', '7', '8'].forEach((h, k) => g.f(22, 20 + k, 24, 20 + k, h));
  g.f(14, 27, 21, 30, '8').f(22, 28, 24, 30, '8');
  g.put(['!', 18, 31]);
  g.f(27, 14, 44, 23);                  // arena
  g.put(['T', 35, 13]);
  g.f(27, 25, 44, 30);                  // uscita
  g.put(['G', 36, 24], ['X', 36, 28]);
  g.put(['O', 8, 8], ['O', 22, 6], ['O', 30, 10], ['O', 41, 8], ['O', 30, 18], ['O', 41, 18]);
  g.put(['q', 10, 2], ['q', 30, 2], ['q', 40, 2]);
  g.put(['@', 3, 6], ['*', 9, 5], ['b', 14, 7], ['s', 25, 10], ['k', 34, 6], ['y', 43, 5], ['+', 20, 11], ['f', 38, 9], ['r', 30, 6], ['q', 24, 8], ['f', 28, 11], ['o', 12, 9], ['u', 40, 11], ['F', 33, 11], ['j', 2, 11]);
  g.put(['i', 7, 16], ['c', 3, 18]);
  g.put(['J', 12, 15], ['C', 12, 18]);
  g.put(['q', 4, 25], ['m', 10, 23], ['*', 2, 29], ['C', 11, 30], ['j', 6, 22], ['y', 3, 27]);
  g.put(['u', 17, 19], ['y', 15, 25], ['*', 20, 15], ['c', 16, 29], ['C', 23, 15]);
  g.put(['E', 28, 15], ['E', 43, 22], ['Z', 36, 19], ['C', 43, 15]);
  return { id: 5, name: 'mu_lv_5', theme: 'beach', boss: 'hippo', extra: 'octopus', news: ['octopus'], par: 440, start: 0,
    sky: 1, ceil: 2.2, light: 1,
    tex: { '#': 'planks', '%': 'shell', '&': 'stripes', O: 'palm', floor: 'sand', ceil: 'beams', step: 'stone', door: 'door', win: 'planks', tdoor: 'tdoor' },
    zones: [
      { r: [2, 14, 9, 19], sky: 0, ceil: 2.2, floor: 'wood', light: 0.85 },
      { r: [11, 14, 12, 19], sky: 0, ceil: 2, secret: 1, floor: 'shellf', light: 0.8 },
      { r: [14, 14, 24, 30], sky: 0, ceil: 3.4, floor: 'tiles', light: 0.8 },
      { r: [27, 14, 44, 23], arena: 1 },
      { r: [27, 25, 44, 30], floor: 'path' },
    ], map: g.rows() };
};

/* 6 · Picchi innevati (46×34): valle (inizio), lago ghiacciato dietro la porta stella, scala larga all'altopiano con la
 * baita del biscotto stella, funivia (ascensore) fino alla vetta del biscotto luna, grotta ghiacciata segreta, grotta di
 * Tricheco dietro la porta luna. */
LV[6] = () => {
  const g = new Grid(46, 34);
  g.f(1, 20, 20, 32);                   // valle
  g.f(3, 19, 7, 19, '1').f(3, 18, 7, 18, '2').f(3, 17, 7, 17, '3');   // scala
  g.f(1, 1, 20, 16, '4');               // altopiano
  g.f(8, 1, 15, 7, '%').f(9, 2, 14, 6, '4');   // baita
  g.put(['D', 11, 7]);
  g.f(22, 4, 44, 10, '8').f(22, 1, 39, 3, '8');   // vetta
  g.f(41, 1, 44, 2, '8');               // grotta segreta
  g.put(['S', 42, 3]);
  g.put(['M', 21, 6]);
  g.f(22, 20, 44, 32);                  // lago ghiacciato
  g.put(['B', 21, 26]);
  g.f(23, 12, 38, 18);                  // grotta di Tricheco (arena)
  g.put(['Y', 31, 19]);
  g.f(40, 12, 44, 18);                  // uscita
  g.put(['G', 39, 15], ['X', 42, 15]);
  g.put(['O', 12, 23], ['O', 16, 28], ['O', 5, 11], ['O', 17, 4], ['O', 28, 7], ['O', 36, 5], ['O', 28, 27], ['O', 38, 23]);
  g.put(['@', 3, 30], ['*', 2, 21], ['g', 10, 25], ['n', 15, 30], ['j', 19, 31], ['c', 6, 27], ['s', 12, 21], ['u', 8, 30]);
  g.put(['g', 6, 10], ['n', 16, 12], ['o', 4, 14], ['+', 18, 3], ['k', 2, 8], ['C', 8, 15], ['r', 12, 14]);
  g.put(['v', 13, 4], ['c', 10, 5]);
  g.put(['i', 43, 8], ['g', 30, 5], ['n', 37, 7], ['y', 24, 9], ['*', 35, 2]);
  g.put(['n', 28, 23], ['n', 35, 28], ['g', 40, 30], ['f', 25, 30], ['k', 43, 21], ['F', 33, 21], ['y', 30, 31], ['g', 32, 26]);
  g.put(['E', 24, 13], ['E', 37, 17], ['Z', 30, 15]);
  g.put(['c', 18, 25], ['c', 2, 32], ['C', 26, 21], ['C', 19, 15]);
  g.put(['J', 42, 1], ['C', 44, 1]);
  return { id: 6, name: 'mu_lv_6', theme: 'snow', boss: 'walrus', extra: 'penguin', news: ['goat', 'penguin'], par: 480, start: -Math.PI / 2,
    sky: 1, ceil: 2.2, light: 1,
    tex: { '#': 'snowbrick', '%': 'logs', '&': 'ice', O: 'pine', floor: 'snow', ceil: 'logsc', step: 'snowbrick', door: 'door', win: 'ice' },
    lifts: { M: [1, 2] },
    zones: [
      { r: [9, 2, 14, 6], sky: 0, ceil: 3.2, floor: 'wood', light: 0.8 },
      { r: [41, 1, 44, 2], sky: 0, ceil: 3.4, secret: 1, floor: 'icef', light: 0.9 },
      { r: [22, 20, 44, 32], floor: 'icef' },
      { r: [21, 6, 21, 6], ceil: 4 },
      { r: [23, 12, 38, 18], sky: 0, ceil: 3, light: 0.8, floor: 'icef', arena: 1 },
      { r: [40, 12, 44, 18], sky: 0, ceil: 2.4, floor: 'stone', light: 0.9 },
    ], map: g.rows() };
};

/* 7 · Giardino di bambù (46×32): ingresso, labirinto di bambù a corsie larghe coi panda seduti nei varchi stretti, casa
 * del tè con l'interruttore, cortile della pagoda (ascensore al biscotto cuore), giardino sud, Tanukone nel cortile. */
LV[7] = () => {
  const g = new Grid(46, 32);
  g.f(1, 1, 12, 12);                    // ingresso
  g.f(14, 1, 44, 12);                   // labirinto
  g.f(13, 4, 13, 8);
  g.f(14, 5, 44, 5, '%').f(14, 9, 44, 9, '%');   // file di bambù
  g.f(41, 5, 44, 5).f(14, 9, 16, 9);    // varchi larghi
  g.put(['a', 30, 5], ['a', 24, 9]);    // panda seduti nei varchi stretti
  g.f(1, 14, 12, 24);                   // casa del tè
  g.put(['D', 6, 13], ['!', 0, 19]);
  g.f(14, 14, 30, 24);                  // cortile della pagoda
  g.put(['T', 22, 13]);
  g.f(18, 17, 26, 21, '4');             // pagoda
  g.put(['L', 22, 22]);
  g.f(32, 14, 44, 24);                  // arena
  g.put(['R', 31, 19]);
  g.f(32, 26, 44, 30);                  // uscita
  g.put(['G', 38, 25], ['X', 38, 28]);
  g.f(1, 26, 22, 30);                   // giardino sud
  g.put(['D', 6, 25]);
  g.f(24, 26, 30, 30);                  // segreto
  g.put(['S', 23, 28]);
  g.put(['O', 6, 6], ['O', 20, 3], ['O', 10, 28]);
  g.put(['@', 3, 4], ['*', 2, 2], ['b', 8, 9], ['s', 10, 11], ['C', 11, 2], ['y', 2, 11]);
  g.put(['e', 22, 2], ['e', 35, 3], ['f', 40, 2], ['e', 27, 7], ['u', 34, 7], ['n', 40, 11], ['+', 18, 11], ['c', 43, 7], ['k', 28, 11], ['j', 44, 2], ['C', 15, 7]);
  g.put(['k', 3, 15], ['r', 10, 22], ['C', 11, 15], ['y', 2, 23], ['c', 6, 20], ['c', 11, 19]);
  g.put(['e', 16, 15], ['e', 28, 23], ['x', 22, 19], ['f', 16, 22], ['m', 28, 15], ['F', 29, 20], ['C', 15, 18]);
  g.put(['E', 33, 15], ['E', 43, 23], ['Z', 38, 19], ['C', 43, 15]);
  g.put(['a', 12, 28], ['e', 18, 27], ['g', 8, 29], ['*', 2, 30], ['C', 20, 30]);
  g.put(['J', 25, 27], ['C', 29, 29]);
  return { id: 7, name: 'mu_lv_7', theme: 'bamboo', boss: 'tanuki', extra: 'bee', news: ['panda', 'bee'], par: 520, start: 0,
    sky: 1, ceil: 2.2, light: 1,
    tex: { '#': 'shoji', '%': 'bamboo', '&': 'redwood', O: 'bamboo', floor: 'grass', ceil: 'beams', step: 'redwood', door: 'door', win: 'shoji', tdoor: 'tdoor' },
    lifts: { L: [0, 1] },
    zones: [
      { r: [1, 14, 12, 24], sky: 0, ceil: 2.2, floor: 'tatami', light: 0.85 },
      { r: [24, 26, 30, 30], sky: 0, secret: 1, light: 0.7, ceil: 2 },
      { r: [14, 14, 30, 24], sky: 0, ceil: 2.8, floor: 'wood', light: 0.8 },
      { r: [32, 14, 44, 24], arena: 1, floor: 'path' },
      { r: [32, 26, 44, 30], floor: 'path' },
      { r: [14, 1, 44, 12], floor: 'moss' },
    ], map: g.rows() };
};

/* 8 · Castello di caramelle (46×36): cortile (inizio), torre con la scala larga fino all'interruttore, biblioteca
 * (si apre con l'interruttore) con l'ascensore al ripiano della stella, cucina (porta stella) col biscotto luna, tesoro
 * (porta luna) col biscotto cuore, salone di Drago di Zucchero (porta cuore), due segreti. */
LV[8] = () => {
  const g = new Grid(46, 36);
  g.f(1, 20, 18, 29).f(5, 30, 18, 34);  // cortile
  g.f(1, 31, 3, 34);                    // segreto 1
  g.put(['S', 4, 32]);
  g.f(1, 1, 9, 10, '8');                // pianerottolo della torre (2)
  ['1', '2', '3', '4', '5', '6', '7', '8'].forEach((h, k) => g.f(2, 18 - k, 6, 18 - k, h));
  g.f(7, 11, 9, 18);                    // piano terra della torre
  g.put(['D', 4, 19], ['!', 0, 5]);
  g.f(1, 11, 1, 18);
  g.f(12, 1, 26, 18);                   // biblioteca
  g.put(['T', 15, 19]);
  g.f(20, 1, 26, 5, '4');               // ripiano
  g.put(['L', 23, 6]);
  g.f(16, 9, 17, 12, '%').f(21, 11, 22, 14, '%');   // scaffali
  g.f(28, 4, 44, 10).f(28, 1, 38, 3);   // cucina
  g.f(40, 1, 44, 2);                    // segreto 2
  g.put(['S', 42, 3], ['B', 27, 6]);
  g.f(28, 12, 44, 18);                  // tesoro
  g.put(['Y', 36, 11]);
  g.f(20, 20, 44, 30);                  // salone (arena)
  g.put(['R', 19, 25]);
  g.f(20, 32, 44, 34);                  // uscita
  g.put(['G', 32, 31], ['X', 32, 33]);
  g.put(['O', 9, 26], ['O', 14, 30], ['O', 26, 23], ['O', 38, 23], ['O', 26, 27], ['O', 38, 27]);
  g.put(['@', 7, 28], ['*', 6, 21], ['h', 12, 25], ['b', 16, 31], ['C', 17, 21], ['k', 8, 33], ['j', 14, 22], ['+', 10, 31], ['h', 8, 23], ['g', 15, 28], ['u', 7, 32], ['F', 17, 26]);
  g.put(['o', 5, 3], ['c', 8, 8], ['s', 8, 13], ['h', 8, 17]);
  g.put(['v', 25, 2], ['h', 15, 7], ['u', 24, 14], ['f', 18, 16], ['r', 13, 3], ['k', 25, 17], ['y', 14, 17], ['a', 19, 10]);
  g.put(['i', 43, 8], ['h', 32, 6], ['g', 38, 9], ['n', 30, 9], ['y', 35, 2], ['C', 43, 5], ['e', 40, 6], ['h', 36, 4]);
  g.put(['x', 43, 15], ['h', 30, 14], ['e', 36, 16], ['m', 40, 13], ['c', 29, 17], ['*', 44, 17], ['u', 34, 13]);
  g.put(['E', 21, 21], ['E', 43, 29], ['Z', 32, 25], ['C', 21, 29]);
  g.put(['J', 2, 31], ['C', 2, 34]);
  g.put(['c', 3, 22], ['c', 9, 15], ['c', 30, 2], ['C', 13, 12], ['C', 44, 12], ['c', 18, 33]);
  g.put(['J', 41, 1], ['y', 44, 1]);
  return { id: 8, name: 'mu_lv_8', theme: 'candy', boss: 'dragon', extra: 'hamster', news: ['hamster'], par: 600, start: -Math.PI / 2,
    sky: 0, ceil: 2.4, light: 0.9,
    tex: { '#': 'candy', '%': 'choco', '&': 'wafer', O: 'cane', floor: 'candyfloor', ceil: 'frosting', step: 'wafer', door: 'door', win: 'candy', tdoor: 'tdoor' },
    lifts: { L: [0, 1] },
    zones: [
      { r: [1, 1, 9, 18], ceil: 3.4, light: 0.8 },
      { r: [12, 1, 26, 18], ceil: 2.8, light: 0.75, floor: 'wood' },
      { r: [28, 1, 44, 10], ceil: 2.6, light: 0.9, floor: 'checker' },
      { r: [40, 1, 44, 2], secret: 1 },
      { r: [28, 12, 44, 18], light: 0.7 },
      { r: [1, 20, 18, 34], sky: 1, floor: 'grass' },
      { r: [1, 31, 3, 34], sky: 0, ceil: 2, secret: 1, light: 0.8 },
      { r: [20, 20, 44, 30], arena: 1, ceil: 3.2, light: 1 },
      { r: [20, 32, 44, 34], floor: 'rug' },
    ], map: g.rows() };
};

/* ---------- scrittura dei file ---------- */
const js = (L) => {
  const { map, ...rest } = L;
  const head = JSON.stringify(rest, null, 0).replace(/"([a-zA-Z_][\w]*)":/g, '$1: ').replace(/"(#|%|&)":/g, "'$1': ").replace(/"/g, "'").replace(/,(?=\S)/g, ', ').replace(/start: -1\.5707963267948966/, 'start: -Math.PI / 2');
  return `  HH.munchLevels[${L.id}] = Object.assign(${head}, {\n    map: [\n${map.map((r) => `      '${r}',`).join('\n')}\n    ],\n  });\n`;
};
const header = (from, to) => `/* Hari Merenda — livelli ${from}–${to} (dati, scaricati in lazy load solo aprendo il gioco).
 * GENERATO da tools/munch-maps.mjs (modifica lì, poi \`node tools/munch-maps.mjs\`): mappe v2 con spazi ampi (corridoi e
 * passaggi larghi almeno 3 caselle, salvo porte e brevi passaggi voluti), stanze e arene grandi, soffitti alti al chiuso.
 * Formato in docs/games/munch.md. Ogni livello è verificato dall'oracolo (anche la larghezza minima) e dal bot.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.munchLevels = HH.munchLevels || {};

`;
const footer = '})(typeof globalThis !== \'undefined\' ? globalThis : window);\n';
const levels = {};
for (const k of Object.keys(LV)) levels[k] = LV[k]();
fs.writeFileSync(path.join(root, 'src/games/munch-levels-a.js'), header(1, 4) + [1, 2, 3, 4].map((k) => js(levels[k])).join('\n') + footer);
fs.writeFileSync(path.join(root, 'src/games/munch-levels-b.js'), header(5, 8) + [5, 6, 7, 8].map((k) => js(levels[k])).join('\n') + footer);
if (process.argv.includes('--print')) for (const k of Object.keys(levels)) console.log(`L${k}\n` + levels[k].map.join('\n'));
console.log('scritti src/games/munch-levels-a.js e munch-levels-b.js');
