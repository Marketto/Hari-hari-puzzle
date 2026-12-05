/* Mazzo "piemontesi" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte piemontesi (Piemonte): semi francesi, figure a due teste speculari, dorso azzurro a rombi.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.french({
    id: 'piemontesi', name: 'th_d_piemontesi',
    double: true, robe: { cuori: 'red', quadri: 'blue', fiori: 'green', picche: 'purple' }, figures: { hat: 'feather', crown: 'points', qcrown: 'tiara' },
    back: { fill: 'blue', fill2: 'sky', pattern: 'diamond', emblem: K.at(30, 40, 16, 0, K.FRENCH.cuori(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
