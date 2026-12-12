/* Hari Calcio Manager — carriera: stagioni, calendario, classifica, coppa, promozioni e retrocessioni, rosa, formazione,
 * allenamenti, mercato e bilancio (logica pura, deterministica con il seme, niente DOM; usa fm-gen.js e fm-match.js).
 *
 * Una stagione = 18 "giornate" (s.cal): 14 di campionato (8 squadre per divisione, andata e ritorno) e 4 turni di coppa
 * a eliminazione diretta tra tutte le 16 squadre (ottavi, quarti, semifinali, finale; pareggio = rigori). Alla fine
 * le ultime 2 della prima divisione scendono e le prime 2 della seconda salgono. Ogni giornata si gioca con play():
 * le partite delle altre squadre col motore senza disegno, la nostra col risultato che arriva dalla UI (Guarda o
 * Gioca) oppure simulata (Risultato immediato). Il bilancio è un registro (s.ledger) di movimenti con segno: la somma
 * dei movimenti della stagione è sempre uguale a cassa − cassa d'inizio stagione (s.cash − s.cash0).
 *
 * HH.fm: newCareer(seed, teamId) · play(s, mine?) · table(s, div) · fixture(s) · matchTeams(s) · nextSeason(s) ·
 * autoXI · setXI · swap · setTactic · setTrain · market · buy · sell · loanIn · loanOut · promote · rate · progress
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const Gn = HH.fmGen, M = HH.fmMatch;
  const { clamp, ovr } = Gn;
  const DAYS = 14, CUP = 4;
  // calendario: un turno di coppa ogni tre giornate di campionato
  const CAL = ['L0', 'L1', 'L2', 'C0', 'L3', 'L4', 'L5', 'C1', 'L6', 'L7', 'L8', 'C2', 'L9', 'L10', 'L11', 'C3', 'L12', 'L13'];
  const TRAIN = ['bal', 'att', 'def', 'fit', 'yth', 'rest'];
  const MENT = [-1, 0, 1], PRESS = [0, 1, 2];
  const SQUAD_MIN = 16, SQUAD_MAX = 26;

  // generatore casuale della carriera: stato intero dentro s (JSON)
  function rnd(s) { const r = Gn.step(s.rs); s.rs = r[1]; return r[0]; }
  const T = (s, id) => s.teams[id];
  const P = (s, id) => s.pl[id];
  const mine = (s) => s.teams[s.me];
  const available = (p) => p && !p.inj && !p.sus;

  /* ---------- calendario ---------- */
  // girone all'italiana (metodo del cerchio): andata, poi ritorno con le stesse coppie a campi invertiti
  function roundRobin(ids) {
    const n = ids.length, a = ids.slice(), days = [];
    for (let r = 0; r < n - 1; r++) {
      const day = [];
      for (let i = 0; i < n / 2; i++) {
        const x = a[i], y = a[n - 1 - i];
        // casa e fuori alternati (al più 3 di fila): la coppia col fisso cambia a ogni giornata, le altre per posizione
        day.push(i === 0 ? (r % 2 ? [x, y] : [y, x]) : (i % 2 ? [y, x] : [x, y]));
      }
      days.push(day);
      a.splice(1, 0, a.pop());   // il primo resta fermo, gli altri ruotano
    }
    return days.concat(days.map((d) => d.map(([h, w]) => [w, h])));
  }
  function shuffle(s, arr) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }
  function newCupDraw(s) {
    const ids = shuffle(s, s.teams.map((t) => t.id));
    const r0 = [];
    for (let i = 0; i < ids.length; i += 2) r0.push([ids[i], ids[i + 1]]);
    s.cup = { rounds: [r0], res: [] };
  }

  /* ---------- carriera ---------- */
  function newCareer(seed, teamId) {
    const w = Gn.world(seed >>> 0);
    const s = { v: 1, seed: seed >>> 0, rs: (seed ^ 0x9e3779b9) >>> 0, season: 1, me: teamId, slot: 0, phase: 'season', awarded: 0, moves: 0,
      teams: w.teams, pl: w.pl, next: w.next, free: w.free, divs: [[], []], fix: [[], []], res: [[], []], cup: null, cal: CAL.slice(),
      cash: 0, cash0: 0, ledger: [], train: 'bal', obj: null, news: [], last: null, live: null, hist: [], market: [], youth: [], trophies: [] };
    s.teams.forEach((t) => { delete t.ids; });
    // la rosa di ogni squadra si ricava dai giocatori (p.tm): una sola fonte di verità
    s.cash = Math.round(mine(s).rep * 14) * 5;
    startSeason(s);
    return s;
  }
  const squadOf = (s, tid) => Object.values(s.pl).filter((p) => p.tm === tid).sort((a, b) => a.id - b.id);
  function startSeason(s) {
    s.divs = [0, 1].map((d) => s.teams.filter((t) => t.div === d).map((t) => t.id).sort((a, b) => a - b));
    s.fix = s.divs.map((ids) => roundRobin(shuffle(s, ids.slice())));
    s.res = [[], []];
    newCupDraw(s);
    s.slot = 0; s.phase = 'season'; s.awarded = 0; s.live = null; s.last = null;
    s.cash0 = s.cash; s.ledger = [];
    s.teams.forEach((t) => autoXI(s, t.id));
    Object.values(s.pl).forEach((p) => { p.g = 0; p.ap = 0; p.yc = 0; });
    // vivaio: due giovani nuovi a inizio stagione
    for (let i = 0; i < 2; i++) { const p = Gn.youth(() => rnd(s), s.next++, mine(s).rep); p.tm = -2; s.pl[p.id] = p; s.youth.push(p.id); }
    while (s.youth.length > 4) delete s.pl[s.youth.shift()];
    s.obj = objective(s);
    refreshMarket(s);
    news(s, 'fm_n_season', { n: s.season });
  }
  function news(s, k, a) { s.news.push({ k, a: a || {}, slot: s.slot }); if (s.news.length > 12) s.news.shift(); }
  function money(s, kind, amount) {
    amount = Math.round(amount);
    if (!amount) return;
    s.cash += amount;
    s.ledger.push([s.slot, kind, amount]);
  }

  /* ---------- formazione ---------- */
  // forza di una squadra: media dei migliori 11 per ruolo
  function strength(s, tid) {
    const sq = squadOf(s, tid).filter(available);
    const best = (r, n) => sq.filter((p) => p.r === r).map((p) => ovr(p)).sort((a, b) => b - a).slice(0, n);
    const v = [...best(0, 1), ...best(1, 4), ...best(2, 4), ...best(3, 2)];
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
  }
  // i migliori disponibili per i posti del modulo (portiere primo), poi 7 riserve
  function autoXI(s, tid) {
    const t = T(s, tid), F = M.FORM[t.form];
    const roles = [0, ...F.map((f) => f[2])];
    const sq = squadOf(s, tid).filter(available);
    const used = new Set(), xi = [];
    // prima i ruoli giusti, poi chiunque (mai un portiere fuori dalla porta se c'è altro)
    roles.forEach((r, i) => {
      let c = sq.filter((p) => !used.has(p.id) && p.r === r).sort((a, b) => ovr(b, r) * (0.7 + p100(b)) - ovr(a, r) * (0.7 + p100(a)))[0];
      if (!c) c = sq.filter((p) => !used.has(p.id) && (r === 0 || p.r !== 0)).sort((a, b) => ovr(b, r) - ovr(a, r))[0];
      if (c) { used.add(c.id); xi[i] = c.id; } else xi[i] = null;
    });
    t.xi = xi;
    t.bench = sq.filter((p) => !used.has(p.id)).sort((a, b) => ovr(b) - ovr(a)).slice(0, 7).map((p) => p.id);
    // in panchina un portiere di riserva se c'è
    const gk = sq.find((p) => p.r === 0 && !used.has(p.id));
    if (gk && !t.bench.includes(gk.id)) t.bench[t.bench.length ? t.bench.length - 1 : 0] = gk.id;
  }
  const p100 = (p) => (p.fit / 100) * 0.3;
  // controllo della formazione scelta a mano: disponibili, nessun doppione, 11 + riserve
  function fixXI(s, tid) {
    const t = T(s, tid), seen = new Set();
    const ok = (id) => id != null && P(s, id) && P(s, id).tm === tid && available(P(s, id)) && !seen.has(id) && seen.add(id);
    let bad = t.xi.length !== 11;
    t.xi = t.xi.map((id) => { if (ok(id)) return id; bad = true; return null; });
    t.bench = (t.bench || []).filter(ok).slice(0, 7);
    if (bad || t.xi.some((x) => x == null)) {
      // riempie i buchi con i migliori rimasti del ruolo giusto
      const F = M.FORM[t.form], roles = [0, ...F.map((f) => f[2])];
      const free = squadOf(s, tid).filter((p) => available(p) && !seen.has(p.id));
      t.xi = roles.map((r, i) => {
        if (t.xi[i] != null) return t.xi[i];
        free.sort((a, b) => (b.r === r) - (a.r === r) || ovr(b, r) - ovr(a, r));
        const c = free.find((p) => r === 0 || p.r !== 0) || free[0];
        if (!c) return null;
        free.splice(free.indexOf(c), 1); seen.add(c.id);
        t.bench = t.bench.filter((x) => x !== c.id);
        return c.id;
      });
      return false;
    }
    return true;
  }
  // tocca un posto (0..10 titolari, 11.. riserve) e poi un giocatore: si scambiano
  function swap(s, a, b) {
    const t = mine(s);
    const get = (k) => (k < 11 ? t.xi[k] : t.bench[k - 11]);
    const put = (k, v) => { if (k < 11) t.xi[k] = v; else t.bench[k - 11] = v; };
    if (typeof b === 'number' && b >= 1000) {
      // b = 1000 + id di un giocatore fuori lista
      const id = b - 1000;
      if (!P(s, id) || P(s, id).tm !== s.me) return false;
      put(a, id);
    } else { const x = get(a); put(a, get(b)); put(b, x); }
    t.bench = t.bench.filter((x) => x != null);
    s.moves++;
    return true;
  }
  function setTactic(s, o) {
    const t = mine(s);
    if (o.form && M.FORM[o.form]) t.form = o.form;
    if (o.ment != null && MENT.includes(o.ment)) t.ment = o.ment;
    if (o.press != null && PRESS.includes(o.press)) t.press = o.press;
    s.moves++;
  }
  function setTrain(s, k) { if (TRAIN.includes(k)) { s.train = k; s.moves++; } }

  /* ---------- partite ---------- */
  function fixture(s) {
    if (s.phase !== 'season') return null;
    const c = s.cal[s.slot];
    if (c[0] === 'L') {
      const d = +c.slice(1);
      return { kind: 'L', n: d, list: s.fix[0][d].concat(s.fix[1][d]) };
    }
    const r = +c.slice(1);
    return { kind: 'C', n: r, list: (s.cup.rounds[r] || []).slice() };
  }
  function myMatch(s) {
    const f = fixture(s);
    return f ? f.list.find(([h, a]) => h === s.me || a === s.me) || null : null;
  }
  // squadra per il motore: titolari, riserve, tattica; il morale sposta un po' le abilità (±3)
  function engineTeam(s, tid, man) {
    const t = T(s, tid);
    if (tid === s.me) fixXI(s, tid); else autoXI(s, tid);
    const pp = (id) => {
      const p = P(s, id), k = Math.round((p.mor - 70) / 10);
      return { id: p.id, n: p.n, num: p.num, sp: p.sp, r: p.r, pac: p.pac + k, sho: p.sho + k, pas: p.pas + k, tck: p.tck + k, kee: p.kee + k, fit: p.fit };
    };
    return { id: tid, name: t.name, short: t.short, kit: t.kit, form: t.form, ment: t.ment, press: t.press, man: man ? 1 : 0,
      xi: t.xi.filter((x) => x != null).map(pp), bench: t.bench.map(pp) };
  }
  // la nostra partita della giornata: squadre per il motore, seme, lato (0 casa, 1 trasferta); kit di riserva se i colori si somigliano
  function matchTeams(s, man) {
    const f = myMatch(s);
    if (!f) return null;
    const [h, a] = f;
    const H = engineTeam(s, h, man && h === s.me), A = engineTeam(s, a, man && a === s.me);
    if (clash(H.kit, A.kit)) A.kit = Object.assign({}, A.kit.alt, { alt: A.kit });
    return { home: H, away: A, side: h === s.me ? 0 : 1, seed: matchSeed(s, h, a), kind: fixture(s).kind };
  }
  const clash = (a, b) => a.c1 === b.c1 || a.c1 === b.c2 && b.c1 === a.c2;
  const matchSeed = (s, h, a) => ((s.seed * 31 + s.season * 7919 + s.slot * 104729 + h * 131 + a * 17) >>> 0) || 1;
  function simulate(s, h, a) {
    const H = engineTeam(s, h, false), A = engineTeam(s, a, false);
    const m = M.create(H, A, { seed: matchSeed(s, h, a) });
    return M.run(m);
  }
  // rigori simulati per la coppa (risultato immediato e partite degli altri): tiri alternati, cinque a testa e poi a
  // oltranza, chiusi appena una squadra non può più essere raggiunta (stessa regola di HH.fmRules.soOver)
  function penalties(s, h, a) {
    const sk = (tid) => strength(s, tid);
    const p = [clamp(0.74 + (sk(h) - sk(a)) / 400, 0.6, 0.88), clamp(0.74 + (sk(a) - sk(h)) / 400, 0.6, 0.88)];
    const so = { g: [0, 0], n: [0, 0] };
    while (!HH.fmRules.soOver(so) && so.n[1] < 40) for (let t = 0; t < 2 && !HH.fmRules.soOver(so); t++) { so.n[t]++; if (rnd(s) < p[t]) so.g[t]++; }
    if (so.g[0] === so.g[1]) so.g[0]++;
    return so.g;
  }

  // gioca la giornata: mine = risultato della nostra partita (da M.result) o null per simularla
  function play(s, mineRes) {
    if (s.phase !== 'season') return null;
    const f = fixture(s), out = [];
    // squalifiche e acciacchi di PRIMA di questa giornata: si scontano adesso (quelli nuovi dalla prossima)
    const playing = new Set(f.list.flat());
    const served = Object.values(s.pl).filter((p) => playing.has(p.tm) && p.sus).map((p) => p.id);
    const healing = Object.values(s.pl).filter((p) => p.inj).map((p) => p.id);
    for (const [h, a] of f.list) {
      const ours = h === s.me || a === s.me;
      const r = ours && mineRes ? mineRes : simulate(s, h, a);
      apply(s, h, a, r, ours);
      const row = { h, a, hg: r.hg, ag: r.ag };
      if (f.kind === 'L') { row.d = f.n; s.res[T(s, h).div].push(row); }
      else {
        // rigori: quelli guardati o giocati (motore, r.pen) oppure simulati (risultato immediato e altre partite)
        if (r.hg === r.ag) row.pen = r.pen && r.pen[0] !== r.pen[1] ? r.pen.slice() : penalties(s, h, a);
        row.w = r.hg > r.ag || (row.pen && row.pen[0] > row.pen[1]) ? h : a;
        if (!s.cup.res[f.n]) s.cup.res[f.n] = [];
        s.cup.res[f.n].push(row);
      }
      if (ours) row.ours = 1;
      out.push(row);
    }
    if (f.kind === 'C') {
      const ws = s.cup.res[f.n].map((r) => r.w);
      if (ws.length > 1) { const nx = []; for (let i = 0; i < ws.length; i += 2) nx.push([ws[i], ws[i + 1]]); s.cup.rounds[f.n + 1] = nx; }
      else s.cup.winner = ws[0];
    }
    served.forEach((id) => { const p = P(s, id); if (p) p.sus = Math.max(0, p.sus - 1); });
    healing.forEach((id) => { const p = P(s, id); if (p && p.inj) { p.inj--; if (!p.inj) p.ik = ''; } });
    week(s, f, out);
    s.last = { kind: f.kind, n: f.n, rows: out };
    s.slot++;
    s.moves++;
    s.live = null;
    if (s.slot >= s.cal.length) endSeason(s);
    return out;
  }
  // effetti di una partita sui giocatori (gol, cartellini, acciacchi, stanchezza, morale) e sul bilancio
  function apply(s, h, a, r, ours) {
    const sides = [h, a];
    for (const e of r.log) {
      const p = e.id != null ? P(s, e.id) : null;
      if (!p) continue;
      if (e.k === 'goal') p.g++;
      else if (e.k === 'yel') { p.yc++; if (p.yc >= 3) { p.sus = 1; p.yc = 0; } }
      else if (e.k === 'red') { p.sus = 1; p.yc = 0; }
      else if (e.k === 'inj') { p.inj = e.w; p.ik = e.w === 1 ? 'cold' : 'ankle'; if (p.tm === s.me) news(s, 'fm_n_' + p.ik, { name: p.n }); }
    }
    for (const id in r.fit) { const p = P(s, id); if (p) { p.fit = clamp(r.fit[id], 20, 100); p.ap++; } }
    sides.forEach((tid, k) => {
      const gf = k ? r.ag : r.hg, ga = k ? r.hg : r.ag, d = gf > ga ? 6 : gf === ga ? 1 : -5;
      squadOf(s, tid).forEach((p) => { p.mor = clamp(p.mor + (r.fit[p.id] != null ? d : d > 0 ? 1 : -1), 30, 100); });
      if (tid !== s.me) return;
      if (k === 0) money(s, 'gate', attendance(s, h, a) * 0.02);
      if (gf > ga) money(s, 'prize', 20 + T(s, s.me).rep * 0.6);
    });
  }
  const attendance = (s, h, a) => Math.round(clamp(T(s, h).fans * (0.6 + 0.35 * (T(s, a).rep / 80)), 2000, 40000));
  // fine giornata: stipendi, sponsor, allenamento, recupero, acciacchi e squalifiche che passano, mercato nuovo
  function week(s, f, rows) {
    const t = mine(s), sq = squadOf(s, s.me);
    money(s, 'wage', -sq.reduce((x, p) => x + p.wage, 0));
    money(s, 'sponsor', 30 + t.rep * 2.4 + (t.div ? 0 : 60));
    if (f.kind === 'C') {
      const r = rows.find((x) => x.ours);
      if (r && r.w === s.me) money(s, 'prize', 60 * (f.n + 1));
    }
    const k = s.train;
    Object.values(s.pl).forEach((p) => {
      if (p.tm < 0) return;
      // chi ha giocato riposa, gli altri si allenano
      const rec = p.tm === s.me ? (k === 'rest' ? 36 : k === 'fit' ? 30 : 24) : 26;
      p.fit = clamp(p.fit + rec, 0, 100);
      if (p.tm === s.me && k !== 'rest') grow(s, p, k);
    });
    refreshMarket(s);
  }
  // crescita settimanale: i giovani lontani dal potenziale migliorano, sulle abilità dell'allenamento scelto
  function grow(s, p, k) {
    const room = p.pot - ovr(p);
    if (room <= 0 || p.age > 30) return;
    const chance = clamp(room / 40, 0.02, 0.4) * (k === 'yth' ? (p.age <= 21 ? 1.8 : 0.5) : 1) * (p.age <= 23 ? 1.3 : 0.8);
    if (rnd(s) >= chance) return;
    const keys = { bal: ['pac', 'sho', 'pas', 'tck'], att: ['sho', 'pas'], def: ['tck', 'pac'], fit: ['pac'], yth: ['pac', 'sho', 'pas', 'tck'] }[k];
    const sk = p.r === 0 ? 'kee' : keys[Math.floor(rnd(s) * keys.length)];
    p[sk] = Math.min(99, p[sk] + 1);
    p.val = Gn.value(p);
  }

  /* ---------- classifica ---------- */
  // punti 3/1/0, poi differenza reti, gol fatti, scontri diretti (punti), infine nome
  function table(s, div) {
    const rows = {};
    s.divs[div].forEach((id) => { rows[id] = { id, pl: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }; });
    for (const r of s.res[div]) {
      const H = rows[r.h], A = rows[r.a];
      if (!H || !A) continue;
      H.pl++; A.pl++; H.gf += r.hg; H.ga += r.ag; A.gf += r.ag; A.ga += r.hg;
      if (r.hg > r.ag) { H.w++; A.l++; H.pts += 3; } else if (r.hg < r.ag) { A.w++; H.l++; A.pts += 3; } else { H.d++; A.d++; H.pts++; A.pts++; }
    }
    const h2h = (a, b) => {
      let x = 0;
      for (const r of s.res[div]) {
        if (r.h === a && r.a === b) x += r.hg > r.ag ? 3 : r.hg === r.ag ? 1 : 0;
        if (r.a === a && r.h === b) x += r.ag > r.hg ? 3 : r.hg === r.ag ? 1 : 0;
      }
      return x;
    };
    return Object.values(rows).sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || h2h(b.id, a.id) - h2h(a.id, b.id) || T(s, a.id).name.localeCompare(T(s, b.id).name));
  }
  const position = (s, tid) => table(s, T(s, tid).div).findIndex((r) => r.id === tid) + 1;

  /* ---------- obiettivi e fine stagione ---------- */
  function objective(s) {
    const t = mine(s);
    const ranks = s.divs[t.div].map((id) => [id, strength(s, id)]).sort((a, b) => b[1] - a[1]);
    const r = ranks.findIndex(([id]) => id === s.me) + 1;
    if (t.div === 0) return r <= 2 ? { k: 'title', pos: 1 } : r <= 5 ? { k: 'top', pos: 4 } : { k: 'safe', pos: 6 };
    return r <= 3 ? { k: 'promo', pos: 2 } : r <= 6 ? { k: 'top', pos: 4 } : { k: 'mid', pos: 7 };
  }
  function endSeason(s) {
    const t1 = table(s, 0), t2 = table(s, 1);
    const pos = position(s, s.me), div = mine(s).div;
    const down = t1.slice(-2).map((r) => r.id), up = t2.slice(0, 2).map((r) => r.id);
    // premi di fine stagione per la posizione
    money(s, 'prize', (div === 0 ? 900 : 350) * (9 - pos) / 8);
    if (s.cup.winner === s.me) money(s, 'prize', 500);
    const champ = t1[0].id, champ2 = t2[0].id;
    const res = { season: s.season, div, pos, champ, champ2, cup: s.cup.winner, up, down, obj: s.obj, stars: 0 };
    if (champ === s.me || champ2 === s.me) s.trophies.push({ k: div ? 'league2' : 'league', season: s.season });
    if (s.cup.winner === s.me) s.trophies.push({ k: 'cup', season: s.season });
    res.stars = rate(s, res);
    s.hist.push(res);
    s.phase = 'over';
    news(s, 'fm_n_over', { pos });
  }
  // passaggio alla stagione dopo: promozioni, età, crescita e declino, ritiri, prestiti che tornano, mercato
  function nextSeason(s) {
    if (s.phase !== 'over') return;
    const h = s.hist[s.hist.length - 1];
    h.down.forEach((id) => { T(s, id).div = 1; });
    h.up.forEach((id) => { T(s, id).div = 0; });
    Object.values(s.pl).forEach((p) => {
      if (p.loan >= 0) { p.tm = p.loan; p.loan = -1; }
    });
    Object.values(s.pl).forEach((p) => {
      if (p.tm === -2) return;
      p.age++;
      const o = ovr(p);
      if (p.age <= 24 && p.pot > o) bump(s, p, Math.min(p.pot - o, 1 + Math.floor(rnd(s) * 4)));
      else if (p.age >= 31) bump(s, p, -(1 + Math.floor(rnd(s) * (p.age - 29))));
      p.fit = 100; p.mor = 70; p.inj = 0; p.ik = ''; p.sus = 0;
      p.val = Gn.value(p); p.wage = Gn.wage(p);
    });
    // ritiri (dai 34 anni) e rose ricostruite per le squadre del computer
    Object.values(s.pl).forEach((p) => { if (p.tm >= 0 && p.age >= 34 + Math.floor(rnd(s) * 3)) { retire(s, p); } });
    s.teams.forEach((t) => {
      const sq = squadOf(s, t.id);
      const need = (r, n) => { while (squadOf(s, t.id).filter((p) => p.r === r).length < n) addNew(s, t.id, r, t.id === s.me ? t.rep - 10 : t.rep); };
      need(0, 2); need(1, 5); need(2, 5); need(3, 3);
      if (t.id !== s.me) {
        // le squadre del computer si rinforzano un po' (o calano) secondo la divisione
        t.rep = Math.round(clamp(t.rep + (t.div === 0 ? 1 : -1) + (rnd(s) - 0.5) * 4, 40, 85));
      } else t.rep = Math.round(clamp(sq.reduce((a, p) => a + ovr(p), 0) / Math.max(1, sq.length) + 4, 40, 90));
    });
    s.season++;
    startSeason(s);
  }
  function bump(s, p, n) {
    const keys = p.r === 0 ? ['kee', 'kee', 'pac'] : ['pac', 'sho', 'pas', 'tck'];
    for (let i = 0; i < Math.abs(n); i++) { const k = keys[Math.floor(rnd(s) * keys.length)]; p[k] = clamp(p[k] + Math.sign(n), 10, 99); }
  }
  function retire(s, p) {
    const t = p.tm;
    p.tm = -3;
    delete s.pl[p.id];
    if (t === s.me) news(s, 'fm_n_retire', { name: p.n });
  }
  function addNew(s, tid, r, level) {
    const p = Gn.player(() => rnd(s), s.next++, r, level, 18 + Math.floor(rnd(s) * 6));
    p.tm = tid; p.num = freeNum(s, tid);
    s.pl[p.id] = p;
    return p;
  }
  function freeNum(s, tid) {
    const used = new Set(squadOf(s, tid).map((p) => p.num));
    for (let n = 2; n < 100; n++) if (!used.has(n)) return n;
    return 99;
  }

  /* ---------- mercato ---------- */
  // 8 giocatori in vendita: dalle altre squadre (non i titolari più forti) e svincolati
  function refreshMarket(s) {
    const others = Object.values(s.pl).filter((p) => p.tm >= 0 && p.tm !== s.me && p.loan < 0 && !T(s, p.tm).xi.slice(0, 6).includes(p.id));
    // tre presi tra i più bravi (costano di più) e tre a caso, più gli svincolati
    const good = others.slice().sort((a, b) => ovr(b) - ovr(a) || a.id - b.id).slice(0, 30).map((p) => p.id);
    const top3 = shuffle(s, good).slice(0, 3);
    const rest = shuffle(s, others.map((p) => p.id).filter((id) => !top3.includes(id))).slice(0, 3);
    const list = [...top3, ...rest, ...s.free.filter((id) => s.pl[id]).slice(0, 3)];
    s.market = list;
  }
  const price = (s, p) => (p.tm === -1 ? Math.round(p.val * 0.3) : Math.round(p.val * 1.15));
  const loanFee = (p) => Math.max(5, Math.round(p.val * 0.15));
  function canAdd(s) { return squadOf(s, s.me).length < SQUAD_MAX; }
  function canDrop(s, p) { return squadOf(s, s.me).length > SQUAD_MIN && !(p.r === 0 && squadOf(s, s.me).filter((q) => q.r === 0).length <= 1); }
  function buy(s, id) {
    const p = P(s, id), cost = p ? price(s, p) : 0;
    if (!p || p.tm === s.me || !s.market.includes(id) || s.cash < cost || !canAdd(s)) return false;
    const from = p.tm;
    money(s, 'buy', -cost);
    p.tm = s.me; p.num = freeNum(s, s.me); p.mor = 80;
    s.free = s.free.filter((x) => x !== id);
    s.market = s.market.filter((x) => x !== id);
    if (from >= 0 && squadOf(s, from).length < SQUAD_MIN) addNew(s, from, p.r, T(s, from).rep - 6);
    news(s, 'fm_n_buy', { name: p.n });
    s.moves++;
    return true;
  }
  // vendita: la compra la squadra del computer con meno giocatori di quel ruolo
  function sell(s, id) {
    const p = P(s, id);
    if (!p || p.tm !== s.me || p.loan >= 0 || !canDrop(s, p)) return false;
    const to = s.teams.filter((t) => t.id !== s.me).sort((a, b) => squadOf(s, a.id).length - squadOf(s, b.id).length || a.id - b.id)[0];
    money(s, 'sell', Math.round(p.val * 0.9));
    p.tm = to.id; p.num = freeNum(s, to.id);
    dropFromXI(s, id);
    news(s, 'fm_n_sell', { name: p.n });
    s.moves++;
    return true;
  }
  // prestito in entrata (paghi una quota, torna a casa a fine stagione) e in uscita (incassi la quota)
  function loanIn(s, id) {
    const p = P(s, id), fee = p ? loanFee(p) : 0;
    if (!p || p.tm < 0 || p.tm === s.me || !s.market.includes(id) || s.cash < fee || !canAdd(s)) return false;
    money(s, 'loan', -fee);
    p.loan = p.tm; p.tm = s.me; p.num = freeNum(s, s.me);
    s.market = s.market.filter((x) => x !== id);
    s.moves++;
    return true;
  }
  function loanOut(s, id) {
    const p = P(s, id);
    if (!p || p.tm !== s.me || p.loan >= 0 || !canDrop(s, p) || p.age > 23) return false;
    const to = s.teams.filter((t) => t.id !== s.me && t.div === 1).sort((a, b) => squadOf(s, a.id).length - squadOf(s, b.id).length || a.id - b.id)[0];
    money(s, 'loan', Math.round(loanFee(p) * 0.6));
    p.loan = s.me; p.tm = to.id;
    dropFromXI(s, id);
    s.moves++;
    return true;
  }
  // giovane del vivaio promosso in prima squadra (gratis) o lasciato andare
  function promote(s, id) {
    const p = P(s, id);
    if (!p || p.tm !== -2 || !canAdd(s)) return false;
    p.tm = s.me; p.num = freeNum(s, s.me);
    s.youth = s.youth.filter((x) => x !== id);
    s.moves++;
    return true;
  }
  function release(s, id) {
    const p = P(s, id);
    if (!p || p.tm !== -2) return false;
    delete s.pl[id];
    s.youth = s.youth.filter((x) => x !== id);
    s.moves++;
    return true;
  }
  function dropFromXI(s, id) {
    const t = mine(s);
    t.xi = t.xi.map((x) => (x === id ? null : x));
    t.bench = t.bench.filter((x) => x !== id);
    fixXI(s, s.me);
  }

  /* ---------- fragoline, progresso ---------- */
  // 1 = stagione finita; 2 = obiettivo raggiunto; 3 = obiettivo superato di 2 posti o un trofeo
  function rate(s, h) {
    // a stagione in corso: le fragoline che si avrebbero finendo adesso (classifica di oggi)
    if (!h && s.phase === 'season' && !s.res[0].length) return 1;
    if (!h && s.phase === 'season') h = { pos: position(s, s.me), obj: s.obj, cup: s.cup.winner, champ: -1, champ2: -1 };
    h = h || s.hist[s.hist.length - 1];
    if (!h) return 1;
    const trophy = h.champ === s.me || h.champ2 === s.me || h.cup === s.me;
    if (trophy || h.pos <= Math.max(1, h.obj.pos - 2) && h.pos <= h.obj.pos) return 3;
    return h.pos <= h.obj.pos ? 2 : 1;
  }
  const progress = (s) => (!s ? 0 : s.phase === 'over' ? 1 : clamp(s.slot / s.cal.length, 0, 0.99));
  const isOver = (s) => !!s && s.phase === 'over';
  // controllo di un salvataggio
  const okSaved = (s) => !!s && s.v === 1 && Array.isArray(s.teams) && s.teams.length === 16 && s.pl && Array.isArray(s.cal) && s.teams[s.me] != null;

  HH.fm = { CAL, DAYS, CUP, TRAIN, MENT, PRESS, SQUAD_MIN, SQUAD_MAX, roundRobin, newCareer, startSeason, nextSeason, play, fixture, myMatch, matchTeams,
    engineTeam, simulate, penalties, table, position, strength, autoXI, fixXI, swap, setTactic, setTrain, squadOf, available, objective, refreshMarket,
    price, loanFee, buy, sell, loanIn, loanOut, promote, release, rate, progress, isOver, okSaved, attendance, mine };
})(typeof globalThis !== 'undefined' ? globalThis : window);
