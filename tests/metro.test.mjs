// Unit test Hari Metro: ogni città giocabile fino alla prima fragolina dal bot (tests/_metro-bot.mjs, stesse azioni del
// giocatore) con più semi; determinismo e ripresa da JSON a metà partita; stazioni mai in acqua (oracolo geometrico
// sulle forme vere, non sulla griglia del gioco), nell'impronta, distanziate; distanze di instradamento uguali a una BFS
// scritta qui; passeggeri che non spariscono né si duplicano; ponti/gallerie consumati attraversando l'acqua (oracolo:
// intersezione segmento-fiume); premi della settimana; fine partita per affollamento; file delle città aggiornati.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, root } from './_load.mjs';
import { metroBot } from './_metro-bot.mjs';

const CITY_FILES = fs.readdirSync(path.join(root, 'src/games')).filter((f) => f.startsWith('metro-city-')).map((f) => 'src/games/' + f);
const HH = load('src/core/rng.js', 'src/games/metro-geo.js', 'src/games/metro-logic.js', ...CITY_FILES, 'src/i18n/locales.js');
const M = HH.metro, GEO = HH.metroGeo;
const bot = metroBot(HH);
const json = (x) => JSON.parse(JSON.stringify(x));

/* ---------- oracoli geometrici indipendenti dalla griglia ---------- */
function inPoly(p, x, y) {
  let c = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const [xi, yi, xj, yj] = [p[i], p[i + 1], p[j], p[j + 1]];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function distLine(p, x, y) {
  let best = Infinity;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const ax = p[i], ay = p[i + 1], dx = p[i + 2] - ax, dy = p[i + 3] - ay, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    best = Math.min(best, Math.hypot(ax + t * dx - x, ay + t * dy - y));
  }
  return best;
}
// il punto è in acqua? (fiumi e canali come linee larghe, mari e lagune come poligoni bucati dalle isole)
function wet(D, x, y) {
  for (const w of D.water) if (w.w && distLine(w.p, x, y) < w.w / 2) return true;
  const island = (D.land || []).some((l) => inPoly(l.p, x, y));
  return !island && D.water.some((w) => !w.w && inPoly(w.p, x, y));
}
const segX = (a, b, c, d) => {   // i segmenti ab e cd si incrociano?
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
};

test('elenco delle città: 20 città, 10 italiane (Ostia compresa) e 10 europee, dati e nomi tradotti per tutte', () => {
  assert.equal(GEO.CITIES.length, 20);
  assert.equal(GEO.CITIES.filter((c) => c.g === 'it').length, 10);
  assert.ok(GEO.city('ostia') && GEO.city('roma') && GEO.city('venezia') && GEO.city('parigi'));
  for (const c of GEO.CITIES) {
    const D = HH.metroCities[c.id];
    assert.ok(D && D.W > 0 && D.H > 0 && D.water.length && D.d.length >= 15, c.id);
    assert.ok(c.goals[0] < c.goals[1] && c.goals[1] < c.goals[2], c.id);
    for (const l of HH.LANGS) assert.ok(HH.LOCALES[l.code]['mt_c_' + c.id], `${l.code} mt_c_${c.id}`);
  }
  assert.ok(HH.metroCities.ostia.osm, 'Ostia ricavata dai dati OpenStreetMap');
});

test('sblocco: Roma, Ostia e Milano aperte; ogni città con una fragolina ne apre un\'altra', () => {
  assert.deepEqual(GEO.unlocked({}), ['roma', 'ostia', 'milano']);
  assert.equal(GEO.unlocked({ roma: 1 }).length, 4);
  assert.equal(GEO.unlocked({ roma: 3, ostia: 2 }).length, 5);
  assert.equal(GEO.unlocked(Object.fromEntries(GEO.CITIES.map((c) => [c.id, 1]))).length, 20);
});

