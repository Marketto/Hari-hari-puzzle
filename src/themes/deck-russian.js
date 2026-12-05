/* Mazzo russo da 36 carte (semi francesi, 6–10, Fante, Donna, Re, Asso): figure a due teste ispirate alle carte "Atlas"
 * dell'Ottocento (disegno nuovo e kawaii, nessuna copia): Fante col berretto boiardo, Donna col kokošnik, Re con la
 * corona di pelliccia; indici cirillici В Д К Т; dorso rosso a rombi d'oro con la cupola a cipolla nel medaglione.
 * Usato da tutti i temi russi (ru-*.js); generatore in deck-kit.js (HH.deckKit.russian). */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  // emblema del dorso: cupola a cipolla col tamburo e due stelline
  const dome = P.rect(26.4, 44, 7.2, 6, 'snow', .9) + P.path('M24.6 44C23.6 39.6 28.4 37.6 30 32.4C31.6 37.6 36.4 39.6 35.4 44Z', 'gold', 1)
    + P.line('M30 32.4v-3.4M28.6 30.4h2.8', 'gold-2', .9) + P.rect(23, 50, 14, 2.4, 'red', .8) + P.sparkle(22, 36, 1.8, 'gold') + P.sparkle(38, 36, 1.8, 'gold');
  HH.registerDeck(HH.deckKit.russian({
    id: 'russian', name: 'th_d_russian', frame: 'red-2', trim: 'gold',
    robe: { cuori: 'red', quadri: 'gold', fiori: 'blue', picche: 'green' },
    back: { fill: 'red-2', fill2: 'red', line: 'gold', pattern: 'diamond', emblem: dome },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
