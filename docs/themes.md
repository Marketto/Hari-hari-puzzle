# Temi grafici condivisi (`src/themes/`)

Libreria di **mazzi di carte** e **icone** disegnati a mano in SVG, pensata per essere riusata da più giochi (oggi la
usa Hari Mahjong per i temi delle tessere). Ogni tema è un modulo piccolo, scaricato in **lazy load** solo quando
serve, che funziona offline come il resto dell'app.

## Struttura dei file
```
src/themes/
  index.js              registro HH.themes / HH.decks, HH.registerTheme, HH.registerDeck, HH.loadTheme, THEME_FILES
  mahjong-classic.js    tema "mahjong-classic": mazzo dots/bamboo/characters 1–9 + 15 icone (venti, draghi, fiori, stagioni)
  deck-siciliane.js     mazzo "siciliane": denari, coppe, bastoni, spade × 1–7, Fante, Cavallo, Re (40 carte)
  it-sicilia.js         tema "it-sicilia": il mazzo siciliane + 11 icone dell'isola
```
I disegni usano solo token di colore CSS (oggi `--mj-*`, definiti in `src/games/mahjong.css`, vedi "Convenzioni").
Il gioco che usa un tema decide come mostrarlo (cornici, numeri di gruppo, dimensioni): per il Mahjong lo fa
`src/games/mahjong-tiles.js`.

## Interfaccia
```js
// un mazzo (riusabile da più temi)
HH.registerDeck({
  id: 'siciliane',
  suits: ['denari', 'coppe', 'bastoni', 'spade'],
  ranks: [1, 2, 3, 4, 5, 6, 7, 'fante', 'cavallo', 're'],
  draw(suit, rank) { return '<g>…</g>'; },  // contenuto di <svg viewBox="0 0 60 80">
  label(suit, rank) { return '10'; },        // testo breve (valore nell'angolo), per aria-label
});
// un tema
HH.registerTheme({
  id: 'it-sicilia', name: 'mj_th_sicily',    // name = chiave i18n del nome visibile
  deck: HH.decks.siciliane,                  // facoltativo
  icons: ['etna', 'trinacria', /* … */],
  draw(iconId) { return '<g>…</g>'; },       // '' per un'icona sconosciuta
  label(iconId) { return ''; },              // facoltativo
});
HH.loadTheme('it-sicilia')                   // → Promise del tema (scarica i file di THEME_FILES se serve)
```
- `HH.themes[id]` e `HH.decks[id]`: i temi e i mazzi già registrati.
- `HH.THEME_FILES[id]`: i file di un tema in ordine di caricamento (prima il mazzo che usa).
- `HH.loadTheme(id)`: se il tema è già registrato risponde subito, altrimenti inserisce gli script in ordine (come
  `HH.loadGame`) e risolve quando il tema si è registrato; rifiuta se il file non si scarica (offline e mai scaricato).
- `index.js` è idempotente: se un altro gioco l'ha già caricato non fa nulla.

### Esempio da un altro gioco
Un memory con le carte siciliane (ipotetico `hari-scopa`):
```js
// catalog.js: index.js e i file del tema tra i file del gioco (o in extra, se si scaricano solo a richiesta)
{ id: 'scopa', name: 'Hari Scopa', since: 'X.Y.Z', rules: 'r_scopa',
  files: [...f('scopa.css', 'scopa-logic.js'), 'src/themes/index.js', ...f('scopa-ui.js')],
  extra: ['src/themes/deck-siciliane.js', 'src/themes/it-sicilia.js'] },

// scopa-ui.js
HH.loadTheme('it-sicilia').then((t) => {
  const card = (suit, rank) => `<svg viewBox="0 0 60 80" aria-hidden="true">${t.deck.draw(suit, rank)}</svg>`;
  el.innerHTML = t.deck.suits.map((s) => card(s, 7)).join('') + `<svg viewBox="0 0 60 80">${t.draw('etna')}</svg>`;
}).catch(() => { /* offline e mai scaricato: tema di riserva */ });
```
I token di colore devono essere disponibili nella pagina (oggi stanno in `mahjong.css`; vedi "Prossimi passi").

## Aggiungere un mazzo, passo per passo
1. Crea `src/themes/deck-<nome>.js` (stesso schema di `deck-siciliane.js`): uno script classico che chiama
   `HH.registerDeck({ id, suits, ranks, draw, label })`. Disegni nel riquadro 60×80, valore nell'angolo in alto a
   sinistra con `<text class="mj-ix" x="4.5" y="11.5">`.
2. Semi riconoscibili **per forma**, non solo per colore; figure con il simbolo del seme in mano.
3. Elencalo in `HH.THEME_FILES` dei temi che lo usano (prima del file del tema).
4. Aggiungilo tra i file (`files` o `extra`) dei giochi che lo usano in `src/games/catalog.js`.
5. Test: ogni carta `suits × ranks` disegnata, non vuota, tutte diverse, solo token definiti (il test
   "temi condivisi" di `tests/mahjong.test.mjs` controlla già ogni tema registrato in `THEME_FILES`).
