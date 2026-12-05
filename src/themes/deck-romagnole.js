/* Mazzo "romagnole" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte romagnole (Romagna): semi spagnoli separati come le piacentine, denari con la croce, figure col turbante e la corona d'alloro.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.italian({
    id: 'romagnole', name: 'th_d_romagnole',
    family: 'spanish', shapes: { denari: 'cross', coppe: 'chalice', bastoni: 'club', spade: 'straight' }, robe: { denari: 'orange', coppe: 'purple', bastoni: 'green', spade: 'red' },
    figures: { hat: 'turban', crown: 'laurel', horse: 'grey', mane: 'snow', beard: 'grey' },
    back: { fill: 'green-2', fill2: 'green', pattern: 'stripes', emblem: K.at(30, 40, 16, 0, K.DENARI.cross(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
