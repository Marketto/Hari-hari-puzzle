/* Mazzo "triestine" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte triestine (Trieste, Friuli-Venezia Giulia): semi italiani intrecciati con l'indice, denari a stella, coppe larghe, dorso blu come il golfo.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.italian({
    id: 'triestine', name: 'th_d_triestine',
    family: 'italian', shapes: { denari: 'star', coppe: 'goblet', bastoni: 'baton', spade: 'scimitar' }, knot: 'navy', robe: { denari: 'navy', coppe: 'red', bastoni: 'teal', spade: 'gold' }, frame: 'navy',
    figures: { hat: 'feather', crown: 'tall', horse: 'black', mane: 'grey' },
    back: { fill: 'navy', fill2: 'sea-2', pattern: 'waves', emblem: K.at(30, 40, 16, 0, K.DENARI.star(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
