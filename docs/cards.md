# Giochi di carte italiani — nucleo comune (`src/cards/`)

Nucleo condiviso dai giochi di carte con i **mazzi regionali da 40 carte** della libreria temi ([themes.md](themes.md)):
**Hari Scopa** ([games/scopa.md](games/scopa.md)), **Hari Briscola** ([games/briscola.md](games/briscola.md)), **Hari
Tresette** ([games/tresette.md](games/tresette.md)), **Hari Rubamazzo** ([games/rubamazzo.md](games/rubamazzo.md)) e
**Hari Solitario** ([games/solitario.md](games/solitario.md), un posto solo: usa disegni, token e scelta del mazzo, non la
partita a turni). Tutto in **lazy load**: i file stanno nei `files` di ogni gioco del catalogo
(`CARDS_CSS` e `CARDS_JS(id)` in `src/games/catalog.js`), i 16 mazzi italiani negli `extra` (`DECKS_IT`, scaricati con
`HH.loadDeck` quando li si sceglie e poi nella cache offline; nel file unico ci sono tutti).

## File
| File | Contenuto |
|---|---|
| `src/cards/cards-core.js` | logica pura (`HH.cards`): carte, mescolata con seme, partita a più mani, turni, viste per posto, mossa del computer |
| `src/cards/cards-net.js` | rete a turni su un `Link` di `HH.mp` (`HH.cardsNet`): ospite autoritativo, client che manda solo le mosse |
| `src/cards/cards-art.js` | disegni (`HH.cardsArt`): carte dal mazzo scelto (con carta di riserva), dorso, facce dei personaggi, icone |
| `src/cards/cards-table.js` | tavolo comune (`HH.cardTable`): impaginazione, ventaglio, animazioni, riepilogo, opzioni, rete; scelta del mazzo condivisa (`HH.cardDecks`, usata anche dal solitario) |
| `src/cards/cards.css` | token `--cd-*` (chiaro, scuro, alto contrasto, daltonici), prefisso CSS `cd-` |
| `src/games/<id>-logic.js` | regole di un gioco, registrate nel nucleo con `HH.cards.register(rules)` |
| `src/games/<id>-ui.js` · `<id>.css` | parti proprie del gioco (centro del tavolo, spiegazioni, riepilogo), card, tutorial, registrazione |

Ordine di caricamento (catalogo): `themes/index.js` → `cards-core.js` → `<id>-logic.js` → `cards-net.js` → `cards-art.js` →
`cards-table.js` → `<id>-ui.js`; i file di `src/net/` (sonic, qr, mp, mp-ui) prima, perché il gioco in rete li usa.

## Carte e mazzi
- Carta = intero **0..39**: seme `floor(c / 10)` (0 denari, 1 coppe, 2 bastoni, 3 spade), valore `c % 10 + 1` (1 asso … 7,
  8 fante, 9 cavallo, 10 re). Il valore è quello di presa della scopa e coincide con `deck.value(rank)` dei mazzi.
- Il **disegno** lo decide il mazzo scelto (`cards-art.js`): `deck.draw(seme, valore)` dentro un `<svg viewBox="0 0 60 80">`
  col fondo della carta (`--th-card`). Semi logici → semi del mazzo: italiani identici; **francesi** quadri, cuori, fiori,
  picche; **tedeschi** campanelli, cuori, ghiande, foglie (corrispondenza tradizionale denari ↔ quadri ↔ campanelli).
- **Scelta del mazzo**: condivisa da tutti i giochi di carte, ricordata in `HH.store` (`cd:deck`, di base `napoletane`).
  Elenco dei 16 mazzi italiani (il russo da 36 carte non serve qui) in ordine alfabetico localizzato, con ricerca senza
  accenti, anteprima (asso di denari, 7 di coppe, 10 di bastoni, 9 di spade e dorso) e iniziale per i mazzi non ancora
  scaricati, nello stesso stile dell'elenco dei temi del Mahjong. Offline e mai scaricato: avviso `th_offline` e carta
  di riserva (valore grande e un segno semplice per seme, sempre leggibile).

