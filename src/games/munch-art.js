/* Hari Merenda — disegni: testi di riserva, texture procedurali dei muri e dei pavimenti, sprite degli animali, dei
 * boss, del cibo e degli oggetti, zampe di Hari col lanciatore, cielo, icone dell'HUD, card e tutorial.
 * Tutti i colori arrivano dai token CSS --mu-* (letti con getComputedStyle dalla UI e passati qui in C): niente colori
 * nel JavaScript. Texture e sprite si disegnano una volta con Canvas 2D e diventano Uint32Array per il motore
 * (munch-render.js). Si carica prima di munch-render.js e munch-ui.js; legge solo HH.i18n.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const label = (k, en) => { const v = HH.i18n && HH.i18n.t ? HH.i18n.t(k) : k; return v && v !== k ? v : en; };
  const EN = {
    mu_board: 'Hari Merenda: left stick to move, drag on the right to look, big button to throw',
    mu_energy: 'Snack energy', mu_asleep: 'Asleep', mu_secrets: 'Secrets', mu_keys: 'Key cookies',
    mu_fire: 'Throw', mu_use: 'Use', mu_swap: 'Change launcher', mu_map: 'Map',
    mu_key: 'Key cookie!', mu_locked: 'Locked: find the key cookie with this shape', mu_lockedg: 'Feed the giant to open it',
    mu_lockeds: 'Find the switch that opens it', mu_secret: 'Secret found!', mu_switch: 'Click! Something opened',
    mu_check: 'Checkpoint!', mu_tired: 'Hari is tired… back to the flag!', mu_stolen: 'Snack stolen!', mu_ammo: 'Food stolen!',
    mu_sticky: 'Sticky!', mu_empty: 'Out of food: find more!', mu_boss: 'A very hungry giant!', mu_exit: 'The exit is open!',
    mu_newl: 'New launcher!', mu_heal: 'Snack kit!', mu_fav: 'Favourite food', mu_done: 'Level complete!',
    mu_tiredn: 'Naps', mu_diff: 'Difficulty', mu_d_easy: 'Easy', mu_d_normal: 'Normal', mu_d_hard: 'Hard',
    mu_diffnote: 'Applies when the level starts again', mu_calm: 'Steady camera (no head bob)', mu_mouse: 'Mouse look',
    mu_rotate: 'Turn the phone for a bigger view', mu_news: 'New friends', mu_bossn: 'Boss',
    mu_lv_1: 'Strawberry Garden', mu_lv_2: 'Cookie Kitchen', mu_lv_3: 'Owl Woods', mu_lv_4: 'Crystal Cave',
    mu_lv_5: 'Seashell Beach', mu_lv_6: 'Snowy Peaks', mu_lv_7: 'Bamboo Garden', mu_lv_8: 'Candy Castle',
    mu_a_bunny: 'Bunny', mu_a_squirrel: 'Squirrel', mu_a_bearcub: 'Bear cub', mu_a_raccoon: 'Raccoon', mu_a_owl: 'Owl',
    mu_a_fox: 'Fox', mu_a_mole: 'Mole', mu_a_octopus: 'Octopus', mu_a_goat: 'Goat', mu_a_penguin: 'Penguin',
    mu_a_panda: 'Panda', mu_a_bee: 'Bees', mu_a_hamster: 'Hamster',
    mu_b_bear: 'Big Bear', mu_b_cat: 'Big Cat', mu_b_frog: 'Big Frog', mu_b_whale: 'Land Whale', mu_b_hippo: 'Big Hippo',
    mu_b_walrus: 'Big Walrus', mu_b_tanuki: 'Big Tanuki', mu_b_dragon: 'Sugar Dragon',
    mu_w_sling: 'Strawberry slingshot', mu_w_candy: 'Candy popper', mu_w_cookie: 'Cookie blaster', mu_w_honey: 'Honey bubbler', mu_w_cake: 'Cake cannon',
    // già tradotte
    time: 'Time', pa_paused: 'Paused', pa_tap: 'Tap to continue', pa_pause: 'Pause', play: 'Play', level: 'Level', er_close: 'Close',
  };
  const L = (k) => label(k, EN[k]);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- token di colore (nomi senza --mu-) ---------- */
  const TOK = ['ink', 'shade', 'hi', 'eye', 'blush', 'white', 'hari', 'hari-2', 'hari-3',
    'bunny', 'bunny-2', 'squirrel', 'squirrel-2', 'bear', 'bear-2', 'raccoon', 'raccoon-2', 'owl', 'owl-2', 'beak', 'fox', 'fox-2',
    'mole', 'mole-2', 'octo', 'octo-2', 'goat', 'goat-2', 'peng', 'peng-2', 'panda', 'panda-2', 'bee', 'bee-2', 'wing', 'ham', 'ham-2', 'ball',
    'cat', 'cat-2', 'frog', 'frog-2', 'whale', 'whale-2', 'hippo', 'hippo-2', 'walrus', 'walrus-2', 'tanuki', 'tanuki-2', 'dragon', 'dragon-2', 'crown',
    'berry', 'leaf', 'candy', 'candy-2', 'cookie', 'choc', 'honey', 'honey-2', 'cake', 'cake-2', 'cream', 'key-r', 'key-u', 'key-y', 'box', 'box-2',
    'inkb', 'jam', 'snowball', 'mud', 'cotton', 'crumb', 'yarn', 'bubble', 'leafb', 'zzz',
    'hedge', 'hedge-2', 'hedge-3', 'fence', 'fence-2', 'brick', 'brick-2', 'mortar', 'trunk', 'trunk-2', 'grass', 'grass-2', 'beams', 'beams-2',
    'door', 'door-2', 'metal', 'wood', 'wood-2', 'dirt', 'dirt-2', 'flower', 'path', 'path-2', 'tile', 'tile-2', 'cab', 'cab-2', 'check', 'check-2',
    'plaster', 'plaster-2', 'rug', 'rug-2', 'moss', 'moss-2', 'leaves', 'leaves-2', 'rock', 'rock-2', 'rock-3', 'crystal', 'crystal-2', 'stone', 'stone-2',
    'plank', 'plank-2', 'shell', 'shell-2', 'stripe', 'stripe-2', 'palm', 'sand', 'sand-2', 'water', 'water-2', 'snow', 'snow-2', 'ice', 'ice-2',
    'logs', 'logs-2', 'pine', 'shoji', 'shoji-2', 'bamboo', 'bamboo-2', 'redwood', 'tatami', 'tatami-2', 'candyw', 'candyw-2', 'choco', 'choco-2',
    'wafer', 'wafer-2', 'cfloor', 'cfloor-2', 'frost', 'frost-2', 'gate', 'switch', 'switch-on', 'lift', 'exit', 'exit-2',
    'sky', 'sky-2', 'cloud', 'star', 'fog', 'fog-dark', 'night',
    // HUD disegnato sul canvas: barre della fame, mappa automatica
    'hunger', 'hunger-bg', 'map-bg', 'map-wall', 'map-floor', 'map-door', 'map-me'];

  /* ---------- aiuti di disegno ---------- */
  const TAU = Math.PI * 2;
  function hash(x, y, k) { let h = (x * 374761393 + y * 668265263 + k * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function ell(g, x, y, rx, ry, fill, stroke, lw) {
    g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.lineWidth = lw || 1.4; g.strokeStyle = stroke; g.stroke(); }
  }
  function rr(g, x, y, w, h, r, fill, stroke, lw) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.lineWidth = lw || 1.4; g.strokeStyle = stroke; g.stroke(); }
  }
  function poly(g, pts, fill, stroke, lw) {
    g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.lineWidth = lw || 1.4; g.strokeStyle = stroke; g.lineJoin = 'round'; g.stroke(); }
  }
  function line(g, x0, y0, x1, y1, c, w) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
  function arc(g, x, y, r, a0, a1, c, w) { g.beginPath(); g.arc(x, y, r, a0, a1); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }

  /* ---------- texture 64×64 ---------- */
  // ogni generatore disegna su g (64×64) con i colori C
  const T = {};
  const fill = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, 64, 64); };
  const dots = (g, c, n, r, k) => { g.fillStyle = c; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(hash(i, k, 1) * 64, hash(i, k, 2) * 64, r * (0.6 + hash(i, k, 3) * 0.8), 0, TAU); g.fill(); } };
  function bricks(g, a, b, mortar, rows, cols, round) {
    fill(g, mortar);
    const h = 64 / rows, w = 64 / cols;
    for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
      const x = c * w + (r % 2 ? w / 2 : 0);
      rr(g, x + 1.2, r * h + 1.2, w - 2.4, h - 2.4, round, hash(r, c, 7) > 0.5 ? a : b);
    }
  }
  function planks(g, a, b, line0, n, vertical) {
    fill(g, a);
    const s = 64 / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 ? b : a;
      if (vertical) g.fillRect(i * s, 0, s, 64); else g.fillRect(0, i * s, 64, s);
      g.fillStyle = line0;
      if (vertical) g.fillRect(i * s, 0, 1.2, 64); else g.fillRect(0, i * s, 64, 1.2);
      // nodi del legno
      ell(g, vertical ? i * s + s / 2 : 10 + hash(i, 3, 4) * 44, vertical ? 10 + hash(i, 5, 6) * 44 : i * s + s / 2, 1.6, 2.4, line0);
    }
  }
  T.hedge = (g, C) => { fill(g, C.hedge); for (let i = 0; i < 26; i++) ell(g, hash(i, 1, 9) * 64, hash(i, 2, 9) * 64, 6, 5, i % 2 ? C['hedge-2'] : C.hedge); dots(g, C['hedge-3'], 7, 2, 4); dots(g, C.hi, 7, 0.8, 4); };
  T.leaves = (g, C) => { fill(g, C.leaves); for (let i = 0; i < 40; i++) { const x = hash(i, 4, 1) * 64, y = hash(i, 5, 1) * 64; g.save(); g.translate(x, y); g.rotate(hash(i, 6, 1) * TAU); ell(g, 0, 0, 5, 2.6, i % 3 ? C['leaves-2'] : C.leaves); g.restore(); } };
  T.fence = (g, C) => { fill(g, C['fence-2']); for (let i = 0; i < 4; i++) { rr(g, i * 16 + 1.5, 2, 13, 62, 4, C.fence, C.ink, 0.8); } g.fillStyle = C['fence-2']; g.fillRect(0, 20, 64, 5); g.fillRect(0, 44, 64, 5); };
  T.brick = (g, C) => bricks(g, C.brick, C['brick-2'], C.mortar, 6, 3, 2);
  T.trunk = (g, C) => { fill(g, C.trunk); for (let i = 0; i < 9; i++) { g.fillStyle = C['trunk-2']; g.fillRect(i * 7 + hash(i, 1, 2) * 3, 0, 2, 64); } for (let i = 0; i < 5; i++) ell(g, hash(i, 2, 3) * 64, hash(i, 3, 3) * 64, 2, 3.4, C['trunk-2']); };
  T.bark = T.trunk;
  T.rock = (g, C) => { fill(g, C['rock-2']); for (let i = 0; i < 16; i++) { const x = hash(i, 1, 5) * 64, y = hash(i, 2, 5) * 64; ell(g, x, y, 9 + hash(i, 3, 5) * 6, 7 + hash(i, 4, 5) * 4, hash(i, 5, 5) > 0.5 ? C.rock : C['rock-3']); } dots(g, C['rock-2'], 20, 1, 8); };
  T.rock2 = (g, C) => { T.rock(g, C); g.fillStyle = C['rock-2']; g.globalAlpha = 0.35; g.fillRect(0, 0, 64, 64); g.globalAlpha = 1; };
  T.rockc = T.rock2;
  T.crystal = (g, C) => { T.rock(g, C); for (let i = 0; i < 5; i++) { const x = 6 + hash(i, 9, 1) * 52, y = 20 + hash(i, 9, 2) * 40, h = 10 + hash(i, 9, 3) * 12; poly(g, [x, y, x + 4, y - h, x + 8, y], C.crystal, C['crystal-2'], 1); line(g, x + 3, y - 2, x + 4, y - h + 3, C.hi, 1); } };
  T.crystalf = (g, C) => { fill(g, C.stone); for (let i = 0; i < 9; i++) { const x = hash(i, 7, 1) * 64, y = hash(i, 7, 2) * 64; poly(g, [x, y - 4, x + 3, y, x, y + 4, x - 3, y], C.crystal); } };
  T.stone = (g, C) => bricks(g, C.stone, C['stone-2'], C['rock-2'], 4, 2, 5);
  T.tiles = (g, C) => { fill(g, C['tile-2']); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) rr(g, x * 16 + 1, y * 16 + 1, 14, 14, 2, (x + y) % 2 ? C.tile : C.tile, null); dots(g, C['tile-2'], 4, 1.4, 3); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x * 3 + y) % 5 === 0) { ell(g, x * 16 + 8, y * 16 + 8, 3, 3, C.blush); } };
  T.cabinet = (g, C) => { fill(g, C['cab-2']); rr(g, 3, 3, 27, 58, 4, C.cab, C.ink, 0.8); rr(g, 34, 3, 27, 58, 4, C.cab, C.ink, 0.8); ell(g, 26, 32, 2, 2, C.metal); ell(g, 38, 32, 2, 2, C.metal); rr(g, 8, 10, 17, 18, 3, null, C['cab-2'], 1.2); rr(g, 39, 10, 17, 18, 3, null, C['cab-2'], 1.2); };
  T.fridge = (g, C) => { fill(g, C.white); rr(g, 2, 2, 60, 22, 5, C.tile, C.ink, 0.8); rr(g, 2, 27, 60, 35, 5, C.tile, C.ink, 0.8); rr(g, 52, 8, 4, 12, 2, C.metal); rr(g, 52, 32, 4, 16, 2, C.metal); ell(g, 18, 40, 5, 5, C.berry); ell(g, 30, 44, 4, 4, C['key-y']); };
  T.checker = (g, C) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? C.check : C['check-2']; g.fillRect(x * 16, y * 16, 16, 16); } };
  T.plaster = (g, C) => { fill(g, C.plaster); dots(g, C['plaster-2'], 18, 1.2, 6); };
  T.rug = (g, C) => { fill(g, C.rug); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 16 + 8, y = j * 16 + 8; poly(g, [x, y - 5, x + 5, y, x, y + 5, x - 5, y], C['rug-2']); } };
  T.grass = (g, C) => { fill(g, C.grass); for (let i = 0; i < 70; i++) { const x = hash(i, 1, 3) * 64, y = hash(i, 2, 3) * 64; line(g, x, y, x + 1, y - 3, C['grass-2'], 1.2); } };
  T.flowers = (g, C) => { T.grass(g, C); for (let i = 0; i < 8; i++) { const x = hash(i, 3, 4) * 60 + 2, y = hash(i, 4, 4) * 60 + 2; for (let k = 0; k < 5; k++) ell(g, x + Math.cos(k * 1.26) * 2.2, y + Math.sin(k * 1.26) * 2.2, 1.6, 1.6, i % 2 ? C.flower : C.white); ell(g, x, y, 1.2, 1.2, C.honey); } };
  T.moss = (g, C) => { fill(g, C.moss); for (let i = 0; i < 20; i++) ell(g, hash(i, 5, 2) * 64, hash(i, 6, 2) * 64, 4, 3, C['moss-2']); };
  T.dirt = (g, C) => { fill(g, C.dirt); dots(g, C['dirt-2'], 30, 1.6, 2); };
  T.path = (g, C) => { fill(g, C['path-2']); for (let i = 0; i < 10; i++) ell(g, hash(i, 1, 8) * 64, hash(i, 2, 8) * 64, 8, 6, C.path, C['path-2'], 1); };
  T.beams = (g, C) => { fill(g, C.beams); g.fillStyle = C['beams-2']; g.fillRect(0, 0, 64, 6); g.fillRect(0, 32, 64, 6); g.fillRect(28, 0, 8, 64); };
  T.logsc = T.beams;
  T.wood = (g, C) => planks(g, C.wood, C['wood-2'], C['beams-2'], 4, false);
  T.planks = (g, C) => planks(g, C.plank, C['plank-2'], C.ink, 5, false);
  T.logs = (g, C) => { planks(g, C.logs, C['logs-2'], C.ink, 4, false); for (let i = 0; i < 4; i++) ell(g, 4, i * 16 + 8, 3, 7, C['logs-2'], C.ink, 0.8); };
  T.redwood = (g, C) => { planks(g, C.redwood, C.redwood, C.ink, 4, true); g.fillStyle = C.ink; g.fillRect(0, 30, 64, 3); };
  T.shell = (g, C) => { T.stone(g, Object.assign({}, C, { stone: C.shell, 'stone-2': C['shell-2'] })); for (let i = 0; i < 4; i++) { const x = 8 + hash(i, 2, 2) * 48, y = 8 + hash(i, 3, 2) * 48; for (let k = 0; k < 5; k++) line(g, x, y + 4, x - 4 + k * 2, y - 3, C.white, 1); } };
  T.stripes = (g, C) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? C.stripe : C['stripe-2']; g.fillRect(0, i * 16, 64, 16); } dots(g, C.hi, 4, 0.8, 1); };
  T.palm = (g, C) => { fill(g, C.palm); for (let i = 0; i < 8; i++) poly(g, [0, i * 8 + 8, 32, i * 8, 64, i * 8 + 8, 64, i * 8 + 10, 32, i * 8 + 2, 0, i * 8 + 10], C['trunk-2']); };
  T.sand = (g, C) => { fill(g, C.sand); dots(g, C['sand-2'], 50, 0.9, 5); };
  T.shellf = (g, C) => { T.sand(g, C); for (let i = 0; i < 4; i++) { const x = hash(i, 8, 1) * 56 + 4, y = hash(i, 8, 2) * 56 + 4; ell(g, x, y, 3, 2.4, C.shell, C['shell-2'], 0.7); } };
  T.water = (g, C) => { fill(g, C.water); for (let y = 0; y < 64; y += 10) for (let x = 0; x < 64; x += 16) arc(g, x + (y % 20 ? 8 : 0), y + 4, 5, Math.PI * 1.15, Math.PI * 1.85, C['water-2'], 1.4); };
  T.snow = (g, C) => { fill(g, C.snow); dots(g, C['snow-2'], 22, 2, 3); dots(g, C.hi, 10, 0.8, 9); };
  T.snowbrick = (g, C) => bricks(g, C.snow, C['snow-2'], C.ice, 4, 2, 6);
  T.ice = (g, C) => { fill(g, C.ice); for (let i = 0; i < 6; i++) { const x = hash(i, 1, 1) * 64, y = hash(i, 2, 1) * 64; line(g, x, y, x + 9, y + 5, C['ice-2'], 1); line(g, x + 9, y + 5, x + 12, y + 14, C['ice-2'], 1); } dots(g, C.hi, 6, 1.2, 2); };
  T.icef = (g, C) => { fill(g, C.ice); for (let i = 0; i < 5; i++) line(g, hash(i, 3, 3) * 64, hash(i, 4, 3) * 64, hash(i, 5, 3) * 64, hash(i, 6, 3) * 64, C['ice-2'], 0.9); };
  T.pine = (g, C) => { fill(g, C.pine); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) poly(g, [i * 16 + 8, j * 16 + 2, i * 16 + 15, j * 16 + 14, i * 16 + 1, j * 16 + 14], C.leaves); dots(g, C.snow, 8, 1.4, 6); };
  T.shoji = (g, C) => { fill(g, C.shoji); g.fillStyle = C['shoji-2']; for (let i = 0; i <= 4; i++) { g.fillRect(i * 16 - 1.5, 0, 3, 64); g.fillRect(0, i * 16 - 1.5, 64, 3); } };
  T.bamboo = (g, C) => { fill(g, C['bamboo-2']); for (let i = 0; i < 4; i++) { rr(g, i * 16 + 2, -2, 12, 68, 5, C.bamboo); for (let k = 0; k < 3; k++) { g.fillStyle = C['bamboo-2']; g.fillRect(i * 16 + 2, 10 + k * 22 + (i % 2) * 6, 12, 2); } line(g, i * 16 + 5, 0, i * 16 + 5, 64, C.hi, 1); } };
  T.tatami = (g, C) => { fill(g, C.tatami); for (let y = 0; y < 64; y += 3) { g.fillStyle = C['tatami-2']; g.fillRect(0, y, 64, 1); } g.fillStyle = C.leaves; g.fillRect(0, 0, 64, 3); g.fillRect(0, 32, 64, 3); };
  T.candy = (g, C) => { fill(g, C.candyw); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 16 + 8 + (j % 2) * 8, y = j * 16 + 8; heart(g, x % 64, y, 4, C['candyw-2']); } };
  T.cane = (g, C) => { fill(g, C.white); g.save(); g.beginPath(); for (let i = -4; i < 8; i++) { g.moveTo(i * 16, 0); g.lineTo(i * 16 + 8, 0); g.lineTo(i * 16 + 72, 64); g.lineTo(i * 16 + 64, 64); g.closePath(); } g.fillStyle = C.stripe; g.fill(); g.restore(); };
  T.choco = (g, C) => { fill(g, C['choco-2']); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { rr(g, x * 32 + 2, y * 32 + 2, 28, 28, 4, C.choco); rr(g, x * 32 + 6, y * 32 + 6, 20, 20, 3, null, C['choco-2'], 1.2); } };
  T.wafer = (g, C) => { fill(g, C.wafer); for (let i = 0; i < 64; i += 8) { line(g, i, 0, i, 64, C['wafer-2'], 1.2); line(g, 0, i, 64, i, C['wafer-2'], 1.2); } };
  T.candyfloor = (g, C) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? C.cfloor : C['cfloor-2']; g.fillRect(x * 16, y * 16, 16, 16); } dots(g, C.hi, 6, 1, 4); };
  T.frosting = (g, C) => { fill(g, C.frost); for (let i = 0; i < 5; i++) arc(g, i * 16, 0, 9, 0, Math.PI, C['frost-2'], 4); dots(g, C.berry, 6, 1.2, 1); dots(g, C['key-u'], 6, 1.2, 2); };
  // porte: legno con finestrella a cuore; con chiave: il simbolo della chiave (forma + colore)
  T.door = (g, C, sym) => {
    fill(g, C['door-2']);
    rr(g, 4, 2, 56, 62, 6, C.door, C.ink, 1);
    for (let i = 1; i < 4; i++) line(g, 4 + i * 14, 4, 4 + i * 14, 62, C['door-2'], 1.2);
    rr(g, 4, 10, 56, 4, 1, C.metal); rr(g, 4, 50, 56, 4, 1, C.metal);
    if (sym) { ell(g, 32, 31, 13, 13, C.white, C.ink, 1.2); symbol(g, sym, 32, 31, 9, C); } else heart(g, 32, 30, 8, C['door-2']);
  };
  T.door_r = (g, C) => T.door(g, C, 'r');
  T.door_u = (g, C) => T.door(g, C, 'u');
  T.door_y = (g, C) => T.door(g, C, 'y');
  T.tdoor = (g, C) => { T.door(g, C); ell(g, 32, 30, 10, 10, C.switch, C.ink, 1); line(g, 32, 30, 36, 24, C.ink, 2); };
  T.gate = (g, C) => { fill(g, C.ink); for (let i = 0; i < 4; i++) { rr(g, i * 16 + 4, 0, 8, 64, 4, i % 2 ? C.stripe : C.candyw); } rr(g, 0, 26, 64, 10, 4, C.choco); ell(g, 32, 31, 7, 7, C.crown, C.ink, 1); };
  T.switch = (g, C, on) => { fill(g, C.metal); rr(g, 14, 8, 36, 48, 6, C.switch, C.ink, 1.2); rr(g, 28, 16, 8, 32, 4, C.ink); line(g, 32, 32, on ? 40 : 24, on ? 14 : 50, C.ink, 4); ell(g, on ? 40 : 24, on ? 14 : 50, 5, 5, on ? C['switch-on'] : C.berry, C.ink, 1); ell(g, 32, 58, 2.5, 2.5, on ? C['switch-on'] : C.berry); };
  T.switch_on = (g, C) => T.switch(g, C, true);
  T.lift = (g, C) => { fill(g, C.lift); rr(g, 4, 4, 56, 56, 6, null, C.ink, 1.4); poly(g, [32, 12, 42, 24, 22, 24], C.ink); poly(g, [32, 52, 42, 40, 22, 40], C.ink); };
  T.exitpad = (g, C) => { fill(g, C.exit); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 16 + 8, y = j * 16 + 8; if ((i + j) % 2) arc(g, x, y, 4, 0.6, 5.2, C['exit-2'], 2); else ell(g, x, y, 1.6, 1.6, C.star); } };
  const TEXFALL = 'brick';
  function heart(g, x, y, r, c) {
    g.beginPath(); g.moveTo(x, y + r * 0.9);
    g.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.1, x, y - r * 0.35);
    g.bezierCurveTo(x + r * 0.6, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
    g.fillStyle = c; g.fill();
  }
  function star(g, x, y, r, c, sc) {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.48 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    poly(g, p, c, sc, 1);
  }
  function moon(g, x, y, r, c, sc) {
    g.beginPath(); g.arc(x, y, r, 0.35 * Math.PI, 1.65 * Math.PI, false); g.arc(x + r * 0.45, y - r * 0.05, r * 0.78, 1.55 * Math.PI, 0.45 * Math.PI, true); g.closePath();
    g.fillStyle = c; g.fill(); if (sc) { g.strokeStyle = sc; g.lineWidth = 1; g.stroke(); }
  }
  // simboli delle chiavi: cuore rosso, stella blu, luna gialla (forma diversa, non solo colore)
  function symbol(g, k, x, y, r, C) {
    if (k === 'r') { heart(g, x, y, r, C['key-r']); }
    else if (k === 'u') star(g, x, y, r * 1.15, C['key-u'], C.ink);
    else moon(g, x, y, r, C['key-y'], C.ink);
  }

  // canvas di lavoro (solo nel browser)
  function canvas(w, h) {
    const c = G.document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  // texture → Uint32 a colonne (u*64+v), già sfumata in NS livelli verso il colore della nebbia
  const NS = 16;
  function texture(name, C, fog) {
    const c = canvas(64, 64), g = c.getContext('2d', { willReadFrequently: true });
    (T[name] || T[TEXFALL])(g, C);
    const d = g.getImageData(0, 0, 64, 64).data;
    return shadeCols(d, 64, 64, fog);
  }
  function shadeCols(d, w, h, fog) {
    const out = new Uint32Array(NS * w * h);
    const fr = fog[0], fg = fog[1], fb = fog[2];
    for (let k = 0; k < NS; k++) {
      const t = k / (NS - 1) * 0.92, base = k * w * h;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const r = d[i] + (fr - d[i]) * t, gg = d[i + 1] + (fg - d[i + 1]) * t, b = d[i + 2] + (fb - d[i + 2]) * t;
        out[base + x * h + y] = 0xff000000 | (b << 16) | (gg << 8) | r;
      }
    }
    return out;
  }
  // colore CSS → [r, g, b] (anche rgb()/rgba() restituiti da getComputedStyle)
  let probe = null;
  function rgb(css) {
    if (!probe) { probe = canvas(1, 1).getContext('2d', { willReadFrequently: true }); }
    probe.clearRect(0, 0, 1, 1); probe.fillStyle = css; probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  }
  // cielo: panorama 512×128 (sfumatura, nuvole o stelle e luna di notte)
  function sky(C, night) {
    const W = 512, H = 128, c = canvas(W, H), g = c.getContext('2d', { willReadFrequently: true });
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, C.sky); gr.addColorStop(1, C['sky-2']);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (night) {
      for (let i = 0; i < 90; i++) ell(g, hash(i, 1, 1) * W, hash(i, 2, 1) * H * 0.85, 0.7 + hash(i, 3, 1), 0.7 + hash(i, 3, 1), C.star);
      moon(g, 380, 34, 14, C.star);
    } else {
      for (let i = 0; i < 9; i++) { const x = (i / 9) * W + hash(i, 4, 1) * 30, y = 18 + hash(i, 5, 1) * 50; for (let k = 0; k < 4; k++) ell(g, x + k * 10 - 15, y + (k % 2) * 4, 12 - (k % 2) * 3, 8, C.cloud); }
    }
    const d = g.getImageData(0, 0, W, H).data, out = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; out[x * H + y] = 0xff000000 | (d[i + 2] << 16) | (d[i + 1] << 8) | d[i]; }
    return { w: W, h: H, px: out };
  }

  /* ---------- sprite (animali, boss, oggetti) ---------- */
  // faccina: occhioni con riflessi, guance; mood: '' affamato, 'eat' felice che mastica, 'yawn' sbadiglio, 'sleep' occhi chiusi
  function face(g, C, x, y, sp, k, mood) {
    const r = 3.2 * k;
    if (mood === 'eat' || mood === 'yawn' || mood === 'sleep') {
      [x - sp, x + sp].forEach((ex) => arc(g, ex, y + (mood === 'eat' ? 1 * k : 0), r * 0.9, mood === 'eat' ? Math.PI * 1.1 : 0.15 * Math.PI, mood === 'eat' ? Math.PI * 1.9 : 0.85 * Math.PI, C.eye, 1.5 * k));
    } else {
      [x - sp, x + sp].forEach((ex) => { ell(g, ex, y, r, r * 1.15, C.eye); ell(g, ex + r * 0.35, y - r * 0.4, r * 0.42, r * 0.42, C.hi); ell(g, ex - r * 0.3, y + r * 0.45, r * 0.2, r * 0.2, C.hi); });
    }
    ell(g, x - sp - 2 * k, y + 4 * k, 2.6 * k, 1.6 * k, C.blush);
    ell(g, x + sp + 2 * k, y + 4 * k, 2.6 * k, 1.6 * k, C.blush);
    const my = y + 5 * k;
    if (mood === 'yawn') ell(g, x, my + 1.5 * k, 2.6 * k, 3.4 * k, C.eye);
    else if (mood === 'eat') { ell(g, x, my, 2.4 * k, 1.8 * k, C.eye); ell(g, x - 4 * k, my + 1 * k, 1 * k, 1 * k, C.crumb); ell(g, x + 4.5 * k, my - 0.5 * k, 0.9 * k, 0.9 * k, C.crumb); }
    else if (mood === 'sleep') arc(g, x, my - 1 * k, 1.6 * k, 0.2 * Math.PI, 0.8 * Math.PI, C.eye, 1.1 * k);
    else { ell(g, x, my, 1.5 * k, 1.9 * k, C.eye); ell(g, x + 2.4 * k, my + 2.5 * k, 0.9 * k, 1.5 * k, C.hi); }   // "oh!" + goccia: ha fame
  }
  const MOOD = ['', '', 'eat', 'yawn', 'sleep'];
  // ogni animale: (g, C, frame, k) disegnato in un riquadro 64×64 con i piedi in basso (y = 62)
  const A = {};
  const bob = (f) => (f === 1 ? -1.5 : 0);
  function body(g, C, cx, cy, rx, ry, c1, c2) { ell(g, cx, cy, rx, ry, c1, C.ink, 1.6); if (c2) ell(g, cx, cy + ry * 0.25, rx * 0.6, ry * 0.6, c2); }
  function feet(g, C, cx, y, w, c, f) { const o = f === 1 ? 2 : 0; ell(g, cx - w + o, y, 5, 3, c, C.ink, 1.2); ell(g, cx + w - o, y, 5, 3, c, C.ink, 1.2); }
  A.bunny = (g, C, f) => {
    const m = MOOD[f], y0 = bob(f), lie = f === 4;
    if (lie) { body(g, C, 32, 52, 22, 10, C.bunny, C['bunny-2']); ell(g, 18, 46, 4, 9, C.bunny, C.ink, 1.2); face(g, C, 32, 48, 6, 0.8, m); return; }
    [24, 40].forEach((x, i) => { ell(g, x, 14 + y0, 5, 13, C.bunny, C.ink, 1.5); ell(g, x, 15 + y0, 2.4, 9, C['bunny-2']); });
    body(g, C, 32, 46 + y0, 15, 14, C.bunny, C['bunny-2']);
    ell(g, 32, 31 + y0, 13, 11, C.bunny, C.ink, 1.5);
    face(g, C, 32, 30 + y0, 5.5, 0.9, m);
    feet(g, C, 32, 60, 7, C.bunny, f);
  };
  A.squirrel = (g, C, f) => {
    const m = MOOD[f], y0 = bob(f);
    if (f === 4) { ell(g, 44, 46, 14, 10, C.squirrel, C.ink, 1.4); body(g, C, 28, 52, 16, 9, C.squirrel, C['squirrel-2']); face(g, C, 26, 49, 5, 0.75, m); return; }
    ell(g, 47, 30 + y0, 11, 20, C.squirrel, C.ink, 1.5); ell(g, 48, 28 + y0, 6, 13, C['squirrel-2']);
    body(g, C, 30, 46 + y0, 13, 13, C.squirrel, C['squirrel-2']);
    poly(g, [20, 22 + y0, 23, 10 + y0, 28, 20 + y0], C.squirrel, C.ink, 1.2); poly(g, [36, 20 + y0, 41, 10 + y0, 43, 22 + y0], C.squirrel, C.ink, 1.2);
    ell(g, 31, 30 + y0, 12, 10.5, C.squirrel, C.ink, 1.5);
    face(g, C, 31, 29 + y0, 5, 0.85, m);
    feet(g, C, 30, 60, 6, C.squirrel, f);
  };
  A.bearcub = (g, C, f) => {
    const m = MOOD[f], y0 = bob(f);
    if (f === 4) { body(g, C, 32, 50, 24, 12, C.bear, C['bear-2']); ell(g, 16, 40, 5, 5, C.bear, C.ink, 1.2); face(g, C, 32, 46, 6, 0.85, m); return; }
    body(g, C, 32, 45 + y0, 18, 16, C.bear, C['bear-2']);
    [19, 45].forEach((x) => { ell(g, x, 15 + y0, 6, 6, C.bear, C.ink, 1.5); ell(g, x, 15 + y0, 3, 3, C['bear-2']); });
    ell(g, 32, 26 + y0, 15, 13, C.bear, C.ink, 1.6);
    ell(g, 32, 31 + y0, 6, 4.5, C['bear-2']);
    face(g, C, 32, 25 + y0, 6, 0.95, m);
    feet(g, C, 32, 60, 9, C.bear, f);
  };
  A.raccoon = (g, C, f) => {
    const m = MOOD[f], y0 = bob(f);
    if (f === 4) { body(g, C, 30, 52, 20, 9, C.raccoon, C.white); ell(g, 50, 48, 9, 5, C.raccoon, C.ink, 1.2); face(g, C, 28, 49, 5, 0.75, m); return; }
    for (let i = 0; i < 4; i++) ell(g, 48 + i * 2, 50 - i * 6 + y0, 5, 4, i % 2 ? C['raccoon-2'] : C.raccoon, C.ink, 1);
    body(g, C, 30, 46 + y0, 14, 13, C.raccoon, C.white);
    poly(g, [19, 22 + y0, 21, 10 + y0, 28, 19 + y0], C.raccoon, C.ink, 1.2); poly(g, [34, 19 + y0, 41, 10 + y0, 42, 22 + y0], C.raccoon, C.ink, 1.2);
    ell(g, 30, 29 + y0, 13, 11, C.raccoon, C.ink, 1.5);
    rr(g, 19, 24 + y0, 22, 8, 4, C['raccoon-2']);
    face(g, C, 30, 28 + y0, 5.5, 0.85, m);
    feet(g, C, 30, 60, 6, C['raccoon-2'], f);
  };
  A.owl = (g, C, f) => {
    const m = MOOD[f], y0 = f === 1 ? -3 : 0;
    if (f === 4) { body(g, C, 32, 50, 16, 12, C.owl, C['owl-2']); face(g, C, 32, 46, 5.5, 0.85, m); return; }
    ell(g, 14, 38 + y0, 7, 14 + (f === 1 ? -5 : 0), C.owl, C.ink, 1.3); ell(g, 50, 38 + y0, 7, 14 + (f === 1 ? -5 : 0), C.owl, C.ink, 1.3);
    body(g, C, 32, 38 + y0, 16, 20, C.owl, C['owl-2']);
    poly(g, [18, 22 + y0, 20, 10 + y0, 26, 18 + y0], C.owl, C.ink, 1.2); poly(g, [38, 18 + y0, 44, 10 + y0, 46, 22 + y0], C.owl, C.ink, 1.2);
    ell(g, 25, 28 + y0, 7, 7, C['owl-2']); ell(g, 39, 28 + y0, 7, 7, C['owl-2']);
    face(g, C, 32, 28 + y0, 7, 0.95, m);
    poly(g, [29, 32 + y0, 35, 32 + y0, 32, 37 + y0], C.beak, C.ink, 0.8);
  };
  A.fox = (g, C, f) => {
    const m = MOOD[f], y0 = bob(f);
    if (f === 4) { ell(g, 46, 50, 13, 7, C.fox, C.ink, 1.2); ell(g, 56, 50, 4, 4, C['fox-2']); body(g, C, 28, 52, 16, 9, C.fox, C['fox-2']); face(g, C, 26, 49, 5, 0.75, m); return; }
    ell(g, 48, 46 + y0, 8, 15, C.fox, C.ink, 1.4); ell(g, 50, 33 + y0, 5, 5, C['fox-2']);
    body(g, C, 30, 46 + y0, 13, 13, C.fox, C['fox-2']);
    poly(g, [17, 24 + y0, 18, 8 + y0, 27, 18 + y0], C.fox, C.ink, 1.2); poly(g, [34, 18 + y0, 43, 8 + y0, 44, 24 + y0], C.fox, C.ink, 1.2);
    ell(g, 30, 29 + y0, 14, 11, C.fox, C.ink, 1.5); ell(g, 30, 34 + y0, 8, 5, C['fox-2']);
    face(g, C, 30, 28 + y0, 6, 0.85, m);
    feet(g, C, 30, 60, 6, C.fox, f);
  };
  A.mole = (g, C, f) => {
    const m = MOOD[f];
    if (f === 5) { ell(g, 32, 56, 20, 8, C.dirt, C.ink, 1.2); dots2(g, C['dirt-2'], 32, 54, 14, 4); return; }   // monticello
    if (f === 4) { body(g, C, 32, 52, 20, 9, C.mole); ell(g, 14, 50, 3.4, 3, C['mole-2']); face(g, C, 30, 49, 5, 0.75, m); return; }
    ell(g, 32, 58, 20, 6, C.dirt, C.ink, 1.2);
    body(g, C, 32, 42, 15, 17, C.mole);
    face(g, C, 32, 33, 5.5, 0.85, m === '' ? 'squint' : m);
    ell(g, 32, 39, 3.5, 2.6, C['mole-2'], C.ink, 0.9);
    ell(g, 17, 49, 5, 4, C['mole-2'], C.ink, 1); ell(g, 47, 49, 5, 4, C['mole-2'], C.ink, 1);
  };
  function dots2(g, c, x, y, w, n) { for (let i = 0; i < n; i++) ell(g, x - w / 2 + (i / n) * w + 2, y - 2 + (i % 2) * 3, 1.6, 1.4, c); }
  A.octopus = (g, C, f) => {
    const m = MOOD[f], w = f === 1 ? 2 : 0;
    if (f === 4) { ell(g, 32, 52, 22, 10, C.octo, C.ink, 1.4); face(g, C, 32, 49, 6, 0.85, m); return; }
    for (let i = 0; i < 6; i++) { const x = 14 + i * 7; g.beginPath(); g.moveTo(x, 40); g.quadraticCurveTo(x - 4 + ((i + f) % 2) * 8, 52, x + (i % 2 ? w : -w), 61); g.strokeStyle = C.octo; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(); }
    ell(g, 32, 30, 18, 17, C.octo, C.ink, 1.6); ell(g, 26, 22, 4, 3, C['octo-2']);
    face(g, C, 32, 32, 6, 0.9, m);
  };
  A.goat = (g, C, f) => {
    const m = MOOD[f], y0 = bob(f);
    if (f === 4) { body(g, C, 32, 52, 22, 10, C.goat); face(g, C, 30, 48, 5.5, 0.8, m); arc(g, 26, 40, 5, Math.PI, 1.9 * Math.PI, C['goat-2'], 3); return; }
    body(g, C, 32, 46 + y0, 16, 13, C.goat);
    arc(g, 22, 18 + y0, 7, Math.PI * 0.9, Math.PI * 1.9, C['goat-2'], 3.4); arc(g, 42, 18 + y0, 7, Math.PI * 1.1, Math.PI * 2.1, C['goat-2'], 3.4);
    ell(g, 32, 29 + y0, 12, 11, C.goat, C.ink, 1.5);
    poly(g, [29, 39 + y0, 35, 39 + y0, 32, 46 + y0], C['goat-2'], C.ink, 0.8);
    face(g, C, 32, 28 + y0, 5.5, 0.85, m);
    feet(g, C, 32, 60, 8, C['goat-2'], f);
  };
  A.penguin = (g, C, f) => {
    const m = MOOD[f], tilt = f === 1 ? 2 : 0;
    if (f === 4) { body(g, C, 32, 52, 21, 9, C.peng, C['peng-2']); face(g, C, 32, 48, 5.5, 0.8, m); return; }
    ell(g, 14 + tilt, 40, 4, 11, C.peng, C.ink, 1.2); ell(g, 50 + tilt, 40, 4, 11, C.peng, C.ink, 1.2);
    ell(g, 32 + tilt, 38, 17, 22, C.peng, C.ink, 1.6); ell(g, 32 + tilt, 44, 11, 14, C['peng-2']); ell(g, 32 + tilt, 27, 10, 8, C['peng-2']);
    face(g, C, 32 + tilt, 26, 5, 0.85, m);
    poly(g, [28 + tilt, 30, 36 + tilt, 30, 32 + tilt, 35], C.beak, C.ink, 0.8);
    ell(g, 25, 61, 5, 2.5, C.beak); ell(g, 39, 61, 5, 2.5, C.beak);
  };
  A.panda = (g, C, f) => {
    const m = MOOD[f];
    const sit = f !== 4;
    if (!sit) { body(g, C, 32, 52, 24, 10, C.panda); ell(g, 14, 48, 6, 4, C['panda-2']); face(g, C, 32, 48, 6, 0.85, m); return; }
    body(g, C, 32, 46, 21, 16, C.panda);
    ell(g, 14, 56, 7, 6, C['panda-2'], C.ink, 1); ell(g, 50, 56, 7, 6, C['panda-2'], C.ink, 1);
    ell(g, 13, 40, 5, 8, C['panda-2']); ell(g, 51, 40, 5, 8, C['panda-2']);
    [19, 45].forEach((x) => ell(g, x, 12, 6, 6, C['panda-2'], C.ink, 1.2));
    ell(g, 32, 24, 16, 13, C.panda, C.ink, 1.6);
    if (m === '' ) { ell(g, 25.5, 24, 5, 6, C['panda-2']); ell(g, 38.5, 24, 5, 6, C['panda-2']); }
    face(g, C, 32, 24, 6.5, 0.9, m);
    if (f === 1) { line(g, 40, 30, 52, 20, C.leaf, 3); ell(g, 52, 18, 3, 5, C.leaf); }   // germoglio di bambù
  };
  A.bee = (g, C, f) => {
    const m = MOOD[f], wy = f === 1 ? -4 : 0;
    if (f === 4) { ell(g, 32, 56, 12, 6, C.bee, C.ink, 1.2); face(g, C, 32, 55, 3.5, 0.55, m); return; }
    ell(g, 24, 30 + wy, 8, 10, C.wing, C.ink, 1); ell(g, 40, 30 + wy, 8, 10, C.wing, C.ink, 1);
    ell(g, 32, 44, 14, 12, C.bee, C.ink, 1.6);
    for (let i = 0; i < 2; i++) { g.save(); g.beginPath(); g.ellipse(32, 44, 14, 12, 0, 0, TAU); g.clip(); g.fillStyle = C['bee-2']; g.fillRect(26 + i * 9, 30, 4, 30); g.restore(); }
    line(g, 28, 33, 24, 24, C.ink, 1.4); line(g, 36, 33, 40, 24, C.ink, 1.4);
    face(g, C, 30, 43, 4.5, 0.65, m);
  };
  A.hamster = (g, C, f) => {
    const m = MOOD[f];
    if (f === 4) { body(g, C, 32, 52, 18, 10, C.ham, C['ham-2']); face(g, C, 32, 49, 5, 0.8, m); return; }
    ell(g, 32, 36, 25, 25, C.ball, C.ink, 1.4);
    const sp = f === 1 ? 1 : -1;
    body(g, C, 32, 42, 13, 12, C.ham, C['ham-2']);
    ell(g, 23, 25, 4, 4, C.ham, C.ink, 1); ell(g, 41, 25, 4, 4, C.ham, C.ink, 1);
    ell(g, 32, 33, 11, 9, C.ham, C.ink, 1.3);
    face(g, C, 32, 32, 4.5, 0.75, m);
    arc(g, 32, 36, 22, -0.9 + sp * 0.2, -0.3 + sp * 0.2, C.hi, 2);
  };
  // boss 128×128: grandi, con bavaglino (hanno taaanta fame), corona
  const B = {};
  function bib(g, C, x, y, w) { poly(g, [x - w, y, x + w, y, x + w * 0.6, y + w * 0.9, x, y + w * 1.1, x - w * 0.6, y + w * 0.9], C.white, C.ink, 2); heart(g, x, y + w * 0.5, w * 0.28, C.blush); }
  function crown(g, C, x, y, w) { poly(g, [x - w, y, x - w, y - w * 0.8, x - w * 0.5, y - w * 0.3, x, y - w, x + w * 0.5, y - w * 0.3, x + w, y - w * 0.8, x + w, y], C.crown, C.ink, 2); }
  function bossFace(g, C, x, y, sp, k, f) { face(g, C, x, y, sp, k, f === 2 ? 'eat' : f === 3 ? 'yawn' : f === 4 ? 'sleep' : ''); }
  B.bear = (g, C, f) => {
    if (f === 4) { ell(g, 64, 104, 54, 22, C.bear, C.ink, 2.4); ell(g, 64, 108, 30, 12, C['bear-2']); ell(g, 22, 86, 12, 12, C.bear, C.ink, 2); bossFace(g, C, 64, 94, 13, 1.7, f); return; }
    ell(g, 64, 88, 44, 38, C.bear, C.ink, 2.6); ell(g, 64, 96, 26, 24, C['bear-2']);
    [30, 98].forEach((x) => { ell(g, x, 22, 13, 13, C.bear, C.ink, 2.4); ell(g, x, 22, 7, 7, C['bear-2']); });
    ell(g, 64, 46, 34, 30, C.bear, C.ink, 2.6); ell(g, 64, 58, 14, 10, C['bear-2']);
    bossFace(g, C, 64, 44, 14, 2, f); bib(g, C, 64, 70, 22); crown(g, C, 64, 20, 14);
    ell(g, 34, 124, 14, 6, C.bear, C.ink, 2); ell(g, 94, 124, 14, 6, C.bear, C.ink, 2);
  };
  B.cat = (g, C, f) => {
    if (f === 4) { ell(g, 64, 106, 54, 20, C.cat, C.ink, 2.4); arc(g, 110, 96, 14, -1.5, 1.2, C.cat, 8); bossFace(g, C, 52, 96, 12, 1.6, f); return; }
    g.beginPath(); g.moveTo(100, 110); g.quadraticCurveTo(128, 80, 112, 50); g.strokeStyle = C.cat; g.lineWidth = 12; g.lineCap = 'round'; g.stroke();
    ell(g, 64, 92, 38, 34, C.cat, C.ink, 2.6); ell(g, 64, 100, 22, 22, C['cat-2']);
    poly(g, [28, 34, 30, 2, 54, 22], C.cat, C.ink, 2.2); poly(g, [74, 22, 98, 2, 100, 34], C.cat, C.ink, 2.2);
    ell(g, 64, 46, 36, 30, C.cat, C.ink, 2.6);
    bossFace(g, C, 64, 44, 15, 2, f);
    [[-1, 0], [-1, 6], [1, 0], [1, 6]].forEach(([s, o]) => line(g, 64 + s * 14, 56 + o / 2, 64 + s * 40, 52 + o, C.ink, 1.6));
    bib(g, C, 64, 72, 20); crown(g, C, 64, 20, 12);
  };
  B.frog = (g, C, f) => {
    if (f === 4) { ell(g, 64, 106, 56, 20, C.frog, C.ink, 2.4); bossFace(g, C, 64, 100, 18, 1.6, f); return; }
    ell(g, 64, 84, 52, 40, C.frog, C.ink, 2.6); ell(g, 64, 98, 34, 22, C['frog-2']);
    [38, 90].forEach((x) => { ell(g, x, 40, 16, 16, C.frog, C.ink, 2.4); ell(g, x, 40, 10, 10, C.white); });
    bossFace(g, C, 64, 42, 26, 2.2, f);
    arc(g, 64, 66, 26, 0.15 * Math.PI, 0.85 * Math.PI, C.ink, 2.4);
    ell(g, 20, 120, 16, 6, C.frog, C.ink, 2); ell(g, 108, 120, 16, 6, C.frog, C.ink, 2); crown(g, C, 64, 30, 12);
  };
  B.whale = (g, C, f) => {
    if (f === 5) { ell(g, 64, 116, 56, 12, C.dirt, C.ink, 2); dots2(g, C['dirt-2'], 64, 112, 60, 8); return; }
    if (f === 4) { ell(g, 64, 104, 58, 22, C.whale, C.ink, 2.4); ell(g, 64, 112, 40, 10, C['whale-2']); bossFace(g, C, 50, 98, 12, 1.6, f); return; }
    ell(g, 64, 80, 56, 44, C.whale, C.ink, 2.6); ell(g, 64, 96, 40, 24, C['whale-2']);
    for (let i = 0; i < 4; i++) line(g, 40 + i * 16, 86, 40 + i * 16, 112, C.whale, 2);
    line(g, 64, 34, 64, 14, C.water, 4); ell(g, 56, 10, 6, 5, C.water); ell(g, 72, 10, 6, 5, C.water);
    bossFace(g, C, 64, 62, 18, 2, f);
    ell(g, 26, 122, 14, 6, C.whale, C.ink, 2); ell(g, 102, 122, 14, 6, C.whale, C.ink, 2); crown(g, C, 64, 42, 12);
  };
  B.hippo = (g, C, f) => {
    if (f === 4) { ell(g, 64, 104, 56, 22, C.hippo, C.ink, 2.4); bossFace(g, C, 64, 96, 14, 1.7, f); return; }
    ell(g, 64, 88, 48, 38, C.hippo, C.ink, 2.6);
    [36, 92].forEach((x) => ell(g, x, 22, 9, 8, C.hippo, C.ink, 2));
    ell(g, 64, 42, 34, 26, C.hippo, C.ink, 2.6);
    ell(g, 64, 64, 38, 20, C['hippo-2'], C.ink, 2.4); ell(g, 52, 60, 4, 3, C.ink); ell(g, 76, 60, 4, 3, C.ink);
    bossFace(g, C, 64, 36, 14, 1.8, f);
    bib(g, C, 64, 84, 18); crown(g, C, 64, 18, 12);
    ell(g, 34, 124, 14, 6, C.hippo, C.ink, 2); ell(g, 94, 124, 14, 6, C.hippo, C.ink, 2);
  };
  B.walrus = (g, C, f) => {
    if (f === 4) { ell(g, 64, 104, 58, 22, C.walrus, C.ink, 2.4); bossFace(g, C, 64, 94, 14, 1.7, f); return; }
    ell(g, 64, 86, 50, 40, C.walrus, C.ink, 2.6);
    ell(g, 64, 46, 32, 28, C.walrus, C.ink, 2.6);
    rr(g, 50, 60, 6, 26, 3, C.white, C.ink, 1.6); rr(g, 72, 60, 6, 26, 3, C.white, C.ink, 1.6);
    ell(g, 54, 58, 12, 9, C['walrus-2'], C.ink, 1.6); ell(g, 74, 58, 12, 9, C['walrus-2'], C.ink, 1.6);
    bossFace(g, C, 64, 40, 13, 1.8, f); crown(g, C, 64, 22, 12);
    ell(g, 22, 112, 18, 8, C.walrus, C.ink, 2); ell(g, 106, 112, 18, 8, C.walrus, C.ink, 2);
  };
  B.tanuki = (g, C, f) => {
    if (f === 4) { ell(g, 64, 104, 56, 22, C.tanuki, C.ink, 2.4); ell(g, 64, 110, 30, 10, C['tanuki-2']); bossFace(g, C, 50, 96, 12, 1.6, f); return; }
    for (let i = 0; i < 4; i++) ell(g, 108, 104 - i * 14, 14, 9, i % 2 ? C.ink : C.tanuki, C.ink, 1.6);
    ell(g, 64, 88, 42, 38, C.tanuki, C.ink, 2.6); ell(g, 64, 96, 28, 26, C['tanuki-2']);
    [34, 94].forEach((x) => ell(g, x, 18, 10, 10, C.tanuki, C.ink, 2));
    ell(g, 64, 44, 34, 28, C.tanuki, C.ink, 2.6);
    ell(g, 50, 44, 11, 9, C.ink); ell(g, 78, 44, 11, 9, C.ink);
    bossFace(g, C, 64, 44, 14, 1.8, f);
    ell(g, 64, 14, 10, 6, C.leaf, C.ink, 1.6);
  };
  B.dragon = (g, C, f) => {
    if (f === 4) { ell(g, 64, 106, 58, 20, C.dragon, C.ink, 2.4); poly(g, [30, 90, 44, 70, 56, 90], C['dragon-2'], C.ink, 2); bossFace(g, C, 70, 98, 13, 1.6, f); return; }
    const w = f === 1 ? -8 : 0;
    poly(g, [40, 60, 2, 20 + w, 14, 70, 4, 86, 40, 80], C['dragon-2'], C.ink, 2.4);
    poly(g, [88, 60, 126, 20 + w, 114, 70, 124, 86, 88, 80], C['dragon-2'], C.ink, 2.4);
    ell(g, 64, 86, 38, 36, C.dragon, C.ink, 2.6); ell(g, 64, 94, 24, 24, C.cream);
    poly(g, [44, 24, 40, 4, 54, 18], C.crown, C.ink, 2); poly(g, [74, 18, 88, 4, 84, 24], C.crown, C.ink, 2);
    ell(g, 64, 42, 32, 26, C.dragon, C.ink, 2.6);
    bossFace(g, C, 64, 40, 13, 1.8, f);
    ell(g, 56, 58, 2.6, 2, C.ink); ell(g, 72, 58, 2.6, 2, C.ink);
    for (let i = 0; i < 4; i++) poly(g, [58 + i * 4, 70 + i * 10, 64 + i * 4, 66 + i * 10, 64 + i * 4, 74 + i * 10], C['dragon-2']);
  };

  // cibo (proiettili e icone) 32×32
  const FOOD = {
    berry: (g, C) => { poly(g, [16, 30, 4, 12, 10, 6, 22, 6, 28, 12], C.berry, C.ink, 1.4); for (let i = 0; i < 6; i++) ell(g, 10 + (i % 3) * 6, 12 + ((i / 3) | 0) * 7, 0.9, 1.3, C.honey); poly(g, [8, 7, 16, 2, 24, 7, 16, 10], C.leaf, C.ink, 1); },
    candy: (g, C) => { poly(g, [2, 10, 9, 16, 2, 22], C['candy-2'], C.ink, 1.2); poly(g, [30, 10, 23, 16, 30, 22], C['candy-2'], C.ink, 1.2); ell(g, 16, 16, 9, 8, C.candy, C.ink, 1.4); arc(g, 16, 16, 4, 0, 4, C.hi, 1.6); },
    cookie: (g, C) => { ell(g, 16, 16, 13, 13, C.cookie, C.ink, 1.4); [[11, 11], [20, 12], [14, 20], [22, 20], [9, 18]].forEach(([x, y]) => ell(g, x, y, 2, 1.8, C.choc)); },
    honey: (g, C) => { g.beginPath(); g.moveTo(16, 3); g.bezierCurveTo(26, 14, 28, 20, 26, 23); g.arc(16, 22, 10, 0.1, Math.PI - 0.1); g.bezierCurveTo(4, 20, 6, 14, 16, 3); g.fillStyle = C.honey; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 1.4; g.stroke(); ell(g, 12, 20, 2.5, 3.5, C['honey-2']); },
    cake: (g, C) => { poly(g, [3, 26, 29, 26, 29, 14, 3, 8], C.cake, C.ink, 1.4); poly(g, [3, 8, 29, 14, 29, 18, 3, 13], C['cake-2']); ell(g, 14, 7, 3.4, 3.4, C.berry, C.ink, 1); line(g, 3, 20, 29, 21, C['cake-2'], 2); },
  };
  // oggetti a terra 48×48
  function pile(g, C, k, n) { for (let i = 0; i < n; i++) { g.save(); g.translate(6 + (i % 3) * 12 + (i > 2 ? 6 : 0), 22 - (i > 2 ? 9 : 0)); FOOD[k](g, C); g.restore(); } }
  const ITEM = {
    '*': (g, C) => pile(g, C, 'berry', 4), c: (g, C) => pile(g, C, 'candy', 4), k: (g, C) => pile(g, C, 'cookie', 5), y: (g, C) => { rr(g, 10, 14, 28, 32, 8, C.honey, C.ink, 1.6); rr(g, 12, 8, 24, 8, 3, C['box-2'], C.ink, 1.4); ell(g, 24, 30, 7, 5, C['honey-2']); },
    C: (g, C) => { g.save(); g.translate(8, 16); g.scale(1, 1); FOOD.cake(g, C); g.restore(); g.save(); g.translate(16, 6); FOOD.cake(g, C); g.restore(); },
    j: (g, C) => { rr(g, 6, 18, 36, 26, 6, C.box, C.ink, 1.6); arc(g, 24, 18, 9, Math.PI, 0, C.ink, 2.4); heart(g, 24, 31, 6, C.blush); },
    J: (g, C) => { rr(g, 4, 20, 40, 26, 6, C.box, C.ink, 1.6); for (let i = 0; i < 4; i++) line(g, 8 + i * 10, 22, 8 + i * 10, 44, C['box-2'], 1.4); arc(g, 24, 22, 14, Math.PI, 0, C.ink, 2.6); ell(g, 14, 18, 4, 4, C.berry); ell(g, 26, 16, 5, 5, C.cookie, C.ink, 1); ell(g, 36, 18, 4, 4, C.honey); },
    F: (g, C) => { line(g, 12, 46, 12, 4, C.ink, 2.4); poly(g, [13, 5, 40, 12, 13, 22], C.berry, C.ink, 1.4); heart(g, 22, 13, 4, C.white); ell(g, 12, 46, 6, 2.5, C['grass-2']); },
    E: (g, C) => { rr(g, 4, 22, 40, 24, 6, C.box, C.ink, 1.6); arc(g, 24, 22, 15, Math.PI, 0, C.ink, 2.6); ell(g, 13, 20, 5, 5, C.berry, C.ink, 1); ell(g, 24, 17, 5, 5, C.candy, C.ink, 1); ell(g, 35, 20, 5, 5, C.cookie, C.ink, 1); },
    x: (g, C) => keyCookie(g, C, 'r'), v: (g, C) => keyCookie(g, C, 'u'), i: (g, C) => keyCookie(g, C, 'y'),
    p: (g, C) => { rr(g, 14, 30, 20, 16, 4, C.brick, C.ink, 1.4); line(g, 24, 30, 24, 14, C.leaf, 2); for (let k = 0; k < 5; k++) ell(g, 24 + Math.cos(k * 1.26) * 5, 12 + Math.sin(k * 1.26) * 5, 3.4, 3.4, C.flower); ell(g, 24, 12, 2.6, 2.6, C.honey); },
    l: (g, C) => { line(g, 24, 2, 24, 10, C.ink, 1.6); rr(g, 12, 10, 24, 30, 10, C.cake, C.ink, 1.6); line(g, 12, 25, 36, 25, C.berry, 1.4); ell(g, 24, 25, 6, 8, C.honey); },
  };
  function keyCookie(g, C, k) { ell(g, 24, 26, 17, 17, C.cookie, C.ink, 1.6); ell(g, 24, 26, 13, 13, C.white); symbol(g, k, 24, 26, 10, C); ell(g, 24, 46, 8, 2, C.ink); }
  const LAUNCHER_ITEM = (w) => (g, C) => { g.save(); g.translate(0, 6); weaponArt(g, C, w, 48, 36, false); g.restore(); };
  ['I', 'K', 'H', 'N'].forEach((ch, i) => { ITEM[ch] = LAUNCHER_ITEM(i + 1); });
  // briciole e spruzzi dei boss/polpi
  const BLOB = {
    ink: (g, C) => splat(g, C.inkb, C), jam: (g, C) => splat(g, C.jam, C), mud: (g, C) => splat(g, C.mud, C), crumb: (g, C) => { for (let i = 0; i < 5; i++) ell(g, 8 + i * 4, 12 + (i % 2) * 6, 4, 3, C.crumb, C.ink, 0.8); },
    snow: (g, C) => { ell(g, 16, 16, 11, 11, C.snowball, C.ink, 1.4); ell(g, 12, 12, 3, 3, C.hi); }, cotton: (g, C) => { for (let i = 0; i < 4; i++) ell(g, 9 + (i % 2) * 14, 11 + ((i / 2) | 0) * 10, 8, 7, C.cotton); },
    yarn: (g, C) => { ell(g, 16, 16, 11, 11, C.yarn, C.ink, 1.4); arc(g, 16, 16, 7, 0, 3, C.ink, 1); arc(g, 16, 16, 4, 2, 5, C.ink, 1); },
    bubble: (g, C) => { ell(g, 16, 16, 11, 11, C.bubble, C.ink, 1.2); arc(g, 16, 16, 7, 3.6, 4.6, C.hi, 2); }, leaf: (g, C) => { g.save(); g.translate(16, 16); g.rotate(0.6); ell(g, 0, 0, 12, 6, C.leafb, C.ink, 1.2); line(g, -10, 0, 10, 0, C.ink, 1); g.restore(); },
    cloud: (g, C) => { for (let i = 0; i < 5; i++) ell(g, 6 + i * 5, 18 + (i % 2) * -5, 8, 7, C.cotton); },
  };
  function splat(g, c, C) { ell(g, 16, 16, 10, 9, c, C.ink, 1.2); for (let i = 0; i < 5; i++) { const a = i * 1.26; ell(g, 16 + Math.cos(a) * 11, 16 + Math.sin(a) * 10, 3, 3, c); } ell(g, 12, 12, 2.4, 2, C.hi); }

  // lanciatori (in mano a Hari e come oggetti): w = indice
  function weaponArt(g, C, w, W, H, held) {
    const s = W / 48;
    g.save(); g.scale(s, s);
    if (w === 0) { line(g, 24, 36, 24, 22, C.trunk, 5); line(g, 24, 24, 12, 8, C.trunk, 5); line(g, 24, 24, 36, 8, C.trunk, 5); line(g, 12, 8, 24, held ? 20 : 16, C.ink, 1.4); line(g, 36, 8, 24, held ? 20 : 16, C.ink, 1.4); g.save(); g.translate(16, held ? 6 : 4); g.scale(0.5, 0.5); FOOD.berry(g, C); g.restore(); }
    else if (w === 1) { rr(g, 8, 14, 32, 18, 9, C.candy, C.ink, 1.6); for (let i = 0; i < 3; i++) line(g, 14 + i * 8, 15, 18 + i * 8, 31, C['candy-2'], 3); ell(g, 40, 23, 5, 8, C['candy-2'], C.ink, 1.4); }
    else if (w === 2) { rr(g, 6, 16, 30, 16, 5, C['box-2'], C.ink, 1.6); ell(g, 22, 14, 10, 10, C.cookie, C.ink, 1.6); ell(g, 19, 12, 1.6, 1.6, C.choc); ell(g, 25, 15, 1.6, 1.6, C.choc); rr(g, 36, 20, 8, 8, 2, C.metal, C.ink, 1.2); }
    else if (w === 3) { rr(g, 10, 12, 22, 22, 8, C.honey, C.ink, 1.6); rr(g, 30, 19, 14, 8, 4, C['honey-2'], C.ink, 1.4); ell(g, 20, 22, 4, 5, C['honey-2']); ell(g, 46, 16, 3.6, 3.6, C.bubble, C.ink, 1); }
    else { rr(g, 4, 12, 36, 22, 10, C.cake, C.ink, 1.8); rr(g, 4, 12, 36, 7, 4, C['cake-2']); ell(g, 40, 23, 6, 11, C.cream, C.ink, 1.6); ell(g, 22, 10, 4, 4, C.berry, C.ink, 1); }
    g.restore();
  }
  // zampe di Hari (cacao) col lanciatore, in basso al centro: canvas 160×100 per lanciatore; frame 1 = rinculo
  function hands(C, w, f) {
    const c = canvas(160, 100), g = c.getContext('2d');
    const y = f ? 8 : 0;
    g.save(); g.translate(40, 8 + y); weaponArt(g, C, w, 80, 60, true); g.restore();
    [[46, 82], [114, 82]].forEach(([x, yy], i) => {
      ell(g, x, yy + y, 20, 24, C.hari, C.ink, 2.2);
      ell(g, x + (i ? -6 : 6), yy - 12 + y, 9, 8, C['hari-2'], C.ink, 1.6);
      for (let k = 0; k < 3; k++) ell(g, x + (i ? -12 : 0) + k * 6, yy - 20 + y, 2.4, 2.4, C['hari-3']);
    });
    return c;
  }

  /* ---------- sprite → bitmap per il motore ---------- */
  // { w, h, px: Uint32Array a colonne (x*h + y), alfa 0 = trasparente }
  function bitmap(draw, w, h) {
    const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
    g.lineJoin = 'round';
    draw(g);
    const d = g.getImageData(0, 0, w, h).data, px = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] < 110) continue;
      px[x * h + y] = 0xff000000 | (d[i + 2] << 16) | (d[i + 1] << 8) | d[i];
    }
    return { w, h, px, cv: c };
  }
  function sprites(C) {
    const S = { mob: {}, boss: {}, item: {}, food: {}, blob: {} };
    // disegnati a 1,5× (animali 96 px, boss 192 px, oggetti 64 px) per restare nitidi da vicino
    const up = (fn, n, k) => bitmap((g) => { g.scale(k, k); fn(g); }, Math.round(n * k), Math.round(n * k));
    Object.keys(A).forEach((k) => { S.mob[k] = [0, 1, 2, 3, 4, 5].map((f) => (f === 5 && k !== 'mole' ? null : up((g) => A[k](g, C, f), 64, 1.5))); });
    Object.keys(B).forEach((k) => { S.boss[k] = [0, 1, 2, 3, 4, 5].map((f) => (f === 5 && k !== 'whale' ? null : up((g) => B[k](g, C, f), 128, 1.5))); });
    Object.keys(ITEM).forEach((k) => { S.item[k] = up((g) => ITEM[k](g, C), 48, 1.33); });
    Object.keys(FOOD).forEach((k) => { S.food[k] = bitmap((g) => FOOD[k](g, C), 32, 32); });
    Object.keys(BLOB).forEach((k) => { S.blob[k] = bitmap((g) => BLOB[k](g, C), 32, 32); });
    S.hands = [0, 1, 2, 3, 4].map((w) => [hands(C, w, 0), hands(C, w, 1)]);
    return S;
  }
  // icona di un animale o boss come <canvas> (schede di presentazione)
  function portrait(C, kind, boss, size) {
    const c = canvas(size, size), g = c.getContext('2d');
    const n = boss ? 128 : 64;
    g.scale(size / n, size / n);
    (boss ? B : A)[kind](g, C, 0);
    return c;
  }

  /* ---------- icone SVG dell'HUD (solo token) ---------- */
  const IC = {
    energy: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="var(--mu-cookie)" stroke="var(--mu-ink)" stroke-width="1.6"/><circle cx="9" cy="9" r="1.5" fill="var(--mu-choc)"/><circle cx="15" cy="10" r="1.5" fill="var(--mu-choc)"/><circle cx="11" cy="15" r="1.5" fill="var(--mu-choc)"/><path d="M17 15l2.5 2.5" stroke="var(--mu-ink)" stroke-width="1.4"/></svg>',
    zzz: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h6l-6 7h6M13 4h5l-5 5h5M15 14h4l-4 5h4" fill="none" stroke="var(--mu-zzz)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    secret: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.6 6.2 6.4.5-4.9 4.2 1.5 6.3L12 15.8 6.4 19.2l1.5-6.3L3 8.7l6.4-.5z" fill="var(--mu-key-y)" stroke="var(--mu-ink)" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    fire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19L18 6" stroke="var(--mu-ink)" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="6" r="4" fill="var(--mu-berry)" stroke="var(--mu-ink)" stroke-width="1.4"/><path d="M4 12l3 1M8 20l1-3M3 17l3-1" stroke="var(--mu-ink)" stroke-width="1.4" stroke-linecap="round"/></svg>',
    use: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21v-8a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v7l3 .6a2 2 0 0 1 1.6 2.3L18.7 21z" fill="var(--mu-hari-2)" stroke="var(--mu-ink)" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3" fill="none" stroke="var(--mu-ink)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="var(--mu-map-floor)" stroke="var(--mu-ink)" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="var(--mu-ink)" stroke-width="1.4"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>',
    rotate: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2" width="10" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 15a9 9 0 0 0 9 7l-2-2M21 9a9 9 0 0 0-9-7l2 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  };
  const keySvg = (k) => {
    const c = `var(--mu-key-${k})`;
    const shape = k === 'r' ? '<path d="M12 19C5 14 4 10 6 7.5S11 6 12 9c1-3 4-3.5 6-1.5s1 6.5-6 11.5z"/>'
      : k === 'u' ? '<path d="M12 3l2.5 5.6 6 .6-4.6 4 1.4 6-5.3-3.2-5.3 3.2 1.4-6-4.6-4 6-.6z"/>'
        : '<path d="M15 4a8 8 0 1 0 5 13.5A7 7 0 0 1 15 4z"/>';
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="${c}" stroke="var(--mu-ink)" stroke-width="1.4" stroke-linejoin="round">${shape}</g></svg>`;
  };
  const FOODSVG = {
    berry: '<path d="M12 22L4 10l3-4h10l3 4z" fill="var(--mu-berry)" stroke="var(--mu-ink)" stroke-width="1.3" stroke-linejoin="round"/><path d="M7 6l5-4 5 4-5 2z" fill="var(--mu-leaf)" stroke="var(--mu-ink)" stroke-width="1"/>',
    candy: '<path d="M2 8l5 4-5 4zM22 8l-5 4 5 4z" fill="var(--mu-candy-2)" stroke="var(--mu-ink)" stroke-width="1.1"/><ellipse cx="12" cy="12" rx="6" ry="5.5" fill="var(--mu-candy)" stroke="var(--mu-ink)" stroke-width="1.3"/>',
    cookie: '<circle cx="12" cy="12" r="9" fill="var(--mu-cookie)" stroke="var(--mu-ink)" stroke-width="1.3"/><circle cx="9" cy="9" r="1.4" fill="var(--mu-choc)"/><circle cx="15" cy="11" r="1.4" fill="var(--mu-choc)"/><circle cx="10" cy="15" r="1.4" fill="var(--mu-choc)"/>',
    honey: '<path d="M12 2c5 6 7 9 7 12a7 7 0 0 1-14 0c0-3 2-6 7-12z" fill="var(--mu-honey)" stroke="var(--mu-ink)" stroke-width="1.3"/>',
    cake: '<path d="M2 19h20v-8L2 6z" fill="var(--mu-cake)" stroke="var(--mu-ink)" stroke-width="1.3" stroke-linejoin="round"/><path d="M2 6l20 5v3L2 9z" fill="var(--mu-cake-2)"/><circle cx="10" cy="6" r="2.4" fill="var(--mu-berry)" stroke="var(--mu-ink)" stroke-width="1"/>',
  };
  const foodSvg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${FOODSVG[k]}</svg>`;

  /* ---------- card (120×90) e tutorial: SVG puri ---------- */
  // corridoio in prospettiva con un coniglietto che sbadiglia, una fragola in volo e le zampe di Hari con la fionda
  const scene = (inner) => `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg">
    <rect width="120" height="90" rx="12" fill="var(--mu-sky)"/>
    <path d="M0 0h120v28H0z" fill="var(--mu-sky)"/><ellipse cx="30" cy="14" rx="12" ry="5" fill="var(--mu-cloud)"/><ellipse cx="92" cy="10" rx="10" ry="4" fill="var(--mu-cloud)"/>
    <path d="M0 18l38 22v30L0 90z" fill="var(--mu-hedge)"/><path d="M120 18L82 40v30l38 20z" fill="var(--mu-hedge-2)"/>
    <circle cx="10" cy="40" r="2.4" fill="var(--mu-hedge-3)"/><circle cx="22" cy="58" r="2" fill="var(--mu-hedge-3)"/><circle cx="104" cy="48" r="2.2" fill="var(--mu-hedge-3)"/>
    <path d="M38 40h44v30H38z" fill="var(--mu-fence)"/><path d="M0 90l38-20h44l38 20z" fill="var(--mu-grass)"/>
    ${inner}</svg>`;
  const bunnySvg = (x, y, s, mood) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="-5" cy="-22" rx="3.2" ry="9" fill="var(--mu-bunny)" stroke="var(--mu-ink)" stroke-width="1.2"/><ellipse cx="5" cy="-22" rx="3.2" ry="9" fill="var(--mu-bunny)" stroke="var(--mu-ink)" stroke-width="1.2"/>
    <ellipse cx="-5" cy="-21" rx="1.4" ry="6" fill="var(--mu-bunny-2)"/><ellipse cx="5" cy="-21" rx="1.4" ry="6" fill="var(--mu-bunny-2)"/>
    <ellipse cx="0" cy="-2" rx="11" ry="9" fill="var(--mu-bunny)" stroke="var(--mu-ink)" stroke-width="1.3"/>
    <ellipse cx="0" cy="-11" rx="9" ry="7.5" fill="var(--mu-bunny)" stroke="var(--mu-ink)" stroke-width="1.3"/>
    ${mood === 'sleep' ? '<path d="M-6-12q2 2 4 0M2-12q2 2 4 0" fill="none" stroke="var(--mu-eye)" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="0" cy="-7.5" rx="1.6" ry="2" fill="var(--mu-eye)"/>'
    : '<circle cx="-4" cy="-12" r="2.2" fill="var(--mu-eye)"/><circle cx="4" cy="-12" r="2.2" fill="var(--mu-eye)"/><circle cx="-3.3" cy="-12.8" r=".8" fill="var(--mu-hi)"/><circle cx="4.7" cy="-12.8" r=".8" fill="var(--mu-hi)"/><ellipse cx="0" cy="-8" rx="1.2" ry="1.5" fill="var(--mu-eye)"/>'}
    <ellipse cx="-7" cy="-9" rx="1.8" ry="1.1" fill="var(--mu-blush)"/><ellipse cx="7" cy="-9" rx="1.8" ry="1.1" fill="var(--mu-blush)"/></g>`;
  const zzz = (x, y) => `<text x="${x}" y="${y}" font-family="var(--font-display)" font-size="9" fill="var(--mu-zzz)" stroke="var(--mu-ink)" stroke-width=".4">Z<tspan dx="1" dy="-4" font-size="7">z</tspan><tspan dx="1" dy="-3" font-size="5">z</tspan></text>`;
  const berrySvg = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 8L-6 -2l2-3h8l2 3z" fill="var(--mu-berry)" stroke="var(--mu-ink)" stroke-width="1.2" stroke-linejoin="round"/><path d="M-4-5l4-3 4 3-4 1.5z" fill="var(--mu-leaf)"/></g>`;
  const pawsSvg = `<g><ellipse cx="44" cy="92" rx="11" ry="14" fill="var(--mu-hari)" stroke="var(--mu-ink)" stroke-width="1.4"/><ellipse cx="76" cy="92" rx="11" ry="14" fill="var(--mu-hari)" stroke="var(--mu-ink)" stroke-width="1.4"/>
    <ellipse cx="47" cy="83" rx="5" ry="4" fill="var(--mu-hari-2)"/><ellipse cx="73" cy="83" rx="5" ry="4" fill="var(--mu-hari-2)"/>
    <path d="M60 86V74M60 76l-8-9M60 76l8-9" stroke="var(--mu-trunk)" stroke-width="3.4" stroke-linecap="round"/></g>`;
  const art = () => scene(`${bunnySvg(84, 66, 0.9, 'sleep')}${zzz(92, 44)}${bunnySvg(50, 64, 0.75, '')}${berrySvg(62, 52, 0.9)}<path d="M60 70l1-12" stroke="var(--mu-hi)" stroke-width="1.4" stroke-dasharray="2 2"/>${pawsSvg}`);
  const TUT = [
    { key: 'tu_munch_1', en: 'Move with the stick on the left; drag on the right to look around.',
      art: scene(`${bunnySvg(60, 64, 0.8, '')}<circle cx="22" cy="70" r="12" fill="var(--mu-joy)" stroke="var(--mu-ink)" stroke-width="1" stroke-dasharray="2 2"/><circle cx="26" cy="66" r="6" fill="var(--mu-joy-2)" stroke="var(--mu-ink)" stroke-width=".8"/>${HH.tutHand ? HH.tutHand(28, 68, 'tut-go', '--dx:8px;--dy:-6px') : ''}`) },
    { key: 'tu_munch_2', en: 'Tap the big button to throw a snack. The favourite food (next to the hunger bar) fills an animal twice as fast!',
      art: scene(`${bunnySvg(60, 62, 0.85, '')}<rect x="46" y="34" width="28" height="5" rx="2.5" fill="var(--mu-hunger-bg)" stroke="var(--mu-ink)" stroke-width=".8"/><rect x="47" y="35" width="17" height="3" rx="1.5" fill="var(--mu-hunger)"/>${berrySvg(60, 70, 0.8)}<circle cx="100" cy="72" r="11" fill="var(--mu-fire)" stroke="var(--mu-ink)" stroke-width="1.2"/>${HH.tutHand ? HH.tutHand(101, 74) : ''}`) },
    { key: 'tu_munch_3', en: 'A full animal yawns and falls asleep. If one reaches you it steals your snack: snack kits refill your energy.',
      art: scene(`${bunnySvg(60, 66, 1, 'sleep')}${zzz(70, 40)}<rect x="8" y="8" width="40" height="7" rx="3.5" fill="var(--mu-hud-bg)" stroke="var(--mu-ink)" stroke-width=".8"/><rect x="9" y="9" width="28" height="5" rx="2.5" fill="var(--mu-energy)"/>`) },
    { key: 'tu_munch_4', en: 'Key cookies (heart, star, moon) open doors. Press switches, find secrets and feed the giant: then the exit opens!',
      art: scene(`<g transform="translate(60 56)"><circle r="14" fill="var(--mu-cookie)" stroke="var(--mu-ink)" stroke-width="1.4"/><circle r="10.5" fill="var(--mu-white)"/><path d="M0 8C-8 2-9-3-6-6s6-1 6 2c0-3 3-5 6-2s2 8-6 14z" fill="var(--mu-key-r)" stroke="var(--mu-ink)" stroke-width="1"/></g>`) },
  ];

  HH.munchArt = { L, EN, esc, TOK, NS, texture, shadeCols, rgb, sky, sprites, portrait, IC, keySvg, foodSvg, art, TUT, symbol, heart, star, moon, ell, rr, line };
})(typeof globalThis !== 'undefined' ? globalThis : window);
