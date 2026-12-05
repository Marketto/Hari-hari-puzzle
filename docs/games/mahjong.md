# Hari Mahjong

Mahjong solitario kawaii: le tessere sono impilate a strati in forme diverse (un mochi, un cuore, una fragola, una
piramide, la Trinacria, Hari il riccio, l'Etna, la tartaruga classica da 144 tessere) e si tolgono a coppie uguali,
solo se sono libere. Temi delle tessere a scelta: **Classico**, le **20 regioni italiane** (ognuna col suo mazzo di
carte regionale e 15 immagini tipiche: monumenti, piatti, paesaggi) e gli **85 soggetti federali russi** (mazzo russo da 36
carte, 15 immagini ciascuno), dalla libreria condivisa `src/themes/`. Arrivato
nella versione 0.34.0 (Classico e Siciliano); le altre 19 regioni nella versione successiva.

File:
- `src/games/mahjong-logic.js`: logica pura (`HH.mahjong`): disposizioni, regola delle tessere libere, generatore, rimescolo, risolutore del suggerimento, stelle;
- `src/games/mahjong-tiles.js`: dai 42 tipi di tessera ai disegni dei temi (`HH.mahjongTiles`, `HH.mahjongArt`), cornici dei gruppi; i temi regionali si generano da `HH.THEME_INFO`;
- `src/games/mahjong-ui.js`: interfaccia (contratto `fill`);
- `src/games/mahjong.css`: token `--mj-*`, tinta della card `--tint-mahjong`, prefisso CSS `mj-`;
- temi condivisi in `src/themes/` (vedi [../themes.md](../themes.md)): `themes.css`, `index.js` e `mahjong-classic.js` arrivano con il gioco; nucleo, mazzi e regioni sono file `extra` scaricati a richiesta con `HH.loadTheme` (solo il tema scelto);
- test: `tests/mahjong.test.mjs` (oracolo indipendente), `tests/themes.test.mjs` (temi e mazzi), un caso in `tests/resume.test.mjs`, effetti e brano in `tests/music.test.mjs`;
- prova nel browser: `tools/mahjong-e2e.mjs` e `tools/themes-e2e.mjs` (tavole delle regioni e dei mazzi, elenco dei temi, offline); benchmark: blocco "Hari Mahjong" in `tools/selftest.mjs`.

Chiavi i18n: `r_mahjong`, `tu_mahjong_1..4`, `mj_hint`, `mj_shuffle`, `mj_free`, `mj_theme`, `mj_th_classic`,
`mj_th_sicily` (non più mostrata: la Sicilia usa `th_r_sicilia`), le chiavi dei temi `th_*` (regioni, mazzi, elenco), `mj_zoom`, `mj_tile`, `mj_pairs`, `mj_blocked`, `mj_nomoves`, `mj_noshuffle`, `mj_l_<forma>` (8 nomi).
Brani `mahjong` e `mahjongSicily` in `src/core/audio.js`.

## Regole
- Si toccano due tessere **libere** uguali: la coppia vola via. Toccare di nuovo la tessera scelta la deseleziona;
  toccarne una libera diversa cambia la scelta.
- **Libera** = nessuna tessera sopra, nemmeno in parte, **e** lato sinistro **oppure** destro senza tessere accanto
  sullo stesso strato. Toccando una tessera bloccata la tessera scuote la testa e compare un avviso con la regola.
- Uguali = stessa faccia. **Fiori** (4 diversi) si abbinano con qualsiasi fiore, **stagioni** (4 diverse) con qualsiasi
  stagione, come da regola classica. In tutti i temi i gruppi hanno la stessa cornice (fiori: rosa a puntini; stagioni:
  doppia azzurra con i rombi agli angoli), riconoscibile anche senza distinguere i colori.
- Si vince togliendo tutte le tessere. Niente sconfitta.

## Aiuti
| Aiuto | Cosa fa | Costo |
|---|---|---|
| Lampadina | mostra una coppia giocabile (anello tratteggiato che pulsa). È la prima mossa di una soluzione completa trovata dal risolutore (`solve`, 6000 nodi); se non la trova in tempo, la coppia libera più "utile" (in alto e che sblocca di più) | 1 aiuto |
| Rimescola | ridistribuisce le facce rimaste sulle posizioni rimaste **mantenendo la partita risolvibile** (stesso metodo del generatore). Se le posizioni rimaste non ammettono nessuna sequenza (es. due tessere una sopra l'altra) avvisa di annullare | 2 aiuti |
| Annulla | toglie l'ultima azione (coppia o rimescolo); anche dal menu del gioco | 1 aiuto ogni 4 annulla |
| Tessere libere | velo sulle tessere bloccate (opzione, ricordata in `mj:free`, accesa all'inizio) | gratis |
| Zoom | tessere almeno 1,7 volte (min 46 px), il tavolo scorre col dito: per le forme larghe in verticale | gratis |

**Nessuna mossa**: quando non resta nessuna coppia libera compare un avviso con **Rimescola** e **Annulla** e Hari
fa la faccia "oops". Il controllo vale anche alla ripresa di una partita salvata.

## Fragoline e tempo
`aiuti = suggerimenti + 2 × rimescoli + ⌊annulla / 4⌋`: 3 fragoline senza aiuti, 2 fino a 3 aiuti, poi 1.
`parTime = 30 s + 3,5 s × tessere` (bonus di tempo dell'app). `progress(s)` = tessere tolte / tessere (musica e frasi
di Hari); la barra in alto mostra le coppie rimaste. Nel riquadro delle mosse: le coppie tolte.

## Disposizioni e curva di difficoltà
Coordinate a mezze tessere `(x, y, z)`: una tessera occupa `[x, x+2) × [y, y+2)` sullo strato `z`, così le forme
possono avere tessere sfalsate di mezza tessera (la tartaruga, la testa della Trinacria). Ogni strato è scritto come
righe di `X` con uno spostamento, oppure come tessere singole (`LAYOUTS` in `mahjong-logic.js`).

| Livello | Forma (`id`) | Tessere | Strati | Coppie libere all'inizio (media) | Note |
|---|---|---|---|---|---|
| 1 | Mochi (`mochi`) | 22 | 2 | 4,8 | 6×3 + 4 sopra; niente fiori e stagioni; < 1 minuto |
| 2 | Cuore (`heart`) | 58 | 4 | 18,7 | niente fiori e stagioni |
| 3 | Fragola (`berry`) | 70 | 4 | 23,8 | da qui fiori e stagioni |
| 4 | Piramide (`pyramid`) | 82 | 4 | 14,4 | gradoni pieni |
| 5 | Trinacria (`trinacria`) | 82 | 4 | 22,8 | testa a strati sfalsati, tre gambe piegate |
| 6 | Hari (`hari`) | 94 | 4 | 12,6 | riccio di profilo, aculei a strati sul dorso |
| 7 | Etna (`etna`) | 118 | 4 | 16,6 | vulcano a gradoni con due sbuffi di fumo |
| 8 | Tartaruga (`turtle`) | 144 | 5 | 17,6 | disposizione tradizionale |
| 9, 14, 19… | Piramide · Trinacria · Hari · Etna · Tartaruga | 82–144 | | | a rotazione |

Le tessere non diminuiscono mai da un livello al successivo nei primi 8 (verificato dai test). Il numero di tipi di
tessera cresce con la forma: una partita da `p` coppie usa `⌈p/2⌉` gruppi interi (4 tessere uguali per tipo), quindi la
tartaruga usa esattamente il mazzo classico (34 tipi × 4 + 4 fiori + 4 stagioni).

Misure (`npm run bench`, 40 partite per livello): generazione 0,1–0,5 ms; il risolutore del gioco trova sempre una
soluzione completa, mediana 11–72 nodi, massimo ~25 000 (cuore) con limite 300 000.

## Generatore (risolvibilità garantita)
Generazione **all'indietro**, strategia 1 della skill `puzzle-generator`:
1. si sceglie una **sequenza di rimozioni guardando solo le posizioni**: a ogni passo due tessere libere a caso
   (pesate verso gli strati alti, che coprono altre tessere), finché non resta niente; se si resta con meno di due
   tessere libere si riparte (al massimo 400 tentativi, in pratica quasi sempre il primo);
2. si preparano le coppie di facce (gruppi interi mescolati) e a ogni passo della sequenza si assegna una coppia.

La libertà di una tessera dipende solo dalle posizioni, non dalle facce: la sequenza resta valida e la partita è
**sempre risolvibile**. Il **rimescolo** applica lo stesso procedimento alle tessere rimaste (le facce rimaste si
raggruppano in coppie che si abbinano). Seme: `newGame(level, seed)` è deterministico (mulberry32 di `src/core/rng.js`).

### Risolutore del suggerimento (`solve`)
DFS con memoria degli stati senza uscita (hash di Zobrist delle tessere tolte), mosse sicure per prime (un gruppo di cui
restano solo tessere libere si toglie senza perdere niente), potatura dei vicoli ciechi evidenti (le ultime due tessere
di un gruppo una sopra l'altra), ordine delle coppie per "peso" (tessere coperte, lato chiuso, e soprattutto una tessera
dello stesso gruppo coperta o chiusa di lato). Ripartenze con limite crescente e un po' di caso nell'ordine: le code
lunghe della DFS spariscono (su 8000 partite nessun fallimento con 300 000 nodi).

## Test (`tests/mahjong.test.mjs`)
Oracoli scritti nel test, indipendenti dal gioco:
- **regola della tessera libera** ricalcolata dalle coordinate, confrontata con `isFree`/`freeTiles` su tutte le forme con tessere tolte a caso;
- **abbinamento** (stessa faccia, fiori con fiori, stagioni con stagioni) per tutte le 42 × 42 coppie;
- **disposizioni**: numero pari ≤ 144, coordinate nei limiti, nessuna sovrapposizione sullo stesso strato, nessuna tessera sospesa;
- **risolvibilità**: risolutore indipendente (vicini ricalcolati, partite casuali uniformi e pesate con le mosse sicure,
  poi DFS con memoria) su 60 semi per ognuno dei livelli 1–13 (780 partite); la soluzione è rigiocata con `tap()` e deve vincere.
  Prova di carico fuori dai test: 3200 partite, nessun fallimento;
- **rimescolo**: dopo mosse a caso resta risolvibile, stesse facce sulle stesse posizioni rimaste, annullabile; caso impossibile → `false`;
- mosse, annulla, suggerimento, partita bloccata, determinismo, **ripresa da JSON identica**, salvataggi rotti rifiutati, stelle, tempo di generazione;
- **temi**: 42 disegni distinti per ognuno dei 106 temi (Classico + 20 regioni italiane + 85 russe), solo colori da token `--mj-*` (`mahjong.css`) o `--th-*` (`themes.css`) definiti, cornici uguali dentro ogni gruppo; interfaccia comune dei temi di `src/themes`. I temi regionali e i mazzi hanno i loro test in `tests/themes.test.mjs`.

Prova nel browser (`node tools/serve.mjs 5279 &` poi `node tools/mahjong-e2e.mjs --port 5279 --shots DIR`): tocchi veri,
tessera bloccata, suggerimento, vittoria, tartaruga in verticale/orizzontale e chiaro/scuro, zoom, tema Siciliano
scelto dall'elenco e scaricato a richiesta, nessuna mossa → rimescolo, ripresa dopo il ricaricamento, arabo, console senza errori.

## Interfaccia
- Tessere = `<button>` in assoluto su un tavolo di feltro (`dir="ltr"` anche in arabo). Lato tessera `tw` calcolato
  perché tutta la forma (con il rilievo) entri nel tavolo, massimo 92 px; altezza `4/3 tw`; ogni strato si sposta di
  `0,12 tw` in alto a sinistra e lo spessore (ombre piene in basso a destra) mostra il rilievo.
- Stati: libera (normale, con un leggero alone), bloccata (velo, solo con "Tessere libere"), **selezionata** (sollevata,
  bordo spesso e spunta ✓), suggerita (anello tratteggiato che pulsa). Coppia tolta: saltello, rotazione e stelline.
- In orizzontale su telefono gli strumenti passano in colonna a destra (solo icone).
- Tema delle tessere: pulsante con la tessera in miniatura e il nome del tema; apre la finestra **Tessere**: anteprima di
  6 tessere del tema scelto, ricerca (senza accenti né maiuscole, anche per nome del mazzo), elenco con il Classico e poi
  i paesi (Italia, 20 regioni in ordine alfabetico della lingua dell'app; Russia, divisa nei distretti federali e nel
  gruppo a parte "Crimea (territorio conteso)", con la parola "conteso" accanto al mazzo; la ricerca trova anche il
  distretto e il paese) con 3 tessere di anteprima per i temi già
  scaricati e l'iniziale per gli altri. Toccare una voce applica subito il tema (scaricandolo se serve); ✕, Esc o il
  velo chiudono. Scelta ricordata in `mj:theme` (`classic`, `sicily` o l'id della regione, es. `it-lazio`).
  Si scarica solo il tema scelto: offline, un tema mai scaricato avvisa (`th_offline`) e resta il Classico.
- Mappatura dei temi regionali: tre semi del mazzo × (1–7 + ultime due figure) al posto di cerchi, bambù e caratteri, le
  15 icone del tema come 4 venti, 3 draghi, 4 fiori, 4 stagioni (dentro le cornici l'icona è un po' più piccola).
  Temi russi: cuori, quadri e fiori con tutti e 9 i valori del mazzo russo (6–10, Fante, Donna, Re, Asso); le picche
  restano ai giochi di carte; brano `mahjongRussia` (minore, balalajka).
  `aria-label` di una tessera: indice della carta o nome dell'icona (es. "Tessera Colosseo", fiori e stagioni col numero).
- `el._mahjong` (stato, posizione di una tessera, stato forzato) esiste solo per le prove nel browser.

## Audio
- `mahjong`: koto calmo in Re sulla scala **pentatonica** (gradi 1 2 3 5 6), sapore orientale, 80 bpm.
- `mahjongSicily`: barcarola mediterranea, mandolino a pizzico (pluck) con lo swing, in minore-che-sorride (sesto grado).
  Si sceglie con `HH.music.variant('mahjong', 'mahjongSicily')`: `play('mahjong')` suona la variante. Vale per tutti i
  temi italiani (Classico → koto).
- Effetti: `mjClack` (tessera scelta), `mjPair` (coppia tolta: due clac + koto + campanella), `mjNo` (bloccata),
  `mjShuffle` (rimescolo, anche al cambio tema); vittoria con `win` dell'app.

## Limiti noti
- In verticale la tartaruga e l'Etna (14–15 tessere di larghezza) hanno tessere di ~23 px su un telefono da 400 px:
  leggibili ma piccole; lo zoom le porta a 46 px con il tavolo da scorrere. La forma non si ruota (cambierebbe la regola sinistra/destra).
- L'`aria-label` di una carta dice solo l'indice (numero o figura), non il nome del seme; i nomi delle icone regionali sono
  in italiano o inglese (nelle altre lingue inglese).
- Nei mazzi a semi intrecciati (trevigiane, toscane…) i bastoni da 5 a 7 sono un fascio fitto: a misura di tessera si
  conta male, il valore si legge dall'indice nell'angolo.
- Il suggerimento non garantisce la coppia "migliore" se il risolutore non trova una soluzione in 6000 nodi (raro).
