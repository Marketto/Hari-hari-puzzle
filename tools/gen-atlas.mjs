// Genera i dati di Hari Atlas (src/games/atlas-*.js): paesi, nomi in 43 lingue, capitali, mappa politica, bandiere.
// Strumento di sviluppo: i pacchetti NON sono dipendenze del progetto. Prima:
//   mkdir -p /tmp/geo && cd /tmp/geo && npm pack world-atlas world-countries flag-icons (poi estrai i .tgz) \
//     && npm i svgo topojson-client topojson-simplify d3-geo   (+ Playwright con Chromium per confrontare le bandiere)
//   + /tmp/geo/pick.json e /tmp/geo/caplabels.json dalle query Wikidata (vedi docs/games/atlas.md)
// poi: GEO_SRC=/tmp/geo node tools/gen-atlas.mjs            (tutto)
//      GEO_SRC=/tmp/geo node tools/gen-atlas.mjs --flags    (solo le bandiere: servono flag-icons, svgo e Playwright)
// Fonti e licenze: Natural Earth (pubblico dominio, via world-atlas ISC), mledoze/countries (ODbL),
// flag-icons (MIT), Wikidata (CC0), nomi dei paesi da CLDR (Unicode License) tramite Intl di Node.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.GEO_SRC || '/tmp/geo';
const req = createRequire(path.join(SRC, 'x.js'));
const ONLY_FLAGS = process.argv.includes('--flags');
const { optimize } = req('svgo');
const find = (pre) => path.join(SRC, fs.readdirSync(SRC).find((d) => d.startsWith(pre) && !d.endsWith('.tgz')), 'package');

// lingue dell'app (righe di src/i18n/locales.js) e codice Wikidata corrispondente
const vm = await import('node:vm');
vm.runInThisContext(fs.readFileSync(path.join(root, 'src/i18n/locales.js'), 'utf8'));
const LANGS = globalThis.HH._I18N_ROWS.map((r) => r[0]);
const WD = { no: 'nb', zh: 'zh-hans' };