## Partita (`HH.cards`)
```js
m = HH.cards.newMatch('scopa', { players: 2|3|4, level: 0|1|2, target, variants: {…}, seats: ['me','bot','net',…] }, seed)
// opts.players tra rules.players (di base 2, 3, 4; tresette 4 o 2), opts.pairs = a coppie (4 giocatori e rules.pairs !== false)
// m = { v, game, seed, opts, hand, dealer, scores[], won[], log[], h, phase: 'play'|'end'|'over', winner, moves, seq }
HH.cards.turn(m)              // posto di turno (−1 se la mano è finita)
HH.cards.legal(m, seat)       // mosse legali di quel posto (solo se è il suo turno)
HH.cards.play(m, seat, mv)    // → { ok, events } — rifiuta mosse illegali o fuori turno senza toccare lo stato
HH.cards.nextHand(m)          // mano successiva (dopo phase 'end'), il mazziere gira
HH.cards.view(m, seat)        // vista di un posto: SOLO la sua mano + le carte pubbliche (per UI, bot e rete)
HH.cards.botMove(m, seat)     // mossa del computer (livello di m.opts.level), deterministica
HH.cards.step(m, levels?)     // un passo automatico (test e benchmark) · validate(m) · progress(m) 0..1
```
- **Squadre**: a 4 giocatori i posti 0-2 contro 1-3 (a coppie, il compagno di fronte); a 2 e 3 ognuno per sé. Il rubamazzo
  dichiara `pairs: false`: ognuno per sé anche a 4 (`opts.pairs`, `HH.cards.pairsOf/teamOf/nTeams`; le partite salvate
  prima del campo erano a coppie a 4).
- **Determinismo**: la mano `k` si distribuisce con `rng(mix(seed, k + 1))`; i bot usano un generatore ricavato da seme,
  mano, versione dello stato (`seq`) e posto. Una partita ripresa dal salvataggio continua **identica**.
- **Fine partita**: lo decide la regola del gioco (`matchOver`): scopa a punti (11, 21, 31; in caso di parità in cima si
  gioca un'altra mano), briscola a mani vinte (1, 2 o 3). `phase: 'end'` mostra il riepilogo della mano, `'over'` quello
  della partita.
- **Eventi** di una giocata (per le animazioni e la rete): `lay` (carta calata), `take` (presa, con `scopa`), `deal`
  (nuova distribuzione), `rest` (ultime carte a chi ha preso per ultimo), `play` (carta nella mano della briscola),
  `trick` (chi prende, carte e punti), `draw` (pescata; nel tresette a 2 con le carte pescate, che si mostrano), `acc`
  (accuso del tresette, con le carte dichiarate), `steal` (furto del rubamazzo: chi, quale carta, da chi, quante carte),
  `hand` (fine mano, con il riepilogo `res`). Contengono solo carte che tutti vedono.

### Le regole di un gioco
```js
HH.cards.register({
  id, targets: [11, 21, 31], targetsHands?: true,         // obiettivi (a mani vinte per briscola e rubamazzo)
  players?: [2, 3, 4], pairs?: false,                     // giocatori ammessi; pairs false = niente coppie a 4
  deal(opts, rnd, dealer) → h,                            // stato della mano (JSON)
  turn(h), legal(h, seat) → [mosse], same(a, b),           // chi gioca, mosse legali, uguaglianza di due mosse
  apply(h, seat, mv) → [eventi], done(h),                  // applica una mossa (già controllata), mano finita?
  score(h, opts) → { pts[], win, detail },                 // punti della mano per squadra (+ dettaglio per il riepilogo)
  matchOver(m) → squadra | −1, view(h, seat, opts),        // fine partita, vista di un posto
  bot(view, level, rnd, opts) → mossa,                     // il bot vede SOLO la vista del suo posto
  progress(h), validate(h, opts), fixVariants(v, players), after?(m)   // after: dopo ogni cambio (segnali della briscola)
});
```
I bot ricevono la stessa vista che riceverebbe un giocatore in rete: non possono guardare le carte coperte (un test
cambia le carte coperte degli altri e controlla che la mossa del bot non cambi).

## Tavolo (`HH.cardTable(el, ctx, saved, spec)`)
Restituisce l'istanza del contratto dei giochi (`fresh`, `restart`, `undo` nullo, `snapshot`, `pause`, `resume`,
`destroy`). Il gioco registra in `HH.games` `rate`, `parTime`, `progress`, `solved`, `tutorial`, `fill: true`.
- **Zone** (griglia CSS): barra dei punti (facce delle squadre, punti o mani vinte, obiettivo, numero della mano) ·
  avversari in alto, a sinistra e a destra (faccia, nome, mano coperta col dorso del mazzo e quante carte, mucchio delle
  prese) · **feltro** disegnato da `spec.center` · **la mia mano** a ventaglio (carte grandi, `--cw` calcolato dalla
  misura del riquadro) · riga delle **spiegazioni** · strumenti (mazzo, nuova partita, rete; altri da `spec.tools`).
  In orizzontale gli avversari vanno ai lati e gli strumenti accanto alla riga delle spiegazioni.
