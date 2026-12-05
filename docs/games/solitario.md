# Hari Solitario

Due solitari con i **mazzi regionali** da 40 carte della libreria temi: il **Klondike adattato a 40 carte** e la
**Piramide dell'11**. Di base ogni partita è controllata da un **solver**: si può sempre vincere. Un solo giocatore, niente
rete. Arrivo: `since: '0.40.0'`.

File: `src/games/solitario-logic.js` (regole, solver, generatore, `HH.solitario`), `src/games/solitario-ui.js` (tavolo,
tocco e trascinamento, aiuti, card, tutorial), `src/games/solitario.css` (tinta `--tint-solitario`, prefisso `so-`).
Dal nucleo dei giochi di carte ([../cards.md](../cards.md)) prende i disegni delle carte (`cards-art.js`), i token `cd-`,
il foglio delle opzioni e la **scelta del mazzo condivisa** (`HH.cardDecks` in `cards-table.js`, stessa preferenza
`cd:deck` degli altri giochi). Non usa `HH.cards` (partita a turni) né `cards-net.js`: un solitario non ha turni,
avversari né viste da nascondere, quindi `players: 1` nel nucleo non serve. Test: `tests/solitario.test.mjs`; benchmark in
`tools/selftest.mjs`; prova nel browser `tools/cards-e2e.mjs --only sol`.

## Klondike a 40 carte
- **Distribuzione**: 7 colonne con 1, 2, … 7 carte (28), solo l'ultima di ogni colonna scoperta; le altre **12 nel mazzo**.
- **Fondazioni**: quattro, una per seme, dall'**Asso al Re** (Asso, 2 … 7, Fante, Cavallo, Re).
- **Colonne**: si mette una carta su un'altra di **un valore più alta e di seme diverso** (un 6 di coppe su un 7 di
  denari, di bastoni o di spade). Le carte italiane non hanno rosso e nero: "seme diverso" sostituisce l'alternanza dei
  colori del Klondike francese (è più permissivo: 3 semi su 4 invece di 2).
- Si sposta una carta oppure una **scala** già scoperta (ogni carta di seme diverso e un valore sotto la precedente).
- In una **colonna vuota** va solo un **Re** (o una scala che parte dal Re).
- La carta coperta rimasta in cima a una colonna **si gira da sola**.
- **Mazzo**: si gira **una carta alla volta** sugli scarti; finito il mazzo si rigira gli scarti, **quante volte si
  vuole**. La carta in cima agli scarti si può giocare.
- Si può **riprendere una carta dalla fondazione** e rimetterla in una colonna.
- Si vince con tutte le 40 carte in fondazione.

## Piramide dell'11
- **Distribuzione**: 28 carte scoperte a **piramide** (7 file, da 1 a 7 carte; ogni carta è coperta da due della fila
  sotto), le altre **12 nel mazzo**.
- Si tolgono **coppie di carte libere** (nessuna carta sopra) la cui **somma fa 11**: **Asso + Re**, **2 + Cavallo**,
  **3 + Fante**, **4 + 7**, **5 + 6** (valori delle carte italiane: Fante 8, Cavallo 9, Re 10). Con 40 carte le coppie
  coprono tutto il mazzo (20 coppie, nessuna carta che va via da sola come il Re nella piramide francese).
- La carta **in cima agli scarti** è libera e fa coppia con una carta della piramide.
- **Mazzo**: si gira una carta alla volta sugli scarti; finito il mazzo si rigira gli scarti: in tutto **3 giri**.
- Si vince togliendo **tutta la piramide** (il mazzo può avanzare).

### Perché non "Il Cento" o "la Regina"
La richiesta chiedeva anche un solitario tradizionale italiano, per esempio Il Cento o la Regina, "di cui essere sicuri
sulle regole". **Il Cento** si gioca contando da 1 a 10 mentre si girano le carte, e va avanti senza nessuna decisione
del giocatore: "solo partite risolvibili", suggerimenti e annulla non avrebbero senso. Della **Regina** esistono versioni
regionali diverse e non c'è una regola sola di cui essere certi. Per questo la seconda variante è la **Piramide**, un
solitario classico con regole ben definite, molto giocato anche in Italia, che con le carte italiane funziona benissimo
perché le coppie da 11 coprono esattamente il mazzo da 40.

## Partite risolvibili (regola d'oro 3)
Opzione **"Solo partite risolvibili"**, attiva di base: il generatore (`generate(variant, seed, true)`) mescola e fa
girare il solver con un limite di nodi; scarta le distribuzioni senza soluzione e tiene la prima risolta (con la sua
soluzione). Spenta, la distribuzione è a caso (avviso "Mescolata a caso: potrebbe non essere risolvibile").

