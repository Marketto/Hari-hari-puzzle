// Unit test Hari Mahjong. Gli oracoli sono scritti qui, senza usare le funzioni del gioco per decidere:
// - regola della tessera libera ricalcolata dalle sole coordinate (sopra = strato +1 sovrapposto anche in parte,
//   lati = stesso strato, a contatto a sinistra o a destra);
// - abbinamento: stessa faccia, oppure due fiori (34–37) o due stagioni (38–41);
// - risolutore indipendente: partite casuali "golose" (prima le mosse sicure) e, se non bastano, una ricerca in
//   profondità con memoria; la soluzione trovata è poi rigiocata con tap() e deve vincere.
// Più: disposizioni valide, determinismo, rimescolo risolvibile, annulla, ripresa da JSON, temi completi (42 disegni
// distinti per tema, solo colori da token definiti in mahjong.css o in src/themes/themes.css).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, root } from './_load.mjs';

load('src/core/rng.js', 'src/games/mahjong-logic.js', 'src/themes/index.js', 'src/themes/mahjong-classic.js');
// tutti i temi regionali (nucleo, mazzi, regioni): il Mahjong li mappa tutti (vedi anche tests/themes.test.mjs)
const HH = load(...globalThis.HH.themeFiles(), 'src/games/mahjong-tiles.js');
const M = HH.mahjong;
const SLOW = process.env.CI ? 3 : 1;
const LAYOUT_IDS = M.LAYOUTS.map((l) => l.id);
const levelOf = (id) => LAYOUT_IDS.indexOf(id) + 1;

/* ---------- oracoli ---------- */
const same = (a, b) => a === b || (a >= 34 && a <= 37 && b >= 34 && b <= 37) || (a >= 38 && a <= 41 && b >= 38 && b <= 41);
function freeOracle(pos, on, i) {
  if (!on[i]) return false;
  const [x, y, z] = pos[i];
  let left = false, right = false;
  for (let j = 0; j < pos.length; j++) {
    if (!on[j] || j === i) continue;
    const [x2, y2, z2] = pos[j];
    if (Math.abs(y2 - y) >= 2) continue;
    if (z2 === z + 1 && Math.abs(x2 - x) < 2) return false;        // qualcosa sopra, anche solo in parte
    if (z2 === z && x2 === x - 2) left = true;
    if (z2 === z && x2 === x + 2) right = true;
  }
  return !(left && right);
}
function pairsOracle(pos, faces, on) {
  const free = pos.map((_, i) => i).filter((i) => freeOracle(pos, on, i));
  const out = [];
  for (let a = 0; a < free.length; a++) for (let b = a + 1; b < free.length; b++) if (same(faces[free[a]], faces[free[b]])) out.push([free[a], free[b]]);
  return out;
}
// generatore locale per le scelte casuali del risolutore (indipendente da HH.rng)
function lcg(seed) { let a = seed >>> 0 || 1; return () => ((a = (Math.imul(a, 1664525) + 1013904223) >>> 0) / 4294967296); }
/* risolutore indipendente → elenco di coppie, oppure null.
 * Vicini ricalcolati qui dalle coordinate (come freeOracle, ma una volta sola per velocità). Prima tante partite casuali
 * (metà uniformi, metà pesate: una tessera pesa di più se copre o chiude di lato una tessera del suo stesso gruppo, che
 * altrimenti resterebbe bloccata), con le mosse sicure per prime; poi, se non basta, ricerca in profondità con memoria. */
