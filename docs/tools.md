# Tool e struttura agentica

## Script (`tools/`)
| Script | Cosa fa |
|---|---|
| `../tests/*.test.mjs` | Unit test (`node --test`): livelli Hedgedoku validati da solver indipendente, Boba, Lantern, i18n. Lanciati da `npm test` |
| `../tests/_sw.mjs` | Banco di prova del service worker: esegue `sw.js` in un contesto `vm` con `self`, `caches`, `fetch`, `clients`, `registration` e `importScripts` finti e chiama i gestori `install`/`activate`/`fetch`/`message` (usato da `sw.test.mjs` e `usage.test.mjs`) |
| `selftest.mjs` | Benchmark rapido dei generatori (`npm run bench`); per i giochi di carte: una mano intera tra bot esperti per numero di giocatori e variante (scopa, briscola, tresette, rubamazzo), forza dei bot (esperto contro facile e normale; briscola esperta ≥ 60 % contro il normale), generatore "solo partite risolvibili" del solitario e percentuale di distribuzioni risolte dal solver; Hari Calcio Manager: mondo nuovo, partite per 4 coppie di forze, 2000 partite alla pari (media dei gol), stagioni intere col bilancio |
| `i18n-check.mjs` | Ogni lingua ha tutte le chiavi, nessun vuoto, lingue obbligatorie presenti |
| `privacy-check.mjs` | Repo pubblico: nessuna email personale (ammesse solo le «noreply»), token o chiavi nei file tracciati, nessun `.env`. Lanciato da `npm test` |
| `build-inline.mjs` | Fonde CSS, JS e i font della shell (data URI) in `dist/hari-hari-puzzle.html` (file unico) e `dist/artifact.html` |
| `gen-icons.mjs` | Icone SVG (standard, maskable, mascotte) dal disegno di Hari |
| `rasterize-icons.py` | PNG 180/192/512 + maskable (richiede `pip install cairosvg`) |
| `serve.mjs` | Server statico locale senza dipendenze (`node tools/serve.mjs [porta]`) |
| `fonts-import.mjs` | Font dell'app: copia i woff2 dai pacchetti @fontsource (scaricati con `npm pack`) in `assets/fonts/`, scrive `fonts.css` e `fonts-ja.css` e le licenze OFL in `docs/licenses/` (vedi "Tipografia" in [design-system.md](design-system.md)) |
| `legal-import.mjs` | Testi legali: importa chiavi `lg_*` e traduzioni, genera `src/i18n/legal/<lang>.js` e `licenses.js` (elenco unico dei componenti); `--export DIR` esporta i testi attuali in JSON da modificare e reimportare, vedi [legal.md](legal.md) |
| `legal-e2e.mjs` | Prova dell'avviso legale con Playwright: primo avvio in it/ja/ar, tre caselle, chiaro/scuro, verticale/orizzontale (anche 402×874 e 874×402), sotto-viste, riaccettazione dopo la v1, accettazione → statistiche, piè di pagina, partita ripresa, file unico (`--port`, `--shots DIR`) |
| `themes-e2e.mjs` | Prova dei temi condivisi con Playwright: tavole delle 20 regioni italiane (42 tessere del Mahjong a 44 e 28 px, chiaro e alcune in scuro) e dei 17 mazzi (40 carte + dorso; russo 36), Russia (`ru-tables`: tavola di ognuno degli 85 soggetti; `ru-sheets`: fogli di contatto per distretto; `ru-picker`: elenco per distretto in it, ru, ar; `ru-game`: partita con la Carelia), elenco dei temi nel Mahjong (ordine, ricerca, anteprima, scelta ricordata), offline col service worker, console senza errori (`--port`, `--shots DIR`, `--only tables\|decks\|game\|offline\|ru-tables\|ru-sheets\|ru-picker\|ru-game`) |
| `mp-demo.html` | Demo del multigiocatore (due ricci e una fragola): `http://localhost:5173/tools/mp-demo.html` |
| `mp-e2e.mjs` | Prova reale del multigiocatore con Playwright: due Chromium, microfono e fotocamera finti, percorsi suono/QR/codice, screenshot (`--shots DIR`) |
| `street-e2e.mjs` | Prova reale di Hari Snack Street a due (modulo HH.mp vero, abbinamento col suono): viste coerenti, input dell'ospite, vittoria su entrambi, caduta del link → Kiki CPU (`--port`, `--shots DIR`) |
| `rally-e2e.mjs` | Prova reale di Hari Rally a due (modulo HH.mp vero, abbinamento col suono): scelta del kart, input dell'ospite, viste coerenti, pausa/ripresa, stessa classifica, vittoria o rivincita, uscita dell'ospite → il suo kart all'IA, secondo abbinamento e link che cade davvero (pagina dell'ospite chiusa a metà gara) → kart all'IA sull'host (`--port`, `--shots DIR`, `--w`, `--h`) |