/* ---------- scrittura ---------- */
const head = (what) => `/* Hari Atlas — ${what}. FILE GENERATO da tools/gen-atlas.mjs: non modificarlo a mano. */\n`;
const js = (name, obj) => `(function (G) {\n  const HH = (G.HH = G.HH || {});\n  HH.${name} = ${JSON.stringify(obj)};\n})(typeof globalThis !== 'undefined' ? globalThis : window);\n`;
const out = (f, s) => { fs.writeFileSync(path.join(root, 'src/games', f), s); console.log(f, (s.length / 1024).toFixed(0) + ' KB'); };
// codici dei paesi: dall'elenco world-countries, oppure (solo bandiere) dai dati già generati
let codes;
if (ONLY_FLAGS) {
  vm.runInThisContext(fs.readFileSync(path.join(root, 'src/games/atlas-data.js'), 'utf8'));
  codes = globalThis.HH.atlasData.codes;
} else {
  const { feature } = req('topojson-client');
  const { presimplify, simplify, quantile } = req('topojson-simplify');
  const d3 = req('d3-geo');
  /* ---------- paesi: 193 membri ONU + 2 osservatori ---------- */
  const ALL = JSON.parse(fs.readFileSync(path.join(find('world-countries'), 'countries.json'), 'utf8'));
  const C = ALL.filter((x) => x.unMember || ['VA', 'PS'].includes(x.cca2)).sort((a, b) => a.cca2.localeCompare(b.cca2));
  codes = C.map((x) => x.cca2);
  // continente di gioco: le Americhe divise in Nord (con Centro e Caraibi) e Sud
  const cont = C.map((x) => (x.region === 'Americas' ? (x.subregion === 'South America' ? 'sa' : 'na') : { Europe: 'eu', Africa: 'af', Asia: 'as', Oceania: 'oc' }[x.region]));
  // notorietà (1 = molto noto, 3 = poco noto): guida la difficoltà
  const T1 = 'IT FR DE ES GB US CA MX BR AR JP CN IN RU AU EG ZA GR PT NL BE CH AT SE NO FI DK IE PL TR KR NZ NG KE MA CL CO PE TH UA SA'.split(' ');
  const T2 = ('IS EE LV LT CZ SK SI HR HU RO BG RS BA ME MK AL CY MT LU MC VA SM AD LI BY MD GE AM AZ KZ UZ IR IQ SY JO LB IL AE QA KW OM YE ' +
    'PK AF BD NP LK MM VN LA KH MY SG ID PH MN KP DZ TN LY SD ET SO TZ UG RW CD CG CM GH CI SN ML NE TD AO ZM ZW MZ MG BW NA ' +
    'CU JM HT DO PA CR NI HN SV GT VE EC BO PY UY FJ PG').split(' ');
  const tier = codes.map((c) => (T1.includes(c) ? 1 : T2.includes(c) ? 2 : 3));
  // capitali escluse dal gioco perché contese
  const NOCAP = ['IL', 'PS', 'LK'];
  // etichette Wikidata da sistemare: Tokyo è la città, non la metropoli (東京都)
  const CAP_FIX = { JP: { ja: '東京', zh: '东京', ko: '도쿄' } };
  // toglie le precisazioni delle etichette («Victoria, Seychelles», «San Salvador / …») se l'inglese non le ha
  const clean = (v, en) => (en.includes(',') ? v : v.split(', ')[0].split(' / ')[0].trim());

  /* ---------- nomi e capitali in tutte le lingue ---------- */
  const names = {}, caps = {};
  const pick = JSON.parse(fs.readFileSync(path.join(SRC, 'pick.json'), 'utf8'));
  const labels = JSON.parse(fs.readFileSync(path.join(SRC, 'caplabels.json'), 'utf8'));
  for (const l of LANGS) {
    const dn = new Intl.DisplayNames([l], { type: 'region' });
    names[l] = codes.map((c) => dn.of(c));
    const w = WD[l] || l;
    caps[l] = codes.map((c) => {
      if (NOCAP.includes(c)) return '';
      if (CAP_FIX[c] && CAP_FIX[c][l]) return CAP_FIX[c][l];
      const L = labels[pick[c][0]] || {};
      const en = L.en || pick[c][1];
      return clean(L[w] || L[l] || en, en);
    });
  }
  // valori uguali all'inglese: si salvano vuoti per risparmiare spazio (la UI ripiega sull'inglese)
  const pack = (o) => {
    const out = { en: o.en };
    for (const l of LANGS) if (l !== 'en') out[l] = o[l].map((v, i) => (v === o.en[i] ? 0 : v));
    return out;
  };

  /* ---------- mappa politica ---------- */
  const topo = JSON.parse(fs.readFileSync(path.join(find('world-atlas'), 'countries-50m.json'), 'utf8'));
  topo.objects.countries.geometries = topo.objects.countries.geometries.filter((g) => g.properties.name !== 'Antarctica');
  const pre = presimplify(topo);
  const simp = simplify(pre, quantile(pre, 0.5));
  const fc = feature(simp, simp.objects.countries);
  const W = 4000;
  const proj = d3.geoNaturalEarth1().fitWidth(W, fc);
  const gp = d3.geoPath(proj);
  const H = Math.ceil(gp.bounds(fc)[1][1]);
  const r0 = (n) => Math.round(n);
  // percorso SVG compatto: coordinate intere, punti ripetuti eliminati, anelli ridotti a meno di 3 punti scartati
  function pathOf(geom) {
    const d = gp(geom);
    if (!d) return '';
    return d.split('M').filter(Boolean).map((ring) => {
      const closed = ring.endsWith('Z');
      const pts = ring.replace(/Z$/, '').split('L').map((p) => p.split(',').map((n) => r0(+n)));
      const keep = pts.filter((p, k) => !k || p[0] !== pts[k - 1][0] || p[1] !== pts[k - 1][1]);
      if (keep.length < 3) return '';
      // primo punto assoluto, poi spostamenti relativi (più corti)
      let out = `M${keep[0][0]},${keep[0][1]}`;
      for (let k = 1; k < keep.length; k++) {
        const dx = keep[k][0] - keep[k - 1][0], dy = keep[k][1] - keep[k - 1][1];
        out += (k === 1 ? 'l' : ' ') + dx + (dy < 0 ? '' : ',') + dy;
      }
      return out + (closed ? 'z' : '');
    }).join('');
  }
  function mainBox(geom) {
    // riquadro e centro del pezzo più grande (Francia senza la Guyana, Stati Uniti senza l'Alaska…)
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    let best = null, ba = -1;
    for (const p of polys) {
      const g = { type: 'Polygon', coordinates: p };
      const a = gp.area(g);
      if (a > ba) { ba = a; best = g; }
    }
    const b = gp.bounds(best), c = gp.centroid(best);
    return [r0(b[0][0]), r0(b[0][1]), r0(b[1][0]), r0(b[1][1]), r0(c[0]), r0(c[1]), Math.round(ba)];
  }
  const byNum = new Map(C.map((x, i) => [x.ccn3, i]));
  const paths = new Array(codes.length).fill(''), boxes = new Array(codes.length).fill(null), other = [];
  for (const f of fc.features) {
    if (!f.geometry) continue;
    const i = byNum.get(f.id);
    const d = pathOf(f.geometry);
    if (!d) continue;
    if (i === undefined) other.push(d);
    else { paths[i] = d; boxes[i] = mainBox(f.geometry); }
  }
  // viste (lon/lat → riquadro proiettato, con un piccolo margine)
  const VIEWS = { eu: [-25, 34, 45, 71], af: [-19, -36, 53, 38], as: [25, -11, 148, 55], na: [-140, 6, -52, 72], sa: [-84, -56, -33, 13], oc: [110, -48, 180, 0] };
  const views = { world: [0, 0, W, H] };
  for (const [k, [x0, y0, x1, y1]] of Object.entries(VIEWS)) {
    const pts = [];
    for (let t = 0; t <= 20; t++) {
      const lx = x0 + ((x1 - x0) * t) / 20, ly = y0 + ((y1 - y0) * t) / 20;
      pts.push(proj([lx, y0]), proj([lx, y1]), proj([x0, ly]), proj([x1, ly]));
    }
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const a = Math.max(0, Math.min(...xs)), b = Math.max(0, Math.min(...ys)), c = Math.min(W, Math.max(...xs)), d = Math.min(H, Math.max(...ys));
    views[k] = [r0(a), r0(b), r0(c - a), r0(d - b)];
  }

  out('atlas-data.js', head('paesi, nomi (CLDR) e capitali (Wikidata, CC0) in tutte le lingue') +
    js('atlasData', { codes, cont, tier, names: pack(names), caps: pack(caps) }));
  out('atlas-map.js', head('mappa politica (Natural Earth 1:50m, pubblico dominio), proiezione Natural Earth') +
    js('atlasMap', { W, H, views, paths, boxes, other }));
}