### Solver (`solve(state, limit)`)
- **Klondike**: ricerca in profondità con **memoria degli stati visti** e limite di nodi. Il mazzo con il rigiro infinito
  è un **anello**: ogni carta del mazzo e degli scarti è raggiungibile con un certo numero di "gira", quindi "gioca la
  carta X del mazzo" è una macro-mossa che si espande in tante `draw` quante servono. Le **mosse sicure in fondazione**
  (Asso e 2 sempre; una carta di valore v quando tutte le carte di valore v − 1 degli altri semi sono già in fondazione,
  così nessuna carta delle colonne potrà più servirsene) si applicano subito senza ramificare. Ordine delle mosse: in
  fondazione, quelle che **scoprono una carta coperta** (prima le colonne con più coperte), quelle che svuotano una
  colonna o liberano una carta per la fondazione, poi le carte del mazzo. Potatura: niente spostamenti di colonna in
  colonna che non scoprono niente, niente Re da una colonna già "pulita" a una vuota, niente ritorni dalla fondazione.
  Per questo, se non trova una soluzione, la partita **non è dimostrata impossibile** (è solo "non trovata").
- **Piramide**: stato compatto (carte tolte in due maschere di bit, posizione nel mazzo, giro), ricerca esaustiva con
  memoria: decide sempre (risolvibile o no). Un filtro veloce scarta le piramidi impossibili a colpo d'occhio (una carta
  che ha tutte e quattro le sue "compagne da 11" sopra di sé non potrà mai essere tolta).

### Numeri (`npm run bench`, Node)
| Variante | Partite "solo risolvibili" | Distribuzioni casuali risolte dal solver |
|---|---|---|
| Klondike | ~1,1 distribuzioni per partita, ~3 ms in media | **97–99 %** (limite di 200 000 nodi; 148 su 150 con 10⁶ nodi) |
| Piramide | ~7 distribuzioni per partita, ~6 ms in media | **24 %** (ricerca esaustiva: le altre sono davvero impossibili) |
Il Klondike con il seme diverso e il mazzo infinito è quasi sempre risolvibile; la Piramide lo è una volta su quattro, e
senza l'opzione si incontrano spesso partite impossibili.

## Aiuti
- **Annulla** (pulsante del gioco): torna indietro di una mossa (il salvataggio tiene la distribuzione e la lista delle
  mosse: lo stato attuale si ricalcola rigiocandole).
- **Suggerimento**: il solver cerca una soluzione **dalla posizione attuale** e illumina la prima mossa (le carte che si
  spostano e la carta di arrivo, o il mazzo); se non la trova: "Da qui non c'è soluzione: prova ad annullare qualche
  mossa" (e illumina comunque una mossa possibile).
- **In fondazione** (Klondike): porta in fondazione, una dopo l'altra, tutte le carte sicure. Quando tutte le carte sono
  scoperte e il mazzo è finito, la partita **si chiude da sola**.

## Gioco col tocco
- **Trascina** una carta (o la scala che parte da lei) dove vuoi: su una colonna, su una fondazione, o (piramide) sulla
  carta che fa 11 con lei. Se la mossa non è valida la carta torna al suo posto.
- **Tocca** una carta per la **mossa automatica**: in fondazione se si può, altrimenti sulla colonna migliore (prima
  quelle non vuote). Nella piramide: se la carta ha **una sola** compagna libera, la coppia sparisce subito; altrimenti la
  carta si sceglie e si tocca la seconda.
- **Tocca il mazzo** per girare una carta (o rigirare gli scarti).
- Carte e posti hanno etichette accessibili; Invio o spazio su una carta = tocco.

## Fragoline e tempo
`rate` dal **tempo** di gioco (contato solo mentre la partita è aperta e attiva, salvato nella partita) e dagli **aiuti**
(suggerimenti; un Annulla conta mezzo): **3** fragoline senza aiuti entro il tempo di riferimento, **2** con al massimo 3
aiuti entro il doppio del tempo, altrimenti **1**. `parTime`: Klondike 6 minuti, Piramide 200 secondi. `progress` = carte
in fondazione / 40 (piramide: carte tolte / 28): guida la musica (brano `cards` condiviso).

## Correttezza (tests/solitario.test.mjs)
Oracoli scritti da capo nel test:
- mosse legali di Klondike e Piramide ricalcolate e confrontate con quelle del gioco su 400 partite giocate a caso, con lo
  stato dopo ogni mossa uguale a quello dell'oracolo;
- "solo risolvibili": per 150 semi per variante la soluzione del generatore si rigioca **con le regole dell'oracolo**
  fino alla vittoria;
- **solver indipendenti** scritti nel test, con un'altra ricerca: per il Klondike una ricerca in profondità con le mosse
  vere (ogni singola "gira", niente macro-mosse né potature) che deve risolvere almeno l'80 % delle partite generate e non
  dichiararne mai una impossibile; per la Piramide una ricerca esaustiva sullo stato completo che le risolve tutte, e che
  conferma "impossibile" quando il solver del gioco lo dice;
- mosse automatiche solo sicure (dopo di loro c'è ancora una soluzione), suggerimento = mossa legale, determinismo,
  ripresa dal JSON, validazione.

## Limiti
- Klondike solo con una carta alla volta (niente "pesca 3") e rigiro infinito; niente punteggio "alla Vegas".
- Il suggerimento nel Klondike può non trovare una soluzione che esiste (solver con potature e limite di nodi).
- Niente animazione delle carte che volano in fondazione oltre allo scorrimento (FLIP) tra una posizione e l'altra.
