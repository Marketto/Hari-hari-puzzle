// Genera i dati di Hari Atlas (src/games/atlas-*.js): paesi, nomi in 43 lingue, capitali, mappa politica, bandiere.
// Strumento di sviluppo: i pacchetti NON sono dipendenze del progetto. Prima:
//   mkdir -p /tmp/geo && cd /tmp/geo && npm pack world-atlas world-countries flag-icons (poi estrai i .tgz) \
//     && npm i svgo topojson-client topojson-simplify d3-geo
//   + /tmp/geo/pick.json e /tmp/geo/caplabels.json dalle query Wikidata (vedi docs/games/atlas.md)
// poi: GEO_SRC=/tmp/geo node tools/gen-atlas.mjs
// Fonti e licenze: Natural Earth (pubblico dominio, via world-atlas ISC), mledoze/countries (ODbL),
// flag-icons (MIT), Wikidata (CC0), nomi dei paesi da CLDR (Unicode License) tramite Intl di Node.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.GEO_SRC || '/tmp/geo';
const req = createRequire(path.join(SRC, 'x.js'));
const { feature } = req('topojson-client');
const { presimplify, simplify, quantile } = req('topojson-simplify');
const d3 = req('d3-geo');
const { optimize } = req('svgo');
const find = (pre) => path.join(SRC, fs.readdirSync(SRC).find((d) => d.startsWith(pre) && !d.endsWith('.tgz')), 'package');

// lingue dell'app (righe di src/i18n/locales.js) e codice Wikidata corrispondente
const vm = await import('node:vm');
vm.runInThisContext(fs.readFileSync(path.join(root, 'src/i18n/locales.js'), 'utf8'));
const LANGS = globalThis.HH._I18N_ROWS.map((r) => r[0]);
const WD = { no: 'nb', zh: 'zh-hans' };

/* ---------- paesi: 193 membri ONU + 2 osservatori ---------- */
const ALL = JSON.parse(fs.readFileSync(path.join(find('world-countries'), 'countries.json'), 'utf8'));
const C = ALL.filter((x) => x.unMember || ['VA', 'PS'].includes(x.cca2)).sort((a, b) => a.cca2.localeCompare(b.cca2));
const codes = C.map((x) => x.cca2);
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

/* ---------- bandiere (svgo, prefissi unici per gli id interni) ---------- */
const flagDir = path.join(find('flag-icons'), 'flags/4x3');
const flags = codes.map((c) => optimize(fs.readFileSync(path.join(flagDir, c.toLowerCase() + '.svg'), 'utf8'), {
  multipass: true, floatPrecision: 0,
  plugins: [{ name: 'preset-default', params: { floatPrecision: 0 } }, 'removeDimensions', { name: 'prefixIds', params: { prefix: 'af' + c.toLowerCase() } }],
}).data.replace(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, '<svg'));

/* ---------- scrittura ---------- */
const head = (what) => `/* Hari Atlas — ${what}. FILE GENERATO da tools/gen-atlas.mjs: non modificarlo a mano. */\n`;
const js = (name, obj) => `(function (G) {\n  const HH = (G.HH = G.HH || {});\n  HH.${name} = ${JSON.stringify(obj)};\n})(typeof globalThis !== 'undefined' ? globalThis : window);\n`;
const out = (f, s) => { fs.writeFileSync(path.join(root, 'src/games', f), s); console.log(f, (s.length / 1024).toFixed(0) + ' KB'); };
out('atlas-data.js', head('paesi, nomi (CLDR) e capitali (Wikidata, CC0) in tutte le lingue') +
  js('atlasData', { codes, cont, tier, names: pack(names), caps: pack(caps) }));
out('atlas-map.js', head('mappa politica (Natural Earth 1:50m, pubblico dominio), proiezione Natural Earth') +
  js('atlasMap', { W, H, views, paths, boxes, other }));
out('atlas-flags.js', head('bandiere (flag-icons, MIT — docs/licenses)') + js('atlasFlags', flags));
