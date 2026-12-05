// Hari Solitario: regole e risolvibilità verificate con ORACOLI scritti qui da capo (non usano solitario-logic.js):
// - Klondike a 40 carte: mosse legali ricalcolate (scala scendente con seme diverso, Re nelle colonne vuote, scale
//   scoperte, fondazioni dall'Asso al Re per seme, ritorno dalla fondazione, mazzo una carta alla volta e rigiro
//   infinito) e confrontate con quelle del gioco su migliaia di posizioni raggiunte a caso;
// - Piramide dell'11: coppie di carte libere che fanno 11 (con la carta in cima agli scarti), 3 giri di mazzo;
// - "solo partite risolvibili": per molti semi la soluzione del generatore si rigioca con le regole dell'oracolo fino
//   alla vittoria, e un SOLVER INDIPENDENTE (scritto qui, ricerca diversa: mosse vere del mazzo senza macro, o ricerca
//   esaustiva per la piramide) trova anch'esso una soluzione;
// - determinismo, ripresa da JSON, mosse automatiche sicure, progresso.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.mjs';

const HH = load('src/games/solitario-logic.js');
const S = HH.solitario;
const SLOW = process.env.CI ? 3 : 1;
const suit = (c) => Math.floor(c / 10), rank = (c) => (c % 10) + 1;
const copy = (x) => JSON.parse(JSON.stringify(x));
const mk = (m) => JSON.stringify([m.t, m.from ?? null, m.n ?? null, m.to ?? null, m.s ?? null, m.a === undefined ? null : Math.min(m.a, m.b), m.b === undefined ? null : Math.max(m.a, m.b)]);

/* ---------- oracolo Klondike ---------- */
// colonna: carte dal fondo; down = quante coperte in fondo
const onTop = (x, y) => rank(x) + 1 === rank(y) && suit(x) !== suit(y);
function kMoves(s) {
  const out = [];
  const okOn = (c, col) => (col.length ? onTop(c, col[col.length - 1]) : rank(c) === 10);
  const toFound = (c) => s.found[suit(c)] + 1 === rank(c);
  if (s.stock.length || s.waste.length) out.push({ t: 'draw' });
  if (s.waste.length) {
    const w = s.waste[s.waste.length - 1];
    if (toFound(w)) out.push({ t: 'f', from: -1 });
    s.cols.forEach((col, to) => { if (okOn(w, col)) out.push({ t: 'm', from: -1, n: 1, to }); });
  }
  s.cols.forEach((col, i) => {
    if (!col.length) return;
    if (toFound(col[col.length - 1])) out.push({ t: 'f', from: i });
    for (let n = 1; n <= col.length - s.down[i]; n++) {
      const run = col.slice(col.length - n);
      if (!run.every((c, k) => k === 0 || onTop(c, run[k - 1]))) break;
      s.cols.forEach((dst, to) => { if (to !== i && okOn(run[0], dst)) out.push({ t: 'm', from: i, n, to }); });
    }
  });
  for (let su = 0; su < 4; su++) if (s.found[su]) { const c = su * 10 + s.found[su] - 1; s.cols.forEach((dst, to) => { if (okOn(c, dst)) out.push({ t: 'fb', s: su, to }); }); }
  return out;
}
function kApply(s, m) {
  if (m.t === 'draw') { if (s.stock.length) s.waste.push(s.stock.pop()); else { s.stock = s.waste.reverse(); s.waste = []; } return; }
  let cards;
  if (m.t === 'fb') { cards = [m.s * 10 + s.found[m.s] - 1]; s.found[m.s]--; }
  else if (m.from < 0) cards = [s.waste.pop()];
  else cards = s.cols[m.from].splice(s.cols[m.from].length - (m.t === 'f' ? 1 : m.n));
  if (m.t === 'f') s.found[suit(cards[0])]++;
  else s.cols[m.to].push(...cards);
  if (m.t !== 'fb' && m.from >= 0 && s.down[m.from] && s.down[m.from] === s.cols[m.from].length) s.down[m.from]--;
}
const kWon = (s) => s.found.every((f) => f === 10);

/* ---------- oracolo Piramide ---------- */
const kids = (i) => { let r = 0; while ((r + 1) * (r + 2) / 2 <= i) r++; const k = i - r * (r + 1) / 2; return r === 6 ? [] : [(r + 1) * (r + 2) / 2 + k, (r + 1) * (r + 2) / 2 + k + 1]; };
const free = (s, i) => s.pyr[i] >= 0 && kids(i).every((j) => s.pyr[j] < 0);
function pMoves(s) {
  const out = [];
  if (s.stock.length || (s.pass < 3 && s.waste.length)) out.push({ t: 'draw' });
  const av = [];
  for (let i = 0; i < 28; i++) if (free(s, i)) av.push([i, s.pyr[i]]);
  if (s.waste.length) av.push([-1, s.waste[s.waste.length - 1]]);
  for (let x = 0; x < av.length; x++) for (let y = x + 1; y < av.length; y++) if (rank(av[x][1]) + rank(av[y][1]) === 11) out.push({ t: 'p', a: av[x][0], b: av[y][0] });
  return out;
}
function pApply(s, m) {
  if (m.t === 'draw') { if (s.stock.length) s.waste.push(s.stock.pop()); else { s.stock = s.waste.reverse(); s.waste = []; s.pass++; } return; }
  for (const i of [m.a, m.b].sort((a, b) => b - a)) { if (i < 0) s.waste.pop(); else s.pyr[i] = -1; }
}
const pWon = (s) => s.pyr.every((c) => c < 0);
const O = { klondike: [kMoves, kApply, kWon], piramide: [pMoves, pApply, pWon] };

