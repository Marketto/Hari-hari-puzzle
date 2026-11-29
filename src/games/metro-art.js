/* Hari Metro — testi di riserva (inglese), forme delle stazioni (canvas e SVG), illustrazione della card, tutorial.
 * Solo token CSS (--mt-* e del nucleo). Si carica prima di metro-draw.js e metro-ui.js.
 * Forme: 0 cerchio, 1 triangolo, 2 quadrato, 3 stella, 4 cuore, 5 goccia, 6 croce, 7 rombo.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const label = (k, en) => { const v = HH.i18n && HH.i18n.t ? HH.i18n.t(k) : k; return v && v !== k ? v : en; };
  const EN = {
    r_metro: 'Draw metro lines between the stations of real cities in Italy and Europe, Ostia included! Passengers want to reach any station with their own shape: drag from station to station to draw a line, drag a line end to extend it and the middle of a line onto a station to add it. Every Sunday Hari brings a gift: lines, carriages, bridges and tunnels. If a station stays too crowded the game ends: carry as many passengers as you can!',
    tu_metro_1: 'Welcome to Hari Metro! Drag your finger from one station to another to draw a metro line. A little train starts running on it right away.',
    tu_metro_2: 'Passengers are tiny shapes: each one wants to reach any station with the same shape, even changing lines. Every passenger delivered counts!',
    tu_metro_3: 'Drag the end of a line to reach new stations, or drag the middle of a line onto a station to add it. Tap a line to remove it. Crossing rivers and the sea uses a bridge or a tunnel.',
    tu_metro_4: 'If too many passengers wait at a station, its ring fills up: when it is full the game ends. Every Sunday choose a gift, and reach the passenger goals to win strawberries and unlock new cities.',
    mt_board: 'Hari Metro: city map with stations and lines', mt_cities: 'Choose a city', mt_italy: 'Italy', mt_europe: 'Europe',
    mt_locked: 'Win a strawberry in another city to unlock it', mt_next: 'Next strawberry: {n}', mt_week: 'Week {n}', mt_pax: 'Passengers delivered',
    mt_x1: 'Normal speed', mt_x2: 'Fast',
    mt_u_line: 'New line', mt_u_car: 'Carriage', mt_u_tk: 'Bridges and tunnels', mt_u_hub: 'Interchange', mt_u_train: 'Locomotive',
    mt_ud_line: 'Draw one more line', mt_ud_car: '6 more seats on the busiest line', mt_ud_tk: '2 more water crossings',
    mt_ud_hub: 'The busiest station holds more passengers and boards faster', mt_ud_train: 'One more train on the busiest line',
    mt_gift: 'A new week! Hari brings a locomotive. Choose a gift:',
    mt_h_start: 'Drag from one station to another to draw a line!', mt_h_extend: 'Drag the end of a line to a new station',
    mt_h_shapes: 'Every passenger goes to a station with the same shape', mt_h_crowd: 'A station is too crowded! Connect it better',
    mt_h_tk: 'Crossing water needs a bridge or tunnel', mt_h_full: 'All lines are in use: extend one or wait for Sunday',
    mt_h_insert: 'Drag the middle of a line onto a station to add it', mt_h_goal: 'A strawberry! Keep going for the next one',
    mt_e_tk: 'No bridges or tunnels left', mt_e_noline: 'No free lines', mt_e_dup: 'Already on this line',
    mt_del: 'Remove line', mt_rmst: 'Tap a station to take it off this line', mt_over: 'Too crowded! The metro stops here',
    mt_finish: 'End the day and keep the strawberries', mt_endless: 'All strawberries! Keep going for a record', mt_change: 'Change city',
    mt_c_roma: 'Rome', mt_c_ostia: 'Ostia', mt_c_milano: 'Milan', mt_c_napoli: 'Naples', mt_c_torino: 'Turin', mt_c_firenze: 'Florence',
    mt_c_venezia: 'Venice', mt_c_bologna: 'Bologna', mt_c_genova: 'Genoa', mt_c_palermo: 'Palermo', mt_c_parigi: 'Paris', mt_c_londra: 'London',
    mt_c_berlino: 'Berlin', mt_c_madrid: 'Madrid', mt_c_barcellona: 'Barcelona', mt_c_amsterdam: 'Amsterdam', mt_c_vienna: 'Vienna',
    mt_c_lisbona: 'Lisbon', mt_c_praga: 'Prague', mt_c_atene: 'Athens',
  };
  const L = (k, o) => { let v = label(k, EN[k] || k); if (o) for (const p in o) v = v.split('{' + p + '}').join(o[p]); return v; };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- forme: percorso sul canvas (centro x, y, raggio r) ---------- */
  function shape(g, sh, x, y, r) {
    g.beginPath();
    if (sh === 0) g.arc(x, y, r, 0, Math.PI * 2);
    else if (sh === 1) { const h = r * 1.15; g.moveTo(x, y - h); g.lineTo(x + h * 0.95, y + h * 0.62); g.lineTo(x - h * 0.95, y + h * 0.62); g.closePath(); }
    else if (sh === 2) { const h = r * 0.88; g.rect(x - h, y - h, h * 2, h * 2); }
    else if (sh === 3) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.5 : r * 1.12; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
    else if (sh === 4) { const k = r * 1.05; g.moveTo(x, y + k * 0.9); g.bezierCurveTo(x - k * 1.4, y - k * 0.1, x - k * 0.55, y - k * 1.15, x, y - k * 0.42); g.bezierCurveTo(x + k * 0.55, y - k * 1.15, x + k * 1.4, y - k * 0.1, x, y + k * 0.9); g.closePath(); }
    else if (sh === 5) { const k = r * 1.05; g.moveTo(x, y - k * 1.15); g.bezierCurveTo(x + k * 0.5, y - k * 0.45, x + k * 0.95, y + k * 0.05, x + k * 0.9, y + k * 0.35); g.arc(x, y + k * 0.3, k * 0.9, 0.05, Math.PI - 0.05); g.bezierCurveTo(x - k * 0.95, y + k * 0.05, x - k * 0.5, y - k * 0.45, x, y - k * 1.15); g.closePath(); }
    else if (sh === 6) { const a = r * 0.38, b = r * 1.0; g.moveTo(x - a, y - b); g.lineTo(x + a, y - b); g.lineTo(x + a, y - a); g.lineTo(x + b, y - a); g.lineTo(x + b, y + a); g.lineTo(x + a, y + a); g.lineTo(x + a, y + b); g.lineTo(x - a, y + b); g.lineTo(x - a, y + a); g.lineTo(x - b, y + a); g.lineTo(x - b, y - a); g.lineTo(x - a, y - a); g.closePath(); }
    else { const k = r * 1.2; g.moveTo(x, y - k); g.lineTo(x + k * 0.8, y); g.lineTo(x, y + k); g.lineTo(x - k * 0.8, y); g.closePath(); }
  }
  // la stessa forma in SVG (card, tutorial, scelte)
  function shapeSVG(sh, x, y, r, attrs) {
    const n = (v) => Math.round(v * 100) / 100;
    if (sh === 0) return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${attrs}/>`;
    if (sh === 2) { const h = r * 0.88; return `<rect x="${n(x - h)}" y="${n(y - h)}" width="${n(2 * h)}" height="${n(2 * h)}" ${attrs}/>`; }
    if (sh === 1) { const h = r * 1.15; return `<path d="M${n(x)} ${n(y - h)} L${n(x + h * 0.95)} ${n(y + h * 0.62)} L${n(x - h * 0.95)} ${n(y + h * 0.62)}Z" ${attrs}/>`; }
    if (sh === 3) { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.5 : r * 1.12; d += (i ? 'L' : 'M') + n(x + Math.cos(a) * q) + ' ' + n(y + Math.sin(a) * q); } return `<path d="${d}Z" ${attrs}/>`; }
    if (sh === 4) { const k = r * 1.05; return `<path d="M${n(x)} ${n(y + k * 0.9)} C${n(x - k * 1.4)} ${n(y - k * 0.1)} ${n(x - k * 0.55)} ${n(y - k * 1.15)} ${n(x)} ${n(y - k * 0.42)} C${n(x + k * 0.55)} ${n(y - k * 1.15)} ${n(x + k * 1.4)} ${n(y - k * 0.1)} ${n(x)} ${n(y + k * 0.9)}Z" ${attrs}/>`; }
    if (sh === 5) { const k = r * 1.05; return `<path d="M${n(x)} ${n(y - k * 1.15)} C${n(x + k * 0.6)} ${n(y - k * 0.4)} ${n(x + k)} ${n(y)} ${n(x + k * 0.9)} ${n(y + k * 0.35)} A${n(k * 0.9)} ${n(k * 0.9)} 0 0 1 ${n(x - k * 0.9)} ${n(y + k * 0.35)} C${n(x - k)} ${n(y)} ${n(x - k * 0.6)} ${n(y - k * 0.4)} ${n(x)} ${n(y - k * 1.15)}Z" ${attrs}/>`; }
    if (sh === 6) { const a = r * 0.38, b = r; return `<path d="M${n(x - a)} ${n(y - b)}h${n(2 * a)}v${n(b - a)}h${n(b - a)}v${n(2 * a)}h${n(a - b)}v${n(b - a)}h${n(-2 * a)}v${n(a - b)}h${n(a - b)}v${n(-2 * a)}h${n(b - a)}Z" ${attrs}/>`; }
    const k = r * 1.2; return `<path d="M${n(x)} ${n(y - k)} L${n(x + k * 0.8)} ${n(y)} L${n(x)} ${n(y + k)} L${n(x - k * 0.8)} ${n(y)}Z" ${attrs}/>`;
  }

  /* ---------- icone dell'interfaccia (24×24, currentColor) ---------- */
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const S = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  const IC = {
    pause: ic(`<rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor"/>`),
    x1: ic(`<path d="M8 5 L18 12 L8 19Z" fill="currentColor"/>`),
    x2: ic(`<path d="M3 6 L11 12 L3 18Z M12 6 L20 12 L12 18Z" fill="currentColor"/>`),
    map: ic(`<path d="M3 6 L9 4 L15 6 L21 4 V18 L15 20 L9 18 L3 20Z M9 4 V18 M15 6 V20" ${S}/>`),
    pax: ic(`<circle cx="12" cy="7" r="3.4" fill="currentColor"/><path d="M5.5 20 a6.5 6.5 0 0 1 13 0Z" fill="currentColor"/>`),
    train: ic(`<rect x="5" y="3" width="14" height="14" rx="4" ${S}/><path d="M5 10 H19" ${S}/><circle cx="9" cy="13.5" r="1.2" fill="currentColor"/><circle cx="15" cy="13.5" r="1.2" fill="currentColor"/><path d="M8 17 L6 21 M16 17 L18 21" ${S}/>`),
    car: ic(`<rect x="3" y="6" width="18" height="11" rx="3.5" ${S}/><path d="M7 10 H10 M14 10 H17" ${S}/><circle cx="8" cy="19" r="1.6" fill="currentColor"/><circle cx="16" cy="19" r="1.6" fill="currentColor"/>`),
    tk: ic(`<path d="M2 16 Q12 4 22 16 M2 16 H22 M7 16 V11.5 M12 16 V9.6 M17 16 V11.5" ${S}/><path d="M2 20 Q7 18 12 20 T22 20" ${S} stroke-width="1.6"/>`),
    hub: ic(`<circle cx="12" cy="12" r="8" ${S}/><circle cx="12" cy="12" r="3.6" fill="currentColor"/>`),
    line: ic(`<path d="M3 17 L9 11 H15 L21 5" ${S} stroke-width="3"/><circle cx="3.5" cy="16.5" r="2.4" fill="currentColor"/><circle cx="20.5" cy="5.5" r="2.4" fill="currentColor"/>`),
    trash: ic(`<path d="M4 7 H20 M9 7 V4 H15 V7 M6 7 L7 20 H17 L18 7 M10 11 V16 M14 11 V16" ${S}/>`),
    lock: ic(`<rect x="5" y="10" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 10 V7 a4 4 0 0 1 8 0 V10" ${S}/>`),
    berry: ic(`<path d="M12 21 C6 18 4 13 5 9.5 C6 7 9 7 12 8 C15 7 18 7 19 9.5 C20 13 18 18 12 21Z" fill="var(--berry)"/><path d="M8 5 L12 8 L16 5 L13.5 4.6 L12 2.5 L10.5 4.6Z" fill="var(--mint-2)"/><circle cx="10" cy="12" r=".9" fill="var(--berry-seed)"/><circle cx="14" cy="12" r=".9" fill="var(--berry-seed)"/><circle cx="12" cy="15.5" r=".9" fill="var(--berry-seed)"/>`),
    flag: ic(`<path d="M6 21 V4 M6 4 H17 L14.5 8 L17 12 H6" ${S}/>`),
    close: ic(`<path d="M6 6 L18 18 M18 6 L6 18" ${S}/>`),
  };
  IC.up = { line: IC.line, car: IC.car, tk: IC.tk, hub: IC.hub, train: IC.train };
  // berretto da capotreno di Hari (si appoggia sulla testa della mascotte piccola)
  const CAP = `<svg viewBox="0 0 40 22" aria-hidden="true"><path d="M5 16 Q20 0 35 16Z" fill="var(--mt-cap)" stroke="var(--ink)" stroke-width="2"/><path d="M2 17 Q20 12 38 17 Q37 21 20 20 Q3 21 2 17Z" fill="var(--mt-cap-2)" stroke="var(--ink)" stroke-width="2"/><circle cx="20" cy="10" r="2.6" fill="var(--sun)" stroke="var(--ink)" stroke-width="1.2"/></svg>`;

  /* ---------- card della home (120×90): pezzetto di mappa della metro con il fiume ---------- */
  function art() {
    const o = 'stroke="var(--mt-ink)" stroke-width="1.6" stroke-linejoin="round"';
    const st = (sh, x, y) => shapeSVG(sh, x, y, 4.2, `fill="var(--mt-station)" ${o}`);
    const face = (x, y) => `<circle cx="${x - 1.6}" cy="${y - 0.4}" r=".7" fill="var(--mt-ink)"/><circle cx="${x + 1.6}" cy="${y - 0.4}" r=".7" fill="var(--mt-ink)"/><path d="M${x - 1} ${y + 1} q1 1 2 0" fill="none" stroke="var(--mt-ink)" stroke-width=".7" stroke-linecap="round"/>`;
    const line = (d, c) => `<path d="${d}" fill="none" stroke="var(--mt-l${c})" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" fill="var(--mt-land)"/>
      <path d="M70 -4 C64 20 84 34 76 52 C70 66 52 70 50 94" fill="none" stroke="var(--mt-water)" stroke-width="11" stroke-linecap="round"/>
      ${line('M16 24 H44 L66 46 H104', 1)}${line('M28 74 L52 50 V22 L64 10', 2)}${line('M14 54 H40 L52 66 H92 L104 54', 3)}
      ${st(0, 16, 24)}${st(1, 104, 46)}${st(2, 52, 36)}${st(0, 66, 46)}${st(3, 64, 10)}${st(1, 28, 74)}${st(0, 14, 54)}${st(2, 92, 66)}${st(4, 104, 54)}
      ${face(16, 24.4)}${face(66, 46.4)}${face(14, 54.4)}
      <g class="mt-card-train"><rect x="80" y="42.5" width="14" height="7" rx="3" fill="var(--mt-l1)" stroke="var(--mt-ink)" stroke-width="1.2"/><circle cx="89.5" cy="45.2" r=".8" fill="var(--mt-ink)"/><circle cx="92" cy="45.2" r=".8" fill="var(--mt-ink)"/>
      ${shapeSVG(0, 83.5, 46, 1.4, 'fill="var(--mt-face)"')}${shapeSVG(2, 86.5, 46, 1.4, 'fill="var(--mt-face)"')}</g>
      ${shapeSVG(1, 22, 30, 1.6, 'fill="var(--mt-ink)"')}${shapeSVG(2, 26, 30, 1.6, 'fill="var(--mt-ink)"')}</svg>`;
  }

  /* ---------- tutorial illustrato ---------- */
  const scene = (inner) => `<svg viewBox="0 0 120 90" aria-hidden="true"><rect width="120" height="90" rx="12" fill="var(--mt-land)"/>${inner}</svg>`;
  const o = 'stroke="var(--mt-ink)" stroke-width="1.8" stroke-linejoin="round"';
  const stn = (sh, x, y, r = 6) => shapeSVG(sh, x, y, r, `fill="var(--mt-station)" ${o}`);
  const pax = (sh, x, y) => shapeSVG(sh, x, y, 2, 'fill="var(--mt-ink)"');
  const hand = (x, y, cls, st) => (HH.tutHand ? HH.tutHand(x, y, cls, st) : '');
  const TUT = [
    { key: 'tu_metro_1', en: EN.tu_metro_1,
      art: scene(`<path d="M24 60 L54 30 H96" fill="none" stroke="var(--mt-l1)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="96" class="mt-tut-draw"/>${stn(0, 24, 60)}${stn(1, 96, 30)}${hand(24, 64, 'tut-go', '--dx:72px;--dy:-30px')}`) },
    { key: 'tu_metro_2', en: EN.tu_metro_2,
      art: scene(`<path d="M18 46 H102" stroke="var(--mt-l2)" stroke-width="6" stroke-linecap="round"/>${stn(0, 18, 46)}${stn(2, 60, 46)}${stn(1, 102, 46)}
        ${pax(1, 12, 32)}${pax(1, 18, 32)}${pax(2, 24, 32)}<rect x="32" y="41" width="16" height="10" rx="4" fill="var(--mt-l2)" stroke="var(--mt-ink)" stroke-width="1.4" class="mt-tut-ride"/>
        <path d="M96 64 q6 -6 12 0" fill="none" stroke="var(--mt-l3)" stroke-width="2"/><text x="102" y="78" text-anchor="middle" font-size="10" font-weight="800" fill="var(--mt-ink)">+1</text>`) },
    { key: 'tu_metro_3', en: EN.tu_metro_3,
      art: scene(`<path d="M0 62 C30 54 70 74 120 60 V90 H0Z" fill="var(--mt-water)"/><path d="M20 28 H64" stroke="var(--mt-l3)" stroke-width="6" stroke-linecap="round"/>
        <path d="M64 28 L96 70" stroke="var(--mt-l3)" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 5"/>${stn(0, 20, 28)}${stn(2, 64, 28)}${stn(1, 96, 74)}
        <g transform="translate(78 48)" color="var(--mt-ink)"><g transform="scale(.8) translate(-12 -12)">${IC.tk.replace('<svg viewBox="0 0 24 24" aria-hidden="true">', '').replace('</svg>', '')}</g></g>${hand(70, 32, 'tut-go', '--dx:24px;--dy:40px')}`) },
    { key: 'tu_metro_4', en: EN.tu_metro_4,
      art: scene(`${stn(0, 34, 44, 9)}<circle cx="34" cy="44" r="15" fill="none" stroke="var(--mt-warn)" stroke-width="4" stroke-dasharray="70 100" transform="rotate(-90 34 44)"/>
        ${[0, 1, 2, 3, 4, 5, 6].map((i) => pax(i % 3, 52 + (i % 4) * 6, 36 + Math.floor(i / 4) * 7)).join('')}
        <g transform="translate(84 22)">${IC.berry.replace('viewBox="0 0 24 24"', 'viewBox="0 0 24 24" width="26" height="26"')}</g><g transform="translate(84 52)" color="var(--mt-ink)">${IC.car.replace('viewBox="0 0 24 24"', 'viewBox="0 0 24 24" width="24" height="24"')}</g>`) },
  ];

  HH.metroArt = { L, EN, esc, shape, shapeSVG, IC, CAP, art, TUT };
})(typeof globalThis !== 'undefined' ? globalThis : window);