/* ---------- bandiere (svgo, prefissi unici per gli id interni) ----------
 * Precisione dei numeri scelta bandiera per bandiera: la più bassa (file più piccolo) il cui disegno resta uguale
 * all'originale. Con una precisione fissa troppo bassa le figure piccole dentro gruppi scalati (le stelle della Cina,
 * della Nuova Zelanda, gli stemmi) si deformano o spariscono. Il confronto si fa in Chromium (Playwright: lo stesso
 * motore dell'app, con <use>, marker e clip) a 640×480 px: al massimo 12 pixel "veri" diversi (diversi anche tutti e
 * 4 i vicini, così i bordi spostati di meno di un pixel non contano). */
const flagDir = path.join(find('flag-icons'), 'flags/4x3');
let pw;
for (const m of [process.env.PLAYWRIGHT_MODULE, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs']) {
  if (!m) continue;
  try { pw = await import(m); break; } catch (e) { /* prossimo */ }
}
if (!pw) throw new Error('Playwright non trovato (PLAYWRIGHT_MODULE=…)');
const browser = await pw.chromium.launch();
const page = await browser.newPage();
await page.setContent('<canvas id="a" width="640" height="480"></canvas><canvas id="b" width="640" height="480"></canvas>');
// numero di pixel diversi tra due SVG disegnati su canvas
const diff = (x, y) => page.evaluate(async ([sa, sb]) => {
  const draw = async (svg, id) => {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const img = new Image(); img.src = url; await img.decode();
    const c = document.getElementById(id).getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, 640, 480); c.drawImage(img, 0, 0, 640, 480);
    URL.revokeObjectURL(url);
    return c.getImageData(0, 0, 640, 480).data;
  };
  const A = await draw(sa, 'a'), B = await draw(sb, 'b'), w = 640, n = A.length / 4, d = new Uint8Array(n);
  for (let k = 0; k < n; k++) { const j = k * 4; d[k] = Math.abs(A[j] - B[j]) > 40 || Math.abs(A[j + 1] - B[j + 1]) > 40 || Math.abs(A[j + 2] - B[j + 2]) > 40 ? 1 : 0; }
  let bad = 0;
  for (let k = w; k < n - w; k++) if (d[k] && d[k - 1] && d[k + 1] && d[k - w] && d[k + w]) bad++;
  return bad;
}, [x, y]);
const flags = [];
for (const c of codes) {
  const src = fs.readFileSync(path.join(flagDir, c.toLowerCase() + '.svg'), 'utf8');
  let out = '';
  for (const p of [0, 1, 2, 3]) {
    out = optimize(src, {
      multipass: true, floatPrecision: p,
      plugins: [{ name: 'preset-default', params: { floatPrecision: p } }, 'removeDimensions', { name: 'prefixIds', params: { prefix: 'af' + c.toLowerCase() } }],
    }).data;
    if (await diff(src, out) <= 12) break;
  }
  if (!/viewBox/.test(out)) throw new Error(c + ': bandiera senza viewBox');
  flags.push(out.replace(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, '<svg'));
}
await browser.close();

out('atlas-flags.js', head('bandiere (flag-icons, MIT — docs/licenses)') + js('atlasFlags', flags));
