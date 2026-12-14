// Unit test Hari Atlas: dati (195 paesi, bandiere, nomi e capitali in tutte le lingue, mappa), alternanza delle prove,
// curva di difficoltà, regole di quiz / abbinamenti / mappa, bot che risolvono ogni livello (oracoli scritti qui:
// leggono solo lo stato e rispondono come un giocatore), ripresa da JSON, velocità e colori solo da token.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, root } from './_load.mjs';
const SLOW = process.env.CI ? 3 : 1;

const HH = load('src/i18n/locales.js', 'src/games/atlas-data.js', 'src/games/atlas-map.js', 'src/games/atlas-flags.js', 'src/games/atlas-logic.js');
const A = HH.atlas, D = HH.atlasData, MP = HH.atlasMap, F = HH.atlasFlags;
const LEVELS = Array.from({ length: 30 }, (_, i) => i + 1);
const code = (i) => D.codes[i];

/* ---------- oracoli indipendenti ---------- */
// bandiere che si confondono (scritte qui, non lette dalla logica)
const TWINS = [['TD', 'RO'], ['ID', 'MC'], ['NL', 'LU'], ['ML', 'GN'], ['SN', 'ML']];
const twins = (codes) => TWINS.some(([a, b]) => codes.includes(a) && codes.includes(b));
// alcuni paesi e il loro continente di gioco
const CONT = { IT: 'eu', FR: 'eu', NO: 'eu', RU: 'eu', EG: 'af', KE: 'af', ZA: 'af', CN: 'as', JP: 'as', TR: 'as', US: 'na', MX: 'na', CU: 'na', BR: 'sa', AR: 'sa', AU: 'oc', FJ: 'oc' };
// bot: legge la domanda e risponde giusto; con wrong > 0 sbaglia a caso al massimo `wrong` volte
function solve(s, rnd, wrong = 0) {
  let guard = 0;
  while (!A.isSolved(s) && !A.isLost(s)) {
    assert.ok(guard++ < 500, 'il bot non finisce');
    const may = s.mistakes < wrong;
    if (s.q) {
      const q = s.q[s.at];
      const bad = q.opts.filter((o) => o !== q.a && !s.out.includes(o));
      if (may && bad.length && rnd() < 0.5) { assert.equal(A.answer(s, bad[0]).type, 'wrong'); continue; }
      assert.equal(A.answer(s, q.a).type, 'right');
    } else if (s.left) {
      const k = s.left.find((x) => !s.matched.includes(x));
      const other = s.right.find((x) => x !== k && !s.matched.includes(x));
      if (may && other !== undefined && rnd() < 0.5) {
        assert.equal(A.pick(s, 'L', k).type, 'select');
        assert.equal(A.pick(s, 'R', other).type, 'miss');
        continue;
      }
      assert.equal(A.pick(s, 'R', k).type, 'select');
      assert.equal(A.pick(s, 'L', k).type, 'match');
    } else {
      const t = s.targets[s.at];
      if (may && rnd() < 0.5) { assert.equal(A.tapMap(s, -1).type, 'miss'); continue; }
      assert.equal(A.tapMap(s, t).type, 'hit');
    }
  }
}

