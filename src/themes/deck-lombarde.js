/* Mazzo "lombarde" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte lombarde o milanesi (Lombardia): semi francesi, figure intere (non a due teste) in cornice, dorso blu a scacchi.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.french({
    id: 'lombarde', name: 'th_d_lombarde',
    double: false, frame: 'navy', robe: { cuori: 'red', quadri: 'orange', fiori: 'navy', picche: 'green' }, figures: { hat: 'tall', crown: 'tall', qcrown: 'tiara', beard: 'grey' },
    back: { fill: 'navy', fill2: 'blue', pattern: 'check', emblem: K.at(30, 40, 16, 0, K.FRENCH.fiori(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
