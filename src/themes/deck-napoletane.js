/* Mazzo "napoletane" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte napoletane (Napoli, Campania e tutto il Sud peninsulare): semi spagnoli separati, spade corte e curve, bastoni come rami nodosi con le foglie, denari a sole, coppe a calice largo.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.italian({
    id: 'napoletane', name: 'th_d_napoletane',
    family: 'spanish', shapes: { denari: 'sun', coppe: 'goblet', bastoni: 'branch', spade: 'curved' }, robe: { denari: 'red', coppe: 'blue', bastoni: 'green', spade: 'orange' },
    figures: { hat: 'cap', crown: 'tall', horse: 'grey', mane: 'black' },
    back: { fill: 'navy', fill2: 'blue', pattern: 'diamond', emblem: K.at(30, 40, 16, 0, K.DENARI.sun(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
