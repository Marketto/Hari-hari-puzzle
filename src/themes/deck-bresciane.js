/* Mazzo "bresciane" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte bresciane (Brescia, Lombardia): semi italiani intrecciati con l'indice nell'angolo, denari con la croce, figure con l'elmo piumato.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.italian({
    id: 'bresciane', name: 'th_d_bresciane',
    family: 'italian', shapes: { denari: 'cross', coppe: 'vase', bastoni: 'baton', spade: 'scimitar' }, knot: 'gold', robe: { denari: 'purple', coppe: 'green', bastoni: 'red', spade: 'blue' }, frame: 'blue',
    figures: { hat: 'helmet', crown: 'round', horse: 'cream', mane: 'gold' },
    back: { fill: 'blue', fill2: 'sky', pattern: 'check', emblem: K.at(30, 40, 16, 0, K.DENARI.cross(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
