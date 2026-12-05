/* Mazzo "piacentine" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte piacentine (Emilia, Marche, Umbria, Lazio): semi spagnoli separati, spade lunghe e dritte, bastoni a randello, denari con il fiore, coppe col coperchio.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.italian({
    id: 'piacentine', name: 'th_d_piacentine',
    family: 'spanish', shapes: { denari: 'flower', coppe: 'lid', bastoni: 'club', spade: 'straight' }, rot: { spade: -18, bastoni: 18 }, robe: { denari: 'red', coppe: 'green', bastoni: 'blue', spade: 'gold' },
    figures: { hat: 'tall', crown: 'round', horse: 'wood', mane: 'wood-2', beard: 'hair' },
    back: { fill: 'red-2', fill2: 'red', pattern: 'check', emblem: K.at(30, 40, 18, 0, K.SPADE.straight(1.3)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