test('dati: 195 paesi con bandiera, nomi e capitali in tutte le lingue, mappa', () => {
  assert.equal(D.codes.length, 195);
  assert.equal(new Set(D.codes).size, 195);
  for (const c of ['IT', 'FR', 'US', 'CN', 'BR', 'AU', 'ZA', 'VA', 'PS']) assert.ok(D.codes.includes(c), c);
  for (const [c, k] of Object.entries(CONT)) assert.equal(D.cont[D.codes.indexOf(c)], k, c);
  const langs = HH._I18N_ROWS.map((r) => r[0]);
  for (const l of langs) {
    assert.ok(D.names[l] && D.names[l].length === 195, `nomi ${l}`);
    assert.ok(D.caps[l] && D.caps[l].length === 195, `capitali ${l}`);
  }
  D.names.en.forEach((n, i) => assert.ok(n && n !== code(i), `nome inglese di ${code(i)}`));
  assert.equal(D.names.it[D.codes.indexOf('DE')], 'Germania');
  assert.equal(D.caps.en[D.codes.indexOf('IT')], 'Rome');
  assert.equal(D.caps.it[D.codes.indexOf('FR')] || D.caps.en[D.codes.indexOf('FR')], 'Parigi');
  assert.equal(D.caps.en[D.codes.indexOf('GQ')], 'Malabo');
  // capitali contese escluse dal gioco
  for (const c of ['IL', 'PS', 'LK']) assert.equal(D.caps.en[D.codes.indexOf(c)], '', c);
  assert.equal(D.caps.en.filter(Boolean).length, 192);
  // bandiere: SVG 4:3 senza script e con id unici tra tutte le bandiere (stanno insieme nella stessa pagina)
  assert.equal(F.length, 195);
  const ids = new Set();
  F.forEach((svg, i) => {
    assert.match(svg, /^<svg[^>]*viewBox="0 0 640 480"/, code(i));
    assert.doesNotMatch(svg, /<script|on[a-z]+=|href="http/i, code(i));
    for (const [, id] of svg.matchAll(/\bid="([^"]+)"/g)) { assert.ok(!ids.has(id), `id doppio ${id}`); ids.add(id); }
  });
  // bandiere con figure piccole ingrandite da <use> (stelle di Cina e Nuova Zelanda): i numeri del disegno base
  // devono avere i decimali, altrimenti arrotondati all'intero le stelle si deformano o spariscono
  F.forEach((svg, i) => {
    const big = [...svg.matchAll(/(?:scale\(|matrix\()(-?[\d.]+)/g)].some((m) => Math.abs(+m[1]) >= 8);
    if (big) assert.match(svg.replace(/transform="[^"]*"/g, ''), /\d\.\d|[a-zA-Z\s,-]\.\d/, `${code(i)}: disegno arrotondato troppo`);
  });
  const cn = F[D.codes.indexOf('CN')];
  assert.match(cn, /d="M-\.6\.8 0-1 \.6\.8-1-\.3h2z"/, 'stella della Cina come nell\'originale');
  // mappa: un percorso per ogni paese tranne i più piccoli (meno di un punto alla scala della mappa), riquadri dentro il mondo
  assert.deepEqual(D.codes.filter((_, i) => !MP.paths[i]), ['MH', 'MV', 'NR', 'TV', 'VA']);
  assert.ok(MP.other.length >= 30, 'territori non in gioco disegnati in grigio');
  MP.boxes.forEach((b, i) => {
    if (!b) return;
    assert.ok(b[0] <= b[4] + 1 && b[4] <= b[2] + 1 && b[1] <= b[5] + 1 && b[5] <= b[3] + 1, `centro fuori dal riquadro: ${code(i)}`);
    assert.ok(b[0] >= -1 && b[2] <= MP.W + 1 && b[1] >= -1 && b[3] <= MP.H + 1, code(i));
  });
  for (const [k, v] of Object.entries(MP.views)) assert.ok(v[0] >= 0 && v[1] >= 0 && v[0] + v[2] <= MP.W + 1 && v[1] + v[3] <= MP.H + 1, k);
  // l'Italia sta in Europa, il Brasile in Sud America (centro del riquadro dentro la vista)
  const inside = (c, v) => { const b = MP.boxes[D.codes.indexOf(c)], w = MP.views[v]; return b[4] > w[0] && b[4] < w[0] + w[2] && b[5] > w[1] && b[5] < w[1] + w[3]; };
  assert.ok(inside('IT', 'eu') && inside('BR', 'sa') && inside('JP', 'as') && inside('KE', 'af') && inside('AU', 'oc') && inside('MX', 'na'));
  assert.ok(!inside('BR', 'eu'));
});

test('prove: ogni blocco di 5 livelli le ha tutte, mai due uguali di fila, si comincia con le bandiere', () => {
  const seq = Array.from({ length: 200 }, (_, i) => A.modeFor(i + 1));
  assert.ok(['quiz', 'pairs'].includes(seq[0]));
  for (let b = 0; b < 40; b++) assert.deepEqual(seq.slice(b * 5, b * 5 + 5).sort(), A.MODES.slice().sort(), `blocco ${b}`);
  for (let i = 1; i < seq.length; i++) assert.notEqual(seq[i], seq[i - 1], `livelli ${i} e ${i + 1}`);
  // "a caso": i blocchi non sono tutti nello stesso ordine
  assert.ok(new Set(Array.from({ length: 10 }, (_, b) => seq.slice(b * 5, b * 5 + 5).join())).size >= 5);
  // stessa prova a ogni ripetizione del livello
  for (const L of LEVELS) assert.equal(A.newGame(L, 1).mode, A.newGame(L, 999).mode);
});

test('difficoltà: gradini monotoni, paesi più noti all\'inizio, mappe di un continente nei primi livelli', () => {
  let prev = 0;
  for (let L = 1; L <= 40; L++) {
    const t = A.tierFor(L);
    const base = t.stage * 10;
    assert.ok(base >= prev, `livello ${L}`);
    prev = base;
    if (t.stage <= 4) assert.equal(t.view, 'cont', `livello ${L}: mappa di un continente`);
  }
  assert.ok(A.tierFor(1).n < A.tierFor(16).n && A.tierFor(1).opts < A.tierFor(16).opts && A.tierFor(1).pairs < A.tierFor(16).pairs);
  // livelli 1–6: solo paesi molto noti
  for (const L of [1, 2, 3, 4, 5, 6]) {
    for (let k = 0; k < 20; k++) {
      const s = A.newGame(L, L * 100 + k);
      const used = s.q ? s.q.map((q) => q.a) : s.left || s.targets;
      used.forEach((i) => assert.ok(D.tier[i] <= 1, `livello ${L}: ${code(i)} poco noto`));
    }
  }
  // dal livello 13 compare il mondo intero sulle mappe
  const worlds = [];
  for (let L = 13; L <= 60; L++) if (A.MAP_MODES.includes(A.modeFor(L))) worlds.push(A.newGame(L, L).view);
  assert.ok(worlds.includes('world') && worlds.some((v) => v !== 'world'));
});

test('quiz: una sola risposta giusta, risposte distinte, niente bandiere gemelle', () => {
  for (const L of LEVELS) {
    for (let k = 0; k < 15; k++) {
      const s = A.newGame(L, L * 37 + k);
      if (s.mode !== 'quiz') continue;
      const t = A.tierFor(L);
      assert.equal(s.q.length, t.n);
      assert.equal(new Set(s.q.map((q) => q.a)).size, s.q.length, 'domande ripetute');
      for (const q of s.q) {
        assert.equal(q.opts.length, t.opts);
        assert.equal(new Set(q.opts).size, q.opts.length);
        assert.equal(q.opts.filter((o) => o === q.a).length, 1);
        assert.ok(!twins(q.opts.map(code)), q.opts.map(code).join());
        assert.equal(new Set(q.opts.map((o) => D.names.en[o])).size, q.opts.length, 'nomi uguali');
        // risposte "vicine" (stesso continente) solo dal gradino 4
        if (!t.near) assert.ok(q.opts.filter((o) => o !== q.a).every((o) => D.cont[o] !== D.cont[q.a]), `livello ${L}: risposta dello stesso continente`);
      }
    }
  }
});

test('abbinamenti: stessi paesi a destra e a sinistra, niente gemelle, capitali presenti', () => {
  for (const L of LEVELS) {
    for (let k = 0; k < 15; k++) {
      const s = A.newGame(L, L * 53 + k);
      if (!s.left) continue;
      const t = A.tierFor(L);
      assert.equal(s.left.length, t.pairs);
      assert.deepEqual(s.left.slice().sort(), s.right.slice().sort());
      assert.equal(new Set(s.left).size, s.left.length);
      assert.ok(!twins(s.left.map(code)));
      if (s.mode === 'caps') {
        s.left.forEach((i) => assert.ok(D.caps.en[i], `${code(i)} senza capitale`));
        assert.equal(new Set(s.left.map((i) => D.caps.en[i])).size, s.left.length);
      }
      if (t.near) assert.equal(new Set(s.left.map((i) => D.cont[i])).size, 1, `livello ${L}: continenti misti`);
    }
  }
});

test('mappe: paesi da trovare nella vista, abbastanza grandi, del continente giusto', () => {
  for (const L of LEVELS) {
    for (let k = 0; k < 15; k++) {
      const s = A.newGame(L, L * 71 + k);
      if (!s.targets) continue;
      const t = A.tierFor(L), v = MP.views[s.view];
      assert.equal(s.targets.length, t.map);
      assert.equal(new Set(s.targets).size, s.targets.length);
      if (t.view === 'world') assert.equal(s.view, 'world');
      for (const i of s.targets) {
        const b = MP.boxes[i];
        assert.ok(b, `${code(i)} senza forma`);
        assert.ok(b[4] >= v[0] && b[4] <= v[0] + v[2] && b[5] >= v[1] && b[5] <= v[1] + v[3], `${code(i)} fuori dalla vista ${s.view}`);
        assert.ok(Math.max(b[2] - b[0], b[3] - b[1]) >= t.minFrac * v[2] - 1e-9 || Math.max(b[2] - b[0], b[3] - b[1]) >= 0.022 * v[2], `${code(i)} troppo piccolo`);
        if (s.view !== 'world') assert.equal(D.cont[i], s.view, `${code(i)} di un altro continente`);
        assert.ok(D.tier[i] <= t.maxTier);
      }
      if (s.mode === 'mapflag') assert.ok(!twins(s.targets.map(code)));
    }
  }
});

test('regole: errori, mosse non valide, 3 cuori', () => {
  // quiz
  let s = A.newGame(LEVELS.find((L) => A.modeFor(L) === 'quiz'), 5);
  const q = s.q[0], bad = q.opts.find((o) => o !== q.a);
  assert.equal(A.answer(s, bad).type, 'wrong');
  assert.equal(A.answer(s, bad).type, 'invalid', 'risposta già scartata');
  assert.equal(A.answer(s, -1).type, 'invalid');
  assert.equal(s.mistakes, 1);
  assert.equal(A.answer(s, q.a).type, 'right');
  assert.equal(s.at, 1);
  assert.deepEqual(s.out, []);
  // abbinamenti
  const Lp = LEVELS.find((L) => A.modeFor(L) === 'pairs');
  s = A.newGame(Lp, 3);
  const [a, b] = s.left;
  assert.equal(A.pick(s, 'L', a).type, 'select');
  assert.equal(A.pick(s, 'L', b).type, 'select', 'stesso lato: cambia selezione');
  assert.deepEqual(s.sel, { side: 'L', k: b });
  assert.deepEqual(A.pick(s, 'R', a), { type: 'miss', l: b, r: a, left: 2, lost: false });
  assert.equal(A.pick(s, 'R', a).type, 'select');
  assert.equal(A.pick(s, 'L', a).type, 'match');
  assert.equal(A.pick(s, 'L', a).type, 'invalid', 'coppia già fatta');
  assert.equal(s.mistakes, 1);
  // mappa: 3 cuori, al terzo errore la partita è persa e non si può più toccare
  const Lm = LEVELS.find((L) => A.modeFor(L) === 'map');
  s = A.newGame(Lm, 7);
  const t = s.targets[0], other = s.targets[1];
  assert.equal(A.LIVES, 3);
  assert.deepEqual(A.tapMap(s, -1), { type: 'miss', i: -1, t, left: 2, lost: false });
  assert.equal(A.tapMap(s, t).type, 'hit');
  assert.equal(A.tapMap(s, t).type, 'invalid', 'paese già trovato');
  assert.equal(A.tapMap(s, t).type, 'invalid');
  assert.equal(A.tapMap(s, s.targets[0]).type, 'invalid');
  assert.deepEqual(A.tapMap(s, -1), { type: 'miss', i: -1, t: other, left: 1, lost: false });
  assert.equal(A.isLost(s), false);
  const r = A.tapMap(s, s.targets[2]);
  assert.equal(r.type, 'miss');
  assert.equal(r.left, 0);
  assert.equal(r.lost, true);
  assert.equal(A.isLost(s), true);
  assert.equal(A.tapMap(s, other).type, 'invalid', 'senza cuori non si gioca più');
  assert.equal(A.isSolved(s), false);
  // anche quiz e abbinamenti si fermano a 3 errori
  const sq = A.newGame(LEVELS.find((L) => A.modeFor(L) === 'quiz'), 9);
  for (let k = 0; k < 3; k++) {
    const qq = sq.q[sq.at], wrongOpt = qq.opts.find((o) => o !== qq.a && !sq.out.includes(o));
    if (wrongOpt === undefined) { A.answer(sq, qq.a); k--; continue; }
    assert.equal(A.answer(sq, wrongOpt).lost, k === 2);
  }
  assert.ok(A.isLost(sq));
  assert.equal(A.answer(sq, sq.q[sq.at].a).type, 'invalid');
  const sp = A.newGame(LEVELS.find((L) => A.modeFor(L) === 'pairs'), 9);
  for (let k = 0; k < 3; k++) { A.pick(sp, 'L', sp.left[0]); assert.equal(A.pick(sp, 'R', sp.left[1]).lost, k === 2); }
  assert.equal(A.pick(sp, 'L', sp.left[0]).type, 'invalid');
});

test('bot: ogni livello si risolve; 3 fragoline senza errori, 2 con uno, 1 con due', () => {
  let rs = 1;
  const rnd = () => { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
  for (const L of LEVELS) {
    for (let k = 0; k < 6; k++) {
      const s = A.newGame(L, L * 1009 + k);
      assert.equal(A.isSolved(s), false, 'mai già risolto');
      assert.equal(A.progress(s), 0);
      solve(s, rnd);
      assert.equal(s.mistakes, 0);
      assert.equal(A.rate(s), 3);
      assert.equal(A.progress(s), 1);
      assert.equal(A.current(s), null);
      const s2 = A.newGame(L, L * 1009 + k);
      solve(s2, rnd, 2);
      assert.ok(A.isSolved(s2), 'con 2 errori si vince ancora');
      assert.equal(A.rate(s2), 3 - s2.mistakes);
      assert.ok(A.parTime(s2) > 0);
    }
  }
  const s = A.newGame(1, 1);
  [3, 2, 1].forEach((st, m) => { s.mistakes = m; assert.equal(A.rate(s), st); });
});

test('determinismo e ripresa da JSON', () => {
  for (const L of LEVELS) {
    const a = A.newGame(L, 4242), b = A.newGame(L, 4242);
    assert.deepEqual(a, b);
    const c = JSON.parse(JSON.stringify(a));
    assert.ok(A.validate(c), `livello ${L}`);
    if (c.q) { A.answer(c, c.q[0].a); assert.ok(A.validate(JSON.parse(JSON.stringify(c)))); }
  }
  assert.equal(A.validate(null), false);
  assert.equal(A.validate({ v: 1, mode: 'quiz', seed: 1, mistakes: 0, q: [] }), false);
  // salvataggio della 0.43.0 (errors, tries, shown): valido, si riparte con i cuori pieni
  const old = A.newGame(LEVELS.find((L) => A.modeFor(L) === 'map'), 3);
  Object.assign(old, { errors: 5, tries: 1, shown: [] }); delete old.mistakes;
  assert.ok(A.validate(old));
  assert.equal(old.mistakes, 0);
  assert.equal(old.errors, undefined);
  const s = A.newGame(LEVELS.find((L) => A.modeFor(L) === 'pairs'), 1);
  assert.equal(A.validate({ ...s, right: [...s.right.slice(1), 9999] }), false);
  const m = A.newGame(LEVELS.find((L) => A.modeFor(L) === 'map'), 1);
  assert.equal(A.validate({ ...m, view: 'mars' }), false);
  assert.equal(A.validate({ ...m, mode: 'boh' }), false);
});

test('generazione veloce (< 10 ms)', () => {
  for (const L of [1, 5, 9, 13, 17, 21, 25]) {
    const T = 100, t0 = performance.now();
    for (let k = 0; k < T; k++) A.newGame(L, k);
    const ms = (performance.now() - t0) / T;
    assert.ok(ms < 10 * SLOW, `livello ${L}: ${ms.toFixed(3)} ms`);
  }
});

test('stile: colori solo da token --at-* definiti, tinta della card in entrambi i temi, testi in tutte le lingue', () => {
  const css = fs.readFileSync(path.join(root, 'src/games/atlas.css'), 'utf8');
  const ui = fs.readFileSync(path.join(root, 'src/games/atlas-ui.js'), 'utf8');
  const rootBlock = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));
  assert.doesNotMatch(ui, /(fill|stroke|color|background)[=:]\s*"?#[0-9a-f]{3}/i, 'colore letterale nella UI');
  for (const [, tok] of ui.matchAll(/var\(--(at-[a-z0-9-]+)\)/g)) assert.ok(rootBlock.includes(`--${tok}:`), `token --${tok} non definito`);
  for (const [, tok] of css.matchAll(/var\(--(at-[a-z0-9-]+)\)/g)) assert.ok(rootBlock.includes(`--${tok}:`), `token --${tok} non definito`);
  // fuori da :root e dai temi niente colori esadecimali
  const rules = css.replace(/:root[^{]*\{[^}]*\}/g, '').replace(/@media \(prefers-color-scheme: dark\) \{\s*:root[^{]*\{[^}]*\}\s*\}/g, '');
  assert.doesNotMatch(rules, /#[0-9a-f]{3,6}\b/i);
  assert.equal((css.match(/--tint-atlas:/g) || []).length, 3);
  // ogni chiave at_* usata dalla UI esiste in tutte le lingue
  const keys = new Set([...ui.matchAll(/L\('(at_[a-z_]+)'\)/g)].map((m) => m[1]));
  ['eu', 'af', 'as', 'na', 'sa', 'oc', 'world'].forEach((c) => keys.add('at_c_' + c));
  for (const k of [...keys, 'r_atlas', 'tu_atlas_1', 'tu_atlas_2', 'tu_atlas_3', 'tu_atlas_4']) {
    for (const [l, o] of Object.entries(HH.LOCALES)) assert.ok(o[k], `${l}.${k}`);
  }
  for (const o of Object.values(HH.LOCALES)) assert.ok(o.at_wrong.includes('{c}'), 'segnaposto {c}');
});
