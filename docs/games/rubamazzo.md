# Hari Rubamazzo

Il rubamazzo (o "rubamazzetto", "ruba mazzo") con i **mazzi regionali** da 40 carte della libreria temi: da 2 a 4
giocatori, ognuno per sé, contro il computer o con un amico in rete locale. Arrivo: `since: '0.40.0'`.

File: `src/games/rubamazzo-logic.js` (regole e bot, `HH.rubamazzo`), `src/games/rubamazzo-ui.js` (parti del tavolo,
card, tutorial), `src/games/rubamazzo.css` (tinta `--tint-rubamazzo`, mazzetti, furto); il resto è il nucleo comune dei
giochi di carte ([../cards.md](../cards.md)). Test: `tests/rubamazzo.test.mjs` e `tests/cards.test.mjs`; benchmark in
`tools/selftest.mjs`; prova nel browser `tools/cards-e2e.mjs`.

## Regole (rubamazzo classico)
- **Distribuzione**: 3 carte a testa e **4 scoperte in tavola**; quando tutti hanno finito le carte se ne danno altre 3 a
  testa finché il mazzo non finisce (a 2: 6 giri, a 3: 4, a 4: 3). Comincia chi sta dopo il mazziere.
- Al proprio turno si gioca **una carta**:
  - **Presa**: se in tavola c'è una carta di **pari valore** (fante 8, cavallo 9, re 10), la si prende e si mettono le
    due carte sul proprio **mazzetto scoperto**, con la carta giocata **in cima**;
  - **Furto**: se la carta in cima al mazzetto di un **avversario** ha lo stesso valore, si **ruba tutto il suo
    mazzetto** e lo si mette sul proprio, con la carta giocata in cima;
  - altrimenti la carta **va in tavola**.
- Con più possibilità (due carte uguali in tavola, presa o furto, due mazzetti rubabili) **si sceglie**.
- **Vince chi ha più carte** nel mazzetto alla fine della mano (parità in cima: nessuno). La partita si gioca a **mani
  vinte** (1, 2 o 3, opzione "Mani per vincere").

### Scelte fatte (le regole del rubamazzo cambiano molto da casa a casa)
| Punto | Scelta di Hari Rubamazzo | Perché |
|---|---|---|
| Presa per somma | **non ammessa** (variante "Presa per somma": se in tavola non c'è una carta di pari valore, si prendono due o più carte la cui somma è il valore della carta giocata, come nella scopa) | nel rubamazzo classico si prende solo l'uguale; la somma è un'usanza presa dalla scopa |
| Quante carte uguali | **una sola** (variante "Prendi tutte le uguali": una carta prende tutte quelle di pari valore in tavola) | la versione più diffusa; con "tutte" il gioco è più veloce |
| Obbligo di presa | **sì**: una carta che può prendere o rubare deve farlo (si può però giocare un'altra carta) | come nella scopa, così il tavolo spiega che cosa succede e i bambini non "perdono" prese per sbaglio |
| Proprio mazzetto | non si "ruba" da sé | ovvio, ma va detto: una carta uguale alla propria cima non fa niente |
| Carte rimaste in tavola alla fine | **non vanno a nessuno** | non contano per il conteggio; le varianti che le danno all'ultimo che ha preso sono poco diffuse |
| A 4 giocatori | **ognuno per sé** (niente coppie: `rules.pairs = false` nel nucleo) | il rubamazzo è un gioco individuale |
| Fine partita | a mani vinte | una mano dura pochi minuti; "chi ha più carte" non si somma bene tra mani |
Non ci sono: il furto "a catena" dalla tavola, le figure che prendono tutto, il "mazzetto chiuso" (coperto).

## Interfaccia
- Feltro come nella scopa: il mazzo con quante carte restano e le carte in tavola.
- Accanto a ogni giocatore (anche a te) il **mazzetto scoperto**: la carta in cima, grande abbastanza da riconoscerla, e
  quante carte ha.
- Tocca una carta: le carte che prende si illuminano di verde sul tavolo, il mazzetto che può rubare **pulsa in
  arancio**; la riga sotto spiega "C'è una carta di pari valore in tavola: la prendi!", "Rubi il mazzetto di Volpe: +7
  carte!", "Questa carta non prende niente: va in tavola" o "2 possibilità: scegli tu". Pallino verde sulle carte della
  mano che prendono o rubano.
- **Furto**: la carta arriva sul tavolo, la cima del mazzetto derubato si illumina, scritta "Rubato!" con le stelline e
  suono `cdSteal`, poi il mazzetto vola a chi l'ha rubato.
- Riepilogo: carte di ognuno, furti fatti, mani vinte sull'obiettivo, carte rimaste in tavola.

## Computer
I bot vedono solo la loro mano, la tavola, i mazzetti scoperti (cima e numero di carte) e le carte già uscite.
| Livello | Come gioca |
|---|---|
| Facile | se può prendere o rubare lo fa 7 volte su 10 (a caso tra le possibilità), altrimenti una carta a caso |
| Normale | valore della mossa (carte prese o rubate), meno un rischio grossolano: se restano in giro carte del valore della sua nuova cima, il mazzetto è in pericolo; preferisce calare valori già usciti |
| Esperto | **conta le carte** e simula: per ogni mossa immagina 24 volte (18 a 3, 10 a 4) le mani degli avversari (tra le carte non viste), li fa giocare in modo avido fino al suo turno successivo e gioca la sua risposta migliore; valuta il suo mazzetto meno il più grande degli altri. Così vede il **rischio del furto**, l'**esca** (calare una carta di cui ha il doppione: chi la prende gli offre il mazzetto) e il **doppione che protegge** il mazzetto (se glielo rubano, lo riprende) |
Forza misurata (`npm run bench`, 600 partite a 2 da una mano, alternando chi distribuisce): esperto–facile **72 %**,
esperto–normale **61 %**, normale–facile **66 %** (il rubamazzo è molto legato alla fortuna delle carte). A 3 e a 4
(una mano, il bot misurato a un posto e gli altri al livello più basso): esperto contro normali **42 %** e **36 %**
(attesi 33 % e 25 %). Test: a 2 l'esperto batte il facile in almeno il 60 % delle partite.

## Fragoline
Vittoria contro il computer: 3 fragoline con almeno 10 carte di distacco medio per mano dal secondo, 2 con almeno 4,
altrimenti 1. `parTime` = 3 minuti per mano. In rete non si assegnano.

## Rete
Da 2 a 4 giocatori: l'amico al posto 1 (a 4 niente "in coppia": tutti contro tutti), computer agli altri posti. I
mazzetti sono scoperti, quindi tutte le carte prese sono pubbliche; mano degli altri e mazzo non passano sulla rete.
Protocollo: [../cards.md](../cards.md#rete-hhcardsnet).

## Correttezza (tests/rubamazzo.test.mjs)
Oracolo scritto da capo: mosse legali per enumerazione (pari valore, tutte le uguali, somma con le maschere di bit,
furti dalle cime degli altri, obbligo di presa) confrontate con quelle del gioco su 200 partite; arbitro che rigioca ogni
mano dalla distribuzione e conta le carte dei mazzetti: 1500 mani casuali tra bot a 2, 3 e 4 con le varianti, 40 carte
sempre, cime dei mazzetti uguali all'arbitro, furti e pareggi visti. Più esempi a mano (furto vero, varianti), niente
coppie a 4, bot che non guardano le carte coperte, forza dei bot.

## Limiti
- Senso di gioco fisso (posti in ordine crescente, come negli altri giochi di carte).
- L'esperto simula solo un giro avanti: due giri non lo rendono più forte (misurato) e costano il doppio.