function solveOracle(pos, faces, on0, budget = 400000) {
  const n = pos.length;
  const groupOf = (f) => (f >= 38 ? 'S' : f >= 34 ? 'F' : f);
  const near = (i, test) => pos.map((p, j) => (j !== i && Math.abs(p[1] - pos[i][1]) < 2 && test(p) ? j : -1)).filter((j) => j >= 0);
  const over = pos.map(([x, , z], i) => near(i, ([x2, , z2]) => z2 === z + 1 && Math.abs(x2 - x) < 2));
  const lft = pos.map(([x, , z], i) => near(i, ([x2, , z2]) => z2 === z && x2 === x - 2));
  const rgt = pos.map(([x, , z], i) => near(i, ([x2, , z2]) => z2 === z && x2 === x + 2));
  const under = pos.map((_, i) => pos.map((__, j) => (over[j].includes(i) ? j : -1)).filter((j) => j >= 0));
  const free = (on, i) => on[i] && !over[i].some((j) => on[j]) && (!lft[i].some((j) => on[j]) || !rgt[i].some((j) => on[j]));
  const pairs = (on) => {
    const f = [];
    for (let i = 0; i < n; i++) if (free(on, i)) f.push(i);
    const out = [];
    for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) if (same(faces[f[a]], faces[f[b]])) out.push([f[a], f[b]]);
    return out;
  };
  const weight = (on, i) => {
    let w = 1 + pos[i][2];
    for (const j of [...under[i], ...lft[i], ...rgt[i]]) if (on[j]) w += groupOf(faces[j]) === groupOf(faces[i]) ? 30 : 2;
    return w;
  };
  const safeMove = (on, ps) => {
    const left = {}, fr = {};
    for (let i = 0; i < n; i++) if (on[i]) { const g = groupOf(faces[i]); left[g] = (left[g] || 0) + 1; if (free(on, i)) fr[g] = (fr[g] || 0) + 1; }
    return ps.find(([a]) => fr[groupOf(faces[a])] === left[groupOf(faces[a])]);
  };
  const rnd = lcg(12345);
  for (let t = 0; t < 3000; t++) {
    const on = on0.slice(), seq = [];
    for (;;) {
      const ps = pairs(on);
      if (!ps.length) break;
      let p = safeMove(on, ps);
      if (!p && t % 2) {
        const ws = ps.map(([a, b]) => weight(on, a) + weight(on, b));
        let r = rnd() * ws.reduce((x, y) => x + y, 0), k = 0;
        while (k < ps.length - 1 && (r -= ws[k]) > 0) k++;
        p = ps[k];
      }
      if (!p) p = ps[Math.floor(rnd() * ps.length)];
      on[p[0]] = on[p[1]] = 0;
      seq.push(p);
    }
    if (on.every((v) => !v)) return seq;
  }
  const dead = new Set(), seq = [], on = on0.slice();
  let nodes = 0;
  function dfs() {
    if (on.every((v) => !v)) return true;
    if (++nodes > budget) return false;
    const k = on.join('');
    if (dead.has(k)) return false;
    const ps = pairs(on).sort((p, q) => (weight(on, q[0]) + weight(on, q[1])) - (weight(on, p[0]) + weight(on, p[1])));
    for (const [a, b] of ps) {
      on[a] = on[b] = 0; seq.push([a, b]);
      if (dfs()) return true;
      seq.pop(); on[a] = on[b] = 1;
      if (nodes > budget) return false;
    }
    dead.add(k);
    return false;
  }
  return dfs() ? seq : null;
}
const posOf = (s) => M.geometry(s.layout).pos;
const onOf = (s) => s.gone.map((g) => (g ? 0 : 1));

/* ---------- disposizioni ---------- */
test('disposizioni: numero pari di tessere (al massimo 144), coordinate dentro i limiti, nessuna sovrapposizione sullo stesso strato', () => {
  assert.ok(M.LAYOUTS.length >= 8);
  for (const id of LAYOUT_IDS) {
    const g = M.geometry(id), pos = g.pos;
    assert.equal(pos.length % 2, 0, `${id}: ${pos.length} tessere`);
    assert.ok(pos.length >= 20 && pos.length <= 144, `${id}: ${pos.length}`);
    for (const [x, y, z] of pos) {
      assert.ok(Number.isInteger(x) && Number.isInteger(y) && Number.isInteger(z), id);
      assert.ok(x >= 0 && y >= 0 && z >= 0 && x <= 30 && y <= 22 && z <= 5, `${id}: (${x}, ${y}, ${z}) fuori dai limiti`);
    }
    for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
      const [a, b] = [pos[i], pos[j]];
      assert.ok(!(a[2] === b[2] && Math.abs(a[0] - b[0]) < 2 && Math.abs(a[1] - b[1]) < 2), `${id}: tessere ${i} e ${j} sovrapposte sullo strato ${a[2]}`);
    }
    // ogni tessera in alto appoggia su almeno una tessera dello strato sotto (niente tessere sospese nel vuoto)
    for (const [x, y, z] of pos) if (z > 0) assert.ok(pos.some(([x2, y2, z2]) => z2 === z - 1 && Math.abs(x2 - x) < 2 && Math.abs(y2 - y) < 2), `${id}: tessera sospesa in (${x}, ${y}, ${z})`);
  }
  assert.equal(M.geometry('turtle').pos.length, 144, 'la tartaruga classica ha 144 tessere');
});

