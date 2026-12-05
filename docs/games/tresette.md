# Hari Tresette

Il tresette con i **mazzi regionali** da 40 carte della libreria temi: a 4 a coppie (il compagno di fronte) o a 2 "a
spizzichino" (con la pescata), contro il computer o con un amico in rete locale. Accusi (napoletana e buongioco) attivi di
base, segnali tra compagni (busso, volo, striscio) contro il computer. Arrivo: `since: '0.40.0'`.

File: `src/games/tresette-logic.js` (regole e bot, `HH.tresette`), `src/games/tresette-ui.js` (parti del tavolo, card,
tutorial), `src/games/tresette.css` (tinta `--tint-tresette`, accusi, segnali); il resto è il nucleo comune dei giochi di
carte ([../cards.md](../cards.md)). Test: `tests/tresette.test.mjs` e `tests/cards.test.mjs`; benchmark in
`tools/selftest.mjs`; prova nel browser `tools/cards-e2e.mjs` (`--only solo2|views2|net2`).

## Regole (tresette ufficiale)
- **4 giocatori a coppie** (posti 0-2 contro 1-3), **10 carte a testa**, niente briscola. Comincia chi sta dopo il
  mazziere (che gira a ogni mano); chi prende gioca per primo la mano dopo.
- **Obbligo di rispondere al seme**: chi ha carte del seme di uscita deve giocarne una; solo chi non ne ha gioca una
  carta qualsiasi (che non prende mai).
- **Chi prende**: la carta più alta del seme di uscita. Ordine: **3, 2, Asso, Re, Cavallo, Fante, 7, 6, 5, 4**.
- **Punti** (contati in terzi, per non perdere niente per strada): **Asso 1 punto**; **2, 3, Re, Cavallo, Fante 1/3**;
  7, 6, 5, 4 niente; **ultima presa 1 punto**. A fine mano i terzi di ogni coppia si dividono per 3 per difetto: le carte
  valgono 35 terzi (11 e 2/3), e la somma delle due coppie è **sempre 11 punti per mano** (i 2/3 avanzati si perdono).
- **Partita a 21 o 31 punti** (opzione): vince chi arriva all'obiettivo con più punti alla fine di una mano; se le due
  coppie sono pari in cima si gioca un'altra mano.

### Accusi (variante "Accusi", attiva di base)
Al proprio turno **nella prima mano** (prima di giocare la prima carta) chi ha in mano:
| Accuso | Carte | Punti |
|---|---|---|
| **Napoletana** | Asso, 2 e 3 dello stesso seme | 3 |
| **Buongioco** di tre | tre 3, tre 2 o tre Assi | 3 |
| **Buongioco** di quattro | tutti e quattro i 3, i 2 o gli Assi | 4 |
lo dichiara (mossa `{ acc: 1 }`, che non passa il turno): tutti gli accusi della mano insieme, i punti vanno alla coppia,
e le carte dichiarate diventano **pubbliche** (accanto al giocatore, "Carte mostrate"). Una carta può stare in due accusi
(il 3 di denari in una napoletana e in tre 3). Chi gioca la sua prima carta senza dichiarare perde l'accuso (come nelle
regole). Non ci sono la "napoletana lunga" (punti in più per 4, 5… dello stesso seme) né gli accusi "a carte coperte".

**Riconoscimento automatico**: quando tocca a te con un accuso, la riga sotto lo dice e compare il pulsante **Accusa**
(che saltella); se tocchi due volte una carta, il foglio propone **Accusa e gioca** o **Gioca senza accusare**. Il
computer dichiara sempre. L'accuso si vede con un fumetto grande (nome, carte, punti) e il suono `cdAccuso`.

### Segnali tra compagni (variante "Segnali", solo a 4 contro il computer)
Chi è **di mano** può accompagnare la carta con un segnale, **sempre vero** (il gioco offre solo quelli veri):
| Segnale | Significato (dopo questa carta) |
|---|---|
| **Busso** | ho ancora la carta più alta rimasta in questo seme: prendi se puoi e ritorna qui |
| **Volo** | era la mia ultima carta di questo seme |
| **Striscio** | ne ho ancora almeno due di questo seme |
Si scelgono dal foglio che si apre con il secondo tocco ("Gioca senza segnale", "Busso: …", …). I segnali sono pubblici
(nella vita vera sono gesti che vedono tutti: un fumetto accanto a chi gioca) e i bot li usano. In rete non ci sono
(`h.on.sig` falso se un posto è `net`).

### A 2 giocatori (variante "a spizzichino")
10 carte a testa e **20 nel mazzo**: dopo ogni mano si pesca **una carta a testa, prima chi ha preso**, e la carta
pescata **si mostra all'avversario** (resta tra le "Carte mostrate" finché non si gioca). Finito il mazzo si giocano le
ultime 10 carte. Obbligo di rispondere al seme, punti, accusi e partita come a 4.

