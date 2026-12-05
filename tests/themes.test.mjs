// Temi condivisi (src/themes): mazzi regionali, temi delle 20 regioni italiane e degli 85 soggetti federali russi.
// Oracoli scritti qui, indipendenti dal codice dei temi: elenco delle regioni e dei mazzi atteso, semi e valori attesi
// per ogni sistema (italiano, francese, tedesco), token definiti letti da themes.css, file elencati nel catalogo.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, root } from './_load.mjs';

load('src/i18n/locales.js', 'src/themes/index.js');
const HH = load(...globalThis.HH.themeFiles(), 'src/themes/mahjong-classic.js', 'src/games/mahjong-tiles.js');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const REGIONS = ['abruzzo', 'basilicata', 'calabria', 'campania', 'emilia-romagna', 'friuli', 'lazio', 'liguria', 'lombardia', 'marche',
  'molise', 'piemonte', 'puglia', 'sardegna', 'sicilia', 'toscana', 'trentino', 'umbria', 'valle-aosta', 'veneto'];
const DECKS = {
  italian: ['napoletane', 'piacentine', 'romagnole', 'sarde', 'siciliane', 'trevigiane', 'trentine', 'bergamasche', 'bresciane', 'triestine', 'toscane'],
  french: ['piemontesi', 'genovesi', 'lombarde', 'valdostane'],
  german: ['salisburghesi'],
  russian: ['russian'],
};
// Russia: gli 85 soggetti federali per distretto (Crimea e Sebastopoli nel gruppo a parte 'cr', territorio conteso)
const RU = {
  c: ['belgorod', 'bryansk', 'vladimir', 'voronezh', 'ivanovo', 'kaluga', 'kostroma', 'kursk', 'lipetsk', 'moskva-obl', 'orel', 'ryazan', 'smolensk', 'tambov', 'tver', 'tula', 'yaroslavl', 'moskva'],
  nw: ['karelia', 'komi', 'arkhangelsk', 'vologda', 'kaliningrad', 'leningrad', 'murmansk', 'novgorod', 'pskov', 'sankt-peterburg', 'nenets'],
  s: ['adygea', 'kalmykia', 'krasnodar', 'astrakhan', 'volgograd', 'rostov'],
  nc: ['dagestan', 'ingushetia', 'kabardino-balkaria', 'karachay-cherkessia', 'north-ossetia', 'chechnya', 'stavropol'],
  v: ['bashkortostan', 'mari-el', 'mordovia', 'tatarstan', 'udmurtia', 'chuvashia', 'perm', 'kirov', 'nizhny-novgorod', 'orenburg', 'penza', 'samara', 'saratov', 'ulyanovsk'],
  u: ['kurgan', 'sverdlovsk', 'tyumen', 'chelyabinsk', 'khanty-mansi', 'yamalo-nenets'],
  sib: ['altai', 'tuva', 'khakassia', 'altai-krai', 'krasnoyarsk', 'irkutsk', 'kemerovo', 'novosibirsk', 'omsk', 'tomsk'],
  fe: ['buryatia', 'sakha', 'zabaykalsky', 'kamchatka', 'primorye', 'khabarovsk', 'amur', 'magadan', 'sakhalin', 'evrei', 'chukotka'],
  cr: ['krym', 'sevastopol'],
};
const RU_IDS = Object.values(RU).flat().map((r) => 'ru-' + r);
const SUITS = { italian: ['denari', 'coppe', 'bastoni', 'spade'], french: ['cuori', 'quadri', 'fiori', 'picche'], german: ['ghiande', 'foglie', 'cuori', 'campanelli'], russian: ['cuori', 'quadri', 'fiori', 'picche'] };
const RANKS = { italian: [1, 2, 3, 4, 5, 6, 7, 'fante', 'cavallo', 're'], french: [1, 2, 3, 4, 5, 6, 7, 'fante', 'donna', 're'], german: [1, 2, 3, 4, 5, 6, 7, 'unter', 'ober', 're'],
  russian: [6, 7, 8, 9, 10, 'fante', 'donna', 're', 'asso'] };