- **Gioco col tocco**: tocca una carta per sceglierla (si alza, il tavolo mostra che cosa farebbe e perché), tocca di
  nuovo o **trascinala in su** per giocarla. Con più mosse possibili per quella carta (prese diverse) si apre la scelta
  (`spec.chooser`). Pallino verde sulle carte che possono prendere (`spec.hot`); carte spente se non si possono giocare
  (`spec.playable`, es. l'obbligo di rispondere al seme del tresette). Una "mossa" della scelta può essere una lista di
  mosse mandate di fila (tresette: "Accusa e gioca"). `spec.turnHint(d, T)` cambia la riga quando tocca a te (accuso da
  dichiarare, seme da seguire); `spec.tools`/`spec.onTool(act, b, X)` aggiungono pulsanti, e `X.send(mv)` manda una mossa
  vera (funziona anche in rete, es. il pulsante **Accusa**).
- **Animazioni**: gli eventi si mostrano in coda con stati intermedi (la carta che arriva sul tavolo dalla mano o dal
  posto dell'avversario, le carte prese che si illuminano e volano al mucchio di chi prende, le carte nuove che partono
  dal mazzo, la mano della briscola che resta un attimo e poi va a chi prende). Ogni carta ha `data-k="c<id>"`: tra un
  disegno e l'altro si anima con FLIP sulla proprietà `translate` (indipendente dal `transform` del ventaglio).
  `prefers-reduced-motion`: attese ridotte, niente voli. Durante le animazioni la mano è bloccata. Eventi propri di un
  gioco: `spec.anim[tipo](ev, d, H)` (asincrona, restituisce la vista dopo l'evento; `H = { show, wait, step, clone, T,
  wrap, next }`): il fumetto dell'accuso del tresette, il furto del rubamazzo (la carta arriva sul tavolo, il mazzetto
  derubato pulsa e vola al ladro). I segnali (`h.sig`) si mostrano col fumetto `spec.sigHTML`: di base solo quelli del
  compagno (briscola), con `spec.sigAll` di tutti (tresette: sono pubblici).
- **Computer**: dopo le animazioni, se tocca a un posto `bot`, gioca dopo 650 ms (250 con movimento ridotto).
- **Riepilogo** di fine mano (`spec.summary`) e di fine partita: vittoria → `ctx.win()` (fragoline da `rate`); sconfitta
  → pannello con **Rivincita** e **Nuova partita**.
- **Nuova partita**: foglio delle opzioni (giocatori 2/3/4, livello del computer, obiettivo, varianti con una riga di
  spiegazione, mazzo, "Gioca" e "Gioca insieme"), ricordate per gioco in `cd:opts:<id>`.
- **Salvataggio**: `snapshot()` è la partita (JSON); in rete `null` (la partita in rete non si salva).
- Personaggi: Hari (tu), poi Coniglietta, Volpe, Panda, Micina (gli stessi di Hari Rally, nomi `ry_who_*`); l'amico in
  rete è la Micina col nome scelto nell'abbinamento.

## Rete (`HH.cardsNet`)
Usa il `Link` del contratto `HH.mp` v1 (`send(msg, { reliable: true })`, `on('message' | 'close')`, `close()`): a turni
non serve la sessione a tick fissi. Abbinamento col suono o col QR dal foglio della nuova partita ("Gioca insieme",
`HH.mp.pair({ game, players: 2, title })`).

**Ospite autoritativo**: la partita vera sta solo da chi ospita (`mode: 'host'`); il client (`mode: 'guest'`) ha soltanto
l'ultima vista ricevuta. A 2 giocatori il client è il posto 1; a 3 il posto 1 e il computer il 2; a 4 il compagno di
fronte (posto 2, opzione "Amico in coppia con me") oppure il posto 1 contro, con il computer agli altri posti.

| Messaggio | Verso | Contenuto |
|---|---|---|
| `{ cd: 'hi', v: 1, game }` | client → ospite | entra (anche dopo una caduta: riprende il posto) |
| `{ cd: 'mv', seq, mv }` | client → ospite | mossa scelta sulla vista `seq`; l'ospite controlla turno e legalità |
| `{ cd: 'bye' }` | entrambi | esce (l'altro lo vede come `quit`) |
| `{ cd: 'v', view, ev }` | ospite → client | vista del posto del client (`HH.cards.view`) + eventi pubblici dell'ultima giocata |
| `{ cd: 'no', seq }` | ospite → client | mossa rifiutata (fuori turno, vista vecchia o carta non sua) |

- **Anti-trucco**: nei messaggi verso il client non c'è mai una carta coperta degli altri né del mazzo. La vista ha solo
  la mano del client, il tavolo (o la mano in corso), la briscola girata, le carte già uscite (`gone`, prese o giocate:
  le hanno viste tutti), conteggi (carte in mano, nel mazzo, nei mucchi) e punti. Lo verifica `tests/cards.test.mjs`
  messaggio per messaggio (campi ammessi `VIEW_KEYS`/`H_KEYS`, carte nei campi `CARD_KEYS` mai tra quelle coperte).
- **Posti vuoti**: li gioca il computer da chi ospita (livello delle opzioni).
- Il posto dell'amico si decide **prima** di creare l'ospite (fino alla fase 1 a 4 "in coppia" l'ospite mandava per
  errore la vista del posto 1 invece del 2; l'e2e del tresette in rete lo controlla).
- **Uscite e cadute**: se il client esce o il collegamento cade, chi ospita vede "Il tuo amico è uscito" e il posto passa
  al computer; il pulsante **Invita di nuovo** apre un nuovo abbinamento e il nuovo client riprende lo stesso posto a
  partita in corso. Il client che perde il collegamento torna alle opzioni per giocare da solo. All'uscita dal gioco
  (`destroy`) si manda `bye` e si chiude il link.
- **Fine mano in rete**: decide chi ospita ("Prossima mano", "Rivincita"); il client vede "Aspetto chi ospita…".
- Segnali tra compagni (briscola, tresette): solo contro il computer (in rete non ci sono).
- Campi della vista aggiunti con la fase 2 (`H_KEYS`): `on` (regole attive), `acc`/`accPts` (accusi dichiarati, pubblici),
  `sigLog`, `voids` (semi finiti, dedotti dalle giocate pubbliche), `known` (carte di una mano diventate pubbliche:
  accusate o pescate e mostrate nel tresette a 2), `lastDraw`, `piles` (mazzetti scoperti del rubamazzo: cima e numero
  di carte), `stolen`. Il test anti-trucco considera pubbliche solo le carte in `known`.

## Aggiungere un gioco di carte
1. `src/games/<id>-logic.js`: regole con l'interfaccia qui sopra, `HH.cards.register(...)`, mosse JSON, eventi con solo
   carte pubbliche; se servono eventi nuovi (es. "accuso" nel tresette), aggiungi il loro stato intermedio in `step()` e
   l'animazione in `animate()` di `cards-table.js`.
2. `src/games/<id>-ui.js`: `spec` con `center` (feltro), `seatExtra`, `choices` (mosse di una carta), `hint`
   (perché), `chooser`, `summary`, `sfxFor`, `defaults`, `variants`, tutorial e card; `create` chiama `HH.cardTable`.
   Un **solitario** non passa da `HH.cards`/`HH.cardTable` (niente turni né viste da nascondere): ha la sua logica e la sua
   UI e riusa `cards-art.js`, i token `cd-` e `HH.cardDecks(wrap, { L, sfx, later, onChange, onClose })` per la scelta del
   mazzo (vedi `src/games/solitario-ui.js`).
3. Catalogo: `files: [...CARDS_CSS, 'src/games/<id>.css', ...NET, ...CARDS_JS('<id>')], extra: DECKS_IT`; `npm run cards`.
4. Musica: aggiungi `<id>: 'cards'` ad `ALIAS` in `src/core/audio.js` (stesso brano da osteria) o un brano proprio.
5. Test con **oracolo indipendente** in `tests/<id>.test.mjs` (prese/mani per enumerazione, arbitro che rigioca le mani
   e conta i punti, partite casuali tra bot), il gioco nei test della rete di `tests/cards.test.mjs`, benchmark in
   `tools/selftest.mjs`, prova nel browser in `tools/cards-e2e.mjs`.
6. Chiavi i18n nuove in tutte le 43 righe di `locales.js`; docs in `docs/games/<id>.md`.

## Test e prove
- `tests/cards.test.mjs`: mazzo e mescolata, partite intere tra bot (carte conservate a ogni passo, viste senza carte
  coperte), determinismo e ripresa da JSON, mosse illegali, **rete con lo stub di `HH.mp`** (2, 3, 4 giocatori, computer ai
  posti vuoti, anti-trucco messaggio per messaggio, mossa illegale rifiutata, caduta e riconnessione, saluti sbagliati).
- `tests/scopa.test.mjs`, `tests/briscola.test.mjs`, `tests/tresette.test.mjs`, `tests/rubamazzo.test.mjs`,
  `tests/solitario.test.mjs`: oracoli delle regole (vedi le pagine dei giochi). `tests/cards.test.mjs` copre anche tresette
  (4, 2, segnali, senza accusi) e rubamazzo (2, 3, 4, varianti), in locale e in rete.
- `tools/selftest.mjs` (`npm run bench`): mano intera tra bot esperti per giocatori/variante (< 10 ms; briscola a 2 < 60
  ms per il Monte Carlo dell'esperto, mossa più lenta < 16 ms), forza dei bot (briscola: esperto–normale ≥ 60 %),
  generatore del solitario e percentuale di partite risolvibili.
- `tools/cards-e2e.mjs`: Playwright con tocchi veri (partite intere contro il computer, viste, rete tra due contesti col
  modulo `HH.mp` vero; fase 2 con `--only solo2|views2|sol|net2`).

## Chiavi i18n
Comuni `cd_*` (opzioni, turni, riepilogo, rete, 11 nomi dei semi per le etichette accessibili `cd_s_*`), più quelle dei
giochi (`r_scopa`, `sc_*`, `tu_scopa_*`, `r_briscola`, `br_*`, `tu_briscola_*`, `r_tresette`, `ts_*`, `tu_tresette_*`,
`r_rubamazzo`, `rb_*`, `tu_rubamazzo_*`, `r_solitario`, `so_*`, `tu_solitario_*`). I termini del tresette (accusi,
napoletana, buongioco, busso, volo, striscio) restano in italiano in tutte le lingue, con la spiegazione accanto. Riusa `th_d_*` (nomi dei mazzi), `th_search`,
`th_close`, `th_none`, `th_offline`, `lf_cancel`, `ry_who_*`. Nelle lingue straniere i termini della scopa (scopa,
settebello, primiera, napola, re bello, scopone scientifico) restano in italiano con una breve spiegazione, come nell'uso
corrente; la briscola è tradotta con la parola locale per "briscola/atout" seguita da "(briscola)".

## Presa toccando il tavolo (v0.40.2)

Con una carta scelta in mano si può toccare la carta del tavolo da prendere (o il mazzetto da rubare) invece di aprire la finestra
delle prese. Il gioco espone `takes(mossa) → { cards: [carte del tavolo prese], pile: posto derubato | undefined }` nello spec della UI
(scopa e rubamazzo). Se una sola presa contiene la carta toccata si gioca subito; altrimenti la carta resta segnata (classe `pk`)
e si tocca la successiva finché la presa è una sola. Ritoccare la carta in mano apre sempre la finestra di scelta.
Controllo in `tools/cards-e2e.mjs --only pick`.
