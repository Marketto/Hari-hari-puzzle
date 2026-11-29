# Hari Metro

Gestionale di metropolitana in tempo reale sulle mappe (semplificate) di vere città italiane ed europee, Ostia
compresa. Il ciclo è quello dei classici «disegna la metro» (stazioni che compaiono, passeggeri a forme, linee
tracciate col dito, premi settimanali), con grafica, suoni e interfaccia originali kawaii: stazioni con la faccina che si
preoccupa quando si affollano, trenini con gli occhi, Hari capotreno col berretto che dà i consigli.

- id `metro`, brand **Hari Metro** (non tradotto), regole `r_metro`, tutorial `tu_metro_1..4`, brano `metro`, tinta
  `--tint-metro`, token `--mt-*`, chiavi `mt_*` (63 nuove, 20 sono i nomi delle città).
- File: `src/games/metro-geo.js` (elenco delle città, traguardi e parametri, griglia della città, percorsi ottilinei,
  attraversamenti dell'acqua), `src/games/metro-logic.js` (simulazione), `src/games/metro-art.js` (testi di riserva,
  forme, icone, card, tutorial), `src/games/metro-draw.js` (disegno del canvas), `src/games/metro-ui.js` (interfaccia),
  `src/games/metro.css`; città in `src/games/metro-city-<id>.js` (file `extra` del catalogo, scaricati solo aprendo la
  città), generate da `tools/metro-cities.mjs`.
- Test: `tests/metro.test.mjs` + `tests/_metro-bot.mjs` (bot), caso in `tests/resume.test.mjs`, blocco «Hari Metro» in
  `tools/selftest.mjs`; prova nel browser `tools/metro-e2e.mjs` (Playwright, tocchi veri, foto, prestazioni).
- Effetti nuovi in `src/core/audio.js`: `mtDing` (stazione nuova), `mtPop` (passeggero arrivato), `mtArrive` (treno in
  stazione), `mtWarn` (affollamento).

## Regole
- **Stazioni** a forma di cerchio, triangolo, quadrato (le più comuni) e, dalla seconda settimana, forme speciali
  rare e diverse per città (stella, cuore, goccia, croce, rombo). Nascono nel tempo dentro l'impronta della città, mai in
  acqua né su colline e grandi parchi, ad almeno 2,3 unità l'una dall'altra, in un cerchio che si allarga dal centro.
