/* Mazzo "salisburghesi" (40 carte + dorso), generato da deck-kit.js con i parametri qui sotto.
 * Carte salisburghesi (Alto Adige, giochi come il Watten): semi tedeschi (ghiande, foglie, cuori, campanelli), Unter e Ober al posto di Fante e Cavallo. Il mazzo tradizionale ha 32–36 carte: qui è adattato a 40 (Asso, 2–7, Unter, Ober, Re) per i giochi italiani.
 * Illustrazioni nuove e kawaii ispirate allo stile del mazzo, nessuna copia di editori. Vedi docs/themes.md, "Mazzi".
 */
(function (G) {
  const HH = G.HH, K = HH.deckKit;
  HH.registerDeck(K.german({
    id: 'salisburghesi', name: 'th_d_salisburghesi',
    robe: { ghiande: 'wood', foglie: 'green', cuori: 'red', campanelli: 'gold' }, figures: { hat: 'tyrol', crown: 'points', beard: 'hair' },
    back: { fill: 'green-2', fill2: 'red', pattern: 'diamond', emblem: K.at(30, 40, 16, 0, K.GERMAN.foglie(1.4)) },
  }));
})(typeof globalThis !== 'undefined' ? globalThis : window);
