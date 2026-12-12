# Hari Calcio Manager

Gestionale di calcio kawaii: scegli un club di animali e lo guidi per più stagioni (campionato con promozioni e
retrocessioni, coppa, rosa, formazione e tattica, allenamenti, mercato, bilancio in ghiande). Ogni partita si gioca in
uno di tre modi: **Risultato immediato**, **Guarda** (campo visto dall'alto in stile calcio anni '90, ma tutto originale
e in stile Hari Hari) e **Gioca** (controlli il giocatore attivo con levetta e pulsanti, o col trascinamento per tirare).

- id `fm`, brand **Hari Calcio Manager** (non tradotto), regole `r_fm`, tutorial `tu_fm_1..4`, testi `fm_*` (160 chiavi
  in 43 lingue), brano `fm` (percussioni `stadium` + coro del pubblico), tinta `--tint-fm`, token `--fm-*` (fm.css).
- Nessun nome, logo o grafica di giochi o squadre reali: club inventati (Ricci Rossi, Panda United, Volpi Volanti,
  Conigli FC…) in città vere, calciatori-animali con nomi generati (non si traducono), maglie generate.
- `since: '0.41.0'` nel catalogo; nessuna rete, nessun file esterno.

## File
| File | Righe | Cosa |
|---|---|---|
| `fm-gen.js` | ~150 | generatore con seme (mulberry32 con stato in JSON), mondo (16 club, 330 giocatori), giocatori, maglie, valore e stipendio |
| `fm-match.js` | ~750 | motore di partita: fisica della palla e dei giocatori, IA a ruoli, moduli, tattica, stanchezza, cambi, gol, rimesse, risultato |
| `fm-rules.js` | ~140 | parte del motore: palle inattive (calcio d'inizio, rimessa, angolo, rinvio, punizione) e giocatore umano (modo Gioca) |
| `fm-logic.js` | ~520 | carriera: calendario, giornate, classifica, coppa, promozioni, rosa e formazione, allenamento, mercato, bilancio, fragoline |
| `fm-art.js` | ~160 | testi di riserva (inglese), musetti degli animali, maglie SVG, icone, card e tutorial |
| `fm-pitch.js` | ~370 | campo dall'alto su canvas 2D: tribune col pubblico, cartelloni, porte con la rete, bandierine, tabellone, sprite, palla, radar |
| `fm-hub.js` | ~225 | schermate del gestionale (HTML): scelta della squadra, schede, fine stagione |
| `fm-ui.js` | ~500 | `create()`, azioni, partita in tempo reale (ciclo, input touch e tastiera, pausa con cambi e tattica), registrazione |
| `fm.css` | ~200 | token (chiaro, scuro = notturna, alto contrasto, daltonici) e stile |

Ordine di caricamento (catalogo, lazy load): `fm.css, fm-gen, fm-match, fm-rules, fm-logic, fm-art, fm-pitch, fm-hub, fm-ui`.
Test: `tests/fm.test.mjs`; benchmark in `tools/selftest.mjs`; prova nel browser `tools/fm-e2e.mjs`.

## Livelli = stagioni
- Una stagione = 18 giornate (`s.cal`): 14 di campionato e 4 turni di coppa (uno ogni tre giornate di campionato).
- A fine stagione il gioco chiama `ctx.win()` con **1–3 fragoline** (`HH.fm.rate`): 1 = stagione finita, 2 = obiettivo
  raggiunto, 3 = obiettivo superato di almeno 2 posti **oppure** un trofeo (campionato o coppa). "Avanti" (o
  `fresh()`) passa alla stagione dopo con lo stesso club; "Nuova partita" e "Ricomincia" chiedono conferma per una
  carriera nuova. Il livello dell'app conta quindi le stagioni giocate.
- **Obiettivo adattato alla forza** (`objective`): si ordina la divisione per forza (media dei migliori 11 per ruolo).
  Prima divisione: 1ª–2ª più forte → vincere il campionato (1°); 3ª–5ª → tra le prime quattro; altrimenti → salvezza
  (6°). Seconda divisione: 1ª–3ª → promozione (2°); 4ª–6ª → tra le prime quattro; altrimenti → non ultimi (7°).
- `progress(s)` = giornate giocate / 18 (in partita si aggiunge la frazione della partita in corso); guida la musica.
- `parTime` = 30 minuti a stagione. `paused()` è vero solo con una partita in pausa (o finita): nel gestionale il tempo
  di gioco conta, perché si sta giocando.
- `moves` = azioni del gestionale e giornate (indicatore "mosse" dell'app); `undo()` annulla l'ultima azione del
  gestionale (scambio, tattica, mercato) fino alla prossima giornata; in partita mette in pausa.

## Campionato, coppa, promozioni
- 16 club: 8 in prima divisione, 8 in seconda. Girone all'italiana con il metodo del cerchio (`roundRobin`): andata in
  7 giornate, ritorno con le stesse coppie a campi invertiti; casa e fuori alternati (al più 3 di fila).
- Classifica: punti 3/1/0, poi differenza reti, gol fatti, scontri diretti (punti), nome.
- Coppa: sorteggio di tutte le 16 squadre (ottavi), poi quarti, semifinali e finale in gara secca; pareggio = rigori
  (5 a testa e poi a oltranza, deterministici, la probabilità di segnare dipende di poco dalla forza).
- Fine stagione: le ultime 2 della prima divisione scendono, le prime 2 della seconda salgono. I club del computer si
  rinforzano un po' in prima divisione e calano in seconda; il nostro ha la forza della rosa.
- Stagione dopo: età +1, crescita fino al potenziale per chi ha ≤ 24 anni, declino da 31, ritiri dai 34–36 anni (rose
  riempite con giovani nuovi), prestiti che tornano a casa, morale e condizione azzerati, due giovani nuovi nel vivaio.

## Rosa, formazione, allenamento
- Calciatore: specie (16 animali: riccio, coniglio, volpe, panda, gatto, orso, procione, rana, pinguino, koala,
  criceto, cane, tigre, pecora, gufo, topo), nome, numero, ruolo (POR/DIF/CEN/ATT), abilità 10–99 (velocità, tiro,
  passaggio, contrasto, parata), età, potenziale, condizione 0–100, morale 30–100, stipendio, valore.
- Valore complessivo per ruolo con pesi fissi (`fmGen.ovr`): POR 80% parata; DIF 50% contrasto; CEN 40% passaggio; ATT
  45% tiro e 35% velocità.
- Formazione: 11 posti del modulo (portiere primo) + 7 in panchina. Scheda **Squadra**: lavagna con i posti, tocca un
  posto e poi un giocatore per scambiarli (anche dalle riserve); "Sceglie Hari" = migliori per ruolo e condizione.
  Vista **Abilità** con tutte le abilità e il potenziale.
- Squalificati e acciaccati non giocano: prima di ogni partita la formazione si ripara da sola col migliore del ruolo.
- **Allenamento** settimanale: equilibrato, attacco (tiro, passaggio), difesa (contrasto, velocità), fiato (recupero
  +30), giovani (crescita × 1,8 per chi ha ≤ 21 anni), riposo (recupero +36, nessuna crescita). Crescita: una
  probabilità a settimana proporzionale alla distanza dal potenziale.
- Morale: vittoria +6, pareggio +1, sconfitta −5 per chi gioca (±1 per gli altri); sposta le abilità in partita di ±3.
- **Infortuni leggeri**: "ha il raffreddore" (1 giornata) o "si è storto la caviglia" (2 giornate), circa uno ogni
  quattro partite in tutto il campo; in partita il giocatore rallenta finché non esce. **Cartellini**: falli rari,
  giallo nel 30% dei falli, rosso solo al secondo giallo (1 giornata di squalifica); 3 gialli = 1 giornata.

## Mercato e bilancio
- Mercato (si rinnova ogni giornata): 3 giocatori tra i 30 più bravi non titolari delle altre squadre, 3 a caso, gli
  svincolati. Prezzo = valore × 1,15 (svincolati: valore × 0,3). **Prestito** in entrata: 15% del valore, il giocatore
  torna a casa a fine stagione. **Cessione**: 90% del valore, lo compra il club con meno giocatori. **Prestito in
  uscita** (≤ 23 anni): incassi il 60% della quota, va in seconda divisione per la stagione. **Vivaio**: promuovi
  (gratis) o lascia andare. Rosa tra 16 e 26 giocatori, sempre almeno un portiere.
- **Bilancio** = registro `s.ledger` di movimenti `[giornata, tipo, ghiande]` con segno: biglietti (partite in casa:
  spettatori × 0,02), stipendi (ogni giornata), sponsor (ogni giornata, di più in prima divisione), premi (vittorie,
  turni di coppa, posizione finale, coppa vinta), acquisti, cessioni, prestiti. Invariante (testato): somma dei
  movimenti della stagione = `s.cash − s.cash0`.

## Motore di partita (`fm-match.js` + `fm-rules.js`)
- **Uno solo per i tre modi**: Risultato immediato = `run(m)` (lo stesso `step` senza disegno e senza eventi);
  Guarda = `step` a ogni fotogramma (×1 o ×2); Gioca = `step(m, input)` con il giocatore attivo comandato dall'input.
  Passo fisso `DT = 1/30 s`, un tempo = 88 s di simulazione (45' sul tabellone): una partita guardata dura ~3 minuti.
- **Determinismo**: tutto il caso viene da `m.rs` (mulberry32 dentro lo stato), nessun `Math.random`. Lo stato è JSON
  puro (anche giocatori, palla, palla inattiva, registro): salvato a metà e ripreso continua identico (testato anche
  col giocatore umano).
- **Fisica**: campo 105 × 68 m, porte larghe 7,32 m e alte 2,44 m. Palla con altezza (gravità 9,8, rimbalzo 48%,
  attrito in aria e a terra), effetto (`sp`: accelerazione di traverso che si smorza), pali e traversa che respingono.
  Giocatori con velocità massima 5,4 + velocità × 0,035 m/s (meno con stanchezza o acciacco), accelerazione 20 m/s²,
  scivolata, tuffo, caduta, esultanza.
- **IA a ruoli**: ogni posto del modulo ha profondità e larghezza; la posizione di gioco si sposta con la palla, col
  possesso e con la mentalità (attaccanti che restano alti per il contropiede, difensori sempre dietro la palla).
  In difesa difensori e centrocampisti stringono sull'avversario più vicino alla loro zona (marcatura). Chi è più
  vicino al punto dove arriverà la palla la va a prendere; col **pressing** medio o alto va anche un secondo uomo.
  Chi ha la palla decide ogni 3–10 passi (più in fretta se è più bravo: la difficoltà dell'avversario al computer
  dipende dalla sua forza): tiro (entro ~26 m, angolo buono, meno se la linea di tiro è chiusa), cross dal fondo,
  passaggio (sui piedi o in profondità, valutato per avanzamento, spazio libero del compagno e rischio di intercetto,
  alto se la linea è chiusa o lungo), oppure dribbling scansando l'avversario. Portiere: si piazza tra palla e porta,
  esce sulle palle lente in area, si tuffa se ci arriva; la parata dipende dalla sua bravura, dalla forza del tiro e da
  quanto è lontano (presa o respinta). Contrasti in piedi o in scivolata pulita; un fallo ogni tanto (punizione).
- **Moduli**: 4-4-2, 4-3-3, 3-5-2, 5-3-2, 4-5-1, 4-2-3-1, 3-4-3. **Mentalità** difensiva/equilibrata/offensiva (altezza
  della squadra, voglia di tirare, larghezza in difesa, muri sui tiri). **Pressing** basso/medio/alto (pressatori,
  altezza, fatica). Si cambiano in pausa o al volo (bottoni della mentalità durante Guarda).
- **Stanchezza** e **cambi**: correre forte stanca, il pressing alto di più; massimo 5 cambi; il computer cambia i più
  stanchi o acciaccati dal 58'. Nel modo Gioca i cambi sono solo tuoi; in Guarda Hari cambia finché non ne fai uno tu.
- **Livello alla pari**: all'inizio della partita le abilità di tutti e 22 si spostano insieme verso una media di 66
  (`m.adj`): la differenza tra le due squadre resta, ma una partita di seconda divisione ha tanti gol quanto una di prima.
- **Statistiche** (`npm run bench`, 2000 partite alla pari con moduli misti): 2,55 gol a partita (40% / 26% / 34%);
  70 contro 58: la più forte vince il 56% e perde il 22%; 80 contro 50: 75% / 8%; stagioni intere 2,5–2,7 gol a
  partita. Mentalità offensiva: più tiri e più gol da entrambe le parti; difensiva: meno gol fatti e subiti. Modulo
  contro 4-4-2 (girone tra moduli, punti a partita): tutti tra 1,27 e 1,38.
- Prestazioni (Node): 12–14 ms a partita intera, ~2 µs a passo; una giornata (8 partite) 80–130 ms.

### Modo Gioca (`fm-rules.js`)
- Giocatore attivo: chi ha la palla, altrimenti il più vicino (cambia se un compagno è più vicino di 2,5 m), il
  ricevente di un passaggio. Freccia gialla e cerchio sotto i piedi.
- Levetta (dove appoggi il pollice, metà sinistra) o frecce/WASD. **Passaggio** (Z o K): al compagno nella direzione
  della levetta; senza palla cambia giocatore. **Tiro** (X, L o spazio): tenuto premuto si carica (anello sul pulsante,
  0,7 s = pieno); verso la porta mira tra i pali; senza palla scivolata pulita. **After-touch**: nei 0,5 s dopo il
  calcio la levetta di traverso dà l'effetto, avanti/indietro abbassa o alza. **Trascinamento** sulla metà destra:
  tiro nella direzione del gesto, forza dalla lunghezza e dalla velocità.
- Calci d'inizio, rimesse, angoli e punizioni li batte la squadra in automatico.

## Grafica (`fm-pitch.js`)
- Campo, linee, porte con la rete, cartelloni (fragola, ghianda, pallone), tribune con il pubblico di animali (musetti
  con orecchie tonde, a punta o lunghe) disegnati una volta in un canvas fuori schermo (≤ 15 px per metro, ridisegnato
  solo cambiando misura, orientamento o tema). A ogni fotogramma: la parte visibile, bandierine che sventolano,
  tabellone luminoso in tribuna (risultato, minuto, "GOL!" che lampeggia), 22 sprite, palla con ombra (più staccata e
  più grande quando è alta), coriandoli al gol, radar.
- Sprite (~2 m, 20–25 px): ombra, gambe che corrono, pantaloncini, maglia col motivo e il **numero**, braccia, testa
  dell'animale (orecchie e segni per specie, occhi solo se guarda verso di noi); tiro, lancio della rimessa, scivolata e
  tuffo sdraiati nella direzione del movimento, esultanza saltellando. Il portiere ha la maglia coi colori invertiti.
- Squadre mai distinte solo dal colore: motivo della maglia, numeri, radar con **cerchi** (casa) e **quadrati**
  (trasferta); maglia di riserva se i colori principali coincidono.
- Telecamera che segue la palla con un po' di anticipo; in verticale il campo è in verticale (porta di sopra x = 105).
  Interpolazione tra due passi del motore (30/s) per 60 fotogrammi. Densità dei pixel limitata a 2.
- Tema scuro = notturna (prato più scuro, velo di luce dei riflettori); alto contrasto e daltonici nei token.
- Ridisegno dopo `visibilitychange`, `pageshow` e la perdita del contesto; pausa automatica quando la pagina si nasconde.
- Misure (`tools/fm-e2e.mjs`, Chromium headless senza GPU): JavaScript per fotogramma (motore + disegno) 0,8–0,9 ms,
  7–8 ms con la CPU rallentata 4×; il rAF di headless è limitato dal compositore software (30–45 fps): su telefono il
  disegno dell'immagine di fondo è un'unica copia di texture.

## Audio
Brano `fm` (Fa maggiore, 128 bpm, marimba + pluck), percussioni `stadium`: grancassa, battimani sul 2 e sul 4, brusio
del pubblico e "oh-oh" del coro che crescono con `HH.music.crowd(x)` (la UI lo alza vicino alle porte, ai tiri e al gol).
Effetti: `fmWhistle(n)` (fischio corto, doppio all'intervallo, triplo alla fine), `fmKick(v)`, `fmGoal` (boato +
campanelle), `fmSave`, `fmPost` ("clang"), `fmCheer` (applauso a fine partita vinta).

## Salvataggio
- `snapshot()` = lo stato della carriera `s` (JSON, ~75 KB): `{ v, seed, rs, season, me, slot, phase, awarded, moves,
  teams[16] { id, name, short, city, kit, div, rep, form, ment, press, xi[11], bench[7], fans }, pl { id: giocatore },
  next, free, divs, fix, res, cup { rounds, res, winner }, cal, cash, cash0, ledger, train, obj, news, last, live, hist,
  market, youth, trophies }`.
- `s.live = { mode, side, m }` = partita in corso (Guarda o Gioca) con tutto lo stato del motore: riaprendo l'app la
  partita riparte in pausa dallo stesso punto.
- Copia in `HH.store('fm:career')`: la vittoria di fine stagione cancella il salvataggio dell'app, la carriera resta.
  `awarded` evita di assegnare due volte la stessa stagione (anche se si esce durante la vittoria).

## Oracoli (`tests/fm.test.mjs`)
- **Calendario**: ogni coppia una volta all'andata (prima metà) e una al ritorno a campi invertiti, ogni squadra una
  volta per giornata (anche con 4, 6, 10 squadre).
- **Classifica** ricalcolata da zero dai risultati (3/1/0, differenza reti, gol fatti, scontri diretti, nome) a metà e a
  fine stagione; **promozioni e retrocessioni** dalla classifica dell'oracolo; **coppa**: 8-4-2-1 partite, tutte e 16 al
  primo turno, vincitrice coerente con il risultato o i rigori, passa al turno dopo, una sola vincitrice.
- **Bilancio** coerente dopo ogni giornata e dopo acquisti, cessioni, prestiti e vivaio.
- **Motore**: determinismo, ripresa da JSON a metà partita (anche col giocatore umano), palla e giocatori in campo (o
  palla inattiva sulle linee), ≤ 11 per parte, ≤ 22 in tutto, ≤ 5 cambi; 1000 partite: media dei gol tra 2,3 e 3,3, la
  più forte di 12 punti vince ≥ 45% e perde ≤ 30%, nessun 6 gol di scarto in più dell'1%, massimo 9 gol; la mentalità
  offensiva tira di più e fa più gol totali, il pressing alto stanca di più, il modulo cambia il gioco; l'umano con
  levetta e tiro segna.
- **Stagioni intere** (2 carriere × 2 stagioni) senza errori; **salvataggio e ripresa** a metà stagione identici, anche con
  una partita in corso; fragoline coerenti con posizione e obiettivo.

## Limiti noti
- Niente fuorigioco e niente rigori in partita (un fallo in area diventa punizione dal limite); i rigori ci sono solo
  per la coppa e sono simulati.
- Nel modo Gioca palle inattive automatiche; il portiere non si comanda.
- Le altre squadre comprano e vendono solo tra una stagione e l'altra (rose riempite con giovani).
- Fps reali su telefono da misurare (vedi TODO): le misure sono di Chromium headless senza GPU.
