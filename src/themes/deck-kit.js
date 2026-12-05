/* Generatori parametrici dei mazzi di carte regionali (src/themes/deck-*.js), nucleo dei mazzi.
 * Un file per mazzo chiama HH.deckKit.italian({...}) / .french({...}) / .german({...}) con i suoi parametri (forma dei
 * semi, colori delle vesti, cappelli e corone delle figure, dorso) e registra il risultato con HH.registerDeck.
 * Tutti i mazzi hanno 40 carte (4 semi × 10 valori) e il dorso, per il Mahjong e per i futuri giochi di carte
 * (scopa, briscola, tresette, rubamazzo, solitario).
 *
 * Interfaccia di un mazzo:
 *   { id, name (chiave i18n), system: 'italian'|'french'|'german', suits[4], ranks[10],
 *     draw(suit, rank) → contenuto di <svg viewBox="0 0 60 80"> (il gioco disegna il fondo della carta),
 *     back() → dorso completo (anche il fondo), label(suit, rank) → indice ('1'…'7', '8'/'9'/'10' o 'J'/'Q'/'K'),
 *     value(rank) → 1…10 (valore di presa: le figure valgono 8, 9, 10 come nella scopa), symbol(suit, size) → seme da solo }
 * Illustrazioni nuove e kawaii, ispirate ai semi tradizionali (pubblico dominio): nessuna copia di editori.
 * Colori solo da token --th-* (src/themes/themes.css). Usa le primitive di prims.js (HH.themePrims).
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  if (HH.deckKit) return;
  const P = HH.themePrims;
  const { C, path, line, circ, ell, rect, g, each, ix, face } = P;
  const INK = (w) => `stroke="${C('ink')}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (x, y, size, rot, inner) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''} scale(${(size / 20).toFixed(3)})">${inner}</g>`;

  /* ---------- semi italiani (riquadro 20×20 centrato in 0,0; w = spessore del contorno) ---------- */
  const DENARI = {
    rosette: (w) => `<circle r="9.4" fill="${C('gold')}" ${INK(w)}/><circle r="7" fill="none" stroke="${C('gold-2')}" stroke-width="${w * 1.1}"/>`
      + each(8, (i) => `<ellipse cy="-3.5" rx="1.45" ry="2.5" fill="${C('red')}" transform="rotate(${i * 45})"/>`) + `<circle r="1.7" fill="${C('cream')}"/><circle cx="-5" cy="-5.2" r="1.1" fill="${C('shine')}"/>`,
    sun: (w) => `<circle r="9.4" fill="${C('gold')}" ${INK(w)}/>` + each(12, (i) => `<path d="M0 -8.6V-6" stroke="${C('gold-2')}" stroke-width="${w * 1.1}" transform="rotate(${i * 30})"/>`)
      + `<circle r="5" fill="${C('red')}" ${INK(w * .8)}/><circle r="2.4" fill="${C('gold')}"/><circle r="1" fill="${C('ink')}"/><circle cx="-5" cy="-5.2" r="1.1" fill="${C('shine')}"/>`,
    flower: (w) => `<circle r="9.4" fill="${C('gold')}" ${INK(w)}/>` + each(4, (i) => `<ellipse cy="-3.6" rx="2.6" ry="3.6" fill="${C('blue')}" ${INK(w * .6)} transform="rotate(${i * 90 + 45})"/>`)
      + `<circle r="2" fill="${C('red')}" ${INK(w * .6)}/><circle cx="-5.6" cy="-5" r="1.1" fill="${C('shine')}"/>`,
    ring: (w) => `<circle r="9.4" fill="${C('gold')}" ${INK(w)}/><circle r="6.2" fill="${C('green')}" ${INK(w * .8)}/><circle r="3.4" fill="${C('gold')}" ${INK(w * .6)}/>`
      + each(10, (i) => `<circle cy="-7.8" r=".9" fill="${C('red-2')}" transform="rotate(${i * 36})"/>`),
    star: (w) => `<circle r="9.4" fill="${C('gold')}" ${INK(w)}/><path d="M0 -7L2 -3.4 6 -3.5 4 0 6 3.5 2 3.4 0 7-2 3.4-6 3.5-4 0-6-3.5-2-3.4Z" fill="${C('red')}" ${INK(w * .6)}/><circle r="1.6" fill="${C('cream')}"/>`,
    wheel: (w) => `<circle r="9.4" fill="${C('gold')}" ${INK(w)}/>` + each(8, (i) => `<path d="M0 -2.4V-7.2" stroke="${C('wood-2')}" stroke-width="${w * 1.2}" transform="rotate(${i * 45})"/>`)
      + `<circle r="7.2" fill="none" stroke="${C('wood-2')}" stroke-width="${w}"/><circle r="2.4" fill="${C('red')}" ${INK(w * .6)}/>`,
    lily: (w) => `<circle r="9.4" fill="${C('gold')}" ${INK(w)}/><path d="M0 -7C2 -4 2 -1 0 2C-2 -1 -2 -4 0 -7ZM-1 1C-4 -3 -7 -1 -6 2C-5 3 -3 2 -1 1ZM1 1C4 -3 7 -1 6 2C5 3 3 2 1 1Z" fill="${C('red')}" ${INK(w * .6)}/>`
      + `<path d="M-4 3.4H4M0 3.4V6.6" stroke="${C('red')}" stroke-width="${w * 1.4}"/>`,
    cross: (w) => `<circle r="9.4" fill="${C('gold')}" ${INK(w)}/><circle r="7.4" fill="none" stroke="${C('navy')}" stroke-width="${w * .9}" stroke-dasharray="1.4 1.4"/>`
      + `<path d="M-1.6 -6H1.6V-1.6H6V1.6H1.6V6H-1.6V1.6H-6V-1.6H-1.6Z" fill="${C('red')}" ${INK(w * .6)}/>`,
  };
  const COPPE = {
    chalice: (w) => `<path d="M-1.6 3.6V7.6H1.6V3.6Z" fill="${C('gold')}" ${INK(w)}/><path d="M-6.4 9.8Q0 5.4 6.4 9.8Z" fill="${C('gold')}" ${INK(w)}/>`
      + `<path d="M-8 -7.6H8C8 .4 4.4 4 0 4C-4.4 4 -8 .4 -8 -7.6Z" fill="${C('gold')}" ${INK(w)}/><path d="M-7.6 -4.6H7.6" stroke="${C('red')}" stroke-width="2.4"/>`
      + `<ellipse cy="-7.6" rx="8" ry="1.8" fill="${C('gold-2')}" ${INK(w * .8)}/><circle cy="-1" r="1.3" fill="${C('red')}"/>`,
    goblet: (w) => `<path d="M-1.4 1V7H1.4V1Z" fill="${C('blue')}" ${INK(w)}/><path d="M-6 9.6Q0 5.6 6 9.6Z" fill="${C('blue')}" ${INK(w)}/>`
      + `<path d="M-9 -6H9C9 -1 5 2 0 2C-5 2 -9 -1 -9 -6Z" fill="${C('red')}" ${INK(w)}/><ellipse cy="-6" rx="9" ry="2.4" fill="${C('gold')}" ${INK(w * .8)}/>`
      + `<path d="M-6 -2.6H6" stroke="${C('gold')}" stroke-width="1.4"/><circle cx="-5" cy="-3" r=".9" fill="${C('shine')}"/>`,
    vase: (w) => `<path d="M-5 9.6H5L3 6H-3Z" fill="${C('gold')}" ${INK(w)}/><path d="M-2 6V3H2V6Z" fill="${C('gold-2')}" ${INK(w * .8)}/>`
      + `<path d="M-7 -5C-9 0 -5 3.4 0 3.4C5 3.4 9 0 7 -5Z" fill="${C('blue')}" ${INK(w)}/><path d="M-7 -5C-11 -6 -11 -1 -7.6 -.6M7 -5C11 -6 11 -1 7.6 -.6" fill="none" ${INK(w * .9)}/>`
      + `<path d="M-6.6 -5H6.6L4 -8.6H-4Z" fill="${C('gold')}" ${INK(w)}/><circle cy="-9.6" r="1.4" fill="${C('red')}" ${INK(w * .6)}/><path d="M-5 -1.6H5" stroke="${C('gold')}" stroke-width="1.4"/>`,
    lid: (w) => `<path d="M-1.6 2.6V7.6H1.6V2.6Z" fill="${C('gold')}" ${INK(w)}/><path d="M-6 9.8Q0 6 6 9.8Z" fill="${C('gold')}" ${INK(w)}/>`
      + `<path d="M-7.4 -4H7.4C7.4 1 4 3.4 0 3.4C-4 3.4 -7.4 1 -7.4 -4Z" fill="${C('gold')}" ${INK(w)}/><path d="M-7.6 -4C-7.6 -8 7.6 -8 7.6 -4Z" fill="${C('red')}" ${INK(w)}/>`
      + `<circle cy="-8.4" r="1.6" fill="${C('gold')}" ${INK(w * .7)}/><path d="M-6.6 -.6H6.6" stroke="${C('blue')}" stroke-width="1.6"/>`,
  };
  const BASTONI = {
    club: (w) => `<path d="M-3 9.6L-2.2 -3.2C-5.8 -5.2 -5.6 -9.8 0 -10C5.6 -9.8 5.8 -5.2 2.2 -3.2L3 9.6Z" fill="${C('wood')}" ${INK(w)}/>`
      + `<circle cx="-2.3" cy="-.2" r="1.4" fill="${C('wood-2')}"/><circle cx="2.4" cy="4" r="1.4" fill="${C('wood-2')}"/><circle cx="-1.8" cy="-7" r="1.3" fill="${C('shine')}"/>`
      + `<path d="M1.6 -.8C4.8 -3.4 7.6 -1.6 7.8 .8C5 1 3.2 .4 1.6 -.8Z" fill="${C('green')}" ${INK(w * .7)}/>`,
    branch: (w) => `<path d="M-2.4 10L-1.6 -6C-1.6 -9.4 1.6 -9.4 1.6 -6L2.4 10Z" fill="${C('green')}" ${INK(w)}/>`
      + `<path d="M-1.6 -2C-5 -3 -7.4 -6 -7 -9C-4 -8 -2 -6 -1.6 -2ZM1.8 3C5 2 7.6 -1 7.4 -4C4.4 -3.4 2.2 -1 1.8 3Z" fill="${C('leaf')}" ${INK(w * .7)}/>`
      + `<path d="M-2 5.6H2M-1.8 1H1.8" stroke="${C('green-2')}" stroke-width="${w * .9}"/>`,
    baton: (w) => `<rect x="-1.9" y="-10" width="3.8" height="20" rx="1.9" fill="${C('wood')}" ${INK(w)}/><path d="M-1.9 -6H1.9M-1.9 6H1.9" stroke="${C('red')}" stroke-width="2"/><path d="M-.6 -8V8" stroke="${C('shine')}" stroke-width="${w * .7}"/>`,
  };
  const SPADE = {
    straight: (w) => `<path d="M0 -10C2.6 -6 2.8 0 1.7 4H-1.7C-2.8 0 -2.6 -6 0 -10Z" fill="${C('sky')}" ${INK(w)}/><path d="M0 -8V3" stroke="${C('shine')}" stroke-width="${w * .9}"/>`
      + `<rect x="-5.6" y="3.8" width="11.2" height="2.4" rx="1.2" fill="${C('gold')}" ${INK(w * .9)}/><rect x="-1.25" y="6.2" width="2.5" height="2.9" fill="${C('wood-2')}"/><circle cy="9.8" r="1.5" fill="${C('gold')}" ${INK(w * .7)}/>`,
    curved: (w) => `<path d="M-1.8 4C-2.6 -2 -1 -7 3.6 -10.4C2.6 -6 2.6 -1 1.8 4Z" fill="${C('sky')}" ${INK(w)}/><path d="M0 2C-.2 -3 .8 -6 2.4 -8" fill="none" stroke="${C('shine')}" stroke-width="${w * .9}"/>`
      + `<path d="M-5.6 4.8Q0 2.4 5.6 4.8L5 6.4Q0 4.6 -5 6.4Z" fill="${C('gold')}" ${INK(w * .9)}/><rect x="-1.25" y="6" width="2.5" height="3" fill="${C('red-2')}"/><circle cy="10" r="1.5" fill="${C('gold')}" ${INK(w * .7)}/>`,
    scimitar: (w) => `<path d="M-1.4 4C-4 -1 -3 -7 2 -10.4C-.4 -6 -.6 -1 1.6 4Z" fill="${C('sky')}" ${INK(w)}/>`
      + `<rect x="-5" y="3.8" width="10" height="2.2" rx="1.1" fill="${C('gold')}" ${INK(w * .9)}/><rect x="-1.2" y="6" width="2.4" height="3" fill="${C('navy')}"/><circle cy="9.8" r="1.4" fill="${C('gold')}" ${INK(w * .7)}/>`,
  };
  /* ---------- semi francesi e tedeschi ---------- */
  const HEART = 'M0 9C-6 4 -9.6 0 -9.6 -4C-9.6 -8 -5 -10 0 -5.6C5 -10 9.6 -8 9.6 -4C9.6 0 6 4 0 9Z';
  const FRENCH = {
    cuori: (w, c = 'red') => `<path d="${HEART}" fill="${C(c)}" ${INK(w)}/><path d="M-6 -5C-5 -7 -3 -7 -2 -6" fill="none" stroke="${C('shine')}" stroke-width="${w * .9}"/>`,
    quadri: (w, c = 'red') => `<path d="M0 -10L7.6 0L0 10L-7.6 0Z" fill="${C(c)}" ${INK(w)}/><path d="M-1.6 -6.4L-4.4 -2.4" stroke="${C('shine')}" stroke-width="${w * .9}"/>`,
    fiori: (w, c = 'black') => `<circle cy="-5" r="4.4" fill="${C(c)}" ${INK(w)}/><circle cx="-5" cy="1.4" r="4.4" fill="${C(c)}" ${INK(w)}/><circle cx="5" cy="1.4" r="4.4" fill="${C(c)}" ${INK(w)}/>`
      + `<path d="M-1.4 1L-3 10H3L1.4 1Z" fill="${C(c)}" ${INK(w)}/><circle cy="-.4" r="2.6" fill="${C(c)}"/>`,
    picche: (w, c = 'black') => `<path d="M0 -10C4 -5 9.6 -2 9.6 2C9.6 5.6 5.6 7 1.6 4.4L3 10H-3L-1.6 4.4C-5.6 7 -9.6 5.6 -9.6 2C-9.6 -2 -4 -5 0 -10Z" fill="${C(c)}" ${INK(w)}/>`,
  };
  const GERMAN = {
    ghiande: (w) => `<path d="M-5.6 -1C-6 5 -3 9.6 0 9.6C3 9.6 6 5 5.6 -1Z" fill="${C('tan')}" ${INK(w)}/><path d="M-7 -1C-7 -6 7 -6 7 -1Z" fill="${C('wood-2')}" ${INK(w)}/>`
      + `<path d="M-4.6 -3.4H4.6" stroke="${C('wood')}" stroke-width="${w * .8}" stroke-dasharray="1 1"/><path d="M0 -5V-9.4q2 -1 3 .4" fill="none" ${INK(w)}/><path d="M-2.6 2V6" stroke="${C('shine')}" stroke-width="${w}"/>`,
    foglie: (w) => `<path d="M0 10V6M0 6C-8 3 -10 -4 -6 -8C-3 -10 -1 -8 0 -6C1 -8 3 -10 6 -8C10 -4 8 3 0 6Z" fill="${C('green')}" ${INK(w)}/>`
      + `<path d="M0 6V-5M0 2L-4 -2M0 -1L4 -4M0 2L4 -.6" fill="none" stroke="${C('green-2')}" stroke-width="${w * .8}"/>`,
    cuori: (w) => FRENCH.cuori(w, 'red'),
    campanelli: (w) => `<circle cy="1" r="8" fill="${C('gold')}" ${INK(w)}/><path d="M-8 -.6H8" stroke="${C('red')}" stroke-width="2.2"/><path d="M-7.6 1.4H7.6" fill="none" ${INK(w * .6)}/>`
      + `<path d="M-3 5H3M0 5V8.4" stroke="${C('ink')}" stroke-width="${w}"/><circle cy="-7.6" r="1.6" fill="${C('gold')}" ${INK(w * .8)}/><circle cx="-3.6" cy="-3" r="1.1" fill="${C('shine')}"/>`,
  };

  /* ---------- disposizione dei semi sulle carte numerali (1–7) ---------- */
  const PIPS = [
    null,
    [[30, 44, 34]],
    [[30, 27, 22], [30, 61, 22]],
    [[30, 21, 18], [30, 43, 18], [30, 65, 18]],
    [[19, 28, 18], [41, 28, 18], [19, 58, 18], [41, 58, 18]],
    [[18, 24, 16], [42, 24, 16], [30, 43, 16], [18, 62, 16], [42, 62, 16]],
    [19, 41].flatMap((x) => [22, 43, 64].map((y) => [x, y, 16])),
    [[18, 22, 14], [42, 22, 14], [30, 33, 14], [18, 46, 14], [42, 46, 14], [18, 68, 14], [42, 68, 14]],
  ];
  // disposizione "francese" (come le carte da poker): colonne laterali e centro
  const FPIPS = [
    null, [[30, 42, 30]],
    [[30, 22, 15], [30, 62, 15]],
    [[30, 20, 14], [30, 42, 14], [30, 64, 14]],
    [[19, 22, 14], [41, 22, 14], [19, 62, 14], [41, 62, 14]],
    [[19, 22, 14], [41, 22, 14], [30, 42, 14], [19, 62, 14], [41, 62, 14]],
    [[19, 21, 13], [41, 21, 13], [19, 42, 13], [41, 42, 13], [19, 63, 13], [41, 63, 13]],
    [[19, 21, 13], [41, 21, 13], [30, 31.5, 13], [19, 42, 13], [41, 42, 13], [19, 63, 13], [41, 63, 13]],
  ];

  // disposizione del mazzo russo (6–10, come le carte "Atlas"): due colonne, il centro per 7, 8 (due), 9 e 10 (due)
  const RPIPS = {
    6: [[19, 21, 13], [41, 21, 13], [19, 42, 13], [41, 42, 13], [19, 63, 13], [41, 63, 13]],
    7: [[19, 21, 13], [41, 21, 13], [30, 31.5, 13], [19, 42, 13], [41, 42, 13], [19, 63, 13], [41, 63, 13]],
    8: [[19, 21, 12], [41, 21, 12], [30, 31.5, 12], [19, 42, 12], [41, 42, 12], [30, 52.5, 12], [19, 63, 12], [41, 63, 12]],
    9: [[19, 19, 11], [41, 19, 11], [19, 34, 11], [41, 34, 11], [30, 42, 11], [19, 50, 11], [41, 50, 11], [19, 65, 11], [41, 65, 11]],
    10: [[19, 19, 11], [41, 19, 11], [30, 27, 11], [19, 34, 11], [41, 34, 11], [19, 50, 11], [41, 50, 11], [30, 57, 11], [19, 65, 11], [41, 65, 11]],
  };

  /* ---------- figure (corpo intero o mezzo busto speculare) ---------- */
  function hatOf(kind, robe, x, y) {
    // y = sommità della testa
    if (kind === 'feather') return ell(x, y + 1, 12, 4.6, robe, 1.2) + path(`M${x + 8} ${y}C${x + 12} ${y - 8} ${x + 18} ${y - 10} ${x + 21} ${y - 8}C${x + 18} ${y - 7} ${x + 14} ${y - 4} ${x + 10} ${y + 1}Z`, 'snow', 1);
    if (kind === 'cap') return path(`M${x - 10} ${y + 4}C${x - 10} ${y - 6} ${x + 10} ${y - 6} ${x + 10} ${y + 4}Z`, robe, 1.2) + line(`M${x - 11} ${y + 4}H${x + 11}`, 'gold', 1.6);
    if (kind === 'tall') return path(`M${x - 8} ${y + 3}L${x - 6} ${y - 10}H${x + 6}L${x + 8} ${y + 3}Z`, robe, 1.2) + line(`M${x - 8} ${y + 1}H${x + 8}`, 'gold', 1.6);
    if (kind === 'berritta') return path(`M${x - 9.6} ${y + 4}C${x - 10} ${y - 6} ${x + 2} ${y - 8} ${x + 8} ${y - 4}C${x + 14} ${y - 1} ${x + 16} ${y + 6} ${x + 13} ${y + 10}C${x + 11} ${y + 4} ${x + 8} ${y + 2} ${x + 9.6} ${y + 4}Z`, 'black', 1.2);
    if (kind === 'turban') return ell(x, y + 1, 11, 6, 'snow', 1.2) + line(`M${x - 9} ${y + 2}Q${x} ${y - 3} ${x + 9} ${y + 2}`, robe, 1.4) + circ(x, y - 4, 2, 'red', .8);
    if (kind === 'tyrol') return path(`M${x - 12} ${y + 3}H${x + 12}L${x + 7} ${y}L${x + 5} ${y - 8}H${x - 5}L${x - 7} ${y}Z`, 'green-2', 1.2) + line(`M${x - 6} ${y - 1}H${x + 6}`, 'red', 1.4) + path(`M${x + 5} ${y - 4}l6 -9l-3 10Z`, 'snow', .9);
    if (kind === 'beret') return ell(x + 1, y + 1, 12, 4.4, robe, 1.2) + circ(x + 1, y - 3.6, 1.6, robe, .9) + path(`M${x - 9} ${y + 2}l-3 7 3 -1Z`, 'gold', .8);
    // berretto boiardo di pelliccia (mazzo russo): calotta alta col bordo di pelo
    if (kind === 'boyar') return path(`M${x - 8} ${y + 2}C${x - 9} ${y - 10} ${x + 9} ${y - 10} ${x + 8} ${y + 2}Z`, robe, 1.2) + rect(x - 10.5, y + .4, 21, 4.4, 'tan', 1.1, 2.2) + each(5, (i) => circ(x - 8 + i * 4, y + 2.6, .7, 'wood', 0)) + circ(x, y - 7, 1.4, 'gold', .7);
    if (kind === 'helmet') return path(`M${x - 10} ${y + 5}C${x - 10} ${y - 7} ${x + 10} ${y - 7} ${x + 10} ${y + 5}Z`, 'grey', 1.2) + path(`M${x} ${y - 4}C${x + 4} ${y - 12} ${x + 10} ${y - 10} ${x + 12} ${y - 6}C${x + 8} ${y - 7} ${x + 4} ${y - 5} ${x + 2} ${y - 2}Z`, 'red', 1);
    return path(`M${x - 9.5} ${y + 9}C${x - 9} ${y + 1} ${x - 4} ${y - 1} ${x} ${y - 1}C${x + 4} ${y - 1} ${x + 9} ${y + 1} ${x + 9.5} ${y + 9}C${x + 6} ${y + 5} ${x + 3} ${y + 4} ${x} ${y + 6}C${x - 3} ${y + 4} ${x - 6} ${y + 5} ${x - 9.5} ${y + 9}Z`, 'hair', 1);
  }
  function crownOf(kind, x, y) {
    if (kind === 'tall') return path(`M${x - 9} ${y + 3}L${x - 10} ${y - 9}L${x - 4} ${y - 3}L${x} ${y - 12}L${x + 4} ${y - 3}L${x + 10} ${y - 9}L${x + 9} ${y + 3}Z`, 'gold', 1.2) + circ(x, y - 2, 1.5, 'red', 0);
    if (kind === 'round') return path(`M${x - 9} ${y + 3}V${y - 2}C${x - 9} ${y - 10} ${x + 9} ${y - 10} ${x + 9} ${y - 2}V${y + 3}Z`, 'red', 1.2) + line(`M${x} ${y + 3}V${y - 8}M${x - 9} ${y - 2}Q${x} ${y - 5} ${x + 9} ${y - 2}`, 'gold', 1.6) + circ(x, y - 9, 1.6, 'gold', .8) + rect(x - 10, y, 20, 3.4, 'gold', 1);
    if (kind === 'laurel') return each(5, (i) => ell(x - 8 + i * 4, y + .6, 1.6, 3, 'leaf', .8, -30 + i * 15)) + line(`M${x - 9} ${y + 3}Q${x} ${y - 1} ${x + 9} ${y + 3}`, 'green-2', 1);
    // corona "di Monomaco" (mazzo russo): calotta d'oro a spicchi col bordo di pelliccia e la perla in cima
    if (kind === 'monomakh') return path(`M${x - 8.6} ${y + 2}C${x - 9} ${y - 9} ${x + 9} ${y - 9} ${x + 8.6} ${y + 2}Z`, 'gold', 1.2) + line(`M${x - 4} ${y + 1}Q${x - 4} ${y - 6} ${x} ${y - 7.4}M${x + 4} ${y + 1}Q${x + 4} ${y - 6} ${x} ${y - 7.4}`, 'gold-2', .9)
      + circ(x, y - 8.8, 1.6, 'red', .8) + rect(x - 10.4, y + .6, 20.8, 4.4, 'tan', 1.1, 2.2) + circ(x - 4, y - 2, .9, 'sky', 0) + circ(x + 4, y - 2, .9, 'sky', 0);
    // kokošnik (mazzo russo): diadema a ventaglio con le perle
    if (kind === 'kokoshnik') return path(`M${x - 10} ${y + 4}C${x - 11} ${y - 6} ${x - 5} ${y - 11} ${x} ${y - 11}C${x + 5} ${y - 11} ${x + 11} ${y - 6} ${x + 10} ${y + 4}Z`, 'red', 1.2) + path(`M${x - 7} ${y + 3}C${x - 7} ${y - 4} ${x - 3} ${y - 7.4} ${x} ${y - 7.4}C${x + 3} ${y - 7.4} ${x + 7} ${y - 4} ${x + 7} ${y + 3}`, 'none', 0).replace('fill="none"', `fill="none" stroke="${C('gold')}" stroke-width="1.4"`)
      + each(5, (i) => circ(x - 8 + i * 4, y + 3.4, .9, 'snow', .4)) + circ(x, y - 3, 1.6, 'gold', .7);
    if (kind === 'tiara') return path(`M${x - 8} ${y + 3}Q${x} ${y - 6} ${x + 8} ${y + 3}Z`, 'gold', 1.1) + circ(x, y - 1, 1.6, 'sky', .7) + circ(x - 4, y + 1, 1, 'red', 0) + circ(x + 4, y + 1, 1, 'red', 0);
    return path(`M${x - 10.5} ${y + 4}L${x - 9} ${y - 7}L${x - 4.5} ${y - 1}L${x} ${y - 9.5}L${x + 4.5} ${y - 1}L${x + 9} ${y - 7}L${x + 10.5} ${y + 4}Z`, 'gold', 1.2)
      + circ(x, y - 1, 1.6, 'red', 0) + circ(x - 6.5, y + 1, 1.1, 'blue', 0) + circ(x + 6.5, y + 1, 1.1, 'blue', 0);
  }
  const medal = (sym, x, y, r, on = true) => (on ? circ(x, y, r, 'paper', 1) : '') + sym(x, y, r * 1.6);

  // figura a corpo intero: kind = page | king | queen | horse | soldier (Unter: seme in basso) | officer (Ober: seme in alto)
  function figure(kind, o, robe, sym) {
    const hair = o.hair || 'hair', beard = o.beard || 'snow', trim = o.trim || 'gold';
    if (kind === 'horse') {
      const coat = o.horse || 'cream', mane = o.mane || 'wood-2';
      return path('M44 74C44 60 42 50 39 43C36 34 31 27 22 27C15 27 10.5 31 11 36C11.5 40 15 42 20 41C25 40.5 27 44 27 50C27 58 24 66 21 74Z', coat, 1.2)
        + path('M38 42C44 34 42 24 33 21C30 20 27 21 26 23C31 23 35 27 37 32C38 35 38 38 38 42Z', mane, 1)
        + path('M27.5 24C26 18 28 13.5 31.5 14C33.5 17 33.5 21 32.5 25Z', coat, 1) + circ(25, 31, 1.7, 'ink', 0) + circ(25.6, 30.4, .6, 'shine', 0)
        + circ(13.6, 35, .9, 'ink', 0) + ell(21, 36, 2, 1.2, 'blush', 0) + line('M14 39.5q3 1.8 6 .4', 'ink', 1)
        + line('M12 33L27 28M27 28L33 34', robe, 2) + (o.plume ? path('M30 15C32 8 37 6 40 7C38 9 35 11 32 16Z', o.plume, .9) : '')
        + path('M22 74V60C22 55 26 52 33 52C40 52 45 55 45 60V74Z', robe, 1.2) + line('M22 60H45', trim, 2) + medal(sym, 34, 64, 8.6, o.medal !== false);
    }
    const body = kind === 'king' ? 'M15 74C15 56 20 44 30 44C40 44 45 56 45 74Z' : kind === 'queen' ? 'M13 74C16 60 22 48 30 48C38 48 44 60 47 74Z' : 'M17 74C17 58 22 48 30 48C38 48 43 58 43 74Z';
    const hy = kind === 'king' ? 31 : 35;
    let out = path(body, robe, 1.2);
    out += kind === 'king' ? line('M30 46V74', trim, 2.4) + ell(30, 45.5, 10, 3.4, 'snow', 1) : kind === 'queen' ? path('M24 50L30 58L36 50', 'none', 1.2) + line('M16 66H44', trim, 2) : line('M17 66H43', trim, 2);
    if (kind === 'queen') out += path(`M19 ${hy + 2}C17 ${hy + 16} 22 ${hy + 18} 24 ${hy + 12}M41 ${hy + 2}C43 ${hy + 16} 38 ${hy + 18} 36 ${hy + 12}`, hair, 2.4);
    out += circ(30, hy, 10, 'skin', 1.2);
    if (kind === 'king') out += path(`M21 ${hy + 2}C21 ${hy + 13} 39 ${hy + 13} 39 ${hy + 2}C36 ${hy + 6} 24 ${hy + 6} 21 ${hy + 2}Z`, beard, 1);
    out += face(30, hy - .5, .95, kind !== 'king');
    if (kind === 'king') out += line(`M28 ${hy + 4}q2 1.2 4 0`, 'ink', 1) + crownOf(o.crown, 30, hy - 10);
    else if (kind === 'queen') out += path(`M20.5 ${hy - 2}C21 ${hy - 10} 26 ${hy - 12} 30 ${hy - 12}C34 ${hy - 12} 39 ${hy - 10} 39.5 ${hy - 2}C36 ${hy - 6} 24 ${hy - 6} 20.5 ${hy - 2}Z`, hair, 1) + crownOf(o.qcrown || 'tiara', 30, hy - 11);
    else out += hatOf('hair', robe, 30, hy - 11) + hatOf(o.hat, kind === 'officer' ? (o.hat2 || robe) : robe, 30, hy - 13);
    if (kind === 'officer') return out + medal(sym, 46, 22, 7.4, o.medal !== false) + line('M40 50L46 30', 'skin', 3);
    return out + medal(sym, 30, kind === 'king' ? 60 : 61, kind === 'king' ? 10.5 : 9.6, o.medal !== false);
  }
  // mezzo busto per le figure a due teste (metà alta della carta), poi ruotato di 180° nella metà bassa
  function bust(kind, o, robe, sym) {
    let out = path('M13 40L15 31Q17 26 24 25H36Q43 26 45 31L47 40Z', robe, 1.2) + path('M24 25L30 33L36 25Z', 'snow', 1) + line('M30 33V40', o.trim || 'gold', 1.8)
      + line('M17 32L19 40M43 32L41 40', o.trim || 'gold', 1.4);
    if (kind === 'queen') out += path('M21 15C18 26 22 30 24 26M39 15C42 26 38 30 36 26', o.hair || 'hair', 2.2);
    out += circ(30, 16, 8, 'skin', 1.1);
    if (kind === 'king') out += path('M22.6 17.6C22.6 26 37.4 26 37.4 17.6C35 21 25 21 22.6 17.6Z', o.beard || 'snow', 1) + face(30, 15.4, .78, false) + crownOf(o.crown, 30, 7.6);
    else if (kind === 'queen') out += path('M22.4 14C23 8 27 6.6 30 6.6C33 6.6 37 8 37.6 14C35 11 25 11 22.4 14Z', o.hair || 'hair', 1) + face(30, 15.6, .78) + crownOf(o.qcrown || 'tiara', 30, 6.6);
    else out += face(30, 16, .78) + hatOf(o.hat === 'feather' || o.hat === 'boyar' ? o.hat : 'cap', robe, 30, 5.6);
    return out + sym(48, 13, 10);
  }

  /* ---------- dorso ---------- */
  function back({ fill = 'blue', fill2 = 'sky', line: ln = 'snow', pattern = 'diamond', emblem = '' } = {}) {
    let o = rect(2.5, 2.5, 55, 75, fill, 1.4, 5) + rect(6, 6, 48, 68, fill2, 1, 3);
    const P2 = (d) => path(d, 'none', 0).replace('fill="none"', `fill="none" stroke="${C(ln)}" stroke-width="1"`);
    if (pattern === 'diamond') {
      // diagonali nei due versi, tagliate al riquadro interno 6..54 × 6..74
      let d = '';
      for (let c = -48; c < 68; c += 7) {
        const a = [Math.max(6, 6 - c), 0], b = [Math.min(54, 74 - c), 0];
        if (a[0] < b[0]) d += `M${a[0]} ${a[0] + c}L${b[0]} ${b[0] + c}`;
        const s = 60 + c, p = [Math.max(6, s - 74), 0], q = [Math.min(54, s - 6), 0];
        if (p[0] < q[0]) d += `M${p[0]} ${s - p[0]}L${q[0]} ${s - q[0]}`;
      }
      o += P2(d);
    }
    else if (pattern === 'check') for (let r = 0; r < 10; r++) for (let x = 6 + (r % 2) * 6; x < 54; x += 12) o += rect(x, 6 + r * 6.8, 6, 6.8, fill, 0);
    else if (pattern === 'stripes') for (let x = 9; x < 54; x += 6) o += line(`M${x} 6V74`, ln, 1.6);
    else if (pattern === 'dots') for (let y = 10; y < 72; y += 6.4) for (let x = 10 + ((y / 6.4) % 2) * 3.2; x < 52; x += 6.4) o += circ(x, y, 1.1, ln, 0);
    else if (pattern === 'waves') for (let y = 10; y < 72; y += 6) o += P2(`M6 ${y}` + each(8, () => 'q1.5 -2 3 0t3 0'));
    else if (pattern === 'stars') for (let y = 12; y < 72; y += 10) for (let x = 12 + ((y / 10) % 2) * 6; x < 52; x += 12) o += P.sparkle(x, y, 2.2, ln);
    o += circ(30, 40, 12, 'paper', 1.2) + (emblem || '') + rect(6, 6, 48, 68, 'none', 1, 3);
    return o;
  }

  /* ---------- mazzo con semi italiani (spagnoli separati o italiani intrecciati) ---------- */
  HH.deckKit = { DENARI, COPPE, BASTONI, SPADE, FRENCH, GERMAN, PIPS, FPIPS, RPIPS, figure, bust, back, at };

  HH.deckKit.italian = function (o) {
    const SUITS = ['denari', 'coppe', 'bastoni', 'spade'];
    const shape = Object.assign({ denari: 'rosette', coppe: 'chalice', bastoni: 'club', spade: 'straight' }, o.shapes);
    const SYM = { denari: DENARI[shape.denari], coppe: COPPE[shape.coppe], bastoni: BASTONI[shape.bastoni], spade: SPADE[shape.spade] };
    const ROT = Object.assign({ denari: 0, coppe: 0, bastoni: 28, spade: -28 }, o.rot);
    const GROW = { denari: 1, coppe: 1.08, bastoni: 1.22, spade: 1.2 };
    const sym = (s, x, y, size, rot = ROT[s]) => at(x, y, size, rot, SYM[s]((1.15 * 20) / size));
    const robe = Object.assign({ denari: 'red', coppe: 'blue', bastoni: 'green', spade: 'purple' }, o.robe);
    const interlaced = o.family === 'italian';
    // semi intrecciati (Nord Italia): bastoni dritti incrociati a ventaglio, spade curve che formano ovali
    function interlace(s, n) {
      let out = '';
      if (s === 'bastoni') {
        // bastoni lunghi e sottili a ventaglio, incrociati al centro con un nodo
        const stick = (a) => g(line('M30 17V69', 'ink', 4.6) + line('M30 17V69', 'wood', 2.8) + line('M30 22v4M30 60v4', o.band || 'red', 2.8), `rotate(${a} 30 43)`);
        const k = Math.floor(n / 2), step = k > 2 ? 10 : 13;
        for (let i = 0; i < k; i++) { const a = 10 + i * step; out += stick(a) + stick(-a); }
        if (n % 2) out += stick(0);
        return out + circ(30, 43, 3.4, o.knot || 'red', 1);
      }
      const k = Math.floor(n / 2);
      for (let i = 0; i < k; i++) {
        const dx = 7 + i * (k > 2 ? 4.6 : 6.4);
        out += line(`M${30 - dx * .3} 68C${30 - dx * 1.6} 52 ${30 - dx * 1.6} 32 ${30 - dx * .2} 16`, 'ink', 4.2) + line(`M${30 - dx * .3} 68C${30 - dx * 1.6} 52 ${30 - dx * 1.6} 32 ${30 - dx * .2} 16`, 'sky', 2.4)
          + line(`M${30 + dx * .3} 68C${30 + dx * 1.6} 52 ${30 + dx * 1.6} 32 ${30 + dx * .2} 16`, 'ink', 4.2) + line(`M${30 + dx * .3} 68C${30 + dx * 1.6} 52 ${30 + dx * 1.6} 32 ${30 + dx * .2} 16`, 'sky', 2.4);
      }
      out += rect(14, 66, 32, 3, o.hilt || 'gold', 1, 1.4);
      if (n % 2) out += at(30, 41, 52, 0, SPADE.straight(.5));
      return out;
    }
    const pips = (s, n) => (interlaced && n > 1 && (s === 'bastoni' || s === 'spade') ? interlace(s, n) : PIPS[n].map(([x, y, z]) => sym(s, x, y, z * (n > 1 ? GROW[s] : 1))).join(''));
    const fig = Object.assign({ hat: 'feather', crown: 'points', horse: 'cream', mane: 'wood-2', beard: 'snow', medal: true }, o.figures);
    const FIG = { fante: [8, 'page'], cavallo: [9, 'horse'], re: [10, 'king'] };
    const frame = o.frame ? rect(3.5, 3.5, 53, 73, 'none', 0, 4).replace('fill="none"', `fill="none" stroke="${C(o.frame)}" stroke-width="1.4"`) : '';
    function draw(suit, rank) {
      const sy = (x, y, size) => sym(suit, x, y, size, suit === 'denari' || suit === 'coppe' ? 0 : ROT[suit]);
      if (FIG[rank]) return frame + figure(FIG[rank][1], fig, robe[suit], sy) + (frame ? rect(3, 3, 10.5, 10.5, 'paper', 0, 2) : '') + ix(FIG[rank][0]);
      if (rank === 1) return ix(1) + (o.ace ? o.ace(suit, sym) : '') + sym(suit, 30, 44, suit === 'spade' || suit === 'bastoni' ? 46 : 38, 0) + (o.aceRibbon ? P.path('M14 70Q30 62 46 70L44 74Q30 67 16 74Z', o.aceRibbon, 1) : '');
      return ix(rank) + pips(suit, rank);
    }
    return {
      id: o.id, name: o.name, system: 'italian', family: o.family || 'spanish', suits: SUITS, ranks: [1, 2, 3, 4, 5, 6, 7, 'fante', 'cavallo', 're'],
      draw, back: () => back(o.back), label: (s, r) => String(FIG[r] ? FIG[r][0] : r), value: (r) => (FIG[r] ? FIG[r][0] : r),
      symbol: (s, size = 20) => sym(s, 0, 0, size, 0), robe, shapes: shape,
    };
  };

  /* ---------- mazzo con semi francesi (40 carte: A–7, J, Q, K) ---------- */
  HH.deckKit.french = function (o) {
    const SUITS = ['cuori', 'quadri', 'fiori', 'picche'];
    const ink = Object.assign({ cuori: 'red', quadri: 'red', fiori: 'black', picche: 'black' }, o.ink);
    const sym = (s, x, y, size) => at(x, y, size, 0, FRENCH[s]((1.15 * 20) / size, ink[s]));
    const robe = Object.assign({ cuori: 'red', quadri: 'gold', fiori: 'blue', picche: 'purple' }, o.robe);
    const fig = Object.assign({ hat: 'feather', crown: 'points', qcrown: 'tiara', beard: 'snow', medal: true }, o.figures);
    const FIG = { fante: ['J', 'page', 8], donna: ['Q', 'queen', 9], re: ['K', 'king', 10] };
    const frame = o.frame ? rect(3.5, 3.5, 53, 73, 'none', 0, 4).replace('fill="none"', `fill="none" stroke="${C(o.frame)}" stroke-width="1.4"`) : '';
    function draw(suit, rank) {
      const sy = (x, y, size) => sym(suit, x, y, size);
      if (FIG[rank]) {
        const [lab, kind] = FIG[rank];
        if (o.double) {
          const half = g(bust(kind, fig, robe[suit], sy), 'translate(30 40) scale(.84) translate(-30 -40)');
          return frame + rect(5, 5, 50, 70, 'none', 0, 3).replace('fill="none"', `fill="none" stroke="${C(robe[suit])}" stroke-width="1.2"`) + half + g(half, 'rotate(180 30 40)') + line('M6 40H54', robe[suit], 1.2) + ix(lab);
        }
        return frame + figure(kind, fig, robe[suit], sy) + ix(lab);
      }
      if (rank === 1) return ix('A') + sym(suit, 30, 42, 32) + (o.aceDeco ? o.aceDeco(suit) : P.each(4, (i) => P.sparkle(30 + [-16, 16, -16, 16][i], 42 + [-18, -18, 18, 18][i], 2.4, ink[suit] === 'red' ? 'red' : 'gold')));
      return ix(rank) + FPIPS[rank].map(([x, y, z], i) => g(sym(suit, x, y, z), y > 50 && rank > 1 ? `rotate(180 ${x} ${y})` : '')).join('');
    }
    return {
      id: o.id, name: o.name, system: 'french', suits: SUITS, ranks: [1, 2, 3, 4, 5, 6, 7, 'fante', 'donna', 're'],
      draw, back: () => back(o.back), label: (s, r) => (FIG[r] ? FIG[r][0] : r === 1 ? 'A' : String(r)), value: (r) => (FIG[r] ? FIG[r][2] : r),
      symbol: (s, size = 20) => sym(s, 0, 0, size), robe,
    };
  };

  /* ---------- mazzo con semi tedeschi (40 carte: Asso/Daus, 2–7, Unter, Ober, Re) ---------- */
  HH.deckKit.german = function (o) {
    const SUITS = ['ghiande', 'foglie', 'cuori', 'campanelli'];
    const sym = (s, x, y, size) => at(x, y, size, 0, GERMAN[s]((1.15 * 20) / size));
    const robe = Object.assign({ ghiande: 'wood', foglie: 'green', cuori: 'red', campanelli: 'gold' }, o.robe);
    const fig = Object.assign({ hat: 'tyrol', crown: 'points', beard: 'hair', medal: true }, o.figures);
    const FIG = { unter: ['U', 'page', 8], ober: ['O', 'officer', 9], re: ['K', 'king', 10] };
    function draw(suit, rank) {
      const sy = (x, y, size) => sym(suit, x, y, size);
      if (FIG[rank]) return figure(FIG[rank][1], fig, robe[suit], sy) + ix(FIG[rank][0]);
      if (rank === 1) return ix('A') + P.path('M10 66Q30 56 50 66L48 72Q30 63 12 72Z', 'red', 1) + sym(suit, 30, 38, 36) + P.sparkle(14, 20, 2.6) + P.sparkle(46, 20, 2.6);
      return ix(rank) + PIPS[rank].map(([x, y, z]) => sym(suit, x, y, z * 1.05)).join('');
    }
    return {
      id: o.id, name: o.name, system: 'german', suits: SUITS, ranks: [1, 2, 3, 4, 5, 6, 7, 'unter', 'ober', 're'],
      draw, back: () => back(o.back), label: (s, r) => (FIG[r] ? FIG[r][0] : r === 1 ? 'A' : String(r)), value: (r) => (FIG[r] ? FIG[r][2] : r),
      symbol: (s, size = 20) => sym(s, 0, 0, size), robe,
    };
  };

  /* ---------- mazzo russo da 36 carte (semi francesi: 6–10, Fante, Donna, Re, Asso) ----------
   * Figure a due teste come nelle carte "Atlas" (disegno nuovo): berretto boiardo, kokošnik, corona di pelliccia.
   * Indici in cirillico come sulle carte russe: В (valet), Д (dama), К (korol'), Т (tuz); label(s, r) dà J Q K A
   * (per le altre lingue) e le lettere cirilliche con la lingua 'ru'. value(r): 6…14, la forza nel durak. */
  HH.deckKit.russian = function (o) {
    const SUITS = ['cuori', 'quadri', 'fiori', 'picche'];
    const ink = Object.assign({ cuori: 'red', quadri: 'red', fiori: 'black', picche: 'black' }, o.ink);
    const sym = (s, x, y, size) => at(x, y, size, 0, FRENCH[s]((1.15 * 20) / size, ink[s]));
    const robe = Object.assign({ cuori: 'red', quadri: 'gold', fiori: 'blue', picche: 'purple' }, o.robe);
    const fig = Object.assign({ hat: 'boyar', crown: 'monomakh', qcrown: 'kokoshnik', beard: 'hair', medal: true }, o.figures);
    const FIG = { fante: ['J', 'В', 'page', 11], donna: ['Q', 'Д', 'queen', 12], re: ['K', 'К', 'king', 13], asso: ['A', 'Т', '', 14] };
    const frame = o.frame ? rect(3.5, 3.5, 53, 73, 'none', 0, 4).replace('fill="none"', `fill="none" stroke="${C(o.frame)}" stroke-width="1.4"`) : '';
    // ornamento dell'asso: corona di foglie e fiorellini attorno al seme
    const wreath = (s) => each(12, (i) => { const a = i * Math.PI / 6, x = 30 + 17 * Math.sin(a), y = 42 - 19 * Math.cos(a); return i % 3 ? ell(x, y, 2, 3.4, 'leaf', .7, i * 30) : circ(x, y, 2.2, ink[s] === 'red' ? 'gold' : 'red', .7); });
    function draw(suit, rank) {
      const sy = (x, y, size) => sym(suit, x, y, size);
      if (rank === 'asso') return ix(FIG.asso[1]) + wreath(suit) + sym(suit, 30, 42, 26);
      if (FIG[rank]) {
        const [, cyr, kind] = FIG[rank];
        const half = g(bust(kind, fig, robe[suit], sy), 'translate(30 40) scale(.84) translate(-30 -40)');
        return frame + rect(5, 5, 50, 70, 'none', 0, 3).replace('fill="none"', `fill="none" stroke="${C(robe[suit])}" stroke-width="1.2"`) + half + g(half, 'rotate(180 30 40)')
          + path('M6 40H54', 'none', 0).replace('fill="none"', `fill="none" stroke="${C(o.trim || 'gold')}" stroke-width="1.4" stroke-dasharray="2 1.4"`) + ix(cyr);
      }
      return frame + ix(rank) + RPIPS[rank].map(([x, y, z]) => g(sym(suit, x, y, z), y > 50 ? `rotate(180 ${x} ${y})` : '')).join('');
    }
    return {
      id: o.id, name: o.name, system: 'russian', suits: SUITS, ranks: [6, 7, 8, 9, 10, 'fante', 'donna', 're', 'asso'],
      draw, back: () => back(o.back), label: (s, r, code) => (FIG[r] ? FIG[r][code === 'ru' ? 1 : 0] : String(r)), value: (r) => (FIG[r] ? FIG[r][3] : r),
      symbol: (s, size = 20) => sym(s, 0, 0, size), robe,
    };
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