// valori di presa: 1–10 per i mazzi da 40 (figure 8, 9, 10); 6–14 per il russo (forza nel durak, Asso 14)
const VALUES = { italian: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], french: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], german: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], russian: [6, 7, 8, 9, 10, 11, 12, 13, 14] };
// soglie di dimensione (byte): un tema di regione e un mazzo sono file piccoli, le librerie comuni un po' più grandi
const MAX = { region: 40 * 1024, deck: 60 * 1024, kit: 60 * 1024, prims: 60 * 1024, css: 12 * 1024 };

const css = read('src/themes/themes.css');
const DEFINED = new Set([...css.matchAll(/(--th-[\w-]+)\s*:/g)].map((m) => m[1]));
function colorsOk(svg, what) {
  assert.doesNotMatch(svg, /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|undefined|NaN/i, `${what}: colore letterale o valore rotto`);
  assert.doesNotMatch(svg, /(fill|stroke)="(?!var\(--th-|none")/, `${what}: colore fuori dai token`);
  for (const m of svg.matchAll(/var\((--[\w-]+)\)/g)) assert.ok(DEFINED.has(m[1]), `${what}: token ${m[1]} non definito in themes.css`);
}

test('registro: 20 regioni italiane in THEME_INFO, ognuna col suo mazzo e i file in ordine (nucleo, generatore, mazzo, tema)', () => {
  const it = Object.entries(HH.THEME_INFO).filter(([, t]) => t.country === 'it').map(([id]) => id).sort();
  assert.deepEqual(it, REGIONS.map((r) => 'it-' + r).sort());
  const allDecks = Object.values(DECKS).flat();
  assert.deepEqual(Object.keys(HH.DECK_FILES).sort(), [...allDecks].sort());
  for (const id of it) {
    const info = HH.THEME_INFO[id];
    assert.ok(allDecks.includes(info.deck), `${id}: mazzo ${info.deck}`);
    info.alt.forEach((d) => assert.ok(allDecks.includes(d), `${id}: mazzo alternativo ${d}`));
    assert.deepEqual(HH.THEME_FILES[id], ['src/themes/prims.js', 'src/themes/deck-kit.js', `src/themes/deck-${info.deck}.js`, `src/themes/${id}.js`]);
    for (const f of HH.THEME_FILES[id]) assert.ok(fs.existsSync(path.join(root, f)), `${f} non esiste`);
  }
  // ogni mazzo è usato da almeno una regione (principale o alternativo)
  const all = Object.keys(HH.THEME_INFO).filter((id) => HH.THEME_INFO[id].country);
  for (const d of allDecks) assert.ok(all.some((id) => HH.THEME_INFO[id].deck === d || HH.THEME_INFO[id].alt.includes(d)), `${d} non usato`);
});

