// Oracolo di Hari Merenda, INDIPENDENTE dal codice di gioco: rilegge i dati del livello (la griglia) con regole
// riscritte qui da docs/games/munch.md (salita massima, spazio in altezza, porte, chiavi, interruttori, ascensori,
// ponti, cancello del boss) e risponde con una BFS sugli stati "casella + chiavi + interruttori + boss addormentato".
// Lo usano i test (completabilità, munizioni, posizioni senza uscita, segreti) e il bot (percorsi).

export const STEP = 0.3, PH = 0.7;
const FLOOR = { '.': 0, _: -0.25, '-': -0.5, ';': -0.75, ',': -1, '~': -0.25, 1: 0.25, 2: 0.5, 3: 0.75, 4: 1, 5: 1.25, 6: 1.5, 7: 1.75, 8: 2 };
const WALL = '#%&O';
const SWITCH = { '!': 1, '?': 2 };
const DOOR = { D: 'plain', R: 'red', B: 'blue', Y: 'yellow', G: 'gate', T: 'tag1', t: 'tag2', S: 'secret' };
const THING = '@bsuromfqgnaeh+Z*ckyCjJIKHNxviFEpl';
export const ANIMAL = { b: 'bunny', s: 'squirrel', u: 'bearcub', r: 'raccoon', o: 'owl', f: 'fox', m: 'mole', q: 'octopus', g: 'goat', n: 'penguin', a: 'panda', e: 'bee', h: 'hamster' };
// sazietà degli animali (normale) e valore in sazietà di ogni raccolta, come descritti nella documentazione
export const HUNGER = { bunny: 3, squirrel: 3, bearcub: 9, raccoon: 5, owl: 4, fox: 5, mole: 5, octopus: 6, goat: 7, penguin: 5, panda: 12, bee: 1, hamster: 4 };
export const BOSS_HUNGER = { bear: 45, cat: 55, frog: 62, whale: 72, hippo: 82, walrus: 92, tanuki: 102, dragon: 125 };
// unità raccolte → sazietà (bacche 1, caramelle 5 × 0,6, biscotti 0,45, miele 1,2, torte 4)
const FOODVAL = { berry: 1, candy: 3, cookie: 0.45, honey: 1.2, cake: 4 };
const PICKUP = { '*': ['berry', 10], c: ['candy', 8], k: ['cookie', 30], y: ['honey', 8], C: ['cake', 3] };
const LAUNCHER = { I: ['candy', 8, 1], K: ['cookie', 40, 2], H: ['honey', 10, 3], N: ['cake', 4, 4] };
const KEYBIT = { x: 1, v: 2, i: 4 };
const DIFFS = { easy: { hunger: 0.85, boss: 0.85, ammo: 1.25 }, normal: { hunger: 1, boss: 1, ammo: 1 }, hard: { hunger: 1.1, boss: 1.12, ammo: 1 } };