## Struttura agentica (Claude Code)
```
CLAUDE.md (AGENTS.md rimanda qui) regole d'oro + tabella ROUTER (richiesta → skill → agente → tool)
.claude/agents/
  router.md                  scompone richieste multi-area e delega
  game-designer.md           nuovi giochi, generatori, solver
  i18n-translator.md         43 lingue
  qa-tester.md               verifica finale, chiude ogni flusso
  release-android.md         Pages, Bubblewrap, versioni
.claude/skills/
  add-game/                  contratto e passi per aggiungere un gioco
  puzzle-generator/          strategie di generazione e unicità
  i18n/                      chiavi, lingue, RTL
  kawaii-ui/                 stile visivo e mascotte
  android-release/           PWA → APK/AAB
  qa-check/                  checklist manuale e automatica
  audio-music/               brani generativi, effetti, frasi di Hari
TODO.md                      lavoro corrente (In corso / Prossimo / Fatto / Verifiche)
ROADMAP.md                   versioni pianificate
```

Flusso tipico: richiesta → `router` produce piano → agenti specialisti eseguono con le skill → `qa-tester` verifica → aggiornamento di `TODO.md`.

## Hook consigliato (opzionale)
In `.claude/settings.json` puoi far girare il controllo traduzioni a ogni modifica di `locales.js`:
```json
{
  "permissions": { "allow": ["Bash(npm test)", "Bash(npm run build)", "Bash(node tools/*)"] },
  "hooks": { "PostToolUse": [{ "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "node tools/i18n-check.mjs" }] }] }
}
```

## gen-cards.mjs (`npm run cards`)
Genera `src/games/cards.js` (illustrazioni SVG delle card, estratte da `art()` di ogni gioco) e `src/games/tokens.css` (token di colore dei giochi in tema chiaro/scuro + regole CSS usate dalle illustrazioni). Va rilanciato dopo aver cambiato `art`, colori o nome di un gioco; un test controlla che i file siano aggiornati.

