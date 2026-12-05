/* Temi grafici condivisi tra i giochi (mazzi di carte e icone disegnati in SVG), caricati in lazy load.
 * Documentazione completa: docs/themes.md.
 *
 * Un tema è un modulo che si registra con HH.registerTheme({ id, name, deck, icons, draw, label }):
 *   deck   un mazzo registrato con HH.registerDeck (interfaccia in deck-kit.js): 4 semi × 10 valori + dorso
 *   icons  [id, …]  icone del tema (luoghi, cibi, simboli…); draw(iconId) → SVG; label(iconId) → nome per l'aria-label
 * I disegni sono il CONTENUTO di un <svg viewBox="0 0 60 80"> (formato tessera/carta), colori solo da token --th-*
 * (src/themes/themes.css; il tema Classico del Mahjong usa ancora i suoi --mj-*).
 *
 * Questo file è piccolo e non disegna niente: sa quali temi e mazzi esistono (THEME_INFO, DECK_FILES) e li scarica a
 * richiesta. File di un tema regionale, in ordine: nucleo (prims.js), generatore dei mazzi (deck-kit.js), mazzo, tema.
 *   HH.loadTheme(id) → Promise del tema      HH.loadDeck(id) → Promise del mazzo
 * Il CSS dei token si aggiunge alla pagina se manca (un gioco può anche averlo tra i suoi file nel catalogo).
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  if (HH.loadTheme) return;                      // già caricato da un altro gioco
  HH.themes = HH.themes || {};
  HH.decks = HH.decks || {};
  const T = 'src/themes/';
  HH.THEME_CSS = T + 'themes.css';
  HH.THEME_CORE = [T + 'prims.js'];
  // mazzi: file in ordine (il generatore parametrico prima del mazzo); siciliane è disegnato a mano (usa deck-kit solo per il dorso)
  const DECKS = ['napoletane', 'piacentine', 'romagnole', 'sarde', 'siciliane', 'trevigiane', 'trentine', 'bergamasche', 'bresciane',
    'triestine', 'toscane', 'piemontesi', 'genovesi', 'lombarde', 'valdostane', 'salisburghesi'];
  HH.DECK_FILES = {};
  DECKS.forEach((d) => { HH.DECK_FILES[d] = [T + 'deck-kit.js', T + `deck-${d}.js`]; });
  // temi regionali: paese, chiave i18n del nome, mazzo (alt = altri mazzi tipici della regione, per i giochi di carte)
  const IT = [
    ['abruzzo', 'napoletane'], ['basilicata', 'napoletane'], ['calabria', 'napoletane'], ['campania', 'napoletane'],
    ['emilia-romagna', 'romagnole', ['piacentine']], ['friuli', 'triestine'], ['lazio', 'piacentine', ['napoletane']],
    ['liguria', 'genovesi'], ['lombardia', 'lombarde', ['bergamasche', 'bresciane']], ['marche', 'piacentine'],
    ['molise', 'napoletane'], ['piemonte', 'piemontesi'], ['puglia', 'napoletane'], ['sardegna', 'sarde'], ['sicilia', 'siciliane'],
    ['toscana', 'toscane'], ['trentino', 'trentine', ['salisburghesi']], ['umbria', 'piacentine'], ['valle-aosta', 'valdostane'],
    ['veneto', 'trevigiane'],
  ];
  HH.THEME_INFO = { 'mahjong-classic': { country: '', name: 'mj_th_classic' } };
  IT.forEach(([r, deck, alt]) => { HH.THEME_INFO['it-' + r] = { country: 'it', name: 'th_r_' + r.replace(/-/g, '_'), deck, alt: alt || [] }; });
  HH.COUNTRIES = [{ id: 'it', name: 'th_c_it' }];
  // file di ogni tema, in ordine di caricamento
  HH.THEME_FILES = { 'mahjong-classic': [T + 'mahjong-classic.js'] };
  Object.entries(HH.THEME_INFO).forEach(([id, t]) => { if (t.country) HH.THEME_FILES[id] = [...HH.THEME_CORE, ...HH.DECK_FILES[t.deck], T + id + '.js']; });
  // tutti i file dei temi regionali (per il catalogo: `extra` di un gioco, così vanno in cache e nel file unico)
  HH.themeFiles = (country) => [...new Set(Object.entries(HH.THEME_INFO).filter(([, t]) => t.country && (!country || t.country === country))
    .flatMap(([id, t]) => [...HH.THEME_FILES[id], ...t.alt.flatMap((d) => HH.DECK_FILES[d])]))];
  HH.registerDeck = (d) => { HH.decks[d.id] = d; return d; };
  HH.registerTheme = (t) => { HH.themes[t.id] = t; return t; };

  const loading = {};
  function addScript(src) {
    return new Promise((resolve, reject) => {
      const d = G.document;
      if (!d) { reject(new Error('no document')); return; }
      if (d.querySelector(`script[src="${src}"]`)) { resolve(); return; }
      const el = Object.assign(d.createElement('script'), { src, async: false });
      el.onload = () => resolve();
      el.onerror = () => { el.remove(); reject(new Error('load ' + src)); };
      d.body.appendChild(el);
    });
  }
  function addCss() {
    const d = G.document;
    if (!d || d.querySelector(`link[href="${HH.THEME_CSS}"]`)) return;
    d.head.appendChild(Object.assign(d.createElement('link'), { rel: 'stylesheet', href: HH.THEME_CSS }));
  }
  function load(key, files, ready) {
    if (ready()) return Promise.resolve(ready());
    if (loading[key]) return loading[key];
    if (!files) return Promise.reject(new Error('unknown ' + key));
    addCss();
    loading[key] = files.reduce((p, f) => p.then(() => addScript(f)), Promise.resolve())
      .then(() => { const r = ready(); if (!r) throw new Error('not registered ' + key); return r; })
      .finally(() => { delete loading[key]; });
    return loading[key];
  }
  HH.loadTheme = (id) => load('t:' + id, HH.THEME_FILES[id], () => HH.themes[id]);
  HH.loadDeck = (id) => load('d:' + id, HH.DECK_FILES[id] && [...HH.THEME_CORE, ...HH.DECK_FILES[id]], () => HH.decks[id]);
})(typeof globalThis !== 'undefined' ? globalThis : window);