test('catalogo, cache offline e file unico: i temi sono `extra` del Mahjong (non nel nucleo), themes.css tra i suoi file', () => {
  const ctx = { HH: {} };
  new Function('window', 'globalThis', read('src/games/catalog.js'))(ctx, ctx);
  const mj = ctx.HH.catalog.find((g) => g.id === 'mahjong');
  assert.deepEqual([...mj.extra].sort(), [...new Set([...HH.themeFiles('it'), ...HH.themeFiles('ru')])].sort(), 'extra del Mahjong = HH.themeFiles("it") + HH.themeFiles("ru")');
  assert.equal(new Set(mj.extra).size, mj.extra.length, 'extra senza doppioni');
  assert.ok(mj.files.includes('src/themes/themes.css') && mj.files.includes('src/themes/index.js'));
  // lazy load: nessun file dei temi nella shell
  const shell = read('index.html') + read('sw.js').match(/const SHELL = \[[\s\S]*?\];/)[0];
  assert.doesNotMatch(shell, /src\/themes\//);
});

test('temi regionali: interfaccia, mazzo esistente, almeno 15 icone tutte diverse, nomi in italiano e inglese, solo token definiti', () => {
  const seen = new Map();
  for (const r of REGIONS) {
    const id = 'it-' + r, t = HH.themes[id], info = HH.THEME_INFO[id];
    assert.ok(t && t.id === id, `${id} registrato`);
    assert.equal(t.name, info.name);
    assert.ok(HH.LOCALES.en[t.name] && HH.LOCALES.it[t.name], `${id}: chiave ${t.name}`);
    assert.equal(t.country, 'it');
    assert.equal(t.deck, HH.decks[info.deck], `${id}: mazzo ${info.deck}`);
    assert.equal(typeof t.draw, 'function');
    assert.ok(t.icons.length >= 15, `${id}: ${t.icons.length} icone`);
    assert.equal(new Set(t.icons).size, t.icons.length);
    const svgs = t.icons.map((k) => t.draw(k));
    svgs.forEach((svg, i) => {
      const what = `${id}/${t.icons[i]}`;
      assert.ok(svg.length > 200, `${what}: disegno vuoto o troppo povero`);
      colorsOk(svg, what);
      assert.ok(!seen.has(svg), `${what}: uguale a ${seen.get(svg)}`);
      seen.set(svg, what);
      const n = t.names[t.icons[i]];
      assert.ok(Array.isArray(n) && n.length === 2 && n[0] && n[1], `${what}: nome [en, it]`);
      assert.equal(t.label(t.icons[i], 'it'), n[1]);
      assert.equal(t.label(t.icons[i], 'ja'), n[0], 'altre lingue: inglese');
    });
    assert.equal(t.draw('nessuna'), '');
  }
});

test('mazzi: 40 carte distinte (4 semi × 10 valori; il russo 36 = 4 × 9) più il dorso, semi e valori del loro sistema, indici e valori di presa', () => {
  for (const [sys, ids] of Object.entries(DECKS)) for (const id of ids) {
    const d = HH.decks[id];
    assert.ok(d, `${id} registrato`);
    assert.equal(d.id, id);
    assert.equal(d.system, sys, `${id}: sistema`);
    assert.deepEqual(d.suits, SUITS[sys], `${id}: semi`);
    assert.deepEqual(d.ranks, RANKS[sys], `${id}: valori`);
    assert.ok(HH.LOCALES.en[d.name] && HH.LOCALES.it[d.name] && d.name === 'th_d_' + id, `${id}: nome ${d.name}`);
    const cards = d.suits.flatMap((s) => d.ranks.map((r) => d.draw(s, r)));
    assert.equal(cards.length, SUITS[sys].length * RANKS[sys].length);
    cards.forEach((svg, i) => { assert.ok(svg.length > 150, `${id} ${i}: carta vuota`); colorsOk(svg, `${id} carta ${i}`); });
    assert.equal(new Set(cards).size, cards.length, `${id}: carte doppie`);
    const back = d.back();
    assert.ok(back.length > 300 && !cards.includes(back), `${id}: dorso`);
    colorsOk(back, `${id} dorso`);
    // valori di presa 1..10 (le figure valgono 8, 9, 10) e indice nell'angolo per ogni carta
    assert.deepEqual(d.ranks.map((r) => d.value(r)), VALUES[sys], `${id}: valori di presa`);
    d.suits.forEach((s) => d.ranks.forEach((r) => { const l = d.label(s, r); assert.ok(typeof l === 'string' && l.length >= 1 && l.length <= 2, `${id} ${s} ${r}: indice "${l}"`); }));
    assert.ok(d.symbol(d.suits[0]).length > 50, `${id}: seme da solo`);
  }
  // i dorsi dei mazzi sono tutti diversi (si riconosce il mazzo anche coperto)
  const backs = Object.values(DECKS).flat().map((id) => HH.decks[id].back());
  assert.equal(new Set(backs).size, backs.length);
});

test('Mahjong: per ogni regione le 42 tessere sono carte del mazzo o icone del tema, tutte diverse, fiori e stagioni a gruppi di 4', () => {
  for (const r of REGIONS) {
    const id = 'it-' + r, th = id === 'it-sicilia' ? 'sicily' : id, t = HH.themes[id];
    const used = new Set();
    for (let f = 0; f < 42; f++) {
      const sp = HH.mahjongTiles.spec(th, f);
      assert.ok(sp, `${th} ${f}`);
      if (sp.deck) assert.ok(t.deck.suits.includes(sp.deck[0]) && t.deck.ranks.includes(sp.deck[1]), `${th} ${f}: ${sp.deck}`);
      else assert.ok(t.icons.includes(sp.icon), `${th} ${f}: ${sp.icon}`);
      used.add(JSON.stringify(sp));
    }
    assert.equal(used.size, 42, `${th}: tipi doppi`);
    const faces = Array.from({ length: 42 }, (_, f) => HH.mahjongArt[th].face(f));
    assert.equal(new Set(faces).size, 42);
    const frame = (svg) => svg.slice(0, svg.indexOf('/>') + 2);
    assert.equal(new Set(faces.slice(34, 38).map(frame)).size, 1, `${th}: cornice dei fiori`);
    assert.equal(new Set(faces.slice(38, 42).map(frame)).size, 1, `${th}: cornice delle stagioni`);
    // l'aria-label delle icone regionali dice il nome dell'icona
    if (th !== 'sicily') assert.equal(HH.mahjongArt[th].label(31), t.label(t.icons[4]));
  }
});

test('dimensioni: tema di regione < 40 KB, mazzo < 60 KB, librerie comuni < 60 KB, meno di 800 righe per file', () => {
  const files = fs.readdirSync(path.join(root, 'src/themes'));
  for (const f of files) {
    const src = read('src/themes/' + f), size = Buffer.byteLength(src);
    const max = f === 'themes.css' ? MAX.css : f.startsWith('prims') ? MAX.prims : f === 'deck-kit.js' ? MAX.kit : f.startsWith('deck-') ? MAX.deck : /^(it|ru)-/.test(f) ? MAX.region : 80 * 1024;
    assert.ok(size < max, `${f}: ${(size / 1024).toFixed(1)} KB (max ${max / 1024})`);
    assert.ok(src.split('\n').length < 800, `${f}: troppe righe`);
  }
});

test('HH.loadTheme / HH.loadDeck: tema già registrato subito, sconosciuto rifiutato', async () => {
  assert.equal(await HH.loadTheme('it-lazio'), HH.themes['it-lazio']);
  assert.equal(await HH.loadDeck('napoletane'), HH.decks.napoletane);
  await assert.rejects(HH.loadTheme('it-atlantide'));
  await assert.rejects(HH.loadDeck('tarocchi'));
});

/* ---------- Russia ---------- */
test('Russia: 85 soggetti federali registrati, id unici, ognuno in un distretto, file in ordine (nucleo, primitive russe, mazzo, tema)', () => {
  const ru = Object.entries(HH.THEME_INFO).filter(([, t]) => t.country === 'ru').map(([id]) => id);
  assert.equal(RU_IDS.length, 85);
  assert.equal(new Set(RU_IDS).size, 85, 'id unici');
  assert.deepEqual([...ru].sort(), [...RU_IDS].sort());
  assert.deepEqual(HH.DISTRICTS.ru.map((d) => d.id), Object.keys(RU));
  assert.ok(HH.COUNTRIES.some((c) => c.id === 'ru' && c.name === 'th_c_ru'));
  for (const [d, list] of Object.entries(RU)) for (const r of list) {
    const id = 'ru-' + r, info = HH.THEME_INFO[id];
    assert.equal(info.district, d, `${id}: distretto`);
    assert.equal(info.deck, 'russian');
    assert.equal(info.disputed, d === 'cr', `${id}: conteso solo nel gruppo della Crimea`);
    assert.deepEqual(HH.THEME_FILES[id], ['src/themes/prims.js', 'src/themes/prims-ru.js', 'src/themes/prims-ru-life.js', 'src/themes/deck-kit.js', 'src/themes/deck-russian.js', `src/themes/${id}.js`]);
    for (const f of HH.THEME_FILES[id]) assert.ok(fs.existsSync(path.join(root, f)), `${f} non esiste`);
  }
  // nomi localizzati: paese, distretti, regioni, mazzo, etichetta "conteso" in tutte le lingue (i18n-check controlla le 43 righe)
  for (const k of ['th_c_ru', 'th_d_russian', 'th_disputed', ...HH.DISTRICTS.ru.map((d) => d.name), ...RU_IDS.map((id) => HH.THEME_INFO[id].name)])
    for (const code of ['en', 'it', 'ru', 'ar', 'zh']) assert.ok(HH.LOCALES[code][k], `${code}.${k}`);
  assert.match(HH.LOCALES.it.th_fd_cr, /contes/, 'il gruppo della Crimea dice "territorio conteso"');
});

test('temi russi: almeno 15 icone distinte da tutte le altre regioni, nomi in inglese, italiano e russo, solo token definiti', () => {
  const seen = new Map();
  for (const [id, t] of Object.entries(HH.themes)) if (t.icons && id.startsWith('it-')) t.icons.forEach((k) => seen.set(t.draw(k), id + '/' + k));
  for (const id of RU_IDS) {
    const t = HH.themes[id], info = HH.THEME_INFO[id];
    assert.ok(t && t.id === id, `${id} registrato`);
    assert.equal(t.name, info.name);
    assert.equal(t.country, 'ru');
    assert.equal(t.deck, HH.decks.russian);
    assert.ok(t.icons.length >= 15, `${id}: ${t.icons.length} icone`);
    assert.equal(new Set(t.icons).size, t.icons.length);
    t.icons.forEach((k) => {
      const svg = t.draw(k), what = `${id}/${k}`;
      assert.ok(svg.length > 200, `${what}: disegno vuoto o troppo povero`);
      colorsOk(svg, what);
      assert.ok(!seen.has(svg), `${what}: uguale a ${seen.get(svg)}`);
      seen.set(svg, what);
      const n = t.names[k];
      assert.ok(Array.isArray(n) && n.length === 3 && n.every(Boolean), `${what}: nome [en, it, ru]`);
      assert.match(n[2], /[А-Яа-яЁё]/, `${what}: nome russo in cirillico`);
      assert.equal(t.label(k, 'it'), n[1]);
      assert.equal(t.label(k, 'ru'), n[2]);
      assert.equal(t.label(k, 'ja'), n[0]);
    });
    assert.equal(t.draw('nessuna'), '');
  }
});

test('Crimea e Sebastopoli: niente bandiere né stemmi (nessuna primitiva flag/shield), nome neutro', () => {
  for (const r of RU.cr) {
    const src = read(`src/themes/ru-${r}.js`);
    assert.doesNotMatch(src, /P\.flag|P\.shield|\.statue\(|kind: 'cruiser'|navy base|military/i, `ru-${r}: simboli politici o militari`);
    assert.match(src, /conteso/, `ru-${r}: nota sul territorio conteso`);
  }
});

test('mazzo russo: 4 semi × 9 valori (6–10, Fante, Donna, Re, Asso) più il dorso, tutti distinti; indici cirillici in russo', () => {
  const d = HH.decks.russian;
  assert.equal(d.system, 'russian');
  const cards = d.suits.flatMap((s) => d.ranks.map((r) => d.draw(s, r)));
  assert.equal(cards.length, 36);
  assert.equal(new Set([...cards, d.back()]).size, 37);
  assert.deepEqual(['fante', 'donna', 're', 'asso'].map((r) => d.label('cuori', r)), ['J', 'Q', 'K', 'A']);
  assert.deepEqual(['fante', 'donna', 're', 'asso'].map((r) => d.label('cuori', r, 'ru')), ['В', 'Д', 'К', 'Т']);
  assert.equal(d.label('picche', 6), '6');
  // il dorso è diverso da quelli dei mazzi italiani
  const backs = Object.values(DECKS).flat().map((id) => HH.decks[id].back());
  assert.equal(new Set(backs).size, backs.length);
});

test('Mahjong coi temi russi: 42 tessere (cuori, quadri, fiori × 9 valori + 15 icone), tutte diverse, cornici di fiori e stagioni', () => {
  for (const id of RU_IDS) {
    const t = HH.themes[id], used = new Set();
    for (let f = 0; f < 42; f++) {
      const sp = HH.mahjongTiles.spec(id, f);
      assert.ok(sp, `${id} ${f}`);
      if (f < 27) assert.deepEqual(sp.deck, [['cuori', 'quadri', 'fiori'][(f / 9) | 0], t.deck.ranks[f % 9]], `${id} ${f}`);
      else assert.equal(sp.icon, t.icons[f - 27], `${id} ${f}`);
      used.add(JSON.stringify(sp));
    }
    assert.equal(used.size, 42, `${id}: tipi doppi`);
    const faces = Array.from({ length: 42 }, (_, f) => HH.mahjongArt[id].face(f));
    assert.equal(new Set(faces).size, 42);
    assert.equal(HH.mahjongArt[id].label(27), t.label(t.icons[0]));
  }
});
