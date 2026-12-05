/* Mazzo "trentine" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte trentine (Trentino): semi italiani intrecciati come le trevigiane, da cui derivano; denari a ruota, cornice verde, figure col cappello alpino.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.italian({
    id: 'trentine', name: 'th_d_trentine',
    family: 'italian', shapes: { denari: 'wheel', coppe: 'vase', bastoni: 'baton', spade: 'scimitar' }, knot: 'green', robe: { denari: 'green', coppe: 'red', bastoni: 'blue', spade: 'wood' }, frame: 'green',
    figures: { hat: 'tyrol', crown: 'points', horse: 'wood', mane: 'black', beard: 'hair' },
    back: { fill: 'green-2', fill2: 'leaf', pattern: 'stars', emblem: K.at(30, 40, 16, 0, K.DENARI.wheel(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
