/* Hari Calcio Manager — generazione con seme di squadre, maglie e calciatori-animali (logica pura, niente DOM).
 * Tutto dipende solo dal seme: stessa partita su ogni telefono e nei test. I nomi (club e giocatori) sono inventati e
 * non si traducono; le città sono vere, i club no. Le maglie sono indici della tavolozza di token --fm-k0..--fm-k11
 * (la UI li trasforma in colori) più un motivo (tinta unita, strisce, cerchi, metà, fascia, quadri): due squadre non si
 * distinguono mai solo per il colore.
 *
 * HH.fmGen.rng(seed) · HH.fmGen.world(seed) → { teams, pl, next } · HH.fmGen.player(rnd, id, role, level, age)
 * HH.fmGen.ovr(p) valore complessivo per il ruolo · HH.fmGen.value(p) · HH.fmGen.wage(p)
 */
(function (G) {
  const HH = (G.HH = G.HH || {});

  // mulberry32: stato intero salvabile in JSON (step(s) → [valore, stato nuovo]) e funzione comoda per i generatori
  function step(a) {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return [((t ^ (t >>> 14)) >>> 0) / 4294967296, a];
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => { const r = step(a); a = r[1]; return r[0]; };
  }
  const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // quasi gaussiana (somma di tre uniformi) centrata in 0, deviazione ~ sd
  const gauss = (rnd, sd) => (rnd() + rnd() + rnd() - 1.5) * sd * 2;

  // specie dei calciatori: il disegno (orecchie, muso) sta in fm-pitch.js; i colori sono token --fm-sp-<specie>
  const SPECIES = ['hedgehog', 'bunny', 'fox', 'panda', 'cat', 'bear', 'raccoon', 'frog', 'penguin', 'koala', 'hamster', 'dog', 'tiger', 'sheep', 'owl', 'mouse'];
  const ROLES = ['GK', 'DF', 'MF', 'FW'];
  // club inventati (nome, sigla di 3 lettere per tabellone e radar) e città vere
  const CLUBS = [
    ['Ricci Rossi', 'RIC'], ['Panda United', 'PAN'], ['Volpi Volanti', 'VOL'], ['Conigli FC', 'CON'], ['Gattini Blu', 'GAT'], ['Orsetti Dorati', 'ORS'],
    ['Rane Ranger', 'RAN'], ['Pinguini Pazzi', 'PIN'], ['Koala Club', 'KOA'], ['Criceti Sprint', 'CRI'], ['Lupetti Lilla', 'LUP'], ['Tigrotti', 'TIG'],
    ['Pecorelle FC', 'PEC'], ['Gufi Notturni', 'GUF'], ['Topini Turbo', 'TOP'], ['Procioni Ribelli', 'PRO'], ['Bassotti Bianchi', 'BAS'], ['Scoiattoli', 'SCO'],
    ['Fragoline FC', 'FRA'], ['Mochi Athletic', 'MOC'], ['Cuccioli City', 'CUC'], ['Nuvolette FC', 'NUV'], ['Biscotti Sporting', 'BIS'], ['Stelline Real', 'STE'],
  ];
  const CITIES = ['Roma', 'Milano', 'Napoli', 'Torino', 'Palermo', 'Genova', 'Bologna', 'Firenze', 'Bari', 'Venezia', 'Verona', 'Trieste',
    'Cagliari', 'Ostia', 'Pisa', 'Lecce', 'Parma', 'Siena', 'Perugia', 'Ancona', 'Catania', 'Padova', 'Bergamo', 'Salerno'];
  const FIRST = ['Pip', 'Momo', 'Kiki', 'Lulu', 'Bibo', 'Tito', 'Nina', 'Coco', 'Fifi', 'Rolo', 'Mochi', 'Tofu', 'Pepe', 'Ziggy', 'Lolo', 'Bubu',
    'Dodo', 'Mimi', 'Nana', 'Popo', 'Ruru', 'Sasa', 'Toto', 'Yuki', 'Zuzu', 'Kiwi', 'Mango', 'Gigi', 'Bobo', 'Tata', 'Fufu', 'Nemo', 'Oreo', 'Pino',
    'Rino', 'Lilo', 'Bella', 'Dudu', 'Ciro', 'Gaga', 'Hana', 'Jojo', 'Kuma', 'Lino', 'Miko', 'Nori', 'Ozzy', 'Puck', 'Remi', 'Suki', 'Teo', 'Uli', 'Vivi'];
  const SYL_A = ['Bara', 'Cori', 'Fusi', 'Gnoc', 'Lapi', 'Merli', 'Nocci', 'Pasti', 'Rotti', 'Sbuffi', 'Tondi', 'Zuc', 'Brio', 'Ciuffi', 'Fiocchi', 'Mirti',
    'Panni', 'Pruni', 'Soffi', 'Zampi', 'Bigo', 'Crumi', 'Dolci', 'Frulli', 'Gambi', 'Mieli', 'Pinoli', 'Ricci', 'Tazzi', 'Velli'];
  const SYL_B = ['ni', 'ello', 'etti', 'ozzi', 'ini', 'otto', 'berg', 'son', 'ez', 'ov', 'nho', 'ski', 'ard', 'ley', 'oni', 'aki', 'sen', 'ic'];
  // motivi delle maglie: 0 tinta unita, 1 strisce verticali, 2 cerchi, 3 metà, 4 fascia diagonale, 5 quadri
  const PATTERNS = 6, KCOL = 12;

  /* ---------- valori del giocatore ---------- */
  // pesi delle abilità per ruolo: [velocità, tiro, passaggio, contrasto, parata]
  const W = [[0.1, 0, 0.1, 0, 0.8], [0.25, 0.05, 0.2, 0.5, 0], [0.25, 0.2, 0.4, 0.15, 0], [0.35, 0.45, 0.15, 0.05, 0]];
  function ovr(p, role) {
    const w = W[role == null ? p.r : role];
    return Math.round(p.pac * w[0] + p.sho * w[1] + p.pas * w[2] + p.tck * w[3] + p.kee * w[4]);
  }
  // valore di mercato (in ghiande) e stipendio settimanale: crescono in fretta con la bravura, i giovani valgono di più
  function value(p) {
    const o = ovr(p), ageK = p.age <= 21 ? 1.35 : p.age <= 25 ? 1.15 : p.age <= 29 ? 1 : p.age <= 32 ? 0.7 : 0.4;
    const potK = 1 + Math.max(0, p.pot - o) / 60;
    return Math.max(5, Math.round((Math.pow(Math.max(20, o) - 15, 2.2) / 90) * ageK * potK) * 5);
  }
  const wage = (p) => Math.max(2, Math.round(Math.pow(Math.max(20, ovr(p)) - 15, 1.9) / 120));

  // nuovo giocatore: ruolo (0..3), livello medio della squadra, età (o casuale)
  function player(rnd, id, role, level, age) {
    const base = clamp(level + gauss(rnd, 6), 25, 92);
    const sk = (k) => Math.round(clamp(base * k + gauss(rnd, 5), 10, 99));
    // abilità: quelle del ruolo intorno al livello, le altre più basse
    const p = {
      id, n: `${pick(rnd, FIRST)} ${pick(rnd, SYL_A)}${pick(rnd, SYL_B)}`, sp: pick(rnd, SPECIES), r: role,
      pac: sk(role === 0 ? 0.75 : role === 3 ? 1.05 : 0.98), sho: sk(role === 3 ? 1.08 : role === 2 ? 0.9 : role === 1 ? 0.62 : 0.3),
      pas: sk(role === 2 ? 1.08 : role === 1 ? 0.88 : role === 3 ? 0.85 : 0.6), tck: sk(role === 1 ? 1.08 : role === 2 ? 0.85 : role === 3 ? 0.45 : 0.4),
      kee: sk(role === 0 ? 1.1 : 0.15), age: age || 18 + Math.floor(rnd() * 16), pot: 0, fit: 100, mor: 70, inj: 0, ik: '', sus: 0, yc: 0,
      wage: 0, val: 0, num: 0, tm: -1, loan: -1, yth: 0, g: 0, ap: 0,
    };
    const o = ovr(p);
    p.pot = Math.round(clamp(o + (p.age < 24 ? (24 - p.age) * (1 + rnd() * 1.6) : rnd() * 3), o, 95));
    p.wage = wage(p); p.val = value(p);
    return p;
  }

  // squadra: 2 portieri, 7 difensori, 7 centrocampisti, 4 attaccanti; numeri di maglia unici (1 al portiere titolare)
  const SQUAD = [0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3];
  function squad(rnd, team, level, nextId) {
    const ids = [];
    const pl = {};
    const used = new Set();
    SQUAD.forEach((r, i) => {
      const p = player(rnd, nextId + i, r, level + (i % 7 === 0 ? 3 : 0), 0);
      p.tm = team.id;
      let n = i === 0 ? 1 : r === 0 ? 12 : 2 + Math.floor(rnd() * 28);
      while (used.has(n)) n = n >= 40 ? 2 : n + 1;
      used.add(n); p.num = n;
      pl[p.id] = p; ids.push(p.id);
    });
    return { pl, ids, next: nextId + SQUAD.length };
  }

  // maglia: colore principale, secondo colore, calzoncini, motivo; maglia di riserva per gli scontri di colore
  function kit(rnd, used) {
    let c1 = Math.floor(rnd() * KCOL), c2 = Math.floor(rnd() * KCOL), pat = Math.floor(rnd() * PATTERNS);
    for (let k = 0; k < 12 && used.has(c1 * 10 + pat); k++) { c1 = (c1 + 1) % KCOL; pat = (pat + 1) % PATTERNS; }
    if (c2 === c1) c2 = (c1 + 5) % KCOL;
    used.add(c1 * 10 + pat);
    return { c1, c2, sh: rnd() < 0.5 ? c2 : 4, pat, alt: { c1: c2, c2: c1, sh: c1, pat: (pat + 3) % PATTERNS } };
  }

  // mondo: 16 squadre (8 in prima divisione, più forti; 8 in seconda), ognuna con la sua rosa, più 8 svincolati
  function world(seed) {
    const rnd = rng(seed);
    const clubs = CLUBS.slice(), cities = CITIES.slice();
    // mescolamento di Fisher-Yates con il seme
    for (const arr of [clubs, cities]) for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    const teams = [], pl = {}, used = new Set();
    let next = 1;
    for (let i = 0; i < 16; i++) {
      const div = i < 8 ? 0 : 1;
      // forza: prima divisione 58..78, seconda 44..62, con qualche sorpresa
      const rep = Math.round(div === 0 ? 78 - i * 2.6 + gauss(rnd, 2) : 62 - (i - 8) * 2.4 + gauss(rnd, 2));
      const t = { id: i, name: clubs[i][0], short: clubs[i][1], city: cities[i], kit: kit(rnd, used), div, rep,
        form: pick(rnd, ['4-4-2', '4-3-3', '4-4-2', '3-5-2', '4-2-3-1', '5-3-2', '4-5-1', '3-4-3']), ment: 0, press: 1, xi: [], bench: [], fans: Math.round(rep * 180 + rnd() * 2000) };
      const s = squad(rnd, t, rep, next);
      Object.assign(pl, s.pl);
      next = s.next;
      t.ids = s.ids;
      teams.push(t);
    }
    // svincolati: mercato del primo giorno
    const free = [];
    for (let i = 0; i < 8; i++) {
      const p = player(rnd, next++, i % 4, 50 + rnd() * 16, 0);
      p.num = 0;
      pl[p.id] = p; free.push(p.id);
    }
    return { teams, pl, next, free };
  }
  // giovane del vivaio (16–18 anni, potenziale alto)
  function youth(rnd, id, level) {
    const p = player(rnd, id, 1 + Math.floor(rnd() * 3), level - 14, 16 + Math.floor(rnd() * 3));
    p.pot = Math.round(clamp(ovr(p) + 14 + rnd() * 18, 50, 92));
    p.yth = 1; p.val = value(p); p.wage = Math.max(1, Math.round(p.wage / 2));
    return p;
  }

  HH.fmGen = { step, rng, gauss, clamp, SPECIES, ROLES, CLUBS, CITIES, KCOL, PATTERNS, ovr, value, wage, player, squad, kit, world, youth };
})(typeof globalThis !== 'undefined' ? globalThis : window);