export function model(L) {
  const H = L.map.length, W = L.map[0].length, N = W * H;
  const cells = [];
  const things = [];
  let start = -1, exit = -1;
  const under = (y, x) => {
    const row = L.map[y];
    for (let k = x - 1; k >= 0; k--) { if (row[k] in FLOOR) return row[k]; if (!THING.includes(row[k])) break; }
    for (let k = x + 1; k < W; k++) { if (row[k] in FLOOR) return row[k]; if (!THING.includes(row[k])) break; }
    return '.';
  };
  for (let y = 0; y < H; y++) {
    if (L.map[y].length !== W) throw new Error(`riga ${y} lunga ${L.map[y].length}`);
    for (let x = 0; x < W; x++) {
      let ch = L.map[y][x];
      const i = y * W + x;
      if (THING.includes(ch)) { if (ch === '@') start = i; else things.push({ ch, i }); ch = under(y, x); }
      const c = { ch, kind: 'floor', f: 0, ceil: L.ceil || 1.5, sky: !!L.sky, secret: -1, arena: false };
      if (WALL.includes(ch)) c.kind = 'wall';
      else if (ch in SWITCH) { c.kind = 'switch'; c.tag = SWITCH[ch]; }
      else if (ch in FLOOR) c.f = FLOOR[ch];
      else if (ch === 'W') { c.kind = 'window'; }
      else if (ch === 'X') { c.kind = 'floor'; exit = i; }
      else if (ch in DOOR) { c.kind = 'door'; c.door = DOOR[ch]; }
      else if (L.lifts && L.lifts[ch]) { c.kind = 'lift'; [c.lo, c.hi] = L.lifts[ch]; c.f = c.lo; }
      else if (L.raise && L.raise[ch]) { c.kind = 'raise'; [c.from, c.to, c.tag] = L.raise[ch]; c.f = c.from; }
      else throw new Error(`carattere sconosciuto "${ch}" in ${x},${y}`);
      cells.push(c);
    }
  }
  let nsec = 0;
  for (const z of L.zones || []) {
    const sid = z.secret ? nsec++ : -1;
    for (let y = z.r[1]; y <= z.r[3]; y++) for (let x = z.r[0]; x <= z.r[2]; x++) {
      const c = cells[y * W + x];
      if (z.ceil != null) c.ceil = z.ceil;
      if (z.sky != null) c.sky = !!z.sky;
      if (sid >= 0) c.secret = sid;
      if (z.arena) c.arena = true;
    }
  }
  for (const c of cells) if (c.sky) c.ceil = Math.max(c.ceil, 4);
  // porte: pavimento come il vicino aperto più alto; aperte hanno sempre almeno 1 di spazio
  cells.forEach((c, i) => {
    if (c.kind !== 'door') return;
    let f = null;
    for (const j of nb(i, W, H)) { const d = cells[j]; if (d.kind === 'floor' || d.kind === 'raise' || d.kind === 'lift') f = f == null ? d.f : Math.max(f, d.f); }
    c.f = f == null ? 0 : f; c.ceil = c.f + 1;
  });
  return { W, H, N, cells, things, start, exit, nsec, boss: things.some((t) => t.ch === 'Z'), L };
}
export function nb(i, W, H) {
  const x = i % W, y = (i / W) | 0, o = [];
  if (x > 0) o.push(i - 1);
  if (x < W - 1) o.push(i + 1);
  if (y > 0) o.push(i - W);
  if (y < H - 1) o.push(i + W);
  return o;
}
// stato: bit 0..2 chiavi (rosso, blu, giallo), 3..4 interruttori (tag 1, 2), 5 boss addormentato
const floorIn = (c, st) => (c.kind === 'raise' ? (st & (c.tag === 1 ? 8 : 16) ? c.to : c.from) : c.f);
export function passable(Mo, a, b, st, live) {
  const A = Mo.cells[a], B = Mo.cells[b];
  if (B.kind === 'wall' || B.kind === 'switch' || B.kind === 'window') return false;
  if (B.kind === 'door') {
    const open = live && live.open && live.open(b);
    if (!open) {
      const need = { plain: 0, secret: 0, red: 1, blue: 2, yellow: 4, tag1: 8, tag2: 16, gate: 32 }[B.door];
      if (need && !(st & need)) return false;
    }
  }
  // un ascensore va su e giù da solo: lo si prende o lo si lascia a qualunque altezza fra basso e alto
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  let fb = B.kind === 'lift' ? B.lo : floorIn(B, st);
  const fa = A.kind === 'lift' ? cl(fb, A.lo, A.hi) : floorIn(A, st);
  if (B.kind === 'lift') fb = cl(fa, B.lo, B.hi);
  if (fb - fa > STEP + 1e-9) return false;
  const top = B.ceil;
  return top - Math.max(fb, fa) >= PH - 1e-9;
}

// BFS completa: nodi = casella × stato; ritorna i nodi raggiunti e gli archi (per la raggiungibilità all'indietro)
export function explore(Mo) {
  const S = 64, seen = new Uint8Array(Mo.N * S), q = [];
  const keyAt = new Map(), switchesNear = new Map();
  for (const t of Mo.things) if (t.ch in KEYBIT) keyAt.set(t.i, KEYBIT[t.ch]);
  Mo.cells.forEach((c, i) => {
    if (c.kind !== 'switch') return;
    for (const j of nb(i, Mo.W, Mo.H)) switchesNear.set(j, (switchesNear.get(j) || 0) | (c.tag === 1 ? 8 : 16));
  });
  const enter = (i, st) => {
    let s2 = st;
    if (keyAt.has(i)) s2 |= keyAt.get(i);
    if (switchesNear.has(i)) s2 |= switchesNear.get(i);
    if (Mo.cells[i].arena) s2 |= 32;
    return s2;
  };
  const st0 = enter(Mo.start, 0);
  const edges = [];
  seen[Mo.start * S + st0] = 1; q.push(Mo.start * S + st0);
  for (let h = 0; h < q.length; h++) {
    const node = q[h], i = (node / S) | 0, st = node % S;
    for (const j of nb(i, Mo.W, Mo.H)) {
      if (!passable(Mo, i, j, st)) continue;
      const n2 = j * S + enter(j, st);
      edges.push([node, n2]);
      if (!seen[n2]) { seen[n2] = 1; q.push(n2); }
    }
    // un interruttore accanto (anche senza entrare in un'altra casella) e la chiave della casella
    const s2 = enter(i, st);
    if (s2 !== st) { const n2 = i * S + s2; edges.push([node, n2]); if (!seen[n2]) { seen[n2] = 1; q.push(n2); } }
  }
  const cellsReached = new Set(q.map((n) => (n / S) | 0));
  return { S, nodes: q, edges, cellsReached, seen };
}