// rigioca una lista di mosse con l'oracolo: ogni mossa deve essere legale per l'oracolo
function oracleReplay(s0, moves) {
  const [mv, ap, won] = O[s0.k], s = copy(s0);
  for (const m of moves) { assert.ok(mv(s).some((x) => mk(x) === mk(m)), `mossa illegale per l'oracolo: ${JSON.stringify(m)}`); ap(s, m); }
  return won(s);
}

/* ---------- solver indipendenti ---------- */
// Klondike: ricerca in profondità con le mosse vere (anche ogni singola 'draw', senza macro-mosse), figli ordinati per
// un punteggio (carte in fondazione, carte coperte rimaste), stati visti in un insieme; nessuna potatura delle mosse
function indepKlondike(s0, limit = 25000) {
  const keyOf = (s) => s.cols.map((c, i) => s.down[i] + c.join('.')).join('|') + s.found.join('') + s.stock.join('.') + '/' + s.waste.join('.');
  const score = (s) => s.found.reduce((a, b) => a + b, 0) * 3 - s.down.reduce((a, b) => a + b, 0) * 2;
  const seen = new Set();
  // pila di cornici { s, moves, i }: un solo stato per livello, i figli si costruiscono quando servono
  const frame = (s) => ({ s, moves: kMoves(s).map((m) => { const t = copy(s); kApply(t, m); return [score(t), m]; }).sort((a, b) => b[0] - a[0]).map((x) => x[1]), i: 0 });
  const stack = [frame(copy(s0))];
  seen.add(keyOf(s0));
  let nodes = 0;
  while (stack.length) {
    const f = stack[stack.length - 1];
    if (f.i >= f.moves.length) { stack.pop(); continue; }
    const t = copy(f.s);
    kApply(t, f.moves[f.i++]);
    if (kWon(t)) return true;
    const k = keyOf(t);
    if (seen.has(k)) continue;
    seen.add(k);
    if (++nodes > limit) return null;
    stack.push(frame(t));
  }
  return false;
}
// Piramide: ricerca esaustiva con memoria sullo stato completo (decide sempre)
function indepPyramid(s0) {
  const seen = new Set();
  const rec = (s) => {
    if (pWon(s)) return true;
    const k = s.pyr.map((c) => (c < 0 ? '-' : '+')).join('') + s.stock.join(',') + '/' + s.waste.join(',') + s.pass;
    if (seen.has(k)) return false;
    seen.add(k);
    for (const m of pMoves(s)) { const t = copy(s); pApply(t, m); if (rec(t)) return true; }
    return false;
  };
  return rec({ pyr: s0.pyr.slice(), stock: s0.stock.slice(), waste: s0.waste.slice(), pass: s0.pass });
}

/* ---------- test ---------- */
test('distribuzione: 7 colonne 1…7 con l\'ultima scoperta e 12 nel mazzo; piramide di 28 e 12 nel mazzo', () => {
  for (let i = 0; i < 50; i++) {
    const k = S.deal('klondike', S.rng(i));
    assert.deepEqual(k.cols.map((c) => c.length), [1, 2, 3, 4, 5, 6, 7]);
    assert.deepEqual(k.down, [0, 1, 2, 3, 4, 5, 6]);
    assert.equal(k.stock.length, 12);
    assert.equal(new Set([...k.cols.flat(), ...k.stock]).size, 40);
    const p = S.deal('piramide', S.rng(i));
    assert.equal(p.pyr.length, 28); assert.equal(p.stock.length, 12); assert.equal(p.pass, 1);
    assert.equal(new Set([...p.pyr, ...p.stock]).size, 40);
  }
});

test(`mosse legali = oracolo su posizioni casuali (Klondike e Piramide, ${400 * SLOW} partite)`, () => {
  for (let g = 0; g < 400 * SLOW; g++) {
    const variant = S.VARIANTS[g % 2], rnd = S.rng(9000 + g);
    const s = S.deal(variant, rnd);
    const [mv] = O[variant];
    for (let step = 0; step < 120; step++) {
      const mine = S.legal(s), ref = mv(s);
      assert.deepEqual(new Set(mine.map(mk)), new Set(ref.map(mk)), `partita ${g}, passo ${step}`);
      if (!mine.length) break;
      const oc = copy(s);
      const m = mine[Math.floor(rnd() * mine.length)];
      S.apply(s, m);
      O[variant][1](oc, m);
      for (const k of variant === 'klondike' ? ['cols', 'down', 'found', 'stock', 'waste'] : ['pyr', 'stock', 'waste', 'pass']) assert.deepEqual(s[k], oc[k], `stato diverso dopo ${JSON.stringify(m)}`);
      assert.ok(S.validate(s));
    }
  }
});