test('curva di difficoltà: tessere non decrescenti nei primi 8 livelli, livello 1 piccolo, poi le forme grandi a rotazione', () => {
  const n = [1, 2, 3, 4, 5, 6, 7, 8].map((l) => M.geometry(M.layoutFor(l)).n);
  assert.ok(n[0] <= 24, `livello 1: ${n[0]} tessere`);
  assert.equal(M.layoutFor(8), 'turtle');
  for (let l = 9; l <= 30; l++) assert.ok(M.geometry(M.layoutFor(l)).n >= 80, `livello ${l}`);
  assert.ok(n[7] === 144 && Math.max(...n) === 144);
  for (let k = 1; k < 8; k++) assert.ok(n[k] >= n[k - 1], `curva non monotona: ${n.join(' ')}`);
});

/* ---------- regola della tessera libera ---------- */
test('tessera libera: isFree e freeTiles coincidono con l\'oracolo, anche con tessere tolte a caso', () => {
  const rnd = lcg(7);
  for (const id of LAYOUT_IDS) {
    const s = M.newGame(levelOf(id), 99), pos = posOf(s);
    for (let k = 0; k < 12; k++) {
      s.gone = s.gone.map(() => (rnd() < k / 14 ? 1 : 0));
      const on = onOf(s);
      const want = pos.map((_, i) => freeOracle(pos, on, i));
      pos.forEach((_, i) => assert.equal(M.isFree(s, i), want[i], `${id} tessera ${i} (k=${k})`));
      assert.deepEqual(M.freeTiles(s), want.map((v, i) => (v ? i : -1)).filter((i) => i >= 0));
    }
  }
});

test('abbinamento: stessa faccia, fiori con fiori, stagioni con stagioni', () => {
  for (let a = 0; a < 42; a++) for (let b = 0; b < 42; b++) assert.equal(M.canMatch(a, b), same(a, b), `${a} ${b}`);
});

/* ---------- risolvibilità ---------- */
test('ogni partita generata è risolvibile (risolutore indipendente, molti semi per ogni disposizione) e tap() accetta la soluzione', () => {
  const SEEDS = 60;
  for (let level = 1; level <= 13; level++) {
    for (let k = 0; k < SEEDS; k++) {
      const seed = level * 7919 + k * 104729;
      const s = M.newGame(level, seed), pos = posOf(s);
      // mazzo: ogni gruppo ha un numero pari di tessere, nessuna faccia fuori dai 42 disegni
      assert.ok(s.faces.every((f) => f >= 0 && f < 42));
      const cnt = {};
      s.faces.forEach((f) => { const g = f >= 38 ? 'S' : f >= 34 ? 'F' : f; cnt[g] = (cnt[g] || 0) + 1; });
      assert.ok(Object.values(cnt).every((c) => c % 2 === 0 && c <= 4), `livello ${level} seme ${seed}: gruppi ${JSON.stringify(cnt)}`);
      if (level <= 2) assert.ok(s.faces.every((f) => f < 34), 'niente fiori e stagioni nei primi due livelli');
      assert.ok(pairsOracle(pos, s.faces, onOf(s)).length > 0, 'mai una partita già bloccata');
      const sol = solveOracle(pos, s.faces, onOf(s));
      assert.ok(sol, `livello ${level} (${s.layout}) seme ${seed}: nessuna soluzione trovata`);
      assert.equal(sol.length, pos.length / 2);
      const c = JSON.parse(JSON.stringify(s));
      for (const [a, b] of sol) { assert.equal(M.tap(c, a).type, 'select'); const r = M.tap(c, b); assert.equal(r.type, 'match'); }
      assert.ok(M.isWon(c) && M.progress(c) === 1);
    }
  }
});

