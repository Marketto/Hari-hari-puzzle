/* Mazzo "trevigiane" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte trevigiane (Veneto): semi italiani intrecciati (spade curve che formano ovali, bastoni dritti incrociati), denari ad anello verde, coppe a vaso; figure in cornice.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.italian({
    id: 'trevigiane', name: 'th_d_trevigiane',
    family: 'italian', shapes: { denari: 'ring', coppe: 'vase', bastoni: 'baton', spade: 'scimitar' }, robe: { denari: 'red', coppe: 'blue', bastoni: 'green', spade: 'purple' }, frame: 'red',
    figures: { hat: 'cap', crown: 'points', horse: 'cream', mane: 'red-2' },
    back: { fill: 'red-2', fill2: 'orange', pattern: 'diamond', emblem: K.at(30, 40, 16, 0, K.DENARI.ring(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