## Mappe reali di Hari Taxi (OpenStreetMap)
Solo per lo sviluppo: il gioco non scarica mai nulla, i dati derivati sono file statici caricati in lazy load.
| Script | Cosa fa |
|---|---|
| `osm-taxi-maps.mjs` | Configurazione delle mappe: area scaricata (`bbox`) e usata (`crop`), metri per casella, semi del mare/lago, luoghi notevoli attesi (`marks`), luoghi con un tipo proprio cercati per nome (`special`, con `at` per spostare l'icona), stile grafico (`style: 'stone'`), ordine dei punti di partenza dei livelli |
| `osm-taxi-fetch.mjs` | `node tools/osm-taxi-fetch.mjs --cache DIR [id…]`: scarica dall'API OSM 0.6 a tasselli da 0,01° (divisi in 4 se l'API risponde 400), in sequenza con pausa di ~1 s, User-Agent descrittivo, mai due volte lo stesso tassello. Dietro un proxy: `NODE_USE_ENV_PROXY=1` |
| `osm-xml.mjs` | Lettore minimo dell'XML OSM (nodi, vie, relazioni), fonde i tasselli per id |
| `osm-taxi.mjs` | `node tools/osm-taxi.mjs --cache DIR [id…] [--png DIR]`: dall'XML in cache a `src/games/drive-map-<id>.js` (zone a corse, grafo stradale con i ponti sopra l'acqua, edifici, pontili/binari/castelli/fonti, luoghi, nomi; varint + base64) e `src/games/drive-maps.js` (elenco e anteprime). `--png` salva il raster per un controllo a occhio. Stampa dimensioni e statistiche |
| `drive-maps-e2e.mjs` | Prova reale con Playwright: selettore a 4 mappe, Ostia (lungomare, Pontile, spiaggia), Desenzano (porto, lago, castello), Ortigia (Ponte Umbertino e Santa Lucia, Duomo, Fonte Aretusa, Porto Grande, Castello Maniace, Tempio di Apollo), minimappa, un livello vinto dal bot su ogni mappa, tema scuro, schermo intero orizzontale, nessun errore in console (`--port`, `--shots DIR`; `E2E_VERBOSE=1` stampa subito gli errori della pagina) |
| `metro-cities.mjs` | `node tools/metro-cities.mjs`: le 20 città di Hari Metro (forme disegnate a mano in unità di mappa) → `src/games/metro-city-<id>.js`; Ostia ricavata dai dati OSM di `drive-map-ostia.js` (contorni del mare, Tevere e Canale dei Pescatori). Un test controlla che i file siano aggiornati |
| `munch-e2e.mjs` | Prova reale di Hari Merenda con Playwright: presentazione e tocchi veri (levetta, sguardo, lancio anche a due dita), un coniglietto sfamato, mappa, una foto per livello in orizzontale e verticale, chiaro e scuro, ogni animale e boss 3D da vicino (fronte, tre quarti, profilo) e mentre dorme, gallerie, occlusione, boss sveglio → addormentato → uscita → vittoria, arabo, ripresa dopo la chiusura, pausa automatica, fps e tempo del fotogramma con boss + 10 animali anche con la CPU rallentata 4× (`--port`, `--shots DIR`) |
| `fm-e2e.mjs` | Prova reale di Hari Calcio Manager con Playwright: carriera nuova, scambio in formazione con due tocchi, modulo, acquisto; una giornata col risultato immediato, una guardata (pausa, cambio, ripresa dopo il ricaricamento a metà partita) e una giocata con tocchi veri (levetta + Tiro) fino a un gol; resto della stagione, promozioni e retrocessioni, vittoria, stagione 2; viste orizzontale/verticale, chiaro/scuro, arabo; JavaScript per fotogramma anche con la CPU rallentata 4×; console senza errori (`--port`, `--shots DIR`) |
| `munch-maps.mjs` | Costruttore delle mappe di Hari Merenda (rettangoli scavati in una griglia di muri): genera `src/games/munch-levels-a.js` e `-b.js` (`--print` le stampa). Dopo una modifica: `node --test tests/munch.test.mjs` (oracolo, larghezza minima, bot) |
| `metro-e2e.mjs` | Prova reale di Hari Metro con Playwright: scelta della città, linee disegnate con veri tocchi (CDP), allungamento dal tappo, Venezia/Ostia/Parigi col bot in pagina, premio della settimana, fine partita, ripresa, arabo, tempo di disegno a fine partita, foglio con tutte le mappe (`--port`, `--shots DIR`) |
| `cards-e2e.mjs` | Prova reale dei giochi di carte con Playwright e tocchi veri. Fase 1: una partita intera di Hari Scopa (carte napoletane) e di Hari Briscola (piacentine) contro il computer, spiegazione e scelta della presa, riepiloghi, vittoria o rivincita; verticale e orizzontale, chiaro e scuro, arabo, 3 e 4 giocatori, scopone, segnali tra compagni, mazzi siciliane, salisburghesi e piemontesi scelti dall'elenco con la ricerca, ripresa dopo il ricaricamento; partita in rete tra due contesti col modulo `HH.mp` vero (melodia girata tra le pagine), uscita del client (il computer prende il posto). Fase 2 (`--only solo2\|views2\|sol\|net2`): partite intere di Hari Tresette (a coppie, accusi e segnali) e Hari Rubamazzo (a 3, furti) coi tocchi, pulsante "Accusa" e fumetto dell'accuso, tresette a 2 con la pescata, arabo e ripresa, rubamazzo a 4 in orizzontale, Hari Solitario vinto (Klondike e Piramide) con l'aiuto del solver facendo ogni mossa coi tocchi e i trascinamenti veri (eventi touch), suggerimento e annulla, tresette in rete col compagno nell'altra pagina; console senza errori. `node tools/serve.mjs 5284 &` poi `--port 5284`, `--shots DIR`, `--only solo\|views\|net\|solo2\|views2\|sol\|net2`. Nucleo: [cards.md](cards.md) |
| `gen-atlas.mjs` | `GEO_SRC=/tmp/geo node tools/gen-atlas.mjs`: dati di Hari Atlas (paesi, nomi CLDR e capitali Wikidata in 43 lingue, mappa Natural Earth, bandiere flag-icons) → `src/games/atlas-data.js`, `atlas-map.js`, `atlas-flags.js`. Pacchetti e query da preparare: [games/atlas.md](games/atlas.md) |
| `atlas-e2e.mjs` | Prova reale di Hari Atlas con Playwright e tocchi veri: una partita vinta per ciascuna delle cinque prove (risposta e coppia sbagliate, tocco sul mare, zoom), livelli alti con il mondo intero, scuro, telefono girato, arabo e giapponese, ripresa dopo il ricaricamento, console senza errori. `node tools/serve.mjs 5281 &` poi `--port 5281`, `--shots DIR` |
| `mahjong-e2e.mjs` | Prova reale di Hari Mahjong con Playwright e tocchi veri: tessera bloccata, suggerimento, vittoria del livello 1, tartaruga in verticale/orizzontale e chiaro/scuro, zoom, tema Siciliano scaricato con `HH.loadTheme` e ricordato (variante siciliana della musica), nessuna mossa → rimescolo, ripresa dopo il ricaricamento, arabo, console senza errori. `node tools/serve.mjs 5279 &` poi `--port 5279`, `--shots DIR`. Temi condivisi: [themes.md](themes.md) |
| `lifecycle-e2e.mjs` | Ciclo di vita dei giochi con Playwright: Memory risolta e uscita durante il ritardo → alla riapertura vittoria assegnata una sola volta (livello +1); uscendo da Fishing e Colors `destroy()` ferma subito RAF, sensori e voce (spie). `node tools/serve.mjs 5240 &` poi `--port 5240`, `--shots DIR` |
| `fullscreen-e2e.mjs` | Prova con Playwright Chromium dello schermo intero come unica modalità dei giochi: apertura dalla card, indietro/Esc → home con una sola transizione e un solo indietro della history, cambio d'app (pagina nascosta prima o dopo l'uscita) → velo e ripresa della stessa partita, ripresa all'avvio, blocco dell'orizzontale di Rally e Street riapplicato, richiesta rifiutata → pseudo-schermo intero, RTL, nessun errore in console (`--port`, `--shots DIR`) |

Attribuzione e licenza dei dati: `docs/osm-attribution.md`. Dopo aver rigenerato: `npm test` (dimensioni, connessione,
raggiungibilità, bot) e `npm run build`.

Modulo 3D condiviso in software (cel shading come Hari Rally, per i giochi che disegnano in un buffer di pixel): vedi [`render3d.md`](render3d.md).
