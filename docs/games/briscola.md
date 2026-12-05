# Hari Briscola

La briscola con i **mazzi regionali** da 40 carte della libreria temi, contro il computer o con un amico in rete
locale: a 2, a 4 a coppie (con i segnali tra compagni contro il computer) o a 3 (variante, senza un 2). Arrivo:
`since: '0.39.0'`.

File: `src/games/briscola-logic.js` (regole, `HH.briscola`), `src/games/briscola-ui.js` (parti del tavolo, card,
tutorial), `src/games/briscola.css` (tinta `--tint-briscola`); il resto è il nucleo comune dei giochi di carte
([../cards.md](../cards.md)). Test: `tests/briscola.test.mjs` e `tests/cards.test.mjs`; benchmark in `tools/selftest.mjs`;
prova nel browser `tools/cards-e2e.mjs`.

## Regole
- **Distribuzione**: 3 carte a testa; la carta successiva si **gira scoperta sotto il mazzo**: il suo seme è la
  **briscola** ed è l'ultima carta che si pescherà (la prende chi pesca per ultimo).
- Il primo a giocare è quello dopo il mazziere (che gira a ogni mano). Si risponde con **qualsiasi carta**: non c'è
  obbligo di rispondere al seme né di prendere.
- **Chi prende**: la briscola più alta; se non ci sono briscole, la carta più alta del **seme di uscita** (le carte di
  altri semi non prendono mai). Ordine: **Asso, 3, Re, Cavallo, Fante, 7, 6, 5, 4, 2**.
- Chi prende **pesca per primo** (poi gli altri in ordine) e **gioca per primo** la mano dopo. A mazzo finito si giocano
  le ultime 3 carte.
- **Punti**: Asso 11, 3 10, Re 4, Cavallo 3, Fante 2, le altre 0: **120** in tutto.
- **Mano**: vince chi fa **più di 60** punti (a coppie si sommano i punti dei compagni); 60 a 60 è pareggio.
- **Partita** a mani vinte: 1, 2 o 3 (opzione "Mani per vincere").

### A 3 giocatori (variante)
Si toglie **il 2 di coppe** (39 carte, 13 a testa; la scelta del 2 non conta per i punti, vale 0). Ognuno per sé: vince la
mano chi fa più punti (pareggio se due sono in testa a pari merito).

### A 4, segnali tra compagni (variante, solo contro il computer)
I compagni stanno di fronte (posti 0-2 contro 1-3). Con la variante attiva:
- il **compagno al computer** mostra all'inizio di ogni giro un segnale vero sulla sua mano: "Ho una briscola alta!"
  (asso o 3 di briscola), "Ho un asso o un tre" (carico), "Ho delle briscole", "Niente di buono";
- il giocatore può mostrare il suo con il pulsante **Segnale**; il compagno al computer ne tiene conto (con "briscola
  alta" carica la mano anche quando è rischioso).
I segnali tradizionali sono smorfie (labbra, occhi, spalle): qui sono fumetti, e i bot avversari li ignorano. In rete i
segnali non ci sono.

## Interfaccia
- Feltro: il mazzo con la **briscola girata** sotto (e la scritta "Briscola: <seme>"); a mazzo finito resta un promemoria
  con la carta di briscola. Le carte della mano in corso stanno davanti a chi le ha giocate; quando tutti hanno giocato
  restano un attimo e poi volano verso chi prende (che sorride), con un suono più festoso se la mano vale 20 punti o più.
- Accanto a ogni giocatore il mucchio con i **punti presi**.
- **Perché**: tocca una carta e la riga sotto dice "Questa carta prende: +N punti" o "Questa carta non prende" (se sei di
  mano: "Sei di mano: va bene qualsiasi carta. N punti"), con "Briscola" se la carta è di briscola.
- Riepilogo: chi ha vinto la mano (o pareggio), punti, carte prese, mani vinte sull'obiettivo.

## Computer
| Livello | Come gioca |
|---|---|
| Facile | una carta a caso |
| Normale | di mano un liscio (senza punti, non di briscola); se il compagno prende, carica; prende con lo stesso seme quando può; taglia con la briscola più bassa se in tavola ci sono almeno 10 punti; altrimenti scarta la carta meno preziosa |
| Esperto | come il normale, più il **conto delle carte uscite**: esce con un carico se nessuna carta non vista può batterlo, non carica il compagno se un avversario dopo può ribaltare, non spreca asso e tre di briscola su poco, taglia anche per 4 punti quando il mazzo sta finendo. **A 2 giocatori** gioca col **Monte Carlo sui mondi possibili**: distribuisce a caso 48 volte le carte che non vede (mano dell'avversario e mazzo, con la briscola girata che resta l'ultima), gioca ogni mondo fino alla fine della mano per ognuna delle sue carte (con la politica del normale per entrambi; quando nel mondo il mazzo finisce, le ultime 3 carte con la ricerca esatta) e sceglie la carta con la differenza di punti media migliore; con ≤ 6 carte nel mazzo conta la probabilità di vincere la mano (più di 60) invece dei soli punti. **A mazzo finito** conosce tutte le carte e gioca la mossa migliore con una ricerca completa (minimax sulle ultime ≤ 3 carte a testa; a parità di valore preferisce la carta che rende di più contro un avversario "da manuale") |
Forza misurata (`npm run bench`, 600 partite a 2 da una mano): esperto–facile **91 %**, normale–facile **88 %**,
esperto–normale **63 %** (prima del Monte Carlo era 51 %: nella briscola a 2 la fortuna delle carte pesa molto e il
normale è già solido). Costo: una mano intera tra due esperti a 2 ≈ 37 ms in Node (mossa più lenta ≈ 10 ms; il benchmark chiede < 60 ms e < 16 ms). Test:
l'esperto batte il facile in almeno il 70 % delle partite; la ricerca del finale coincide con un minimax scritto nel test;
il benchmark controlla esperto–normale ≥ 60 %.

## Fragoline
Vittoria contro il computer: 3 fragoline con un distacco medio di almeno 40 punti carta per mano, 2 con almeno 15,
altrimenti 1. `parTime` = 200 s per mano. In rete non si assegnano.

## Rete
2 giocatori (amico al posto 1), 3 (amico + computer) o 4 (amico in coppia con te o contro, computer agli altri posti).
La briscola girata è pubblica (tutti la vedono e sanno chi la pesca), quindi resta nella vista anche quando è in mano a
qualcuno. Protocollo e anti-trucco: [../cards.md](../cards.md#rete-hhcardsnet).

## Correttezza (tests/briscola.test.mjs)
Oracolo scritto da capo: vincitore della mano con l'ordine Asso-3-Re-Cavallo-Fante-7…2 (3000 mani casuali confrontate),
arbitro che rigioca ogni mano dalla distribuzione (pescata dal vincitore, briscola girata per ultima) e conta i punti:
1500 mani casuali tra bot a 2, 3 e 4, ogni carta giocata era in mano, vincitore di ogni mano e punti uguali all'arbitro,
sempre 120, pareggi visti. Più distribuzione (3 carte, briscola in fondo, 2 di coppe tolto a 3), segnali veri, ricerca
del finale ottima, forza dei bot.

## Limiti
- Niente "briscola chiamata" (a 5) né briscola "a terziglio".
- Il bot esperto a 4 non usa i segnali degli avversari e non fa ricerca completa del finale (troppe combinazioni).
