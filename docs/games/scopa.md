# Hari Scopa

La scopa a 40 carte con i **mazzi regionali** della libreria temi (napoletane, piacentine, siciliane, sarde,
piemontesi, salisburghesi…): contro il computer (Coniglietta, Volpe, Panda) o con un amico in rete locale. A 2, a 3
(ognuno per sé) o a 4 a coppie; varianti scopone scientifico, scopone classico, re bello e napola. Arrivo: `since: '0.39.0'`.

File: `src/games/scopa-logic.js` (regole, `HH.scopa`), `src/games/scopa-ui.js` (parti del tavolo, card, tutorial),
`src/games/scopa.css` (tinta `--tint-scopa`, animazioni della card); il resto è il nucleo comune dei giochi di carte
([../cards.md](../cards.md)). Test: `tests/scopa.test.mjs` e `tests/cards.test.mjs`; benchmark in `tools/selftest.mjs`;
prova nel browser `tools/cards-e2e.mjs`.

## Regole (scopa classica)
- **Distribuzione**: 3 carte a testa e 4 scoperte in tavola; quando tutti hanno finito le carte, altre 3 a testa finché
  il mazzo non è finito (a 2: 6 giri; a 3: 4 giri; a 4: 3 giri). Se in tavola all'inizio ci sono **3 o 4 re** si
  rimescola (con tre re in tavola il quarto ne prenderebbe uno solo e gli altri resterebbero lì).
- Si gioca una carta per turno, in senso fisso (posto 0, 1, 2…; il primo è quello dopo il mazziere, che gira a ogni mano).
- **Presa per uguaglianza**: la carta giocata prende una carta di pari valore (figure: fante 8, cavallo 9, re 10).
- **Presa per somma**: se non c'è una carta di pari valore, prende un gruppo di due o più carte la cui somma è il suo
  valore (3 + 4 con un 7).
- **Obbligo della carta singola**: se in tavola c'è una carta di pari valore, la presa per somma non è ammessa.
- **Obbligo di presa**: una carta che può prendere deve prendere. Si può però giocare un'altra carta che non prende
  (che allora va in tavola). Con più prese possibili il giocatore **sceglie** quale.
- **Scopa**: chi porta via tutte le carte del tavolo fa scopa (un punto), tranne all'**ultima giocata** della mano.
- **Ultima presa**: le carte rimaste in tavola alla fine vanno a chi ha preso per ultimo (non è scopa).

### Punti della mano
| Voce | Chi prende il punto |
|---|---|
| Carte | chi ha più carte (a 2 squadre: più di 20) |
| Denari | chi ha più denari |
| Settebello | chi ha il 7 di denari |
| Primiera | chi ha la primiera più alta: per ogni seme la carta migliore secondo la tabella 7 = 21, 6 = 18, asso = 16, 5 = 15, 4 = 14, 3 = 13, 2 = 12, figure = 10; senza almeno una carta per seme la primiera non vale |
| Scope | un punto per ogni scopa |
In caso di parità in una voce il punto non va a nessuno. A 3 giocatori il punto va a chi ha il valore più alto, solo se
è da solo.

**Partita**: a 11, 21 o 31 punti (opzione). Vince chi supera l'obiettivo con più punti degli altri alla fine di una mano;
se in cima c'è parità si gioca un'altra mano.