test('ogni città: la prima fragolina raggiunta dal bot con 3 semi', () => {
  for (const c of GEO.CITIES) {
    for (let k = 1; k <= 3; k++) {
      const s = M.newGame(c.id, k * 1013 + c.id.length * 31);
      bot.play(s, 3000, c.goals[0]);
      assert.ok(s.score >= c.goals[0], `${c.id} seme ${k}: ${s.score} passeggeri, traguardo ${c.goals[0]}`);
      assert.equal(M.rate(s), 1);
    }
  }
});

test('stazioni: mai in acqua né su colline/parchi, dentro mappa e impronta, distanti tra loro (tutte le città, più semi)', () => {
  for (const c of GEO.CITIES) {
    const D = HH.metroCities[c.id];
    for (let k = 0; k < 4; k++) {
      const s = M.newGame(c.id, 77 + k * 9);
      // nessuna linea: la città cresce da sola (la partita può finire per affollamento, si allunga il timer)
      while (s.t < 900 && s.st.length < 60) { M.step(s, 300); s.st.forEach((o) => { o.tm = 0; }); if (s.choice) M.choose(s, 0); }
      assert.ok(s.st.length >= 20, `${c.id}: ${s.st.length} stazioni`);
      s.st.forEach((o, i) => {
        assert.ok(!wet(D, o.x, o.y), `${c.id} stazione ${i} in acqua (${o.x}, ${o.y})`);
        for (const h of D.hills || []) assert.ok(!inPoly(h.p, o.x, o.y), `${c.id} stazione ${i} su collina/parco`);
        assert.ok(o.x > 1 && o.y > 1 && o.x < D.W - 1 && o.y < D.H - 1, `${c.id} stazione ${i} sul bordo`);
        if (D.foot) assert.ok(inPoly(D.foot, o.x, o.y), `${c.id} stazione ${i} fuori città`);
        for (let j = 0; j < i; j++) assert.ok(Math.hypot(o.x - s.st[j].x, o.y - s.st[j].y) >= M.GAP - 1e-6, `${c.id} stazioni ${j} e ${i} troppo vicine`);
      });
      assert.deepEqual(s.st.slice(0, 3).map((o) => o.sh), [0, 1, 2], 'si parte da cerchio, triangolo e quadrato');
    }
  }
});

test('determinismo e ripresa: stessa partita dallo stesso seme, e da un salvataggio JSON a metà', () => {
  for (const city of ['roma', 'venezia', 'ostia']) {
    const a = M.newGame(city, 4242), b = M.newGame(city, 4242);
    bot.play(a, 300); bot.play(b, 300);
    assert.deepEqual(json(a), json(b), city);
    // a metà: si salva, si ricarica, si continua
    const c = M.newGame(city, 99);
    bot.play(c, 150);
    const saved = JSON.stringify(c);
    const d = M.restore(JSON.parse(saved));
    assert.ok(d, 'salvataggio valido');
    bot.play(c, 400); bot.play(d, 400);
    assert.deepEqual(json(c), json(d), `${city}: ripresa identica`);
  }
  assert.equal(M.restore({ v: 2 }), null);
  assert.equal(M.restore({ v: 1, city: 'atlantide', st: [], ln: [] }), null);
});