6. Chiavi i18n: un mazzo da solo non ne ha bisogno (i nomi dei semi non compaiono). Se un gioco mostra il nome del mazzo
   o dei semi, una chiave per ciascuno in tutte le 43 righe di `src/i18n/locales.js` (es. `th_deck_<nome>`, `th_suit_<seme>`).

## Aggiungere un tema regionale, passo per passo
1. Scegli il mazzo (esistente o nuovo, vedi sopra) e 11 icone tipiche della regione che restino riconoscibili a
   ~25 px di larghezza (oggetti con una sagoma forte: un monumento, un cibo, un animale, un paesaggio).
2. Crea `src/themes/<paese>-<regione>.js` (es. `it-campania.js`) con `HH.registerTheme({ id, name, deck: HH.decks.<mazzo>, icons, draw })`.
3. Aggiungi `'<id>': ['src/themes/deck-<mazzo>.js', 'src/themes/<id>.js']` a `HH.THEME_FILES` in `index.js`.
4. Per il Mahjong: aggiungi una voce in `THEMES` di `src/games/mahjong-tiles.js` (3 semi × 9 valori al posto di
   cerchi/bambù/caratteri, 4 tessere al posto dei venti, 3 al posto dei draghi, 4 + 4 icone per fiori e stagioni),
   e i file in `extra` della voce `mahjong` del catalogo. Con più di due temi il pulsante del tema cicla su tutti.
5. Chiavi i18n necessarie, in tutte le 43 righe di `src/i18n/locales.js`:
   - il nome del tema (es. `mj_th_campania`), usato dal pulsante e nell'`aria-label`;
   - facoltative: i nomi delle icone (`th_<id>_<icona>`) se un gioco li mostra o li legge (oggi il Mahjong non lo fa).
6. Test: il test "temi condivisi" verifica interfaccia, icone e carte distinte; per il Mahjong il test dei temi
   verifica 42 disegni distinti e i token. Aggiorna la tavola delle tessere nella prova nel browser.
7. Documenta il tema nella tabella qui sotto (mazzo e significato di ogni icona) e nel file del gioco.

