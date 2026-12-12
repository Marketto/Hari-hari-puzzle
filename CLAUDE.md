# Hari Hari Puzzle — guida per agenti

PWA kawaii di puzzle logici, **100% offline**, installabile su Android, mascotte **Hari** (riccio).
Vanilla JS senza build obbligatoria: ogni file in `src/` è uno script classico che registra moduli su `window.HH`.

## Regole d'oro
1. **Offline first + lazy load**: nessuna chiamata esterna a runtime (anche i font sono nell'app, `assets/fonts/`), con UNA eccezione: le statistiche anonime facoltative di `src/core/usage.js` (GoatCounter, solo con codice configurato e consenso esplicito del giocatore; vedi `docs/privacy.md`). I giochi sono moduli scaricati solo quando li si apre: i loro file stanno in `src/games/catalog.js` (non in `index.html` né in `SHELL`), poi `npm run cards` rigenera `cards.js`/`tokens.css`. File del nucleo: in `SHELL` di `sw.js` e nello script-list di `index.html`.
2. **Logica separata dalla UI**: `src/games/<id>-logic.js` è puro (niente DOM) e testabile da Node; `<id>-ui.js` disegna.
3. **Ogni livello deve essere risolvibile** (e a soluzione unica dove il genere lo prevede), con unit test in `tests/<gioco>.test.mjs` che usano un oracolo indipendente dal generatore.
4. **i18n completo**: ogni stringa visibile passa da `HH.i18n.t(key)`. Una chiave nuova va in tutte le 43 righe di `src/i18n/locales.js`.
5. **Token di design**: colori solo tramite variabili in `src/styles.css` (tema chiaro + scuro). Mai colori letterali nei componenti.
6. **Ogni gioco salva la partita**: `snapshot()` serializzabile + `create(el, ctx, saved)`; chiama `ctx.changed()` dopo ogni mossa; espone `progress(s)` (0..1) che guida musica e messaggi.
7. Prima di chiudere un task: `npm test` (unit test + i18n-check + privacy-check) e `npm run build`.
8. **Consegna = commit + push su `main`**: il workflow `pages.yml` pubblica su https://marketto.github.io/Hari-hari-puzzle/.
   Non inviare file o anteprime in chat. Prima del push: incrementa `VERSION` in `sw.js`, `version` in `package.json` e `HH.VERSION` in `src/core/core.js` (un test li confronta; senza, i telefoni
   non ricevono l'aggiornamento automatico), autore commit `Marketto <Marketto@users.noreply.github.com>` (repo pubblico: mai email o dati personali),
   poi attendi l'esito del deploy e verifica che `sw.js` online riporti la nuova versione.
9. **Eccezioni alle regole comuni R01–R20** (scelte del proprietario): la musica di sottofondo parte accesa (R16), con il pulsante sempre visibile per spegnerla e la scelta ricordata.
10. **Pulizia**: file temporanei, report, schermate e copie di prova li cancella a fine attività chi li ha creati (agente, skill, strumento, test), quando non servono più; restano solo gli archivi voluti (es. `docs/proposte/`).

## Router — da richiesta a skill/agente

| Se la richiesta parla di… | Skill da caricare | Agente | Tool |
|---|---|---|---|
| nuovo gioco, variante, regole | `add-game` + `puzzle-generator` | `game-designer` | `npm test` |
| difficoltà, livelli, generatori, solver | `puzzle-generator` | `game-designer` | `npm test`, `npm run bench` |
| testi, traduzioni, nuova lingua, RTL | `i18n` | `i18n-translator` | `tools/i18n-check.mjs` |
| grafica, animazioni, mascotte, tema | `kawaii-ui` | — | `tools/gen-icons.mjs`, `tools/rasterize-icons.py` |
| musica, suoni, frasi di Hari | `audio-music` (+ `i18n` per le frasi) | — | `node --test tests/music.test.mjs` |
| APK, Play Store, PWA, icone, offline | `android-release` | `release-android` | `tools/build-inline.mjs` |
| bug, regressioni, verifica prima del merge | `qa-check` | `qa-tester` | tutti |
| richiesta ambigua o multi-area | — | `router` | — |

Il file di dettaglio di ogni skill è in `.claude/skills/<nome>/SKILL.md`; gli agenti in `.claude/agents/`.

## Mappa del codice
```
index.html                 shell + ordine degli script
sw.js                      service worker (cache offline)
manifest.webmanifest       PWA (installazione Android)
src/app.js                 stato, apertura/chiusura del gioco, hud, vittoria e sconfitta, tutorial, avvio
src/core/ui.js             icone, fragoline, formati (HH.ui), condivisi dalla shell
src/core/home.js           home: card, Riprendi, viste, Progressi, lingue, Condividi, domanda statistiche
src/core/fullscreen.js     schermo intero dei giochi, velo, menu del logo, adattamento alla misura
src/core/updates.js        installazione PWA, aggiornamenti del service worker, autoriparazione (heal)
src/core/core.js           HH.store (localStorage) · HH.i18n
src/core/fx.js             sfondo animato · coriandoli · suoni WebAudio
src/core/usage.js          tempo di gioco locale + statistiche anonime facoltative (GoatCounter, con consenso)
src/core/mascot.js         SVG di Hari (grande e mini)
src/core/audio.js          musica generativa ed effetti (HH.music, sfx)
src/core/legal.js          avviso legale al primo avvio, privacy e licenze (testi in src/i18n/legal/)
src/core/transition.js     transizioni animate entrando e uscendo dai giochi
src/core/wizard.js · .css  guida della home al primo avvio e novità dopo un aggiornamento
src/net/                   multigiocatore in rete locale (abbinamento col suono/QR, WebRTC), lazy load
src/games/*-logic.js       logica pura dei giochi
src/games/*-ui.js          interfaccia dei giochi, si registra in HH.games
src/games/catalog.js       elenco dei giochi e dei loro file + HH.loadGame (lazy load)
src/themes/                temi grafici condivisi (mazzi di carte, icone regionali): HH.themes / HH.loadTheme, lazy load — vedi docs/themes.md
src/games/cards.js · tokens.css   GENERATI (npm run cards): illustrazioni e colori delle card
src/i18n/locales.js        43 lingue (≈2,8 MB: mai per intero, grep -n sulla chiave)
tools/                     script di sviluppo (vedi docs/tools.md)
docs/                      documentazione strutturata
```

## Comandi
- `npm run dev` — server locale su http://localhost:5173
- `npm test` — unit test (`tests/*.test.mjs`) + controllo traduzioni + `tools/privacy-check.mjs` (niente email o segreti nel repo pubblico) · `npm run bench` — benchmark dei generatori (`tools/selftest.mjs`)
- `npm run build` — `dist/hari-hari-puzzle.html` (file unico) e `dist/artifact.html`
- `npm run icons` — rigenera le icone dalla mascotte
- `npm run cards` — rigenera illustrazioni e token delle card dopo aver toccato `art` o i colori di un gioco

Stato e priorità: `TODO.md` (lavoro corrente) · `ROADMAP.md` (versioni).