## Interfaccia
- Feltro: le carte della mano in corso davanti a chi le ha giocate (come nella briscola), che volano a chi prende; a 2
  il mazzo con quante carte restano.
- Accanto a ogni giocatore: i **punti presi** della sua coppia in terzi (es. `3⅔`) e gli accusi (`+3`); a 2 le carte
  pescate e mostrate dall'avversario.
- **Carte giocabili**: con l'obbligo di rispondere al seme le altre carte della mano sono spente e la riga dice "Devi
  rispondere al seme: gioca coppe". Tocca una carta: "Questa carta prende" / "non prende" / "Sei di mano".
- Riepilogo della mano: punti delle carte in terzi → punti, ultima presa, accusi, punti della mano e totale; sotto, gli
  accusi dichiarati con il nome.

## Computer
I bot vedono solo la vista del loro posto: la loro mano, le carte uscite, i semi che un avversario ha finito (`voids`,
dedotti da chi non ha risposto al seme o ha detto "volo"), gli accusi e i segnali.
| Livello | Come gioca |
|---|---|
| Facile | una carta a caso tra quelle permesse (dichiara gli accusi) |
| Normale | di mano gioca subito il 3, poi carte lisce del seme più lungo; risponde prendendo con la carta che vale di più se nessuno dopo può batterla (solo il 3 è "sicuro"), carica il compagno che prende col 3, altrimenti la carta meno preziosa; scarta prima le lisce |
| Esperto | **tiene il conto delle carte** e **deduce i semi finiti**: sa quali carte sono le più alte rimaste e se un avversario che gioca dopo può ancora battere (non se ha finito il seme); di mano gioca il seme che **entrambi gli avversari hanno finito** (la mano è della coppia), torna nel seme dove il compagno ha **bussato**, incassa le carte più alte rimaste partendo dal seme più lungo; carica il compagno che prende di sicuro senza buttare le carte più alte; a 2, a mazzo finito, conosce tutte le carte e gioca la mossa migliore con una **ricerca completa** (alfa-beta, fino a 5 carte a testa) |
Forza misurata (`npm run bench`, 200 partite a 21): a coppie esperto–facile **87 %**, esperto–normale **67 %**,
normale–facile **73 %**; a 2 esperto–facile **94 %**, esperto–normale **64 %**, normale–facile **84 %**. Test: a coppie
l'esperto batte il facile in almeno il 75 % delle partite; la ricerca del finale a 2 coincide col minimax dell'oracolo.

## Fragoline
Vittoria contro il computer: 3 fragoline con almeno max(5, obiettivo / 3) punti di distacco, 2 con almeno 2, altrimenti
1. `parTime` = 5 minuti per mano. In rete non si assegnano (niente salvataggio).

## Rete
4 giocatori (amico in coppia con te al posto 2, oppure contro al posto 1, computer agli altri posti) o 2 (amico al
posto 1). Chi ospita sceglie le regole. Le carte accusate e quelle pescate a 2 sono pubbliche (`known` nella vista), tutto
il resto della mano degli altri e il mazzo non passano mai sulla rete (test anti-trucco di `tests/cards.test.mjs`).
Protocollo: [../cards.md](../cards.md#rete-hhcardsnet).

## Correttezza (tests/tresette.test.mjs)
Oracolo scritto da capo: ordine delle carte e vincitore della mano (3000 mani casuali), accusi (2000 mani di 10 carte),
mosse legali (rispondere al seme, segnali veri e tutti offerti, accuso solo al proprio turno della prima mano, mosse
illegali rifiutate), arbitro che rigioca ogni mano dalla distribuzione (con la pescata a 2) e conta i punti in terzi e gli
accusi: 1500 mani casuali tra bot a 4 e a 2, con e senza segnali e accusi, sempre 11 punti di carte, i bot dichiarano
sempre gli accusi. Più: pescata a 2 pubblica, bot che non guardano le carte coperte, ricerca del finale ottima, forza.

## Limiti
- Senso di gioco fisso (posti in ordine crescente, come negli altri giochi di carte; nel tresette vero si gira in senso
  antiorario).
- Niente "chiamarsi fuori" (dichiarare di aver raggiunto 21 durante la mano), niente tresette a 3 ("terziglio") né a 6.
- Accusi senza napoletana lunga; i segnali sono parole in un fumetto, non gesti, e solo contro il computer.
- L'esperto a 4 non fa una ricerca completa (troppe combinazioni) e non usa la probabilità delle carte nascoste oltre
  ai semi finiti.
