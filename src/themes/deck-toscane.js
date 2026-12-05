/* Mazzo "toscane" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte toscane o fiorentine (Toscana): semi italiani intrecciati, denari col giglio, coppe a calice, figure in cornice rossa con la corona alta.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.italian({
    id: 'toscane', name: 'th_d_toscane',
    family: 'italian', shapes: { denari: 'lily', coppe: 'chalice', bastoni: 'baton', spade: 'scimitar' }, knot: 'gold', robe: { denari: 'red', coppe: 'sky', bastoni: 'green', spade: 'purple' }, frame: 'red-2',
    figures: { hat: 'beret', crown: 'tall', horse: 'cream', mane: 'wood' },
    back: { fill: 'red', fill2: 'snow', line: 'red', pattern: 'stars', emblem: K.at(30, 40, 16, 0, K.DENARI.lily(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
