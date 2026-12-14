/* Audio di Hari Hari Puzzle — tutto sintetizzato con WebAudio: nessun file, funziona offline.
 *
 * HH.audio.unlock()            al primo tocco (i browser bloccano l'audio prima di un gesto)
 * HH.music.play(track, p)      'menu' | uno per gioco (stesso id: 'hedgedoku', 'boba', … 'snack', 'street', 'drive', 'rally', 'memory', 'spot', 'flight', 'sudoku', 'escape', 'life', 'colors', 'mahjong', 'fm', 'atlas')
 * HH.music.crowd(x)            coro del pubblico di Hari Calcio Manager (brano 'fm', percussioni 'stadium'): 0..1
 * HH.music.variant(id, alt)    il brano id suona come alt (null = di nuovo il suo): tessere siciliane e russe di Hari Mahjong
 *                              (ALIAS: brani condivisi da più giochi, es. 'cards' per tutti i giochi di carte)
 * HH.music.setIntensity(p)     0..1 = quanto manca alla soluzione; gli strumenti entrano a strati:
 *                                 0    melodia + pad
 *                                 .12+ basso          .38+ percussioni
 *                                 .62+ arpeggio e melodia all'ottava
 *                                 .86+ campanelle e tempo +6% (manca pochissimo!)
 * HH.music.duck(on) · setOn(on) · isOn()
 * HH.audio.sfx.*               effetti intonati sulla scala del brano in corso (pick/set = vetro sollevato/appoggiato)
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  let ac = null, sfxBus, musicBus, noise;
  let sfxOn = true, musicOn = true, ducked = false, unlocked = false;
  const MUSIC_VOL = 0.42;

  function init() {
    if (ac) return ac;
    const AC = G.AudioContext || G.webkitAudioContext;
    if (!AC) return null;
    try { ac = new AC(); } catch (e) { return null; }
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.005; comp.release.value = 0.2;
    const master = ac.createGain(); master.gain.value = 0.9;
    sfxBus = ac.createGain(); sfxBus.gain.value = sfxOn ? 1 : 0;
    musicBus = ac.createGain(); musicBus.gain.value = 0;
    sfxBus.connect(master); musicBus.connect(master); master.connect(comp); comp.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ac;
  }
  function busVolume(fast) {
    if (!ac) return;
    const v = musicOn ? (ducked ? MUSIC_VOL * 0.25 : MUSIC_VOL) : 0;
    musicBus.gain.cancelScheduledValues(ac.currentTime);
    musicBus.gain.setTargetAtTime(v, ac.currentTime, fast ? 0.05 : 0.35);
  }
  function unlock() {
    if (!init()) return;
    if (ac.state === 'suspended') ac.resume();
    if (!unlocked) { unlocked = true; M.next = ac.currentTime + 0.15; busVolume(); }
    if (!M.timer) M.timer = setInterval(tick, 50);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!ac || !unlocked) return;
      if (document.hidden) ac.suspend(); else { ac.resume(); M.next = ac.currentTime + 0.1; }
    });
  }

  /* ---------- strumenti ---------- */
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function env(dest, t, a, peak, end) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    g.connect(dest);
    return g;
  }
  function osc(dest, type, f, t, end, detune = 0, f2 = 0, slide = 0) {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + slide);
    if (detune) o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(end + 0.05);
  }
  function lowpass(dest, f, q = 0.7) { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q; b.connect(dest); return b; }
  function noiseHit(dest, t, dur, v, type, f, q = 1) {
    const s = ac.createBufferSource(); s.buffer = noise;
    const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q;
    s.connect(b); b.connect(env(dest, t, 0.002, v, t + dur)); s.start(t); s.stop(t + dur + 0.05);
  }

  const V = {
    musicbox(d, f, t, dur, v) {
      const e = t + 1.3 + dur;
      osc(env(d, t, 0.004, v, e), 'sine', f, t, e);
      osc(env(d, t, 0.003, v * 0.3, t + 0.35), 'sine', f * 2, t, t + 0.35);
      osc(env(d, t, 0.002, v * 0.1, t + 0.12), 'sine', f * 5.4, t, t + 0.12);
    },
    marimba(d, f, t, dur, v) {
      const e = t + 0.45 + dur * 0.3;
      osc(env(d, t, 0.004, v, e), 'sine', f, t, e);
      osc(env(d, t, 0.002, v * 0.3, t + 0.07), 'sine', f * 3.9, t, t + 0.07);
      osc(env(d, t, 0.003, v * 0.22, t + 0.22), 'triangle', f * 2, t, t + 0.22);
    },
    pluck(d, f, t, dur, v) {
      const e = t + 0.32 + dur * 0.5;
      const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = 5;
      b.frequency.setValueAtTime(3400, t); b.frequency.exponentialRampToValueAtTime(520, t + 0.28);
      b.connect(env(d, t, 0.004, v, e));
      osc(b, 'square', f, t, e);
      osc(b, 'triangle', f * 2, t, e, 6);
    },
    // balalajka: pizzico brillante ribattuto a tremolo (tremolo sulle note lunghe), come la balalajka russa
    balalaika(d, f, t, dur, v) {
      const n = Math.max(1, Math.min(6, Math.round(dur / 0.09)));
      for (let i = 0; i < n; i++) {
        const tt = t + i * 0.09, e = tt + 0.16, vv = v * (i ? 0.55 : 1);
        const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 1.4; b.frequency.value = f * 3;
        b.connect(env(d, tt, 0.003, vv, e));
        osc(b, 'sawtooth', f, tt, e); osc(b, 'triangle', f * 2.01, tt, e);
      }
    },
    // mandolino (giochi di carte): plettro brillante, tremolo sulle note lunghe come il mandolino napoletano
    mandolin(d, f, t, dur, v) {
      const n = Math.max(1, Math.min(8, Math.round(dur / 0.07)));
      for (let i = 0; i < n; i++) {
        const tt = t + i * 0.07, e = tt + 0.13, vv = v * (i ? 0.5 : 1);
        const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 1.1; b.frequency.value = f * 2.6;
        b.connect(env(d, tt, 0.002, vv, e));
        osc(b, 'sawtooth', f, tt, e, -4); osc(b, 'sawtooth', f, tt, e, 4); osc(b, 'triangle', f * 2, tt, e);
      }
    },
    // fisarmonica: ance (quadra + dente di sega leggermente scordate) con un poco di mantice
    accordion(d, f, t, dur, v) {
      const e = t + dur + 0.08;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v * 0.55, t + 0.04);
      g.gain.setValueAtTime(v * 0.5, t + Math.max(0.05, dur));
      g.gain.exponentialRampToValueAtTime(0.0001, e);
      g.connect(d);
      const b = lowpass(g, 2200, 0.9);
      osc(b, 'square', f, t, e, -6); osc(b, 'sawtooth', f, t, e, 7); osc(b, 'square', f * 2, t, e, 3);
    },
    koto(d, f, t, dur, v) {
      const e = t + 1.2 + dur * 0.4;
      const b = lowpass(env(d, t, 0.003, v, e), 2400);
      osc(b, 'triangle', f * 0.985, t, e, 0, f, 0.05);
      osc(env(b, t, 0.002, 0.6, t + 0.12), 'sawtooth', f, t, t + 0.12);
    },
    bell(d, f, t, dur, v) {
      const e = t + 2;
      osc(env(d, t, 0.003, v, e), 'sine', f, t, e);
      osc(env(d, t, 0.002, v * 0.4, t + 0.9), 'sine', f * 2.76, t, t + 0.9);
      osc(env(d, t, 0.002, v * 0.16, t + 0.3), 'sine', f * 5.4, t, t + 0.3);
    },
    pad(d, f, t, dur, v) {
      const e = t + dur + 0.9;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.35);
      g.gain.setValueAtTime(v, t + dur);
      g.gain.exponentialRampToValueAtTime(0.0001, e);
      g.connect(d);
      const b = lowpass(g, 1100);
      osc(b, 'triangle', f, t, e, -7);
      osc(b, 'triangle', f, t, e, 7);
    },
    bass(d, f, t, dur, v) {
      const e = t + Math.min(0.6, dur * 0.9) + 0.08;
      const g = env(d, t, 0.006, v, e);
      osc(lowpass(g, 700), 'triangle', f, t, e);
      osc(g, 'sine', f, t, e);
    },
    kick(d, t, v) { osc(env(d, t, 0.002, v, t + 0.22), 'sine', 150, t, t + 0.22, 0, 45, 0.12); },
    hat(d, t, v) { noiseHit(d, t, 0.045, v, 'highpass', 7500); },
    shaker(d, t, v) { noiseHit(d, t, 0.08, v, 'bandpass', 5200, 1.2); },
    wood(d, t, v, f = 900) {
      osc(env(d, t, 0.001, v, t + 0.06), 'triangle', f, t, t + 0.06);
      osc(env(d, t, 0.001, v * 0.5, t + 0.03), 'sine', f * 2.3, t, t + 0.03);
    },
    bubble(d, t, v) {
      const f = 380 + Math.random() * 220;
      osc(env(d, t, 0.004, v, t + 0.12), 'sine', f, t, t + 0.12, 0, f * 3.2, 0.1);
    },
  };

  /* ---------- brani ----------
   * mel: 8 battute × 8 crome; numeri = gradi della scala maggiore (1 = tonica, 8 = ottava), "." pausa, "-" tenuta
   * chords: grado della triade per battuta · bass: R tonica, F quinta, O ottava */
  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const TRACKS = {
    menu: {
      bpm: 84, root: 65, lead: 'musicbox', arp: 'musicbox', swing: 0, perc: 'lullaby',
      chords: [1, 6, 4, 5, 1, 6, 4, 1], bass: 'R . . . F . . .',
      mel: ['5 . 6 5 3 . 1 .', '2 . 3 4 3 . 1 .', '4 . 5 6 5 . 4 3', '2 . 3 2 5 - - .',
        '8 . 7 6 5 . 3 .', '6 . 5 4 3 . 1 .', '4 3 4 5 6 . 5 4', '3 . 2 . 1 - - .'],
    },
    hedgedoku: {
      bpm: 104, root: 60, lead: 'marimba', arp: 'marimba', swing: 0, perc: 'pop',
      chords: [1, 2, 1, 5, 1, 4, 5, 1], bass: 'R . F . R . F O',
      mel: ['1 3 5 3 6 5 3 .', '2 4 6 4 5 . 3 .', '1 3 5 8 7 5 6 .', '5 4 3 2 1 . . .',
        '3 5 8 5 9 8 6 .', '4 6 8 6 7 . 5 .', '6 5 4 3 4 5 6 7', '8 . 5 . 8 - - .'],
    },
    boba: {
      bpm: 112, root: 67, lead: 'pluck', arp: 'pluck', swing: 0.2, perc: 'bubbly',
      chords: [1, 4, 2, 1, 1, 4, 5, 1], bass: 'R . O . F . O .',
      mel: ['5 . 5 6 5 . 3 .', '6 . 6 8 6 . 5 .', '4 . 4 5 4 . 2 .', '3 2 1 2 3 . 5 .',
        '5 . 5 6 5 . 8 .', '9 . 8 6 5 . 3 .', '4 . 6 . 5 . 2 .', '1 . 3 5 8 . . .'],
    },
    sushi: {
      bpm: 118, root: 62, lead: 'koto', arp: 'marimba', swing: 0.12, perc: 'pop',
      chords: [1, 6, 4, 5, 1, 6, 2, 1], bass: 'R . F . R F . O',
      mel: ['5 6 8 . 6 5 3 .', '6 . 5 3 2 3 5 .', '4 . 6 8 6 4 2 .', '5 3 2 . 5 - - .',
        '8 . 9 8 6 5 6 .', '6 5 3 5 6 8 6 .', '2 . 4 6 5 4 2 .', '1 . 3 5 1 - - .'],
    },
    fixit: {
      bpm: 108, root: 64, lead: 'pluck', arp: 'marimba', swing: 0.12, perc: 'pop',
      chords: [1, 4, 1, 5, 1, 4, 5, 1], bass: 'R . F R . F O .',
      mel: ['1 . 3 5 5 . 3 .', '4 . 6 4 3 . 2 .', '1 . 3 5 8 . 6 5', '4 3 2 3 1 - - .',
        '5 . 5 6 5 . 3 1', '6 . 6 8 6 . 5 .', '4 . 5 6 5 3 2 .', '1 . 5 . 1 - - .'],
    },
    // sfilata nel giardino: marcetta saltellante (pluck + marimba), basso a passo di marcia
    parade: {
      bpm: 126, root: 65, lead: 'pluck', arp: 'marimba', swing: 0.18, perc: 'pop',
      chords: [1, 5, 6, 4, 1, 5, 4, 1], bass: 'R . F . R . F .',
      mel: ['1 . 3 5 8 . 5 .', '7 . 5 7 9 . 7 .', '6 . 8 6 5 . 3 .', '4 6 8 6 4 - - .',
        '3 . 5 8 10 . 8 .', '9 . 7 5 7 . 5 .', '6 8 6 4 2 . 4 .', '3 . 2 . 1 - - .'],
    },
    // disegni che appaiono: carillon tranquillo e curioso
    pixel: {
      bpm: 96, root: 69, lead: 'musicbox', arp: 'marimba', swing: 0.1, perc: 'lullaby',
      chords: [1, 4, 6, 5, 1, 4, 5, 1], bass: 'R . F . O . F .',
      mel: ['3 . 5 . 6 5 3 .', '4 . 6 . 8 6 4 .', '6 5 3 1 2 . 3 .', '5 . . 4 3 - - .',
        '8 . 6 . 5 6 8 .', '9 . 8 6 4 . 6 .', '5 6 5 3 2 3 2 .', '1 . 3 . 1 - - .'],
    },
    // mochi rosa e verdi: valzerino a coppie di note, alternato come i colori
    binary: {
      bpm: 110, root: 63, lead: 'marimba', arp: 'pluck', swing: 0.15, perc: 'bubbly',
      chords: [1, 6, 2, 5, 1, 6, 4, 1], bass: 'R . O . R . O .',
      mel: ['1 3 1 3 5 . 3 .', '6 8 6 8 5 . . .', '2 4 2 4 6 . 4 .', '5 7 5 7 9 - - .',
        '8 6 8 6 5 . 6 .', '4 6 4 6 3 . 1 .', '2 3 4 5 6 5 4 .', '3 . 2 . 1 - - .'],
    },
    // gomitoli e gattini: melodia che "srotola" a scale morbide
    yarn: {
      bpm: 100, root: 67, lead: 'pluck', arp: 'musicbox', swing: 0.2, perc: 'pop',
      chords: [1, 2, 4, 1, 6, 2, 5, 1], bass: 'R . . F . R . .',
      mel: ['1 2 3 5 . 3 2 .', '2 3 4 6 . 4 3 .', '4 5 6 8 . 6 5 .', '5 - 3 . 2 - - .',
        '6 5 4 3 . 5 6 .', '2 3 4 5 . 6 7 .', '8 7 6 5 4 3 2 .', '1 . 5 . 1 - - .'],
    },
    // corde e nodini: melodia che si annoda e si scioglie (koto + carillon)
    ropes: {
      bpm: 98, root: 64, lead: 'koto', arp: 'musicbox', swing: 0.1, perc: 'pop',
      chords: [1, 6, 4, 5, 1, 2, 5, 1], bass: 'R . F . R . O .',
      mel: ['3 5 3 2 1 . 5 .', '6 8 6 5 3 . . .', '4 6 4 3 2 . 6 .', '5 - 4 3 2 - - .',
        '1 3 5 8 7 . 5 .', '6 5 4 3 4 . 6 .', '5 6 5 4 3 2 3 .', '1 . 5 . 1 - - .'],
    },
    // merende lungo il sentiero: galoppata allegra e saltellante (pluck + marimba), basso a passo di corsa
    snack: {
      bpm: 132, root: 62, lead: 'pluck', arp: 'marimba', swing: 0.1, perc: 'bubbly',
      chords: [1, 4, 5, 1, 6, 4, 5, 1], bass: 'R . O . F . O .',
      mel: ['5 . 5 6 8 . 6 5', '6 . 8 . 9 8 6 .', '5 4 3 . 5 . 2 .', '3 5 8 . 5 - - .',
        '8 . 8 9 10 . 9 8', '6 . 8 6 4 . 6 .', '5 6 5 4 3 . 2 .', '1 . 5 . 1 - - .'],
    },
    // Hari Snack Street: passeggiata energica per le strade (beat 'em up tenero), pluck saltellante + marimba, basso che marcia sulle ottave
    street: {
      bpm: 136, root: 65, lead: 'pluck', arp: 'marimba', swing: 0.08, perc: 'pop',
      chords: [1, 6, 4, 5, 1, 6, 2, 1], bass: 'R O F O R O F O',
      mel: ['8 . 8 5 6 . 8 .', '9 8 6 . 5 . 3 .', '4 . 6 . 8 6 4 .', '5 - 7 . 9 - - .',
        '8 . 10 8 9 . 8 6', '6 . 8 . 5 . 3 5', '6 8 9 . 8 6 5 .', '8 . 5 . 8 - - .'],
    },
    // Hari Taxi: giro in città, ritmo da canzoncina "on the road" con lo shuffle (pluck + marimba), basso che cammina
    drive: {
      bpm: 128, root: 64, lead: 'pluck', arp: 'marimba', swing: 0.16, perc: 'pop',
      chords: [1, 4, 5, 1, 6, 2, 5, 1], bass: 'R . F . O . F .',
      mel: ['1 3 5 . 6 5 3 .', '4 . 6 4 8 . 6 .', '5 . 7 5 9 8 7 5', '8 - 5 . 3 - - .',
        '6 . 8 6 5 . 3 5', '2 4 6 . 4 . 2 .', '5 6 7 8 9 . 7 .', '8 . 5 . 1 - - .'],
    },
    // Hari Fishing: pomeriggio sul pontile, barcarola dondolante in 6/8 "finto" (koto + carillon), basso che culla
    fish: {
      bpm: 92, root: 62, lead: 'koto', arp: 'musicbox', swing: 0.22, perc: 'lullaby',
      chords: [1, 4, 1, 5, 6, 4, 5, 1], bass: 'R . . F . . O .',
      mel: ['3 . 5 6 5 . 3 .', '4 . 6 8 6 - 4 .', '5 . 3 1 3 . 5 .', '2 . 4 5 7 - - .',
        '6 . 8 9 8 . 6 .', '4 . 6 4 3 . 1 .', '2 3 4 5 6 5 4 2', '1 . 3 . 1 - - .'],
    },
    // Hari Express: trenino in campagna, ritmo "ciuf-ciuf" in Sol con lo shuffle (marimba + carillon), basso a ottave
    express: {
      bpm: 112, root: 67, lead: 'marimba', arp: 'musicbox', swing: 0.14, perc: 'pop',
      chords: [1, 4, 5, 1, 6, 4, 2, 1], bass: 'R . O . F . O .',
      mel: ['5 . 5 6 5 . 3 .', '4 . 6 . 8 6 4 .', '5 6 7 . 5 . 2 .', '1 3 5 . 8 - - .',
        '6 . 6 8 6 . 5 .', '4 . 6 4 1 . 4 .', '2 . 4 6 5 . 4 2', '1 . 5 . 1 - - .'],
    },
    // Hari Metro: viaggio in metropolitana, arpeggi che "girano" come le linee sulla mappa (carillon + marimba), basso
    // regolare come le rotaie; con la pressione (stazioni affollate) arrivano percussioni, arpeggio e tempo più svelto
    metro: {
      bpm: 100, root: 65, lead: 'musicbox', arp: 'marimba', swing: 0.04, perc: 'bubbly',
      chords: [1, 5, 6, 4, 1, 5, 4, 1], bass: 'R . R . F . R .',
      mel: ['1 3 5 . 3 5 8 .', '7 . 5 . 2 . 5 .', '6 . 8 6 3 . 1 .', '4 . 6 8 6 - - .',
        '8 . 5 . 3 5 8 .', '9 . 7 5 2 . 5 7', '6 8 6 4 1 . 4 6', '8 . 5 . 1 - - .'],
    },
    // Hari Merenda: avventura in prima persona, marcetta energica ma allegra in Mi bemolle (pluck + marimba), basso che
    // spinge sulle ottave; col boss (progress ≥ 0,86) arrivano campanelle e tempo più svelto
    munch: {
      bpm: 134, root: 63, lead: 'pluck', arp: 'marimba', swing: 0.06, perc: 'pop',
      chords: [1, 6, 4, 5, 1, 6, 2, 1], bass: 'R O R F R O F O',
      mel: ['8 . 5 8 10 . 8 .', '9 . 6 9 8 . 5 .', '6 8 10 . 9 8 6 .', '5 - 7 . 9 - - .',
        '8 . 10 12 10 . 8 .', '9 . 8 6 8 . 9 10', '9 8 6 . 5 6 7 .', '8 . 5 . 8 - - .'],
    },
    // Hari Calcio Manager: inno da stadio allegro in Fa (marimba + pluck), battimani e coro del pubblico (perc 'stadium', HH.music.crowd)
    fm: { bpm: 128, root: 65, lead: 'marimba', arp: 'pluck', swing: 0.08, perc: 'stadium', chords: [1, 4, 5, 1, 6, 4, 5, 1], bass: 'R . F . O . F .',
      mel: ['8 . 8 . 10 8 5 .', '6 . 8 10 11 - 10 .', '9 . 7 5 7 . 9 .', '8 - - . 5 . . .', '10 . 10 . 12 10 8 .', '11 . 10 8 6 . 8 .', '9 . 10 9 7 . 5 .', '8 . 5 . 8 - - .'] },
    // Hari Rally: corsa nel bosco, galoppo energico in Re con le sincopi (pluck + marimba), basso che spinge sulle ottave
    rally: {
      bpm: 138, root: 62, lead: 'pluck', arp: 'marimba', swing: 0.06, perc: 'pop',
      chords: [1, 5, 6, 4, 1, 5, 4, 1], bass: 'R O R O F O R O',
      mel: ['5 5 8 . 5 . 9 8', '7 . 5 . 7 9 . 7', '6 8 10 . 8 6 5 .', '4 6 8 . 9 - - .',
        '8 . 5 8 10 . 9 8', '9 . 7 5 7 . 9 .', '10 . 8 6 8 . 9 10', '8 . 5 . 8 - - .'],
    },
    // Hari Memory: carillon tranquillo a "coppie" di frasi (ogni frase si ripete, come le carte uguali)
    memory: {
      bpm: 92, root: 67, lead: 'musicbox', arp: 'marimba', swing: 0.08, perc: 'lullaby',
      chords: [1, 6, 4, 5, 1, 6, 2, 1], bass: 'R . . F . R . .',
      mel: ['5 . 3 . 6 5 3 .', '5 . 3 . 6 5 3 .', '4 . 6 . 8 6 4 .', '5 - 3 . 2 - - .',
        '8 . 6 . 9 8 6 .', '8 . 6 . 9 8 6 .', '4 5 6 5 4 3 2 .', '1 . 3 . 1 - - .'],
    },
    // Hari Atlas: canzoncina «giramondo» in Sol, valzerino da viaggio (marimba + carillon), un tema che cambia paese
    // ogni due battute salendo di tono come un aereo che decolla
    atlas: {
      bpm: 108, root: 67, lead: 'marimba', arp: 'musicbox', swing: 0.1, perc: 'pop',
      chords: [1, 4, 5, 1, 6, 2, 5, 1], bass: 'R . F . O . F .',
      mel: ['5 . 8 . 10 8 5 .', '6 . 8 6 4 . 3 .', '5 7 9 . 8 7 5 .', '4 - 5 . 6 - - .',
        '8 . 10 . 12 10 8 .', '9 . 8 6 4 . 6 .', '7 . 9 8 7 5 4 .', '5 . 3 . 1 - - .'],
    },
    // Hari Spot: passeggiata tranquilla fra città e bosco, marimba curiosa che "guarda in giro" e carillon
    spot: {
      bpm: 86, root: 64, lead: 'marimba', arp: 'musicbox', swing: 0.12, perc: 'lullaby',
      chords: [1, 4, 1, 5, 6, 4, 5, 1], bass: 'R . . F . . R .',
      mel: ['3 . 5 . 3 2 1 .', '4 . 6 . 4 3 2 .', '3 5 8 . 7 5 3 .', '2 . . 3 2 - - .',
        '6 . 5 . 6 8 6 .', '4 . 6 . 8 . 6 .', '5 . 3 4 5 . 2 .', '1 . 3 . 1 - - .'],
    },
    // Hari Airlines: canzoncina "da viaggio" che decolla (pluck + carillon), basso che rimbalza come le ruote sulla pista
    flight: {
      bpm: 120, root: 65, lead: 'pluck', arp: 'musicbox', swing: 0.14, perc: 'pop',
      chords: [1, 6, 4, 5, 1, 6, 2, 1], bass: 'R . F . O . F .',
      mel: ['5 . 8 . 7 5 3 .', '6 . 8 6 5 . 3 .', '4 5 6 . 8 6 4 .', '5 - 3 . 2 - - .',
        '8 . 10 . 9 8 6 .', '6 8 9 . 8 6 5 .', '4 . 6 5 4 3 2 .', '1 . 5 . 8 - - .'],
    },
    // Hari Escape: mistero allegro in minore-che-sorride (sesto grado), marimba che "cerca" e carillon che scopre gli indizi
    escape: {
      bpm: 104, root: 62, lead: 'marimba', arp: 'musicbox', swing: 0.18, perc: 'bubbly',
      chords: [6, 4, 6, 5, 6, 4, 5, 1], bass: 'R . F . R . O .',
      mel: ['6 . 8 . 10 . 9 8', '6 . . 4 3 . 4 .', '6 . 8 . 10 12 10 .', '9 - 8 . 5 - - .',
        '13 . 12 10 9 . 10 .', '11 - 10 . 8 . 6 .', '5 . 7 . 9 . 12 .', '8 . 5 . 8 - - .'],
    },
    // Hari Home: vita tranquilla in casa, carillon e marimba col passo morbido della giornata
    life: {
      bpm: 88, root: 65, lead: 'musicbox', arp: 'marimba', swing: 0.16, perc: 'lullaby',
      chords: [1, 4, 6, 5, 1, 4, 2, 1], bass: 'R . . F . R . .',
      mel: ['3 . 5 . 6 5 3 .', '4 . 6 . 8 - 6 .', '6 5 6 8 5 . 3 .', '2 . 3 4 5 - - .',
        '8 . 6 . 5 6 5 3', '4 . 6 . 5 4 3 .', '2 3 4 . 6 5 4 2', '1 . 3 . 1 - - .'],
    },
    // Hari Sudoku: carillon calmo e concentrato in Re, frasi che salgono a gradini come i numeri 1–9, poca percussione
    sudoku: {
      bpm: 78, root: 62, lead: 'musicbox', arp: 'marimba', swing: 0.06, perc: 'lullaby',
      chords: [1, 6, 4, 5, 1, 4, 2, 1], bass: 'R . . . F . . .',
      mel: ['1 . 2 . 3 . 5 .', '6 . 5 . 3 - - .', '4 . 5 . 6 . 8 .', '7 . 5 . 2 - - .',
        '3 . 4 . 5 . 8 .', '9 . 8 . 6 - - .', '4 . 6 5 4 . 2 .', '1 . . . 1 - - .'],
    },
    // Hari Colors: filastrocca vivace e "colorata" in La (marimba + pluck), frasi brevi a domanda e risposta come il gioco
    colors: {
      bpm: 116, root: 69, lead: 'marimba', arp: 'pluck', swing: 0.14, perc: 'bubbly',
      chords: [1, 4, 5, 1, 6, 4, 5, 1], bass: 'R . F . O . F .',
      mel: ['1 3 5 . 5 6 5 .', '4 6 8 . 6 5 4 .', '5 7 9 . 8 7 5 .', '8 - 5 . 3 - - .',
        '6 . 8 6 5 . 3 5', '4 . 6 4 8 . 6 .', '5 6 7 . 9 8 7 .', '8 . 5 . 1 - - .'],
    },
    // Hari Mahjong: giardino del tè, koto calmo sulla scala pentatonica (solo gradi 1 2 3 5 6), sapore orientale
    mahjong: {
      bpm: 80, root: 62, lead: 'koto', arp: 'musicbox', swing: 0.06, perc: 'lullaby',
      chords: [1, 6, 4, 1, 6, 2, 5, 1], bass: 'R . . F . . R .',
      mel: ['3 . 5 6 5 . 3 .', '2 . 3 5 3 - - .', '6 . 8 9 8 6 5 .', '3 5 3 2 1 - - .',
        '5 . 6 8 6 . 5 3', '2 . 3 5 6 - 5 .', '3 . 2 . 3 5 2 .', '1 . 2 3 1 - - .'],
    },
    // variante siciliana (tema delle tessere "Siciliano"): barcarola mediterranea in 6/8 "finto", mandolino a pizzico
    // in minore-che-sorride (sesto grado), basso che dondola come una tarantella lenta
    mahjongSicily: {
      bpm: 96, root: 64, lead: 'pluck', arp: 'marimba', swing: 0.24, perc: 'lullaby',
      chords: [6, 3, 4, 3, 6, 4, 5, 1], bass: 'R . F R . F O .',
      mel: ['6 . 7 8 7 . 6 .', '5 . 6 7 5 - - .', '4 . 6 8 6 . 4 3', '5 - 3 . 5 - - .',
        '6 8 10 . 9 8 7 .', '8 . 6 4 6 . 8 .', '7 . 5 . 2 4 5 .', '8 . 5 . 1 - - .'],
    },
    // variante russa (temi russi): danza in minore naturale (sesto grado come tonica minore), balalajka a tremolo e
    // carillon, basso che cammina come una kalinka lenta che accelera nel ritornello
    mahjongRussia: {
      bpm: 104, root: 62, lead: 'balalaika', arp: 'musicbox', swing: 0.08, perc: 'lullaby',
      chords: [6, 3, 4, 6, 6, 2, 3, 1], bass: 'R . F . R . F .',
      mel: ['6 . 6 7 8 . 7 6', '5 . 5 6 7 - - .', '4 . 4 5 6 . 5 4', '3 - 6 . 6 - - .',
        '10 . 9 8 9 . 8 7', '8 . 7 6 4 - - .', '5 . 6 7 8 7 6 5', '8 . 5 . 1 - - .'],
    },
    // giochi di carte (Hari Scopa, Hari Briscola): da osteria, allegro, tarantella col mandolino a tremolo e la
    // fisarmonica negli arpeggi, basso che saltella tonica-quinta
    cards: {
      bpm: 132, root: 62, lead: 'mandolin', arp: 'accordion', swing: 0.04, perc: 'pop',
      chords: [1, 5, 1, 4, 1, 5, 5, 1], bass: 'R . F . R . F .',
      mel: ['5 . 8 7 6 5 4 3', '2 . 5 4 3 2 1 7', '1 3 5 8 7 5 3 1', '4 . 6 8 6 4 3 2',
        '3 5 8 . 8 7 6 5', '4 3 2 . 7 6 5 4', '5 . 7 . 9 . 7 5', '8 . 5 3 1 - - .'],
    },
    lantern: {
      bpm: 76, root: 62, lead: 'koto', arp: 'koto', swing: 0, perc: 'night',
      chords: [6, 4, 6, 1, 1, 6, 5, 1], bass: 'R . . F . . R .',
      mel: ['6 . 5 . 3 . 5 6', '8 - 6 . 5 - - .', '3 . 5 . 6 5 3 2', '1 - - . 2 3 - .',
        '5 . 6 . 8 . 9 8', '6 - 5 . 3 - - .', '2 . 3 5 6 . 5 3', '2 - 1 - - - - .'],
    },
  };
  Object.values(TRACKS).forEach((tr) => {
    tr.melT = tr.mel.map((b) => b.split(' '));
    tr.bassT = tr.bass.split(' ');
  });
  const deg = (tr, d) => { const i = d - 1, o = Math.floor(i / 7); return tr.root + o * 12 + MAJOR[((i % 7) + 7) % 7]; };
  const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

  /* ---------- sequencer ---------- */
  const M = { tr: TRACKS.menu, name: 'menu', step: 0, next: 0, level: 0.45, target: 0.45, bpmMul: 1, timer: 0, crowd: 0.2 };
  const stepDur = () => 60 / (M.tr.bpm * M.bpmMul) / 2;

  function perc(style, d, pos, t, l, sd) {
    if (style === 'lullaby') {
      if (pos % 2 === 0) V.wood(d, t, 0.045 * l, 1500);
      else V.shaker(d, t, 0.022 * l);
    } else if (style === 'pop') {
      if (pos === 0 || pos === 4) V.kick(d, t, 0.28 * l);
      if (pos === 2 || pos === 6) V.wood(d, t, 0.1 * l, 700);
      V.hat(d, t, (pos % 2 ? 0.025 : 0.045) * l);
    } else if (style === 'bubbly') {
      if (pos === 0 || pos === 4) V.kick(d, t, 0.26 * l);
      V.shaker(d, t, 0.035 * l);
      if (pos === 3 || (pos === 7 && Math.random() < 0.7)) V.bubble(d, t, 0.07 * l);
    } else if (style === 'stadium') {
      // grancassa, battimani del pubblico sul 2 e sul 4, brusio continuo e "oh-oh" del coro che crescono con M.crowd
      const c = M.crowd;
      if (pos === 0 || pos === 4) V.kick(d, t, 0.26 * l);
      if (pos === 2 || pos === 6) { noiseHit(d, t, 0.06, (0.05 + 0.1 * c) * l, 'bandpass', 1500, 1.4); noiseHit(d, t + 0.012, 0.05, (0.03 + 0.07 * c) * l, 'bandpass', 2300, 1.2); }
      noiseHit(d, t, sd * 1.1, 0.012 + 0.05 * c * c, 'bandpass', 700 + c * 500, 0.6);
      if (c > 0.45 && (pos === 0 || pos === 3)) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 750; b.Q.value = 3; b.connect(env(d, t, 0.04, 0.05 * c, t + sd * 1.6)); osc(b, 'sawtooth', mtof(deg(M.tr, M.tr.chords[(M.step >> 3) % 8] + (pos ? 4 : 0)) - 12), t, t + sd * 1.6, 8); }
    } else if (style === 'night') {
      if (pos === 0) V.kick(d, t, 0.15 * l);
      if (pos === 4) V.wood(d, t, 0.07 * l, 520);
      if (pos % 2 === 0) V.wood(d, t + sd * 0.5, 0.022 * l, 2100);
    }
  }

  function playStep(s, t) {
    const tr = M.tr, bar = (s >> 3) % 8, pos = s & 7, sd = stepDur(), I = M.level;
    const L = [1, smooth(0.12, 0.3, I), smooth(0.38, 0.55, I), smooth(0.62, 0.78, I), smooth(0.86, 0.96, I)];
    if (pos & 1) t += tr.swing * sd;
    const d = musicBus;
    const row = tr.melT[bar], tok = row[pos];
    if (tok !== '.' && tok !== '-') {
      let len = 1;
      while (pos + len < 8 && row[pos + len] === '-') len++;
      const f = mtof(deg(tr, +tok));
      V[tr.lead](d, f, t, len * sd, 0.17);
      if (L[3] > 0.02) V[tr.lead](d, f * 2, t + 0.012, len * sd, 0.055 * L[3]);
    }
    const c = tr.chords[bar];
    if (pos === 0) [c, c + 2, c + 4].forEach((x) => V.pad(d, mtof(deg(tr, x) - 12), t, 8 * sd, 0.028));
    if (L[1] > 0.02) {
      const b = tr.bassT[pos];
      if (b !== '.') V.bass(d, mtof((b === 'F' ? deg(tr, c + 4) : deg(tr, c)) - 24 + (b === 'O' ? 12 : 0)), t, 2 * sd, 0.2 * L[1]);
    }
    if (L[2] > 0.02) perc(tr.perc, d, pos, t, L[2], sd);
    if (L[3] > 0.02) {
      const pat = [0, 1, 2, 1, 2, 3, 2, 1];
      for (let k = 0; k < 2; k++) {
        const i = pat[(pos * 2 + k) % 8];
        V[tr.arp](d, mtof(deg(tr, c + i * 2) + 12), t + (k * sd) / 2, sd / 2, 0.045 * L[3]);
      }
    }
    if (L[4] > 0.02 && (pos === 0 || pos === 4)) V.bell(d, mtof(deg(tr, c + 4) + 24), t, sd, 0.05 * L[4]);
  }

  function tick() {
    if (!ac || !musicOn || ac.state !== 'running') return;
    if (M.next < ac.currentTime) M.next = ac.currentTime + 0.05;
    while (M.next < ac.currentTime + 0.2) {
      M.level += (M.target - M.level) * 0.1;
      M.bpmMul += (1 + 0.06 * smooth(0.86, 0.96, M.level) - M.bpmMul) * 0.08;
      playStep(M.step, M.next);
      M.next += stepDur();
      M.step = (M.step + 1) % 64;
    }
  }

  // varianti di un brano (es. Hari Mahjong con le tessere siciliane): play('mahjong') suona il brano scelto qui
  const VARIANT = {};
  // brani condivisi da più giochi: tutti i giochi di carte suonano 'cards'
  const ALIAS = { scopa: 'cards', briscola: 'cards', tresette: 'cards', rubamazzo: 'cards', solitario: 'cards' };
  const music = {
    variant(name, alt) { if (alt && TRACKS[alt]) VARIANT[name] = alt; else delete VARIANT[name]; },
    play(name, p) {
      name = VARIANT[name] || ALIAS[name] || name;
      const tr = TRACKS[name];
      if (!tr) return;
      if (p != null) M.target = Math.max(0, Math.min(1, p));
      if (M.name === name) return;
      M.name = name; M.tr = tr; M.step = 0; M.level = M.target; M.bpmMul = 1;
      if (ac && unlocked) {
        M.next = ac.currentTime + 0.3;
        musicBus.gain.cancelScheduledValues(ac.currentTime);
        musicBus.gain.setValueAtTime(musicBus.gain.value, ac.currentTime);
        musicBus.gain.linearRampToValueAtTime(0.02, ac.currentTime + 0.2);
        busVolume();
      }
    },
    setIntensity(p) { M.target = Math.max(0, Math.min(1, p)); },
    // coro del pubblico (brano 'fm'): 0 = brusio, 1 = stadio in festa (gol)
    crowd(x) { M.crowd += (Math.max(0, Math.min(1, x)) - M.crowd) * (x > M.crowd ? 0.7 : 0.25); },
    crowdLevel: () => M.crowd,
    intensity: () => M.level,
    duck(on) { ducked = on; busVolume(); },
    setOn(on) { musicOn = on; if (ac) { M.next = ac.currentTime + 0.1; busVolume(true); } },
    isOn: () => musicOn,
    current: () => M.name,
    TRACKS, deg,
  };

  /* ---------- effetti ---------- */
  const S = (fn) => (...a) => { if (!sfxOn || !init()) return; fn(ac.currentTime + 0.01, ...a); };
  const sc = (d) => mtof(deg(M.tr, d) + 12);
  const sfx = {
    tap: S((t) => osc(env(sfxBus, t, 0.003, 0.12, t + 0.09), 'sine', 620, t, t + 0.09, 0, 940, 0.06)),
    mark: S((t) => V.wood(sfxBus, t, 0.14, 1400)),
    place: S((t) => {
      osc(env(sfxBus, t, 0.004, 0.14, t + 0.16), 'sine', 330, t, t + 0.16, 0, 760, 0.11);
      V.marimba(sfxBus, sc(5), t + 0.06, 0.2, 0.13);
      V.marimba(sfxBus, sc(8), t + 0.13, 0.2, 0.1);
    }),
    bad: S((t) => {
      V.marimba(sfxBus, mtof(64), t, 0.1, 0.14);
      V.marimba(sfxBus, mtof(60), t + 0.14, 0.1, 0.14);
      osc(env(sfxBus, t + 0.28, 0.01, 0.06, t + 0.6), 'triangle', 330, t + 0.28, t + 0.6, 0, 220, 0.3);
    }),
    heart: S((t) => { [76, 72, 67].forEach((m, i) => V.bell(sfxBus, mtof(m), t + i * 0.12, 0.1, 0.07)); }),
    lose: S((t) => { [67, 65, 64, 60].forEach((m, i) => V.marimba(sfxBus, mtof(m), t + i * 0.22, 0.2, 0.14)); }),
    // bicchiere sollevato: fruscio d'aria che sale + leggero "tink" di vetro (niente campanella)
    pick: S((t) => {
      const s0 = ac.createBufferSource(); s0.buffer = noise;
      const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 1.4;
      b.frequency.setValueAtTime(700, t); b.frequency.exponentialRampToValueAtTime(2600, t + 0.16);
      s0.connect(b); b.connect(env(sfxBus, t, 0.03, 0.05, t + 0.18)); s0.start(t); s0.stop(t + 0.2);
      osc(env(sfxBus, t + 0.01, 0.002, 0.03, t + 0.09), 'sine', 2350, t + 0.01, t + 0.09);
      osc(env(sfxBus, t + 0.01, 0.001, 0.012, t + 0.04), 'sine', 5900, t + 0.01, t + 0.04);
    }),
    // bicchiere riappoggiato: "tok" morbido sul tavolo + vetro appena accennato
    set: S((t) => {
      osc(env(sfxBus, t, 0.002, 0.09, t + 0.08), 'sine', 210, t, t + 0.08, 0, 140, 0.06);
      noiseHit(sfxBus, t, 0.03, 0.03, 'lowpass', 900);
      osc(env(sfxBus, t + 0.005, 0.001, 0.015, t + 0.05), 'sine', 2100, t + 0.005, t + 0.05);
    }),
    pour: S((t, ms = 500) => {
      const n = Math.max(4, Math.round(ms / 80));
      for (let i = 0; i < n; i++) V.bubble(sfxBus, t + (i * ms) / n / 1000, 0.08);
      noiseHit(sfxBus, t, ms / 1000, 0.025, 'bandpass', 1800, 0.8);
    }),
    cupDone: S((t) => [1, 3, 5, 8].forEach((d, i) => V.bell(sfxBus, sc(d), t + i * 0.07, 0.1, 0.08))),
    lightOn: S((t, i = 0) => V.bell(sfxBus, sc([1, 2, 3, 5, 6, 8, 9, 10][i % 8]), t, 0.2, 0.09)),
    lightOff: S((t) => V.koto(sfxBus, sc(1) / 2, t, 0.2, 0.1)),
    star: S((t, i = 0) => { V.bell(sfxBus, sc(5 + i * 2), t, 0.1, 0.1); V.bell(sfxBus, sc(8 + i * 2), t + 0.07, 0.1, 0.07); }),
    giggle: S((t) => [9, 10, 9, 11, 12].forEach((d, i) => {
      const s0 = t + i * 0.075, f = sc(d);
      osc(env(sfxBus, s0, 0.004, 0.07, s0 + 0.08), 'triangle', f, s0, s0 + 0.08, 0, f * 1.12, 0.06);
    })),
    blip: S((t) => { V.marimba(sfxBus, sc(5), t, 0.05, 0.06); V.marimba(sfxBus, sc(8), t + 0.07, 0.05, 0.06); }),
    milestone: S((t) => [1, 3, 5].forEach((d, i) => V.bell(sfxBus, sc(d + 7), t + i * 0.09, 0.1, 0.07))),
    open: S((t) => {
      const s = ac.createBufferSource(); s.buffer = noise;
      const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 2;
      b.frequency.setValueAtTime(400, t); b.frequency.exponentialRampToValueAtTime(3500, t + 0.3);
      s.connect(b); b.connect(env(sfxBus, t, 0.08, 0.07, t + 0.35)); s.start(t); s.stop(t + 0.4);
    }),
    // fruscio della transizione fra le schermate (foglie, petali…): aria che passa, morbida e breve
    rustle: S((t, k = 1) => {
      const s = ac.createBufferSource(); s.buffer = noise;
      const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 0.8;
      b.frequency.setValueAtTime(900, t); b.frequency.exponentialRampToValueAtTime(2600, t + 0.3); b.frequency.exponentialRampToValueAtTime(700, t + 0.7);
      s.connect(b); b.connect(env(sfxBus, t, 0.18, 0.045 * k, t + 0.75)); s.start(t); s.stop(t + 0.8);
    }),
    win: S((t) => {
      [1, 3, 5, 8].forEach((d, i) => V.marimba(sfxBus, sc(d), t + i * 0.1, 0.1, 0.16));
      [1, 3, 5, 8].forEach((d) => V.bell(sfxBus, sc(d), t + 0.45, 0.5, 0.045));
      V.bell(sfxBus, sc(12), t + 0.55, 0.5, 0.08);
    }),
    record: S((t) => [5, 6, 8, 10, 12].forEach((d, i) => V.bell(sfxBus, sc(d), t + i * 0.08, 0.1, 0.08))),
    // clacson buffo "bip bip" (Hari Taxi)
    honk: S((t) => [0, 0.16].forEach((dt, i) => {
      const s0 = t + dt, f = i ? 494 : 523;
      osc(lowpass(env(sfxBus, s0, 0.005, 0.05, s0 + 0.11), 1800), 'square', f, s0, s0 + 0.11);
      osc(env(sfxBus, s0, 0.005, 0.04, s0 + 0.11), 'triangle', f * 1.5, s0, s0 + 0.11);
    })),
    // Hari Express: fischio del treno (due canne, "tuu-tuu"), cassa che incassa le ghiande, clacson del camion
    whistle: S((t) => [0, 0.34].forEach((dt, i) => {
      const s0 = t + dt, d = i ? 0.42 : 0.26;
      [554, 659, 831].forEach((f) => osc(lowpass(env(sfxBus, s0, 0.03, 0.035, s0 + d), 2600), 'triangle', f, s0, s0 + d, 0, f * 0.985, d));
      noiseHit(sfxBus, s0, d, 0.012, 'bandpass', 2400, 1.2);
    })),
    cash: S((t) => {
      noiseHit(sfxBus, t, 0.05, 0.05, 'highpass', 3000);
      V.bell(sfxBus, sc(8), t + 0.04, 0.2, 0.09); V.bell(sfxBus, sc(12), t + 0.12, 0.35, 0.08);
    }),
    horn: S((t) => {
      osc(lowpass(env(sfxBus, t, 0.01, 0.05, t + 0.22), 1400), 'sawtooth', 311, t, t + 0.22);
      osc(lowpass(env(sfxBus, t, 0.01, 0.04, t + 0.22), 1400), 'sawtooth', 392, t, t + 0.22);
    }),
    // Hari Calcio Manager: fischio dell'arbitro (n = 1 corto, 2 doppio, 3 triplo di fine), calcio (v = forza), gol (boato + coro),
    // parata (guantoni), palo ("clang"), applauso
    fmWhistle: S((t, n = 1) => { for (let i = 0; i < n; i++) { const s0 = t + i * 0.28, e = s0 + (i === n - 1 && n > 1 ? 0.5 : 0.2); osc(lowpass(env(sfxBus, s0, 0.01, 0.05, e), 4200), 'sine', 2900, s0, e, 0, 3100, 0.05); osc(env(sfxBus, s0, 0.01, 0.02, e), 'square', 2950, s0, e, 30); } }),
    fmKick: S((t, v = 0.5) => { osc(env(sfxBus, t, 0.002, 0.05 + v * 0.08, t + 0.09), 'sine', 180 + v * 60, t, t + 0.09, 0, 70, 0.08); noiseHit(sfxBus, t, 0.03, 0.02 + v * 0.03, 'bandpass', 1200, 1); }),
    fmGoal: S((t) => { noiseHit(sfxBus, t, 1.6, 0.11, 'bandpass', 900, 0.5); noiseHit(sfxBus, t + 0.2, 1.4, 0.07, 'bandpass', 1700, 0.7); [5, 8, 10, 12].forEach((d, i) => V.bell(sfxBus, sc(d), t + 0.1 + i * 0.1, 0.25, 0.07)); }),
    fmSave: S((t) => { noiseHit(sfxBus, t, 0.12, 0.06, 'bandpass', 600, 1.2); osc(env(sfxBus, t + 0.02, 0.002, 0.08, t + 0.12), 'sine', 140, t + 0.02, t + 0.12, 0, 90, 0.1); noiseHit(sfxBus, t + 0.1, 0.5, 0.04, 'bandpass', 1100, 0.6); }),
    fmPost: S((t) => { [523, 1310, 2093].forEach((f, i) => osc(env(sfxBus, t, 0.001, 0.06 / (i + 1), t + 0.6), 'triangle', f, t, t + 0.6, i * 7)); noiseHit(sfxBus, t + 0.05, 0.6, 0.05, 'bandpass', 800, 0.6); }),
    fmCheer: S((t) => { for (let i = 0; i < 9; i++) noiseHit(sfxBus, t + i * 0.07 + Math.random() * 0.03, 0.05, 0.05, 'bandpass', 1400 + Math.random() * 900, 1.3); V.bell(sfxBus, sc(8), t + 0.1, 0.2, 0.06); }),
    // Hari Metro: "din" di una stazione nuova, "pop" del passeggero arrivato, arrivo morbido del treno, avviso di affollamento
    mtDing: S((t) => { V.bell(sfxBus, sc(5), t, 0.35, 0.05); V.bell(sfxBus, sc(8), t + 0.09, 0.5, 0.045); }),
    mtPop: S((t) => osc(env(sfxBus, t, 0.003, 0.035, t + 0.08), 'sine', 880, t, t + 0.08, 0, 1320, 0.05)),
    mtArrive: S((t) => { V.marimba(sfxBus, sc(3), t, 0.18, 0.04); noiseHit(sfxBus, t + 0.02, 0.12, 0.012, 'bandpass', 1800, 0.8); }),
    mtWarn: S((t) => [0, 0.22, 0.44].forEach((dt) => osc(lowpass(env(sfxBus, t + dt, 0.01, 0.05, t + dt + 0.16), 2200), 'triangle', 740, t + dt, t + dt + 0.16, 0, 660, 0.15))),
    // Hari Mahjong: "clac" della tessera d'avorio scelta, coppia tolta (due clac + campanelle), tessera bloccata, rimescolo
    mjClack: S((t) => { V.wood(sfxBus, t, 0.16, 2300); osc(env(sfxBus, t, 0.001, 0.05, t + 0.05), 'triangle', 1500, t, t + 0.05); }),
    mjPair: S((t) => {
      V.wood(sfxBus, t, 0.15, 2100); V.wood(sfxBus, t + 0.07, 0.15, 2500);
      V.koto(sfxBus, sc(5), t + 0.1, 0.2, 0.09); V.bell(sfxBus, sc(8), t + 0.18, 0.3, 0.06);
    }),
    mjNo: S((t) => { V.wood(sfxBus, t, 0.1, 700); V.wood(sfxBus, t + 0.09, 0.08, 560); }),
    mjShuffle: S((t) => { for (let i = 0; i < 7; i++) V.wood(sfxBus, t + i * 0.045 + Math.random() * 0.02, 0.07, 1700 + Math.random() * 1200); }),
    // giochi di carte: carta giocata (fruscio + "tac" sul tavolo), presa (carte raccolte + nota), scopa (festosa:
    // scopata + arpeggio di mandolino e campanelle), mescolata (sfarfallio di carte), carta pescata
    cdPlay: S((t) => { noiseHit(sfxBus, t, 0.05, 0.05, 'bandpass', 2600, 0.9); osc(env(sfxBus, t + 0.03, 0.002, 0.08, t + 0.09), 'sine', 260, t + 0.03, t + 0.09, 0, 170, 0.05); }),
    cdTake: S((t) => {
      for (let i = 0; i < 3; i++) noiseHit(sfxBus, t + i * 0.05, 0.04, 0.035, 'bandpass', 2200 + i * 400, 1);
      V.mandolin(sfxBus, sc(5), t + 0.12, 0.12, 0.07);
    }),
    cdScopa: S((t) => {
      const s0 = ac.createBufferSource(); s0.buffer = noise;
      const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 0.9;
      b.frequency.setValueAtTime(900, t); b.frequency.exponentialRampToValueAtTime(4200, t + 0.28);
      s0.connect(b); b.connect(env(sfxBus, t, 0.03, 0.07, t + 0.3)); s0.start(t); s0.stop(t + 0.32);
      [1, 3, 5, 8, 10].forEach((d, i) => V.mandolin(sfxBus, sc(d), t + 0.25 + i * 0.08, 0.08, 0.08));
      [8, 12].forEach((d, i) => V.bell(sfxBus, sc(d), t + 0.7 + i * 0.1, 0.4, 0.07));
    }),
    cdShuffle: S((t) => { for (let i = 0; i < 12; i++) noiseHit(sfxBus, t + i * 0.028 + Math.random() * 0.01, 0.02, 0.03, 'bandpass', 2400 + Math.random() * 1600, 1.2); }),
    cdDeal: S((t) => noiseHit(sfxBus, t, 0.06, 0.04, 'bandpass', 3000, 0.8)),
    // fase 2: furto del mazzetto (rubamazzo: fruscio che scivola via + glissando birichino), accuso (tresette: "toc toc"
    // sul tavolo + due note di mandolino e una campanella), carta in fondazione (solitario: tac + nota che sale)
    cdSteal: S((t) => {
      const s0 = ac.createBufferSource(); s0.buffer = noise;
      const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 1.2;
      b.frequency.setValueAtTime(3600, t); b.frequency.exponentialRampToValueAtTime(900, t + 0.25);
      s0.connect(b); b.connect(env(sfxBus, t, 0.01, 0.06, t + 0.26)); s0.start(t); s0.stop(t + 0.28);
      [8, 6, 5, 3].forEach((d, i) => V.mandolin(sfxBus, sc(d), t + 0.12 + i * 0.06, 0.07, 0.06));
    }),
    cdAccuso: S((t) => {
      V.wood(sfxBus, t, 0.1, 900); V.wood(sfxBus, t + 0.13, 0.1, 900);
      V.mandolin(sfxBus, sc(5), t + 0.28, 0.12, 0.08); V.mandolin(sfxBus, sc(8), t + 0.38, 0.16, 0.08);
      V.bell(sfxBus, sc(12), t + 0.5, 0.4, 0.06);
    }),
    soFound: S((t) => { noiseHit(sfxBus, t, 0.04, 0.04, 'bandpass', 2600, 0.9); V.mandolin(sfxBus, sc(8), t + 0.04, 0.1, 0.07); V.bell(sfxBus, sc(12), t + 0.1, 0.25, 0.04); }),
    // Hari Merenda: lancio (fruscio intonato per lanciatore), "gnam" (doppio col cibo preferito), sbadiglio, chiave,
    // porta che sale, segreto, ruggito tenero del boss, merenda rubata, schizzo appiccicoso, livello completato
    muThrow: S((t, w = 0) => {
      noiseHit(sfxBus, t, 0.09 + w * 0.02, 0.035, 'bandpass', [2400, 3000, 3600, 1600, 900][w] || 2400, 1.4);
      osc(env(sfxBus, t, 0.003, 0.04, t + 0.08), 'triangle', [660, 880, 990, 520, 330][w] || 660, t, t + 0.08, 0, ([660, 880, 990, 520, 330][w] || 660) * 1.5, 0.07);
    }),
    muGnam: S((t, fav = 0) => {
      [0, 0.11].slice(0, fav ? 2 : 1).forEach((dt) => {
        osc(lowpass(env(sfxBus, t + dt, 0.005, 0.07, t + dt + 0.1), 1400), 'square', 220, t + dt, t + dt + 0.1, 0, 330, 0.08);
        osc(env(sfxBus, t + dt + 0.03, 0.004, 0.05, t + dt + 0.1), 'sine', sc(fav ? 8 : 5), t + dt + 0.03, t + dt + 0.1);
      });
    }),
    muYawn: S((t, big = 0) => {
      const f = big ? 300 : 520;
      osc(lowpass(env(sfxBus, t, 0.12, 0.06, t + 0.7), 1200), 'sawtooth', f, t, t + 0.7, 0, f * 0.55, 0.65);
      osc(env(sfxBus, t, 0.12, 0.05, t + 0.7), 'sine', f * 1.5, t, t + 0.7, 0, f * 0.8, 0.65);
      [0.75, 0.95, 1.15].forEach((dt, i) => V.bell(sfxBus, sc(12 - i * 2), t + dt, 0.3, 0.04));
    }),
    muKey: S((t) => [5, 8, 10, 12].forEach((d, i) => V.bell(sfxBus, sc(d), t + i * 0.08, 0.3, 0.08))),
    muDoor: S((t) => { noiseHit(sfxBus, t, 0.6, 0.04, 'lowpass', 500, 0.8); osc(lowpass(env(sfxBus, t, 0.05, 0.05, t + 0.55), 600), 'triangle', 110, t, t + 0.55, 0, 165, 0.5); }),
    muSecret: S((t) => [1, 3, 5, 8, 10, 12, 15].forEach((d, i) => V.bell(sfxBus, sc(Math.min(14, d)), t + i * 0.06, 0.25, 0.06))),
    muBoss: S((t, small = 0) => {
      const d = small ? 0.35 : 0.7;
      osc(lowpass(env(sfxBus, t, 0.05, small ? 0.06 : 0.09, t + d), 700), 'sawtooth', 98, t, t + d, 0, 82, d);
      osc(lowpass(env(sfxBus, t, 0.05, 0.05, t + d), 900), 'sawtooth', 147, t, t + d, 12, 123, d);
      if (!small) V.marimba(sfxBus, sc(1), t + d, 0.2, 0.12);
    }),
    muSteal: S((t) => { osc(env(sfxBus, t, 0.004, 0.08, t + 0.22), 'triangle', 700, t, t + 0.22, 0, 260, 0.2); noiseHit(sfxBus, t, 0.08, 0.03, 'highpass', 2500); }),
    muSplat: S((t) => { noiseHit(sfxBus, t, 0.14, 0.06, 'lowpass', 900, 1.2); osc(env(sfxBus, t, 0.004, 0.05, t + 0.12), 'sine', 260, t, t + 0.12, 0, 120, 0.1); }),
    muClear: S((t) => {
      [1, 3, 5, 8, 10, 12].forEach((d, i) => V.marimba(sfxBus, sc(d), t + i * 0.09, 0.15, 0.14));
      [1, 3, 5, 8].forEach((d) => V.bell(sfxBus, sc(d + 7 > 14 ? d : d + 7), t + 0.6, 0.6, 0.045));
    }),
    // "bonk" morbido: rimbalzo di gomma
    boing: S((t) => {
      osc(env(sfxBus, t, 0.004, 0.13, t + 0.28), 'sine', 380, t, t + 0.28, 0, 120, 0.25);
      osc(env(sfxBus, t + 0.02, 0.004, 0.05, t + 0.2), 'triangle', 760, t + 0.02, t + 0.2, 0, 300, 0.16);
    }),
    // "ding-dong" della cabina (segnale delle cinture, annunci di Hari Airlines)
    chime: S((t) => { V.bell(sfxBus, sc(10), t, 0.5, 0.08); V.bell(sfxBus, sc(8), t + 0.32, 0.7, 0.08); }),
    // serratura che si apre (Hari Escape): "clic-clac" di legno + due campanelle
    unlock: S((t) => { V.wood(sfxBus, t, 0.1, 1800); V.wood(sfxBus, t + 0.09, 0.1, 1200); V.bell(sfxBus, sc(5), t + 0.18, 0.25, 0.08); V.bell(sfxBus, sc(10), t + 0.3, 0.45, 0.08); }),
    // nota del navigatore (Hari Rally): due bip a destra o a sinistra (panorama), più bassi per le curve strette
    pace: S((t, dir = 0, g = 0) => {
      let d = sfxBus;
      if (dir && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = dir > 0 ? -0.7 : 0.7; p.connect(sfxBus); d = p; }
      const f0 = g ? sc(g + 1) : sc(5);
      [0, 0.11].forEach((dt, i) => osc(lowpass(env(d, t + dt, 0.004, 0.06, t + dt + 0.08), 2600), 'square', i ? f0 * 1.26 : f0, t + dt, t + dt + 0.08));
    }),
    // Hari Rally, power-up (tutti buffi e morbidi): scatola-sorpresa = arpeggio scintillante
    gift: S((t) => [5, 8, 10, 12, 15].forEach((d, i) => V.bell(sfxBus, sc(d), t + i * 0.045, 0.08, 0.06))),
    // turbo carota: fruscio e nota che salgono
    zoom: S((t) => {
      const s0 = ac.createBufferSource(); s0.buffer = noise;
      const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 1.2;
      b.frequency.setValueAtTime(500, t); b.frequency.exponentialRampToValueAtTime(3200, t + 0.5);
      s0.connect(b); b.connect(env(sfxBus, t, 0.05, 0.06, t + 0.6)); s0.start(t); s0.stop(t + 0.65);
      osc(lowpass(env(sfxBus, t, 0.02, 0.05, t + 0.5), 2400), 'triangle', 330, t, t + 0.5, 0, 880, 0.45);
    }),
    // buccia di banana: fischietto che scende e risale ("uiii")
    whee: S((t) => {
      osc(env(sfxBus, t, 0.02, 0.06, t + 0.38), 'sine', 1400, t, t + 0.38, 0, 520, 0.36);
      osc(env(sfxBus, t + 0.36, 0.02, 0.05, t + 0.78), 'sine', 520, t + 0.36, t + 0.78, 0, 1250, 0.4);
    }),
    // pozza di miele: "sbluurp" basso e morbido
    squish: S((t) => {
      osc(lowpass(env(sfxBus, t, 0.01, 0.09, t + 0.35), 600), 'sawtooth', 160, t, t + 0.35, 0, 70, 0.3);
      noiseHit(sfxBus, t, 0.2, 0.03, 'lowpass', 500);
    }),
    // nuvoletta di fiori: soffio + campanellini
    puff: S((t) => { noiseHit(sfxBus, t, 0.35, 0.05, 'bandpass', 1600, 0.7); [8, 10, 12].forEach((d, i) => V.bell(sfxBus, sc(d), t + 0.1 + i * 0.07, 0.1, 0.04)); }),
    // scudo-bolla: bolle che salgono; quando assorbe una spinta scoppia con un "pop"
    bubble: S((t) => { for (let i = 0; i < 4; i++) V.bubble(sfxBus, t + i * 0.06, 0.07); }),
    pop: S((t) => {
      osc(env(sfxBus, t, 0.002, 0.1, t + 0.09), 'sine', 900, t, t + 0.09, 0, 300, 0.08);
      noiseHit(sfxBus, t, 0.05, 0.05, 'highpass', 2500);
    }),
    // salto a molla: "boing" che sale
    sproing: S((t) => {
      osc(env(sfxBus, t, 0.004, 0.09, t + 0.4), 'triangle', 220, t, t + 0.4, 0, 880, 0.3);
      osc(env(sfxBus, t, 0.004, 0.04, t + 0.4), 'sine', 440, t, t + 0.4, 6, 1320, 0.3);
    }),
    // ghianda raccolta: piccolo "tin" · buccia o miele lasciati: "plop"
    tink: S((t) => V.bell(sfxBus, sc(12), t, 0.05, 0.05)),
    plop: S((t) => osc(env(sfxBus, t, 0.003, 0.08, t + 0.15), 'sine', 500, t, t + 0.15, 0, 180, 0.12)),
    // Hari Fishing: lancio (fruscio della lenza che sale, più lungo se il lancio è forte)
    whoosh: S((t, p = 0.6) => {
      const d = 0.25 + p * 0.35;
      const s0 = ac.createBufferSource(); s0.buffer = noise;
      const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 1.6;
      b.frequency.setValueAtTime(600, t); b.frequency.exponentialRampToValueAtTime(2800 + p * 1600, t + d);
      s0.connect(b); b.connect(env(sfxBus, t, 0.04, 0.05 + p * 0.03, t + d)); s0.start(t); s0.stop(t + d + 0.05);
      osc(env(sfxBus, t, 0.02, 0.02, t + d), 'sine', 900, t, t + d, 0, 1800 + p * 900, d);
    }),
    // tuffo in acqua: "plunk" basso + spruzzo (k = 0..1 grandezza)
    splash: S((t, k = 0.6) => {
      osc(env(sfxBus, t, 0.004, 0.06 + k * 0.06, t + 0.22), 'sine', 260, t, t + 0.22, 0, 90, 0.18);
      noiseHit(sfxBus, t + 0.01, 0.18 + k * 0.25, 0.03 + k * 0.05, 'bandpass', 1500 + k * 900, 0.7);
      V.bubble(sfxBus, t + 0.12, 0.05); V.bubble(sfxBus, t + 0.2, 0.04);
    }),
    // clic del mulinello (r = 0..1: più forte e più acuto quando si tira di più)
    reel: S((t, r = 0.5) => {
      noiseHit(sfxBus, t, 0.018, 0.025 + r * 0.03, 'highpass', 3800 + r * 1500);
      osc(env(sfxBus, t, 0.001, 0.012 + r * 0.01, t + 0.03), 'square', 1700 + r * 500, t, t + 0.03);
    }),
    // lenza che si rompe: "twang" elastico che scende
    twang: S((t) => {
      osc(lowpass(env(sfxBus, t, 0.002, 0.08, t + 0.5), 2400), 'sawtooth', 620, t, t + 0.5, 0, 140, 0.45);
      osc(env(sfxBus, t, 0.002, 0.05, t + 0.35), 'triangle', 1240, t, t + 0.35, 8, 300, 0.3);
    }),
    // pesce spaventato sott'acqua: "pip!" che sale di scatto + nuvoletta di bolle
    fishScare: S((t) => {
      osc(env(sfxBus, t, 0.003, 0.07, t + 0.14), 'triangle', 620, t, t + 0.14, 0, 1500, 0.1);
      for (let i = 0; i < 4; i++) V.bubble(sfxBus, t + 0.05 + i * 0.045, 0.06);
    }),
    // abboccata: "blob" basso + due campanelle d'avviso
    fishBite: S((t) => {
      osc(env(sfxBus, t, 0.004, 0.1, t + 0.2), 'sine', 320, t, t + 0.2, 0, 110, 0.16);
      V.bell(sfxBus, sc(8), t + 0.08, 0.12, 0.08); V.bell(sfxBus, sc(12), t + 0.2, 0.12, 0.09);
    }),
    // scatto della fotocamera: due clic + piccolo scintillio
    shutter: S((t) => {
      noiseHit(sfxBus, t, 0.025, 0.08, 'highpass', 2600); noiseHit(sfxBus, t + 0.07, 0.035, 0.06, 'bandpass', 1800, 1.2);
      V.bell(sfxBus, sc(12), t + 0.12, 0.1, 0.04);
    }),
    setMuted(m) { sfxOn = !m; if (sfxBus) sfxBus.gain.value = sfxOn ? 1 : 0; },
    isMuted: () => !sfxOn,
  };

  // motore della macchinina (Hari Rally): ronzio leggero che segue i giri (rpm 0..1) + ghiaia quando si scivola (grit 0..1)
  let E = null;
  function engine(on, rpm = 0, grit = 0) {
    if (!on) {
      if (E && ac) { const e = E; E = null; e.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.06); e.ng.gain.setTargetAtTime(0.0001, ac.currentTime, 0.06); setTimeout(() => { try { e.o1.stop(); e.o2.stop(); e.n.stop(); } catch (x) { /* già fermo */ } }, 400); }
      return;
    }
    if (!sfxOn || !ac || ac.state !== 'running') return;
    const t = ac.currentTime;
    if (!E) {
      const g = ac.createGain(); g.gain.value = 0.0001; g.connect(sfxBus);
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; lp.Q.value = 1.2; lp.connect(g);
      const o1 = ac.createOscillator(); o1.type = 'sawtooth'; o1.connect(lp);
      const o2 = ac.createOscillator(); o2.type = 'triangle'; o2.connect(lp);
      const ng = ac.createGain(); ng.gain.value = 0.0001; ng.connect(sfxBus);
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.8; bp.connect(ng);
      const n = ac.createBufferSource(); n.buffer = noise; n.loop = true; n.connect(bp);
      o1.start(); o2.start(); n.start();
      E = { g, lp, o1, o2, ng, n };
    }
    const f = 46 + rpm * 96;
    E.o1.frequency.setTargetAtTime(f, t, 0.05);
    E.o2.frequency.setTargetAtTime(f * 0.5, t, 0.05);
    E.lp.frequency.setTargetAtTime(340 + rpm * 900, t, 0.08);
    E.g.gain.setTargetAtTime(0.022 + rpm * 0.018, t, 0.08);
    E.ng.gain.setTargetAtTime(0.0001 + grit * 0.045, t, 0.06);
  }

  HH.audio = { unlock, sfx, engine, ready: () => !!ac && ac.state === 'running' };
  HH.music = music;
})(typeof globalThis !== 'undefined' ? globalThis : window);
