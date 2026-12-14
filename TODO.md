# TODO

## In corso
- [x] Repo pubblico collegato: https://github.com/Marketto/Hari-hari-puzzle (autori commit anonimizzati con noreply GitHub)
- [x] GitHub Pages attivo: https://marketto.github.io/Hari-hari-puzzle/ (deploy automatico a ogni push su `main`)
- [ ] Prova di installazione su un telefono Android reale (trascinamento ✕ e animazione travaso al tatto)
- [ ] Hari Home su telefono: fluidità del canvas (~30 fps), dimensione dei tocchi nel menu radiale e nel catalogo

## In revisione (prossima versione)

## Prossimo
- [ ] Multigiocatore: riprovare l'abbinamento tra due Android veri dopo la v0.40.2 (suono e QR); se fallisce ancora, provare con l'hotspot di uno dei due (isolamento dei client sul router)
- [ ] Giochi di carte su telefono vero: ventaglio a 10 carte (scopone, tresette), trascinamento delle scale nel Klondike, rete tra due telefoni
- [ ] Temi russi: revisione madrelingua dei nomi delle regioni (lv, lt, hu, be e lingue minori), r_mahjong nelle 41 lingue diverse da it/en (cita ancora solo le regioni italiane), icone deboli a 28 px (giocattoli d'argilla, petroglifi, leone di Vladimir), fatti da ricontrollare (elenco in docs/themes.md)
- [ ] Hari Merenda su telefono vero: comodità di levetta e sguardo, fps reali, leggibilità in verticale, difficoltà per un giocatore umano
- [ ] Hari Mahjong su telefono vero: leggibilità delle tessere in verticale sulle forme grandi (tartaruga, Etna)
- [ ] Hari Metro su telefono vero: precisione dei trascinamenti su stazioni vicine, leggibilità a fine partita in verticale (Londra, Parigi), fluidità
- [ ] Hari Express su telefono vero (fluidità, comandi di costruzione)
- [ ] Hari Express fase 2: navi e porti, dirigibili, invecchiamento e guasti, primi avversari, livelli 7–12
- [ ] Hari Express fase 3: modulo condiviso `src/maps/` (Hari Taxi spostato su di esso), mappe reali Ostia, Desenzano, Ortigia, avversari con tutti i mezzi, livelli 13–18
- [ ] Hari Express: treno con «aspetta il pieno» può restare fermo se la merce smette di arrivare (bilanciamento)
- [ ] Provare su telefono vero: uscita da Rally/Street in rete (l'altro telefono passa all'IA subito)
- [ ] Guida della home, alto contrasto e colori per daltonici su telefono vero (Android e iPhone, anche in arabo)
- [ ] Font inclusi su telefono vero: primo avvio offline, giapponese scaricato al primo uso
- [ ] Schermo intero unico su telefono vero (indietro, cambio app, blocco schermo)
- [ ] Transizioni su telefono vero (fluidità)
- [ ] Colori su telefono vero (voci di sistema per lingua)
- [ ] Pesca su telefono vero (sensori, iPhone permesso)
- [ ] Aggiornamento su iPhone vero (Chrome iOS) da una versione vecchia
- [ ] Avviso legale su telefono vero
- [ ] Ortigia su telefono vero: leggibilità dei cartelli nel centro storico fitto, fluidità vicino ai ponti
- [ ] Hari Taxi, mappe reali su telefono vero: fluidità del canvas nelle zone dense, leggibilità dei cartelli
- [ ] Rally a due su telefoni veri: tempo di costruzione della pista al via (il link aspetta fino a 60 s), comodità dei
  comandi sullo schermo diviso a 800 × 380, fluidità di due viste su un tablet medio
- [ ] Hari Snack Street su telefono vero: levetta e pulsanti col pollice, schermo diviso in due su tablet, fluidità del canvas
- [ ] Multigiocatore su telefoni veri: abbinamento col suono in una stanza vera (volume, distanza, rumore), QR con fotocamera, reti ospiti/hotspot, iOS
- [ ] Hari Rally 3 su telefono vero: comodità dei pedali col tocco multiplo, sensibilità del trascinamento, fluidità con 4 kart vicini
- [ ] Hari Sudoku su telefono vero: comodità del tastierino in una riga a 360 px e del layout a schermo intero col telefono girato
- [ ] Hari Escape su telefono vero: comodità dei tocchi su oggetti piccoli (quadri e indizi appesi) e leggibilità degli indizi in miniatura
- [ ] Hari Airlines su telefono: comodità del trascinamento dei bagagli e altezza della cabina a 6 file nella fase bagagli
- [ ] Hari Taxi su telefono: fluidità del canvas nei livelli grandi e comodità della levetta
- [ ] Hari Rally su telefono vero: fluidità (pixel ratio adattivo), taratura dei sensori in orizzontale
- [ ] Altri giochi dalla lista proposte (Hari Push / Sokoban, Mochi Slide, Candy Code…)
- [ ] Hedgedoku: pulsante suggerimento (usa `logicSolve` per indicare la prossima deduzione) e ✕ automatiche opzionali
- [ ] Boba Sort: "+1 bicchiere" una volta per livello
- [ ] Impostazioni: tema chiaro/scuro/sistema, vibrazione, azzera progressi
- [ ] Revisione madrelingua: mt, ga, cy, lb, eu, is (in particolare i nomi di attrezzi/guasti di Fix-It House)

## Fatto (v0.43.2)
- [x] Hari Atlas: 3 cuori, ogni errore ne costa uno e al terzo si ricomincia il livello (prima si vinceva sempre); fragoline 3/2/1 con 0/1/2 errori; tolto l'aiuto di Hari dopo 3 tocchi sbagliati sulla mappa (`at_reveal`), `tu_atlas_4` aggiornata in 43 lingue. Salvataggi della 0.43.0 ripresi con i cuori pieni
- [x] Schermo intero: il numero del livello nel logo si aggiorna dopo «Livello seguente» (restava quello di apertura, in tutti i giochi)

## Fatto (v0.43.1)
- [x] Hari Atlas: bandiere ridotte senza deformazioni (stelle di Cina, Turchia, Vietnam…, stelle della Nuova Zelanda che sparivano): precisione dei numeri scelta per ogni bandiera confrontando il disegno in Chromium con l'originale (`tools/gen-atlas.mjs --flags`), test che lo controlla

## Fatto (v0.43.0)
- [x] **Hari Atlas** (`atlas`): gioco di geografia a livelli con cinque prove alternate a caso (bandiera → paese, bandiere ↔ nomi, nomi sulla mappa politica, paesi ↔ capitali, bandiere sulla mappa); difficoltà crescente (paesi meno noti, più domande, risposte dello stesso continente, mappa di un continente e poi del mondo, paesi più piccoli). 195 paesi, nomi (CLDR) e capitali (Wikidata) in 43 lingue, mappa Natural Earth con zoom, bandiere flag-icons. 25 chiavi nuove in 43 lingue (`r_atlas`, `tu_atlas_*`, `at_*`: revisione madrelingua). Docs `docs/games/atlas.md`, test `tests/atlas.test.mjs`, prova `tools/atlas-e2e.mjs`. Da verificare su telefono vero: tocchi sui paesi piccoli (Europa, Caraibi), zoom con due dita, nomi lunghi nei pulsanti

## Fatto (v0.42.0)
- [x] **Hari Calcio Manager: fuorigioco e rigori**. Fuorigioco nel motore unico (posizione al passaggio di un compagno, punito al primo tocco, niente su rimessa laterale/dal fondo/angolo, punizione indiretta per la difesa), attaccanti sul filo e difesa che sale; bandierina del guardalinee, riga e "Fuorigioco!" di Hari, conteggio a fine partita. Rigori per i falli in area con sequenza leggibile; nel modo Gioca si tirano (levetta + Tiro o trascinamento, mirino) e si parano (tuffo ← ● →). Lotteria dei rigori della coppa guardabile e giocabile (5 + oltranza, chiusura anticipata); col risultato immediato simulata con la stessa regola. 10 chiavi nuove in 43 lingue (`fm_offside`, `fm_pen`, `fm_h_offside`, `fm_h_pen`, `fm_h_so`, `fm_pk_aim`, `fm_pk_dive`, `fm_dive`, `fm_pk_stay`, `fm_h_pkmiss`: revisione madrelingua). Da verificare su telefono vero: leggibilità della bandierina e dei pulsanti del tuffo, comodità della mira col pollice; bilanciamento dei moduli (3-5-2 e 4-5-1 più deboli)

## Fatto (v0.41.1)
- [x] Home: i giochi «Nuovo!» stanno in cima all'elenco (tranne in ordine alfabetico) finché non li apri, così si vedono subito dopo l'aggiornamento

## Fatto (v0.41.0)
- [x] **Hari Calcio Manager** (`fm`): gestionale di calcio con calciatori-animali, 2 divisioni + coppa, formazione e tattica, allenamenti, mercato e bilancio; partite col risultato immediato, guardate dall'alto o giocate (levetta + passaggio/tiro con after-touch). Docs `docs/games/fm.md`, test `tests/fm.test.mjs`, prova `tools/fm-e2e.mjs`. Da verificare su telefono vero: fps reali in Guarda e Gioca, comodità della levetta e del tiro caricato, leggibilità degli sprite in verticale; revisione madrelingua delle 41 traduzioni diverse da it/en

## Fatto (v0.40.6)
- [x] Home: ogni card mostra il tempo di gioco di quel gioco; l'ordinamento di base è dal più giocato al meno giocato. Il tempo di gioco non conta in pausa (velo e pause interne dei giochi in tempo reale: Metro, Merenda), con l'app in sottofondo o lo schermo spento, e dopo 3 minuti senza tocchi

## Fatto (v0.40.3)
- [x] Home: tolta la vista a carosello (Cover Flow); nuovo ordinamento dei giochi: predefinito, per nome (alfabetico nella lingua dell'app, senza "Hari"), per tempo di gioco; scelta ricordata; guida della home aggiornata in 43 lingue

## Fatto (v0.40.2)
- [x] Multigiocatore: offerta e risposta preparate con microfono o fotocamera accesi (prima nascevano senza cattura: IP nascosti dietro nomi .local che molti Android non risolvono, e il collegamento falliva anche col QR); l'ospite ricanta solo quando risente l'offerta e tutti aspettano che l'altro finisca prima di cantare (niente più canzoni sovrapposte)
- [x] Giochi di carte: con una carta scelta si tocca direttamente la carta del tavolo (o il mazzetto) da prendere quando ci sono più prese

## Fatto (v0.40.1)
- [x] Giochi di carte: l'elenco dei mazzi (e le finestre di opzioni e riepilogo) usciva dallo schermo e non scorreva su telefono: ora sta dentro lo schermo e scorre col dito; controllo nel test nel browser

## Fatto (v0.40.0)
- [x] Giochi di carte, fase 2 (branch `wip/cards2`): **Hari Tresette** (a 4 a coppie o a 2 con la pescata, rispondere al seme, punti in terzi, accusi napoletana e buongioco col pulsante "Accusa", segnali busso/volo/striscio contro il computer), **Hari Rubamazzo** (da 2 a 4, ognuno per sé, prese e furti dei mazzetti, varianti somma e "tutte le uguali") e **Hari Solitario** (Klondike a 40 carte con semi diversi e Piramide dell'11, solo partite risolvibili col solver, suggerimento, annulla, in fondazione, trascinamento); computer a 3 livelli e multigiocatore per tresette e rubamazzo; briscola esperta a 2 col Monte Carlo (63 % contro il normale); 75 chiavi i18n in 43 lingue da far rivedere (`i18n-translator`, termini del tresette in italiano); da provare su telefono vero: ventaglio a 10 carte del tresette in verticale, trascinamento delle scale del Klondike, rete tra due telefoni veri. Vedi docs/cards.md

## Fatto (v0.39.0)
- [x] Giochi di carte, fase 1 (branch `wip/cards1`): nucleo comune `src/cards/` (logica, rete a turni su `HH.mp` con ospite autoritativo, tavolo, scelta del mazzo condivisa) e **Hari Scopa** + **Hari Briscola** con computer a 3 livelli e multigiocatore; 96 chiavi i18n in 43 lingue da far rivedere (`i18n-translator`, termini della scopa lasciati in italiano); da provare su telefono vero: comodità del ventaglio con 10 carte (scopone) in verticale, rete tra due telefoni veri. Vedi docs/cards.md

## Fatto (v0.38.0)
- [x] Hari Merenda 2 (branch `wip/munch2`): animali e boss in 3D cel shaded (`toon3d.js` condiviso, stessa tecnica di Rally in software, z-buffer per pixel, LOD), animazioni (camminata/salto/volo/scivolata/palla, mangia, sbadiglia, dorme col respiro, attacchi dei boss con anticipazioni), niente compenetrazioni (Hari, animali, boss, lanci; test di stress), 8 livelli ridisegnati larghi (corridoi ≥ 3, controllo dell'oracolo), salvataggi delle mappe vecchie ripartono dall'inizio del livello. Da provare su telefono vero: fps con molti animali vicini (caso peggiore 13–25 ms a CPU 4×)

## Fatto (v0.37.0)
- [x] Temi regionali russi (branch `wip/themes-ru`): 85 soggetti federali per distretto (Crimea e Sebastopoli nel gruppo a parte "territorio conteso"), mazzo russo da 36 carte, primitive russe, sezione Russia nell'elenco delle tessere di Hari Mahjong, variante russa del brano; 97 chiavi i18n da far rivedere (`i18n-translator`). Vedi docs/themes.md

## Fatto (v0.36.0)
- [x] Hari Merenda (`munch`, branch `wip/munch`): avventura in prima persona senza violenza (raycasting con altezze su canvas 2D), 8 livelli disegnati a mano, 13 animali, 8 boss, 5 lanciamerenda, oracolo BFS e bot che finisce ogni livello; da provare su telefono vero (comodità di levetta e sguardo, fps, leggibilità in verticale) prima del merge

## Fatto (v0.35.0)
- [x] Temi regionali italiani (branch `wip/themes-it`): 20 regioni in `src/themes/it-*.js` (15 icone ciascuna), 16 mazzi
  regionali da 40 carte + dorso (`deck-kit.js` parametrico: semi italiani separati e intrecciati, francesi, tedeschi),
  primitive condivise `prims.js`, token `--th-*` in `themes.css`; Hari Mahjong: elenco dei temi per paese con ricerca e
  anteprima, solo il tema scelto si scarica. Da guardare su telefono vero: leggibilità delle icone a 25–30 px e dei
  bastoni intrecciati; revisione madrelingua dei nomi dei mazzi (`th_d_*`, forma "Carte: Città") — `i18n-translator`

## Fatto (v0.34.0)
- [x] **Hari Mahjong** (v0.34.0, branch `wip/mahjong`): mahjong solitario con 8 disposizioni (22 → 144 tessere), generazione all'indietro sempre risolvibile, suggerimento, rimescolo risolvibile, annulla, tessere libere, zoom; temi Classico e Siciliano con la libreria condivisa `src/themes/` ([docs/themes.md](docs/themes.md)); brani `mahjong`/`mahjongSicily`; 25 chiavi i18n in 43 lingue. Da provare su un telefono vero: leggibilità della tartaruga in verticale (tessere ~23 px, zoom a 46 px)

## Fatto (v0.33.5)
- [x] Test di ripresa di Hari Metro allineato: la vittoria arriva solo con la bandierina

## Fatto (v0.33.4)
- [x] Hari Metro: la folla finisce sempre la partita con «Troppa folla!», anche dopo aver preso fragoline (prima diceva «Hai vinto»); le fragoline prese restano e si vedono nella finestra; si vince solo chiudendo la giornata con la bandierina; «Prossima fragolina» indica quella ancora da prendere

## Fatto (v0.33.3)
- [x] Hari Metro: una linea si prende in qualsiasi punto, anche vicino a una fermata, e si trascina su un'altra fermata (prima vicino alle fermate partiva una linea nuova); area di presa della linea più larga; controllo nel test nel browser

## Fatto (v0.33.2)
- [x] Hari Metro: partita ferma riaprendo un salvataggio fatto con il premio della settimana in sospeso (la simulazione aspettava una scelta senza finestra): la finestra del premio ricompare sempre quando serve e, scelto il premio, la partita riparte; controllo nel test nel browser

## Fatto (v0.33.1)
- [x] Hari Metro: i treni seguono sempre la piega disegnata della linea (prima tagliavano l'angolo quando andavano nel verso opposto al disegno) e stanno sulla propria corsia nei tratti condivisi; anteprima del trascinamento con la stessa piega del tratto costruito; test con oracolo sul tracciato

## Fatto (v0.33.0)
- [x] Hari Metro: metro kawaii su 20 città (10 italiane con Ostia dai dati OSM, 10 europee),
  sblocco a fragoline, premi della settimana, ponti e gallerie, zoom a due dita; da provare su telefono vero (precisione
  dei trascinamenti su stazioni vicine, leggibilità a fine partita in verticale, fluidità). 63 chiavi nuove `r_metro`,
  `tu_metro_*`, `mt_*` (tradotte in tutte le lingue, da rivedere con `i18n-translator`)

## Fatto (v0.32.5)
- [x] Hari Taxi: al ritorno in primo piano su Android la città poteva restare vuota (solo prato, Hari "fuori mappa"): blocchi, sprite e minimappa in cache si ridipingono se il sistema ne butta la memoria grafica; Hari riportato sulla strada più vicina se un salvataggio lo mette fuori posto e mai fuori dalla zona giocabile in gioco; test su partenza, ripresa e bordi per ogni mappa
- [x] Hari Airlines: l'atterraggio della card finale non è più un decollo al contrario: l'aereo scende nel verso del muso, richiama, tocca con le ruote principali (sbuffo), abbassa il muso e rulla rallentando; carrello visibile; con movimento ridotto solo una dissolvenza sulla posa finale

## Fatto (v0.32.4)
- [x] Hari Express: l'anteprima di binari e strade segue il dito (un binario parallelo a una linea non scivola più sulla linea accanto; riusarla è l'«Altra via»); stazioni che si allargano (caselle accanto unite, fino a 4 binari × 6 caselle, «Allarga stazione» nella scheda, «Binario di stazione» costruendo accanto), i treni scelgono il binario libero (branch `wip/rails`)
- [x] Hari Express: fiumi continui con rive tonde, anche nei salvataggi vecchi (caselle d'angolo libere allagate, campo `wj`)

## Fatto (v0.32.3)
- [x] Hari Express: percorso dei mezzi modificabile dalla scheda (aggiungi, togli, su/giù, carica e scarica / aspetta il pieno / solo scarica / solo carica, fermate irraggiungibili rifiutate, cambio a metà viaggio); ponti fino a 6 caselle e gallerie fino a 8 proposti trascinando dritto (anteprima col tratto in giallo e il costo, «Altra via», perché non si può), demoliti interi; titolo della scheda sempre visibile; strade est-ovest non più scure

## Fatto (v0.32.2)
- [x] Hari Express: tempo realistico — orologio con l'ora ("6 gen · 14:00"), 1 giorno = 28,8 s a ×1 = un giro del cielo (notte 21–4:30, meno profonda a ×2/×4), mezzi in caselle all'ora (bus tra villaggi in poche ore, soste di mezz'ora), scadenze di 15–30 giorni con tempi in giorni/ore, salvataggi 0.32 migrati (v2); fiumi senza spigoli staccati nelle mappe nuove (mv 2). 9 chiavi nuove (`ex_left_t`, `ex_stars3_t`, `ex_lastv_t`, `ex_trip_t`, `ex_v_speed_h`, `ex_v_from_d`, `ex_growing_d`, `ex_perday`, `ex_upkeep_d`): da rivedere con `i18n-translator`

## Fatto (v0.32.1)
- [x] Hari Express: ciclo giorno/notte della scena indipendente dal tema (3 min a ×1, mai più di un giro al minuto; tramonto, notte breve con finestre, lampioni e fari, alba; "sempre giorno" dall'indicatore accanto alla data), acqua riconoscibile (fasce toon, schiuma sulle rive, onde; niente puntini a stella), fumetto/suggerimento/scelte secondarie in una pila senza sovrapposizioni, niente testo doppio tra fumetto e suggerimento

## Fatto (v0.32.0)
- [x] Hari Express, fase 1: logica pura e testata (mappe col seme, strade e binari con scambi,
  ponti, stazioni con area di raccolta, bus, camion e treni con vagoni, percorsi A*, semafori a blocco e senso unico,
  4 catene di merci, economia, città che crescono, calendario), livelli 1–5 vinti dal bot con più semi, Libera
  (sbloccata al livello 5), interfaccia 3D isometrica con vista libera, schede, 43 lingue
- [x] Hari Express: testi in 43 lingue, avviso «treno bloccato» solo per blocchi veri, etichette della barra adattive,
  anteprima e obiettivi leggibili su telefono stretto, tocco su stazione apre la stazione

## Fatto (v0.31.1)
- [x] Test di comportamento al posto delle regex sul sorgente: `tests/sw.test.mjs` (gestori veri di install/activate/fetch/message
  con cache e rete finte, `tests/_sw.mjs`), coda di `HH.transition.run` (`transition.test.mjs`), scelta della partita da
  riprendere estratta in `HH.rules.slotOf/resumeSlot/resumable` (`resume.test.mjs`), finestra vera dell'avviso legale
  (`legal.test.mjs`), statistiche con `fetch` finto (`usage.test.mjs`); skill `puzzle-generator`: tabella della curva di difficoltà
- [x] Hari Spot con "Colori per daltonici": nessuna differenza di solo colore (al posto del colore: presenza, taglia, forma, posizione; esclusi anche finestre e lampioni accesi/spenti), test con oracolo
- [x] Titolo dei giochi non più tagliato in basso (g, y, p: "Hedgedoku", "Hari Spot", "Yarn Link"): `line-height` del titolo a schermo intero e delle schede di Hari Home
- [x] aria-label descrittivi e tradotti (43 lingue): «Uno in meno»/«Uno in più» in Hari Airlines e nel mercato di Hari Home, «Posto {n}» sui sedili di Hari Airlines

## Fatto (v0.31.0)
- [x] Avviso legale v2 (R14): terza casella obbligatoria `lg_chk_safety` (avvertenze di sicurezza, uso sotto la propria
  responsabilità, autori sollevati) dentro il riquadro di sicurezza; "Accetto e gioco" solo con tre caselle;
  `HH.legal.VERSION = 2` (chi aveva accettato la v1 riaccetta una volta); privacy senza la sezione Font/Google Fonts
  (font inclusi nell'app) in 43 lingue; `legal-import.mjs --export` per il giro export → modifica → import
- [x] Font dentro l'app (`assets/fonts/`, da @fontsource, `tools/fonts-import.mjs`): niente più Google Fonts. Shell con latino,
  latino esteso, cirillico, greco (M PLUS), latino di Mochiy, arabo + latino di Baloo (+372 KB); fette giapponesi solo in
  giapponese (`fonts-ja.css`) e in cache al primo uso; file unico con i font della shell incorporati (+488 KB)
- [x] Alto contrasto con `prefers-contrast: more` (chiaro e scuro): testo e bordi netti, pannelli pieni, focus marcato
- [x] Colori per daltonici (Okabe-Ito) a scelta in Progressi (`data-cvd`, chiave `cvd_toggle`); Hari Colors parte con i simboli
- [x] Tema scuro scritto una volta sola in `styles.css`
- [x] Partita risolta salvata senza vittoria (uscita durante il ritardo prima di `ctx.win`): alla riapertura l'app assegna la
      vittoria una volta sola (`HH.rules.solvedOnResume`, `solved(s)` in ogni gioco a livelli); test `tests/resume.test.mjs`
- [x] `destroy()` facoltativo nel contratto dei giochi, chiamato dal nucleo all'uscita/ricreazione/aggiornamento: RAF, voce,
      sensori e rete si fermano subito (fish, colors, street, rally, drive, snack, parade, flight, escape, life, memory,
      sudoku, hedgedoku, spot, sushi); e2e `tools/lifecycle-e2e.mjs`
- [x] Guida della home (regola R13, `src/core/wizard.js` + `wizard.css`): al primo avvio, dopo l'avviso legale e prima della
  domanda sulle statistiche, 6 passi con riquadro di focus e nuvoletta di Hari (card/Riprendi, vista, lingua+suono,
  ghiande/progressi, Condividi+Installa, «?»); dopo un aggiornamento solo le novità (`NEWS['0.31.0']` nel modulo + giochi
  con `since`); una volta sola (`wizard: { v }`); pulsante «?» nella barra in alto; token `--wz-veil`/`--wz-glow` in `styles.css`
- [x] File dei giochi divisi in moduli < ~800 righe (R19), refactoring puro senza cambi di comportamento:
  Hari Rally (`rally-ui.js` → art, 3d, scenery, decor, karts, view, hud, duo), Hari Fishing (`fish-ui.js` → art,
  3d, models, uw, view, hud), Hari Taxi (`drive-ui.js` → art, city, osm-paint, draw; `drive-logic.js` → osm,
  traffic), Hari Escape (`escape-logic.js` → puzzles). Moduli nel catalogo (lazy load), test e benchmark aggiornati.
- [x] Traduzioni delle 16 chiavi `wz_*` e di `cvd_toggle` in 43 lingue
- [x] Logo in arabo: le lettere di «Hari» restano in ordine (`.lw` con `direction: ltr`); layout della casella di sicurezza
  in una classe (`.lg-safety-body`)
- [x] Shell divisa per responsabilità (R19, refactoring puro): `app.js` 1361 → 634 righe, più `src/core/ui.js`,
  `fullscreen.js`, `updates.js`, `home.js` (stato condiviso in `HH.app`, vedi docs/architecture.md)
- [x] Deploy senza `design/`, `tools/privacy-check.mjs` in `npm test`, regola 9 (eccezione R16) in CLAUDE.md

## Fatto (v0.30.2) — revisione in 2 giri
- [x] Bug: salvataggio illeggibile copiato/cancellato nello slot giusto (Hari Taxi); ripresa e card «Riprendi» sul posto
  che si riaprirà (`slot:<id>`); timer di vittoria/sconfitta di un gioco chiuso non toccano il gioco aperto dopo
  (generazione `S.gen`); transizione: chiamate arrivate nell'ultimo fotogramma di copertura non restano in coda
- [x] Service worker: cache dei font solo con risposte buone, pagina di riserva offline solo per le navigazioni
- [x] Accessibilità: etichette tradotte (Tutti i giochi, Chiudi), titoli collegati alle finestre, Esc su consenso e
  Installa, focus del consenso sul titolo (nessun «sì» con un Invio per caso)
- [x] Strumenti: legal-import non scrive nulla con errori; serve.mjs robusto a URL malformati
- [x] Documentazione per agenti allineata al codice (AGENTS.md → CLAUDE.md, qa-check unica checklist, game-designer,
  release-android, add-game, audio-music, README, docs)

## Fatto (v0.30.1)
- [x] Hari Fishing, pesci più veri e vivi (feedback: "code al contrario", "sembrano pezzi di legno"): corpo generato
  affusolato col peduncolo caudale stretto, coda per specie attaccata al peduncolo e larga verso l'esterno (forcuta,
  mezzaluna rigida, ventaglio doppio velato, ventaglio morbido, arrotondata, piccola), dorsale/anale/pettorali/ventrali,
  bande bordate del pagliaccio, macchie koi, pinnule del tonno; nuoto nel vertex shader (onda a S dalla testa alla coda,
  pettorali che remano, code velate in ritardo, coda rigida del tonno, scatto a C nella fuga, virate con inerzia e
  rollio, colpi di coda a impulsi), variabile per individuo; SVG di album/card/tutorial con le stesse sagome.
  Draw call sott'acqua: lago 41 → 35, mare 54 → 45–48, mare con 5 pesci 60 → 45–52 (un pesce = 2 invece di 4)
- [ ] Pesci nuovi su telefono vero: fluidità sott'acqua con 5 pesci, leggibilità delle pinne sottili a 360 px

## Fatto (v0.30.0)
- [x] **Hari Fishing sott'acqua**: dopo il lancio la camera si tuffa (velo di bollicine) e si vede il fondo del lago
  o del mare (raggi di luce, piante che ondeggiano su tre strati di parallasse, rocce, coralli o tronchi, ninfee viste
  da sotto, banchi di pesciolini e girini, abitanti kawaii che non abboccano: granchio, medusa, stella marina, polpo,
  tartaruga, cavalluccio, conchiglia; al lago rana, lumache, gamberetti). L'esca si muove di lato e in profondità
  (telefono inclinato di lato e avanti/indietro con taratura neutra, mouse dove si punta, dito trascinando, ◀ ▶ e ←/→):
  piano o a piccoli scatti i pesci si incuriosiscono ("?", cuore che cresce, annusano, abboccano); troppo veloce
  sobbalzano ("!"), scappano con le bolle e restano diffidenti. Specie rare e pesce d'oro più diffidenti, curva per
  livello (paura, interesse, raggio, quanti e quanto lontani). Abboccata con vibrazione, galleggiante giù, "!" e suono;
  si ferra con "Tira" e la lotta torna in superficie. Logica pura testata (bot calmo vince 1–14, bot a scatti mai una
  abboccata), salvataggi v0.28 migrati (`v: 2`).
- [x] **Hari nel riquadro**: 9 espressioni (concentrato, curioso, sorpreso, sforzo, preoccupato, felice, deluso,
  vittoria, stupito) guidate da `mood(s)` e dagli eventi, con isteresi (`moodStep`); temi chiaro e scuro.
- [x] 4 chiavi nuove (`fi_lure`, `fi_scared`, `fi_rare`, `tu_fish_5`): EN e IT, inglese nelle altre 41 lingue
  **da tradurre**. Effetti `fishScare` e `fishBite`.
- [x] **Colori di Fix-It House corretti** (bug dalla v0.28.0): Hari Fishing usava lo stesso prefisso `--fi-*` di
  Fix-It House e in `tokens.css` (e caricando `fish.css`) i suoi valori sovrascrivevano quelli di Fix-It (`--fi-ink`,
  `--fi-water`, `--fi-spark`…), nella card e nel gioco riaperto dopo la pesca. Ora la pesca usa `--fsh-*`;
  `tests/tokens.test.mjs` fallisce se due giochi (o un gioco e il nucleo) definiscono lo stesso custom property a `:root`.
- [x] **Meno draw call sott'acqua**: geometria statica fusa (`bake`: colori e spessore del contorno nei vertici), pezzi
  fermi delle creature e dei pesci fusi per gruppo animato; mare da ~240 a meno di 110 draw call, lago da ~142.
- [ ] Pesca sott'acqua su telefono vero: fluidità (mare ~230 draw call), sensibilità dell'inclinazione di lato,
  leggibilità di "?" e cuori a 360 px
- [x] Testi nuovi della pesca tradotti in tutte le 43 lingue

## Fatto (v0.29.0)
- [x] **Schermo intero unica modalità dei giochi**: si gioca solo a schermo intero (via `#gFull` e `#homeFsExit`, la home
  torna in vista normale). Indietro/Esc a schermo intero → subito alla home con la transizione (un solo indietro della
  history); cambio app, blocco schermo, notifica → il gioco resta in pausa sotto un velo con Hari e il primo tocco
  rientra a schermo intero riprendendo la stessa partita (distinzione con finestra di 350 ms su `visibilitychange`).
  Ripresa all'avvio e link diretto: velo, poi tocco. iPhone, iframe e richieste rifiutate: pseudo-schermo intero
  (`html.fs-on`). Rally e Street riapplicano il blocco in orizzontale al rientro. Chiave `fullExit` tolta (inutilizzata).
  Prova: `tools/fullscreen-e2e.mjs`, WebKit 402×874 e 874×402 su 7 giochi.

## Fatto (v0.28.0)
- [x] **Hari Fishing** (`fish`), simulatore di pesca in 3D cel shading (three.js condiviso con Rally): Hari sul pontile
  al lago o al mare (sera col tema scuro), 8 specie kawaii da 1 a 4 stelle, album con foto, il pesce torna in acqua con
  un cuoricino. Telefono: lancio col gesto della canna, recupero inclinando la punta (taratura a ogni lancio, "Attiva
  movimento" per iOS, velo "tienilo in verticale" a schermo intero); PC: trascina e lascia, "Tira"/"Allenta" tenuti,
  tastiera. Livelli con N pesci + pesca speciale, finestra di tensione sempre più stretta; bot nei test che vince ogni
  livello ([docs/games/fish.md](docs/games/fish.md)). Chiavi `fi_*`, `tu_fish_*`, `r_fish` da tradurre (ora in inglese
  tranne l'italiano)
- [x] Testi della pesca tradotti in tutte le 43 lingue

## Fatto (v0.27.0)
- [x] Hari Colors (`colors`): Hari dice un colore con la voce del telefono (solo voci locali, fumetto di riserva senza
  voce o con l'audio spento, pulsante ripeti, musica abbassata mentre parla), si tocca la sagoma di quel colore il più in
  fretta possibile; da 3 a 11 colori e fino a 12 oggetti, tempo che scende; dal livello 5 parole coerenti, dal 7 effetto
  Stroop (inchiostro ≠ parola, con esca), dal 10 misto; opzione simboli per il daltonismo; palette come token con test
  di contrasto e simulazione del daltonismo (docs/games/colors.md). Traduzioni da fare: 28 chiavi (`col_*`, `co_*`,
  `tu_colors_*`, `r_colors`) ora in inglese nelle 41 lingue diverse da EN e IT
- [x] Nomi dei colori e testi del gioco tradotti in tutte le 43 lingue

## Fatto (v0.26.0)
- [x] Transizione kawaii fra home e giochi (entrata e uscita): 7 varianti casuali (foglie, petali, bolle, stelline e
  cuoricini, aculei e ghiande, frutta, nuvolette), ~1,05 s, il gioco si scarica a schermo coperto (Hari rimbalza se
  ci mette di più), dissolvenza con movimento ridotto, fruscio (`src/core/transition.js`, `tests/transition.test.mjs`)

## Fatto (v0.25.3)
- [x] Tutorial più largo dello schermo su iPhone (Safari/Chrome iOS, WebKit): la colonna della griglia di `.overlay` si
  dimensionava sul contenuto e `width: min(420px, 100%)` valeva 420 px. Ora `.overlay` ha `grid-template-columns: minmax(0, 1fr)`
  e `.sheet` `max-width: 100%; min-width: 0`. Verificato con Playwright WebKit: prima 34–454 px su 402, ora 16–386

## Fatto (v0.25.2)
- [x] **Aggiornamenti bloccati dalla 0.25.0**: `sw.js` aveva un errore di sintassi (una parentesi in più in `carryGames`), il
  browser scartava il service worker nuovo e tutti i telefoni restavano alla 0.24.0. Corretto; nuovo test in
  `tests/pwa.test.mjs` che valuta `sw.js` come un service worker vero (con `importScripts` di `catalog.js`)
- [x] Aggiornamento robusto su iPhone (Chrome/Safari): il service worker nuovo aspetta il via solo da pagine che rispondono
  `can-update` con `proto: 2`; con pagine vecchie si attiva subito. Autoriparazione in `app.js` (`heal`): se online c'è una
  versione più nuova e dopo 20 s non è partita, si dà il via a quella in attesa o si cancellano registrazione e cache
  dell'app (non i salvataggi) e si ricarica, una volta per versione

## Fatto (v0.25.1)
- [x] I giochi partono sempre a schermo intero quando si aprono toccando la card (se il giocatore esce, resta fuori fino al prossimo gioco)

## Fatto (v0.25.0)
- [x] Avviso legale al primo avvio (condizioni d'uso, esclusione di responsabilità, conferma informativa privacy, consigli
  di sicurezza), prima della domanda sulle statistiche; pagina "Privacy e condizioni" con tre schede dal piè di pagina e da
  Progressi; licenze di three.js, font OFL e dati OSM con testi integrali; 43 lingue ([docs/legal.md](docs/legal.md))

## Fatto (v0.24.0)
- [x] Hari Taxi, terza mappa reale da OpenStreetMap: **Ortigia (Siracusa)**, l'isola con il centro di Siracusa sulla
  terraferma (corso Umberto, Borgata Santa Lucia, stazione, Neapolis con il Teatro Greco), 3,6 × 3,9 km, 198 KB.
  Ponti sopra l'acqua distinti nel grafo (`bridge=yes` sopra mare/fiume): Ponte Umbertino e Ponte Santa Lucia con
  impalcato in pietra, parapetto a colonnine, pilastri e archi; stile "stone" (pietra chiara e tetti in coppi caldi);
  icone e disegni nuovi per Duomo, Fonte Aretusa (contorno vero, papiri e anatre), Tempio di Apollo (rovine), Teatro
  Greco (cavea), mercato; Porto Grande e Porto Piccolo con barche ormeggiate; slot `drive@ortigia`, selettore a 4 carte
  (2 × 2 in verticale, una riga in orizzontale). Nessuna chiave i18n nuova (i nomi propri vengono da OSM)

## Fatto (v0.23.1)
- [x] Col telefono girato (schermo basso e largo) le finestre di vittoria e sconfitta si dispongono su due colonne e il tutorial mette l'illustrazione a fianco del testo: tutto entra in altezza

## Fatto (v0.23.0)
- [x] Hari Taxi, mappe reali da OpenStreetMap: **Ostia** (Lido, dal Porticciolo all'Idroscalo, 5,6 × 4,4 km) e **Desenzano del Garda** (centro, porto vecchio, castello, lungolago, Rivoltella, stazione, 6,2 × 3,3 km) in stile kawaii; selettore all'avvio e dal pulsante mappa, livelli/progressi/salvataggi per mappa (la città di Hari resta su `drive`), attribuzione ODbL in gioco, nel selettore, nella minimappa e in `docs/osm-attribution.md`; testi in 43 lingue

## Fatto (v0.22.1)
- [x] Hari Snack Street a schermo intero in orizzontale come Hari Rally (blocco dell'orientamento, velo "Gira il telefono" se resta in verticale)

## Fatto (v0.22.0)
- [x] **Hari Rally a due giocatori**: "Gioca insieme" (pulsante in alto prima del via e nel menu
  di pausa) con due modi. **Due telefoni** su `HH.mp`: l'host (Hari, fragola) simula tutta la gara con 2 umani e manda
  istantanee compatte (~400 B, < 1 KB; si manda solo il seme, mai la pista), l'ospite sceglie il kart (Micia sul nuovo
  kart-mela, o Coniglietta, Volpe, Panda), interpola gli altri e predice il proprio con correzione morbida; via, pausa,
  fine gara e classifica affidabili; link caduto → il kart dell'ospite passa all'IA, l'ospite torna alla sua gara.
  **Schermo diviso** (tablet o telefono in orizzontale, solo dispositivi capaci): due viste nello stesso canvas, comandi
  nella propria metà, P1 frecce + Invio, P2 WASD + spazio; pixel ratio ≤ 1, LOD e nebbia più vicini. 2 umani + 2
  avversari; si vince insieme se uno dei due arriva primo, fragoline per ciascuno; la partita a due non si salva (si
  riprende la gara in singolo). Logica generalizzata a N umani (`s.hu`), singolo identico bit per bit; test
  `tests/rally-mp.test.mjs` (stub con orologio virtuale + modulo vero), prova reale `tools/rally-e2e.mjs`
- [x] Testi del rally a due in 43 lingue (21 chiavi)

## Fatto (v0.21.0)
- [x] Nuovo gioco **Hari Snack Street** (`since: '0.21.0'`, regole `r20`): picchiaduro a scorrimento senza violenza con Hari e Kiki; 6 animali con comportamenti diversi, 5 ambientazioni con golosoni a schema (angurie su tutta la strada, pestone, carica, picchiata, risucchio), cassette, carrelli, presa col cesto, speciali; da soli, con Kiki CPU, in due sullo stesso dispositivo (tastiera o schermo diviso); brano `street`, tutorial in 4 schede, test con bot
- [x] **Modulo multigiocatore** `src/net/*` (`HH.mp`, vedi `docs/multiplayer.md`): due telefoni sulla stessa Wi-Fi/hotspot senza internet; abbinamento col suono (melodia di Hari, MFSK pentatonico, Reed-Solomon), QR di riserva (audio spento, microfono negato, volume basso, tentativi esauriti) e codice testuale; conferma con 4 frutti (SAS dalle impronte DTLS); sessione host-autoritativa con delta e interpolazione; usato da Hari Snack Street ("Gioca insieme")
- [x] Testi di Hari Snack Street (44 chiavi) e del multigiocatore (57 chiavi) in 43 lingue

## Fatto (v0.20.1)
- [x] **Schermo intero persistente**: lo schermo intero è del documento (`<html>`, classe `fs-on`) e non del riquadro: resta
  attivo tra vittoria, sconfitta, livello successivo, ricomincia, tutorial, home e cambio di gioco finché il giocatore non
  esce (pulsante, menu del logo, nuovo pulsante nella barra della home, Esc/indietro); finestre e dialoghi visibili sopra
  al gioco; preferenza in `sessionStorage` (rientro al primo tocco se il browser l'aveva tolto con l'app in background);
  il rally sblocca l'orizzontale quando si esce dal gioco
- [x] **Schermo intero che usa tutto lo spazio**: contratto `fill` (Hari Snack Rush con vista 2:3 virtuale, Hari Home con
  comandi in colonna col telefono girato), disposizione automatica "a lato" per i giochi a pila col telefono girato,
  pila "spread" senza fascia vuota tra HUD e gioco, niente più scorrimento in orizzontale (minimo 180 px), layout
  dedicati per Sushi Bar (orizzontale) e Memory (tavolo sdraiato); vedi `docs/architecture.md` → "Schermo intero"
- [x] **Hari Escape senza sfarfallio**: lo zoom degli enigmi non si ricrea più a ogni tocco (prima ~40–150 nodi sostituiti
  e animazione d'apertura ripartita a ogni mossa, ora 0–6 nodi e nessuna ripartenza); stanza, borsa e barra aggiornate in
  place con `src/games/dom-patch.js`; test `tests/dom-patch.test.mjs`
- [x] **Hari Airlines**: aereo di lato con ali e piano di coda a freccia all'indietro (card della home, atterraggio)

## Fatto (v0.20.0)
- [x] **Hari Rally 3**: visuale in terza persona predefinita (camera a molla, inclinazione in curva, campo visivo col turbo, scossoni) con Hari al volante, pulsante e tasto C per la visuale pilota (scelta salvata); kart a forma di frutto (fragola di Hari, pesca, mandarino, fetta d'anguria) con foglia che sventola, sospensioni, faretti e ombra, LOD da lontano; collisioni risolte nel piano del mondo con sotto-passi (prima in (s, d), che in curva deformava i rettangoli: fino a 24 cm di compenetrazione disegnata); fuori strada vero (erba, marciapiede, sabbia, neve alta), alberi, rocce e cumuli che fermano, guardrail a imbuto prima di ponti e gallerie, nuvoletta che riporta in pista; aderenza limitata con derapata, mini-spinta e sbandata; acceleratore e freno/retromarcia manuali (pedali, frecce, trascinamento, sensori, tastiera ↑↓←→ + spazio/E), acceleratore automatico come opzione (acceso solo al livello 1); avversari più forti dal livello 3 con rubber band moderato; salvataggi v2 → v3
- [x] Testi di Hari Rally 3 in 43 lingue (6 chiavi nuove, 6 riscritte)

## Fatto (v0.19.1)
- [x] **Hari Rally 2**: collisioni vere tra auto (rettangoli orientati, niente compenetrazioni né salti indietro) e con bordi/ostacoli allineati alla grafica; power-up kawaii in scatole-regalo (turbo carota, scudo-bolla, buccia di banana, pozza di miele, nuvoletta di fiori, calamita, salto a molla) e ghiande bonus; avversari con traiettoria ideale, frenata, sorpasso e scia; 12 livelli a rotazione tra bosco, città, mare e neve di giorno, al tramonto e di notte, con gallerie, ponti, chicane, curve paraboliche e molti più dettagli; salvataggi v1 → v2
- [x] Testi nuovi e aggiornati di Hari Rally in 43 lingue (13 chiavi)

## Fatto (v0.19.0)
- [x] Nuovo gioco **Hari Sudoku** (`since: '0.19.0'`): sudoku classico 9×9 coi numeri; 30 livelli curati da facile (soli single nascosti) a esperto (X-wing, swordfish, XY-wing), poi senza fine; soluzione unica verificata da oracolo indipendente; matita con note automatiche, gomma, annulla, evidenziazioni, contatori sui tasti, aiuto che spiega la tecnica, 3 cuori; Hari (riccio animato condiviso con Hedgedoku, `hog-kit.js`) reagisce a ogni mossa; brano `sudoku`; tutorial in 3 schede
- [x] Nuovo gioco **Hari Escape** (escape room kawaii, `since: '0.19.0'`): 1–3 stanze e 3–10 enigmi per livello generati da seme con un grafo di dipendenze (porta = radice, ogni enigma contiene il pezzo per il successivo), 18 tipi visivi e senza parole sbloccati coi livelli, nascondigli (tappeto, vaso, quadro, poltrona), oggetti da combinare (canna da pesca, torcia), stanze buie, temi casetta/castello/nave/laboratorio, aiuti a due livelli con la lampadina, uscita festosa di Hari; brano `escape`, effetto `unlock`, tutorial, test con bot esploratore indipendente
- [x] Testi di Hari Sudoku (45 chiavi) e Hari Escape (11 chiavi) in 43 lingue

## Fatto (v0.18.0)
- [x] Nuovo gioco **Hari Airlines** (Hari assistente di volo, capitano gufo, passeggeri animaletti): ogni livello è un volo a fasi — imbarco da contare (gruppi, nascosti, chi torna indietro, lista del capitano), bagagli nelle cappelliere a capienza (risolutore nei test), cinture con testardi, ribelli e sobbalzo buffo, cucina (ricetta del capitano + fornetti con zona verde), servizio col carrello e pazienza, rifiuti differenziati (1 → 3 sacchi); fasi sbloccate gradualmente con "Nuovo!", tratte mare/montagne/città/notte, tema scuro = volo notturno; niente sconfitta (errori leggeri e passeggeri tristi = meno fragoline); brano `flight`, effetto `chime`, tutorial, test con bot
- [x] Testi di Hari Airlines in 43 lingue (42 chiavi)


## Fatto (v0.17.0)
- [x] Nuovo gioco **Hari Rally**: rally 3D in prima persona nel bosco (three.js in locale, solo nei file del gioco), grafica cartoon con contorni, accelerazione automatica, sterzo coi sensori a schermo intero col telefono girato (taratura, permesso iOS) o col tocco/tastiera, freno, note del navigatore 1–6 dedotte dalla curvatura con bip nell'orecchio giusto, 3 avversari (coniglietta, volpe, panda), tappe primavera/autunno/neve/tramonto, arrivare tra i primi 3; testi in 43 lingue

## Fatto (v0.16.2)
- [x] Hari Snack Rush rifatto: porte con un vero dilemma (la porta buona è presidiata da pozzanghere/carretti, porte che si scambiano, porte regalo), una novità ogni 2–3 livelli con cartello "Nuovo!" (fieno, criceti veloci, ranocchie, carretti, ondate di mangioni, formazioni, power-up raffica/doppia/calamita/cestino-scudo), stagioni a rotazione; boss che lanciano merende giganti da rimandare indietro (raffiche "a muro" non evitabili), fasi più agitate al 50%/80% di pancia, due boss nuovi (panda, ippopotamo); il giocatore "pigro" perde spesso dal livello 2; testi in 43 lingue

## Fatto (v0.16.1)
- [x] Dopo un aggiornamento Hari dice anche quali giochi nuovi sono arrivati (anche se l'app era chiusa: confronto con l'ultima versione vista, campo `since` nel catalogo) e le loro card mostrano "Nuovo!" finché non li si apre; nessun avviso alla prima installazione

## Fatto (v0.16.0)
- [x] Nuovo gioco **Hari Spot** (trova le differenze): scene di città e di bosco generate da seme (4 stagioni, giorno/tramonto/notte, Hari sempre presente), da 3 a 10 differenze di 8 tipi sempre visibili (area, contrasto, copertura) e mai sovrapposte, hitbox comode, lente per gli aiuti, zoom col pizzico, scene affiancate in orizzontale; niente cuori, errori senza costo nei primi livelli; testi in 43 lingue

## Fatto (v0.15.0)
- [x] Nuovo gioco **Hari Memory**: 49 disegni del bosco (animali, semi, frutta secca, bacche, alberi, foglie, funghi), griglie da 3×4 a 6×6, dai livelli medi soggetti simili, coppie a tema (animale ↔ il suo cibo) e carte che scivolano dopo un errore; fragoline in base alle mosse (nessuna sconfitta); brano `memory`, tutorial, test con bot; testi in 43 lingue

## Fatto (v0.14.1)
- [x] Schermo intero: ogni gioco si adatta allo spazio (larghezza e altezza): si cerca la larghezza più grande che entra anche in altezza; sui tablet i giochi crescono oltre i 460 px senza stirarsi (tetto ~1,15 × altezza); telefono girato: barra compatta con gli indicatori in riga e, se un gioco "alto" non entra, scorrimento verticale invece di tagliarlo

## Fatto (v0.14.0)
- [x] Nuovo gioco **Hari Taxi** (guida vista dall'alto, senza violenza): città a griglia generata da seme con isolati, parchi, semafori, strisce e marciapiedi; tre mestieri a rotazione (taxi coi passeggeri, scooter del cibo che si raffredda, furgone coi pacchi a più tappe) con tempo limite; traffico (auto, autobus, bici) e pedoni con IA; incidenti = −1 cuore con "bonk" e salto spaventato, muri morbidi; levetta a un pollice + frecce/WASD, freccia di percorso e minimappa, tema notte con lampioni e fari; brano `drive`, effetti `honk`/`boing`, tutorial, test con bot
- [x] Traduzioni delle 12 chiavi di Hari Taxi in 43 lingue

## Fatto (v0.13.4)
- [x] Statistiche anonime attive su https://harihari.goatcounter.com (sempre con consenso opt-in)

## Fatto (v0.13.3)
- [x] Tempo di gioco e partite per ogni gioco salvati sul telefono e mostrati in Progressi (totale + per gioco)
- [x] Statistiche anonime facoltative con GoatCounter (`src/core/usage.js`): consenso opt-in chiesto una volta, revocabile in Progressi; solo eventi `open/<gioco>` e `minute/<gioco>`, senza cookie; coda offline. Spente finché `CODE` è vuoto (vedi `docs/privacy.md`)

## Fatto (v0.13.2)
- [x] Hari Home: al rientro Hari entra e cammina fino al centro della stanza; se non ha bisogni gironzola per casa
- [x] Hari Home: scene del quartiere più vivide (tolto il velo viola del tema scuro, notte in "moltiplica" più leggera, saturazione +15%)
- [x] Hari Home: lavorare senza postazione dice chiaramente cosa manca (forno/scrivania/bancone, evidenziato nel pannello Attività) e i "Lavoretti" (+40 ghiande / 3 h) permettono di mettere da parte i soldi

## Fatto (v0.13.1)
- [x] Schermo intero: barra in alto alta quanto il pulsante con logo di Hari, nome del gioco e livello; toccando il logo si apre il menu con le azioni della vista normale (tutti i giochi, annulla, ricomincia, nuovo puzzle, come si gioca, audio, esci); indicatori (tempo, mosse, fragoline, cuori) in una barra compatta

## Fatto (v0.13.0)
- [x] Hari Home: Hari fa da solo (libero arbitrio attivabile): va a letto la sera, mangia, si lava, si diverte, chiama gli amici; avvisa se il frigo è vuoto o manca dove lavarsi
- [x] Hari Home: comandi chiari: gli indicatori in alto sono azioni rapide (luna = dormi, pancia = mangia, goccia = lavati…), coda delle azioni come in The Sims, indicatore rosso lampeggiante e fumetto quando un bisogno è critico, menu su Hari sempre completo, suggerimento al primo avvio
- [x] Hari Home: scene animate nel quartiere (spesa col carrello, parco, palestra, caffè con nuovi amici, dottore, negozio di mobili, la propria attività: forno, bottega d'arte, piante); salvataggi v1 → v2

## Fatto (v0.12.4)
- [x] Boba Sort: il vicolo cieco non chiude più la partita: banner "Vicolo cieco" con Annulla/Ricomincia e si può continuare a versare; la finestra di fine partita solo a mosse finite (tolto lo "0" fuorviante); verificato che il risolutore non segnala falsi vicoli ciechi (oracolo BFS su partite casuali)
- [x] Schermo intero solo sul riquadro di gioco, con il pulsante per tornare alla vista classica dentro il riquadro; si esce da soli a vittoria, sconfitta, tutorial o ritorno alla home

## Fatto (v0.12.3)
- [x] Home: Condividi (solo icona su telefono) e versione sempre a fianco del titolo
- [x] Home: 3 modalità di visualizzazione dei giochi (lista, icone 2 per riga, carosello in prospettiva stile Cover Flow del Mac), scelta salvata

## Fatto (v0.12.2)
- [x] Pulsante "Condividi" in home sopra la versione (menu di condivisione del telefono, altrimenti copia il link con un messaggio di Hari)
- [x] Un solo pulsante audio a 3 stati: musica e suoni → solo suoni → muto (preferenza salvata)

## Fatto (v0.12.1)
- [x] Giochi più larghi: bordi laterali minimi su telefono (area di gioco a ~11 px dal bordo invece di ~38; tolto anche il margine predefinito di 8 px del body), larghezza unica `--game-w`
- [x] Pulsante schermo intero nell'header di ogni gioco (dove il browser lo supporta; chiavi `full`/`fullExit` in 43 lingue)

## Fatto (v0.12.0)
- [x] Nuovo gioco **Hari Home** (`life`, simulazione di vita isometrica stile Sims, senza livelli né fine): monolocale decadente con 8 guasti, costruisci (37 oggetti, 5 pavimenti, 5 carte da parati, 3 traslochi), 8 bisogni con umore/stress legati alla bellezza della casa, quartiere (spesa, dottore, parco, palestra, caffè, mobili, negozio), attività in 3 tipi e 4 livelli con aiutanti, malanni e check-up, 4 età fino a nonno, pensione e nuova generazione, 11 traguardi; brano `life`, tutorial, supporto `endless` in `app.js` (chip età/giorno/ghiande in header, card e Progressi)
- [x] Traduzioni delle 125 chiavi nuove (`r12`, `tu_life_1..4`, `lf_*`) in 43 lingue (EN/IT pronte)

## Fatto (v0.11.0)
- [x] Giochi in lazy load: all'avvio solo catalogo + illustrazioni e colori delle card (~160 KB invece di ~1 MB di giochi); ogni gioco si scarica la prima volta che lo si apre e poi resta offline; gli aggiornamenti riscaricano solo i giochi già scaricati; nuvoletta sulle card non ancora scaricate, messaggio di Hari se offline (`dlNeed`, 43 lingue); `npm run cards`

## Fatto (v0.10.1)
- [x] Hari Snack Rush più sfidante: animali più veloci e numerosi, ondate più fitte, porte cattive dal livello 2 (−2 dal 4, ÷2 dal 6) e più frequenti, animalone più goloso che chiama amici dal livello 4 e soffia di più; le porte contano (chi sceglie a caso perde spesso dal livello 5)

## Fatto (v0.10.0)
- [x] Nuovo gioco **Hari Snack Rush** (azione stile mob control, senza violenza): sentiero in pseudo-prospettiva su canvas, Hari lancia semi e frutta a ventaglio, animali affamati che tornano a casa felici, porte ×/+/−/÷, animalone goloso a rotazione (scoiattolo, orso polare, gufo, gattino) che soffia gusci/bolle/foglie/petali; brano `snack`, tutorial, test con bot
- [x] Traduzioni delle 11 chiavi nuove (`r11`, `sr_*`, `tu_snack_*`) in 43 lingue

## Fatto (v0.9.3)
- [x] Sushi Bar: 12 ingredienti (nuovi polpo, granchio, branzino, sesamo) e 14 ricette (tako, kani, suzuki, avocado maki, uramaki al sesamo, dragon roll); dal livello 1 salmone, tonno e gambero, entro il 4 tutti i pesci; le partite salvate prendono le ricette nuove

## Fatto (v0.9.2)
- [x] Hari Knots stile Shanghai: si sposta solo una corda senza niente sopra (le altre hanno il lucchettino); la corda spostata si posa sopra quelle che incrocia; vola via solo quando non incrocia nessuna corda (niente sopra, niente sotto); limite di mosse come Boba Sort; minimi da 2 a ~10 mosse; niente più avvolgimenti

## Fatto (v0.9.1)
- [x] Hari Knots, regola nuova: il capo sollevato viaggia in aria sopra tutto; se passa sopra una corda che copriva la sua ci si avvolge (si srotola solo ripassandoci sopra); anteprima rossa durante il trascinamento, animazione di avvolgimento e srotolamento; livelli con trappole vere (la giocata ingenua non basta), minimo 2→5–6 mosse; tutorial e regole aggiornati in 43 lingue

## Fatto (v0.9.0)
- [x] Nuovo gioco **Hari Knots**: corde agganciate ai fori di lastre pastello; la corda spostata passa sopra a quelle che incrocia per la prima volta; corde scoperte e non attorcigliate volano via a catena; lastre libere cadono. Fisica Verlet, A* per il minimo, oracolo BFS nei test, brano `ropes`, tutorial, 11 stringhe × 43 lingue

## Fatto (v0.8.1)
- [x] Sushi Bar: piattini più distanziati (4 per giro, 25–40 px liberi a 360 px), nastro un po' più veloce e clienti più pazienti per compensare
- [x] Sushi Bar: più varietà subito (livello 1: onigiri, salmone, tonno, gambero), una ricetta nuova ogni 2 livelli; il disegno del nastro scorre alla velocità dei piattini

## Fatto (v0.8.0)
- [x] Nuovi giochi: **Pixel Mochi** (nonogram, 43 disegni), **Mochi Binary** (takuzu), **Yarn Link** (flow) con brani musicali propri
- [x] Hedgedoku: tocco = ✕, doppio tocco = riccio (una sola mossa), trascinamento; ricci animati che respirano, si guardano intorno e reagiscono
- [x] Tutorial della prima partita per tutti i 9 giochi (pulsante "?" per rivederlo; giochi a tempo in pausa)
- [x] Schermo sempre acceso durante la partita (Screen Wake Lock)
- [x] "In arrivo" si svuota da solo quando il gioco esiste
- [x] 94 nuove stringhe × 43 lingue

## Fatto (v0.7.1)
- [x] Aggiornamento robusto: il service worker nuovo si attiva subito se la pagina aperta è di una versione vecchia (o l'app è chiusa); controllo aggiornamenti anche all'avvio

## Fatto (v0.7.0)
- [x] Sushi Bar in stile "film anni '90" (proposta 2): fondale dipinto con filtro acquerello e grana della carta, personaggi cel, vista serale, vapore
- [x] Fix-It House in stile shoujo (proposta 1): palette prugna/lilla, retini, bolle, stelline, pizzo; cartellone "Episodio N" + etichetta "Ep. N"
- [x] Fix-It House: 5 ambienti a rotazione (casetta, cucina, cameretta, bagno, giardino con serra), ognuno col suo catalogo di guasti; 15 attrezzi nuovi; salvataggi vecchi validi
- [x] Nuovo gioco **Hari Parade** (Snake): sfilata di ricci, frutti, stella e orologio, ostacoli, 3 cuori, croce direzionale, parte al primo tocco; brano `parade`
- [x] Proposte grafiche pubblicate in `design/proposte-anime.html`
- [x] Messaggi di Hari più lenti (≥ 4,5 s, uno ogni 9 s al massimo); versione accanto al titolo (`HH.VERSION`, testata con package.json e sw.js)
- [x] 87 nuove stringhe × 43 lingue (183 chiavi totali)

## Fatto (v0.6.2)
- [x] Proposta d'installazione su Android: finestra di Hari (prompt nativo su Chrome, istruzioni dal menu sugli altri browser), "Più tardi" = 3 giorni, mai durante una partita
- [x] Aggiornamenti automatici: controllo all'avvio, al ritorno nell'app e ogni 30 min; si applicano nella home o in background, in partita con il pulsante "Aggiorna"; partita salvata e ripresa
- [x] Salvataggi a prova di aggiornamento: migrazioni `HH.progress.MIGRATE`, copia di riserva se un salvataggio non si apre, `storage.persist()`; icona apple-touch nella cache offline
- [x] `tests/pwa.test.mjs` (versione, shell offline, SW, migrazioni); 7 stringhe × 43 lingue

## Fatto (v0.6.1)
- [x] Sushi Bar in stile anime: locale con noren, lanterne, finestra tonda con sakura e targhette; clienti con kimono, occhioni a due riflessi, guanciotte e battito di ciglia; cibo con ombre cel e riflessi; nastro in acciaio con piattini colorati; Hari con hachimaki; tagliere di hinoki e secchio di legno
- [x] Fix-It House in stile anime: temporale (nuvole, pioggia, lampo) che si dirada a ogni riparazione, colline, staccionata, albero ombreggiato, casa con assi, zoccolo, porta a pannelli, orologio e mensola, cassetta della posta, Hari col caschetto che salta a ogni riparazione; attrezzi in una cassetta con maniglia

## Fatto (v0.6.0)
- [x] Nuovo gioco **Fix-It House**: 17 guasti con dipendenze di buon senso (scala → tetto/camino, crepa → vernice, valvola → tubo → pozzanghera, interruttore → fili → lampada…), attrezzo giusto, 3 cuori, frecce che rivelano le dipendenze
- [x] Guasti ben visibili (contorno tratteggiato + bollino "!"), brano `fixit`, 35 stringhe × 43 lingue, 28 test con oracolo indipendente (73 test totali)

## Fatto (v0.5.0)
- [x] Lantern Glow: minimo esatto con Gauss su GF(2) (test contro forza bruta), mosse contate, sconfitta a mosse finite
- [x] Regola condivisa `src/core/rules.js` (mosse extra e fragoline) usata da Boba e Lantern
- [x] Nuovo gioco **Sushi Bar**: nastro kaiten, 9 ricette, 8 clienti animali, pazienza, 3 cuori, Hari cuoco; bot di test vince i livelli 1–15
- [x] Brano musicale `sushi`; 3 nuove stringhe × 43 lingue; card "in arrivo" Sushi Binary → Mochi Binary (44 test)

## Fatto (v0.4.2)
- [x] Boba Sort: bicchieri senza la riga sulla bocca (contorno aperto, bordo con retro tenue)
- [x] Barra in alto: niente più sforamento su telefono (Installa solo icona, marchio nascosto quando serve spazio); verificato a 360 e 390 px

## Fatto (v0.4.1)
- [x] Valutazione a fragoline al posto delle stelle (HUD, card, vittoria, progressi)
- [x] Boba Sort: 3 fragoline col minimo, 2 entro il 70% delle mosse extra, 1 oltre (test)

## Fatto (v0.4.0)
- [x] Boba Sort: minimo esatto con A* (test contro BFS), mosse concesse = minimo +15% (+2…+6), contatore mosse rimaste
- [x] Boba Sort: sconfitta per mosse finite, nessuna versata possibile o vicolo cieco → finestra e Riprova
- [x] Boba Sort: suono di bicchiere sollevato/appoggiato al posto della campanella
- [x] 4 nuove stringhe × 43 lingue (31 test totali)

## Fatto (v0.3.0)
- [x] Hedgedoku: verifica immediata contro la soluzione, ricci sbagliati evidenziati con chi li blocca, 3 cuori, "cuori finiti" → ricomincia
- [x] Hedgedoku: riccio d'aiuto dal livello 6; stelle in base agli errori; nuovi unit test su `judge()` e aiuto (26 test totali)
- [x] Boba Sort: liquido che segue la gravità durante il travaso (canvas, livelli a volume costante, sciabordio)
- [x] Musica generativa: menu + un brano per gioco, strati dinamici legati al progresso, tempo che accelera vicino alla soluzione
- [x] Effetti sonori intonati, pulsanti musica/effetti separati
- [x] Hari parla: fumetti motivazionali (14 frasi × 43 lingue), espressione triste

## Fatto (v0.2.0)
- [x] Salvataggio automatico della partita (mossa, timer, background) e ripresa all'avvio
- [x] Punteggio, stelle 1–3, record, miglior tempo, vittorie; schermata Progressi; ghiande totali in alto
- [x] Hedgedoku: modalità Riccio/Segna, ✕ rimovibili, trascinamento, pressione lunga, aggiornamento incrementale
- [x] Hedgedoku: generatore v2 con filtro logico + 8 colori di zona ben distinti
- [x] Unit test `node --test` con oracolo a forza bruta (17 test)
- [x] Boba Sort: animazione di travaso (volo, inclinazione, getto, svuota/riempi, schizzi, coperchio)
- [x] Mascotte v2 (aculei a strati, occhioni anime, fragola, sakura, espressioni felice/oops, cuori al tocco)
- [x] Grafica v2: nuvole, luna di notte, dolcetti fluttuanti, colline, card smerlate, bottoni candy, lanterne con faccine, vittoria con raggi e stelle

## Fatto (v0.1.0)
- [x] Shell PWA, 3 giochi, 43 lingue + RTL, struttura agentica, CI e deploy Pages

## Verifiche
- 2026-10-28 v0.18.0 · `CI=1 npm test` · Hari Airlines: tutte le fasi, vittoria, schermo intero, chiaro/scuro; testi it/de/ja
- 2026-10-28 v0.17.0 · `CI=1 npm test` · Hari Rally: bot tra i primi 3 nei livelli 1–10, note coerenti con la curvatura, sensori simulati, file unico
- 2026-10-28 v0.16.2 · `CI=1 npm test` · Snack Rush: bot attento 88/88 fino all'11, pigro perde dal 2; porte, novità, boss con merende da rimandare, power-up, chiaro/scuro
- 2026-10-28 v0.16.1 · `npm test` · avviso giochi nuovi: utente da versione vecchia (messaggio + etichette), seconda apertura (niente avviso), installazione nuova (niente avviso)
- 2026-10-28 v0.16.0 · `npm test` · Hari Spot: città e bosco, differenza trovata, errore, lente, vittoria, schermo intero; testi it/de/ja
- 2026-10-28 v0.15.0 · `npm test` · Hari Memory: partita completa, coppia, errore, scambio, vittoria, schermo intero; testi it/de/ja
- 2026-10-28 v0.14.1 · `npm test` · schermo intero misurato in tutti i 13 giochi a 360×760, 800×380 e 1024×768: niente tagli né scorrimento orizzontale
- 2026-10-28 v0.14.0 · `npm test` · Hari Taxi: tre mestieri, incidenti, scadenze, vittoria/sconfitta, chiaro/scuro, schermo intero; testi it/es/pl/ja senza chiavi mancanti né sbordamenti
- 2026-10-28 v0.13.4 · `npm test` · evento di prova inviato a harihari.goatcounter.com
- 2026-10-28 v0.13.3 · `npm test` · tempo di gioco in Progressi; con codice simulato: consenso, eventi open/minute inviati, revoca
- 2026-10-28 v0.13.2 · `npm test` · Hari Home: rientro dal parco (cammina nella stanza), scena del parco in tema scuro, lavoretti senza forno
- 2026-10-28 v0.13.1 · `npm test` · schermo intero in Boba (scuro), Sushi e Hari Home: barra, menu, audio, ricomincia, esci, tutti i giochi; la barra indicatori torna al suo posto all'uscita
- 2026-10-28 v0.13.0 · `npm test` · Hari Home: autonomia (4 giorni da solo su 3 semi), azioni rapide, coda, scene del quartiere in chiaro/scuro; testi in it/de/ar
- 2026-10-28 v0.12.4 · `npm test` · Boba: vicolo cieco con versate possibili → banner, Annulla e Ricomincia; schermo intero del riquadro in 3 giochi (chiaro/scuro)
- 2026-10-27 v0.12.3 · `npm test` · lista/icone/carosello a 360 px (chiaro e scuro) e a 1100 px, carosello: scorrimento, card centrale, apertura del gioco
- 2026-10-27 v0.12.2 · `npm test` · ciclo audio a 3 stati e preferenze salvate, condivisione (copia link) nel browser, home chiara/scura a 360 px
- 2026-10-27 v0.12.1 · `npm test` · margini misurati a 360 px in tutti i 12 giochi, nessuno scroll orizzontale, schermo intero attivato/disattivato
- 2026-10-27 v0.12.0 · `npm test` · Hari Home: tutte le schermate in tema chiaro/scuro, testi in it/de/ar/ja senza chiavi mancanti né sbordamenti a 360 px, file unico
- 2026-10-27 v0.11.0 · `npm test` · lazy load nel browser: avvio senza file dei giochi, download all'apertura, gioco offline, gioco non scaricato offline, ripresa partita, tema scuro, file unico
- 2026-10-27 v0.10.1 · `npm test` · Snack Rush: bot attento/lento/impreciso e bot con porte a caso, livelli 1–15
- 2026-10-27 v0.10.0 · `npm test` · Hari Snack Rush: ondate, porte, animalone, vittoria, sconfitta; temi chiaro/scuro; testi in it/ja/ar
- 2026-10-27 v0.9.3 · `npm test` · Sushi Bar: galleria di ingredienti e piatti, bot cuoco su livelli 1–15
- 2026-10-27 v0.9.2 · `npm test` · Hari Knots: livelli 1/6/22 risolti, tocco su corda bloccata, sconfitta per mosse finite; testi in 43 lingue
- 2026-10-27 v0.9.1 · `npm test` · Hari Knots: mossa che avvolge trascinata nel browser → anteprima rossa e avvolgimento, livelli 1/8/22 risolti fino alla vittoria
- 2026-10-27 v0.9.0 · `npm test` 176/176 · 10 giochi × it/ja/ar × chiaro/scuro a 360 px: nessun errore, nessuna chiave non tradotta · Hari Knots risolto fino alla vittoria (livelli 1, 3, 8) a 360/390 px
- 2026-10-26 v0.8.1 · `npm test` · Sushi Bar: bot vince livelli 1–15 senza perdere clienti; a 360/390 px spazio tra piattini 24–40 px; livello 1 mostra riso, alga, salmone, tonno, gambero
- 2026-10-26 v0.8.0 · `npm test` 160/160 · 9 giochi × it/ja/ar/de × chiaro/scuro × 360/390 px: nessun errore, nessuno scorrimento, nessuna chiave non tradotta, tutorial presente in tutti · aggiornamento da v0.6.1 simulato: arriva da solo
- 2026-10-26 v0.7.0 · `npm test` 94/94 · 6 giochi × it/ja/ar × chiaro/scuro × 360/390 px: nessun errore, nessuno scorrimento, nessuna chiave non tradotta · Fix-It: livelli 2–5 e 7 risolti fino in fondo (cucina, cameretta, bagno, giardino) · Hari Parade: parte al primo tocco
- 2026-10-26 v0.6.2 · `npm test` 77/77 · server locale con 2 aggiornamenti simulati: in partita barra → Aggiorna → stessa partita (mosse e griglia), nella home aggiornamento automatico, cache vecchie rimosse, offline ok · Android simulato: prompt nativo (it chiaro, ar scuro), istruzioni senza prompt, "Più tardi" non ripropone, desktop nessuna proposta
- 2026-10-26 v0.6.1 · `npm test` 73/73 · Sushi Bar e Fix-It House a 360/390 px chiaro/scuro: nessuno scorrimento laterale, livello di Fix-It risolto fino all'arcobaleno, ordine servibile evidenziato
- 2026-10-26 v0.6 · `npm test` 73/73 · Fix-It House in app a 360/390 px chiaro/scuro: nessuno scorrimento laterale, ordine sbagliato → cuore perso + frecce verso i prerequisiti; etichette tradotte (it, ja, ar) · Sushi Bar: cliente servito, tagliere/nastro ok
- 2026-10-26 v0.4 · `npm test` 31/31 · stato dello screenshot dell'utente riconosciuto come 'bloccato' (test) · browser: vicolo cieco → "Sei bloccato", ultima mossa non risolutiva → "Hai finito le mosse"
- 2026-10-26 Pages · sito online 200, manifest e icone serviti, service worker attivo con cache `hh-v0.3.0`, nessun errore JS
- 2026-10-26 v0.3 · `npm test` 26/26 · livello dello screenshot dell'utente: unica soluzione [0,3,1,4,2], generatore corretto, problema era la verifica · browser: errore → cuore perso e ✕, 3 errori → finestra e riprova, audio attivo, cambio brano menu/gioco, travaso con liquido orizzontale
- 2026-10-26 v0.2 · `npm test` 17/17 · browser 390×844: ✕ si toglie al secondo tocco, trascinamento riga = 5 ✕, ricarica → partita ripresa (5 mosse, tempo conservato), travaso animato, vittoria 3★ 401 punti, progressi; desktop scuro (ja) OK
- 2026-10-26 v0.1 · screenshot chiaro/scuro/RTL OK
