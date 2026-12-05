/* Hari Mahjong — dai 42 tipi di tessera ai disegni dei temi (src/themes/*), senza DOM.
 * Ogni tipo è una "carta del mazzo" del tema ({ deck: [seme, valore] }) o una "icona del tema" ({ icon }).
 * Fiori (34–37) e stagioni (38–41) ricevono qui la cornice del loro gruppo (uguale in tutti i temi: rosa a puntini per
 * i fiori, doppia azzurra a rombi per le stagioni, quindi riconoscibile anche senza distinguere i colori) e il numero 1–4.
 *
 *   tipo      Classico (mahjong-classic)        Siciliano (it-sicilia + mazzo siciliane)
 *   0–8       cerchi 1–9                        denari 1–7, Cavallo, Re
 *   9–17      bambù 1–9                         coppe 1–7, Cavallo, Re
 *   18–26     caratteri 1–9                     bastoni 1–7, Cavallo, Re
 *   27–30     venti E S O N                     spade: Asso, Fante, Cavallo, Re
 *   31–33     draghi rosso, verde, bianco       Etna, Trinacria, carretto
 *   34–37     fiori                             dolci: cannolo, cassata, arancina, granita con brioche
 *   38–41     stagioni                          isola: fico d'India, limoni, testa di moro, lapa
 *
 * HH.mahjongTiles = { THEMES, spec(th, f), face(th, f) → SVG, label(th, f) } · HH.mahjongArt[th] = { face, label }
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const C = (n) => `var(--mj-${n})`;
  const R9 = [1, 2, 3, 4, 5, 6, 7, 8, 9], RS = [1, 2, 3, 4, 5, 6, 7, 'cavallo', 're'];
  const THEMES = {
    classic: {
      theme: 'mahjong-classic', suits: ['dots', 'bamboo', 'characters'], ranks: R9, honors: [['wind-e'], ['wind-s'], ['wind-w'], ['wind-n']],
      icons: ['dragon-red', 'dragon-green', 'dragon-white', 'plum', 'orchid', 'chrysanthemum', 'bamboo-leaf', 'spring', 'summer', 'autumn', 'winter'],
    },
    sicily: {
      theme: 'it-sicilia', suits: ['denari', 'coppe', 'bastoni'], ranks: RS, honors: [['spade', 1], ['spade', 'fante'], ['spade', 'cavallo'], ['spade', 're']],
      icons: ['etna', 'trinacria', 'carretto', 'cannolo', 'cassata', 'arancina', 'granita', 'fico-india', 'limoni', 'testa-di-moro', 'lapa'],
    },
  };
  // tipo di tessera → { deck: [seme, valore] } | { icon }
  function spec(th, f) {
    const T = THEMES[th];
    if (f < 27) return { deck: [T.suits[(f / 9) | 0], T.ranks[f % 9]] };
    if (f < 31) { const h = T.honors[f - 27]; return h.length === 2 ? { deck: h } : { icon: h[0] }; }
    return { icon: T.icons[f - 31] };
  }
  const frameFlower = `<rect x="3.5" y="3.5" width="53" height="73" rx="7" fill="none" stroke="${C('flower')}" stroke-width="2.4"/>`
    + [[7.5, 7.5], [52.5, 7.5], [7.5, 72.5], [52.5, 72.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${C('flower')}"/>`).join('');
  const frameSeason = `<rect x="3" y="3" width="54" height="74" rx="1.5" fill="none" stroke="${C('season')}" stroke-width="2"/><rect x="6.5" y="6.5" width="47" height="67" rx="1" fill="none" stroke="${C('season')}" stroke-width="1"/>`
    + [[6.5, 6.5], [53.5, 6.5], [6.5, 73.5], [53.5, 73.5]].map(([x, y]) => `<path d="M${x} ${y - 3.2}l3.2 3.2-3.2 3.2-3.2-3.2Z" fill="${C('season')}"/>`).join('');
  const gix = (n, c) => `<text class="mj-ix mj-ix-g" x="44.5" y="69.5" fill="${C(c)}">${n}</text>`;
  const themeOf = (th) => (HH.themes || {})[THEMES[th].theme];

  function face(th, f) {
    const t = themeOf(th);
    if (!t) return '';
    const sp = spec(th, f);
    const pic = sp.deck ? t.deck.draw(sp.deck[0], sp.deck[1]) : t.draw(sp.icon);
    if (f >= 38) return frameSeason + pic + gix(f - 37, 'season');
    if (f >= 34) return frameFlower + pic + gix(f - 33, 'flower');
    return pic;
  }
  // testo breve della tessera (per aria-label): valore della carta, lettera del vento, carattere del drago, numero del gruppo
  function label(th, f) {
    const t = themeOf(th);
    if (!t) return '';
    if (f >= 34) return String(((f - 34) % 4) + 1);
    const sp = spec(th, f);
    return sp.deck ? t.deck.label(sp.deck[0], sp.deck[1]) : (t.label ? t.label(sp.icon) : '');
  }

  HH.mahjongTiles = { THEMES, spec, face, label };
  HH.mahjongArt = {};
  Object.keys(THEMES).forEach((th) => { HH.mahjongArt[th] = { id: th, face: (f) => face(th, f), label: (f) => label(th, f) }; });
})(typeof globalThis !== 'undefined' ? globalThis : window);