test(`solo partite risolvibili: la soluzione del generatore vince con le regole dell'oracolo (${150 * SLOW} semi per variante)`, () => {
  for (const variant of S.VARIANTS) {
    for (let seed = 1; seed <= 150 * SLOW; seed++) {
      const g = S.generate(variant, seed * 101);
      assert.ok(g && g.solution, `${variant} seme ${seed}: nessuna partita risolvibile`);
      assert.ok(oracleReplay(g.state, g.solution), `${variant} seme ${seed}: la soluzione non vince`);
      assert.ok(!S.isWon(g.state), 'mai già risolta');
    }
  }
});

test('solver indipendenti: confermano la risolvibilità delle partite generate', () => {
  let kOk = 0, kTot = 0, pOk = 0;
  for (let seed = 1; seed <= 20 * SLOW; seed++) {
    const p = S.generate('piramide', seed * 7);
    assert.equal(indepPyramid(p.state), true, `piramide seme ${seed}: il solver del test non la risolve`);
    pOk++;
    const k = S.generate('klondike', seed * 7);
    const r = indepKlondike(k.state);
    kTot++;
    assert.notEqual(r, false, `klondike seme ${seed}: il solver del test dice che è impossibile`);
    if (r) kOk++;
  }
  assert.ok(kOk >= kTot * 0.8, `klondike: il solver del test ne ha risolte ${kOk}/${kTot}`);
  assert.equal(pOk, 20 * SLOW);
  // e le partite che il generatore scarta (piramide, ricerca esaustiva): quando il solver del gioco dice "impossibile"
  // anche quello del test non trova soluzioni
  let checked = 0;
  for (let i = 0; i < 80 && checked < 12; i++) {
    const s = S.deal('piramide', S.rng(777 + i));
    const r = S.solve(s, 60000);
    if (r.ok) { assert.ok(oracleReplay(s, r.moves)); continue; }
    if (r.nodes > 60000) continue;
    assert.equal(indepPyramid(s), false, `piramide ${i}: il gioco dice impossibile, il test trova una soluzione`);
    checked++;
  }
  assert.ok(checked >= 5);
});

test('partite non garantite (opzione spenta): distribuzione qualsiasi, stessa per lo stesso seme', () => {
  const a = S.generate('klondike', 42, false), b = S.generate('klondike', 42, false);
  assert.deepEqual(a.state, b.state);
  assert.equal(a.solution, null);
  assert.deepEqual(S.generate('piramide', 5).state, S.generate('piramide', 5).state);
});

test('mosse automatiche: solo carte sicure in fondazione; suggerimento = prima mossa di una soluzione', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const g = S.generate('klondike', seed);
    const s = copy(g.state);
    // gioca metà soluzione, poi le automatiche
    g.solution.slice(0, Math.floor(g.solution.length / 2)).forEach((m) => S.apply(s, m));
    for (let a = S.auto(s); a; a = S.auto(s)) {
      const c = a.from < 0 ? s.waste[s.waste.length - 1] : s.cols[a.from][s.cols[a.from].length - 1];
      // sicura: nessuna carta di valore più basso di uno, di un altro seme, è ancora fuori dalle fondazioni
      if (rank(c) > 2) for (let su = 0; su < 4; su++) if (su !== suit(c)) assert.ok(s.found[su] >= rank(c) - 1);
      S.apply(s, a);
    }
    // dal punto raggiunto il solver trova ancora una soluzione (le mosse sicure non rovinano la partita)
    const r = S.solve(s, 200000);
    assert.ok(r.ok, `seme ${seed}: dopo le mosse automatiche non c'è più soluzione`);
    assert.ok(oracleReplay(s, r.moves));
    assert.ok(kMoves(s).some((m) => mk(m) === mk(r.moves[0])), 'il suggerimento è una mossa legale');
  }
});

test('ripresa: rigiocare le mosse dal JSON dà lo stesso stato; validate e progresso', () => {
  const g = S.generate('piramide', 3);
  const half = g.solution.slice(0, 10);
  const a = S.replay(JSON.parse(JSON.stringify(g.state)), half), b = S.replay(g.state, half);
  assert.deepEqual(a, b);
  assert.ok(S.validate(a));
  assert.ok(S.progress(a) > 0 && S.progress(a) < 1);
  assert.equal(S.replay(g.state, [{ t: 'p', a: 0, b: 1 }]), null, 'mossa illegale nella lista: rifiutata');
  const w = S.replay(g.state, g.solution);
  assert.ok(S.isWon(w)); assert.equal(S.progress(w), 1);
  assert.ok(!S.validate({ k: 'boh' }) && !S.validate(null));
  const bad = copy(g.state); bad.pyr[0] = bad.pyr[1];
  assert.ok(!S.validate(bad));
});
