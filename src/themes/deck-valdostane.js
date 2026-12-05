/* Mazzo "valdostane" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte valdostane (Valle d'Aosta): semi francesi, figure a due teste con vesti verdi e d'oro come i boschi e il sole delle Alpi, dorso verde a stelle.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.french({
    id: 'valdostane', name: 'th_d_valdostane',
    double: true, robe: { cuori: 'green', quadri: 'gold', fiori: 'red-2', picche: 'navy' }, frame: 'green-2', figures: { hat: 'feather', crown: 'tall', qcrown: 'tiara', beard: 'snow' },
    back: { fill: 'green-2', fill2: 'green', pattern: 'stars', emblem: K.at(30, 40, 16, 0, K.FRENCH.picche(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
