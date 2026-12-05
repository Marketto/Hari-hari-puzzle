/* Mazzo "sarde" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte sarde (Sardegna): semi spagnoli separati, spade dritte, denari a stella; le figure portano la berritta e i colori del costume sardo (rosso e nero).
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.italian({
    id: 'sarde', name: 'th_d_sarde',
    family: 'spanish', shapes: { denari: 'star', coppe: 'goblet', bastoni: 'club', spade: 'straight' }, rot: { spade: 0, bastoni: 0 }, robe: { denari: 'red', coppe: 'black', bastoni: 'red-2', spade: 'navy' },
    figures: { hat: 'berritta', crown: 'points', horse: 'black', mane: 'wood-2', beard: 'black' }, frame: 'red',
    back: { fill: 'black', fill2: 'red-2', pattern: 'dots', emblem: K.at(30, 40, 16, 0, K.DENARI.star(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
