/* Mazzo "bergamasche" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte bergamasche (Bergamo, Lombardia): semi italiani intrecciati, coppe col coperchio, figure senza cornice con il cappello alto.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.italian({
    id: 'bergamasche', name: 'th_d_bergamasche',
    family: 'italian', shapes: { denari: 'ring', coppe: 'lid', bastoni: 'baton', spade: 'scimitar' }, knot: 'blue', hilt: 'red', robe: { denari: 'blue', coppe: 'red', bastoni: 'orange', spade: 'green' },
    figures: { hat: 'tall', crown: 'tall', horse: 'grey', mane: 'navy' },
    back: { fill: 'wood-2', fill2: 'wood', pattern: 'stars', emblem: K.at(30, 40, 16, 0, K.COPPE.lid(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
