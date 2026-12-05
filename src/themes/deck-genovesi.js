/* Mazzo "genovesi" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte genovesi (Liguria): semi francesi, figure a due teste con vesti dai colori del mare (blu e rosso), dorso a onde.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.french({
    id: 'genovesi', name: 'th_d_genovesi',
    double: true, robe: { cuori: 'navy', quadri: 'red', fiori: 'gold', picche: 'teal' }, figures: { hat: 'cap', crown: 'round', qcrown: 'points', beard: 'hair' },
    back: { fill: 'red-2', fill2: 'red', pattern: 'waves', emblem: K.at(30, 40, 16, 0, K.FRENCH.quadri(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
