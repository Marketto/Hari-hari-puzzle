/* Tema "Friuli-Venezia Giulia": mazzo triestine. Icone (ordine = Mahjong: 4 venti, 3 draghi, 4 fiori, 4 stagioni):
 * miramare, piazza-unita, aquileia, palmanova · alpi-giulie, bora, faro-vittoria · frico, san-daniele, gubana, jota
 * · caffe, ribolla, sedia, scarpets. Significati in docs/themes.md.
 */
(function (G) {
  const HH = G.HH, P = HH.themePrims;
  const { path, line, circ, ell, rect, g, each, dots, face } = P;
  const I = {
    // castello di Miramare: bianco sul promontorio a picco sul golfo di Trieste
    miramare: () => P.sea({ y: 58, fill: 'sea' }) + path('M4 60L10 50H40L48 60Z', 'rock', 1.1) + rect(12, 34, 26, 16, 'marble', 1.2) + P.merlons(12, 34, 26, 5, 'marble')
      + P.tower({ x: 38, base: 50, w: 10, h: 26, fill: 'marble', top: 'merlons', windows: 2 }) + P.windows(14, 38, 20, 6, 4, 2, { ww: 2.4, wh: 3 }) + P.flag(38, 21, 'red', 'snow'),
    // piazza Unità d'Italia a Trieste: il palazzo affacciato sul mare
    'piazza-unita': () => rect(6, 20, 48, 40, 'cream', 1.3) + rect(22, 12, 16, 8, 'cream', 1.1) + rect(28, 6, 4, 6, 'cream', 1) + circ(30, 16, 2.6, 'snow', .9)
      + P.windows(9, 24, 42, 22, 7, 3, { ww: 3, wh: 5 }) + P.arches(6, 50, 48, 10, 6, { fill: 'cream', sw: 1 }) + path('M4 64H56V72H4Z', 'stone-2', 1.1) + P.waves(68, 8, 52, 'sea', 1.2),
    // basilica di Aquileia col campanile e il mosaico
    aquileia: () => P.tower({ x: 42, base: 66, w: 12, h: 52, fill: 'stone', top: 'pyramid', topFill: 'stone-2', windows: 2, belfry: true })
      + P.facade({ x: 22, base: 66, w: 28, h: 24, fill: 'stone', gable: 'triangle', gh: 10, rose: true, trim: '' }) + P.ground(68, 'grass'),
    // Palmanova: la città fortezza a stella a nove punte
    palmanova: () => path(each(9, (i) => { const a = (i / 9) * Math.PI * 2 - Math.PI / 2, b = a + Math.PI / 9; return `${i ? 'L' : 'M'}${(30 + 24 * Math.cos(a)).toFixed(1)} ${(42 + 24 * Math.sin(a)).toFixed(1)}L${(30 + 15 * Math.cos(b)).toFixed(1)} ${(42 + 15 * Math.sin(b)).toFixed(1)}`; }) + 'Z', 'grass', 1.3)
      + circ(30, 42, 11, 'stone', 1.1) + each(6, (i) => line('M30 42v-11', 'stone-2', 1).replace('/>', ` transform="rotate(${i * 60} 30 42)"/>`)) + circ(30, 42, 3, 'red', 1),
    // Alpi Giulie: il monte Mangart e i laghi di Fusine
    'alpi-giulie': () => P.mountain({ pts: [[4, 60], [14, 34], [22, 40], [32, 18], [42, 32], [56, 60]], fill: 'rock', snow: 32 }) + P.lake({ x: 30, y: 66, rx: 22, ry: 5, fill: 'teal' })
      + P.tree({ x: 8, base: 64, h: 16, kind: 'fir' }) + P.tree({ x: 52, base: 64, h: 18, kind: 'fir' }),
    // bora: il vento di Trieste che soffia forte
    bora: () => P.cloud(22, 26, 1.5, 'smoke') + face(22, 22, .8) + path('M30 26q4 0 4 2', 'none', 1.2) + line('M30 30h22M26 38h28M30 46h20M34 54h14', 'sky', 2.2)
      + line('M52 30q4 0 4 -4M54 38q4 0 4 4', 'sky', 2) + g(rect(-2, -10, 4, 20, 'wood', 1) + P.person({ x: 0, base: 10, k: .4, robe: 'red', hat: 'cap', hatFill: 'blue' }), 'translate(42 66) rotate(18)'),
    // faro della Vittoria di Trieste con la statua alata in cima
    'faro-vittoria': () => path('M22 70L26 26H34L38 70Z', 'marble', 1.3) + line('M24 54h12M25 40h10', 'stone-2', 1) + rect(23, 20, 14, 6, 'navy', 1.1) + rect(25, 22, 10, 3, 'yellow', 0)
      + path('M24 20L30 12L36 20Z', 'copper', 1.1) + path('M30 12L26 4L30 6L34 4Z', 'copper', 1) + line('M20 22l-8 -3M40 22l8 -3', 'gold', 1.4) + P.sea({ y: 66, fill: 'sea' }),
    // frico: frittata croccante di formaggio e patate
    frico: () => P.plate({ x: 30, y: 54, rx: 24, ry: 10 }) + ell(30, 48, 19, 10, 'honey', 1.3) + dots([[22, 44], [30, 42], [38, 46], [26, 50], [36, 52]], 2, 'crust') + line('M16 48q14 -6 28 0', 'gold-2', 1) + face(30, 48, .7),
    // prosciutto di San Daniele col suo zampino, e una fetta
    'san-daniele': () => path('M14 22C24 18 46 34 48 48C50 62 40 70 28 70C14 70 8 58 10 46C12 34 10 26 14 22Z', 'crust', 1.4) + path('M14 22L8 10L14 8L18 20Z', 'crust', 1.2)
      + path('M16 52C16 42 40 42 42 52C42 64 18 66 16 52Z', 'ham', 1.2) + line('M18 54C22 48 36 48 40 54', 'snow', 1.6) + path('M44 22C54 22 56 32 48 34C46 30 44 26 44 22Z', 'ham', 1) + face(30, 34, .7),
    // gubana delle Valli del Natisone: la chiocciola di pasta ripiena di noci e uvetta
    gubana: () => circ(30, 46, 20, 'crust', 1.4) + line('M30 46m-2 0a2 2 0 1 1 4 0a5 5 0 1 1 -10 0a8 8 0 1 1 16 0a11 11 0 1 1 -22 0a14 14 0 1 1 28 0', 'wood-2', 1.4)
      + dots([[24, 40], [36, 50], [22, 54], [38, 38]], 1.2, 'choco') + dots([[30, 30], [16, 46], [44, 46]], .8, 'snow'),
    // jota triestina: minestra di fagioli, crauti e patate
    jota: () => P.bowl({ x: 30, y: 44, w: 42, h: 20, fill: 'snow', band: 'navy', food: 'crust' }) + each(6, (i) => ell(18 + i * 5, 43 + (i % 2), 2.4, 1.6, 'wood-2', .7)) + line('M16 42q4 2 8 0M34 46q4 -2 8 0', 'cream-2', 1.4) + P.steam(30, 30),
    // caffè di Trieste: il "nero" in tazzina e la caffettiera
    caffe: () => P.glass({ x: 26, base: 66, h: 18, w: 22, kind: 'cup', drink: 'coffee' }) + P.steam(26, 42) + path('M40 30H52L50 44H42Z', 'grey', 1.2) + path('M40 44H52L54 60H38Z', 'grey', 1.2)
      + path('M43 26L46 22L49 26Z', 'grey-2', .9) + path('M52 34q5 2 0 8', 'none', 1.4) + dots([[18, 34], [34, 32]], 1.6, 'coffee'),
    // Ribolla gialla del Collio: calice di bianco e grappolo dorato
    ribolla: () => P.glass({ x: 22, base: 70, h: 30, w: 15, drink: 'cheese' }) + P.grapes({ x: 42, y: 40, r: 3.6, fill: 'gold' }),
    // la sedia: Manzano e il "triangolo della sedia" (e la sedia gigante)
    sedia: () => rect(16, 14, 4, 56, 'wood', 1.2) + rect(36, 14, 4, 56, 'wood', 1.2) + each(3, (i) => rect(18, 18 + i * 7, 20, 3, 'wood-2', .9)) + path('M12 42H44L46 48H10Z', 'wood', 1.2)
      + rect(12, 48, 4, 22, 'wood', 1.2) + rect(40, 48, 4, 22, 'wood', 1.2) + line('M16 60h24', 'wood-2', 1.4) + face(28, 32, .6),
    // scarpets: le pantofole friulane di velluto ricamato
    scarpets: () => [[24, 44, -10, 'navy'], [36, 58, 8, 'red']].map(([x, y, r, c]) => g(path('M-16 4C-16 -4 -8 -6 0 -6C10 -6 16 -2 16 4C16 8 -16 8 -16 4Z', c, 1.3) + path('M0 -6C4 -10 14 -8 16 4C10 2 4 0 0 -6Z', c, 1.1)
      + P.flower({ x: 6, y: -2, r: 3, petals: 5, fill: 'pink', center: 'yellow', w: .6 }) + line('M-16 6H16', 'black', 2), `translate(${x} ${y}) rotate(${r})`)).join(''),
  };
  P.region({
    id: 'it-friuli', name: 'th_r_friuli', deck: 'triestine', icons: I,
    names: {
      miramare: ['Miramare Castle', 'Castello di Miramare'], 'piazza-unita': ["Piazza Unità d'Italia", "Piazza Unità d'Italia"], aquileia: ['Basilica of Aquileia', 'Basilica di Aquileia'],
      palmanova: ['Star fortress of Palmanova', 'Palmanova'], 'alpi-giulie': ['Julian Alps', 'Alpi Giulie'], bora: ['Bora wind', 'Bora'], 'faro-vittoria': ['Victory Lighthouse', 'Faro della Vittoria'],
      frico: ['Frico', 'Frico'], 'san-daniele': ['San Daniele ham', 'Prosciutto di San Daniele'], gubana: ['Gubana', 'Gubana'], jota: ['Jota soup', 'Jota'],
      caffe: ['Trieste coffee', 'Caffè triestino'], ribolla: ['Ribolla Gialla wine', 'Ribolla gialla'], sedia: ['Chair of Manzano', 'Sedia di Manzano'], scarpets: ['Scarpets slippers', 'Scarpets'],
    },
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