## Varianti (opzioni)
| Variante | Regola | Note |
|---|---|---|
| Scopone scientifico | solo a 4 a coppie: **10 carte a testa, tavola vuota** all'inizio, nessuna ridistribuzione | la richiesta parlava di "9 carte e tavola vuota": nello scopone scientifico ufficiale le carte sono 10 (40 / 4), quindi c'è anche la variante seguente |
| Scopone classico | solo a 4 a coppie: **9 carte a testa e 4 in tavola** | si escludono a vicenda con lo scientifico |
| Re bello | il re di denari vale un punto in più (a chi lo prende) | |
| Napola | asso, 2 e 3 di denari = 3 punti, più un punto per ogni denaro consecutivo (4, 5… fino al 10 = 10 punti) | la variante "napola intera vince la partita" non c'è |
Le varianti si combinano (es. scopone con re bello). Non ci sono: asso piglia tutto (scopa d'assi), scopa a 15 (cirulla),
scopa a perdere.

## Interfaccia
- Feltro: le carte in tavola e il mazzo con quante carte restano; avversari col dorso del mazzo, il mucchio delle prese
  (quante carte) e le **stelle** delle scope; nella barra i punti della partita.
- **Perché una presa**: tocca una carta e il tavolo illumina le carte che prende (verdi) o quella che **deve** prendere
  (arancio, pulsa: carta di pari valore); sotto, la riga spiega con le carte in piccolo: "7 = 7 · C'è una carta di pari
  valore: devi prendere quella", "7 = 3 + 4 · Presa per somma", "Questa carta non prende niente: va in tavola",
  "2 prese possibili: scegli tu", e "Scopa!" se la presa porta via tutto. Pallino verde sulle carte della mano che
  possono prendere.
- **Scelta della presa**: con più prese il foglio "Quali carte prendi?" mostra ogni presa con le carte e la somma.
- **Scopa!**: scritta che salta con le stelline, suono festoso (`cdScopa`).
- Riepilogo di fine mano: tabella carte, denari, settebello, primiera, scope (re bello e napola se attive) con il punto
  evidenziato, punti della mano e totale.

## Computer
I bot vedono solo la vista del loro posto (mano propria, tavolo, carte già prese da tutti).
| Livello | Come gioca |
|---|---|
| Facile | se può prendere, prende a caso 3 volte su 4; altrimenti una carta a caso |
| Normale | valuta ogni mossa: valore delle carte prese (carta, denaro, settebello, carte da primiera, re bello, napola), +10 per la scopa; carta calata = valore regalato; meno 6 se lascia in tavola una somma ≤ 10 (rischio di scopa) |
| Esperto | come il normale, ma conta le carte non ancora viste: per ogni valore calcola la probabilità che l'avversario successivo ne abbia una (ipergeometrica sulle carte non viste e sulle carte in mano sua) e il danno della sua presa migliore (con la scopa); sottrae il danno atteso. Preferisce calare carte "morte" (valori già usciti tutti) |
Forza misurata (`npm run bench`, 300 partite a 2 a 11 punti, alternando chi distribuisce): esperto–facile **79 %**,
esperto–normale **62 %**, normale–facile **69 %**. Test: l'esperto batte il facile in almeno il 70 % delle partite.

## Fragoline
Vittoria contro il computer: 3 fragoline con almeno max(4, obiettivo / 3) punti di distacco dal secondo, 2 con almeno 2,
altrimenti 1. Sconfitta: nessuna vittoria (pannello con la rivincita). `parTime` = 4 minuti per mano. In rete non si
assegnano fragoline (niente salvataggio).

## Rete
2 giocatori (amico al posto 1), 3 (amico + computer) o 4 (amico in coppia con te o contro, computer agli altri posti).
Chi ospita sceglie le regole; ognuno sceglie il proprio mazzo (è solo il disegno). Protocollo e anti-trucco:
[../cards.md](../cards.md#rete-hhcardsnet).

## Correttezza (tests/scopa.test.mjs)
Oracolo scritto da capo nel test: prese per enumerazione di tutti i sottoinsiemi del tavolo con l'obbligo della carta
singola, mosse legali con l'obbligo di presa, arbitro che rigioca ogni mano dalla distribuzione e conta i punti (primiera
con la tabella classica e i quattro semi, settebello, scope tranne l'ultima giocata, ultima presa, re bello, napola).
1500 mani casuali tra bot a 2, 3, 4, scopone e varianti: legali del gioco = legali dell'oracolo, ogni giocata legale,
punti uguali all'arbitro, 40 carte nei mucchi. Più esempi a mano, scopa all'ultima giocata, re in tavola, scopone a 10 e 9
carte, forza dei bot e bot che non guardano le carte coperte.

## Limiti
- Senso di gioco fisso (posti in ordine crescente; sullo schermo l'avversario successivo è a destra).
- Niente "accusi" né dichiarazioni: non servono nella scopa.
- I bot a 4 non si coordinano col compagno (giocano per la squadra solo attraverso i punti presi).