test('il rimescolo lascia una partita risolvibile, con le stesse facce sulle stesse posizioni rimaste', () => {
  const rnd = lcg(31);
  for (const id of LAYOUT_IDS) {
    for (let k = 0; k < 6; k++) {
      const s = M.newGame(levelOf(id), 500 + k), pos = posOf(s);
      // qualche mossa a caso (anche cattiva) prima di rimescolare
      for (let m = 0; m < 4 + k * 3; m++) {
        const ps = pairsOracle(pos, s.faces, onOf(s));
        if (!ps.length) break;
        const [a, b] = ps[Math.floor(rnd() * ps.length)];
        M.tap(s, a); M.tap(s, b);
      }
      if (M.isWon(s)) continue;
      const before = s.faces.filter((_, i) => !s.gone[i]).sort((a, b) => a - b), gone = s.gone.slice(), prev = s.faces.slice();
      assert.equal(M.shuffle(s, HH.rng(k + 1)), true, `${id}: rimescolo riuscito`);
      assert.deepEqual(s.gone, gone);
      assert.deepEqual(s.faces.filter((_, i) => !s.gone[i]).sort((a, b) => a - b), before, 'stesse facce rimaste');
      assert.ok(solveOracle(pos, s.faces, onOf(s)), `${id}: dopo il rimescolo resta risolvibile`);
      assert.equal(s.shuffles, 1);
      // annulla del rimescolo: tornano le facce di prima
      assert.equal(M.undo(s).type, 'shuffle');
      assert.deepEqual(s.faces, prev);
    }
  }
});

test('rimescolo impossibile (una tessera proprio sopra l\'altra): false, la partita non cambia', () => {
  const s = M.newGame(8, 3), pos = posOf(s);
  const top = pos.findIndex((p) => p[2] === 4);
  const under = pos.findIndex((p) => p[2] === 3 && Math.abs(p[0] - pos[top][0]) < 2 && Math.abs(p[1] - pos[top][1]) < 2);
  s.gone = s.gone.map((_, i) => (i === top || i === under ? 0 : 1));
  s.faces[top] = 5; s.faces[under] = 5;
  assert.equal(freeOracle(pos, onOf(s), under), false);
  assert.ok(M.isStuck(s), 'bloccata: solo la tessera in cima è libera');
  const f = s.faces.slice();
  assert.equal(M.shuffle(s, HH.rng(1)), false);
  assert.deepEqual(s.faces, f);
  assert.equal(s.hist.length, 0);
});

/* ---------- mosse, annulla, suggerimento ---------- */
test('tap: bloccata, selezione, deselezione, cambio, coppia; annulla rimette la coppia', () => {
  const s = M.newGame(4, 77), pos = posOf(s);
  const on = onOf(s);
  const blocked = pos.findIndex((_, i) => !freeOracle(pos, on, i));
  assert.equal(M.tap(s, blocked).type, 'blocked');
  assert.equal(s.sel, -1);
  const [a, b] = pairsOracle(pos, s.faces, on)[0];
  assert.equal(M.tap(s, a).type, 'select');
  assert.equal(M.tap(s, a).type, 'deselect');
  M.tap(s, a);
  const other = pos.findIndex((_, i) => freeOracle(pos, on, i) && !same(s.faces[i], s.faces[a]));
  if (other >= 0) { assert.equal(M.tap(s, other).type, 'switch'); assert.equal(s.sel, other); M.tap(s, other); M.tap(s, a); }
  const r = M.tap(s, b);
  assert.equal(r.type, 'match');
  assert.ok(s.gone[a] && s.gone[b] && s.moves === 1);
  assert.equal(M.tap(s, a).type, 'invalid', 'una tessera tolta non si tocca');
  const u = M.undo(s);
  assert.deepEqual([u.type, u.a, u.b], ['pair', a, b]);
  assert.ok(!s.gone[a] && !s.gone[b] && s.undos === 1);
  assert.equal(M.undo(s), null);
});

test('suggerimento: una coppia libera che si abbina; partita bloccata riconosciuta', () => {
  for (const id of LAYOUT_IDS) {
    const s = M.newGame(levelOf(id), 4242), pos = posOf(s);
    const h = M.hint(s);
    assert.ok(h && h.pair.length === 2);
    const on = onOf(s);
    assert.ok(freeOracle(pos, on, h.pair[0]) && freeOracle(pos, on, h.pair[1]) && same(s.faces[h.pair[0]], s.faces[h.pair[1]]), id);
  }
  // facce rimesse in modo che nessuna tessera libera si abbini: bloccata secondo entrambi
  const s = M.newGame(1, 5), pos = posOf(s);
  const free = pos.map((_, i) => i).filter((i) => freeOracle(pos, onOf(s), i));
  free.forEach((i, k) => { s.faces[i] = k; });
  assert.equal(pairsOracle(pos, s.faces, onOf(s)).length, 0);
  assert.ok(M.isStuck(s));
  assert.equal(M.hint(s), null);
});

