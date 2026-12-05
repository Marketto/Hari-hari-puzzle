// Bot di Hari Merenda: gioca davvero un livello con la simulazione della logica (stessi comandi del giocatore:
// muoversi, girarsi a velocità umana, lanciare, usare, cambiare lanciatore). Vede lo stato pubblico (posizioni,
// porte, chiavi, munizioni) ma i percorsi e la linea di vista li calcola da sé sul modello dell'oracolo.
import { model, nb, passable } from './_munch-oracle.mjs';

export function munchBot(HH) {
  const MU = HH.munch;
  const DT = MU.DT;
  const TURN = 5;                     // radianti al secondo, come un pollice veloce
  const cache = new Map();
  const modelOf = (L) => { if (!cache.has(L.id)) cache.set(L.id, prep(model(L))); return cache.get(L.id); };
  function prep(Mo) {
    Mo.dynCells = [];
    Mo.cells.forEach((c, i) => { if (c.kind === 'door' || c.kind === 'lift' || c.kind === 'raise') Mo.dynCells.push(i); });
    Mo.dynOf = new Map(Mo.dynCells.map((c, k) => [c, k]));
    Mo.swCells = [];
    Mo.cells.forEach((c, i) => { if (c.kind === 'switch') Mo.swCells.push(i); });
    return Mo;
  }
  const norm = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const cellOf = (Mo, x, y) => (y | 0) * Mo.W + (x | 0);

  function stateBits(s, Mo) {
    let st = 0;
    if (s.p.keys.includes('r')) st |= 1;
    if (s.p.keys.includes('u')) st |= 2;
    if (s.p.keys.includes('y')) st |= 4;
    Mo.swCells.forEach((c, k) => { if (s.sw[k]) st |= Mo.cells[c].tag === 1 ? 8 : 16; });
    if (s.exitOpen && s.boss >= 0) st |= 32;
    return st;
  }
  // linea di vista sul modello: muri e porte chiuse la fermano
  function sees(s, Mo, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.hypot(dx, dy) * 4);
    for (let k = 1; k < n; k++) {
      const i = cellOf(Mo, x0 + (dx * k) / n, y0 + (dy * k) / n), c = Mo.cells[i];
      if (!c || c.kind === 'wall' || c.kind === 'switch') return false;
      if (c.kind === 'door' && s.dyn[Mo.dynOf.get(i)] < 0.5) return false;
    }
    return true;
  }
  // BFS dalla casella di Hari fino al primo obiettivo → percorso di caselle
  function route(s, Mo, from, goals) {
    const st = stateBits(s, Mo);
    const live = { open: (b) => s.dyn[Mo.dynOf.get(b)] >= 0.75 };
    const prev = new Int32Array(Mo.N).fill(-2);
    const q = [from];
    prev[from] = -1;
    for (let h = 0; h < q.length; h++) {
      const c = q[h];
      if (goals.has(c) && c !== from) {
        const path = [c];
        let k = c;
        while (prev[k] >= 0) { k = prev[k]; path.push(k); }
        return path.reverse();
      }
      for (const n of nb(c, Mo.W, Mo.H)) {
        if (prev[n] !== -2) continue;
        // la porta segreta è un obiettivo: ci si arriva accanto
        if (goals.has(n) && Mo.cells[n].kind === 'door' && Mo.cells[n].door === 'secret' && s.dyn[Mo.dynOf.get(n)] === 0) { prev[n] = c; q.push(n); continue; }
        if (!passable(Mo, c, n, st, live)) continue;
        prev[n] = c; q.push(n);
      }
    }
    return null;
  }

  function goalsOf(s, Mo) {
    const g = new Map();   // casella → tipo
    const p = s.p;
    const food = MU.FOODS.reduce((a, f, w) => a + (p.has[w] ? p.ammo[f] : 0), 0);
    for (const it of s.items) {
      if (it.got) continue;
      const c = cellOf(Mo, it.x, it.y), k = it.k;
      if (MU.PICK[k]) { const a = MU.PICK[k][0]; if (p.ammo[a] + it.n <= MU.AMMO_MAX[a]) g.set(c, 'ammo'); }
      else if (k in MU.WPICK || k in MU.KEYCH) g.set(c, 'item');
      else if ((k === 'j' || k === 'J') && p.e < 80) g.set(c, 'heal');
      else if (k === 'E' && s.bossAwake && !(it.wait > 0) && food < 40) g.set(c, 'ammo');
      else if (k === 'F') g.set(c, 'item');
    }
    Mo.dynCells.forEach((c, k) => { const C = Mo.cells[c]; if (C.kind === 'door' && C.door === 'secret' && s.dyn[k] === 0) g.set(c, 'secret'); });
    Mo.swCells.forEach((c, k) => { if (!s.sw[k]) for (const n of nb(c, Mo.W, Mo.H)) if (Mo.cells[n].kind === 'floor') g.set(n, 'switch:' + c); });
    for (const m of s.mobs) if (m.st !== 'sleep' && m.st !== 'yawn' && !m.minion && (!m.boss || s.bossAwake)) g.set(cellOf(Mo, m.x, m.y), 'mob');
    if (s.boss >= 0 && !s.bossAwake) Mo.cells.forEach((c, i) => { if (c.arena) g.set(i, 'arena'); });
    if (s.exitOpen && Mo.exit >= 0) g.set(Mo.exit, 'exit');
    if (food < 12) { for (const [c, t] of g) if (t !== 'ammo' && t !== 'exit') g.delete(c); if (![...g.values()].includes('ammo')) return goalsOf2(s, Mo); }
    return g;
  }
  function goalsOf2(s, Mo) {
    const g = new Map();
    if (s.exitOpen && Mo.exit >= 0) g.set(Mo.exit, 'exit');
    for (const m of s.mobs) if (m.st !== 'sleep' && m.st !== 'yawn') g.set(cellOf(Mo, m.x, m.y), 'mob');
    return g;
  }

  function pickWeapon(s, m, d) {
    const p = s.p, ok = (w) => p.has[w] && p.ammo[MU.WEAPONS[w].ammo] > 0;
    const order = m.boss ? [4, 3, 2, 1, 0] : m.k === 'bee' ? [1, 2, 0, 3] : d < 4 ? [1, 2, 0, 3, 4] : [2, 0, 3, 1, 4];
    const fav = MU.WEAPONS.findIndex((w) => w.ammo === MU.favOf(m));
    if (fav >= 0 && ok(fav) && !m.boss && m.k !== 'bee') return fav;
    for (const w of order) if (ok(w)) return w;
    return p.w;
  }

  function think(s, mem) {
    const L = MU.levelData(s.level), Mo = modelOf(L), p = s.p;
    const inp = { mx: 0, my: 0, turn: 0, fire: false, use: false, weapon: -1 };
    const here = cellOf(Mo, p.x, p.y);
    const face = (a) => { const e = norm(a - p.a); inp.turn = Math.max(-TURN * DT, Math.min(TURN * DT, e)); return Math.abs(e); };
    // 1. un animale sveglio in vista: si gira e lancia (senza cibo no: si va a cercarlo, facendosi strada)
    let tgt = null, td = 1e9;
    const anyFood = MU.FOODS.some((f, w) => p.has[w] && p.ammo[f] > 0);
    for (const m of anyFood ? s.mobs : []) {
      if (!MU.targetable(m) || m.st === 'idle' && !m.boss) { if (!(m.st === 'idle' && Math.hypot(m.x - p.x, m.y - p.y) < 9)) continue; }
      if (!MU.targetable(m)) continue;
      if (m.boss && !s.bossAwake && m.st === 'idle') continue;
      const d = Math.hypot(m.x - p.x, m.y - p.y);
      if (d < 11 && d < td && sees(s, Mo, p.x, p.y, m.x, m.y)) { tgt = m; td = d; }
    }
    if (mem.wig > 0) {
      mem.wig--;
      inp.mx = (mem.wigDir || 1); inp.my = mem.wig > 20 ? -0.6 : 0.6;
      if (tgt) { face(Math.atan2(tgt.y - p.y, tgt.x - p.x)); inp.fire = true; }
      return inp;
    }
    if (tgt) {
      const a = Math.atan2(tgt.y - p.y, tgt.x - p.x), err = face(a);
      const w = pickWeapon(s, tgt, td);
      if (w !== p.w) inp.weapon = w;
      inp.fire = err < (td < 3 ? 0.18 : 0.09);
      const keep = tgt.boss ? 3.2 : tgt.k === 'panda' ? 1.6 : 1.9;
      if (td < keep) { inp.my = -1; inp.mx = Math.sin(s.t * 1.3) > 0 ? 0.6 : -0.6; }
      else if (td > 6) inp.my = 0.6;
      else inp.mx = Math.sin(s.t * 0.9 + mem.seed) * 0.5;
      track(s, mem, inp);
      return inp;
    }
    // 2. obiettivi: il più vicino a piedi
    if (!mem.path || s.tick >= mem.replan || mem.pathGoal == null) {
      const goals = goalsOf(s, Mo);
      mem.goals = goals;
      mem.path = route(s, Mo, here, goals);
      mem.pathGoal = mem.path ? goals.get(mem.path[mem.path.length - 1]) : null;
      mem.replan = s.tick + 20;
    }
    if (!mem.path) {
      // niente da fare: guardarsi intorno (gli animali arrivano)
      inp.turn = TURN * DT * 0.5;
      track(s, mem, inp);
      return inp;
    }
    // avanzamento sul percorso
    while (mem.path.length > 1 && mem.path[0] !== here && mem.path.indexOf(here) > 0) mem.path.shift();
    if (mem.path[0] === here && mem.path.length > 1) mem.path.shift();
    const next = mem.path[0], last = mem.path.length === 1;
    const gx = (next % Mo.W) + 0.5, gy = ((next / Mo.W) | 0) + 0.5;
    const kind = mem.pathGoal || '';
    if (kind.startsWith('switch:') && (here === next || (last && Math.hypot(gx - p.x, gy - p.y) < 0.35))) {
      const sw = +kind.slice(7), sx = (sw % Mo.W) + 0.5, sy = ((sw / Mo.W) | 0) + 0.5;
      const err = face(Math.atan2(sy - p.y, sx - p.x));
      if (err < 0.3) { inp.use = true; inp.my = 0.4; }
      mem.replan = Math.min(mem.replan, s.tick + 10);
      track(s, mem, inp);
      return inp;
    }
    if (kind === 'secret' && last) {
      const err = face(Math.atan2(gy - p.y, gx - p.x));
      if (err < 0.3) { inp.use = true; inp.my = 1; }
      track(s, mem, inp);
      return inp;
    }
    const err = face(Math.atan2(gy - p.y, gx - p.x));
    inp.my = err < 0.35 ? 1 : err < 1.2 ? 0.35 : 0;
    // correzione laterale: resta al centro della casella successiva
    track(s, mem, inp);
    return inp;
  }
  // bloccato da un pezzo? due passi di lato (a turno a destra e a sinistra)
  function track(s, mem, inp) {
    if (s.tick % 45 === 0) {
      const moved = mem.lx == null ? 1 : Math.hypot(s.p.x - mem.lx, s.p.y - mem.ly);
      if (moved < 0.12 && (Math.abs(inp.my) > 0.3 || Math.abs(inp.mx) > 0.3)) { mem.wig = 40; mem.wigDir = -(mem.wigDir || 1); mem.path = null; mem.stuck = (mem.stuck || 0) + 1; }
      mem.lx = s.p.x; mem.ly = s.p.y;
    }
  }

  // partita intera: ritorna gli eventi contati
  function play(s, maxT = 1200, seed = 1) {
    const mem = { seed };
    const count = {};
    while (!s.won && s.t < maxT) {
      const inp = think(s, mem);
      const ev = MU.step(s, DT, inp);
      for (const e of ev) count[e.type] = (count[e.type] || 0) + 1;
    }
    count.stuck = mem.stuck || 0;
    return count;
  }
  return { play, think, modelOf };
}