test('instradamento: distanze in fermate uguali a una BFS indipendente, anche dopo modifiche alle linee', () => {
  const R = HH.rng(5);
  for (const city of ['roma', 'milano', 'londra']) {
    const s = M.newGame(city, 31);
    while (s.st.length < 14) { M.step(s, 300); s.st.forEach((o) => { o.tm = 0; }); if (s.choice) M.choose(s, 0); }
    s.res.tk = 99;
    for (let round = 0; round < 25; round++) {
      // modifiche a caso con le azioni del giocatore
      const n = s.st.length, a = Math.floor(R() * n), b = Math.floor(R() * n), li = Math.floor(R() * 3), act = R();
      if (act < 0.3) M.newLine(s, a, b);
      else if (act < 0.6 && s.ln[li]) M.extend(s, li, R() < 0.5 ? 0 : 1, a);
      else if (act < 0.8 && s.ln[li]) M.insert(s, li, 0, a);
      else if (s.ln[li]) M.removeStation(s, li, s.ln[li].st[0]);
      // BFS dell'oracolo: grafo dalle linee (fermate consecutive, anello chiuso)
      const adj = Array.from({ length: n }, () => new Set());
      for (const L of s.ln) {
        if (!L || L.st.length < 2) continue;
        const st = L.loop ? L.st.concat(L.st[0]) : L.st;
        for (let i = 0; i + 1 < st.length; i++) { adj[st[i]].add(st[i + 1]); adj[st[i + 1]].add(st[i]); }
      }
      const d = M.dist(s);
      for (const sh of new Set(s.st.map((o) => o.sh))) {
        for (let from = 0; from < n; from++) {
          const seen = new Map([[from, 0]]), q = [from];
          let best = Infinity;
          while (q.length) { const x = q.shift(); if (s.st[x].sh === sh) { best = seen.get(x); break; } for (const y of adj[x]) if (!seen.has(y)) { seen.set(y, seen.get(x) + 1); q.push(y); } }
          assert.equal(d[sh][from], best, `${city} forma ${sh} da ${from}`);
        }
      }
      // treni sempre su un tratto valido della loro linea
      for (const t of s.tr) { const L = s.ln[t.l]; assert.ok(L && L.st[t.a] != null && L.st[t.b] != null && t.a !== t.b, 'treno su un tratto'); }
    }
  }
});

test('passeggeri: nessuno sparisce o si duplica (creati = in attesa + a bordo + arrivati), ognuno arriva a una stazione della sua forma', () => {
  const s = M.newGame('parigi', 12);
  const got = [];
  for (let k = 0; k < 400 && !s.over; k++) {
    bot.act(s);
    const ev = M.step(s, 30);
    for (const e of ev) if (e.k === 'got') got.push(e.id);
    const waiting = s.st.reduce((n, o) => n + o.w.length, 0), aboard = s.tr.reduce((n, t) => n + t.pax.length, 0);
    assert.equal(s.made, waiting + aboard + s.score, `t=${s.t.toFixed(0)}`);
    for (const o of s.st) assert.ok(!o.w.includes(o.sh), 'nessuno aspetta alla sua stazione');
  }
  assert.ok(s.score > 100 && got.length > 50);
});

test('ponti e gallerie: un tratto che attraversa il Tevere ne consuma uno (oracolo: incrocio segmento-fiume); senza, la linea non si fa', () => {
  const s = M.newGame('roma', 3);
  const D = HH.metroCities.roma, river = D.water[0].p;
  // due stazioni di prova sulle due rive del Tevere (Prati e Termini), una terza sulla stessa riva di Termini
  s.st.push({ x: 14.5, y: 12, sh: 0, w: [], tm: 0, hub: 0, nm: -1, born: 0 }, { x: 23, y: 14.4, sh: 1, w: [], tm: 0, hub: 0, nm: -1, born: 0 }, { x: 25, y: 18, sh: 2, w: [], tm: 0, hub: 0, nm: -1, born: 0 });
  const [a, b, c] = [s.st.length - 3, s.st.length - 2, s.st.length - 1];
  const crosses = (i, j) => { const p = M.segPath(s, i, j); let n = 0; for (let k = 0; k + 3 < p.length; k += 2) for (let r = 0; r + 3 < river.length; r += 2) if (segX([p[k], p[k + 1]], [p[k + 2], p[k + 3]], [river[r], river[r + 1]], [river[r + 2], river[r + 3]])) n++; return n; };
  assert.equal(crosses(a, b) % 2, 1, 'Prati–Termini attraversa il fiume');
  assert.equal(crosses(b, c), 0, 'Termini–San Giovanni no');
  s.res.tk = 1;
  assert.equal(M.newLine(s, b, c), '');
  assert.equal(M.tkUsed(s), 0);
  const li = s.ln.findIndex((L) => L && L.st.includes(b));
  assert.equal(M.extend(s, li, 0, a), '');
  assert.equal(M.tkUsed(s), 1);
  assert.equal(M.tkFree(s), 0);
  // un secondo attraversamento: niente ponti, rifiutato
  assert.equal(M.newLine(s, a, c), 'tk');
  // togliendo la stazione oltre il fiume il ponte torna libero
  assert.equal(M.removeStation(s, li, a), '');
  assert.equal(M.tkFree(s), 1);
  // Venezia: dalla terraferma a Murano si passa sulla laguna
  const v = M.newGame('venezia', 8);
  v.st.push({ x: 3, y: 3, sh: 0, w: [], tm: 0, hub: 0, nm: -1, born: 0 }, { x: 26.6, y: 8.6, sh: 1, w: [], tm: 0, hub: 0, nm: -1, born: 0 });
  assert.ok(M.segCost(v, v.st.length - 2, v.st.length - 1) >= 1, 'Mestre–Murano costa almeno un ponte');
});