// verifica completa di un livello per una difficoltà → elenco dei problemi (vuoto = tutto bene) + numeri
export function verify(L, diff = 'normal') {
  const Mo = model(L), out = [], info = {};
  if (Mo.start < 0) return { problems: ['manca l\'inizio @'], info };
  if (Mo.exit < 0) out.push('manca l\'uscita X');
  const E = explore(Mo), S = E.S;
  const R = E.cellsReached;
  // cose su caselle raggiungibili e su pavimento
  for (const t of Mo.things) if (Mo.cells[t.i].kind !== 'floor') out.push(`cosa ${t.ch} non sul pavimento (${t.i % Mo.W},${(t.i / Mo.W) | 0})`);
  const goal = (n) => ((n / S) | 0) === Mo.exit && (!Mo.boss || n % S & 32);
  const goals = E.nodes.filter(goal);
  if (!goals.length) out.push('uscita non raggiungibile (con il boss addormentato)');
  for (const t of Mo.things) {
    if (t.ch in KEYBIT && !R.has(t.i)) out.push(`chiave ${t.ch} non raggiungibile`);
    if (!R.has(t.i) && t.ch !== 'Z') out.push(`cosa ${t.ch} in ${t.i % Mo.W},${(t.i / Mo.W) | 0} non raggiungibile`);
  }
  if (Mo.boss && !Mo.cells.some((c, i) => c.arena && R.has(i))) out.push('arena del boss non raggiungibile');
  const sec = new Set();
  Mo.cells.forEach((c, i) => { if (c.secret >= 0 && R.has(i)) sec.add(c.secret); });
  if (sec.size !== Mo.nsec) out.push(`segreti raggiungibili ${sec.size}/${Mo.nsec}`);
  // nessuna posizione senza uscita: da ogni nodo raggiunto si arriva ancora all'uscita
  const back = new Map();
  for (const [a, b] of E.edges) { if (!back.has(b)) back.set(b, []); back.get(b).push(a); }
  const ok = new Set(goals), q = [...goals];
  for (let h = 0; h < q.length; h++) for (const a of back.get(q[h]) || []) if (!ok.has(a)) { ok.add(a); q.push(a); }
  const stuck = E.nodes.filter((n) => !ok.has(n));
  if (stuck.length) {
    const c = (stuck[0] / S) | 0;
    out.push(`${stuck.length} posizioni senza uscita, per esempio ${c % Mo.W},${(c / Mo.W) | 0} (stato ${stuck[0] % S})`);
  }
  // munizioni: tutto il cibo raggiungibile (con il lanciatore che lo usa) basta con margine 1,3
  const D = DIFFS[diff];
  const has = [1, 0, 0, 0, 0];
  for (let w = 1; w < 5; w++) if ([1, 1, 2, 3, 4][w] < L.id) has[w] = 1;
  const ammo = { berry: 25, candy: has[1] ? 6 : 0, cookie: has[2] ? 40 : 0, honey: has[3] ? 6 : 0, cake: has[4] ? 2 : 0 };
  for (const t of Mo.things) {
    if (!R.has(t.i)) continue;
    if (PICKUP[t.ch]) ammo[PICKUP[t.ch][0]] += Math.round(PICKUP[t.ch][1] * D.ammo);
    if (LAUNCHER[t.ch]) { ammo[LAUNCHER[t.ch][0]] += LAUNCHER[t.ch][1]; has[LAUNCHER[t.ch][2]] = 1; }
  }
  const usable = { berry: 1, candy: has[1], cookie: has[2], honey: has[3], cake: has[4] };
  let food = 0;
  for (const k in ammo) if (usable[k]) food += ammo[k] * FOODVAL[k];
  let need = 0, n = 0;
  for (const t of Mo.things) {
    let kind = ANIMAL[t.ch];
    if (t.ch === '+') { if (diff !== 'hard') continue; kind = L.extra; }
    if (!kind) continue;
    if (diff === 'easy' && n++ % 3 === 2) continue;
    need += HUNGER[kind] * D.hunger * (kind === 'bee' ? 3 : 1);
  }
  if (Mo.boss) need += BOSS_HUNGER[L.boss] * D.boss;
  info.food = Math.round(food); info.need = Math.round(need); info.cells = R.size; info.nodes = E.nodes.length;
  if (food < need * 1.3) out.push(`cibo ${food.toFixed(0)} < 1,3 × fame ${need.toFixed(0)}`);
  return { problems: out, info, Mo };
}