/* ---------- determinismo e ripresa ---------- */
test('determinismo: stesso seme → stessa partita, semi diversi → partite diverse', () => {
  for (const level of [1, 4, 8]) {
    assert.deepEqual(M.newGame(level, 1234), M.newGame(level, 1234));
    assert.notDeepEqual(M.newGame(level, 1234).faces, M.newGame(level, 1235).faces);
  }
});

test('ripresa da JSON identica: stato valido, stesse mosse → stesso risultato', () => {
  const s = M.newGame(6, 2024), pos = posOf(s);
  for (let m = 0; m < 10; m++) { const [a, b] = pairsOracle(pos, s.faces, onOf(s))[0]; M.tap(s, a); M.tap(s, b); }
  M.shuffle(s, HH.rng(9));
  const [x] = pairsOracle(pos, s.faces, onOf(s))[0];
  M.tap(s, x);
  const j = JSON.parse(JSON.stringify(s));
  assert.ok(M.validate(j));
  assert.deepEqual(j, s);
  assert.deepEqual(M.freeTiles(j), M.freeTiles(s));
  assert.equal(M.progress(j), M.progress(s));
  const sol = solveOracle(pos, j.faces, onOf(j));
  assert.ok(sol);
  M.tap(j, x); M.tap(s, x);                     // tolgo la selezione in entrambi
  for (const [a, b] of sol) { M.tap(j, a); M.tap(j, b); M.tap(s, a); M.tap(s, b); }
  assert.deepEqual(j, s);
  assert.ok(M.isWon(j));
  // salvataggi rotti
  assert.equal(M.validate(null), false);
  assert.equal(M.validate(Object.assign({}, j, { layout: 'nope' })), false);
  assert.equal(M.validate(Object.assign({}, j, { faces: j.faces.slice(1) })), false);
  assert.equal(M.validate(Object.assign({}, j, { faces: j.faces.map(() => 50) })), false);
  const odd = JSON.parse(JSON.stringify(s));
  odd.gone = odd.gone.map((_, i) => (i ? 1 : 0));
  assert.equal(M.validate(odd), false, 'una tessera sola di un gruppo: non si potrebbe finire');
});

test('stelle e tempo: 3 senza aiuti, meno con suggerimenti e rimescoli; tempo proporzionale alle tessere', () => {
  const s = M.newGame(3, 1);
  assert.equal(M.rate(s), 3);
  assert.equal(M.rate(Object.assign({}, s, { undos: 3 })), 3, 'pochi annulla non costano');
  assert.equal(M.rate(Object.assign({}, s, { hints: 1 })), 2);
  assert.equal(M.rate(Object.assign({}, s, { shuffles: 1, hints: 1 })), 2);
  assert.equal(M.rate(Object.assign({}, s, { shuffles: 2 })), 1);
  assert.ok(M.parTime(M.newGame(8, 1)) > M.parTime(M.newGame(1, 1)));
  assert.equal(M.progress(s), 0);
});

test('generazione rapida: media sotto i 10 ms anche per la tartaruga da 144', () => {
  for (const level of [1, 5, 8]) {
    const t = performance.now();
    for (let k = 0; k < 40; k++) M.newGame(level, k);
    const ms = (performance.now() - t) / 40;
    assert.ok(ms < 10 * SLOW, `livello ${level}: ${ms.toFixed(2)} ms`);
  }
});

