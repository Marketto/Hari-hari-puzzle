/* Primitive dei temi russi (src/themes/ru-*.js), parte 1: costruzioni, paesaggi, trasporti e registrazione.
 * Si carica dopo prims.js e solo per i temi russi (HH.COUNTRY_CORE.ru in index.js), prima di prims-ru-life.js
 * (animali, cibi, artigianato). Qui anche gli oggetti e gli strumenti (samovar, matrioska, balalajka…). Stesse regole di prims.js: stringhe SVG per <svg viewBox="0 0 60 80">,
 * colori per NOME di token (--th-*), parametri in un oggetto con valori predefiniti, niente id né clipPath.
 *   const R = HH.themePrims.ru;
 *   R.church({ domes: 5, dome: 'blue', stars: 'gold' })      chiesa a cinque cupole a cipolla (cupole blu con le stelle)
 *   R.kremlin({ fill: 'snow', roof: 'green' })               cremlino bianco (mura, torri a tenda, cupole dietro)
 * Elenco completo con parametri: docs/themes.md, "Primitive russe".
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const P = HH.themePrims;
  if (!P || P.ru) return;
  const { r1, path, line, circ, ell, rect, g, each, dots, sparkle, face } = P;
  // template con i numeri arrotondati: T`M${x} ${y}` (stringhe corte e senza 0.30000000000000004)
  const T = (s, ...v) => s.reduce((a, b, i) => a + (typeof v[i - 1] === 'number' ? r1(v[i - 1]) : v[i - 1]) + b);
  const R = { T };
  // finestrella ad arco (fessura) e porta ad arco
  const slit = (x, y, w, h, fill = 'navy') => path(T`M${x - w / 2} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z`, fill, 0);
  const door = (x, base, w, fill = 'wood-2') => path(T`M${x - w / 2} ${base}V${base - w * 1.1}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${base}Z`, fill, 1);
  R.slit = slit; R.door = door;
  const cross = (x, y, s = 1, c = 'gold-2') => line(T`M${x} ${y}v${-5 * s}M${x - 1.8 * s} ${y - 3.4 * s}h${3.6 * s}M${x - 1.2 * s} ${y - 1.4 * s}l${2.4 * s} ${-.8 * s}`, c, .9);
  R.cross = cross;

  /* ---------- costruzioni ---------- */
  // cupola a cipolla: x centro, y attacco (sommità del tamburo), w larghezza; stripes = colore delle strisce a spirale
  // (San Basilio), stars = stelline sulla cupola (Lavra della Trinità), h allunga o schiaccia, top: cross | ball | crescent | none
  R.onion = ({ x = 30, y = 30, w = 12, fill = 'gold', stripes = '', stars = '', h = 1, top = 'cross', scale = '' } = {}) => {
    const H = w * 1.15 * h;
    let o = path(T`M${x - w / 2} ${y}C${x - w * .66} ${y - H * .42} ${x - w * .1} ${y - H * .6} ${x} ${y - H}C${x + w * .1} ${y - H * .6} ${x + w * .66} ${y - H * .42} ${x + w / 2} ${y}Z`, fill, 1.1);
    if (stripes) o += each(3, (i) => line(T`M${x - w * .42 + i * w * .32} ${y - .4}Q${x - w * .38 + i * w * .3} ${y - H * .5} ${x} ${y - H * .96}`, stripes, w * .1));
    if (scale) o += each(3, (i) => line(T`M${x - w * .4} ${y - H * (.18 + i * .16)}q${w * .4} ${H * .08} ${w * .8} 0`, scale, .7));
    if (stars) o += dots([[x - w * .2, y - H * .3], [x + w * .2, y - H * .34], [x, y - H * .55], [x + w * .05, y - H * .16]], w * .07, stars);
    o += line(T`M${x - w * .24} ${y - H * .26}q.2 ${-H * .24} ${w * .14} ${-H * .38}`, 'shine', .8);
    if (top === 'cross') o += cross(x, y - H, w / 12);
    else if (top === 'ball') o += line(T`M${x} ${y - H}v-2`, 'gold-2', .9) + circ(x, y - H - 2.8, 1, 'gold', .5);
    else if (top === 'crescent') o += line(T`M${x} ${y - H}v-2`, 'gold-2', .9) + path(T`M${x - 1.8} ${y - H - 4.4}a2.2 2.2 0 1 0 3.6 0a1.7 1.7 0 1 1 -3.6 0Z`, 'gold', .5);
    return o;
  };
  // chiesa ortodossa: tamburi e cupole a cipolla (1, 3 o 5), corpo con le arcate a semicerchio (zakomary)
  R.church = ({ x = 30, base = 70, w = 32, h = 22, wall = 'snow', dome = 'gold', dome2 = '', domes = 5, stars = '', stripes = '', drum = 1, trim = 'stone-2' } = {}) => {
    const L = x - w / 2, Y = base - h;
    const pos = domes === 1 ? [0] : domes === 3 ? [-.3, .3, 0] : [-.36, .36, -.18, .18, 0];
    let o = '';
    pos.forEach((p) => {
      const main = p === 0, dw = main ? w * .32 : w * .2, dh = (main ? h * .52 : h * .34) * drum, dx = x + p * w, top = Y - (main ? 2 : 0) - dh;
      o += rect(dx - dw * .38, top, dw * .76, dh + 3, wall, 1) + slit(dx, top + dh * .25, Math.min(2, dw * .2), dh * .45)
        + R.onion({ x: dx, y: top, w: dw, fill: main ? dome : dome2 || dome, stars, stripes });
    });
    o += rect(L, Y, w, h, wall, 1.2) + each(3, (i) => path(T`M${L + i * w / 3} ${Y + .3}a${w / 6} ${w / 9} 0 0 1 ${w / 3} 0Z`, wall, 1.1));
    o += line(T`M${L} ${Y + 3}h${w}`, trim, 1) + each(3, (i) => slit(L + w / 6 + i * w / 3, Y + 5, 2.6, Math.max(4, h * .3))) + door(x, base, Math.min(7, w * .2));
    return o;
  };
  // campanile a piani: top onion | spire (guglia d'oro, Pietro e Paolo, Ammiragliato) | tent | ball
  R.belfry = ({ x = 30, base = 70, w = 12, h = 44, fill = 'snow', top = 'onion', dome = 'gold', tiers = 3, trim = 'stone-2', spire = 1 } = {}) => {
    let o = '', y = base, tw = w;
    const th = h / tiers;
    for (let i = 0; i < tiers; i++) {
      o += rect(x - tw / 2, y - th, tw, th, fill, 1.1) + line(T`M${x - tw / 2} ${y - th + 1.6}h${tw}`, trim, .9) + slit(x, y - th * .78, Math.min(3, tw * .3), th * .55, i ? 'navy' : 'wood-2');
      y -= th; tw *= .8;
    }
    if (top === 'onion') o += R.onion({ x, y, w: tw * 1.1, fill: dome });
    else if (top === 'spire') o += path(T`M${x - tw * .44} ${y}Q${x} ${y - 5} ${x + tw * .44} ${y}Z`, dome, 1) + path(T`M${x - 1.6} ${y - 3}L${x} ${y - 3 - h * .55 * spire}L${x + 1.6} ${y - 3}Z`, dome, .9) + circ(x, y - 3 - h * .55 * spire, .9, 'gold', .4);
    else if (top === 'tent') o += path(T`M${x - tw * .55} ${y}L${x} ${y - tw * 1.8}L${x + tw * .55} ${y}Z`, dome, 1.1) + R.onion({ x, y: y - tw * 1.7, w: 3, fill: 'gold' });
    else o += path(T`M${x - tw * .5} ${y}Q${x} ${y - tw * .9} ${x + tw * .5} ${y}Z`, dome, 1) + circ(x, y - tw * .55 - 1.6, 1.2, 'gold', .5);
    return o;
  };
  // chiesa a tenda (Kolomenskoe, Kargopol'): basamento con i kokošniki, ottagono e alta tenda a punta
  R.tentChurch = ({ x = 30, base = 70, w = 26, h = 56, fill = 'snow', roof = 'snow', dome = 'gold', wood = false } = {}) => {
    const bh = h * .3, oh = h * .16, L = x - w / 2;
    let o = rect(L, base - bh, w, bh, fill, 1.2) + (wood ? each(Math.floor(bh / 3), (i) => line(T`M${L} ${base - 2.4 - i * 3}h${w}`, 'wood-2', .6)) : '');
    o += each(3, (i) => path(T`M${L + 1 + i * (w - 2) / 3} ${base - bh}a${(w - 2) / 6} ${(w - 2) / 7} 0 0 1 ${(w - 2) / 3} 0Z`, fill, 1)) + door(x, base, w * .26);
    const ow = w * .62;
    o += rect(x - ow / 2, base - bh - oh - 2, ow, oh + 2, fill, 1.1) + slit(x, base - bh - oh, 2.6, oh * .6);
    const ty = base - bh - oh - 2, th = h - bh - oh - 8;
    o += path(T`M${x - ow * .55} ${ty}L${x} ${ty - th}L${x + ow * .55} ${ty}Z`, roof, 1.2) + line(T`M${x - ow * .28} ${ty}L${x} ${ty - th}M${x + ow * .28} ${ty}L${x} ${ty - th}`, wood ? 'wood-2' : 'stone-2', .8);
    return o + R.onion({ x, y: ty - th + 2, w: 5, fill: dome });
  };
  // chiesa di legno a molte cupole (Kiži): piani ottagonali di tronchi e cupolette d'argento di pioppo tremulo
  R.kizhi = ({ x = 30, base = 72, fill = 'wood', dome = 'grey', rows = [4, 3, 2], big = true, w = 34 } = {}) => {
    let o = '';
    const lv = rows.length + 1, step = 46 / lv;
    for (let i = 0; i < rows.length; i++) {
      const y = base - 12 - i * step, n = rows[i], span = w * (1 - i * .2);
      for (let j = 0; j < n; j++) { const dx = x - span / 2 + (n > 1 ? j * span / (n - 1) : span / 2); o += rect(dx - 1.6, y - 3, 3.2, 3.4, fill, .8) + R.onion({ x: dx, y: y - 3, w: 5.4, fill: dome, scale: 'grey-2', top: 'none' }); }
      const bw = w * (.86 - i * .18);
      o += rect(x - bw / 2, y, bw, step + 1, fill, 1.1) + each(3, (k) => line(T`M${x - bw / 2} ${y + 2 + k * step / 3}h${bw}`, 'wood-2', .6));
    }
    o += rect(x - w * .48, base - 12, w * .96, 12, fill, 1.2) + each(3, (k) => line(T`M${x - w * .48} ${base - 9 + k * 3}h${w * .96}`, 'wood-2', .6)) + door(x, base, 5);
    if (big) { const y = base - 12 - rows.length * step; o += rect(x - 2.4, y - 4, 4.8, 5, fill, .9) + R.onion({ x, y: y - 4, w: 9, fill: dome, scale: 'grey-2' }); }
    return o;
  };
  // torre di cremlino: corpo con merli a coda di rondine, piani che si stringono, top tent | onion | spire | flat
  R.ktower = ({ x = 30, base = 70, w = 12, h = 30, fill = 'brick', roof = 'green', top = 'tent', tiers = 1, clock = false, merlon = 'swallow' } = {}) => {
    const L = x - w / 2, Y = base - h;
    let o = rect(L, Y, w, h, fill, 1.2) + (merlon ? P.merlons(L - .6, Y, w + 1.2, 3, fill, merlon, .9) : '') + slit(x, Y + h * .35, Math.min(3, w * .24), h * .2);
    if (clock) o += circ(x, Y + h * .22, w * .26, 'snow', .9) + line(T`M${x} ${Y + h * .22}v${-w * .18}M${x} ${Y + h * .22}h${w * .14}`, 'ink', .8);
    let y = Y - (merlon ? 3.6 : 0), tw = w;
    for (let i = 0; i < tiers; i++) { tw *= .72; const th = tw * 1.15; o += rect(x - tw / 2, y - th, tw, th, fill, 1) + slit(x, y - th * .8, Math.min(2.2, tw * .3), th * .5); y -= th; }
    if (top === 'tent') o += path(T`M${x - tw * .62} ${y}L${x} ${y - tw * 2.1}L${x + tw * .62} ${y}Z`, roof, 1.1) + line(T`M${x} ${y - tw * 2.1}v-2.4`, 'gold-2', .9) + circ(x, y - tw * 2.1 - 3, 1.1, 'gold', .5);
    else if (top === 'onion') o += R.onion({ x, y, w: tw * 1.2, fill: roof, top: 'ball' });
    else if (top === 'spire') o += path(T`M${x - tw * .4} ${y}L${x} ${y - tw * 3}L${x + tw * .4} ${y}Z`, roof, 1);
    else if (top === 'cone') o += path(T`M${x - tw * .6} ${y}L${x} ${y - tw * 1.1}L${x + tw * .6} ${y}Z`, roof, 1.1);
    return o;
  };
  // tratto di mura con merli
  R.kwall = ({ x1 = 4, x2 = 56, y = 56, base = 70, fill = 'brick', merlon = 'swallow' } = {}) => rect(x1, y, x2 - x1, base - y, fill, 1.2)
    + (merlon ? P.merlons(x1, y, x2 - x1, Math.round((x2 - x1) / 6), fill, merlon, .9) : '') + line(T`M${x1} ${y + (base - y) * .55}h${x2 - x1}`, 'stone-2', .6);
  // cremlino: cupole dietro, mura, due torri laterali e una centrale; center tent | onion | spire | gate
  R.kremlin = ({ fill = 'brick', roof = 'green', dome = 'gold', domes = 1, church = true, center = 'tent', wall = '', side = 'tent', base = 70 } = {}) => {
    let o = church ? R.church({ x: 30, base: base - 10, w: 22, h: 12, dome, domes, wall: 'snow' }) : '';
    o += R.kwall({ x1: 6, x2: 54, y: base - 14, base, fill: wall || fill });
    o += R.ktower({ x: 9, base, w: 9, h: 22, fill, roof, top: side }) + R.ktower({ x: 51, base, w: 9, h: 22, fill, roof, top: side });
    o += center === 'gate' ? R.ktower({ x: 30, base, w: 11, h: 18, fill, roof, top: 'tent', tiers: 2 }) + door(30, base, 5, 'navy') : R.ktower({ x: 30, base, w: 10, h: 26, fill, roof, top: center, tiers: center === 'spire' ? 1 : 2 });
    return o;
  };
  // isba di tronchi: frontone intagliato, finestre con le cornici (nalichniki) e gli scuri
  R.isba = ({ x = 30, base = 70, w = 34, h = 18, fill = 'wood', roof = 'wood-2', trim = 'snow', shutter = 'blue', snow = false } = {}) => {
    const L = x - w / 2, Y = base - h, gh = h * .95;
    let o = path(T`M${L - 3} ${Y + 1}L${x} ${Y - gh}L${x + w / 2 + 3} ${Y + 1}Z`, roof, 1.2) + path(T`M${L + 2} ${Y}L${x} ${Y - gh * .74}L${x + w / 2 - 2} ${Y}Z`, fill, 1)
      + circ(x, Y - gh * .3, 2.2, 'sky', .9) + line(T`M${L - 1} ${Y}L${x} ${Y - gh * .9}L${x + w / 2 + 1} ${Y}`, trim, 1.2, ' stroke-dasharray="1.6 1"');
    if (snow) o += path(T`M${L - 3.4} ${Y + 1}L${x} ${Y - gh - .6}L${x + w / 2 + 3.4} ${Y + 1}L${x + w / 2 + 1} ${Y + 1}L${x} ${Y - gh + 3}L${L - 1} ${Y + 1}Z`, 'snow', .9);
    o += rect(L, Y, w, h, fill, 1.2) + each(Math.floor(h / 3), (i) => line(T`M${L} ${Y + 3 + i * 3}h${w}`, 'wood-2', .6));
    [x - w * .24, x + w * .24].forEach((wx) => { o += rect(wx - 3.2, Y + 4, 6.4, 7.6, 'sky', .9) + line(T`M${wx} ${Y + 4}v7.6M${wx - 3.2} ${Y + 7.4}h6.4`, trim, .8) + path(T`M${wx - 4.6} ${Y + 4.2}L${wx} ${Y + 1}L${wx + 4.6} ${Y + 4.2}Z`, trim, .8) + rect(wx - 5.8, Y + 4, 2.4, 7.6, shutter, .7) + rect(wx + 3.4, Y + 4, 2.4, 7.6, shutter, .7) + rect(wx - 4, Y + 11.6, 8, 1.6, trim, .7); });
    return o;
  };
  // moschea: minareti (1, 2, 4) dietro, sala con la cupola, mezzaluna in cima
  R.mosque = ({ x = 30, base = 70, w = 28, h = 16, fill = 'snow', dome = 'sky', minarets = 2, mh = 48, mfill = '', top = 'cone', domeH = .85 } = {}) => {
    const L = x - w / 2, Y = base - h;
    const ms = minarets === 4 ? [L - 3, L + 4, x + w / 2 - 4, x + w / 2 + 3] : minarets === 1 ? [x + w / 2 + 1] : [L - 1.5, x + w / 2 + 1.5];
    let o = '';
    ms.forEach((mx, i) => {
      const H = mh - (minarets === 4 && (i === 1 || i === 2) ? 8 : 0), f = mfill || fill;
      o += rect(mx - 2, base - H, 4, H, f, 1) + rect(mx - 3, base - H * .72, 6, 1.8, f, .8) + rect(mx - 2.8, base - H + 3, 5.6, 1.6, f, .8);
      o += top === 'onion' ? R.onion({ x: mx, y: base - H, w: 4.6, fill: dome, top: 'crescent' }) : path(T`M${mx - 2.4} ${base - H}L${mx} ${base - H - 8}L${mx + 2.4} ${base - H}Z`, dome, 1) + line(T`M${mx} ${base - H - 8}v-1.6`, 'gold-2', .8);
    });
    o += R.onion({ x, y: Y - 1, w: w * .62, fill: dome, h: domeH, top: 'crescent' }) + rect(x - w * .3, Y - 2, w * .6, 3, fill, 1);
    o += rect(L, Y, w, h, fill, 1.2) + each(4, (i) => slit(L + w * .14 + i * w * .24, Y + 4, 3, h * .45, 'sky')) + door(x, base, 6, 'sea-2');
    return o;
  };
  // datsan buddista: corpo a colonne rosse, tetti a più piani con le gronde all'insù, ganjir d'oro in cima
  R.datsan = ({ x = 30, base = 70, w = 38, fill = 'snow', roof = 'green', tiers = 2, cols = 'red', top = 'gold' } = {}) => {
    let o = '', y = base, bw = w;
    for (let i = 0; i < tiers; i++) {
      const bh = i ? 9 : 14;
      o += rect(x - bw * .4, y - bh, bw * .8, bh, fill, 1.1) + each(i ? 3 : 5, (k, n = i ? 3 : 5) => rect(x - bw * .36 + k * (bw * .72 - 2) / (n - 1), y - bh, 2, bh, cols, .6));
      y -= bh;
      o += path(T`M${x - bw / 2 - 2} ${y + 1}Q${x - bw / 2 + 2} ${y - 1} ${x - bw * .4} ${y - 4}H${x + bw * .4}Q${x + bw / 2 - 2} ${y - 1} ${x + bw / 2 + 2} ${y + 1}Z`, roof, 1.1);
      y -= 4; bw *= .66;
    }
    o += path(T`M${x - 2.4} ${y}Q${x} ${y - 4} ${x + 2.4} ${y}Z`, top, .9) + rect(x - .8, y - 9, 1.6, 6, top, .7) + circ(x, y - 10, 1.4, top, .6) + door(x, base, 6, 'red-2');
    return o;
  };
  // jurta (Tuva, Kalmykia, Altaj): pareti a traliccio, tetto a cupola bassa, fascia decorata
  R.yurt = ({ x = 30, base = 70, w = 40, h = 16, fill = 'snow', band = 'red', roof = '' } = {}) => {
    const L = x - w / 2;
    return path(T`M${L} ${base - h}C${L + 4} ${base - h - 14} ${x + w / 2 - 4} ${base - h - 14} ${x + w / 2} ${base - h}Z`, roof || fill, 1.2) + rect(x - 3, base - h - 12.6, 6, 2.4, 'wood', .8)
      + rect(L, base - h, w, h, fill, 1.2) + rect(L, base - h, w, 3, band, .8) + each(Math.floor(w / 6), (i) => path(T`M${L + 2 + i * 6} ${base - h + 3}l2 2.4 2 -2.4`, band, 0))
      + rect(x - 4, base - 11, 8, 11, 'red', 1) + line(T`M${x - 4} ${base - 6}h8`, 'gold', .8) + line(T`M${L + 3} ${base - h - 3}Q${x} ${base - h - 9} ${x + w / 2 - 3} ${base - h - 3}`, band, 1);
  };
  // čum dei popoli del Nord (Nenec, Chanty, Evenki, Čukči): tenda conica di pelli con i pali incrociati in cima
  R.chum = ({ x = 30, base = 70, w = 36, h = 44, fill = 'tan', poles = 'wood-2', smoke = true, snow = true } = {}) => {
    let o = smoke ? P.steam(x, base - h - 6) : '';
    o += line(T`M${x - 6} ${base - h - 6}L${x + 3} ${base - h + 6}M${x + 6} ${base - h - 6}L${x - 3} ${base - h + 6}M${x} ${base - h - 7}V${base - h + 4}`, poles, 1.4);
    o += path(T`M${x - w / 2} ${base}L${x - 3} ${base - h}H${x + 3}L${x + w / 2} ${base}Z`, fill, 1.2) + each(3, (i) => line(T`M${x - w * (.18 + i * .1)} ${base - h * (.66 - i * .2)}h${w * (.36 + i * .2)}`, 'wood-2', .7, ' stroke-dasharray="2 1.4"'));
    o += path(T`M${x - 5} ${base}L${x} ${base - 14}L${x + 5} ${base}Z`, 'wood-2', 1);
    return o + (snow ? P.ground(base, 'snow') : '');
  };
  // grattacielo staliniano (MGU, "Sette sorelle"): ali a gradoni, torre centrale a piani e guglia
  R.stalin = ({ x = 30, base = 70, w = 44, h = 58, fill = 'stone', spire = 'gold' } = {}) => {
    const L = x - w / 2;
    let o = rect(L, base - h * .3, w, h * .3, fill, 1.2) + rect(L + w * .14, base - h * .42, w * .72, h * .12, fill, 1.1) + windows(L + 2, base - h * .26, w - 4, h * .2, 7, 2);
    o += rect(x - w * .18, base - h * .68, w * .36, h * .3, fill, 1.1) + rect(x - w * .12, base - h * .82, w * .24, h * .14, fill, 1) + windows(x - w * .15, base - h * .64, w * .3, h * .2, 3, 3, { ww: 2, wh: 3 });
    o += path(T`M${x - w * .09} ${base - h * .82}L${x} ${base - h * .9}L${x + w * .09} ${base - h * .82}Z`, fill, 1) + line(T`M${x} ${base - h * .9}V${base - h - 2}`, spire, 1.6) + circ(x, base - h - 2.4, 1.2, spire, .6);
    return o;
    function windows(x0, y0, ww, hh, c, r, o2) { return P.windows(x0, y0, ww, hh, c, r, Object.assign({ ww: 2.2, wh: 3, fill: 'navy' }, o2)); }
  };
  // torre della televisione (Ostankino): fusto affusolato con la "ciambella" panoramica e l'antenna
  R.tvtower = ({ x = 30, base = 72, h = 66, fill = 'snow', band = 'red' } = {}) => path(T`M${x - 8} ${base}L${x - 2} ${base - h * .62}H${x + 2}L${x + 8} ${base}Z`, fill, 1.2)
    + path(T`M${x - 8} ${base}l3 -8h2l-1 8M${x + 8} ${base}l-3 -8h-2l1 8`, fill, 1) + rect(x - 5, base - h * .64, 10, 4, 'grey-2', 1, 1.6) + rect(x - 1.2, base - h * .84, 2.4, h * .2, fill, 1)
    + line(T`M${x} ${base - h * .84}V${base - h}`, band, 1.6) + line(T`M${x} ${base - h * .92}v2`, 'snow', 1.6) + line(T`M${x - 4} ${base - h * .3}h8`, band, 1);
  // monumento su piedistallo: kind person | rider (cavaliere) | raised (braccio alzato) | sword (statua con la spada) | bust
  R.statue = ({ x = 30, base = 72, fill = 'copper', ped = 'stone', kind = 'person', k = 1, rock = false } = {}) => {
    let o = rock ? path(T`M${x - 18} ${base}L${x - 14} ${base - 8}L${x + 6} ${base - 12}L${x + 18} ${base - 6}L${x + 19} ${base}Z`, ped, 1.2) : rect(x - 10, base - 12, 20, 12, ped, 1.2) + rect(x - 12, base - 3, 24, 3, ped, 1);
    const top = base - (rock ? 10 : 12);
    const S = (inner) => g(inner, `translate(${x} ${top}) scale(${k})`);
    if (kind === 'rider') o += S(path('M-12 0L-10 -8C-14 -14 -12 -22 -6 -22L-2 -20L4 -20C8 -20 10 -24 12 -28L16 -26C14 -22 12 -16 8 -12L10 0H6L4 -10H-4L-6 0Z', fill, 1.1) + path('M-2 -22L-4 -32C-4 -35 0 -36 1 -33L2 -22Z', fill, 1) + circ(-1, -37, 2.6, fill, 1) + line('M1 -30L8 -36', fill, 1.6));
    else if (kind === 'sword') o += S(path('M-6 0L-4 -22L-10 -30L-8 -32L-2 -26L2 -26L6 -40L9 -39L5 -24L6 0Z', fill, 1.1) + circ(0, -30, 3, fill, 1) + line('M7 -40L12 -54', 'grey', 1.6) + path('M-4 -22C-14 -18 -16 -10 -18 -4L-10 -14Z', fill, 1));
    else if (kind === 'bust') o += S(path('M-9 0C-9 -8 -5 -11 0 -11C5 -11 9 -8 9 0Z', fill, 1.1) + circ(0, -16, 6, fill, 1.1));
    else o += S(path('M-5 0L-4 -16C-6 -18 -6 -22 -4 -24H4C6 -22 6 -18 4 -16L5 0Z', fill, 1.1) + circ(0, -27.6, 3.4, fill, 1) + (kind === 'raised' ? line('M4 -22L10 -34', fill, 2.4) : line('M-4 -22L-7 -12M4 -22L7 -12', fill, 2)));
    return o;
  };
  // arco di trionfo / porta di città
  R.gate = ({ x = 30, base = 70, w = 34, h = 32, fill = 'snow', trim = 'gold', top = 'flat' } = {}) => {
    const L = x - w / 2;
    let o = rect(L, base - h, w, h, fill, 1.2) + path(T`M${x - w * .22} ${base}V${base - h * .5}a${w * .22} ${w * .22} 0 0 1 ${w * .44} 0V${base}Z`, 'sky', 1) + rect(L - 1.4, base - h - 3, w + 2.8, 3, fill, 1);
    o += each(2, (i) => P.column(L + 3 + i * (w - 6), base, h - 2, 2.6, fill)) + line(T`M${L} ${base - h + 4}h${w}`, trim, 1);
    if (top === 'quadriga') o += path(T`M${x - 8} ${base - h - 3}l2 -6 4 -2 2 4 2 -5 3 2 1 7Z`, 'copper', 1);
    else if (top === 'dome') o += R.onion({ x, y: base - h - 3, w: 8, fill: trim });
    return o;
  };
  // faro (anche stretto e a strisce): riusa P.lighthouse; qui l'obelisco e la colonna celebrativa
  R.obelisk = ({ x = 30, base = 72, h = 56, w = 8, fill = 'stone', top = 'gold' } = {}) => rect(x - w, base - 6, w * 2, 6, fill, 1.2)
    + path(T`M${x - w / 2} ${base - 6}L${x - w * .3} ${base - h}H${x + w * .3}L${x + w / 2} ${base - 6}Z`, fill, 1.2) + path(T`M${x - w * .3} ${base - h}L${x} ${base - h - 5}L${x + w * .3} ${base - h}Z`, top, 1);
  // mulino a vento di legno (Russia del Nord)
  R.windmill = ({ x = 30, base = 70, fill = 'wood', sails = 'cream' } = {}) => path(T`M${x - 9} ${base}L${x - 6} ${base - 26}H${x + 6}L${x + 9} ${base}Z`, fill, 1.2)
    + path(T`M${x - 8} ${base - 26}L${x} ${base - 34}L${x + 8} ${base - 26}Z`, 'wood-2', 1.1) + each(4, (i) => g(path('M0 0L-3 -22H3Z', sails, 1) + line('M0 -3V-21M-2 -10h4M-2.4 -16h4.8', 'wood-2', .6), `translate(${x} ${base - 28}) rotate(${i * 90 + 20})`))
    + circ(x, base - 28, 1.6, 'wood-2', .8) + door(x, base, 4);

  /* ---------- trasporti ---------- */
  // nave: cruiser (incrociatore a tre fumaioli, Aurora) | ice (rompighiaccio) | sail (veliero a tre alberi) | steamer (battello a ruote) | barge
  R.ship = ({ x = 30, y = 58, w = 50, kind = 'cruiser', fill = 'grey', deck = 'snow', sails = 'snow' } = {}) => {
    const L = x - w / 2;
    let o = '';
    if (kind === 'sail') {
      o += each(3, (i) => { const mx = L + w * (.26 + i * .24), mh = 34 - Math.abs(i - 1) * 4; return line(T`M${mx} ${y - 2}V${y - mh}`, 'wood-2', 1.2) + path(T`M${mx - 7} ${y - mh + 3}Q${mx} ${y - mh + 1} ${mx + 7} ${y - mh + 3}L${mx + 8} ${y - mh + 12}Q${mx} ${y - mh + 10} ${mx - 8} ${y - mh + 12}Z`, sails, .9) + path(T`M${mx - 8} ${y - mh + 14}Q${mx} ${y - mh + 12} ${mx + 8} ${y - mh + 14}L${mx + 9} ${y - mh + 24}Q${mx} ${y - mh + 22} ${mx - 9} ${y - mh + 24}Z`, sails, .9); });
      o += path(T`M${L} ${y - 4}H${x + w / 2}L${x + w * .4} ${y + 4}H${L + w * .08}Z`, fill, 1.2) + line(T`M${L + 3} ${y - 1}h${w - 8}`, 'snow', 1, ' stroke-dasharray="2 2"') + line(T`M${x + w / 2} ${y - 4}l6 -6`, 'wood-2', 1);
      return o;
    }
    if (kind === 'cruiser') o += each(3, (i) => rect(x - 10 + i * 7, y - 20, 4, 12, deck, 1)) + line(T`M${L + 8} ${y - 6}V${y - 30}M${x + w / 2 - 8} ${y - 6}V${y - 28}`, 'ink', 1) + rect(x - 14, y - 9, 28, 4, deck, 1);
    if (kind === 'ice') o += rect(x - 12, y - 18, 20, 10, deck, 1.1) + rect(x - 8, y - 23, 12, 5, deck, 1) + windows3(x - 10, y - 15) + line(T`M${x + 2} ${y - 23}v-5`, 'ink', 1);
    if (kind === 'steamer') o += rect(L + 6, y - 14, w - 14, 7, deck, 1.1) + rect(L + 10, y - 19, w - 22, 5, deck, 1) + rect(x - 2, y - 27, 4, 8, 'red', 1) + circ(x, y - 5, 7, 'red', 1) + each(4, (i) => line(T`M${x} ${y - 5}l${6 * Math.cos(i * .8)} ${6 * Math.sin(i * .8)}`, 'ink', .7));
    if (kind === 'barge') o += rect(x - 4, y - 14, 14, 7, deck, 1);
    o += path(T`M${L} ${y - 8}H${x + w / 2 + 2}L${x + w * .38} ${y + 3}H${L + w * .06}Z`, fill, 1.2) + line(T`M${L + 3} ${y - 3}h${w - 6}`, kind === 'ice' ? 'snow' : 'red', 1.2);
    return o;
    function windows3(x0, y0) { return each(4, (i) => rect(x0 + 1.4 + i * 4.4, y0, 2.4, 2.4, 'navy', 0)); }
  };
  // treno: locomotiva a vapore col vagone (Transiberiana) o tram/funicolare
  R.train = ({ x = 30, y = 60, fill = 'green', fill2 = 'red', smoke = true } = {}) => (smoke ? P.cloud(x - 10, y - 30, .8, 'smoke') : '')
    + rect(x - 22, y - 16, 22, 12, fill, 1.2) + rect(x - 4, y - 22, 12, 18, fill2, 1.1) + rect(x - 1, y - 19, 6, 5, 'sky', .8) + rect(x - 19, y - 24, 4, 8, 'black', 1)
    + path(T`M${x - 22} ${y - 4}l-4 4h4Z`, 'grey-2', .8) + rect(x + 10, y - 18, 14, 14, fill, 1.1) + rect(x + 12, y - 15, 4, 4, 'sky', .7) + rect(x + 18, y - 15, 4, 4, 'sky', .7)
    + [x - 17, x - 8, x + 3, x + 13, x + 21].map((wx) => circ(wx, y - 2, 3, 'black', 1) + circ(wx, y - 2, 1, 'grey', 0)).join('') + line(T`M${x - 28} ${y + 1.6}h56`, 'grey-2', 1.2);
  // razzo (cosmodromo Vostočnyj, Ciolkovskij): corpo, booster laterali, fiamma
  R.rocket = ({ x = 30, base = 70, h = 56, fill = 'snow', trim = 'red', flame = true } = {}) => {
    const Y = base - h;
    return (flame ? path(T`M${x - 4} ${base - 8}Q${x} ${base + 6} ${x + 4} ${base - 8}Z`, 'orange', .9) + path(T`M${x - 2} ${base - 8}Q${x} ${base + 1} ${x + 2} ${base - 8}Z`, 'yellow', 0) : '')
      + path(T`M${x - 10} ${base - 8}L${x - 7} ${base - 34}L${x - 4.4} ${base - 30}V${base - 8}ZM${x + 10} ${base - 8}L${x + 7} ${base - 34}L${x + 4.4} ${base - 30}V${base - 8}Z`, fill, 1)
      + path(T`M${x - 4.6} ${base - 8}V${Y + 12}Q${x} ${Y - 2} ${x + 4.6} ${Y + 12}V${base - 8}Z`, fill, 1.2) + line(T`M${x - 4.6} ${Y + 18}h9.2M${x - 4.6} ${base - 22}h9.2`, trim, 1.4) + circ(x, Y + 24, 1.8, 'sky', .8);
  };
  // ponte levatoio (San Pietroburgo): campate alzate, lampioni, Neva
  R.drawbridge = ({ y = 54, open = true, fill = 'grey-2', water = 'sea-2' } = {}) => P.sea({ y: y + 4, fill: water, foam: false })
    + rect(4, y - 2, 14, 8, fill, 1.1) + rect(42, y - 2, 14, 8, fill, 1.1) + (open ? path(T`M18 ${y - 2}L27 ${y - 22}L29 ${y - 21}L20 ${y}Z`, fill, 1.1) + path(T`M42 ${y - 2}L33 ${y - 22}L31 ${y - 21}L40 ${y}Z`, fill, 1.1) : rect(18, y - 2, 24, 3, fill, 1))
    + [8, 52].map((lx) => line(T`M${lx} ${y - 2}v-10`, 'black', 1) + circ(lx, y - 13, 1.6, 'yellow', .7)).join('') + P.arches(4, y + 1, 14, 5, 1, { fill, sw: 0 }) + P.arches(42, y + 1, 14, 5, 1, { fill, sw: 0 });
  // ponte strallato (Vladivostok: ponte Russkij e ponte d'Oro): piloni ad A e stralli a ventaglio
  R.cablebridge = ({ y = 54, fill = 'snow', pylon = 'grey', water = 'sea' } = {}) => P.sea({ y: y + 6, fill: water, foam: false })
    + [16, 44].map((px) => path(T`M${px - 5} ${y + 8}L${px} ${y - 30}L${px + 5} ${y + 8}H${px + 3}L${px} ${y - 22}L${px - 3} ${y + 8}Z`, pylon, 1.1) + each(4, (i) => line(T`M${px} ${y - 26 + i * 3}L${px - 12 + i * 2.4} ${y}M${px} ${y - 26 + i * 3}L${px + 12 - i * 2.4} ${y}`, 'grey-2', .6))).join('')
    + rect(2, y, 56, 3, fill, 1);

  /* ---------- paesaggi ---------- */
  // betulla: tronco bianco con i segni neri, chioma a ciuffi
  R.birch = ({ x = 30, base = 70, h = 46, leaf = 'leaf', lean = 0 } = {}) => {
    const top = base - h;
    let o = path(T`M${x - 2} ${base}Q${x - 1 + lean} ${base - h * .5} ${x - .6 + lean} ${top + 6}H${x + .6 + lean}Q${x + 1 + lean} ${base - h * .5} ${x + 2} ${base}Z`, 'snow', 1.1) + each(5, (i) => line(T`M${x - 1.2 + lean * (i / 6)} ${base - 5 - i * h * .14}h1.8`, 'ink', 1.2));
    [[0, 0, 9], [-7, 7, 7], [7, 6, 7], [-4, 16, 6], [5, 15, 6]].forEach(([dx, dy, r]) => { o += ell(x + lean + dx, top + 6 + dy, r, r * .8, leaf, 1); });
    return o;
  };
  // taiga: fila di abeti di altezze diverse
  R.taiga = ({ y = 70, n = 5, h = 26, x1 = 4, x2 = 56, fill = 'cypress', snow = false } = {}) => each(n, (i) => {
    const x = x1 + 4 + i * (x2 - x1 - 8) / Math.max(1, n - 1), hh = h * (.7 + ((i * 37) % 10) / 30);
    return P.tree({ x, base: y, h: hh, kind: 'fir', fill }) + (snow ? path(T`M${x} ${y - hh}l${hh * .14} ${hh * .3}h${-hh * .28}Z`, 'snow', .6) : '');
  });
  // cielo notturno (riquadro scuro arrotondato con le stelle)
  R.night = ({ y1 = 6, y2 = 70, fill = 'night', stars = 6 } = {}) => rect(4, y1, 52, y2 - y1, fill, 1.2, 6) + each(stars, (i) => sparkle(9 + ((i * 23) % 42), y1 + 5 + ((i * 17) % 24), 1.4, 'yellow'));
  // aurora boreale: nastri ondulati sul cielo notturno
  R.aurora = ({ c1 = 'aurora', c2 = 'lagoon', c3 = 'purple', y = 18 } = {}) => R.night({ y1: 6, y2: 70, stars: 7 })
    + [[c1, 0, 3.4], [c2, 8, 2.4], [c3, 15, 1.8]].map(([c, dy, w]) => line(T`M6 ${y + 10 + dy}C16 ${y - 4 + dy} 26 ${y + 18 + dy} 36 ${y + 4 + dy}S50 ${y + 2 + dy} 54 ${y + 10 + dy}`, c, w + 2.4, ' stroke-opacity=".75"')).join('');
  // geyser: getto d'acqua e vapore da una pozza fumante
  R.geyser = ({ x = 30, base = 68, h = 44, ground = 'rock' } = {}) => P.cloud(x - 2, base - h - 2, 1.3, 'smoke') + P.cloud(x + 8, base - h + 6, 1, 'smoke')
    + path(T`M${x - 3} ${base - 4}C${x - 5} ${base - h * .5} ${x - 4} ${base - h * .8} ${x} ${base - h}C${x + 4} ${base - h * .8} ${x + 5} ${base - h * .5} ${x + 3} ${base - 4}Z`, 'ice', 1.1)
    + line(T`M${x - 1} ${base - 8}V${base - h * .7}M${x + 1.4} ${base - 10}V${base - h * .5}`, 'sky', .9) + dots([[x - 7, base - h * .5], [x + 8, base - h * .6], [x - 9, base - h * .3]], 1.2, 'sky')
    + path(T`M6 ${base + 4}C10 ${base - 4} 20 ${base - 3} ${x - 6} ${base - 3}H${x + 6}C40 ${base - 3} 50 ${base - 4} 54 ${base + 4}Z`, ground, 1.1) + ell(x, base - 2, 9, 2.4, 'lagoon', .9);
  // fiume a meandri dall'alto verso il basso
  R.river = ({ fill = 'sea', w = 7, bank = 'grass' } = {}) => rect(4, 8, 52, 64, bank, 1.2, 6) + line('M22 8C40 22 12 34 30 46S36 64 30 72', 'ink', w + 2.4) + line('M22 8C40 22 12 34 30 46S36 64 30 72', fill, w);
  // pilastri di roccia (Manpupuner, Stolby, Lena): [[x, larghezza, altezza], …]
  R.pillars = ({ cols = [[14, 9, 40], [27, 8, 50], [40, 10, 44], [50, 6, 30]], base = 70, fill = 'rock', ground = 'grass' } = {}) =>
    cols.map(([x, w, h]) => path(T`M${x - w / 2} ${base}L${x - w * .42} ${base - h * .6}Q${x - w * .6} ${base - h * .9} ${x - w * .1} ${base - h}Q${x + w * .5} ${base - h * .95} ${x + w * .4} ${base - h * .55}L${x + w / 2} ${base}Z`, fill, 1.2) + line(T`M${x - w * .1} ${base - h * .8}v${h * .2}`, 'stone-2', .8)).join('') + P.ground(base, ground);
  // cascata tra le rocce
  R.waterfall = ({ x = 30, y = 20, h = 42, w = 12, rock = 'rock' } = {}) => path(T`M4 ${y}H${x - w / 2}V${y + h}H4ZM${x + w / 2} ${y}H56V${y + h}H${x + w / 2}Z`, rock, 1.2)
    + rect(x - w / 2, y, w, h, 'sky', 1) + each(3, (i) => line(T`M${x - w / 2 + 2.4 + i * (w - 4.8) / 2} ${y + 2}v${h - 6}`, 'snow', 1)) + ell(x, y + h + 4, w * 1.6, 5, 'sea', 1) + P.waves(y + h + 4, x - w, x + w, 'snow', .9);
  // steppa con le stipe (lino delle fate)
  R.steppe = ({ y = 62, fill = 'sand', grass = 'olive' } = {}) => path(T`M4 ${y}Q30 ${y - 4} 56 ${y}V72H4Z`, fill, 1.1) + each(6, (i) => line(T`M${8 + i * 8} ${y + 4}q-3 -8 -6 -11M${8 + i * 8} ${y + 4}q1 -8 4 -12`, grass, .9));
  // dune di sabbia
  R.dunes = ({ y = 54, fill = 'sand', fill2 = 'crust' } = {}) => path(T`M4 ${y + 8}C14 ${y - 8} 26 ${y - 10} 36 ${y + 2}C42 ${y - 4} 50 ${y - 2} 56 ${y + 6}V72H4Z`, fill, 1.2) + line(T`M12 ${y + 4}q8 -8 16 -4M38 ${y + 8}q6 -6 12 -3`, fill2, 1);
  // tundra: muschi, laghetti, eriofori
  R.tundra = ({ y = 58, fill = 'olive' } = {}) => path(T`M4 ${y}Q30 ${y - 3} 56 ${y}V72H4Z`, fill, 1.2) + ell(20, y + 7, 9, 2.4, 'lagoon', .9) + ell(42, y + 10, 6, 1.8, 'lagoon', .9)
    + each(5, (i) => line(T`M${10 + i * 10} ${y + 2}v-5`, 'green-2', .8) + circ(10 + i * 10, y - 4, 1.4, 'snow', .5)) + dots([[30, y + 4], [36, y + 6], [8, y + 9], [50, y + 4]], 1, 'red');
  // banchisa / iceberg
  R.ice = ({ x = 30, y = 56, w = 30, h = 20, fill = 'ice' } = {}) => path(T`M${x - w / 2} ${y}L${x - w * .3} ${y - h}L${x - w * .05} ${y - h * .7}L${x + w * .14} ${y - h * 1.1}L${x + w / 2} ${y}Z`, fill, 1.2) + line(T`M${x - w * .2} ${y - h * .5}l3 3M${x + w * .1} ${y - h * .6}l2 4`, 'sky', .8);
  // fiocco di neve
  R.flake = (x, y, s = 6, c = 'sky') => each(3, (i) => g(line(T`M${x - s} ${y}h${s * 2}M${x - s * .7} ${y - s * .3}l${s * .3} ${s * .3}-${s * .3} ${s * .3}M${x + s * .7} ${y - s * .3}l${-s * .3} ${s * .3} ${s * .3} ${s * .3}`, c, 1.1), `rotate(${i * 60} ${x} ${y})`));
  // monti a più cime (Urali, Altaj, Caucaso): cime [[x, y], …] tra due basi
  R.range = ({ peaks = [[16, 30], [32, 18], [46, 28]], base = 66, fill = 'mount', snow = 32 } = {}) => {
    const pts = [[4, base]];
    peaks.forEach(([x, y], i) => { pts.push([x, y]); if (i < peaks.length - 1) pts.push([(x + peaks[i + 1][0]) / 2, Math.max(y, peaks[i + 1][1]) + 12]); });
    pts.push([56, base]);
    return P.mountain({ pts, fill, snow });
  };

  /* ---------- oggetti e strumenti ---------- */
  // samovar con la teiera in cima (Tula)
  R.samovar = ({ x = 30, base = 72, fill = 'gold', pot = 'red', k = 1 } = {}) => g(path('M-12 0H12L9 -4H-9Z', fill, 1.1) + rect(-2.6, -10, 5.2, 6, fill, 1) + path('M-14 -10C-18 -26 -12 -36 0 -36C12 -36 18 -26 14 -10Z', fill, 1.3)
    + line('M-15 -26C-22 -26 -22 -18 -16 -16M15 -26C22 -26 22 -18 16 -16', 'gold-2', 1.6) + path('M14 -18h6v3h-2v2h-2v-2h-2Z', 'gold-2', .8) + rect(-6, -40, 12, 4, fill, 1)
    + path('M-8 -40C-10 -48 10 -48 8 -40Z', pot, 1.1) + path('M8 -44l5 -2v2Z', pot, .8) + circ(0, -49, 1.6, pot, .7) + each(3, (i) => line(`M${-8 + i * 8} -32v16`, 'gold-2', .7)) + face(0, -24, .9), `translate(${x} ${base}) scale(${k})`);
  // matrioska: fill veste, scarf fazzoletto, apron grembiule col fiore; kids = bamboline più piccole accanto
  R.matryoshka = ({ x = 30, base = 72, k = 1, fill = 'red', scarf = 'yellow', apron = 'snow', flower = 'red', kids = 0 } = {}) => {
    const doll = (dx, s, f) => g(path('M-12 0C-16 -10 -14 -20 -9 -24C-14 -30 -12 -42 0 -42C12 -42 14 -30 9 -24C14 -20 16 -10 12 0Z', f, 1.3) + path('M-9 -24C-14 -30 -12 -42 0 -42C12 -42 14 -30 9 -24Z', scarf, 1.1)
      + circ(0, -31, 7.4, 'skin', 1) + path('M-7 -33C-6 -38 6 -38 7 -33C4 -35 -4 -35 -7 -33Z', 'hair', .7) + face(0, -30.4, .62) + ell(0, -11, 7.4, 9, apron, 1)
      + P.flower({ x: 0, y: -12, r: 4, petals: 5, fill: flower, center: 'yellow', w: .6 }) + P.leaf({ x: 2, y: -6, len: 4.6, rot: 30 }) + P.leaf({ x: -2, y: -6, len: 4.6, rot: 150 }), `translate(${dx} ${base}) scale(${s})`);
    return (kids ? doll(x + 16 * k, .55 * k, 'blue') + (kids > 1 ? doll(x + 25 * k, .38 * k, 'green') : '') : '') + doll(x, k, fill);
  };
  // balalajka: cassa triangolare, manico, tre corde
  R.balalaika = ({ x = 30, y = 60, rot = -18, fill = 'wood', top = 'honey' } = {}) => g(path('M-14 0L0 -22L14 0Q0 4 -14 0Z', fill, 1.2) + path('M-10 -2L0 -18L10 -2Z', top, .8) + circ(0, -7, 2.6, 'wood-2', .8)
    + rect(-1.6, -50, 3.2, 30, 'wood-2', 1) + path('M-2.6 -50h5.2l1 -5h-7.2Z', 'wood-2', 1) + line('M-1 -50V-2M0 -50V-2M1 -50V-2', 'snow', .4), `translate(${x} ${y}) rotate(${rot})`);
  // armonica (garmon' di Tula, bajan): due casse e il mantice
  R.garmon = ({ x = 30, y = 42, fill = 'red', bellows = 'snow', k = 1 } = {}) => g(rect(-22, -10, 9, 20, fill, 1.2, 2) + rect(13, -10, 9, 20, fill, 1.2, 2) + path('M-13 -9L-9 -11L-5 -9L-1 -11L3 -9L7 -11L11 -9L13 -9V9L11 9L7 11L3 9L-1 11L-5 9L-9 11L-13 9Z', bellows, 1.1)
    + each(5, (i) => line(`M${-9 + i * 4} -10v20`, 'red-2', .7)) + dots([[-19, -6], [-16, -6], [-19, -2], [-16, -2], [-19, 2], [-16, 2]], .9, 'gold') + dots([[17, -5], [17, 0], [17, 5]], 1.2, 'snow'), `translate(${x} ${y}) scale(${k})`);
  // gusli (salterio a ala) e kantele
  R.gusli = ({ x = 30, y = 46, fill = 'wood', paint = 'red' } = {}) => g(path('M-22 6L-20 -6L18 -12L22 0L18 10Z', fill, 1.2) + each(6, (i) => line(`M${-18} ${-4 + i * 1.8}L${18} ${-8 + i * 3}`, 'snow', .5)) + circ(-10, 4, 2.6, 'wood-2', .7) + line('M-20 -6L18 -12', paint, 1.6), `translate(${x} ${y})`);
  // khomus / vargan (scacciapensieri jacuto)
  R.khomus = ({ x = 30, y = 40, fill = 'grey' } = {}) => g(path('M0 -16C-10 -16 -12 -4 -6 2L-3 22H3L6 2C12 -4 10 -16 0 -16ZM0 -11C-5 -11 -6 -5 -3 -1H3C6 -5 5 -11 0 -11Z', fill, 1.2) + line('M0 -6V26', 'gold', 1.2) + path('M-1.6 26h3.2l-1.6 4Z', 'red', .6), `translate(${x} ${y})`);
  // flauto lungo (kuraj baschiro, svirel')
  R.flute = ({ x = 30, y = 40, rot = 30, fill = 'olive', holes = 4 } = {}) => g(rect(-2, -26, 4, 52, fill, 1.2, 2) + each(holes, (i) => circ(0, -12 + i * 6, 1, 'ink', 0)) + line('M-2 -18h4M-2 18h4', 'wood-2', .8), `translate(${x} ${y}) rotate(${rot})`);
  // tamburo dello sciamano con il battente (Jacuzia, Tuva, Buriazia, popoli del Nord)
  R.drum = ({ x = 30, y = 40, fill = 'cream', rim = 'wood', sign = 'red' } = {}) => ell(x, y, 19, 21, rim, 1.3) + ell(x, y, 16, 18, fill, 1) + line(T`M${x - 4.4} ${y - 4}a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0 -8.8 0`, sign, 1)
    + line(T`M${x - 10} ${y + 6}h20M${x} ${y + 1}v12M${x - 6} ${y + 12}l3 -6M${x + 6} ${y + 12}l-3 -6`, sign, 1.2) + dots([[x - 9, y - 10], [x + 9, y - 10]], 1.1, sign) + line(T`M${x + 14} ${y + 16}l10 10`, 'wood-2', 2.2) + ell(x + 25, y + 27, 3, 2, 'tan', .8);
  // campana (Valdaj, Rostov), anche con la decorazione
  R.bell = ({ x = 30, y = 20, w = 30, fill = 'gold', crack = false } = {}) => path(T`M${x - 3} ${y}h6v4h-6Z`, fill, 1) + path(T`M${x - w * .3} ${y + 4}C${x - w * .34} ${y + 20} ${x - w / 2} ${y + 30} ${x - w / 2 - 2} ${y + 38}H${x + w / 2 + 2}C${x + w / 2} ${y + 30} ${x + w * .34} ${y + 20} ${x + w * .3} ${y + 4}Z`, fill, 1.3)
    + line(T`M${x - w * .4} ${y + 30}h${w * .8}M${x - w * .45} ${y + 34}h${w * .9}`, 'gold-2', 1) + circ(x, y + 41, 3, 'gold-2', 1) + (crack ? path(T`M${x + w * .2} ${y + 38}l2 -8 -3 -3 3 -4 1 -2 6 17Z`, 'paper', 1) : '') + line(T`M${x - w * .2} ${y + 10}q-2 10 -4 18`, 'shine', 1.2);

  /* ---------- registrazione di una regione russa ----------
   * R.region('ru-tatarstan', [[id, () => svg, inglese, italiano, russo], …], deck = 'russian')
   * L'ordine conta per il Mahjong (4 venti, 3 draghi, 4 fiori, 4 stagioni); label(id, lingua) dà l'italiano per 'it',
   * il russo per 'ru' e l'inglese per le altre lingue. */
  R.region = (id, list, deck = 'russian') => {
    const icons = {}, names = {};
    list.forEach(([k, fn, en, it, ru]) => { icons[k] = fn; names[k] = [en, it, ru]; });
    const t = P.region({ id, name: 'th_ru_' + id.slice(3).replace(/-/g, '_'), deck, icons, names });
    const lang = () => (HH.i18n && HH.i18n.code) || 'en';
    t.label = (k, code = lang()) => (names[k] ? names[k][code === 'it' ? 1 : code === 'ru' ? 2 : 0] : '');
    return t;
  };
  P.ru = R;
})(typeof globalThis !== 'undefined' ? globalThis : window);