// LARGHEZZA MINIMA DI PASSAGGIO (erosione della mappa): una casella è "larga" se lei e le sue 8 vicine sono aperte (non
// muri, interruttori o finestre), cioè ci passa un quadrato di 3 caselle. Con una BFS sugli stati come explore() ma
// contando le caselle strette di fila (run), tutto quello che serve (cose, chiavi, interruttori, arena, uscita) deve
// essere raggiungibile passando al massimo per maxRun caselle strette di fila: porte e brevi passaggi voluti sì,
// corridoi larghi 1 o 2 no. Le zone segrete sono escluse (i passaggi segreti possono essere stretti).
export function widthCheck(L, maxRun = 4) {
  const Mo = model(L), W = Mo.W, H = Mo.H;
  const open = (i) => { const k = Mo.cells[i].kind; return k !== 'wall' && k !== 'switch' && k !== 'window'; };
  const wide = new Uint8Array(Mo.N);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    let ok = true;
    for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) if (!open((y + dy) * W + x + dx)) { ok = false; break; }
    wide[y * W + x] = ok ? 1 : 0;
  }
  const free = (i) => wide[i] || Mo.cells[i].secret >= 0 || (Mo.cells[i].kind === 'door' && Mo.cells[i].door === 'secret');
  const keyAt = new Map(), swNear = new Map();
  for (const t of Mo.things) if (t.ch in KEYBIT) keyAt.set(t.i, KEYBIT[t.ch]);
  Mo.cells.forEach((c, i) => { if (c.kind === 'switch') for (const j of nb(i, W, H)) swNear.set(j, (swNear.get(j) || 0) | (c.tag === 1 ? 8 : 16)); });
  const enter = (i, st) => { let s2 = st; if (keyAt.has(i)) s2 |= keyAt.get(i); if (swNear.has(i)) s2 |= swNear.get(i); if (Mo.cells[i].arena) s2 |= 32; return s2; };
  const R1 = maxRun + 1, seen = new Uint8Array(Mo.N * 64 * R1), q = [];
  const code = (i, st, r) => (i * 64 + st) * R1 + r;
  const s0 = enter(Mo.start, 0), r0 = free(Mo.start) ? 0 : 1;
  seen[code(Mo.start, s0, r0)] = 1; q.push(code(Mo.start, s0, r0));
  const reached = new Set();
  for (let h = 0; h < q.length; h++) {
    const n = q[h], r = n % R1, st = ((n / R1) | 0) % 64, i = (n / R1 / 64) | 0;
    reached.add(i);
    for (const j of nb(i, W, H)) {
      if (!passable(Mo, i, j, st)) continue;
      const r2 = free(j) ? 0 : r + 1;
      if (r2 > maxRun) continue;
      const c2 = code(j, enter(j, st), r2);
      if (!seen[c2]) { seen[c2] = 1; q.push(c2); }
    }
    const s2 = enter(i, st);
    if (s2 !== st) { const c2 = code(i, s2, r); if (!seen[c2]) { seen[c2] = 1; q.push(c2); } }
  }
  const out = [];
  for (const t of Mo.things) if (!reached.has(t.i) && Mo.cells[t.i].secret < 0) out.push(`${t.ch} in ${t.i % W},${(t.i / W) | 0} raggiungibile solo da passaggi stretti`);
  if (Mo.exit >= 0 && !reached.has(Mo.exit)) out.push('uscita raggiungibile solo da passaggi stretti');
  Mo.cells.forEach((c, i) => { if (c.kind === 'switch' && !nb(i, W, H).some((j) => reached.has(j))) out.push(`interruttore in ${i % W},${(i / W) | 0} raggiungibile solo da passaggi stretti`); });
  // quota di pavimento "largo" fra le caselle raggiungibili (statistica)
  let fl = 0, wd = 0;
  reached.forEach((i) => { if (Mo.cells[i].kind === 'floor' || Mo.cells[i].kind === 'lift' || Mo.cells[i].kind === 'raise') { fl++; if (wide[i]) wd++; } });
  return { problems: out, wideShare: fl ? wd / fl : 0, wide };
}