## Cache offline e file unico
- **Cache offline**: il service worker legge `src/games/catalog.js` e mette in cache, quando vengono scaricati, tutti i
  `files` e gli `extra` dei giochi (`GAME_FILES` in `sw.js`). Un tema elencato tra i file di un gioco va in cache
  quando si apre il gioco; uno in `extra` alla prima richiesta (`HH.loadTheme`). Hari Mahjong scarica il tema
  Siciliano in sottofondo 1,5 s dopo l'apertura, così è disponibile offline anche se non lo si è ancora scelto.
  I file di `src/themes/` **non** vanno in `SHELL` né in `index.html` (regola d'oro 1, lazy load).
- **File unico** (`npm run build`, `tools/build-inline.mjs`): inserisce tutti i `files` e gli `extra` del catalogo,
  quindi tutti i temi usati da un gioco sono già nel file e `HH.loadTheme` risponde subito.

## Convenzioni di disegno
- **Formato**: contenuto di `<svg viewBox="0 0 60 80">` (proporzione 3:4 di tessere e carte). Il gioco disegna il fondo
  della tessera/carta: il tema disegna solo il soggetto. Margine ~4 unità dai bordi; angolo in alto a sinistra libero
  per l'indice; angolo in basso a destra libero per il numero di gruppo che può aggiungere il gioco.
- **Colori solo da token CSS** (`var(--mj-*)` oggi): mai colori letterali, così valgono tema chiaro, scuro, alto
  contrasto e la palette per daltonici (Okabe-Ito, `[data-cvd]`). I test rifiutano `#rrggbb`, `rgb()` e token non definiti.
- **Contorni**: inchiostro `--mj-ink`, spessore ~1–1,3 unità; i simboli piccoli ripetuti compensano la scala.
- **Accessibilità senza colore**: semi diversi per forma; gruppi (fiori/stagioni) con cornici di forma diversa;
  niente informazione affidata al solo colore. Leggibili a ~25 px di larghezza (prova la tavola piccola).
- **Stile**: kawaii dell'app (faccine con occhi e guance rosa su alcuni soggetti, forme tonde), skill `kawaii-ui`.
- **Originalità**: illustrazioni **nuove**. Vietato copiare o ricalcare grafiche di editori di carte (Modiano, Dal Negro,
  ecc.), di app o di produttori di set di mahjong. I simboli tradizionali (semi, caratteri, Trinacria) sono di pubblico
  dominio e vanno ridisegnati da zero.
- **Testo**: niente font speciali; i caratteri cinesi sono tratti di pennello come percorsi SVG; numeri e lettere
  dell'indice con il font dell'app (`.mj-ix`).
- **Dimensione dei file**: sotto le 800 righe per file; un mazzo grande si divide (es. numerali e figure).

## Temi esistenti
### `mahjong-classic` (Classico)
Mazzo `mahjong-classic`: semi `dots` (cerchi: l'1 è un mochi con la faccina), `bamboo` (canne: l'1 è un uccellino),
`characters` (numero cinese sopra, 萬 rosso sotto), valori 1–9 con l'indice arabo nell'angolo.

| Icona | Significato |
|---|---|
| `wind-e`, `wind-s`, `wind-w`, `wind-n` | venti Est 東, Sud 南, Ovest 西, Nord 北 (lettera E/S/W/N nell'angolo) |
| `dragon-red`, `dragon-green`, `dragon-white` | draghi 中 (rosso), 发 (verde, forma semplificata), 白 (cornice blu) |
| `plum`, `orchid`, `chrysanthemum`, `bamboo-leaf` | i quattro fiori: pruno, orchidea, crisantemo, bambù |
| `spring`, `summer`, `autumn`, `winter` | le quattro stagioni: germoglio nel vasetto, sole con la faccina, foglia d'acero, fiocco di neve |

### `it-sicilia` (Siciliano)
Mazzo `siciliane`: denari (moneta d'oro con la rosetta), coppe (calice dorato con la fascia rossa), bastoni (randello
nodoso con la fogliolina), spade (spada azzurra con l'elsa d'oro), valori 1–7, **Fante** (8, paggio col berretto
piumato), **Cavallo** (9, testa di cavallino con la gualdrappa), **Re** (10, corona e barba bianca); le vesti hanno il
colore del seme (denari rosso, coppe blu, bastoni verde, spade viola) e il simbolo del seme in mano.

Nel Mahjong: denari, coppe e bastoni con 1–7, Cavallo e Re sostituiscono cerchi, bambù e caratteri (9 valori per
seme: il Fante resta fuori dai tre semi); i quattro venti sono le **spade** (Asso, Fante, Cavallo, Re); i draghi, i fiori
e le stagioni sono le icone qui sotto.

| Icona | Cosa rappresenta | Nel Mahjong |
|---|---|---|
| `etna` | l'Etna, il vulcano attivo più alto d'Europa (Catania): neve in cima, lava nel cratere, sbuffi di fumo e una faccina | drago |
| `trinacria` | la Trinacria, simbolo della Sicilia e della sua bandiera: testa (la Gorgone) con le spighe e le ali, tre gambe piegate per i tre capi dell'isola | drago |
| `carretto` | il carretto siciliano dipinto, con le fiancate colorate e la grande ruota a raggi | drago |
| `cannolo` | il cannolo: cialda fritta ripiena di ricotta, granella di pistacchio e ciliegina o scorza d'arancia candita | fiore (dolci) |
| `cassata` | la cassata: cupola di glassa bianca, marzapane verde e frutta candita | fiore (dolci) |
| `arancina` | l'arancina a punta, come a Catania: riso dorato e panato | fiore (dolci) |
| `granita` | granita con brioche "col tuppo", la colazione d'estate | fiore (dolci) |
| `fico-india` | il fico d'India: pale di cactus con le spine e i frutti | stagione (isola) |
| `limoni` | i limoni siciliani con le foglie e un fiore di zagara | stagione (isola) |
| `testa-di-moro` | la testa di moro, vaso di ceramica (Caltagirone, Sciacca) a forma di testa coronata con una pianta sopra | stagione (isola) |
| `lapa` | la "lapa", l'Ape a tre ruote dei mercati e delle campagne, carica di limoni | stagione (isola) |

## Prossimi passi (piano deciso)
- **19 regioni italiane** oltre alla Sicilia, ognuna con il suo **mazzo regionale**: napoletane, piacentine,
  trevigiane, bergamasche, bresciane, triestine, toscane, romagnole, sarde, piemontesi, genovesi, trentine,
  salisburghesi, valdostane…, e 11 icone tipiche per regione.
- **Le 85 regioni russe** con il **mazzo russo da 36 carte** (valori 6–10, J, Q, K, A = 9 ranghi, che coprono
  esattamente i 9 valori dei semi del Mahjong).
- Una **libreria di primitive di disegno condivise** (montagne, vulcani, cupole, piatti, animali…) ricolorate per
  regione, per tenere piccoli i file dei temi.
- Token di colore propri dei temi (es. `--th-*` in un CSS caricato con `src/themes/`), oggi presi da `--mj-*` di
  `mahjong.css`, così un altro gioco può usare i temi senza caricare il CSS del Mahjong.
