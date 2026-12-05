/* Primitive di disegno condivise dai temi (src/themes/*): forme SVG parametriche, kawaii, colori solo da token --th-*.
 * Nucleo dei temi: HH.loadTheme lo carica prima di mazzi e regioni (HH.THEME_CORE in index.js).
 *
 * Tutte le funzioni restituiscono una stringa SVG da mettere dentro <svg viewBox="0 0 60 80"> (formato carta/tessera).
 * I colori si passano per NOME di token: 'red' → var(--th-red). Parametri sempre in un oggetto con valori predefiniti:
 *   P.mountain({ pts: [[4,70],[30,20],[56,70]], fill: 'mount', snow: 38 })   cresta + cappuccio di neve sopra y = 38
 *   P.tower({ x: 30, base: 70, w: 12, h: 46, top: 'merlons', tilt: 5 })       torre (anche pendente)
 * Elenco completo con parametri ed esempi: docs/themes.md, "Primitive".
 * Niente id né clipPath (più disegni stanno nella stessa pagina): le forme si sovrappongono nell'ordine giusto.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  if (HH.themePrims) return;
  const C = (n) => (n === 'none' ? 'none' : `var(--th-${n})`);
  const r1 = (v) => Math.round(v * 100) / 100;
  const S = (w = 1.2) => ` stroke="${C('ink')}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const F = (c) => ` fill="${C(c)}"`;

  /* ---------- elementi di base ---------- */
  const path = (d, fill = 'none', w = 1.2) => `<path d="${d}"${F(fill)}${w ? S(w) : ''}/>`;
  const line = (d, color = 'ink', w = 1.2, extra = '') => `<path d="${d}" fill="none" stroke="${C(color)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
  const circ = (x, y, r, fill = 'paper', w = 1.2) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"${F(fill)}${w ? S(w) : ''}/>`;
  const ell = (x, y, rx, ry, fill = 'paper', w = 1.2, rot = 0) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}"${F(fill)}${w ? S(w) : ''}${rot ? ` transform="rotate(${rot} ${r1(x)} ${r1(y)})"` : ''}/>`;
  const rect = (x, y, w, h, fill = 'paper', sw = 1.2, rx = 0) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${rx ? ` rx="${rx}"` : ''}${F(fill)}${sw ? S(sw) : ''}/>`;
  const g = (inner, tr) => (tr ? `<g transform="${tr}">${inner}</g>` : inner);
  const poly = (pts) => 'M' + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L') + 'Z';
  const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const dots = (pts, r, fill) => pts.map(([x, y]) => circ(x, y, r, fill, 0)).join('');
  const ix = (t) => `<text class="th-ix" x="4.5" y="11.5">${t}</text>`;

  /* ---------- faccine kawaii ---------- */
  function eyes(x, y, k = 1) {
    return circ(x - 3.4 * k, y, 1.35 * k, 'ink', 0) + circ(x + 3.4 * k, y, 1.35 * k, 'ink', 0)
      + circ(x - 3 * k, y - .5 * k, .5 * k, 'shine', 0) + circ(x + 3.8 * k, y - .5 * k, .5 * k, 'shine', 0);
  }
  const blush = (x, y, k = 1) => ell(x - 5.6 * k, y + 2.8 * k, 1.8 * k, 1.1 * k, 'blush', 0) + ell(x + 5.6 * k, y + 2.8 * k, 1.8 * k, 1.1 * k, 'blush', 0);
  const smile = (x, y, k = 1) => line(`M${r1(x - 1.6 * k)} ${r1(y)}q${r1(1.6 * k)} ${r1(1.5 * k)} ${r1(3.2 * k)} 0`, 'ink', 1 * Math.min(1, k + .1));
  const face = (x, y, k = 1, mouth = true) => eyes(x, y, k) + blush(x, y, k) + (mouth ? smile(x, y + 2.6 * k, k) : '');
  // occhi chiusi felici (^ ^)
  const happy = (x, y, k = 1) => line(`M${r1(x - 4.6 * k)} ${r1(y + .6 * k)}q${r1(1.2 * k)} ${r1(-1.8 * k)} ${r1(2.4 * k)} 0M${r1(x + 2.2 * k)} ${r1(y + .6 * k)}q${r1(1.2 * k)} ${r1(-1.8 * k)} ${r1(2.4 * k)} 0`, 'ink', 1.1)
    + blush(x, y, k) + smile(x, y + 2.6 * k, k);
  const sparkle = (x, y, s = 2.4, c = 'yellow') => path(`M${x} ${y - s}Q${x + s * .2} ${y - s * .2} ${x + s} ${y}Q${x + s * .2} ${y + s * .2} ${x} ${y + s}Q${x - s * .2} ${y + s * .2} ${x - s} ${y}Q${x - s * .2} ${y - s * .2} ${x} ${y - s}Z`, c, .6);

  /* ---------- paesaggio ---------- */
  const ground = (y = 70, fill = 'grass', x1 = 4, x2 = 56) => path(`M${x1} ${y}Q30 ${y - 2.4} ${x2} ${y}V${y + 5}H${x1}Z`, fill, 1);
  // cresta da sinistra a destra (punti [x,y]); snow = quota sotto cui finisce la neve (cappuccio a zigzag)
  function mountain({ pts = [[4, 70], [30, 20], [56, 70]], fill = 'mount', snow = 0, w = 1.3, snowFill = 'snow' } = {}) {
    let out = path(poly(pts), fill, w);
    if (!snow) return out;
    // parti della cresta sopra la quota della neve
    for (let i = 0; i < pts.length - 1; i++) {
      if (!(pts[i][1] >= snow && pts[i + 1][1] < snow)) continue;
      const cap = [];
      const cut = (a, b) => [a[0] + (b[0] - a[0]) * (snow - a[1]) / (b[1] - a[1]), snow];
      cap.push(cut(pts[i], pts[i + 1]));
      let j = i + 1;
      while (j < pts.length && pts[j][1] < snow) cap.push(pts[j++]);
      if (j >= pts.length) break;
      const end = cut(pts[j - 1], pts[j]);
      cap.push(end);
      const x0 = cap[0][0], x9 = end[0], n = Math.max(2, Math.round((x9 - x0) / 5));
      for (let k = n - 1; k > 0; k--) cap.push([x0 + (x9 - x0) * k / n, snow + (k % 2 ? 3.2 : 0)]);
      out += path(poly(cap), snowFill, w * .8);
      i = j - 1;
    }
    return out;
  }
  // vulcano a tronco di cono: x centro, base, w larghezza alla base, h altezza, crater larghezza del cratere
  function volcano({ x = 30, base = 70, w = 50, h = 42, crater = 12, fill = 'mount', smoke = true, lava = true, snow = false } = {}) {
    const top = base - h, cl = x - crater / 2, cr = x + crater / 2;
    let out = smoke ? circ(x - 2, top - 7, 4.4, 'smoke', .9) + circ(x + 5, top - 12, 3.6, 'smoke', .9) + circ(x - 6, top - 13, 3, 'smoke', .9) : '';
    out += path(`M${x - w / 2} ${base}C${x - w / 4} ${base - h * .35} ${cl - 2} ${top + 4} ${cl} ${top}Q${x} ${top + 3} ${cr} ${top}C${cr + 2} ${top + 4} ${x + w / 4} ${base - h * .35} ${x + w / 2} ${base}Z`, fill, 1.3);
    if (snow) out += path(`M${cl - 4.4} ${top + 9}C${cl - 2} ${top + 5} ${cl - .6} ${top + 2} ${cl} ${top}Q${x} ${top + 3} ${cr} ${top}C${cr + .6} ${top + 2} ${cr + 2} ${top + 5} ${cr + 4.4} ${top + 9}L${cr + 1} ${top + 7}L${x + 2} ${top + 10}L${x - 2} ${top + 7}L${cl - 1} ${top + 10}Z`, 'snow', 1);
    if (lava) out += path(`M${cl + 1.5} ${top + 1}Q${x} ${top + 3} ${cr - 1.5} ${top + 1}L${x + 1.5} ${top + 8}Q${x} ${top + 11} ${x - 1} ${top + 7}Z`, 'lava', .9);
    return out;
  }
  // colline: y quota della prima cresta; vines righe di vigna
  function hills({ y = 52, fill = 'grass', fill2 = 'leaf', vines = false, x1 = 4, x2 = 56 } = {}) {
    let out = path(`M${x1} ${y + 6}C${x1 + 10} ${y - 6} ${x1 + 20} ${y - 4} ${x1 + 28} ${y + 4}C${x1 + 36} ${y - 8} ${x2 - 6} ${y - 4} ${x2} ${y + 2}V75H${x1}Z`, fill, 1.1);
    out += path(`M${x1} ${y + 16}C${x1 + 14} ${y + 8} ${x2 - 16} ${y + 8} ${x2} ${y + 14}V75H${x1}Z`, fill2, 1.1);
    if (vines) out += each(4, (i) => line(`M${x1 + 6 + i * 12} ${y + 22}q4 -6 8 -8`, 'green-2', 1.6, ' stroke-dasharray="1.4 1.6"'));
    return out;
  }
  const waves = (y, x1 = 6, x2 = 54, color = 'snow', w = 1.2) => { let d = `M${x1} ${y}`; for (let x = x1; x < x2; x += 6) d += `q1.5 -2 3 0t3 0`; return line(d, color, w); };
  const sea = ({ y = 62, fill = 'sea', x1 = 4, x2 = 56, bottom = 75, foam = true } = {}) => {
    let d = `M${x1} ${y}`; for (let x = x1; x < x2; x += 8) d += `q2 -2.4 4 0t4 0`;
    return path(`${d}V${bottom}H${x1}Z`, fill, 1.1) + (foam ? waves(y + 6, x1 + 4, x2 - 6, 'snow', 1) : '');
  };
  const lake = ({ x = 30, y = 64, rx = 22, ry = 6, fill = 'lagoon' } = {}) => ell(x, y, rx, ry, fill, 1.1) + line(`M${x - rx * .5} ${y}h${rx * .3}M${x + rx * .1} ${y + 2}h${rx * .3}`, 'snow', 1);
  const sun = (x = 46, y = 18, r = 6) => each(8, (i) => line(`M${x} ${y - r - 1.5}v-2.6`, 'gold', 1.4).replace('/>', ` transform="rotate(${i * 45} ${x} ${y})"/>`)) + circ(x, y, r, 'sun', 1);
  const cloud = (x, y, k = 1, fill = 'snow') => path(`M${x - 8 * k} ${y + 3 * k}a${3.4 * k} ${3.4 * k} 0 0 1 ${2 * k} ${-6 * k}a${4.6 * k} ${4.6 * k} 0 0 1 ${8.6 * k} ${-1 * k}a${3.6 * k} ${3.6 * k} 0 0 1 ${5.4 * k} ${7 * k}Z`, fill, 1);
  // alberi: cypress, pine (ombrello), round, olive (tronco contorto), fir (abete), palm
  function tree({ x = 30, base = 70, h = 30, kind = 'round', fill } = {}) {
    if (kind === 'cypress') return path(`M${x} ${base - h}C${x + 5} ${base - h * .6} ${x + 5} ${base - 6} ${x} ${base - 2}C${x - 5} ${base - 6} ${x - 5} ${base - h * .6} ${x} ${base - h}Z`, fill || 'cypress', 1.1) + line(`M${x} ${base - 3}V${base}`, 'wood-2', 1.6);
    if (kind === 'fir') return rect(x - 1.4, base - 5, 2.8, 5, 'wood-2', .9) + path(`M${x} ${base - h}L${x + h * .32} ${base - 5}H${x - h * .32}Z`, fill || 'cypress', 1.1) + line(`M${x - h * .18} ${base - h * .45}l${h * .18} ${-h * .1}l${h * .18} ${h * .1}`, 'green', 1);
    if (kind === 'pine') return path(`M${x - 1.5} ${base}L${x - 1} ${base - h + 8}H${x + 1}L${x + 1.5} ${base}Z`, 'wood', 1) + path(`M${x - h * .45} ${base - h + 8}C${x - h * .4} ${base - h - 2} ${x + h * .4} ${base - h - 2} ${x + h * .45} ${base - h + 8}Z`, fill || 'cypress', 1.1);
    if (kind === 'olive') return path(`M${x - 2} ${base}C${x - 1} ${base - 6} ${x - 4} ${base - 10} ${x - 1} ${base - h * .45}H${x + 2}C${x + 4} ${base - 10} ${x + 1} ${base - 6} ${x + 2.5} ${base}Z`, 'wood', 1) + ell(x, base - h * .7, h * .42, h * .3, fill || 'olive', 1.1) + dots([[x - 4, base - h * .7], [x + 3, base - h * .8], [x + 5, base - h * .6]], 1.1, 'navy');
    if (kind === 'palm') return path(`M${x - 1} ${base}Q${x - 3} ${base - h * .5} ${x} ${base - h}H${x + 2}Q${x - 1} ${base - h * .5} ${x + 1.6} ${base}Z`, 'wood', 1) + each(5, (i) => path(`M${x + 1} ${base - h}q${-10 + i * 5} ${-6 + Math.abs(i - 2) * 3} ${-14 + i * 7} ${2 + Math.abs(i - 2) * 3}q${6 - i * 3} -4 ${14 - i * 7} ${-2 - Math.abs(i - 2) * 3}Z`, fill || 'leaf', .9));
    return rect(x - 1.6, base - h * .4, 3.2, h * .4, 'wood', 1) + circ(x, base - h * .62, h * .36, fill || 'leaf', 1.1);
  }

  /* ---------- costruzioni ---------- */
  // finestre ad arco in griglia
  const windows = (x, y, w, h, cols, rows, { fill = 'navy', gapX, gapY, ww = 3, wh = 5 } = {}) => {
    const gx = gapX || (cols > 1 ? (w - ww) / (cols - 1) : 0), gy = gapY || (rows > 1 ? (h - wh) / (rows - 1) : 0);
    let out = '';
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const X = x + c * gx + (cols === 1 ? (w - ww) / 2 : 0), Y = y + r * gy;
      out += path(`M${r1(X)} ${r1(Y + wh)}V${r1(Y + ww / 2)}a${ww / 2} ${ww / 2} 0 0 1 ${ww} 0V${r1(Y + wh)}Z`, fill, 0);
    }
    return out;
  };
  // fila di archi (fori scuri ad arco) dentro una fascia
  const arches = (x, y, w, h, n, { fill = 'stone', hole = 'navy', sw = 1, pier = .32 } = {}) => {
    const cw = w / n, aw = cw * (1 - pier);
    return rect(x, y, w, h, fill, sw) + each(n, (i) => {
      const X = x + i * cw + (cw - aw) / 2;
      return path(`M${r1(X)} ${r1(y + h)}V${r1(y + aw / 2 + 1)}a${r1(aw / 2)} ${r1(aw / 2)} 0 0 1 ${r1(aw)} 0V${r1(y + h)}Z`, hole, 0);
    });
  };
  const merlons = (x, y, w, n, fill, kind = 'square', sw = 1) => each(n, (i) => {
    const mw = w / (2 * n - 1), X = x + i * 2 * mw;
    return kind === 'swallow' ? path(`M${r1(X)} ${y}V${r1(y - 3.6)}L${r1(X + mw / 2)} ${r1(y - 2)}L${r1(X + mw)} ${r1(y - 3.6)}V${y}Z`, fill, sw) : rect(X, y - 3.2, mw, 3.2, fill, sw);
  });
  // torre: top = merlons | swallow | cone | pyramid | flat | spire | lantern; tilt in gradi (torre pendente)
  function tower({ x = 30, base = 70, w = 12, h = 44, fill = 'stone', top = 'merlons', topFill = 'roof', windows: nw = 3, bands = 0, tilt = 0, belfry = false } = {}) {
    const L = x - w / 2, T = base - h;
    let out = rect(L, T, w, h, fill, 1.2);
    if (bands) out += each(bands, (i) => line(`M${L} ${T + (i + 1) * h / (bands + 1)}h${w}`, 'stone-2', .9));
    if (belfry) out += arches(L + 1.5, T + 3, w - 3, 7, 2, { fill, sw: 0 });
    if (nw) out += windows(L + w * .35, T + (belfry ? 14 : 6), w * .3, h - (belfry ? 22 : 14), 1, nw, { ww: Math.min(3, w * .3), wh: 4.4 });
    if (top === 'merlons' || top === 'swallow') out += rect(L - 1.4, T - 2, w + 2.8, 2.6, fill, 1.1) + merlons(L - 1.4, T - 2, w + 2.8, 3, fill, top === 'swallow' ? 'swallow' : 'square');
    else if (top === 'cone') out += path(`M${L - 1.6} ${T}L${x} ${T - w * 1.1}L${x + w / 2 + 1.6} ${T}Z`, topFill, 1.2);
    else if (top === 'pyramid') out += path(`M${L - 1} ${T}L${x} ${T - w * .7}L${x + w / 2 + 1} ${T}Z`, topFill, 1.2);
    else if (top === 'spire') out += path(`M${L} ${T}L${x} ${T - w * 2}L${x + w / 2} ${T}Z`, topFill, 1.1) + circ(x, T - w * 2 - 1, 1.2, 'gold', .6);
    else if (top === 'lantern') out += rect(L + 1.5, T - 6, w - 3, 6, fill, 1) + path(`M${L + 1} ${T - 6}Q${x} ${T - 13} ${x + w / 2 - 1} ${T - 6}Z`, topFill, 1);
    else out += rect(L - 1, T - 1.6, w + 2, 1.6, fill, 1);
    return tilt ? g(out, `rotate(${tilt} ${x} ${base})`) : out;
  }
  // cupola a costoloni su tamburo, con lanterna
  function dome({ x = 30, base = 50, w = 30, h = 18, fill = 'brick', drum = 6, drumFill = 'stone', ribs = 3, lantern = true } = {}) {
    let out = drum ? rect(x - w / 2 + 1, base - drum, w - 2, drum, drumFill, 1.1) + windows(x - w / 2 + 4, base - drum + 1.2, w - 11, 3.6, 4, 1, { ww: 2.2, wh: 3.4 }) : '';
    const b = base - drum;
    out += path(`M${x - w / 2} ${b}C${x - w / 2} ${b - h * .8} ${x - w * .15} ${b - h} ${x} ${b - h}C${x + w * .15} ${b - h} ${x + w / 2} ${b - h * .8} ${x + w / 2} ${b}Z`, fill, 1.2);
    for (let i = 1; i <= ribs; i++) { const dx = (w / 2) * (i / (ribs + 1)); out += line(`M${x - dx} ${b}Q${x - dx * .5} ${b - h * .9} ${x} ${b - h}M${x + dx} ${b}Q${x + dx * .5} ${b - h * .9} ${x} ${b - h}`, 'marble', 1); }
    if (lantern) out += rect(x - 2, b - h - 5, 4, 5, 'marble', .9) + path(`M${x - 2.4} ${b - h - 5}L${x} ${b - h - 9}L${x + 2.4} ${b - h - 5}Z`, 'marble', .9) + circ(x, b - h - 9.6, 1, 'gold', .5);
    return out;
  }
  // facciata di chiesa: gable triangle | round | flat | step; stripes = colore delle fasce orizzontali
  function facade({ x = 30, base = 70, w = 36, h = 30, fill = 'marble', gable = 'triangle', gh = 10, stripes = '', rose = true, door = true, doorFill = 'wood-2', trim = 'green' } = {}) {
    const L = x - w / 2, T = base - h;
    let out = rect(L, T, w, h, fill, 1.2);
    if (stripes) out += each(Math.floor(h / 4.4), (i) => rect(L, T + 2 + i * 4.4, w, 1.6, stripes, 0));
    if (gable === 'triangle') out += path(`M${L - 1} ${T}L${x} ${T - gh}L${x + w / 2 + 1} ${T}Z`, fill, 1.2);
    else if (gable === 'round') out += path(`M${L} ${T}A${w / 2} ${gh} 0 0 1 ${x + w / 2} ${T}Z`, fill, 1.2);
    else if (gable === 'step') out += path(`M${L + 3} ${T}V${T - gh * .5}H${L + w * .3}V${T - gh}H${L + w * .7}V${T - gh * .5}H${x + w / 2 - 3}V${T}Z`, fill, 1.2);
    if (trim && gable === 'triangle') out += line(`M${L + 3} ${T - 1.4}L${x} ${T - gh + 2.4}L${x + w / 2 - 3} ${T - 1.4}`, trim, 1.2);
    if (rose) out += circ(x, T + (gable === 'flat' ? 7 : 3), 4.2, 'sky', 1) + each(8, (i) => line(`M${x} ${T + (gable === 'flat' ? 7 : 3)}v-4`, 'marble', .7).replace('/>', ` transform="rotate(${i * 45} ${x} ${T + (gable === 'flat' ? 7 : 3)})"/>`));
    if (door) out += path(`M${x - 4.4} ${base}V${base - 8}a4.4 4.4 0 0 1 8.8 0V${base}Z`, doorFill, 1);
    return out;
  }
  // castello: corpo con merli e due torri ai lati
  function castle({ x = 30, base = 68, w = 40, h = 20, fill = 'stone', towers = 2, tw = 10, th = 30, merlon = 'square', roof = '' } = {}) {
    const L = x - w / 2;
    let out = rect(L, base - h, w, h, fill, 1.2) + merlons(L, base - h, w, 5, fill, merlon);
    const pos = towers === 1 ? [x] : towers === 3 ? [L + tw / 2, x, L + w - tw / 2] : [L + tw / 2 - 2, L + w - tw / 2 + 2];
    pos.forEach((tx, i) => { out += tower({ x: tx, base, w: tw, h: th + (towers === 3 && i === 1 ? 6 : 0), fill, top: roof ? 'cone' : merlon === 'swallow' ? 'swallow' : 'merlons', topFill: roof || 'roof', windows: 2 }); });
    out += path(`M${x - 4} ${base}V${base - 7}a4 4 0 0 1 8 0V${base}Z`, 'wood-2', 1);
    return out;
  }
  // ponte ad archi: da x1 a x2 alla quota y del piano, n archi
  function bridge({ x1 = 4, x2 = 56, y = 52, h = 14, n = 3, fill = 'stone', water = true } = {}) {
    const w = x2 - x1, cw = w / n;
    let d = `M${x1} ${y}H${x2}V${y + h}`;
    for (let i = n - 1; i >= 0; i--) { const a = x1 + i * cw + cw * .14, b = x1 + (i + 1) * cw - cw * .14; d += `H${r1(b)}V${y + h - 1}A${r1((b - a) / 2)} ${r1(h * .7)} 0 0 0 ${r1(a)} ${y + h - 1}V${y + h}`; }
    d += `H${x1}Z`;
    return (water ? sea({ y: y + h - 2, fill: 'sea', x1, x2, foam: false }) : '') + path(d, fill, 1.2);
  }
  // colonna con capitello
  const column = (x, base, h, w = 4, fill = 'marble') => rect(x - w / 2, base - h + 2, w, h - 4, fill, 1) + rect(x - w / 2 - 1, base - h, w + 2, 2.2, fill, .9) + rect(x - w / 2 - 1, base - 2.2, w + 2, 2.2, fill, .9);
  // tempio greco: frontone, architrave, colonne
  function temple({ x = 30, base = 66, w = 44, h = 26, cols = 6, fill = 'stone', pediment = true, broken = false } = {}) {
    const L = x - w / 2, T = base - h;
    let out = rect(L - 2, base, w + 4, 3, fill, 1.1);
    for (let i = 0; i < cols; i++) out += column(L + 3 + i * (w - 6) / (cols - 1), base, h - 4, 4, fill);
    out += rect(L - 1, T, w + 2, 4.4, fill, 1.1);
    if (pediment) out += broken ? path(`M${L - 1} ${T}L${x - 6} ${T - 7}L${x - 3} ${T - 5}L${x - 1} ${T - 8}V${T}Z`, fill, 1.1) : path(`M${L - 2} ${T}L${x} ${T - 10}L${x + w / 2 + 2} ${T}Z`, fill, 1.1);
    return out;
  }
  // case colorate a schiera (Cinque Terre, Burano…)
  function houses({ x = 6, base = 66, w = 48, n = 4, h = [22, 28, 20, 26], colors = ['yellow', 'pink', 'orange', 'sky'], roof = true } = {}) {
    const cw = w / n;
    return each(n, (i) => {
      const H = h[i % h.length], X = x + i * cw;
      return rect(X, base - H, cw, H, colors[i % colors.length], 1.1) + (roof ? rect(X - .4, base - H - 1.6, cw + .8, 1.8, 'roof', .8) : '')
        + windows(X + cw * .2, base - H + 3, cw * .6 - 1.6, H - 11, 2, Math.max(1, Math.floor((H - 6) / 7)), { ww: 2.2, wh: 3.2, fill: 'navy' })
        + rect(X + cw * .2, base - H + 2.6, 1.2, 4, 'green', 0) + rect(X + cw * .8 - 1.2, base - H + 2.6, 1.2, 4, 'green', 0);
    });
  }
  function lighthouse({ x = 30, base = 70, h = 46, w = 12, fill = 'snow', stripe = 'red', light = 'yellow' } = {}) {
    const T = base - h, wt = w * .7;
    let out = path(`M${x - w / 2} ${base}L${x - wt / 2} ${T + 8}H${x + wt / 2}L${x + w / 2} ${base}Z`, fill, 1.2);
    if (stripe) for (let i = 0; i < 3; i++) { const y1 = T + 14 + i * (h - 16) / 3, y2 = y1 + (h - 16) / 6, k1 = (y1 - T - 8) / (h - 8), k2 = (y2 - T - 8) / (h - 8); out += path(`M${x - wt / 2 - (w - wt) / 2 * k1} ${y1}H${x + wt / 2 + (w - wt) / 2 * k1}L${x + wt / 2 + (w - wt) / 2 * k2} ${y2}H${x - wt / 2 - (w - wt) / 2 * k2}Z`, stripe, 0); }
    out += rect(x - wt / 2 - 1.5, T + 6, wt + 3, 2.4, 'navy', 1) + rect(x - wt / 2 + 1, T, wt - 2, 6, light, 1) + path(`M${x - wt / 2} ${T}L${x} ${T - 5}L${x + wt / 2} ${T}Z`, 'red', 1);
    out += line(`M${x - wt / 2 - 3} ${T + 2}l-5 -2M${x + wt / 2 + 3} ${T + 2}l5 -2`, 'gold', 1.4);
    return out;
  }
  // nuraghe: torre a tronco di cono in blocchi di pietra
  const nuraghe = ({ x = 30, base = 68, w = 34, h = 36, fill = 'rock' } = {}) => path(`M${x - w / 2} ${base}L${x - w * .32} ${base - h}H${x + w * .32}L${x + w / 2} ${base}Z`, fill, 1.3)
    + each(5, (i) => line(`M${x - w / 2 + 1 + i * .6 * w / 17} ${base - (i + 1) * h / 6}H${x + w / 2 - 1 - i * .6 * w / 17}`, 'stone-2', 1))
    + each(12, (i) => { const row = i % 6, k = (row + 1) * h / 6, X = x - w * .3 + ((i * 7) % 12) * w * .05; return line(`M${r1(X)} ${r1(base - k)}v${r1(h / 6)}`, 'stone-2', .8); })
    + path(`M${x - 3.6} ${base}V${base - 7}L${x} ${base - 10}L${x + 3.6} ${base - 7}V${base}Z`, 'ink', 0);
  // trullo: cilindro bianco con tetto a cono di pietre grigie e pinnacolo
  const trullo = ({ x = 30, base = 68, w = 24, h = 14, roofH = 22, symbol = true } = {}) => rect(x - w / 2, base - h, w, h, 'snow', 1.2)
    + path(`M${x - w / 2 - 1} ${base - h}L${x - 2} ${base - h - roofH}H${x + 2}L${x + w / 2 + 1} ${base - h}Z`, 'grey', 1.2)
    + each(3, (i) => line(`M${x - w / 2 + 2 + i * 2.6} ${base - h - 4 - i * 5.5}H${x + w / 2 - 2 - i * 2.6}`, 'grey-2', .8))
    + circ(x, base - h - roofH - 2, 2.4, 'snow', 1) + (symbol ? path(`M${x - 2} ${base - h - 9}a2 2 0 1 0 4 0`, 'none', 0) + line(`M${x - 1.8} ${base - h - 10}h3.6M${x} ${base - h - 12}v4`, 'snow', 1) : '')
    + path(`M${x - 3} ${base}V${base - 6}a3 3 0 0 1 6 0V${base}Z`, 'wood-2', 1);

  /* ---------- barche e pesci ---------- */
  const gondola = ({ x = 30, y = 58, w = 46 } = {}) => {
    const L = x - w / 2, R = x + w / 2;
    return path(`M${L} ${y - 8}Q${L + 4} ${y + 3} ${x} ${y + 3}Q${R - 4} ${y + 3} ${R} ${y - 10}Q${R - 3} ${y - 4} ${x} ${y - 2}Q${L + 5} ${y - 3} ${L} ${y - 8}Z`, 'black', 1.2)
      + path(`M${R} ${y - 10}l2 -1.4-1 3.2 1.8 .6-1.8 1 1.4 1.2-2.6.4`, 'grey', .8) + line(`M${x - 6} ${y - 2.2}h12`, 'gold', 1.2);
  };
  const boat = ({ x = 30, y = 60, w = 30, fill = 'blue', sail = '' } = {}) => (sail ? path(`M${x} ${y - 3}V${y - 24}L${x + w * .36} ${y - 5}Z`, sail, 1.1) : '')
    + path(`M${x - w / 2} ${y - 4}H${x + w / 2}L${x + w * .36} ${y + 3}H${x - w * .36}Z`, fill, 1.2) + line(`M${x - w * .4} ${y - 1}H${x + w * .4}`, 'snow', 1);
  function fish({ x = 30, y = 40, len = 34, fill = 'sky', dir = 1, sword = false, k = 1 } = {}) {
    const h = len * .36;
    let out = path(`M${-len / 2} 0C${-len / 4} ${-h} ${len / 4} ${-h} ${len * .32} 0C${len / 4} ${h} ${-len / 4} ${h} ${-len / 2} 0Z`, fill, 1.2)
      + path(`M${len * .3} 0L${len / 2 + 2} ${-h * .7}L${len / 2} 0L${len / 2 + 2} ${h * .7}Z`, fill, 1.1)
      + path(`M${-len * .02} ${-h * .66}Q${len * .1} ${-h * 1.3} ${len * .2} ${-h * .5}`, fill, 1)
      + circ(-len * .32, -h * .12, 1.4, 'ink', 0) + circ(-len * .34, -h * .2, .5, 'shine', 0) + ell(-len * .26, h * .26, 1.6, 1, 'blush', 0)
      + line(`M${-len * .14} ${-h * .5}q2 ${h * .5} 0 ${h}`, 'navy', .8);
    if (sword) out += path(`M${-len / 2 + 1} -1L${-len / 2 - len * .45} -.3L${-len / 2 + 1} 1Z`, fill, 1);
    return g(out, `translate(${x} ${y}) scale(${dir * k} ${k})`);
  }

  /* ---------- cibi e oggetti ---------- */
  // piatto visto di tre quarti: il cibo va disegnato sopra (cy ≈ y-2)
  const plate = ({ x = 30, y = 56, rx = 22, ry = 8, fill = 'snow', rim = 'sky' } = {}) => ell(x, y, rx, ry, fill, 1.2) + ell(x, y, rx * .72, ry * .62, fill, .9) + (rim ? ell(x, y, rx - 1.6, ry - 1.2, 'none', 0).replace('fill="none"', `fill="none" stroke="${C(rim)}" stroke-width=".9" stroke-dasharray="1.6 1.6"`) : '');
  // scodella: bordo ellittico in alto (cy), corpo che scende
  const bowl = ({ x = 30, y = 46, w = 34, h = 16, fill = 'snow', band = 'sky', food = '' } = {}) => {
    const L = x - w / 2, R = x + w / 2;
    return path(`M${L} ${y}C${L} ${y + h * 1.1} ${R} ${y + h * 1.1} ${R} ${y}Z`, fill, 1.2) + (band ? line(`M${L + 2} ${y + h * .45}Q${x} ${y + h * .75} ${R - 2} ${y + h * .45}`, band, 1.6) : '')
      + ell(x, y, w / 2, h * .26, food || fill, 1.1) + rect(x - w * .2, y + h * .8, w * .4, 2.4, fill, 1);
  };
  // bottiglia: kind wine | fiasco (impagliato) | slim (liquore) | flask; label colore etichetta
  function bottle({ x = 30, base = 72, h = 50, w = 14, fill = 'green-2', label = 'cream', kind = 'wine', cap = 'red' } = {}) {
    const T = base - h, L = x - w / 2;
    if (kind === 'fiasco') {
      const r = w;
      return rect(x - 2.4, T, 4.8, h - r * 1.8, 'green', 1.1) + rect(x - 2.8, T - 2, 5.6, 3, cap, 1) + circ(x, base - r, r, 'wine', 1.2)
        + path(`M${x - r} ${base - r}A${r} ${r} 0 0 0 ${x + r} ${base - r}Z`, 'sand', 1.2) + each(5, (i) => line(`M${x - r + 2 + i * (2 * r - 4) / 4} ${base - r + 1}v${Math.sqrt(Math.max(0, r * r - Math.pow(-r + 2 + i * (2 * r - 4) / 4, 2))) - 1.6}`, 'crust', 1)) + line(`M${x - r} ${base - r}h${2 * r}`, 'red', 1.6);
    }
    const neck = kind === 'slim' ? h * .42 : h * .34, nw = kind === 'slim' ? w * .3 : w * .34;
    let out = path(`M${x - nw / 2} ${T}V${T + neck}C${x - nw / 2} ${T + neck + 4} ${L} ${T + neck + 4} ${L} ${T + neck + 9}V${base - 2}Q${L} ${base} ${L + 2} ${base}H${x + w / 2 - 2}Q${x + w / 2} ${base} ${x + w / 2} ${base - 2}V${T + neck + 9}C${x + w / 2} ${T + neck + 4} ${x + nw / 2} ${T + neck + 4} ${x + nw / 2} ${T + neck}V${T}Z`, fill, 1.2);
    out += rect(x - nw / 2 - .6, T - 2.4, nw + 1.2, 3.4, cap, 1);
    if (label) out += rect(L + 1.4, base - h * .42, w - 2.8, h * .24, label, .9);
    out += line(`M${L + 2.2} ${T + neck + 11}v${h * .14}`, 'shine', 1.2);
    return out;
  }
  // bicchiere: wine (calice) | flute | tumbler | cup (tazzina con piattino)
  function glass({ x = 30, base = 70, h = 30, w = 16, drink = 'wine', kind = 'wine' } = {}) {
    const T = base - h;
    if (kind === 'cup') return ell(x, base - 1.6, w * .85, 2.6, 'snow', 1) + path(`M${x - w / 2} ${T}H${x + w / 2}Q${x + w / 2} ${base - 4} ${x} ${base - 4}Q${x - w / 2} ${base - 4} ${x - w / 2} ${T}Z`, 'snow', 1.2)
      + path(`M${x + w / 2 - .4} ${T + 3}c4 -1 5 5 -.6 6`, 'none', 1.2) + ell(x, T, w / 2, 1.8, drink, 1);
    if (kind === 'tumbler') return path(`M${x - w / 2} ${T}L${x - w * .4} ${base}H${x + w * .4}L${x + w / 2} ${T}Z`, 'ice', 1.2) + path(`M${x - w * .47} ${T + h * .3}L${x - w * .4} ${base - 1}H${x + w * .4}L${x + w * .47} ${T + h * .3}Z`, drink, 0) + line(`M${x - w * .3} ${T + 2}v${h * .6}`, 'shine', 1.2);
    const cupH = kind === 'flute' ? h * .6 : h * .45, cw = kind === 'flute' ? w * .5 : w;
    return path(`M${x - cw / 2} ${T}H${x + cw / 2}C${x + cw / 2} ${T + cupH} ${x + 1} ${T + cupH} ${x + 1} ${T + cupH + 1}V${base - 2}H${x - 1}V${T + cupH + 1}C${x - 1} ${T + cupH} ${x - cw / 2} ${T + cupH} ${x - cw / 2} ${T}Z`, 'ice', 1.1)
      + path(`M${x - cw / 2 + .6} ${T + cupH * .35}H${x + cw / 2 - .6}C${x + cw / 2 - 1} ${T + cupH - 1} ${x + 1} ${T + cupH - .4} ${x} ${T + cupH - .4}C${x - 1} ${T + cupH - .4} ${x - cw / 2 + 1} ${T + cupH - 1} ${x - cw / 2 + .6} ${T + cupH * .35}Z`, drink, 0)
      + ell(x, base - 1.4, cw * .42, 1.6, 'ice', 1);
  }
  // forma di formaggio (ruota) con spicchio tagliato facoltativo
  function cheese({ x = 30, y = 50, w = 40, h = 14, fill = 'cheese', rind = 'crust', cut = true, holes = false } = {}) {
    const L = x - w / 2, R = x + w / 2, ry = w * .18;
    let out = path(`M${L} ${y}V${y + h}A${w / 2} ${ry} 0 0 0 ${R} ${y + h}V${y}Z`, rind, 1.2) + ell(x, y, w / 2, ry, fill, 1.2);
    if (cut) out += path(`M${x} ${y}L${R - 2} ${y - ry * .5}A${w / 2} ${ry} 0 0 1 ${x + w * .2} ${y + ry * .92}Z`, 'cream-2', 1);
    if (holes) out += dots([[x - 8, y - 1], [x - 2, y + 3], [x + 6, y - 3]], 1.6, 'crust');
    return out;
  }
  const bread = ({ x = 30, y = 50, w = 36, h = 18, fill = 'bread', cuts = 3 } = {}) => ell(x, y, w / 2, h / 2, fill, 1.2) + each(cuts, (i) => line(`M${x - w * .28 + i * w * .56 / Math.max(1, cuts - 1) - 2} ${y + 2}l4 -5`, 'crust', 1.3));
  // frutto: round | lemon | pear | apple | cherry | olive | grape
  function fruit({ x = 30, y = 46, r = 9, fill = 'red', kind = 'round', leaf: lf = true } = {}) {
    let out;
    if (kind === 'lemon') out = path(`M${x - r * 1.2} ${y}C${x - r} ${y - r} ${x + r} ${y - r} ${x + r * 1.2} ${y}C${x + r} ${y + r} ${x - r} ${y + r} ${x - r * 1.2} ${y}Z`, fill, 1.2);
    else if (kind === 'pear') out = path(`M${x} ${y - r * 1.2}C${x + r * .5} ${y - r * 1.2} ${x + r * .4} ${y - r * .3} ${x + r} ${y + r * .3}C${x + r * 1.2} ${y + r} ${x - r * 1.2} ${y + r} ${x - r} ${y + r * .3}C${x - r * .4} ${y - r * .3} ${x - r * .5} ${y - r * 1.2} ${x} ${y - r * 1.2}Z`, fill, 1.2);
    else if (kind === 'apple') out = path(`M${x} ${y - r * .7}C${x + r * .6} ${y - r * 1.2} ${x + r * 1.2} ${y - r * .6} ${x + r} ${y + r * .2}C${x + r * .8} ${y + r} ${x + r * .2} ${y + r * 1.1} ${x} ${y + r * .8}C${x - r * .2} ${y + r * 1.1} ${x - r * .8} ${y + r} ${x - r} ${y + r * .2}C${x - r * 1.2} ${y - r * .6} ${x - r * .6} ${y - r * 1.2} ${x} ${y - r * .7}Z`, fill, 1.2);
    else if (kind === 'olive') out = ell(x, y, r * .7, r, fill, 1.1, 20);
    else out = circ(x, y, r, fill, 1.2);
    out += line(`M${x} ${y - r * (kind === 'pear' ? 1.2 : .75)}q.6 -2.4 2 -3.4`, 'wood-2', 1.2);
    if (lf) out += leaf({ x: x + 2.4, y: y - r - 2, len: r * .9, rot: -30 });
    out += circ(x - r * .4, y - r * .35, r * .16, 'shine', 0);
    return out;
  }
  // foglia: x,y = attacco del picciolo, rot in gradi (0 = verso destra)
  const leaf = ({ x = 30, y = 40, len = 12, rot = 0, fill = 'leaf' } = {}) => g(path(`M0 0C${len * .3} ${-len * .35} ${len * .8} ${-len * .3} ${len} 0C${len * .8} ${len * .3} ${len * .3} ${len * .35} 0 0Z`, fill, .9) + line(`M1 0H${len * .8}`, 'green-2', .7), `translate(${r1(x)} ${r1(y)}) rotate(${rot})`);
  const flower = ({ x = 30, y = 40, r = 6, petals = 5, fill = 'pink', center = 'yellow', w = .9 } = {}) => each(petals, (i) => ell(x, y - r * .6, r * .42, r * .6, fill, w, i * 360 / petals).replace(/rotate\(([-\d.]+) [-\d.]+ [-\d.]+\)/, `rotate($1 ${x} ${y})`)) + circ(x, y, r * .34, center, w * .8);
  const grapes = ({ x = 30, y = 40, r = 3.4, fill = 'purple' } = {}) => [[0, 0], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, 2], [-3, -1], [3, -1]].map(([a, b]) => circ(x + a * r * .9, y + b * r * 1.4 - r, r, fill, .9)).join('') + leaf({ x, y: y - r * 2.4, len: r * 3, rot: -40 });
  // salume/insaccato cilindrico con legatura
  const salami = ({ x = 30, y = 46, w = 36, h = 14, fill = 'meat', rot = -18, slice = true } = {}) => g(rect(-w / 2, -h / 2, w, h, fill, 1.2, h / 2) + each(3, (i) => line(`M${-w / 2 + 8 + i * (w - 16) / 2} ${-h / 2}v${h}`, 'cream', .9)) + line(`M${-w / 2} 0h-4`, 'cream', 1.2)
    + (slice ? ell(w / 2 + 4, 3, h * .32, h * .5, 'ham', 1) + dots([[w / 2 + 3, 1], [w / 2 + 5, 5]], .9, 'cream') : ''), `translate(${x} ${y}) rotate(${rot})`);

  /* ---------- animali (sagome tonde, con faccina) ---------- */
  // quadrupede di profilo, guarda a sinistra; horns: ibex | chamois | cow | none; ears: round | point | long
  function critter({ x = 30, y = 50, k = 1, fill = 'wood', belly = '', horns = '', ears = 'round', tail = 'short', legs = 'wood-2', mane = '', snout = '' } = {}) {
    const hx = -14, hy = -9;
    let o = '';
    if (tail === 'long') o += line('M14 -2q6 2 6 9', fill, 2.6) + line('M14 -2q6 2 6 9', 'ink', .6);
    else if (tail === 'bushy') o += ell(16, -1, 4.6, 2.6, fill, 1, -30);
    else if (tail) o += circ(14, -2, 2, fill, 1);
    o += [-9, -4, 4, 9].map((lx) => rect(lx - 1.8, 4, 3.6, 9, legs, 1, 1.2)).join('');
    o += ell(0, 0, 15, 9, fill, 1.2);
    if (belly) o += ell(0, 4, 9, 4, belly, 0);
    if (mane) o += path('M-12 -8Q-6 -14 2 -9Q-4 -6 -12 -2Z', mane, 1);
    if (ears === 'long') o += ell(hx + 4, hy - 10, 2, 6.4, fill, 1, 20) + ell(hx - 3, hy - 10, 2, 6.4, fill, 1, -14);
    else if (ears === 'point') o += path(`M${hx + 1} ${hy - 6}l1 -6 3.6 4.6Z`, fill, 1) + path(`M${hx - 5} ${hy - 5}l-1.6 -5.6 4.6 2.6Z`, fill, 1);
    else if (ears) o += circ(hx + 4, hy - 6, 2.6, fill, 1) + circ(hx - 5, hy - 6, 2.6, fill, 1);
    if (horns === 'ibex') o += line(`M${hx + 1} ${hy - 5}C${hx + 2} ${hy - 22} ${hx + 18} ${hy - 22} ${hx + 19} ${hy - 6}`, 'ink', 4.6) + line(`M${hx + 1} ${hy - 5}C${hx + 2} ${hy - 22} ${hx + 18} ${hy - 22} ${hx + 19} ${hy - 6}`, 'stone-2', 3) + each(5, (i) => line(`M${hx + 2 + i * 3.6} ${hy - 15 - Math.min(i, 4 - i) * 1.4}l1.4 -1.6`, 'ink', .8));
    else if (horns === 'chamois') o += line(`M${hx - 1} ${hy - 6}V${hy - 13}q0 -2.4 2 -1.6M${hx + 2} ${hy - 6}V${hy - 13}q0 -2.4 2 -1.6`, 'ink', 1.6);
    else if (horns === 'cow') o += line(`M${hx - 5} ${hy - 6}q-6 -2 -4 -9M${hx + 5} ${hy - 6}q6 -2 4 -9`, 'ink', 3.6) + line(`M${hx - 5} ${hy - 6}q-6 -2 -4 -9M${hx + 5} ${hy - 6}q6 -2 4 -9`, 'cream', 2.2);
    else if (horns === 'deer') o += line(`M${hx - 1} ${hy - 6}l-3 -9M${hx - 2.6} ${hy - 11}l-3 -1M${hx + 2} ${hy - 6}l3 -9M${hx + 3.6} ${hy - 11}l3 -1`, 'wood-2', 1.6);
    o += circ(hx, hy, 8, fill, 1.2);
    if (snout === 'long') o += path(`M${hx - 3} ${hy - 1}L${hx - 13} ${hy + 1.6}Q${hx - 14} ${hy + 4} ${hx - 11} ${hy + 4.4}L${hx - 2} ${hy + 5}Z`, fill, 1.1) + circ(hx - 13, hy + 2, 1.2, 'ink', 0);
    else if (snout) o += ell(hx - 4.6, hy + 2.6, 4, 3, snout, 1) + circ(hx - 6, hy + 2.4, .7, 'ink', 0) + circ(hx - 3.6, hy + 2.4, .7, 'ink', 0);
    o += eyes(hx + 1, hy - 1, .62) + ell(hx + 5, hy + 1.6, 1.2, .8, 'blush', 0) + ell(hx - 3, hy + 1.6, 1.2, .8, 'blush', 0);
    return g(o, `translate(${x} ${y}) scale(${k})`);
  }
  // uccellino tondo (kind: small) o fenicottero (flamingo)
  function bird({ x = 30, y = 40, k = 1, fill = 'sky', kind = 'small', dir = 1 } = {}) {
    let o;
    if (kind === 'flamingo') {
      o = line('M2 6V30M-1 6l-2 12 4 6', 'pink', 1.6) + ell(0, 0, 10, 7, fill, 1.2, -10) + path('M-6 -6C-6 -14 -10 -22 -4 -26C2 -30 6 -24 2 -22', 'none', 0)
        + line('M-6 -4C-7 -14 -10 -22 -4 -26C0 -28 4 -26 3 -23', fill, 3.2) + line('M-6 -4C-7 -14 -10 -22 -4 -26C0 -28 4 -26 3 -23', 'ink', .5)
        + path('M3 -24l5 2-1 3-4 -2Z', 'snow', .8) + path('M7 -22l1.6 1.6-1.4 1.4Z', 'ink', 0) + circ(-1, -24.6, .9, 'ink', 0) + ell(6, 0, 4, 3, 'red-2', 0, -20);
    } else {
      o = ell(0, 0, 9, 8, fill, 1.2) + path('M2 -1C6 -3 10 0 9 4C6 4 3 2 2 -1Z', 'none', 1) + path('M-8 -1l-4 1.4 4 1.2Z', 'orange', .8)
        + eyes(-3, -2, .5) + ell(-1, 1.4, 1.4, .8, 'blush', 0) + line('M-2 8v3M2 8v3', 'orange', 1.1);
    }
    return g(o, `translate(${x} ${y}) scale(${dir * k} ${k})`);
  }

  /* ---------- simboli e costumi ---------- */
  // scudo araldico (forma classica), quarters = colori di due metà; i simboli si aggiungono sopra
  const shield = ({ x = 30, y = 24, w = 30, h = 36, fill = 'red', fill2 = '', split = 'v' } = {}) => {
    const L = x - w / 2, R = x + w / 2, d = `M${L} ${y}H${R}V${y + h * .5}C${R} ${y + h * .8} ${x + 4} ${y + h * .92} ${x} ${y + h}C${x - 4} ${y + h * .92} ${L} ${y + h * .8} ${L} ${y + h * .5}Z`;
    return path(d, fill, 1.3) + (fill2 ? (split === 'v' ? path(`M${x} ${y}H${R}V${y + h * .5}C${R} ${y + h * .8} ${x + 4} ${y + h * .92} ${x} ${y + h}Z`, fill2, 0) : path(`M${L} ${y + h * .45}H${R}V${y + h * .5}C${R} ${y + h * .8} ${x + 4} ${y + h * .92} ${x} ${y + h}C${x - 4} ${y + h * .92} ${L} ${y + h * .8} ${L} ${y + h * .5}Z`, fill2, 0)) + path(d, 'none', 1.3) : '');
  };
  // maschera: venetian (con decori e nastro) | half (nera, Pulcinella) | wood (maschera di legno)
  function mask({ x = 30, y = 40, w = 36, fill = 'gold', kind = 'venetian', trim = 'red' } = {}) {
    const h = w * .44, L = x - w / 2, R = x + w / 2;
    let o = path(`M${L} ${y - h * .4}Q${x} ${y - h * 1.1} ${R} ${y - h * .4}Q${R + 1} ${y + h * .5} ${x + w * .2} ${y + h * .6}Q${x} ${y + h * .2} ${x - w * .2} ${y + h * .6}Q${L - 1} ${y + h * .5} ${L} ${y - h * .4}Z`, fill, 1.3);
    o += ell(x - w * .22, y - h * .05, w * .1, h * .2, 'ink', 0) + ell(x + w * .22, y - h * .05, w * .1, h * .2, 'ink', 0);
    if (kind === 'venetian') o += line(`M${L + 2} ${y - h * .45}Q${x} ${y - h * 1} ${R - 2} ${y - h * .45}`, trim, 1.2) + dots([[x, y - h * .62], [x - w * .3, y - h * .4], [x + w * .3, y - h * .4]], 1.2, trim) + line(`M${L} ${y - h * .2}c-4 1 -6 4 -7 8M${R} ${y - h * .2}c4 1 6 4 7 8`, trim, 1.4);
    if (kind === 'half') o += path(`M${x - 3} ${y + h * .1}Q${x} ${y + h * 1.3} ${x + 3} ${y + h * .1}`, fill, 1.2);
    return o;
  }
  // personaggio chibi in costume (testa grande): hat = cap | beret | cone | crown | hood | none
  function person({ x = 30, base = 72, k = 1, robe = 'red', skin = 'skin', hat = 'cap', hatFill = 'black', hair = 'hair', blouse = 'snow', mood = 'smile' } = {}) {
    let o = path('M-11 0C-11 -14 -7 -22 0 -22C7 -22 11 -14 11 0Z', robe, 1.2) + path('M-4 -22L0 -14L4 -22Z', blouse, 1);
    o += circ(0, -31, 10, skin, 1.2) + path('M-9.6 -33C-9 -40 -4 -42 0 -42C5 -42 9 -40 9.6 -33C6 -36 -6 -36 -9.6 -33Z', hair, 1);
    o += mood === 'happy' ? happy(0, -31, .85) : face(0, -31, .85);
    if (hat === 'cap') o += path('M-10 -36C-10 -46 10 -46 10 -36Z', hatFill, 1.1) + line('M-11 -36H11', hatFill, 1.6);
    else if (hat === 'beret') o += ell(1, -40, 11, 4, hatFill, 1.1) + circ(1, -44.4, 1.4, hatFill, .8);
    else if (hat === 'cone') o += path('M-9 -37L0 -58L9 -37Z', hatFill, 1.1);
    else if (hat === 'crown') o += path('M-8 -39L-9 -47L-4 -43L0 -49L4 -43L9 -47L8 -39Z', 'gold', 1.1);
    else if (hat === 'hood') o += path('M-12 -28C-13 -44 13 -44 12 -28C9 -38 -9 -38 -12 -28Z', hatFill, 1.1);
    return g(o, `translate(${x} ${base}) scale(${k})`);
  }
  // fumo/vapore: tre riccioli
  const steam = (x, y, color = 'smoke') => line(`M${x - 5} ${y}q-2 -3 0 -6t0 -6M${x} ${y - 1}q-2 -3 0 -6t0 -6M${x + 5} ${y}q-2 -3 0 -6t0 -6`, color, 1.4);
  // nastrino/bandiera (per campanili, pali)
  const flag = (x, y, fill = 'red', fill2 = '') => line(`M${x} ${y}v-10`, 'ink', 1) + path(`M${x} ${y - 10}h8l-2 2.6 2 2.6h-8Z`, fill, .8) + (fill2 ? rect(x, y - 10, 2.7, 5.2, fill2, 0) : '');

  HH.themePrims = {
    C, S, F, r1, path, line, circ, ell, rect, g, poly, each, dots, ix,
    eyes, blush, smile, face, happy, sparkle, steam, flag,
    ground, mountain, volcano, hills, waves, sea, lake, sun, cloud, tree,
    windows, arches, merlons, tower, dome, facade, castle, bridge, column, temple, houses, lighthouse, nuraghe, trullo,
    gondola, boat, fish, plate, bowl, bottle, glass, cheese, bread, fruit, leaf, flower, grapes, salami,
    critter, bird, shield, mask, person,
  };

  /* ---------- registrazione di un tema regionale ----------
   * P.region({ id, name, deck, icons: { id: () => svg, … }, names: { id: [en, it], … } })
   * L'ordine delle icone conta per il Mahjong: 4 (venti) + 3 (draghi) + 4 (fiori) + 4 (stagioni). */
  HH.themePrims.region = function ({ id, name, deck, icons, names, extra = {} }) {
    const lang = () => (HH.i18n && HH.i18n.code) || 'en';
    const t = Object.assign({
      id, name, country: id.split('-')[0], deckId: deck, deck: (HH.decks || {})[deck], icons: Object.keys(icons),
      draw: (k) => (icons[k] ? icons[k]() : ''),
      // nome dell'icona (aria-label): italiano o inglese, inglese per le altre lingue
      label: (k, code = lang()) => (names[k] ? (code === 'it' ? names[k][1] : names[k][0]) : ''),
      names,
    }, extra);
    return (HH.registerTheme || ((x) => { (HH.themes = HH.themes || {})[x.id] = x; return x; }))(t);
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
