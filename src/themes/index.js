/* Temi grafici condivisi tra i giochi (mazzi di carte e icone disegnati in SVG), caricati in lazy load.
 *
 * Un tema è un modulo che si registra con HH.registerTheme({ id, name, deck, icons, draw }):
 *   deck   { suits: [..], ranks: [..], draw(suit, rank) → SVG }   (facoltativo) un mazzo: semi × valori
 *   icons  [id, …]                                                  icone del tema (luoghi, cibi, simboli…)
 *   draw(iconId) → SVG                                              disegno di un'icona
 * I disegni sono il CONTENUTO di un <svg viewBox="0 0 60 80"> (formato tessera/carta), colori solo da token CSS.
 * Un mazzo può stare in un modulo suo (HH.registerDeck({ id, suits, ranks, draw })) e più temi lo riusano.
 *
 * HH.loadTheme(id) → Promise del tema: se non è già registrato scarica i suoi file (THEME_FILES, in ordine) come
 * HH.loadGame. Un gioco che usa un tema lo elenca anche tra i suoi file nel catalogo, così va nella cache offline.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  if (HH.loadTheme) return;                      // già caricato da un altro gioco
  HH.themes = HH.themes || {};
  HH.decks = HH.decks || {};
  // file di ogni tema, in ordine di caricamento (prima il mazzo che usa)
  HH.THEME_FILES = {
    'mahjong-classic': ['src/themes/mahjong-classic.js'],
    'it-sicilia': ['src/themes/deck-siciliane.js', 'src/themes/it-sicilia.js'],
  };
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
  HH.loadTheme = function (id) {
    if (HH.themes[id]) return Promise.resolve(HH.themes[id]);
    if (loading[id]) return loading[id];
    const files = HH.THEME_FILES[id];
    if (!files) return Promise.reject(new Error('unknown theme ' + id));
    loading[id] = files.reduce((p, f) => p.then(() => addScript(f)), Promise.resolve())
      .then(() => { if (!HH.themes[id]) throw new Error('theme not registered ' + id); return HH.themes[id]; })
      .finally(() => { delete loading[id]; });
    return loading[id];
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