/* ---------- temi delle tessere ---------- */
test('temi: Classico, Siciliano e le regioni hanno 42 disegni distinti, uno per ogni tipo di tessera, solo colori da token definiti', () => {
  const css = fs.readFileSync(path.join(root, 'src/games/mahjong.css'), 'utf8') + fs.readFileSync(path.join(root, 'src/themes/themes.css'), 'utf8');
  const defined = new Set([...css.matchAll(/(--(?:mj|th)-[\w-]+)\s*:/g)].map((m) => m[1]));
  const ids = Object.keys(HH.mahjongTiles.THEMES);
  assert.ok(ids.length >= 106, 'Classico + 20 regioni italiane + 85 russe');
  for (const id of ids) {
    const A = HH.mahjongArt[id];
    assert.ok(A && typeof A.face === 'function', id);
    const faces = Array.from({ length: 42 }, (_, f) => A.face(f));
    faces.forEach((svg, f) => {
      assert.ok(svg.length > 80, `${id} ${f}: disegno vuoto`);
      assert.doesNotMatch(svg, /#[0-9a-f]{3,8}\b|rgba?\(|undefined|NaN/i, `${id} ${f}: colore letterale o valore rotto`);
      for (const m of svg.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(defined.has(m[1]), `${id} ${f}: token ${m[1]} non definito`);
      assert.equal(typeof A.label(f), 'string');
    });
    assert.equal(new Set(faces).size, 42, `${id}: disegni non tutti diversi`);
    // i fiori (34–37) e le stagioni (38–41) hanno ognuno la stessa cornice del proprio gruppo
    const frame = (svg) => svg.slice(0, svg.indexOf('/>') + 2);
    assert.equal(new Set(faces.slice(34, 38).map(frame)).size, 1, `${id}: cornice dei fiori`);
    assert.equal(new Set(faces.slice(38, 42).map(frame)).size, 1, `${id}: cornice delle stagioni`);
    assert.notEqual(frame(faces[34]), frame(faces[38]));
  }
});

test('tema siciliano: tre semi da 9 carte (1–7, Cavallo, Re) e le spade al posto dei venti, con i valori nell\'angolo', () => {
  const A = HH.mahjongArt.sicily;
  const labels = Array.from({ length: 31 }, (_, f) => A.label(f));
  for (let s = 0; s < 3; s++) assert.deepEqual(labels.slice(s * 9, s * 9 + 9), ['1', '2', '3', '4', '5', '6', '7', '9', '10']);
  assert.deepEqual(labels.slice(27, 31), ['1', '8', '9', '10']);
});

/* ---------- temi condivisi (src/themes) ---------- */
test('temi condivisi: interfaccia comune { id, deck: { suits, ranks, draw }, icons, draw }, disegni distinti, file elencati per HH.loadTheme', () => {
  assert.equal(typeof HH.loadTheme, 'function');
  for (const [id, files] of Object.entries(HH.THEME_FILES)) {
    for (const f of files) assert.ok(fs.existsSync(path.join(root, f)), `${f} non esiste`);
    const t = HH.themes[id];
    assert.ok(t && t.id === id, `${id} registrato`);
    assert.ok(Array.isArray(t.icons) && t.icons.length > 0 && typeof t.draw === 'function');
    const icons = t.icons.map((k) => t.draw(k));
    icons.forEach((svg, k) => assert.ok(svg.length > 80, `${id}: icona ${t.icons[k]} vuota`));
    assert.equal(new Set(icons).size, icons.length, `${id}: icone doppie`);
    assert.equal(t.draw('nessuna'), '');
    const d = t.deck;
    assert.ok(d && Array.isArray(d.suits) && Array.isArray(d.ranks) && typeof d.draw === 'function', `${id}: mazzo`);
    const cards = d.suits.flatMap((su) => d.ranks.map((r) => d.draw(su, r)));
    assert.equal(new Set(cards).size, d.suits.length * d.ranks.length, `${id}: carte doppie`);
  }
  // il mazzo siciliano è completo: 4 semi × 10 carte (1–7, Fante, Cavallo, Re), riusabile da altri temi
  const sic = HH.decks.siciliane;
  assert.deepEqual(sic.suits, ['denari', 'coppe', 'bastoni', 'spade']);
  assert.deepEqual(sic.ranks, [1, 2, 3, 4, 5, 6, 7, 'fante', 'cavallo', 're']);
  assert.equal(HH.themes['it-sicilia'].deck, sic);
  // ogni tipo di tessera del Mahjong è una carta del mazzo o un'icona del tema
  for (const th of Object.keys(HH.mahjongTiles.THEMES)) {
    const t = HH.themes[HH.mahjongTiles.THEMES[th].theme];
    for (let f = 0; f < 42; f++) {
      const sp = HH.mahjongTiles.spec(th, f);
      if (sp.deck) assert.ok(t.deck.suits.includes(sp.deck[0]) && t.deck.ranks.includes(sp.deck[1]), `${th} ${f}`);
      else assert.ok(t.icons.includes(sp.icon), `${th} ${f}: ${sp.icon}`);
    }
  }
});
