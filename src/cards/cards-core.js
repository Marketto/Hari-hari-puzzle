/* Giochi di carte italiani — nucleo puro (niente DOM): mazzo da 40, mescolata con seme, partita a più mani.
 * Documentazione: docs/cards.md. Usato da Hari Scopa e Hari Briscola (e dai giochi della fase 2).
 *
 * Carta = intero 0..39: seme = floor(c / 10) (0 denari, 1 coppe, 2 bastoni, 3 spade), valore = c % 10 + 1
 * (1 asso … 7, 8 fante, 9 cavallo, 10 re). È il "valore di presa" della scopa (HH.decks[*].value). Il disegno lo
 * decide il mazzo scelto (cards-art.js): con i mazzi francesi e tedeschi il seme 0 è quadri / campanelli.
 *
 * Una partita (match) è un oggetto JSON (salvabile così com'è):
 *   { v, game, seed, opts, hand, dealer, scores[], won[], log[], h, phase, winner, moves, seq }
 *   opts = { players: 2|3|4, pairs, level: 0|1|2, target, variants: {…}, seats: ['me'|'bot'|'net', …], who: [personaggi] }
 *   h    = stato della mano, deciso dalle regole del gioco (scopa-logic.js, briscola-logic.js)
 *   phase: 'play' (si gioca) · 'end' (mano finita, riepilogo) · 'over' (partita finita, winner = squadra)
 * Squadre: a 4 giocatori i posti 0-2 contro 1-3 (opts.pairs; rules.pairs === false: ognuno per sé anche a 4, come nel
 * rubamazzo); a 2 o 3 ognuno per sé (squadra = posto). rules.players: numeri di giocatori ammessi (di base 2, 3, 4).
 *
 * Le regole di un gioco sono un oggetto { id, deal(opts, rnd, dealer), turn(h), legal(h, seat), same(a, b),
 *   apply(h, seat, move) → eventi, done(h), score(h, opts) → { pts[], detail }, view(h, seat, opts),
 *   bot(view, level, rnd, opts) → mossa, matchOver(match) → squadra vincitrice o -1, targets, progress(h),
 *   after(match) facoltativo: dopo ogni cambio (es. i segnali dei compagni al computer nella briscola) }.
 * I bot ricevono SOLO la vista del loro posto (rules.view): non possono vedere le carte coperte degli altri.
 *
 *   HH.cards = { rng, mix, shuffle, deck, suitOf, rankOf, teamOf, nTeams, pairsOf, newMatch, legal, play, nextHand, view,
 *                botMove, isBot, turn, step, register, rules, validate, clone }
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  if (HH.cards) return;
  const RULES = {};

  // generatore con seme (mulberry32, come HH.rng) e mescolatore di semi
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mix(a, b) {
    let h = (Math.imul((a >>> 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b >>> 0) + 0x632be5ab, 0xc2b2ae35)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0;
    return (h ^ (h >>> 15)) >>> 0;
  }
  function shuffle(arr, rnd) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  const deck = () => Array.from({ length: 40 }, (_, i) => i);
  const suitOf = (c) => Math.floor(c / 10);
  const rankOf = (c) => (c % 10) + 1;
  // a coppie (posti 0-2 contro 1-3) solo a 4 giocatori e se il gioco lo prevede (rubamazzo: ognuno per sé anche a 4);
  // le partite salvate prima di opts.pairs erano a coppie a 4
  const pairsOf = (opts) => (opts.pairs === undefined ? opts.players === 4 : !!opts.pairs);
  const nTeams = (opts) => (pairsOf(opts) ? 2 : opts.players);
  const teamOf = (opts, seat) => (pairsOf(opts) ? seat % 2 : seat);
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const register = (rules) => { RULES[rules.id] = rules; return rules; };
  const R = (m) => { const r = RULES[m.game]; if (!r) throw new Error('cards: regole sconosciute ' + m.game); return r; };

  // personaggi avversari (come in Hari Rally): Hari è sempre il giocatore; i posti del computer prendono questi
  const CAST = ['bunny', 'fox', 'panda', 'kitty'];

  /* ---------- partita ---------- */
  function newMatch(game, o, seed) {
    const rules = RULES[game];
    if (!rules) throw new Error('cards: gioco sconosciuto ' + game);
    const allowed = rules.players || [2, 3, 4];
    const players = allowed.includes(o.players) ? o.players : allowed[0];
    const variants = Object.assign({}, o.variants || {});
    if (rules.fixVariants) rules.fixVariants(variants, players);
    const seats = Array.from({ length: players }, (_, i) => (o.seats && o.seats[i]) || (i === 0 ? 'me' : 'bot'));
    const who = Array.from({ length: players }, (_, i) => (o.who && o.who[i]) || (i === 0 ? 'hari' : CAST[(i - 1) % CAST.length]));
    const targets = rules.targets;
    const opts = { players, pairs: players === 4 && rules.pairs !== false, level: [0, 1, 2].includes(o.level) ? o.level : 1,
      target: targets.includes(o.target) ? o.target : targets[0], variants, seats, who };
    const m = { v: 1, game, seed: seed >>> 0, opts, hand: 0, dealer: players - 1, scores: Array(nTeams(opts)).fill(0), won: Array(nTeams(opts)).fill(0),
      log: [], h: null, phase: 'play', winner: -1, moves: 0, seq: 0 };
    m.h = rules.deal(opts, rng(mix(m.seed, 1)), m.dealer);
    if (rules.after) rules.after(m);
    return m;
  }
  const turn = (m) => (m.phase === 'play' ? R(m).turn(m.h) : -1);
  const legal = (m, seat) => (m.phase === 'play' && turn(m) === seat ? R(m).legal(m.h, seat) : []);
  const isBot = (m, seat) => m.opts.seats[seat] === 'bot';
  // giocata: controlla che sia legale, la applica, chiude la mano e la partita → { ok, events }
  function play(m, seat, move) {
    const rules = R(m);
    if (m.phase !== 'play' || rules.turn(m.h) !== seat) return { ok: false, events: [] };
    const ok = rules.legal(m.h, seat).some((x) => rules.same(x, move));
    if (!ok) return { ok: false, events: [] };
    const events = rules.apply(m.h, seat, move);
    m.seq++;
    if (m.opts.seats[seat] === 'me') m.moves++;
    if (rules.done(m.h)) {
      const res = rules.score(m.h, m.opts);
      m.log.push(res);
      res.pts.forEach((p, t) => { m.scores[t] += p; });
      if (res.win >= 0) m.won[res.win]++;
      const w = rules.matchOver(m);
      m.phase = w >= 0 ? 'over' : 'end';
      m.winner = w;
      events.push({ t: 'hand', res, over: w >= 0, winner: w });
    }
    if (rules.after) rules.after(m);
    return { ok: true, events };
  }
  function nextHand(m) {
    if (m.phase !== 'end') return false;
    m.hand++;
    m.dealer = (m.dealer + 1) % m.opts.players;
    m.h = R(m).deal(m.opts, rng(mix(m.seed, m.hand + 1)), m.dealer);
    m.phase = 'play';
    m.seq++;
    if (R(m).after) R(m).after(m);
    return true;
  }
  // vista di un posto: solo le sue carte e quelle pubbliche (la usano i bot, la UI e la rete)
  function view(m, seat) {
    return { game: m.game, seat, opts: m.opts, hand: m.hand, dealer: m.dealer, scores: m.scores.slice(), won: m.won.slice(), phase: m.phase,
      winner: m.winner, turn: turn(m), seq: m.seq, res: m.phase === 'play' ? null : m.log[m.log.length - 1], h: R(m).view(m.h, seat, m.opts) };
  }
  // mossa del computer per quel posto: deterministica (seme della partita, mano, numero di giocate)
  function botMove(m, seat, level) {
    const lv = level === undefined ? m.opts.level : level;
    return R(m).bot(view(m, seat).h, lv, rng(mix(m.seed ^ 0x51ed27, m.hand * 4096 + m.seq * 8 + seat)), m.opts);
  }
  // un passo automatico (per i test e il benchmark): gioca il posto di turno con il suo bot
  function step(m, levels) {
    if (m.phase === 'end') { nextHand(m); return { ok: true, events: [] }; }
    if (m.phase !== 'play') return { ok: false, events: [] };
    const s = turn(m);
    return play(m, s, botMove(m, s, levels ? levels[s] : undefined));
  }
  // stato salvato plausibile? (ripresa da localStorage)
  function validate(m) {
    try {
      if (!m || m.v !== 1 || !RULES[m.game] || !m.opts || !m.h || !Array.isArray(m.scores)) return false;
      if (!['play', 'end', 'over'].includes(m.phase)) return false;
      return R(m).validate ? R(m).validate(m.h, m.opts) : true;
    } catch (e) { return false; }
  }
  // progresso della partita 0..1 (guida musica e frasi di Hari): punti verso l'obiettivo + mano in corso
  function progress(m) {
    if (!m || !m.opts) return 0;
    if (m.phase === 'over') return 1;
    const rules = R(m), best = Math.max(...(rules.targetsHands ? m.won : m.scores));
    const per = rules.targetsHands ? 1 : Math.max(2, m.opts.target / 4);
    const hp = m.phase === 'play' && rules.progress ? rules.progress(m.h) : 1;
    return Math.max(0, Math.min(0.97, (best + hp * per * 0.5) / m.opts.target));
  }

  HH.cards = { rng, mix, shuffle, deck, suitOf, rankOf, teamOf, nTeams, pairsOf, newMatch, legal, play, nextHand, view, botMove, isBot, turn, step,
    register, rules: RULES, validate, clone, progress, CAST };
})(typeof globalThis !== 'undefined' ? globalThis : window);
