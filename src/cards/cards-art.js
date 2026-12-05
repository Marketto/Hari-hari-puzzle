/* Giochi di carte — disegni comuni (SVG, colori solo da token --cd-* e --th-*): carte coperte e scoperte dal mazzo
 * regionale scelto (src/themes, HH.loadDeck), carta di riserva se il mazzo non è ancora scaricato, facce dei personaggi
 * (Hari e gli avversari kawaii: Coniglietta, Volpe, Panda, Micina, come in Hari Rally), icone dei pulsanti.
 * Documentazione: docs/cards.md.
 *
 * Seme logico (cards-core.js) → seme del mazzo: italiani identici (denari, coppe, bastoni, spade); francesi
 * quadri, cuori, fiori, picche; tedeschi campanelli, cuori, ghiande, foglie (la corrispondenza tradizionale).
 * HH.cardsArt = { DECKS, face(deck, c), back(deck), mini(deck, c), suitOf(deck, c), rankOf(deck, c), who(w, joy), FACES, icon }
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  if (HH.cardsArt) return;
  // i 16 mazzi italiani da 40 carte della libreria temi (il russo ha 36 carte: non va bene per questi giochi)
  const DECKS = ['napoletane', 'piacentine', 'romagnole', 'sarde', 'siciliane', 'trevigiane', 'trentine', 'bergamasche', 'bresciane',
    'triestine', 'toscane', 'piemontesi', 'genovesi', 'lombarde', 'valdostane', 'salisburghesi'];
  const MAP = { italian: [0, 1, 2, 3], french: ['quadri', 'cuori', 'fiori', 'picche'], german: ['campanelli', 'cuori', 'ghiande', 'foglie'] };
  const suitOf = (d, c) => { const s = Math.floor(c / 10); return d.system === 'italian' ? d.suits[s] : MAP[d.system][s]; };
  const rankOf = (d, c) => d.ranks[c % 10];
  const BG = '<rect x="1" y="1" width="58" height="78" rx="6" fill="var(--th-card)" stroke="var(--th-card-line)" stroke-width="1.4"/>';
  // carta di riserva (mazzo non scaricato): valore grande e un segno semplice per seme (cerchio, coppa, bastone, spada)
  const FB = [
    '<circle cx="30" cy="46" r="11" fill="var(--cd-gold)" stroke="var(--cd-ink)" stroke-width="1.6"/>',
    '<path d="M20 36h20c0 9-4 13-10 13s-10-4-10-13zM28 49h4v7h-4zM23 58h14" fill="var(--cd-red)" stroke="var(--cd-ink)" stroke-width="1.6"/>',
    '<path d="M27 58l2-24c-4-2-4-7 1-8 5 1 5 6 1 8l2 24z" fill="var(--cd-wood)" stroke="var(--cd-ink)" stroke-width="1.6"/>',
    '<path d="M30 30c3 5 3 15 2 22h-4c-1-7-1-17 2-22zM22 52h16M30 52v7" fill="var(--cd-sky)" stroke="var(--cd-ink)" stroke-width="1.6"/>',
  ];
  const FIG = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
  const cache = new Map();
  function face(d, c) {
    const k = (d ? d.id : '-') + c;
    if (cache.has(k)) return cache.get(k);
    let inner;
    if (d) { try { inner = d.draw(suitOf(d, c), rankOf(d, c)); } catch (e) { inner = ''; } }
    if (!inner) inner = `<text x="7" y="17" class="cd-fbix">${FIG[c % 10]}</text>${FB[Math.floor(c / 10)]}`;
    const svg = `<svg viewBox="0 0 60 80" aria-hidden="true">${BG}${inner}</svg>`;
    cache.set(k, svg);
    return svg;
  }
  function back(d) {
    const k = (d ? d.id : '-') + 'b';
    if (cache.has(k)) return cache.get(k);
    let inner = '';
    if (d) { try { inner = d.back(); } catch (e) { inner = ''; } }
    if (!inner) inner = '<rect x="1" y="1" width="58" height="78" rx="6" fill="var(--cd-back)" stroke="var(--cd-ink)" stroke-width="1.4"/><rect x="7" y="7" width="46" height="66" rx="4" fill="none" stroke="var(--cd-back-2)" stroke-width="2.4" stroke-dasharray="3 3"/>';
    const svg = `<svg viewBox="0 0 60 80" aria-hidden="true">${inner}</svg>`;
    cache.set(k, svg);
    return svg;
  }
  // indice corto per testi e aria-label (es. "7", "K"), con la lingua per i mazzi che lo prevedono
  const label = (d, c, code) => (d ? String(d.label(suitOf(d, c), rankOf(d, c), code)) : FIG[c % 10]);

  /* ---------- personaggi (viewBox 100, colori --cd-*) ---------- */
  const f1 = (n) => +n.toFixed(1);
  const o = (w = 2) => `stroke="var(--cd-ink)" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round" stroke-linecap="round"`;
  const eye = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="var(--cd-eye)"/><circle cx="${f1(cx + rx * 0.32)}" cy="${f1(cy - ry * 0.36)}" r="${f1(rx * 0.48)}" fill="var(--cd-hi)"/>`;
  const blush = (cx, cy, r) => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(r)}" ry="${f1(r * 0.6)}" fill="var(--cd-blush)"/>`;
  const eyes = (cx, cy, sp, joy) => (joy
    ? [cx - sp, cx + sp].map((x) => `<path d="M${x - 5} ${cy + 1}Q${x} ${cy - 6} ${x + 5} ${cy + 1}" fill="none" stroke="var(--cd-eye)" stroke-width="3" stroke-linecap="round"/>`).join('')
    : eye(cx - sp, cy, 4.6, 5.8) + eye(cx + sp, cy, 4.6, 5.8)) + blush(cx - sp - 6, cy + 8, 4.6) + blush(cx + sp + 6, cy + 8, 4.6);
  function quills(cx, cy, r, len, a0, a1, n) {
    const pt = (a, rr) => `${f1(cx + rr * Math.cos(a * Math.PI / 180))} ${f1(cy + rr * Math.sin(a * Math.PI / 180))}`;
    const st = (a1 - a0) / n;
    let dd = `M${cx} ${cy}L${pt(a0, r)}`;
    for (let k = 0; k < n; k++) dd += `L${pt(a0 + st * (k + 0.5), r + len)}L${pt(a0 + st * (k + 1), r)}`;
    return `${dd}Z`;
  }
  const FACES = {
    hari: (j) => `<path d="${quills(50, 56, 31, 12, -205, 25, 11)}" fill="var(--cd-quill)" ${o(2.2)}/>
      <circle cx="24" cy="44" r="8" fill="var(--cd-ear)" ${o(2)}/><circle cx="76" cy="44" r="8" fill="var(--cd-ear)" ${o(2)}/>
      <ellipse cx="50" cy="62" rx="30" ry="25" fill="var(--cd-face)" ${o(2.4)}/>${eyes(50, 60, 11, j)}<ellipse cx="50" cy="71" rx="3.4" ry="2.5" fill="var(--cd-nose)"/>`,
    bunny: (j) => `<ellipse cx="37" cy="18" rx="7" ry="18" transform="rotate(-10 37 18)" fill="var(--cd-bunny)" ${o(2)}/><ellipse cx="37" cy="20" rx="3.4" ry="11" transform="rotate(-10 37 20)" fill="var(--cd-bunny-in)"/>
      <ellipse cx="63" cy="18" rx="7" ry="18" transform="rotate(10 63 18)" fill="var(--cd-bunny)" ${o(2)}/><ellipse cx="63" cy="20" rx="3.4" ry="11" transform="rotate(10 63 20)" fill="var(--cd-bunny-in)"/>
      <ellipse cx="50" cy="60" rx="29" ry="26" fill="var(--cd-bunny)" ${o(2.4)}/>${eyes(50, 58, 11, j)}<path d="M47.6 66h4.8l-2.4 2.4z" fill="var(--cd-bunny-in)"/>`,
    fox: (j) => `<path d="M22 46L22 12L46 32Z" fill="var(--cd-fox)" ${o(2)}/><path d="M78 46L78 12L54 32Z" fill="var(--cd-fox)" ${o(2)}/>
      <path d="M26 38L26 20L38 31Z" fill="var(--cd-ink)" opacity=".7"/><path d="M74 38L74 20L62 31Z" fill="var(--cd-ink)" opacity=".7"/>
      <ellipse cx="50" cy="60" rx="30" ry="26" fill="var(--cd-fox)" ${o(2.4)}/><path d="M22 64C30 82 44 86 50 86S70 82 78 64C66 70 58 66 50 74C42 66 34 70 22 64Z" fill="var(--cd-fox-2)"/>
      ${eyes(50, 56, 12, j)}<ellipse cx="50" cy="72" rx="3.6" ry="2.6" fill="var(--cd-nose)"/>`,
    panda: (j) => `<circle cx="26" cy="36" r="10" fill="var(--cd-panda-2)" ${o(2)}/><circle cx="74" cy="36" r="10" fill="var(--cd-panda-2)" ${o(2)}/>
      <ellipse cx="50" cy="60" rx="30" ry="26" fill="var(--cd-panda)" ${o(2.4)}/>
      <ellipse cx="38" cy="58" rx="8" ry="10" transform="rotate(25 38 58)" fill="var(--cd-panda-2)"/><ellipse cx="62" cy="58" rx="8" ry="10" transform="rotate(-25 62 58)" fill="var(--cd-panda-2)"/>
      ${j ? eyes(50, 58, 12, true) : `<circle cx="39" cy="58" r="3.4" fill="var(--cd-hi)"/><circle cx="61" cy="58" r="3.4" fill="var(--cd-hi)"/>${blush(30, 70, 4.6)}${blush(70, 70, 4.6)}`}
      <ellipse cx="50" cy="70" rx="3.6" ry="2.6" fill="var(--cd-nose)"/>`,
    kitty: (j) => `<path d="M21 52L25 14L49 34Z" fill="var(--cd-kitty)" ${o(2)}/><path d="M28 42L29 24L42 34Z" fill="var(--cd-kitty-in)"/>
      <path d="M79 52L75 14L51 34Z" fill="var(--cd-kitty)" ${o(2)}/><path d="M72 42L71 24L58 34Z" fill="var(--cd-kitty-in)"/>
      <ellipse cx="50" cy="60" rx="30" ry="26" fill="var(--cd-kitty)" ${o(2.4)}/><path d="M43 37l2 7M50 35v8M57 37l-2 7" stroke="var(--cd-kitty-3)" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="50" cy="71" rx="12" ry="8" fill="var(--cd-kitty-2)"/>${eyes(50, 57, 11, j)}<path d="M46.8 66h6.4l-3.2 3.2z" fill="var(--cd-kitty-in)"/>
      <path d="M31 69H18M31 73l-12 3.4M69 69h13M69 73l12 3.4" stroke="var(--cd-ink)" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`,
  };
  const who = (w, joy) => `<svg viewBox="0 0 100 100" aria-hidden="true">${(FACES[w] || FACES.bunny)(!!joy)}</svg>`;

  /* ---------- icone dei pulsanti (24×24, currentColor) ---------- */
  const ic = (dd) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${dd}</svg>`;
  const icon = {
    deck: ic('<rect x="3" y="5" width="11" height="15" rx="2"/><path d="M9 4.5l1.2-.6a2 2 0 0 1 2.6 1l5 11a2 2 0 0 1-1 2.6l-2 .9"/>'),
    gear: ic('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>'),
    phones: ic('<rect x="2.5" y="5" width="8" height="14" rx="2"/><rect x="13.5" y="5" width="8" height="14" rx="2"/><path d="M5.5 16h2M16.5 16h2"/>'),
    last: ic('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/><path d="M12 8v4l3 2"/>'),
    exit: ic('<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>'),
    chat: ic('<path d="M4 5h16v10H9l-4 4z"/>'),
  };

  HH.cardsArt = { DECKS, face, back, label, suitOf, rankOf, who, FACES, icon, BG };
})(typeof globalThis !== 'undefined' ? globalThis : window);
