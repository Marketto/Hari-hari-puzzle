/* Temi grafici condivisi tra i giochi (mazzi di carte e icone disegnati in SVG), caricati in lazy load.
 * Documentazione completa: docs/themes.md.
 *
 * Un tema è un modulo che si registra con HH.registerTheme({ id, name, deck, icons, draw, label }):
 *   deck   un mazzo registrato con HH.registerDeck (interfaccia in deck-kit.js): 4 semi × 10 valori + dorso (russo: 4 × 9)
 *   icons  [id, …]  icone del tema (luoghi, cibi, simboli…); draw(iconId) → SVG; label(iconId) → nome per l'aria-label
 * I disegni sono il CONTENUTO di un <svg viewBox="0 0 60 80"> (formato tessera/carta), colori solo da token --th-*
 * (src/themes/themes.css; il tema Classico del Mahjong usa ancora i suoi --mj-*).
 *
 * Questo file è piccolo e non disegna niente: sa quali temi e mazzi esistono (THEME_INFO, DECK_FILES) e li scarica a
 * richiesta. File di un tema regionale, in ordine: nucleo (prims.js), primitive del paese (COUNTRY_CORE: prims-ru*.js per
 * la Russia), generatore dei mazzi (deck-kit.js), mazzo, tema. Paesi: Italia (20 regioni), Russia (85 soggetti federali,
 * raggruppati per distretto federale in HH.DISTRICTS.ru).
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
    'triestine', 'toscane', 'piemontesi', 'genovesi', 'lombarde', 'valdostane', 'salisburghesi', 'russian'];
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
  // Russia: gli 85 soggetti federali del conteggio russo, per distretto federale (chiave i18n th_fd_<distretto>).
  // Crimea e Sebastopoli (territorio conteso: ucraino per la maggior parte della comunità internazionale) stanno in un
  // gruppo a parte, 'cr', con l'etichetta neutra th_disputed e solo icone culturali e geografiche (docs/themes.md).
  const RU = {
    c: ['belgorod', 'bryansk', 'vladimir', 'voronezh', 'ivanovo', 'kaluga', 'kostroma', 'kursk', 'lipetsk', 'moskva-obl', 'orel', 'ryazan', 'smolensk',
      'tambov', 'tver', 'tula', 'yaroslavl', 'moskva'],
    nw: ['karelia', 'komi', 'arkhangelsk', 'vologda', 'kaliningrad', 'leningrad', 'murmansk', 'novgorod', 'pskov', 'sankt-peterburg', 'nenets'],
    s: ['adygea', 'kalmykia', 'krasnodar', 'astrakhan', 'volgograd', 'rostov'],
    nc: ['dagestan', 'ingushetia', 'kabardino-balkaria', 'karachay-cherkessia', 'north-ossetia', 'chechnya', 'stavropol'],
    v: ['bashkortostan', 'mari-el', 'mordovia', 'tatarstan', 'udmurtia', 'chuvashia', 'perm', 'kirov', 'nizhny-novgorod', 'orenburg', 'penza', 'samara',
      'saratov', 'ulyanovsk'],
    u: ['kurgan', 'sverdlovsk', 'tyumen', 'chelyabinsk', 'khanty-mansi', 'yamalo-nenets'],
    sib: ['altai', 'tuva', 'khakassia', 'altai-krai', 'krasnoyarsk', 'irkutsk', 'kemerovo', 'novosibirsk', 'omsk', 'tomsk'],
    fe: ['buryatia', 'sakha', 'zabaykalsky', 'kamchatka', 'primorye', 'khabarovsk', 'amur', 'magadan', 'sakhalin', 'evrei', 'chukotka'],
    cr: ['krym', 'sevastopol'],
  };
  HH.DISTRICTS = { ru: Object.keys(RU).map((d) => ({ id: d, name: 'th_fd_' + d, disputed: d === 'cr' })) };
  Object.entries(RU).forEach(([d, list]) => list.forEach((r) => {
    HH.THEME_INFO['ru-' + r] = { country: 'ru', name: 'th_ru_' + r.replace(/-/g, '_'), deck: 'russian', alt: [], district: d, disputed: d === 'cr' };
  }));
  HH.COUNTRIES = [{ id: 'it', name: 'th_c_it' }, { id: 'ru', name: 'th_c_ru' }];
  // primitive in più di un paese (caricate solo dai suoi temi, dopo prims.js)
  HH.COUNTRY_CORE = { ru: [T + 'prims-ru.js', T + 'prims-ru-life.js'] };
  // file di ogni tema, in ordine di caricamento
  HH.THEME_FILES = { 'mahjong-classic': [T + 'mahjong-classic.js'] };
  Object.entries(HH.THEME_INFO).forEach(([id, t]) => {
    if (t.country) HH.THEME_FILES[id] = [...HH.THEME_CORE, ...(HH.COUNTRY_CORE[t.country] || []), ...HH.DECK_FILES[t.deck], T + id + '.js'];
  });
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