test('linee: allunga, chiudi ad anello, inserisci, togli; i treni seguono', () => {
  const s = M.newGame('milano', 5);
  while (s.st.length < 8) { M.step(s, 300); s.st.forEach((o) => { o.tm = 0; }); }
  assert.equal(M.newLine(s, 0, 1), '');
  const li = s.ln.findIndex(Boolean);
  assert.equal(s.tr.length, 1, 'una locomotiva sulla linea nuova');
  assert.equal(M.extend(s, li, 1, 2), '');
  assert.equal(M.extend(s, li, 1, 2), 'dup');
  assert.equal(M.extend(s, li, 1, 0), '', 'tornando sul primo capo la linea si chiude');
  assert.equal(s.ln[li].loop, 1);
  assert.equal(M.insert(s, li, 2, 3), '', 'inserita nel tratto che chiude l\'anello');
  assert.deepEqual(s.ln[li].st, [0, 1, 2, 3]);
  M.step(s, 200);
  assert.equal(M.removeStation(s, li, 3), '');
  assert.equal(M.removeStation(s, li, 2), '');
  assert.equal(s.ln[li].loop, 0, 'meno di 3 stazioni: niente anello');
  assert.equal(M.removeStation(s, li, 1), '');
  assert.equal(s.ln[li], null, 'con una stazione sola la linea sparisce');
  assert.equal(s.tr.length, 0, 'la locomotiva torna libera');
  assert.equal(M.freeTrains(s), 3);
  // solo 3 linee all'inizio
  assert.equal(M.newLine(s, 0, 1), ''); assert.equal(M.newLine(s, 2, 3), ''); assert.equal(M.newLine(s, 4, 5), '');
  assert.equal(M.newLine(s, 6, 7), 'noline');
});

test('premi della settimana: domenica una locomotiva in regalo e due premi tra cui scegliere, con i loro effetti', () => {
  const effects = { line: (a, b) => b.res.lines === a.res.lines + 1, car: (a, b) => b.tr.reduce((n, t) => n + t.car, 0) + b.res.cars === a.tr.reduce((n, t) => n + t.car, 0) + a.res.cars + 1,
    tk: (a, b) => b.res.tk === a.res.tk + 2, hub: (a, b) => b.st.filter((o) => o.hub).length === a.st.filter((o) => o.hub).length + 1, train: (a, b) => b.res.trains === a.res.trains + 1 };
  const seen = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    const s = M.newGame('roma', seed);
    bot.play(s, M.WEEK - 1);
    const trains = s.res.trains;
    while (!s.choice && !s.over) { bot.act(s); M.step(s, 30); }
    if (s.over) continue;
    assert.equal(s.res.trains, trains + 1, 'locomotiva della domenica');
    assert.equal(s.choice.length, 2);
    assert.notEqual(s.choice[0], s.choice[1]);
    const t0 = s.t;
    M.step(s, 100);
    assert.equal(s.t, t0, 'la simulazione aspetta la scelta');
    const i = seed % 2, u = s.choice[i], before = json(s);
    assert.ok(M.choose(s, i));
    assert.ok(effects[u](before, s), `effetto di ${u}`);
    assert.equal(s.choice, null);
    seen.add(u);
  }
  assert.ok(seen.size >= 4, `premi visti: ${[...seen]}`);
});

