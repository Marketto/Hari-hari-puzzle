/* Tema "Campania": Napoli, la costiera e Capri, mazzo napoletane. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * castel-ovo, reggia-caserta, faraglioni, paestum · vesuvio, pulcinella, cornicello · pizza, sfogliatella, baba, mozzarella
 * · limoncello, cuccuma, presepe, tombola. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { C, path, line, circ, ell, rect, g, each, dots, face, happy } = P;
  const txt = (x, y, t) => `<text class="th-ix" x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
  const I = {
    // Castel dell'Ovo: fortezza bassa e squadrata sull'isolotto nel golfo
    'castel-ovo': () => P.sea({ y: 58, fill: 'sea' }) + path('M6 60Q10 52 18 54H44Q52 52 56 60Z', 'rock', 1.1)
      + rect(10, 38, 36, 17, 'stone', 1.2) + P.merlons(10, 38, 36, 6, 'stone') + rect(30, 26, 14, 12, 'stone', 1.2) + P.merlons(30, 26, 14, 3, 'stone')
      + rect(46, 44, 8, 11, 'stone-2', 1.1) + each(4, (i) => rect(13 + i * 7, 44, 2.4, 3.4, 'navy', 0)) + rect(35, 30, 2.4, 3.4, 'navy', 0),
    // Reggia di Caserta: lunga facciata con tante finestre e la grande vasca davanti
    'reggia-caserta': () => rect(4, 26, 52, 22, 'pinkstone', 1.2) + rect(22, 20, 16, 28, 'pinkstone', 1.2) + path('M21 20L30 14L39 20Z', 'pinkstone', 1.1)
      + P.windows(6, 29, 14, 15, 3, 3, { ww: 2.4, wh: 3.4 }) + P.windows(40, 29, 14, 15, 3, 3, { ww: 2.4, wh: 3.4 }) + P.windows(24, 24, 12, 18, 3, 3, { ww: 2.4, wh: 3.4 })
      + path('M8 48H52L44 72H16Z', 'grass', 1.1) + path('M24 48H36L40 72H20Z', 'sea', 1) + P.waves(58, 24, 36, 'snow', .9),
    // Faraglioni di Capri: tre scogli nel mare, quello di mezzo con l'arco
    faraglioni: () => P.sun(46, 16, 5) + path('M6 62L8 36Q12 28 18 34L20 62Z', 'rock', 1.2) + path('M22 62L24 30Q30 22 36 30L38 62H33V54a3 4 0 0 0 -6 0V62Z', 'rock', 1.2)
      + path('M41 62L43 44Q48 38 52 44L54 62Z', 'rock', 1.2) + line('M10 44l4 2M26 38l6 2M45 50l4 1', 'stone-2', 1) + P.sea({ y: 60 }),
    // templi di Paestum: dorico, di pietra dorata
    paestum: () => P.temple({ x: 30, base: 62, w: 46, h: 28, cols: 6, fill: 'sand' }) + line('M10 38h40', 'crust', 1) + P.ground(66, 'grass'),
    // Vesuvio sul golfo: il monte Somma a sinistra, il cono a destra, il pino marittimo
    vesuvio: () => P.mountain({ pts: [[4, 62], [10, 44], [16, 38], [20, 44], [24, 40], [30, 50], [34, 62]], fill: 'mount-2' })
      + P.volcano({ x: 37, base: 62, w: 38, h: 32, crater: 9, fill: 'mount', lava: false })
      + P.sea({ y: 60, fill: 'sea' }) + P.tree({ x: 12, base: 64, h: 26, kind: 'pine' }) + face(38, 48, .9),
    // Pulcinella: camicione bianco, coppolone a cono e mezza maschera nera col nasone
    pulcinella: () => P.person({ x: 30, base: 74, k: 1.05, robe: 'snow', hat: 'cone', hatFill: 'snow', hair: 'black', blouse: 'snow' })
      + path('M20 39Q30 34 40 39L40 46Q35 48 32 45L30 52L28 45Q25 48 20 46Z', 'black', 1) + ell(25.6, 41.4, 1.5, 1.2, 'snow', 0) + ell(34.4, 41.4, 1.5, 1.2, 'snow', 0)
      + line('M30 52v20', 'ink', .9) + each(3, (i) => circ(30, 58 + i * 5, .9, 'ink', 0)),
    // corno portafortuna rosso con il cappuccio d'oro
    cornicello: () => path('M20 24C28 18 40 18 42 24C40 40 36 56 22 70C28 56 28 40 20 24Z', 'red', 1.4)
      + each(4, (k) => line(`M${23 + k * 1.2} ${32 + k * 8}q${7 - k} -2 ${13 - k * 2.4} 0`, 'red-2', 1.1)) + line('M25 30q4 14 0 30', 'shine', 1.4)
      + path('M18 24C18 16 44 16 44 24C40 28 22 28 18 24Z', 'gold', 1.3) + circ(31, 13, 3, 'none', 1.4) + face(31, 33, .7),
    // pizza margherita: cornicione, pomodoro, mozzarella, basilico
    pizza: () => circ(30, 44, 23, 'crust', 1.3) + circ(30, 44, 19, 'tomato', 1) + [[22, 36], [36, 34], [30, 46], [20, 50], [40, 50], [31, 58]].map(([x, y]) => ell(x, y, 3.6, 3, 'snow', .7)).join('')
      + P.leaf({ x: 26, y: 40, len: 7, rot: -20, fill: 'basil' }) + P.leaf({ x: 38, y: 42, len: 7, rot: 160, fill: 'basil' }) + P.leaf({ x: 28, y: 54, len: 6, rot: 40, fill: 'basil' })
      + line('M30 44L30 21M30 44L50 56', 'crust', 1.2),
    // sfogliatella riccia: conchiglia di sfoglia a strati, zucchero a velo
    sfogliatella: () => path('M10 54C8 34 22 22 30 22C38 22 52 34 50 54C42 60 18 60 10 54Z', 'crust', 1.3)
      + each(6, (i) => line(`M${14 + i * 1.6} ${52 - i * .4}C${16 + i * 2} ${34 - i * 1.2} ${44 - i * 2} ${34 - i * 1.2} ${46 - i * 1.6} ${52 - i * .4}`, 'gold-2', 1)) + dots([[22, 30], [30, 26], [38, 30], [28, 36]], .9, 'snow') + face(30, 50, .8),
    // babà al rum: a fungo, lucido, con la goccia di sciroppo
    baba: () => path('M16 60V46H44V60Q30 66 16 60Z', 'crust', 1.3) + path('M12 46C10 28 50 28 48 46C44 50 16 50 12 46Z', 'honey', 1.3)
      + path('M20 34q4 -4 8 -3', 'none', 0) + line('M20 36q3 -4 7 -4', 'shine', 1.6) + path('M42 46q1 6 -1 9q-2 -3 -1 -9Z', 'honey', .9) + rect(14, 60, 32, 4, 'snow', 1, 2) + face(30, 52, .8),
    // mozzarella di bufala col nodino, su una foglia
    mozzarella: () => P.leaf({ x: 8, y: 60, len: 46, rot: -6, fill: 'basil' }) + circ(30, 44, 15, 'snow', 1.3) + path('M26 30C26 24 34 24 34 30C32 28 28 28 26 30Z', 'snow', 1.1)
      + line('M24 36q-3 4 -2 10', 'smoke', 1.4) + face(30, 46, .9),
    // limoncello della costiera: bottiglia gialla e un limone
    limoncello: () => P.bottle({ x: 26, base: 70, h: 54, w: 16, fill: 'yellow', label: 'snow', kind: 'slim', cap: 'gold' })
      + P.fruit({ x: 26, y: 50, r: 4, fill: 'yellow', kind: 'lemon', leaf: false }) + P.fruit({ x: 44, y: 62, r: 7, fill: 'yellow', kind: 'lemon' }),
    // cuccumella: la caffettiera napoletana a due corpi e una tazzina
    cuccuma: () => rect(16, 38, 18, 22, 'grey', 1.2, 2) + rect(16, 18, 18, 20, 'smoke', 1.2, 2) + path('M34 46L42 40L42 43L34 50Z', 'grey', 1) + path('M16 24C10 24 10 34 16 34', 'none', 1.6)
      + rect(22, 14, 6, 4, 'grey-2', 1, 1) + P.glass({ x: 46, base: 70, h: 10, w: 10, kind: 'cup', drink: 'coffee' }) + P.steam(46, 56) + face(25, 48, .8),
    // presepe di San Gregorio Armeno: pastore con l'agnellino sotto la stella
    presepe: () => P.sparkle(46, 14, 4.4) + P.person({ x: 26, base: 72, k: .95, robe: 'wood', hat: 'cap', hatFill: 'red', blouse: 'cream' })
      + g(P.critter({ x: 0, y: 0, k: .55, fill: 'snow', ears: 'round', legs: 'grey-2', tail: 'short' }), 'translate(44 62)'),
    // tombola napoletana: il cestino dei numeri (la "smorfia") e un numero estratto
    tombola: () => path('M10 44H50L46 68H14Z', 'wood', 1.3) + each(5, (i) => line(`M${14 + i * 8} 46l-1 20`, 'wood-2', 1)) + line('M11 52H49M12 60H48', 'wood-2', 1)
      + [[18, 40, 'red'], [28, 38, 'blue'], [38, 40, 'green']].map(([x, y, c]) => circ(x, y, 6, c, 1.1)).join('')
      + circ(36, 22, 9, 'snow', 1.3) + txt(36, 25.6, '90'),
  };
  P.region({
    id: 'it-campania', name: 'th_r_campania', deck: 'napoletane', icons: I,
    names: {
      'castel-ovo': ["Castel dell'Ovo", "Castel dell'Ovo"], 'reggia-caserta': ['Royal Palace of Caserta', 'Reggia di Caserta'], faraglioni: ['Faraglioni of Capri', 'Faraglioni di Capri'],
      paestum: ['Temples of Paestum', 'Templi di Paestum'], vesuvio: ['Vesuvius', 'Vesuvio'], pulcinella: ['Pulcinella', 'Pulcinella'], cornicello: ['Lucky horn', 'Cornicello'],
      pizza: ['Pizza Margherita', 'Pizza margherita'], sfogliatella: ['Sfogliatella', 'Sfogliatella'], baba: ['Rum babà', 'Babà'], mozzarella: ['Buffalo mozzarella', 'Mozzarella di bufala'],
      limoncello: ['Limoncello', 'Limoncello'], cuccuma: ['Neapolitan coffee pot', 'Cuccumella'], presepe: ['Nativity figurine', 'Pastore del presepe'], tombola: ['Tombola', 'Tombola'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