- **Passeggeri**: piccole forme accanto alla stazione; ognuno vuole arrivare a una qualsiasi stazione con la sua forma,
  anche cambiando linea. Ogni passeggero arrivato = 1 punto (le «mosse» dell'app).
- **Linee** (7 colori, 3 disponibili all'inizio): trascina da una stazione all'altra per crearne una e continua a
  passare sulle stazioni per allungarla; trascina il **tappo** colorato col numero a un capo per allungarla (tornando
  sulla stazione precedente toglie l'ultima, arrivando sull'altro capo chiude l'anello); trascina il **centro di un
  tratto** su una stazione per inserirla; **tocca** una linea (o il suo pallino in basso) per selezionarla: «Togli
  linea», oppure tocca una sua stazione per toglierla. Si può modificare anche in pausa.
- **Treni**: ogni linea nuova ha subito una locomotiva; vanno avanti e indietro (o girano sugli anelli), 6 posti per
  carrozza, sosta più lunga con più gente che sale e scende.
- **Acqua**: ogni tratto che attraversa fiume, mare, lago o laguna consuma un **ponte/galleria** per ogni tratto
  d'acqua (Tevere, Senna, Tamigi, laguna di Venezia…); i canali stretti (Navigli, canali di Amsterdam, Saint-Martin,
  canale di Lisbona, Wienfluss) si attraversano gratis. Senza ponti liberi il tratto non si fa.
- **Settimane**: un giorno = 14 s a ×1, la domenica Hari porta una locomotiva (sulla linea più carica) e si sceglie un
  premio tra due: linea nuova (fino a 7), carrozza (alla linea più carica), +2 ponti/gallerie, interscambio (la
  stazione più in difficoltà tiene 14 passeggeri invece di 6 e fa salire due volte più in fretta), locomotiva.
- **Affollamento**: con più di 6 passeggeri in attesa (14 con l'interscambio) l'anello rosso della stazione si
  riempie; se resta pieno per 45 s di gioco la partita finisce. Sotto il limite l'anello si svuota.
- **Orologio**: giorno della settimana (nomi da `Intl.DateTimeFormat` nella lingua dell'app) e numero della
  settimana; pausa / ×1 / ×2 (Spazio, 1, 2 da tastiera); pausa automatica quando l'app va in background, la partita
  ripresa da un salvataggio parte in pausa.
- **Fragoline**: 3 traguardi di passeggeri per città (tabella sotto). La partita continua oltre il terzo
  (senza fine, per il record). A fine partita con almeno una fragolina = vittoria dell'app; senza, finestra
  «Troppa folla!» con Riprova e Cambia città. Dopo il primo traguardo la bandierina in basso chiude la giornata e
  tiene le fragoline.
- **Città e sblocco**: Roma, Ostia e Milano aperte; ogni città con almeno una fragolina apre la successiva
  dell'ordine (Roma, Ostia, Milano, Parigi, Firenze, Londra, Bologna, Berlino, Torino, Madrid, Napoli, Barcellona,
  Genova, Amsterdam, Palermo, Vienna, Praga, Lisbona, Atene, Venezia). Record e fragoline in `metro:rec`, città scelta in
  `metro:city`; ogni città ha il suo posto di salvataggio `metro@<città>` (catalogo `slots`).
- **Camera**: inquadra le stazioni (minimo 13 × 13 unità) e si allarga piano piano quando la città cresce; due dita (o la
  rotellina) per avvicinare fino a ×4 e spostare la mappa. Etichette dei quartieri (nomi veri, non tradotti) quando
  la scala lo permette.
- **Accessibilità**: forme + colori per i passeggeri; linee col numero sul tappo e, con i colori per daltonici, palette
  Okabe-Ito e un tratteggio diverso per ogni linea; token per alto contrasto; consigli di Hari in `aria-live`.
- **RTL**: la barra e le finestre seguono la direzione della lingua (arabo); la mappa resta col nord in alto.

`progress` = 0,6 × passeggeri / 3° traguardo + 0,39 × affollamento massimo (la musica accelera con la pressione),
1 a partita vinta. `rate` = traguardi raggiunti. `parTime` = 0,4 s per passeggero.

## Curva di difficoltà (parametri in `metro-geo.js`, `CITIES`)

| Città | Traguardi | Ponti iniziali | Stazione nuova ogni | Passeggero ogni (per stazione) | Forme speciali | Note |
|---|---|---|---|---|---|---|
| Roma | 180/420/800 | 3 | 16 s | 10 s | stella, cuore | Tevere con le anse, Aniene |
| Ostia | 200/500/950 | 2 | 17 s | 10,5 s | cuore | mare, Tevere e Canale dei Pescatori dai dati OSM |
| Milano | 200/450/800 | 1 | 16 s | 10 s | stella, rombo | Navigli e Martesana gratis, Lambro, Idroscalo |
| Parigi | 200/450/800 | 3 | 15,5 s | 9,5 s | stella, cuore, croce | Senna, canale Saint-Martin |
| Firenze | 200/450/800 | 3 | 16 s | 10 s | cuore, rombo | Arno, colline a nord e a sud |
| Londra | 200/450/800 | 3 | 15,5 s | 9,5 s | stella, croce, rombo | Tamigi con l'Isle of Dogs, Lea |
| Bologna | 180/400/750 | 1 | 15,5 s | 9,5 s | cuore, goccia | Reno e Savena ai lati, colli a sud |
| Berlino | 200/450/800 | 3 | 15 s | 9,5 s | stella, goccia, rombo | Sprea, Landwehrkanal, Tiergarten |
| Torino | 180/400/750 | 3 | 15,5 s | 9,5 s | stella, goccia | Po, Dora, Stura, Sangone, collina |
| Madrid | 200/450/800 | 1 | 15 s | 9 s | stella, cuore, rombo | Manzanares, Casa de Campo, Retiro |
| Napoli | 200/450/800 | 2 | 15 s | 9,5 s | cuore, goccia, croce | golfo, Posillipo, Vesuvio |
| Barcellona | 180/400/750 | 2 | 15 s | 9 s | stella, cuore, goccia | costa in diagonale, Montjuïc, Collserola |
| Genova | 180/400/750 | 3 | 15,5 s | 9,5 s | goccia, croce | striscia tra mare e monti, Polcevera, Bisagno |
| Amsterdam | 200/450/800 | 4 | 15 s | 9 s | stella, goccia, croce | IJ larghissimo, anelli dei canali gratis, Amstel |
| Palermo | 180/400/750 | 2 | 15 s | 9 s | cuore, rombo | mare a est, Monte Pellegrino, Oreto |
| Vienna | 200/450/800 | 3 | 14,5 s | 9 s | stella, cuore, goccia, rombo | Danubio con la Donauinsel, Donaukanal, Prater |
| Praga | 180/400/750 | 4 | 14,5 s | 9 s | stella, cuore, croce | Moldava con l'ansa di Holešovice |
| Lisbona | 200/450/800 | 2 | 14,5 s | 9 s | cuore, goccia, rombo | estuario del Tago, Monsanto |
| Atene | 180/400/750 | 1 | 14 s | 8,5 s | stella, cuore, goccia, croce | golfo Saronico, Imetto, Acropoli |
| Venezia | 250/600/1000 | 6 | 15 s | 8 s | tutte | laguna ovunque, Canal Grande: quasi tutto è un ponte |

In tutte le città il ritmo cresce col tempo: stazione nuova ogni `sp × max(0,55; 1,25 − 0,1 × settimane)` secondi
(±25%), passeggeri `(0,8 + 0,1 × settimane) / px` al secondo per stazione.

Bot dei test (`npm run bench`, 8 semi per città): 1ª fragolina in 159 partite su 160, 2ª in circa metà, 3ª raramente;
partite di 3,3–5,6 settimane (5–9 minuti a ×1). Il bot è volutamente semplice (attacca ogni stazione nuova col tratto
più corto, apre una linea verso la forma più richiesta dalla stazione più affollata): un giocatore che usa anelli,
scambi e ribilancia le linee fa molto di più.

## Algoritmo
- **Geografia** (`tools/metro-cities.mjs` → `metro-city-<id>.js`): forme disegnate a mano in unità di mappa (W × H,
  nord in alto), fiumi e canali come linee larghe, mari/laghi/lagune come poligoni, isole che li bucano, colline e
  parchi, impronta della città, centro, quartieri. **Ostia** è ricavata dai dati OpenStreetMap di Hari Taxi
  (`drive-map-ostia.js`): maschera dell'acqua a celle di 27 m allargata di una cella, componenti connesse grandi,
  contorno (marching squares sui bordi delle celle), Douglas-Peucker a 0,12 unità; la foce del Tevere (Fiumara Grande)
  e la costa di Fiumicino, fuori dall'area di Hari Taxi, sono aggiunte a mano.
- **Griglia** (`prep`, una volta per città, 0,3–5 ms): 4 caselle per unità, classe terra / acqua che costa / canale
  gratis / collina-parco; le linee d'acqua segnano ogni casella che toccano (niente buchi), i fiumi sono dipinti dopo le
  isole (il Canal Grande scorre dentro Venezia).
- **Stazioni**: tentativi casuali (seme) nel cerchio della città; valide se terra al centro e su due anelli (0,28 e
  0,55 unità), nell'impronta, a distanza minima dalle altre.
- **Tratti**: percorso ottilineo (diagonale a 45° poi dritto); ponti = ingressi in acqua costosa campionando ogni 0,1
  unità; in cache per coppia di stazioni. I tratti condivisi da più linee si disegnano affiancati.
- **Instradamento**: per ogni forma una BFS a più sorgenti sul grafo delle linee dà la distanza in fermate da ogni
  stazione; ricalcolata quando la rete cambia. Si sale se la prossima fermata del treno è più vicina alla meta, si resta
  finché lo è, si scende per cambiare quando non lo è più (anche dopo una modifica della linea). Linee tolte: i
  passeggeri scendono alla fermata verso cui andava il treno.
- **Simulazione** deterministica a passo fisso di 1/30 s; il generatore casuale (mulberry32) ha lo stato nel
  salvataggio, quindi la ripresa da JSON continua identica. Le locomotive in più vanno alla linea con più attesa per
  treno (contando anche la lunghezza).
- **Disegno**: canvas 2D con devicePixelRatio (fino a 2,5), tutto ridisegnato a ogni fotogramma: ~0,7 ms per
  fotogramma a fine partita (Londra, 42 stazioni, 12 treni) in Chromium.
