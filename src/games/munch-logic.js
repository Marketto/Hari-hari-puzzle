/* Hari Merenda — logica pura (niente DOM), deterministica dato il seme: si prova in Node.
 * Sparatutto in prima persona SENZA violenza: Hari lancia merende agli animali affamati; quando un animale ha mangiato
 * abbastanza sbadiglia e si addormenta (Zzz) e resta lì a dormire. Se un animale raggiunge Hari gli ruba la merenda
 * (cala l'energia); a energia finita Hari è stanco e riparte dall'ultima bandierina, il mondo resta com'era.
 *
 * Mondo a caselle 1×1 con altezze (pavimento e soffitto per casella, a quarti), stile "settori" di Doom:
 * gradini (salita massima STEP), porte che si alzano, ascensori, ponti che salgono con un interruttore, finestre,
 * zone con cielo, luce propria, segreti e arena del boss. I livelli sono DATI (src/games/munch-levels-*.js, lazy load,
 * formato in docs/games/munch.md) registrati in HH.munchLevels[n].
 *
 * API: HH.munch = { newLevel(level, diff, seed), step(s, dt, inp) → eventi, isWon, progress, rate, par, map(s), F, C,
 *   WEAPONS, KINDS, BOSSES, FOODS, ... }. Lo stato s è JSON puro (salvataggio e ripresa identica): la mappa statica
 *   si ricostruisce dai dati del livello (cache per numero di livello), i campi di flusso sono funzione dello stato.
 * inp = { mx, my (−1..1: di lato, avanti), turn (radianti in questo passo), fire, use, weapon (indice o −1) }.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  HH.munchLevels = HH.munchLevels || {};

  /* ---------- regole fisse (le stesse ridichiarate dall'oracolo dei test, vedi docs) ---------- */
  const DT = 1 / 60;
  const STEP = 0.3;          // salita massima di un gradino
  const PH = 0.7;            // spazio in altezza che serve a Hari (e agli animali che camminano) per passare
  const EYE = 0.5;           // altezza degli occhi sopra il pavimento
  const PR = 0.22;           // raggio di Hari
  const SPEED = 3.4;         // caselle al secondo
  const MAPV = 2;            // versione delle mappe: un salvataggio di mappe diverse riparte dall'inizio del livello
  const MAXE = 100;          // energia (merenda) piena
  const NLEV = 8;

  /* ---------- cibi, lanciatori, animali, boss ---------- */
  // valore = sazietà data da un'unità di munizione (prima del doppio per il cibo preferito)
  const FOODS = ['berry', 'candy', 'cookie', 'honey', 'cake'];
  const AMMO_MAX = { berry: 80, candy: 40, cookie: 200, honey: 40, cake: 15 };
  // cose nella griglia del livello (caratteri diversi da quelli della geometria)
  const PICK = { '*': ['berry', 10], c: ['candy', 8], k: ['cookie', 30], y: ['honey', 8], C: ['cake', 3] };
  const KEYCH = { x: 'r', v: 'u', i: 'y' };      // biscotti chiave: cuore rosso, stella blu, luna gialla
  const ENTCH = '@bsuromfqgnaeh+Z*ckyCjJIKHNxviFEpl';
  // n = pallini per colpo, food = sazietà per pallino; il "valore" di un'unità di munizione è n × food
  const WEAPONS = [
    { id: 'sling', ammo: 'berry', cd: 0.4, n: 1, spread: 0, food: 1, speed: 11 },
    { id: 'candy', ammo: 'candy', cd: 0.75, n: 5, spread: 0.075, food: 0.6, speed: 11 },
    { id: 'cookie', ammo: 'cookie', cd: 0.11, n: 1, spread: 0.035, food: 0.45, speed: 13 },
    { id: 'honey', ammo: 'honey', cd: 0.5, n: 1, spread: 0, food: 1.2, speed: 8, slow: 3 },
    { id: 'cake', ammo: 'cake', cd: 1.1, n: 1, spread: 0, food: 4, speed: 7.5, splash: 1.7, splashFood: 2 },
  ];
  const WPICK = { I: 1, K: 2, H: 3, N: 4 };
  const WGIFT = [['berry', 10], ['candy', 8], ['cookie', 40], ['honey', 10], ['cake', 4]];
  // lanciatori già noti all'inizio di ogni livello (quello del livello stesso si trova nella mappa)
  const WFROM = [1, 1, 2, 3, 4];   // livello in cui ogni lanciatore compare
  // animali: ch = carattere nella mappa delle cose; r raggio, h altezza, v velocità, hunger sazietà, steal energia rubata
  const KINDS = {
    bunny: { ch: 'b', r: 0.25, h: 0.55, v: 2.5, hunger: 3, fav: 'berry', steal: 6 },
    squirrel: { ch: 's', r: 0.24, h: 0.5, v: 2.2, hunger: 3, fav: 'cookie', steal: 6 },
    bearcub: { ch: 'u', r: 0.33, h: 0.8, v: 1.3, hunger: 9, fav: 'honey', steal: 12 },
    raccoon: { ch: 'r', r: 0.27, h: 0.6, v: 2.3, hunger: 5, fav: 'cookie', steal: 0, ammo: 6 },
    owl: { ch: 'o', r: 0.25, h: 0.55, v: 2.0, hunger: 4, fav: 'candy', steal: 8, fly: 0.75 },
    fox: { ch: 'f', r: 0.26, h: 0.6, v: 2.2, hunger: 5, fav: 'berry', steal: 9 },
    mole: { ch: 'm', r: 0.26, h: 0.5, v: 1.9, hunger: 5, fav: 'candy', steal: 9 },
    octopus: { ch: 'q', r: 0.3, h: 0.7, v: 1.2, hunger: 6, fav: 'candy', steal: 6 },
    goat: { ch: 'g', r: 0.3, h: 0.75, v: 1.5, hunger: 7, fav: 'cookie', steal: 14 },
    penguin: { ch: 'n', r: 0.27, h: 0.6, v: 1.4, hunger: 5, fav: 'honey', steal: 9 },
    panda: { ch: 'a', r: 0.42, h: 0.85, v: 0, hunger: 12, fav: 'cake', steal: 10 },
    bee: { ch: 'e', r: 0.16, h: 0.3, v: 2.7, hunger: 1, fav: 'honey', steal: 3, fly: 0.65 },
    hamster: { ch: 'h', r: 0.25, h: 0.5, v: 3.0, hunger: 4, fav: 'berry', steal: 8 },
  };
  const BYCH = {};
  Object.keys(KINDS).forEach((k) => { BYCH[KINDS[k].ch] = k; });
  // boss: fasi = schemi d'attacco usati a turno (la fase cambia a 1/3 e 2/3 della sazietà)
  const BOSSES = {
    bear: { r: 0.86, h: 1.5, v: 1.15, hunger: 45, fav: 'honey', steal: 16, blob: 'crumb', phases: [['stomp'], ['stomp', 'spit'], ['charge', 'stomp', 'spit']] },
    cat: { r: 0.84, h: 1.4, v: 1.4, hunger: 55, fav: 'cookie', steal: 16, blob: 'yarn', minion: 'raccoon', phases: [['leap'], ['leap', 'spit'], ['leap', 'summon', 'spit']] },
    frog: { r: 0.98, h: 1.3, v: 1.2, hunger: 62, fav: 'candy', steal: 16, blob: 'jam', minion: 'squirrel', phases: [['leap', 'spit'], ['leap', 'cloud', 'spit'], ['leap', 'summon', 'cloud', 'spit']] },
    whale: { r: 0.98, h: 1.5, v: 1.0, hunger: 72, fav: 'cake', steal: 18, blob: 'mud', minion: 'mole', phases: [['burrow', 'stomp'], ['burrow', 'stomp', 'spit'], ['burrow', 'summon', 'stomp']] },
    hippo: { r: 0.9, h: 1.4, v: 1.2, hunger: 82, fav: 'berry', steal: 18, blob: 'bubble', minion: 'octopus', phases: [['charge', 'spit'], ['charge', 'spit', 'stomp'], ['charge', 'summon', 'spit']] },
    walrus: { r: 0.9, h: 1.4, v: 1.25, hunger: 92, fav: 'honey', steal: 18, blob: 'snow', minion: 'penguin', phases: [['charge', 'spit'], ['charge', 'stomp', 'spit'], ['charge', 'summon', 'stomp', 'spit']] },
    tanuki: { r: 0.88, h: 1.45, v: 1.35, hunger: 102, fav: 'cookie', steal: 18, blob: 'leaf', minion: 'bee', phases: [['burrow', 'spit'], ['burrow', 'cloud', 'spit'], ['burrow', 'summon', 'cloud', 'spit']] },
    dragon: { r: 0.95, h: 1.6, v: 1.3, hunger: 125, fav: 'candy', steal: 20, blob: 'cotton', minion: 'owl', fly: 0.6, phases: [['spit', 'stomp'], ['spit', 'cloud', 'summon'], ['charge', 'stomp', 'spit', 'cloud']] },
  };
  // difficoltà: quantità (facile toglie un animale su tre, difficile aggiunge i "+"), velocità, merenda rubata, fame
  const DIFF = {
    easy: { v: 0.82, steal: 0.6, hunger: 0.85, ammo: 1.25, boss: 0.85 },
    normal: { v: 1, steal: 1, hunger: 1, ammo: 1, boss: 1 },
    hard: { v: 1.15, steal: 1.35, hunger: 1.1, ammo: 1, boss: 1.12 },
  };

  /* ---------- livello → mappa statica (cache) ---------- */
  const CACHE = {};
  const FLOORCH = { '.': 0, _: -0.25, '-': -0.5, ';': -0.75, ',': -1, 1: 0.25, 2: 0.5, 3: 0.75, 4: 1, 5: 1.25, 6: 1.5, 7: 1.75, 8: 2, '~': -0.25 };
  const WALLCH = '#%&O';
  const DOORCH = { D: '', R: 'r', B: 'u', Y: 'y', G: 'g', T: 't1', t: 't2', S: 's' };
  const SWCH = { '!': 1, '?': 2 };
  const levelData = (n) => HH.munchLevels[((n - 1) % NLEV) + 1] || null;
  const lapOf = (n) => Math.floor((n - 1) / NLEV);

  function build(L) {
    const map = L.map, H = map.length, W = map[0].length;
    const N = W * H;
    const M = { W, H, N, L, solid: new Uint8Array(N), tex: new Uint8Array(N), fl: new Float32Array(N), cl: new Float32Array(N),
      sky: new Uint8Array(N), light: new Float32Array(N), ftex: new Uint8Array(N), ctex: new Uint8Array(N), flags: new Uint8Array(N),
      secret: new Int8Array(N).fill(-1), dyn: new Int16Array(N).fill(-1), sw: new Uint8Array(N), arena: new Uint8Array(N), dyns: [], switches: [],
      texNames: [], nsecret: 0, exit: -1 };
    const tid = (name) => { let i = M.texNames.indexOf(name); if (i < 0) { i = M.texNames.length; M.texNames.push(name); } return i; };
    const T = L.tex;
    const wallTex = { '#': tid(T['#']), '%': tid(T['%'] || T['#']), '&': tid(T['&'] || T['#']), O: tid(T.O || T['#']) };
    const doorTex = tid(T.door || 'door');
    const floorTex = tid(T.floor), ceilTex = tid(T.ceil), stepTex = tid(T.step || T['#']);
    M.stepTex = stepTex; M.wall0 = wallTex['#'];
    const keyTex = { r: tid('door_r'), u: tid('door_u'), y: tid('door_y'), g: tid('gate'), t1: tid(T.tdoor || 'tdoor'), t2: tid(T.tdoor || 'tdoor'), '': doorTex, s: wallTex['#'] };
    const swTex = tid('switch'), swOn = tid('switch_on'), liftTex = tid('lift'), waterTex = tid('water'), exitTex = tid('exitpad'), winTex = tid(T.win || T['#']);
    M.swOn = swOn; M.waterTex = waterTex;
    const ceil0 = L.ceil || 1.5;
    // prima passata: zone (cielo, soffitto, luce, pavimento, segreti, arena)
    for (let i = 0; i < N; i++) { M.cl[i] = ceil0; M.light[i] = L.light == null ? 1 : L.light; M.sky[i] = L.sky ? 1 : 0; M.ftex[i] = floorTex; M.ctex[i] = ceilTex; }
    (L.zones || []).forEach((z) => {
      const [x0, y0, x1, y1] = z.r;
      const sid = z.secret ? M.nsecret++ : -1;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        if (z.ceil != null) M.cl[i] = z.ceil;
        if (z.sky != null) M.sky[i] = z.sky ? 1 : 0;
        if (z.light != null) M.light[i] = z.light;
        if (z.floor) M.ftex[i] = tid(z.floor);
        if (z.ctex) M.ctex[i] = tid(z.ctex);
        if (sid >= 0) M.secret[i] = sid;
        if (z.arena) M.arena[i] = 1;
      }
    });
    for (let i = 0; i < N; i++) if (M.sky[i] && M.cl[i] < 3) M.cl[i] = 4;
    // seconda passata: caselle (una cosa sta sul pavimento della casella libera più vicina a sinistra, o a destra)
    M.things = [];
    // (si saltano le altre cose; un muro o una porta fermano la ricerca da quel lato)
    const under = (y, x) => {
      for (let k = x - 1; k >= 0; k--) { const c = map[y][k]; if (c in FLOORCH) return c; if (!ENTCH.includes(c)) break; }
      for (let k = x + 1; k < W; k++) { const c = map[y][k]; if (c in FLOORCH) return c; if (!ENTCH.includes(c)) break; }
      return '.';
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let ch = map[y][x];
      if (map[y].length !== W) throw new Error(`munch: riga ${y} lunga ${map[y].length} invece di ${W} (livello ${L.id})`);
      if (ENTCH.includes(ch)) {
        if (ch === '@') M.start = { x: x + 0.5, y: y + 0.5 }; else M.things.push({ ch, x: x + 0.5, y: y + 0.5 });
        ch = under(y, x);
      }
      if (WALLCH.includes(ch)) { M.solid[i] = 1; M.tex[i] = wallTex[ch]; continue; }
      if (ch in SWCH) { M.solid[i] = 1; M.tex[i] = swTex; M.sw[i] = SWCH[ch]; M.switches.push(i); continue; }
      if (ch in FLOORCH) { M.fl[i] = FLOORCH[ch]; if (ch === '~') { M.flags[i] |= 1; M.ftex[i] = waterTex; } continue; }
      if (ch === 'W') { const w = L.win || [0.55, 0.95]; M.fl[i] = w[0]; M.cl[i] = w[1]; M.flags[i] |= 2; M.tex[i] = winTex; M.sky[i] = 0; continue; }
      if (ch === 'X') { M.flags[i] |= 4; M.ftex[i] = exitTex; M.exit = i; continue; }
      if (ch in DOORCH) {
        const key = DOORCH[ch];
        M.dyn[i] = M.dyns.length;
        M.dyns.push({ i, type: 'door', key, tex: keyTex[key] });
        M.tex[i] = keyTex[key];
        continue;
      }
      if (L.lifts && L.lifts[ch]) { const [lo, hi] = L.lifts[ch]; M.fl[i] = lo; M.dyn[i] = M.dyns.length; M.dyns.push({ i, type: 'lift', lo, hi }); M.ftex[i] = liftTex; M.tex[i] = liftTex; continue; }
      if (L.raise && L.raise[ch]) { const [from, to, tag] = L.raise[ch]; M.fl[i] = from; M.dyn[i] = M.dyns.length; M.dyns.push({ i, type: 'raise', from, to, tag }); M.tex[i] = stepTex; continue; }
      throw new Error(`munch: carattere "${ch}" sconosciuto (livello ${L.id}, ${x},${y})`);
    }
    // porte: pavimento = il più alto dei vicini aperti, soffitto aperto = il più basso dei vicini (almeno 1 sopra)
    M.dyns.forEach((d) => {
      if (d.type !== 'door') return;
      const x = d.i % W, y = (d.i / W) | 0;
      let f = -9, c = 9;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const j = (y + dy) * W + x + dx;
        if (x + dx < 0 || y + dy < 0 || x + dx >= W || y + dy >= H || M.solid[j] || M.dyn[j] >= 0 && M.dyns[M.dyn[j]] && M.dyns[M.dyn[j]].type === 'door') return;
        f = Math.max(f, M.fl[j]); c = Math.min(c, M.sky[j] ? 9 : M.cl[j]);
      });
      if (f < -8) f = 0;
      d.lo = f; d.open = Math.max(f + 1, c > 8 ? f + 1.25 : c);
      M.fl[d.i] = f; M.cl[d.i] = d.open; M.sky[d.i] = 0;
    });
    M.texIds = { swOn, swTex, liftTex, exitTex };
    return M;
  }
  function mapOf(level) {
    const L = levelData(level);
    if (!L) return null;
    if (!CACHE[L.id]) CACHE[L.id] = build(L);
    return CACHE[L.id];
  }

  /* ---------- geometria viva ---------- */
  function F(s, M, i) {
    const k = M.dyn[i];
    if (k < 0) return M.fl[i];
    const d = M.dyns[k];
    return d.type === 'door' ? M.fl[i] : s.dyn[k];
  }
  function C(s, M, i) {
    const k = M.dyn[i];
    if (k < 0 || M.dyns[k].type !== 'door') return M.cl[i];
    const d = M.dyns[k];
    return d.lo + s.dyn[k] * (d.open - d.lo);
  }
  const cellAt = (M, x, y) => (x < 0 || y < 0 || x >= M.W || y >= M.H ? -1 : ((y | 0) * M.W + (x | 0)));
  // la casella i blocca chi sta a quota zf (pavimento attuale) con salita massima step e altezza h?
  function blocks(s, M, i, zf, step, h, fly) {
    if (i < 0 || M.solid[i] || (M.flags[i] & 2)) return true;
    const f = F(s, M, i), c = C(s, M, i);
    if (fly) return c - f < h;
    if (f - zf > step) return true;
    return c - Math.max(f, zf) < h;
  }
  // un cerchio (x, y, r) può stare qui? (tutte le caselle toccate)
  function fits(s, M, x, y, r, zf, step, h, fly) {
    const x0 = Math.floor(x - r), x1 = Math.floor(x + r), y0 = Math.floor(y - r), y1 = Math.floor(y + r);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
      if (cx < 0 || cy < 0 || cx >= M.W || cy >= M.H) return false;
      if (blocks(s, M, cy * M.W + cx, zf, step, h, fly)) return false;
    }
    return true;
  }
  // pavimento sotto un cerchio = il più alto fra le caselle toccate (come in Doom)
  function floorUnder(s, M, x, y, r) {
    const x0 = Math.floor(x - r), x1 = Math.floor(x + r), y0 = Math.floor(y - r), y1 = Math.floor(y + r);
    let f = -9;
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
      const i = cellAt(M, cx, cy);
      if (i < 0 || M.solid[i]) continue;
      const v = F(s, M, i);
      if (v > f) f = v;
    }
    return f < -8 ? 0 : f;
  }
  // linea di vista: muri, porte chiuse e soffitti bassi la bloccano (le finestre no)
  function los(s, M, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy);
    const n = Math.ceil(d * 3);
    for (let k = 1; k < n; k++) {
      const t = k / n, i = cellAt(M, x0 + dx * t, y0 + dy * t);
      if (i < 0 || M.solid[i]) return false;
      if (M.dyn[i] >= 0 && C(s, M, i) - F(s, M, i) < 0.45 && !(M.flags[i] & 2)) return false;
    }
    return true;
  }

  /* ---------- casualità nello stato (ripresa identica) ---------- */
  function rnd(s) {
    let a = (s.rs = (s.rs + 0x6d2b79f5) >>> 0);
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  }

  /* ---------- nuova partita ---------- */
  function mkMob(kind, x, y, M, s, mul, boss) {
    const K = boss ? BOSSES[kind] : KINDS[kind];
    const lap = 1 + 0.15 * (s.lap || 0);
    const f = M ? floorUnder(s, M, x, y, 0.1) : 0;
    return { k: kind, boss: boss ? 1 : 0, x, y, z: f + (K.fly || 0), hx: x, hy: y, a: 0, fed: 0,
      hunger: Math.round(K.hunger * (boss ? mul.boss : mul.hunger) * lap * 10) / 10,
      st: kind === 'panda' ? 'sit' : 'idle', t: 0, cd: 0, slow: 0, eat: 0, vx: 0, vy: 0, seen: 0, ph: 0, pi: 0, act: 2, minion: 0, vis: 1 };
  }
  function newLevel(level, diff = 'normal', seed = 1) {
    const M = mapOf(level);
    if (!M) return null;
    const L = M.L, mul = DIFF[diff] || DIFF.normal;
    const s = { v: 1, mv: MAPV, level, lv: L.id, lap: lapOf(level), diff: DIFF[diff] ? diff : 'normal', rs: seed >>> 0, t: 0, moves: 0,
      p: { x: M.start.x, y: M.start.y, a: L.start || 0, z: 0, vz: 0, vx: 0, vy: 0, e: MAXE, stick: 0, cd: 0, w: 0, keys: '', bob: 0, push: 0, hurt: 0,
        has: WFROM.map((lv) => (lv < L.id ? 1 : 0)), ammo: { berry: 0, candy: 0, cookie: 0, honey: 0, cake: 0 }, alt: 0 },
      mobs: [], shots: [], blobs: [], items: [], dyn: [], sw: [], secrets: [], seen: [],
      boss: -1, bossAwake: 0, exitOpen: 0, won: 0, tired: 0, slept: 0, total: 0, nsec: M.nsecret, msgT: {}, geo: 0, cp: null, lockT: -9, tick: 0 };
    s.p.has[0] = 1;
    s.p.z = floorUnder(s, M, s.p.x, s.p.y, PR);
    // munizioni di partenza: un po' per ogni lanciatore già noto
    s.p.ammo.berry = 25;
    if (s.p.has[1]) s.p.ammo.candy = 6;
    if (s.p.has[2]) s.p.ammo.cookie = 40;
    if (s.p.has[3]) s.p.ammo.honey = 6;
    if (s.p.has[4]) s.p.ammo.cake = 2;
    s.p.w = s.p.has.lastIndexOf(1) > 0 && s.p.has[1] ? 1 : 0;
    s.p.w = 0;
    M.dyns.forEach((d) => s.dyn.push(d.type === 'door' ? 0 : d.type === 'lift' ? d.lo : d.from));
    s.lifts = M.dyns.map((d) => (d.type === 'lift' ? { g: d.lo, t: 0 } : 0));
    s.sw = M.switches.map(() => 0);
    s.seen = new Array(M.N).fill(0);
    s.secrets = new Array(M.nsecret).fill(0);
    let n = 0;
    for (const th of M.things) {
      const ch = th.ch;
      if (BYCH[ch] || ch === '+') {
        if (ch === '+' && s.diff !== 'hard') continue;
        const kind = ch === '+' ? L.extra : BYCH[ch];
        if (s.diff === 'easy' && n++ % 3 === 2) continue;
        if (kind === 'bee') {
          for (let k = 0; k < 3; k++) s.mobs.push(mkMob('bee', th.x + [-0.2, 0.2, 0][k], th.y + [0.15, 0.15, -0.2][k], M, s, mul, false));
        } else s.mobs.push(mkMob(kind, th.x, th.y, M, s, mul, false));
        continue;
      }
      if (ch === 'Z') {
        // il boss è grande: se non ci sta, la casella libera più vicina dove ci sta tutto (mai dentro i muri dell'arena)
        let bx = th.x, by = th.y;
        const R0 = BOSSES[L.boss].r;
        if (!fits(s, M, bx, by, R0, 0, 9, 0.5, true)) {
          let best = 1e9;
          for (let oy = -4; oy <= 4; oy++) for (let ox = -4; ox <= 4; ox++) { const x = th.x + ox, y = th.y + oy, d = ox * ox + oy * oy; if (d < best && fits(s, M, x, y, R0, 0, 9, 0.5, true)) { best = d; bx = x; by = y; } }
        }
        s.boss = s.mobs.length; s.mobs.push(mkMob(L.boss, bx, by, M, s, mul, true)); continue;
      }
      if (PICK[ch]) { s.items.push({ k: ch, x: th.x, y: th.y, n: Math.round(PICK[ch][1] * mul.ammo), got: 0 }); continue; }
      if (ch in WPICK || ch in KEYCH || 'jJFEpl'.includes(ch)) { s.items.push({ k: ch, x: th.x, y: th.y, n: 0, got: 0 }); continue; }
      throw new Error(`munch: cosa "${ch}" sconosciuta (livello ${L.id})`);
    }
    s.total = s.mobs.length;
    s.cp = { x: s.p.x, y: s.p.y, a: s.p.a, ammo: Object.assign({}, s.p.ammo) };
    if (s.boss < 0) s.exitOpen = 1;
    look(s, M);
    return s;
  }

  /* ---------- campi di flusso (funzione dello stato: cella di Hari + versione della geometria) ---------- */
  const FIELD = { lv: -1, pc: -2, geo: -1, walk: null, fly: null, q: null };
  function fields(s, M) {
    const pc = cellAt(M, s.p.x, s.p.y);
    // ricalcolo solo quando cambia qualcosa che conta (cella di Hari, porte/ponti, livello)
    if (FIELD.lv === s.lv && FIELD.pc === pc && FIELD.geo === s.geo && FIELD.walk && FIELD.walk.length === M.N) return FIELD;
    FIELD.lv = s.lv; FIELD.pc = pc; FIELD.geo = s.geo;
    if (!FIELD.walk || FIELD.walk.length !== M.N) { FIELD.walk = new Int16Array(M.N); FIELD.fly = new Int16Array(M.N); FIELD.q = new Int32Array(M.N); }
    bfs(s, M, pc, FIELD.walk, false);
    bfs(s, M, pc, FIELD.fly, true);
    return FIELD;
  }
  // per gli animali le altezze "vere" (porte aperte del tutto, ascensori ovunque), passo da a → b?
  function passMob(s, M, a, b, fly) {
    if (M.solid[b] || (M.flags[b] & 2)) return false;
    const db = M.dyn[b];
    if (db >= 0 && M.dyns[db].type === 'door' && s.dyn[db] < 0.75) return false;
    if (fly) return C(s, M, b) - F(s, M, b) >= 0.5;
    // un ascensore si può prendere a qualunque altezza fra basso e alto
    const la = M.dyn[a] >= 0 && M.dyns[M.dyn[a]].type === 'lift' ? M.dyns[M.dyn[a]] : null;
    const lb = M.dyn[b] >= 0 && M.dyns[M.dyn[b]].type === 'lift' ? M.dyns[M.dyn[b]] : null;
    let fb = lb ? lb.lo : F(s, M, b);
    const fa = la ? clamp(fb, la.lo, la.hi) : F(s, M, a);
    if (lb) fb = clamp(fa, lb.lo, lb.hi);
    if (fb - fa > STEP) return false;
    return C(s, M, b) - Math.max(fb, fa) >= PH;
  }
  function bfs(s, M, src, D, fly) {
    D.fill(32000);
    if (src < 0) return;
    const q = FIELD.q, W = M.W;
    let h = 0, t = 0;
    D[src] = 0; q[t++] = src;
    while (h < t) {
      const c = q[h++], x = c % W, y = (c / W) | 0, d = D[c] + 1;
      // vicino n raggiunge c? (campo verso Hari: archi al contrario)
      if (x > 0 && D[c - 1] > d && passMob(s, M, c - 1, c, fly)) { D[c - 1] = d; q[t++] = c - 1; }
      if (x < W - 1 && D[c + 1] > d && passMob(s, M, c + 1, c, fly)) { D[c + 1] = d; q[t++] = c + 1; }
      if (y > 0 && D[c - W] > d && passMob(s, M, c - W, c, fly)) { D[c - W] = d; q[t++] = c - W; }
      if (y < M.H - 1 && D[c + W] > d && passMob(s, M, c + W, c, fly)) { D[c + W] = d; q[t++] = c + W; }
    }
  }

  /* ---------- eventi ---------- */
  const EV = [];
  const ev = (type, o) => { const e = o || {}; e.type = type; EV.push(e); return e; };

  /* ---------- passo ---------- */
  function step(s, dt, inp) {
    EV.length = 0;
    const M = mapOf(s.level);
    if (!M || s.won) return EV;
    s.acc = (s.acc || 0) + Math.min(0.25, dt);
    let first = true;
    while (s.acc >= DT - 1e-9) {
      s.acc -= DT;
      tick(s, M, inp, first);
      first = false;
      if (s.won) { s.acc = 0; break; }
    }
    return EV;
  }

  function tick(s, M, inp, first) {
    s.t += DT; s.tick++;
    const p = s.p;
    if (inp && first && inp.turn) p.a = norm(p.a + inp.turn);
    if (inp && inp.weapon != null && inp.weapon >= 0 && p.has[inp.weapon] && p.w !== inp.weapon) { p.w = inp.weapon; p.cd = Math.max(p.cd, 0.2); ev('swap', { w: p.w }); }
    movePlayer(s, M, inp);
    doors(s, M, inp);
    lifts(s, M);
    pickups(s, M);
    zones(s, M);
    fire(s, M, inp);
    shots(s, M);
    mobs(s, M);
    blobs(s, M);
    if (p.e <= 0) tired(s, M);
    if (s.tick % 15 === 0) look(s, M);
    // uscita
    if (s.exitOpen && M.exit >= 0 && cellAt(M, p.x, p.y) === M.exit) { s.won = 1; ev('win'); }
  }
  const norm = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

  function movePlayer(s, M, inp) {
    const p = s.p;
    let mx = 0, my = 0;
    if (inp) { mx = clamp(inp.mx || 0, -1, 1); my = clamp(inp.my || 0, -1, 1); }
    const m = Math.hypot(mx, my);
    if (m > 1) { mx /= m; my /= m; }
    const c = Math.cos(p.a), sn = Math.sin(p.a);
    const ci = cellAt(M, p.x, p.y);
    let sp = SPEED * (p.stick > 0 ? 0.55 : 1) * (ci >= 0 && (M.flags[ci] & 1) && p.z < 0 ? 0.7 : 1);
    const tx = (c * my - sn * mx) * sp, ty = (sn * my + c * mx) * sp;
    const k = Math.min(1, DT * 14);
    p.vx += (tx - p.vx) * k; p.vy += (ty - p.vy) * k;
    const zf = p.z;
    let blocked = false;
    // a passi piccoli (≤ 0,1 caselle), un asse alla volta: si scivola lungo i muri e non si attraversa niente anche veloci
    const ddx = p.vx * DT, ddy = p.vy * DT, n = Math.max(1, Math.ceil(Math.max(Math.abs(ddx), Math.abs(ddy)) / 0.1));
    let bx = false, by = false;
    for (let i = 0; i < n; i++) {
      const nx = p.x + ddx / n;
      if (!bx && fits(s, M, nx, p.y, PR, zf, STEP, PH, false) && (shove(s, M, nx, p.y), !mobBlocks(s, nx, p.y))) p.x = nx; else bx = true;
      const ny = p.y + ddy / n;
      if (!by && fits(s, M, p.x, ny, PR, zf, STEP, PH, false) && (shove(s, M, p.x, ny), !mobBlocks(s, p.x, ny))) p.y = ny; else by = true;
    }
    if (bx) { blocked = true; p.vx *= 0.3; }
    if (by) { blocked = true; p.vy *= 0.3; }
    p.push = blocked && my > 0.5 ? p.push + DT : 0;
    // quota: sale subito sui gradini, scende con la gravità
    const f = floorUnder(s, M, p.x, p.y, PR);
    if (f > p.z) { p.z = Math.min(f, p.z + DT * 6); p.vz = 0; if (f - p.z > STEP + 0.05) p.z = f; }
    else if (f < p.z) { p.vz -= 9.8 * DT; p.z = Math.max(f, p.z + p.vz * DT); if (p.z === f) p.vz = 0; }
    p.bob += Math.hypot(p.vx, p.vy) * DT * 3.2;
    if (p.stick > 0) p.stick -= DT;
    if (p.hurt > 0) p.hurt -= DT;
    if (p.cd > 0) p.cd -= DT;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // stessa altezza? (intervalli verticali [z, z + h] che si sovrappongono)
  const zOver = (z0, h0, z1, h1) => z0 < z1 + h1 - 0.03 && z1 < z0 + h0 - 0.03;
  const solidMob = (m) => m.st !== 'under' && m.st !== 'dig' && !m.gone;
  const awake = (m) => m.st !== 'sleep' && m.st !== 'yawn';
  // gli animali svegli (e i boss) sono ostacoli per Hari: niente compenetrazione; ci si può sempre allontanare
  function mobBlocks(s, x, y) {
    const p = s.p;
    for (let i = 0; i < s.mobs.length; i++) {
      const m = s.mobs[i];
      if (!solidMob(m) || !awake(m)) continue;
      if (!zOver(p.z, PH, m.z, hOf(m))) continue;
      const rr = rOf(m) + PR;
      const dx = x - m.x, dy = y - m.y;
      if (Math.abs(dx) > rr || Math.abs(dy) > rr) continue;
      if (dx * dx + dy * dy < rr * rr) {
        const d0 = (p.x - m.x) ** 2 + (p.y - m.y) ** 2;
        if (dx * dx + dy * dy < d0) return true;
      }
    }
    return false;
  }
  // Hari si fa strada fra gli animali piccoli (svegli o addormentati) spostandoli piano, mai nei muri né dentro altri
  // animali; i boss e i panda seduti non si spostano (bloccano), chi dorme e non si può spostare si scavalca
  function shove(s, M, x, y) {
    const p = s.p;
    for (let i = 0; i < s.mobs.length; i++) {
      const m = s.mobs[i];
      if (!solidMob(m) || m.boss || (m.k === 'panda' && m.st === 'sit')) continue;
      const rr = rOf(m) + PR, dx = m.x - x, dy = m.y - y;
      if (Math.abs(dx) > rr || Math.abs(dy) > rr) continue;
      const d = Math.hypot(dx, dy);
      if (d >= rr || !zOver(p.z, PH, m.z, hOf(m))) continue;
      const ux = d > 1e-4 ? dx / d : Math.cos(p.a), uy = d > 1e-4 ? dy / d : Math.sin(p.a), push = Math.min(0.1, rr - d + 0.002);
      nudge(s, M, m, ux * push, uy * push, false, x, y);
    }
  }

  /* porte, interruttori, segreti */
  function openDoor(s, M, k) {
    if (s.dyn[k] > 0 || M.dyns[k].opening) return false;
    s.opening = s.opening || [];
    if (!s.opening.includes(k)) { s.opening.push(k); ev('door', { i: M.dyns[k].i, key: M.dyns[k].key }); return true; }
    return false;
  }
  function canOpen(s, d) {
    if (d.key === '') return true;
    if (d.key === 'r' || d.key === 'u' || d.key === 'y') return s.p.keys.includes(d.key);
    return false;
  }
  function press(s, M, i) {
    const j = M.switches.indexOf(i);
    if (j < 0 || s.sw[j]) return;
    s.sw[j] = 1;
    const tag = M.sw[i];
    ev('switch', { i, tag });
    M.dyns.forEach((d, k) => {
      if (d.type === 'door' && d.key === 't' + tag) openDoor(s, M, k);
      if (d.type === 'raise' && d.tag === tag) { s.raising = s.raising || []; if (!s.raising.includes(k)) s.raising.push(k); }
    });
  }
  function doors(s, M, inp) {
    const p = s.p, c = Math.cos(p.a), sn = Math.sin(p.a);
    const use = !!(inp && inp.use);
    // casella davanti (a 0,45 e 0,9): interruttori e porte, anche automaticamente
    for (const r of [0.45, 0.9]) {
      const i = cellAt(M, p.x + c * r, p.y + sn * r);
      if (i < 0) continue;
      if (M.sw[i]) { press(s, M, i); break; }
      const k = M.dyn[i];
      if (k >= 0 && M.dyns[k].type === 'door' && s.dyn[k] === 0) {
        const d = M.dyns[k];
        if (canOpen(s, d)) { openDoor(s, M, k); break; }
        if (d.key === 's' && (use || p.push > 0.2)) { openDoor(s, M, k); break; }
        if ((d.key === 'r' || d.key === 'u' || d.key === 'y' || d.key === 'g' || d.key[0] === 't') && s.t - s.lockT > 2.2) { s.lockT = s.t; ev('locked', { key: d.key }); }
        break;
      }
      if (M.solid[i]) break;
    }
    // porte normali e con la chiave giusta vicine (anche camminando di lato)
    const x0 = Math.floor(p.x) - 1, y0 = Math.floor(p.y) - 1;
    for (let y = y0; y <= y0 + 2; y++) for (let x = x0; x <= x0 + 2; x++) {
      const i = cellAt(M, x, y);
      if (i < 0) continue;
      const k = M.dyn[i];
      if (k < 0 || M.dyns[k].type !== 'door' || s.dyn[k] > 0) continue;
      if (Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y) < 1.05 && canOpen(s, M.dyns[k])) openDoor(s, M, k);
    }
    // apertura (restano aperte: niente trappole)
    if (s.opening && s.opening.length) {
      for (let j = s.opening.length - 1; j >= 0; j--) {
        const k = s.opening[j], was = s.dyn[k];
        s.dyn[k] = Math.min(1, s.dyn[k] + DT * 1.6);
        if (was < 0.75 && s.dyn[k] >= 0.75) s.geo++;
        if (s.dyn[k] >= 1) s.opening.splice(j, 1);
      }
    }
    if (s.raising && s.raising.length) {
      for (let j = s.raising.length - 1; j >= 0; j--) {
        const k = s.raising[j], d = M.dyns[k], dir = Math.sign(d.to - d.from);
        s.dyn[k] += dir * DT * 0.8;
        if ((dir > 0 && s.dyn[k] >= d.to) || (dir < 0 && s.dyn[k] <= d.to)) { s.dyn[k] = d.to; s.raising.splice(j, 1); s.geo++; }
      }
    }
  }
  // ascensori come in Doom: salendoci in basso partono, aspettano 2 s in cima e tornano giù da soli; se Hari è
  // ancora sopra in basso ripartono dopo un attimo (così si scende sempre, anche sotto un soffitto basso)
  function lifts(s, M) {
    const pc = cellAt(M, s.p.x, s.p.y);
    for (let k = 0; k < M.dyns.length; k++) {
      const d = M.dyns[k];
      if (d.type !== 'lift') continue;
      const L = s.lifts[k], on = onCell(s, M, d.i);
      if (s.dyn[k] === L.g) {
        if (L.t > 0) L.t -= DT;
        else if (L.g === d.hi) L.g = d.lo;
        else if (on) { L.g = d.hi; if (pc === d.i) ev('lift'); }
      } else {
        s.dyn[k] = s.dyn[k] < L.g ? Math.min(L.g, s.dyn[k] + DT * 0.9) : Math.max(L.g, s.dyn[k] - DT * 0.9);
        if (s.dyn[k] === L.g) L.t = L.g === d.hi ? 2 : 0.8;
      }
    }
  }
  function onCell(s, M, i) {
    const x = i % M.W, y = (i / M.W) | 0, p = s.p;
    return p.x + PR * 0.5 > x && p.x - PR * 0.5 < x + 1 && p.y + PR * 0.5 > y && p.y - PR * 0.5 < y + 1;
  }

  /* oggetti */
  function pickups(s, M) {
    const p = s.p;
    for (let j = 0; j < s.items.length; j++) {
      const it = s.items[j];
      if (it.got || it.k === 'p' || it.k === 'l') continue;
      if (Math.abs(it.x - p.x) > 0.6 || Math.abs(it.y - p.y) > 0.6) continue;
      if (Math.abs(floorUnder(s, M, it.x, it.y, 0.1) - p.z) > 0.6) continue;
      const k = it.k;
      if (PICK[k]) {
        const a = PICK[k][0];
        if (p.ammo[a] >= AMMO_MAX[a]) continue;
        p.ammo[a] = Math.min(AMMO_MAX[a], p.ammo[a] + it.n);
        took(s, it, 'pickup', { k: a });
      } else if (k in WPICK) {
        const w = WPICK[k], g = WGIFT[w];
        const isNew = !p.has[w];
        p.has[w] = 1;
        p.ammo[g[0]] = Math.min(AMMO_MAX[g[0]], p.ammo[g[0]] + g[1]);
        if (isNew) { p.w = w; p.cd = Math.max(p.cd, 0.3); }
        took(s, it, 'weapon', { w, isNew });
      } else if (k in KEYCH) {
        const key = KEYCH[k];
        if (!p.keys.includes(key)) p.keys += key;
        took(s, it, 'key', { key });
      } else if (k === 'j' || k === 'J') {
        if (p.e >= MAXE) continue;
        p.e = Math.min(MAXE, p.e + (k === 'j' ? 25 : 60));
        took(s, it, 'heal', { k });
      } else if (k === 'F') {
        if (s.cp && Math.abs(s.cp.x - it.x) < 0.01 && Math.abs(s.cp.y - it.y) < 0.01) continue;
        s.cp = { x: it.x, y: it.y, a: p.a, ammo: Object.assign({}, p.ammo) };
        it.got = 1;
        ev('checkpoint', { j });
      } else if (k === 'E') {
        // cesto dell'arena: un po' di tutto, torna pieno dopo 14 s
        if (it.wait > 0) continue;
        WGIFT.forEach(([a, n], w) => { if (p.has[w]) p.ammo[a] = Math.min(AMMO_MAX[a], p.ammo[a] + Math.ceil(n * 0.6)); });
        it.wait = 14;
        ev('pickup', { k: 'basket', j });
      }
    }
    for (let j = 0; j < s.items.length; j++) { const it = s.items[j]; if (it.k === 'E' && it.wait > 0) it.wait -= DT; }
  }
  function took(s, it, type, o) { it.got = 1; o.j = s.items.indexOf(it); ev(type, o); }

  function zones(s, M) {
    const i = cellAt(M, s.p.x, s.p.y);
    if (i < 0) return;
    const sid = M.secret[i];
    if (sid >= 0 && !s.secrets[sid]) { s.secrets[sid] = 1; ev('secret', { sid }); }
    if (M.arena[i] && s.boss >= 0 && !s.bossAwake) {
      s.bossAwake = 1;
      const b = s.mobs[s.boss];
      if (b.st === 'idle') { b.st = 'chase'; b.act = 1.5; }
      ev('bossWake');
    }
  }

  /* lanci */
  function fire(s, M, inp) {
    const p = s.p;
    if (!inp || !inp.fire || p.cd > 0) return;
    const W = WEAPONS[p.w];
    if (p.ammo[W.ammo] <= 0) {
      // finite: passa da solo al primo lanciatore con munizioni
      const alt = WEAPONS.findIndex((w, k) => p.has[k] && p.ammo[w.ammo] > 0);
      if (alt >= 0) { p.w = alt; p.cd = 0.25; ev('swap', { w: alt, auto: 1 }); }
      else { p.cd = 0.6; ev('empty'); }
      return;
    }
    p.ammo[W.ammo]--;
    p.cd = W.cd;
    s.moves++;
    // mira assistita: un animale vicino al mirino (±0,13 rad) e visibile → direzione e altezza verso di lui
    let aim = p.a, tz = p.z + EYE - 0.12, best = 0.13, td = 0;
    for (let i = 0; i < s.mobs.length; i++) {
      const m = s.mobs[i];
      if (!targetable(m)) continue;
      const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy);
      if (d > 16 || d < 0.05) continue;
      const da = Math.abs(norm(Math.atan2(dy, dx) - p.a));
      const tol = best + Math.min(0.12, 0.3 / d);
      if (da < tol && los(s, M, p.x, p.y, m.x, m.y)) { best = da; aim = Math.atan2(dy, dx); tz = m.z + hOf(m) * 0.5; td = d; }
    }
    if (best >= 0.13 && td === 0) aim = p.a;
    const z0 = p.z + EYE - 0.12;
    for (let k = 0; k < W.n; k++) {
      let a = aim;
      if (W.n > 1) a += (k - (W.n - 1) / 2) * W.spread;
      else if (W.spread) { p.alt = (p.alt + 1) % 4; a += [0, 1, -1, 0.5][p.alt] * W.spread; }
      const dz = td > 0 ? (tz - z0) / td : 0;
      s.shots.push({ x: p.x + Math.cos(a) * 0.3, y: p.y + Math.sin(a) * 0.3, z: z0, dx: Math.cos(a), dy: Math.sin(a), dz, w: p.w, ttl: 2.2, sp: W.speed });
    }
    ev('throw', { w: p.w });
    // il rumore sveglia gli animali vicini
    for (let i = 0; i < s.mobs.length; i++) { const m = s.mobs[i]; if (m.st === 'idle' && !m.boss && Math.hypot(m.x - p.x, m.y - p.y) < 6) wake(s, m); }
  }
  const targetable = (m) => m.st !== 'sleep' && m.st !== 'yawn' && m.st !== 'under' && m.st !== 'dig';
  const hOf = (m) => (m.boss ? BOSSES[m.k].h : KINDS[m.k].h);
  const rOf = (m) => (m.boss ? BOSSES[m.k].r : KINDS[m.k].r);
  const favOf = (m) => (m.boss ? BOSSES[m.k].fav : KINDS[m.k].fav);
  function wake(s, m) {
    if (m.st !== 'idle') return;
    if (m.boss) return;
    m.st = m.k === 'mole' ? 'under' : m.k === 'hamster' ? 'roll' : m.k === 'penguin' ? 'waddle' : 'chase';
    m.t = 0;
    if (m.k === 'hamster') { const a = Math.atan2(s.p.y - m.y, s.p.x - m.x); m.vx = Math.cos(a); m.vy = Math.sin(a); }
  }

  // fra due punti di un proiettile: si passa in diagonale fra due caselle piene (spigolo)? Allora si ferma
  function cornerHit(M, x0, y0, x1, y1) {
    const ax = Math.floor(x0), ay = Math.floor(y0), bx = Math.floor(x1), by = Math.floor(y1);
    if (ax === bx || ay === by) return false;
    const i = cellAt(M, bx, ay), j = cellAt(M, ax, by);
    return i < 0 || j < 0 || !!M.solid[i] || !!M.solid[j];
  }
  function shots(s, M) {
    for (let j = s.shots.length - 1; j >= 0; j--) {
      const b = s.shots[j];
      let gone = false;
      // passi di al massimo 0,06 caselle: non attraversano muri, spigoli e porte chiuse
      const nsub = Math.max(2, Math.ceil((b.sp * DT) / 0.06));
      for (let sub = 0; sub < nsub && !gone; sub++) {
        const d = b.sp * DT / nsub, ox = b.x, oy = b.y;
        b.x += b.dx * d; b.y += b.dy * d; b.z += b.dz * d;
        b.ttl -= DT / nsub;
        const i = cellAt(M, b.x, b.y);
        if (i < 0 || M.solid[i] || cornerHit(M, ox, oy, b.x, b.y) || b.z < F(s, M, i) || b.z > C(s, M, i) || b.ttl <= 0) { b.x = ox; b.y = oy; gone = true; splash(s, M, b, null); break; }
        for (let k = 0; k < s.mobs.length; k++) {
          const m = s.mobs[k];
          if (!targetable(m)) continue;
          const rr = rOf(m) + 0.1;
          if (Math.abs(m.x - b.x) > rr || Math.abs(m.y - b.y) > rr) continue;
          if ((m.x - b.x) ** 2 + (m.y - b.y) ** 2 > rr * rr) continue;
          const z0 = m.z - (m.st === 'leap' ? 0 : 0.05), z1 = m.z + hOf(m) + 0.15;
          if (b.z < z0 - 0.15 || b.z > z1) continue;
          feed(s, M, m, k, b.w, WEAPONS[b.w].food);
          splash(s, M, b, m);
          gone = true;
          break;
        }
      }
      if (gone) s.shots.splice(j, 1);
    }
  }
  function splash(s, M, b, hit) {
    const W = WEAPONS[b.w];
    if (!W.splash) return;
    ev('splash', { x: b.x, y: b.y, z: b.z });
    for (let k = 0; k < s.mobs.length; k++) {
      const m = s.mobs[k];
      if (m === hit || !targetable(m)) continue;
      if (Math.hypot(m.x - b.x, m.y - b.y) < W.splash && los(s, M, b.x, b.y, m.x, m.y)) feed(s, M, m, k, b.w, W.splashFood);
    }
  }
  function feed(s, M, m, k, w, food) {
    const W = WEAPONS[w], fav = favOf(m) === W.ammo;
    m.fed = Math.min(m.hunger, m.fed + food * (fav ? 2 : 1));
    m.eat = 0.35;
    if (W.slow) m.slow = W.slow;
    if (m.k === 'fox') m.vis = 2.5;
    if (m.st === 'idle') { if (m.boss) { m.st = 'chase'; m.act = 1.2; if (!s.bossAwake) { s.bossAwake = 1; ev('bossWake'); } } else wake(s, m); }
    ev('gnam', { m: k, fav, boss: m.boss, f: m.fed / m.hunger });
    if (m.boss) {
      const ph = m.fed >= m.hunger * 2 / 3 ? 2 : m.fed >= m.hunger / 3 ? 1 : 0;
      if (ph > m.ph) { m.ph = ph; m.pi = 0; ev('bossPhase', { ph }); }
    }
    if (m.fed >= m.hunger - 1e-6) {
      m.fed = m.hunger;
      m.st = 'yawn'; m.t = 1.1; m.z = Math.max(floorUnder(s, M, m.x, m.y, 0.1), m.z);
      ev('yawn', { m: k, boss: m.boss });
    }
  }

  /* animali */
  function mobs(s, M) {
    const p = s.p;
    const fl = fields(s, M);
    const mul = DIFF[s.diff] || DIFF.normal;
    const lapV = 1 + 0.05 * (s.lap || 0);
    for (let k = 0; k < s.mobs.length; k++) {
      const m = s.mobs[k];
      if (m.st === 'sleep') continue;
      if (m.st === 'yawn') {
        m.t -= DT;
        if (m.flyz == null && isFly(m)) m.z = Math.max(floorUnder(s, M, m.x, m.y, 0.1), m.z - DT * 1.2);
        if (m.t <= 0) {
          m.st = 'sleep'; m.z = floorUnder(s, M, m.x, m.y, 0.1);
          settle(s, M, m);
          if (!m.minion) s.slept++;
          ev('asleep', { m: k, boss: m.boss });
          if (m.boss) {
            s.exitOpen = 1; openGates(s, M); ev('bossAsleep'); ev('exitOpen');
            // il boss dorme: anche gli aiutanti che ha chiamato sbadigliano e si addormentano (tutti a nanna)
            s.mobs.forEach((o) => { if (o.minion && awake(o)) { o.fed = o.hunger; o.st = 'yawn'; o.t = 1.1; } });
          }
        }
        continue;
      }
      if (m.eat > 0) m.eat -= DT;
      if (m.slow > 0) m.slow -= DT;
      if (m.cd > 0) m.cd -= DT;
      if (m.vis > 0 && m.k === 'fox') m.vis -= DT;
      const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy);
      // risveglio: vicino, oppure vede Hari (controllo a turno, 4 volte al secondo)
      if (m.st === 'idle') {
        if (m.boss) continue;
        if (d < 2.6 || ((s.tick + k) % 15 === 0 && d < 11 && los(s, M, m.x, m.y, p.x, p.y))) wake(s, m);
        else continue;
      }
      const sp = (m.boss ? BOSSES[m.k].v * (1 + 0.18 * m.ph) : KINDS[m.k].v) * mul.v * lapV * (m.slow > 0 ? 0.45 : 1) * (m.eat > 0 ? 0.5 : 1);
      if (m.boss) { bossAI(s, M, m, k, d, dx, dy, sp, fl); }
      else kindAI(s, M, m, k, d, dx, dy, sp, fl);
      // merenda rubata (a contatto, se alla stessa altezza)
      if (m.st !== 'under' && m.st !== 'dig' && m.st !== 'back' && m.cd <= 0 && m.st !== 'leap') {
        const reach = rOf(m) + PR + 0.12;
        const zOk = isFly(m) ? m.z < p.z + 1.2 : Math.abs(m.z - p.z) < 0.55 || (m.boss && Math.abs(m.z - p.z) < 1);
        if (d < reach && zOk) steal(s, m, k, mul);
      }
    }
    // separazione: due animali non stanno mai uno dentro l'altro (stessa altezza); chi dorme, il panda seduto e i boss
    // non si spostano, gli altri sì; due passate, sempre senza entrare nei muri
    for (let pass = 0; pass < 2; pass++) {
      for (let a = 0; a < s.mobs.length; a++) {
        const A = s.mobs[a];
        if (!solidMob(A)) continue;
        const fa = fixedMob(A);
        for (let b = a + 1; b < s.mobs.length; b++) {
          const B = s.mobs[b];
          if (!solidMob(B)) continue;
          const fb = fixedMob(B);
          if (fa && fb) continue;
          const ddx = B.x - A.x, ddy = B.y - A.y, rr = rOf(A) + rOf(B);
          if (Math.abs(ddx) > rr || Math.abs(ddy) > rr) continue;
          if (!zOver(A.z, hOf(A), B.z, hOf(B))) continue;
          let dd = Math.hypot(ddx, ddy);
          if (dd >= rr) continue;
          let ux, uy;
          if (dd < 1e-4) { ux = Math.cos(a * 2.4); uy = Math.sin(a * 2.4); dd = 0; } else { ux = ddx / dd; uy = ddy / dd; }
          const over = rr - dd + 0.002;
          const ka = fa ? 0 : fb ? 1 : 0.5;
          if (ka) nudge(s, M, A, -ux * over * ka, -uy * over * ka);
          // quel che resta (A contro un muro o un altro animale) lo fa B, e viceversa; mai spinti dentro un terzo
          let rest = rr - Math.hypot(B.x - A.x, B.y - A.y) + 0.002;
          if (rest > 0 && !fb) nudge(s, M, B, ux * rest, uy * rest);
          rest = rr - Math.hypot(B.x - A.x, B.y - A.y) + 0.002;
          if (rest > 0 && !fa) nudge(s, M, A, -ux * rest, -uy * rest);
        }
      }
    }
  }
  // non si sposta nelle separazioni: chi dorme, il panda seduto, il boss (chi sbadiglia sì: scende piano e si fa posto)
  const fixedMob = (m) => (m.boss && m.st !== 'yawn') || m.st === 'sleep' || (m.k === 'panda' && m.st === 'sit');
  // chi si addormenta (chi vola scende a terra) si sposta un poco se sotto c'è già qualcuno: mai uno sopra l'altro
  function settle(s, M, m) {
    if (clearSpot(s, m)) return;
    const r = rOf(m), x0 = m.x, y0 = m.y, zf = floorUnder(s, M, x0, y0, r);
    for (let k = 1; k <= 40; k++) {
      const a = k * 2.399, d = 0.04 * k, x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d;
      if (!fits(s, M, x, y, r, zf, STEP, Math.min(PH, hOf(m)), false)) continue;
      m.x = x; m.y = y;
      if (clearSpot(s, m)) { m.z = floorUnder(s, M, x, y, 0.1); return; }
    }
    m.x = x0; m.y = y0;
  }
  // posto libero per spuntare da sotto terra (talpa, boss che si immerge): nessuno sopra, Hari compreso
  function clearSpot(s, m) {
    const r = rOf(m), h = hOf(m), p = s.p;
    if (zOver(p.z, PH, m.z, h) && Math.hypot(m.x - p.x, m.y - p.y) < r + PR) return false;
    for (let i = 0; i < s.mobs.length; i++) {
      const o = s.mobs[i];
      if (o === m || !solidMob(o)) continue;
      if (Math.hypot(m.x - o.x, m.y - o.y) < r + rOf(o) && zOver(m.z, h, o.z, hOf(o))) return false;
    }
    return true;
  }
  const isFly = (m) => (m.boss ? !!BOSSES[m.k].fly : !!KINDS[m.k].fly);
  // sposta un animale di (ox, oy), un asse alla volta: mai dentro i muri, mai dentro Hari, mai più dentro un altro animale
  // (sep = spinta della separazione: allora si guardano solo muri e Hari)
  function nudge(s, M, m, ox, oy, sep, hx, hy) {
    const r = rOf(m), h = Math.min(PH, hOf(m)), fly = isFly(m);
    const zf = fly ? 0 : floorUnder(s, M, m.x, m.y, r);
    let moved = false;
    if (ox && fits(s, M, m.x + ox, m.y, r, zf, STEP, h, fly) && free(s, m, m.x + ox, m.y, sep, hx, hy)) { m.x += ox; moved = true; }
    if (oy && fits(s, M, m.x, m.y + oy, r, zf, STEP, h, fly) && free(s, m, m.x, m.y + oy, sep, hx, hy)) { m.y += oy; moved = true; }
    return moved;
  }
  // il punto (x, y) è libero per m? Non si avvicina a Hari oltre il contatto e non entra di più in un altro animale
  function free(s, m, x, y, sep, hx, hy) {
    const p = s.p, r = rOf(m), h = hOf(m);
    if (hx == null) { hx = p.x; hy = p.y; }
    if (zOver(p.z, PH, m.z, h)) {
      const rr = r + PR, dx = x - hx, dy = y - hy, d2 = dx * dx + dy * dy;
      if (d2 < rr * rr && d2 < (m.x - hx) ** 2 + (m.y - hy) ** 2) return false;
    }
    if (sep) return true;
    for (let i = 0; i < s.mobs.length; i++) {
      const o = s.mobs[i];
      if (o === m || !solidMob(o)) continue;
      const rr = r + rOf(o) - 0.01, dx = x - o.x, dy = y - o.y;
      if (Math.abs(dx) > rr || Math.abs(dy) > rr) continue;
      const d2 = dx * dx + dy * dy;
      if (d2 < rr * rr && d2 < (m.x - o.x) ** 2 + (m.y - o.y) ** 2 && zOver(m.z, h, o.z, hOf(o))) return false;
    }
    return true;
  }
  // passo in direzione (ux, uy) a velocità sp; ritorna false se un muro lo ferma
  function walk(s, M, m, ux, uy, sp) {
    const st = sp * DT;
    const okx = nudge(s, M, m, ux * st, 0);
    const oky = nudge(s, M, m, 0, uy * st);
    if (Math.abs(ux) > 0.01 || Math.abs(uy) > 0.01) m.a = Math.atan2(uy, ux);
    settleZ(s, M, m);
    return (Math.abs(ux) < 0.3 || okx) && (Math.abs(uy) < 0.3 || oky);
  }
  function settleZ(s, M, m) {
    const f = floorUnder(s, M, m.x, m.y, rOf(m) * 0.8);
    const fly = m.boss ? BOSSES[m.k].fly : KINDS[m.k].fly;
    const want = f + (fly ? m.flyz != null ? m.flyz : fly : 0);
    if (m.st === 'leap') return;
    const z0 = m.z;
    m.z += (want - m.z) * Math.min(1, DT * (fly ? 3 : 12));
    // chi vola non scende sulla testa di un altro animale (né di Hari): resta sopra
    if (fly && m.z < z0) {
      const r = rOf(m), h = hOf(m), p = s.p;
      if (zOver(p.z, PH, m.z, h) && !zOver(p.z, PH, z0, h) && Math.hypot(m.x - p.x, m.y - p.y) < r + PR) m.z = z0;
      for (let i = 0; i < s.mobs.length && m.z < z0; i++) {
        const o = s.mobs[i];
        if (o === m || !solidMob(o)) continue;
        if (Math.hypot(m.x - o.x, m.y - o.y) < r + rOf(o) && zOver(m.z, h, o.z, hOf(o)) && !zOver(z0, h, o.z, hOf(o))) m.z = z0;
      }
    }
    const c = C(s, M, cellAt(M, m.x, m.y));
    if (m.z + hOf(m) > c) m.z = Math.max(f, c - hOf(m));
  }
  // direzione verso Hari: in vista e vicino = dritto, altrimenti il campo di flusso
  const TW = { x: 0, y: 0 };
  const tw = (x, y) => { TW.x = x; TW.y = y; return TW; };
  function towards(s, M, m, fl, d, dx, dy) {
    const fly = isFly(m);
    const D = fly ? fl.fly : fl.walk;
    const c = cellAt(M, m.x, m.y);
    if (d < 1.4 || (d < 7 && (s.tick + c) % 4 !== 9 && clearPath(s, M, m, fly))) return tw(dx / (d || 1), dy / (d || 1));
    if (c < 0 || D[c] >= 32000) return tw(dx / (d || 1), dy / (d || 1));
    const W = M.W, x = c % W, y = (c / W) | 0;
    let best = D[c], bx = 0, by = 0;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      if (!ox && !oy) continue;
      const nx = x + ox, ny = y + oy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= M.H) continue;
      const n = ny * W + nx;
      if (ox && oy && (D[y * W + nx] >= 32000 || D[ny * W + x] >= 32000)) continue;   // niente angoli tagliati
      const v = D[n] + (ox && oy ? 0.4 : 0);
      if (v < best) { best = v; bx = nx + 0.5; by = ny + 0.5; }
    }
    if (!bx) return tw(dx / (d || 1), dy / (d || 1));
    const ex = bx - m.x, ey = by - m.y, e = Math.hypot(ex, ey) || 1;
    return tw(ex / e, ey / e);
  }
  // tragitto dritto senza gradini troppo alti fino a Hari?
  function clearPath(s, M, m, fly) {
    const p = s.p, dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy), n = Math.ceil(d * 3);
    let zf = floorUnder(s, M, m.x, m.y, 0.05), prev = cellAt(M, m.x, m.y);
    for (let k = 1; k <= n; k++) {
      const t = k / n, i = cellAt(M, m.x + dx * t, m.y + dy * t);
      if (i === prev) continue;
      if (i < 0 || !passMob(s, M, prev, i, fly)) return false;
      // anche le caselle a fianco (il corpo è largo)
      prev = i; zf = F(s, M, i);
    }
    return zf > -9;
  }

  function kindAI(s, M, m, k, d, dx, dy, sp, fl) {
    m.t += DT;
    const p = s.p;
    switch (m.k) {
      case 'raccoon':
        if (m.st === 'back') { const u = d || 1; walk(s, M, m, -dx / u, -dy / u, sp * 1.1); if ((m.t -= 2 * DT) <= 0) { m.st = 'chase'; m.t = 0; } return; }
        break;
      case 'squirrel': {
        if (m.st === 'back') break;
        const { x: ux, y: uy } = towards(s, M, m, fl, d, dx, dy);
        const z = Math.sin(s.t * 5 + k) * 0.8;
        const c = Math.cos(z), sn = Math.sin(z);
        if (!walk(s, M, m, ux * c - uy * sn, ux * sn + uy * c, sp)) walk(s, M, m, ux, uy, sp);
        return;
      }
      case 'fox':
        if (m.st === 'chase') { m.hide = d > 3.2 && m.vis <= 0 ? 1 : 0; if (m.hide) sp *= 1.2; }
        break;
      case 'mole':
        if (m.st === 'under') {
          const { x: ux, y: uy } = towards(s, M, m, fl, d, dx, dy);
          walk(s, M, m, ux, uy, sp);
          if (d < 1.7 && m.t > 1.2 && clearSpot(s, m)) { m.st = 'up'; m.t = 0; ev('pop', { m: k }); }
          return;
        }
        if (m.st === 'up') { if (m.t > 3.2) { m.st = 'under'; m.t = 0; } return; }
        if (m.st === 'back' && !clearSpot(s, m)) { m.st = 'under'; m.t = 0; return; }
        if (m.st === 'back') break;
        m.st = 'under';
        return;
      case 'octopus': {
        if (m.st === 'back') break;
        const seeing = d < 9 && los(s, M, m.x, m.y, p.x, p.y);
        if (seeing && d < 3) walk(s, M, m, -dx / d, -dy / d, sp);
        else if (!seeing || d > 5.5) { const { x: ux, y: uy } = towards(s, M, m, fl, d, dx, dy); walk(s, M, m, ux, uy, sp); }
        else m.a = Math.atan2(dy, dx);
        if (seeing && m.t > 2.3) { m.t = 0; blob(s, m, 'ink', Math.atan2(dy, dx), 4.2, 0.35); }
        return;
      }
      case 'goat': {
        if (m.st === 'charge') {
          if (!walk(s, M, m, m.vx, m.vy, 5 * (DIFF[s.diff] || DIFF.normal).v) || m.t > 1.4) { m.st = 'dizzy'; m.t = 0; ev('bonk', { m: k }); }
          return;
        }
        if (m.st === 'dizzy') { if (m.t > 1.3) { m.st = 'chase'; m.t = 0; } return; }
        if (m.st === 'aim') { m.a = Math.atan2(dy, dx); if (m.t > 0.55) { m.st = 'charge'; m.t = 0; m.vx = dx / d; m.vy = dy / d; } return; }
        if (m.st === 'chase' && m.t > 1.5 && d < 7 && d > 1.5 && los(s, M, m.x, m.y, p.x, p.y) && clearPath(s, M, m, false)) { m.st = 'aim'; m.t = 0; return; }
        break;
      }
      case 'penguin': {
        if (m.st === 'slide') {
          if (!walk(s, M, m, m.vx, m.vy, 4.3 * (DIFF[s.diff] || DIFF.normal).v * (m.slow > 0 ? 0.45 : 1)) || m.t > 2.2) { m.st = 'waddle'; m.t = 0; }
          return;
        }
        if (m.st === 'waddle' || m.st === 'chase') {
          const { x: ux, y: uy } = towards(s, M, m, fl, d, dx, dy);
          walk(s, M, m, ux, uy, sp);
          if (m.t > 0.7) {
            m.st = 'slide'; m.t = 0;
            if (Math.abs(ux) > Math.abs(uy)) { m.vx = Math.sign(ux); m.vy = 0; } else { m.vx = 0; m.vy = Math.sign(uy); }
          }
          return;
        }
        break;
      }
      case 'panda':
        if (m.st === 'sit') { m.a = Math.atan2(dy, dx); return; }
        break;
      case 'hamster': {
        if (m.st === 'roll') {
          // rotola e rimbalza sui muri, girando un poco verso Hari
          const want = Math.atan2(dy, dx), cur = Math.atan2(m.vy, m.vx), da = norm(want - cur), turn = clamp(da, -1.1 * DT, 1.1 * DT);
          const na = cur + turn;
          m.vx = Math.cos(na); m.vy = Math.sin(na);
          const st = sp * DT, r = rOf(m), zf = floorUnder(s, M, m.x, m.y, r);
          const hh = Math.min(PH, hOf(m));
          if (fits(s, M, m.x + m.vx * st, m.y, r, zf, STEP, hh, false) && free(s, m, m.x + m.vx * st, m.y)) m.x += m.vx * st; else { m.vx = -m.vx; ev('boing', { m: k }); }
          if (fits(s, M, m.x, m.y + m.vy * st, r, zf, STEP, hh, false) && free(s, m, m.x, m.y + m.vy * st)) m.y += m.vy * st; else { m.vy = -m.vy; ev('boing', { m: k }); }
          m.a = Math.atan2(m.vy, m.vx);
          settleZ(s, M, m);
          return;
        }
        if (m.st === 'back') break;
        m.st = 'roll';
        return;
      }
      case 'owl':
        m.flyz = d < 2.6 ? 0.25 : 0.8;
        break;
      case 'bee': {
        if (m.st === 'back') break;
        const { x: ux, y: uy } = towards(s, M, m, fl, d, dx, dy);
        const z = Math.sin(s.t * 7 + k * 1.7) * 0.9;
        const c = Math.cos(z), sn = Math.sin(z);
        m.flyz = 0.45 + 0.2 * Math.sin(s.t * 4 + k);
        walk(s, M, m, ux * c - uy * sn, ux * sn + uy * c, sp);
        return;
      }
      default: break;
    }
    if (m.st === 'back') {
      const u = d || 1;
      walk(s, M, m, -dx / u, -dy / u, sp * 0.8);
      if ((m.t -= 2 * DT) <= 0) { m.st = m.k === 'panda' ? 'sit' : m.k === 'hamster' ? 'roll' : m.k === 'mole' ? 'under' : 'chase'; m.t = 0; }
      return;
    }
    const { x: ux, y: uy } = towards(s, M, m, fl, d, dx, dy);
    if (d > rOf(m) + PR + 0.05) walk(s, M, m, ux, uy, sp);
    else m.a = Math.atan2(dy, dx);
  }

  function steal(s, m, k, mul) {
    const p = s.p, K = m.boss ? BOSSES[m.k] : KINDS[m.k];
    m.cd = m.boss ? 1.3 : 1.2;
    if (K.ammo) {
      const W = WEAPONS[p.w], take = Math.min(K.ammo, p.ammo[W.ammo]);
      p.ammo[W.ammo] -= take;
      ev('stealAmmo', { m: k, n: take, a: W.ammo });
      m.st = 'back'; m.t = 2.5;
      return;
    }
    const e = Math.round(K.steal * mul.steal);
    p.e = Math.max(0, p.e - e);
    p.hurt = 0.4;
    ev('steal', { m: k, e });
    if (m.k === 'goat' && m.st === 'charge') { m.st = 'dizzy'; m.t = 0; return; }
    if (!m.boss && m.k !== 'panda') { m.st = 'back'; m.t = 0.8; }
    else if (m.k === 'panda') { m.st = 'sit'; }
  }

  /* boss */
  function bossAI(s, M, m, k, d, dx, dy, sp, fl) {
    const B = BOSSES[m.k], p = s.p;
    m.t += DT;
    if (m.st === 'stomp') {
      if (m.t > 0.6) { const n = s.diff === 'hard' ? 14 : s.diff === 'easy' ? 8 : 11; for (let j = 0; j < n; j++) blob(s, m, B.blob, (j / n) * Math.PI * 2 + m.pi, 3, 0.25); m.st = 'chase'; m.t = 0; ev('stomp', { m: k }); }
      return;
    }
    if (m.st === 'charge') {
      if (m.t < 0.5) { m.a = Math.atan2(dy, dx); m.vx = dx / (d || 1); m.vy = dy / (d || 1); return; }
      if (!walk(s, M, m, m.vx, m.vy, 4.4 * (DIFF[s.diff] || DIFF.normal).v) || m.t > 1.7) { m.st = 'dizzy'; m.t = 0; ev('bonk', { m: k }); }
      return;
    }
    if (m.st === 'dizzy') { if (m.t > 1.1) { m.st = 'chase'; m.t = 0; } return; }
    if (m.st === 'leap') {
      // salto ad arco verso il punto scelto
      const T = 0.9, u = Math.min(1, m.t / T);
      const nx = m.lx0 + (m.lx - m.lx0) * u, ny = m.ly0 + (m.ly - m.ly0) * u;
      if (fits(s, M, nx, m.y, B.r, -9, 9, 0.5, true) && free(s, m, nx, m.y)) m.x = nx;
      if (fits(s, M, m.x, ny, B.r, -9, 9, 0.5, true) && free(s, m, m.x, ny)) m.y = ny;
      m.z = floorUnder(s, M, m.x, m.y, B.r * 0.8) + Math.sin(u * Math.PI) * 1.3;
      if (u >= 1) { m.st = 'chase'; m.t = 0; m.z = floorUnder(s, M, m.x, m.y, B.r * 0.8); ev('stomp', { m: k, small: 1 }); }
      return;
    }
    if (m.st === 'dig') {
      // sottoterra: si avvicina a Hari senza farsi vedere, poi spunta a 2 caselle
      const { x: ux, y: uy } = towards(s, M, m, fl, d, dx, dy);
      walk(s, M, m, ux, uy, sp * 1.6);
      if ((m.t > 1.7 || d < 2.2) && clearSpot(s, m)) { m.st = 'chase'; m.t = 0; m.cd = 0.6; const n = 8; for (let j = 0; j < n; j++) blob(s, m, B.blob, (j / n) * Math.PI * 2, 2.6, 0.2); ev('pop', { m: k, boss: 1 }); }
      return;
    }
    if (m.st === 'spit') {
      if (m.t > 0.45) {
        const a = Math.atan2(dy, dx);
        const n = m.ph >= 2 ? 5 : 3;
        for (let j = 0; j < n; j++) blob(s, m, B.blob, a + (j - (n - 1) / 2) * 0.22, 4.6, 0.6);
        m.st = 'chase'; m.t = 0;
        ev('spit', { m: k });
      }
      return;
    }
    if (m.st === 'back') { const u = d || 1; walk(s, M, m, -dx / u, -dy / u, sp); if ((m.t -= 2 * DT) <= 0) { m.st = 'chase'; m.t = 0; } return; }
    // inseguimento + scelta del prossimo schema
    if (m.st !== 'chase') m.st = 'chase';
    const { x: ux, y: uy } = towards(s, M, m, fl, d, dx, dy);
    if (d > B.r + PR + 0.1) walk(s, M, m, ux, uy, sp); else m.a = Math.atan2(dy, dx);
    m.act -= DT;
    if (m.act > 0) return;
    const list = B.phases[m.ph];
    const pat = list[m.pi % list.length];
    m.pi++;
    m.act = [2.6, 2.2, 1.8][m.ph] * (s.diff === 'easy' ? 1.25 : s.diff === 'hard' ? 0.85 : 1);
    m.t = 0;
    const seeing = los(s, M, m.x, m.y, p.x, p.y);
    if (pat === 'stomp') m.st = 'stomp';
    else if (pat === 'spit') { if (seeing) m.st = 'spit'; }
    else if (pat === 'charge') { if (seeing && d > 1.6) { m.st = 'charge'; ev('roar', { m: k }); } }
    else if (pat === 'leap') {
      if (seeing && d > 1.5) {
        m.st = 'leap'; m.lx0 = m.x; m.ly0 = m.y;
        // atterra a ~1 casella da Hari, dove c'è posto
        const back = Math.min(d, B.r + PR + 0.35);
        m.lx = p.x - (dx / d) * back; m.ly = p.y - (dy / d) * back;
        if (!fits(s, M, m.lx, m.ly, B.r, -9, 9, 0.5, true)) { m.lx = m.x; m.ly = m.y; }
        ev('roar', { m: k });
      }
    } else if (pat === 'burrow') { m.st = 'dig'; ev('dig', { m: k }); }
    else if (pat === 'summon') summon(s, M, m);
    else if (pat === 'cloud') { blob(s, m, B.blob, 0, 0, 0, { x: p.x, y: p.y, ttl: 4.5, r: 0.9, cloud: 1 }); ev('cloud', { m: k }); }
  }
  function summon(s, M, m) {
    const B = BOSSES[m.k];
    if (!B.minion) return;
    const alive = s.mobs.filter((x) => x.minion && x.st !== 'sleep').length;
    if (alive >= 3) return;
    const mul = DIFF[s.diff] || DIFF.normal;
    let made = 0;
    for (let j = 0; j < 8 && made < 2; j++) {
      const a = j * Math.PI / 4 + m.pi, x = m.x + Math.cos(a) * (B.r + 0.6), y = m.y + Math.sin(a) * (B.r + 0.6);
      const K = KINDS[B.minion];
      if (!fits(s, M, x, y, K.r, floorUnder(s, M, m.x, m.y, 0.2), STEP, K.fly ? 0.5 : PH, !!K.fly)) continue;
      const n = mkMob(B.minion, x, y, M, s, mul, false);
      if (!clearSpot(s, n)) continue;
      n.minion = 1; n.hunger = Math.max(1, Math.round(n.hunger * 0.6));
      wake(s, n);
      s.mobs.push(n);
      made++;
    }
    if (made) ev('summon', { m: s.mobs.indexOf(m) });
  }
  function openGates(s, M) { M.dyns.forEach((d, k) => { if (d.type === 'door' && d.key === 'g') openDoor(s, M, k); }); }

  /* briciole e pozzanghere appiccicose (mai danni: rubano un po' di merenda e rallentano) */
  function blob(s, m, kind, a, sp, dmg, o) {
    const b = { k: kind, x: m.x + Math.cos(a) * (rOf(m) * 0.8), y: m.y + Math.sin(a) * (rOf(m) * 0.8), z: m.z + hOf(m) * 0.45,
      dx: Math.cos(a), dy: Math.sin(a), sp, ttl: 3.5, r: 0.18, dmg: 1 };
    if (o) Object.assign(b, o);
    if (!o) { const M0 = mapOf(s.level), ci = cellAt(M0, b.x, b.y); if (ci < 0 || M0.solid[ci]) { b.x = m.x; b.y = m.y; } }
    b.e = Math.round((b.cloud ? 4 : m.boss ? 6 : 5) * (DIFF[s.diff] || DIFF.normal).steal);
    s.blobs.push(b);
  }
  function blobs(s, M) {
    const p = s.p;
    for (let j = s.blobs.length - 1; j >= 0; j--) {
      const b = s.blobs[j];
      b.ttl -= DT;
      let corner = false;
      if (!b.cloud) {
        const ox = b.x, oy = b.y;
        b.x += b.dx * b.sp * DT; b.y += b.dy * b.sp * DT;
        corner = cornerHit(M, ox, oy, b.x, b.y);
        const want = p.z + 0.35;
        b.z += (want - b.z) * Math.min(1, DT * 1.5);
      }
      const i = cellAt(M, b.x, b.y);
      if (b.ttl <= 0 || i < 0 || M.solid[i] || corner || (!b.cloud && (b.z < F(s, M, i) - 0.05 || b.z > C(s, M, i)))) { s.blobs.splice(j, 1); continue; }
      const rr = b.r + PR;
      if (Math.abs(b.x - p.x) < rr && Math.abs(b.y - p.y) < rr && Math.hypot(b.x - p.x, b.y - p.y) < rr && (b.cloud || Math.abs(b.z - (p.z + 0.35)) < 0.6)) {
        p.stick = Math.max(p.stick, b.cloud ? 0.6 : 2);
        if (!b.hit) { p.e = Math.max(0, p.e - b.e); p.hurt = 0.3; ev('sticky', { k: b.k, e: b.e }); }
        if (b.cloud) b.hit = 1; else { s.blobs.splice(j, 1); }
      }
    }
  }

  /* stanchezza: si riparte dalla bandierina, il mondo resta (gli animali già sazi restano sazi) */
  function tired(s, M) {
    const p = s.p, cp = s.cp;
    s.tired++;
    p.x = cp.x; p.y = cp.y; p.a = cp.a; p.vx = p.vy = 0; p.e = MAXE; p.stick = 0;
    p.z = floorUnder(s, M, p.x, p.y, PR);
    FOODS.forEach((a) => { p.ammo[a] = Math.max(p.ammo[a], cp.ammo[a] || 0); });
    s.blobs.length = 0; s.shots.length = 0;
    s.mobs.forEach((m) => {
      if (m.st === 'sleep' || m.st === 'yawn') return;
      if (m.minion) { m.st = 'sleep'; m.fed = m.hunger; m.gone = 1; return; }
      m.x = m.hx; m.y = m.hy; m.z = floorUnder(s, M, m.x, m.y, 0.1) + (isFly(m) ? (m.boss ? BOSSES[m.k].fly : KINDS[m.k].fly) : 0);
      m.st = m.k === 'panda' ? 'sit' : 'idle'; m.t = 0; m.cd = 1; m.slow = 0;
    });
    s.mobs = s.mobs.filter((m) => !m.gone);
    if (s.boss >= 0) s.boss = s.mobs.findIndex((m) => m.boss);
    if (s.boss >= 0 && s.mobs[s.boss].st !== 'sleep') { s.bossAwake = 0; s.mobs[s.boss].act = 2; s.mobs[s.boss].st = 'idle'; }
    ev('tired');
  }

  /* mappa automatica: caselle viste (raggio 6, con linea di vista) */
  function look(s, M) {
    const p = s.p, x0 = Math.floor(p.x), y0 = Math.floor(p.y);
    for (let y = y0 - 6; y <= y0 + 6; y++) for (let x = x0 - 6; x <= x0 + 6; x++) {
      const i = cellAt(M, x, y);
      if (i < 0 || s.seen[i]) continue;
      if ((x - x0) ** 2 + (y - y0) ** 2 > 40) continue;
      // muri visti dal lato giusto: basta vedere il centro di una casella vicina
      if (los(s, M, p.x, p.y, x + 0.5, y + 0.5) || (M.solid[i] && neighborSeen(s, M, x, y, p))) s.seen[i] = 1;
    }
  }
  function neighborSeen(s, M, x, y, p) {
    const dx = Math.sign(p.x - (x + 0.5)), dy = Math.sign(p.y - (y + 0.5));
    const a = cellAt(M, x + dx, y), b = cellAt(M, x, y + dy);
    return (a >= 0 && !M.solid[a] && los(s, M, p.x, p.y, x + dx + 0.5, y + 0.5)) || (b >= 0 && !M.solid[b] && los(s, M, p.x, p.y, x + 0.5, y + dy + 0.5));
  }

  /* ---------- risultati ---------- */
  const isWon = (s) => !!(s && s.won);
  function progress(s) {
    if (!s) return 0;
    if (s.won) return 1;
    if (s.bossAwake && s.boss >= 0) { const b = s.mobs[s.boss]; return Math.min(0.99, 0.86 + 0.13 * (b.fed / b.hunger)); }
    return Math.min(0.85, 0.8 * (s.slept / Math.max(1, s.total)) + (s.p.keys.length ? 0.03 * s.p.keys.length : 0));
  }
  const par = (s) => { const L = levelData(s.level); return L ? L.par : 300; };
  function rate(s) {
    if (!s) return 0;
    const all = s.slept >= s.total;
    const sec = s.nsec === 0 || s.secrets.filter(Boolean).length * 2 >= s.nsec;
    const fast = s.t <= par(s) && s.tired === 0;
    return 1 + Math.min(2, (all ? 1 : 0) + (sec ? 1 : 0) + (fast ? 1 : 0));
  }
  // salvataggio valido per questa versione dei livelli?
  function okSaved(st) {
    if (!st || st.v !== 1 || st.mv !== MAPV || !st.p || !Array.isArray(st.mobs) || !Array.isArray(st.dyn)) return false;
    const M = mapOf(st.level);
    return !!M && st.dyn.length === M.dyns.length && st.seen.length === M.N && st.sw.length === M.switches.length;
  }
  const available = (level) => !!levelData(level);
  // ripresa: il salvataggio se è di queste mappe, altrimenti (mappe cambiate) lo stesso livello dall'inizio
  function restore(st, level, diff, seed) {
    if (okSaved(st) && !st.won) return st;
    const lv = st && Number.isInteger(st.level) && st.level >= 1 && !st.won ? st.level : level;
    return newLevel(available(lv) ? lv : level, (st && DIFF[st.diff] ? st.diff : diff) || 'normal', seed);
  }

  HH.munch = { DT, STEP, PH, EYE, PR, SPEED, MAXE, NLEV, FOODS, AMMO_MAX, PICK, WEAPONS, WPICK, WGIFT, WFROM, KINDS, BOSSES, DIFF, BYCH,
    PICK, KEYCH, ENTCH, FLOORCH, MAPV, newLevel, step, isWon, progress, rate, par, okSaved, restore, available, levelData, map: (s) => mapOf(s.level), mapOf, F, C, cellAt, fits, floorUnder, los,
    targetable, hOf, rOf, favOf, isFly, lapOf };
})(typeof globalThis !== 'undefined' ? globalThis : window);
