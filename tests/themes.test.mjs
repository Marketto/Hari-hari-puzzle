// Temi condivisi (src/themes): mazzi regionali e temi delle 20 regioni italiane.
// Oracoli scritti qui, indipendenti dal codice dei temi: elenco delle regioni e dei mazzi atteso, semi e valori attesi
// per ogni sistema (italiano, francese, tedesco), token definiti letti da themes.css, file elencati nel catalogo.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { load, root } from './_load.mjs';

load('src/i18n/locales.js', 'src/themes/index.js');
const HH = load(...globalThis.HH.themeFiles('it'), 'src/themes/mahjong-classic.js', 'src/games/mahjong-tiles.js');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const REGIONS = ['abruzzo', 'basilicata', 'calabria', 'campania', 'emilia-romagna', 'friuli', 'lazio', 'liguria', 'lombardia', 'marche',
  'molise', 'piemonte', 'puglia', 'sardegna', 'sicilia', 'toscana', 'trentino', 'umbria', 'valle-aosta', 'veneto'];
const DECKS = {
  italian: ['napoletane', 'piacentine', 'romagnole', 'sarde', 'siciliane', 'trevigiane', 'trentine', 'bergamasche', 'bresciane', 'triestine', 'toscane'],
  french: ['piemontesi', 'genovesi', 'lombarde', 'valdostane'],
  german: ['salisburghesi'],
};
const SUITS = { italian: ['denari', 'coppe', 'bastoni', 'spade'], french: ['cuori', 'quadri', 'fiori', 'picche'], german: ['ghiande', 'foglie', 'cuori', 'campanelli'] };
const RANKS = { italian: [1, 2, 3, 4, 5, 6, 7, 'fante', 'cavallo', 're'], french: [1, 2, 3, 4, 5, 6, 7, 'fante', 'donna', 're'], german: [1, 2, 3, 4, 5, 6, 7, 'unter', 'ober', 're'] };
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
  for (const d of allDecks) assert.ok(it.some((id) => HH.THEME_INFO[id].deck === d || HH.THEME_INFO[id].alt.includes(d)), `${d} non usato`);
});

test('catalogo, cache offline e file unico: i temi sono `extra` del Mahjong (non nel nucleo), themes.css tra i suoi file', () => {
  const ctx = { HH: {} };
  new Function('window', 'globalThis', read('src/games/catalog.js'))(ctx, ctx);
  const mj = ctx.HH.catalog.find((g) => g.id === 'mahjong');
  assert.deepEqual([...mj.extra].sort(), [...HH.themeFiles('it')].sort(), 'extra del Mahjong = HH.themeFiles("it")');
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

test('mazzi: 40 carte distinte (4 semi × 10 valori) più il dorso, semi e valori del loro sistema, indici e valori di presa', () => {
  for (const [sys, ids] of Object.entries(DECKS)) for (const id of ids) {
    const d = HH.decks[id];
    assert.ok(d, `${id} registrato`);
    assert.equal(d.id, id);
    assert.equal(d.system, sys, `${id}: sistema`);
    assert.deepEqual(d.suits, SUITS[sys], `${id}: semi`);
    assert.deepEqual(d.ranks, RANKS[sys], `${id}: valori`);
    assert.ok(HH.LOCALES.en[d.name] && HH.LOCALES.it[d.name] && d.name === 'th_d_' + id, `${id}: nome ${d.name}`);
    const cards = d.suits.flatMap((s) => d.ranks.map((r) => d.draw(s, r)));
    assert.equal(cards.length, 40);
    cards.forEach((svg, i) => { assert.ok(svg.length > 150, `${id} ${i}: carta vuota`); colorsOk(svg, `${id} carta ${i}`); });
    assert.equal(new Set(cards).size, 40, `${id}: carte doppie`);
    const back = d.back();
    assert.ok(back.length > 300 && !cards.includes(back), `${id}: dorso`);
    colorsOk(back, `${id} dorso`);
    // valori di presa 1..10 (le figure valgono 8, 9, 10) e indice nell'angolo per ogni carta
    assert.deepEqual(d.ranks.map((r) => d.value(r)), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], `${id}: valori di presa`);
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
    const max = f === 'themes.css' ? MAX.css : f === 'prims.js' ? MAX.prims : f === 'deck-kit.js' ? MAX.kit : f.startsWith('deck-') ? MAX.deck : f.startsWith('it-') ? MAX.region : 80 * 1024;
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