test('fine partita: una stazione affollata troppo a lungo; vinta solo con la prima fragolina; finish dopo il traguardo', () => {
  const s = M.newGame('torino', 2);
  M.step(s, 30);
  for (let i = 0; i < M.CAP + 2; i++) s.st[0].w.push(1);
  const ev = [];
  for (let k = 0; k < Math.ceil(M.OVER / M.DT) + 10 && !s.over; k++) ev.push(...M.step(s, 1));
  assert.ok(s.over && s.end === 'crowd' && s.overSt === 0);
  assert.ok(ev.some((e) => e.k === 'warn') && ev.some((e) => e.k === 'over'));
  assert.equal(M.isWon(s), false, 'senza fragoline non è una vittoria');
  assert.deepEqual(M.step(s, 30), [], 'finita: niente si muove');
  assert.equal(M.newLine(s, 0, 1), 'over');
  // sotto il limite di attesa il timer scende
  const q = M.newGame('torino', 2);
  q.st[0].tm = 10;
  M.step(q, 30);
  assert.ok(q.st[0].tm < 10);
  // finire a piacere: solo dopo il primo traguardo
  const w = M.newGame('roma', 9);
  assert.equal(M.finish(w), false);
  bot.play(w, 3000, M.goals(w)[0]);
  // la folla con le fragoline già prese finisce la partita ma non è una vittoria (le fragoline restano nel punteggio)
  const c = JSON.parse(JSON.stringify(w)); c.over = true; c.end = 'crowd';
  assert.ok(M.rate(c) >= 1 && !M.isWon(c), 'troppa folla non è mai una vittoria');
  assert.ok(M.finish(w) && w.over && M.isWon(w) && M.rate(w) >= 1);
  assert.equal(M.progress(w), 1);
});

test('i file delle città sono aggiornati (tools/metro-cities.mjs) e Ostia porta l\'attribuzione OpenStreetMap', async () => {
  const { build } = await import('../tools/metro-cities.mjs');
  const out = build();
  assert.equal(Object.keys(out).length, 20);
  for (const [f, txt] of Object.entries(out)) assert.equal(fs.readFileSync(path.join(root, f), 'utf8'), txt, `${f} non aggiornato: node tools/metro-cities.mjs`);
  assert.match(out['src/games/metro-city-ostia.js'], /© OpenStreetMap contributors/);
});

test('treni sempre sul tracciato disegnato della loro linea (anche al ritorno e dopo le modifiche del bot)', () => {
  // oracolo: il disegno va nell'ordine della linea, prima in diagonale e poi dritto (piega a 45°)
  const drawn = (s, a, b) => {
    const A = s.st[a], B = s.st[b], dx = B.x - A.x, dy = B.y - A.y, m = Math.min(Math.abs(dx), Math.abs(dy));
    return [A.x, A.y, A.x + Math.sign(dx) * m, A.y + Math.sign(dy) * m, B.x, B.y];
  };
  for (const city of ['roma', 'londra', 'ostia']) {
    for (const seed of [3, 17]) {
      const s = M.newGame(city, seed);
      let checked = 0;
      for (let k = 0; k < 400 && !s.over; k++) {
        bot.act(s); M.step(s, 7);
        for (const t of s.tr) {
          const L = s.ln[t.l];
          if (!M.lineOk(L)) continue;
          const [x, y] = M.trainPos(s, t);
          const d = Math.min(...M.segs(L).map(([a, b]) => distLine(drawn(s, a, b), x, y)));
          assert.ok(d < 0.02, `${city}/${seed}: treno della linea ${t.l + 1} fuori linea di ${d.toFixed(2)}`);
          checked++;
        }
      }
      assert.ok(checked > 200);
    }
  }
});
