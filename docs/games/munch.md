# Hari Merenda (`munch`)

Avventura in prima persona nello spirito degli sparatutto anni '90, **senza violenza**: gli animali affamati vengono
verso Hari e lui li sfama con i *lanciamerenda*. Quando un animale ha mangiato abbastanza sbadiglia, si addormenta
(con le "Zzz") e resta lì a dormire. Nessun sangue, nessuna morte, nessun danno: se un animale raggiunge Hari gli
**ruba la merenda** (cala l'energia); i boss e i polpi lanciano al massimo briciole o pozzanghere appiccicose che
rallentano. A energia finita Hari è **stanco** e riparte dall'ultima bandierina; il mondo resta com'era (chi dorme
continua a dormire, la fame già saziata dei boss non torna).

File: `munch.css`, `munch-logic.js` (logica pura), `munch-art.js` (texture, sprite degli oggetti, icone, card, tutorial),
`toon3d.js` (motore 3D cel shaded in software, condiviso: vedi [`docs/render3d.md`](../render3d.md)), `munch-models.js`
(modelli 3D e pose di animali e boss), `munch-render.js` (raycaster), `munch-ui.js` (interfaccia); livelli in
`munch-levels-a.js` (1–4) e `munch-levels-b.js` (5–8), **generati** da `tools/munch-maps.mjs`, file *extra* scaricati in
lazy load all'apertura del gioco (`HH.loadFile`). Nel file unico della build sono già dentro.

## Regole e comandi
- **Muoversi**: levetta a sinistra (appare dove appoggi il pollice). **Guardare**: trascina sulla metà destra.
- **Lanciare**: pulsante grande (tenuto premuto = raffica). **Cambiare lanciatore**: pulsante con l'icona del cibo e
  le munizioni. **Usare**: mano (porte e interruttori si usano anche da soli quando ci sei davanti; le porte segrete
  si aprono con "usa" o spingendoci contro). **Mappa** e **pausa** in alto a destra.
- **Tastiera**: WASD/frecce (← → girano, Q gira a sinistra), spazio lancia, E/Invio usa, 1–5 lanciatori, R/X cambia,
  Tab/M mappa, P/Esc pausa. **Mouse** (opzione "Guarda col mouse" in pausa): un clic cattura il puntatore, il
  movimento gira, il clic lancia.
- **Mira assistita** come in Doom: se un animale è vicino al mirino il lancio va alla sua altezza (e un poco di lato).
- **Orizzontale** = vista a tutto schermo con i comandi sopra; **verticale** = vista sopra e comandi sotto, con
  l'invito a girare il telefono (le prime volte).
- Opzioni in pausa: **difficoltà** (facile/normale/difficile, vale quando il livello ricomincia; nella presentazione
  del livello si applica subito), **visuale ferma** (niente ondeggiare della camera, attiva di serie con
  `prefers-reduced-motion`), **guarda col mouse**.
- **Fine livello**: contatori (animali addormentati, segreti, tempo, pisolini) e fragoline: 1 + una per ognuno di
  questi traguardi, al massimo 3: tutti addormentati · almeno metà dei segreti · entro il tempo di riferimento senza pisolini.
- Livelli oltre l'8 ricominciano dal giardino con fame e velocità un po' più alte (+15% e +5% a giro).

## Lanciatori (le "armi" tenere)
| # | Lanciatore | Munizione | Colpo | Sazietà |
|---|---|---|---|---|
| 1 | Fionda di fragole | fragole (10 a raccolta) | 1 ogni 0,4 s | 1 |
| 2 | Spara-caramelle | caramelle (8) | ventaglio di 5 ogni 0,75 s | 5 × 0,6 |
| 3 | Spara-biscotti | biscotti (30) | raffica, 1 ogni 0,11 s | 0,45 |
| 4 | Sparabolle di miele | miele (8) | 1 ogni 0,5 s, **rallenta** 3 s | 1,2 |
| 5 | Cannone di torte | torte (3) | 1 ogni 1,1 s, **ad area** (1,7 caselle: +2 ai vicini) | 4 |

Il **cibo preferito** di un animale sazia il **doppio** (icona accanto alla sua barra della fame). Ogni livello
parte con i lanciatori già incontrati e qualche munizione; quello nuovo si trova nella mappa (2 nel livello 1,
3 nel 2, 4 nel 3, 5 nel 4). Kit merenda: piccolo +25, cestino da picnic +60 di energia.

## Animali (uno o due nuovi per livello)
| Animale | Liv. | Comportamento | Preferito | Fame |
|---|---|---|---|---|
| Coniglietto | 1 | veloce, dritto verso Hari | fragola | 3 |
| Scoiattolo | 1 | corre a zig-zag | biscotto | 3 |
| Orsetto | 2 | lento e robusto (ruba molto) | miele | 9 |
| Procione | 2 | ruba le **munizioni** del lanciatore in mano e scappa | biscotto | 5 |
| Gufo | 3 | **vola** (passa sopra i burroni), scende in picchiata vicino | caramella | 4 |
| Volpe | 3 | **si nasconde** (semitrasparente) quando è lontana, più veloce | fragola | 5 |
| Talpa | 4 | va **sotto terra** (si vede il monticello), spunta vicino per 3 s | caramella | 5 |
| Polpo | 5 | sta a distanza e spruzza **inchiostro appiccicoso** | caramella | 6 |
| Capra | 6 | prende la mira e **carica** in linea retta; contro un muro gira la testa | biscotto | 7 |
| Pinguino | 6 | **scivola** veloce in linea retta fino al muro | miele | 5 |
| Panda | 7 | **seduto nei passaggi**: li blocca finché non dorme | torta | 12 |
| Api | 7 | **sciame** di 3, volano a zig-zag | miele | 1 ciascuna |
| Criceto | 8 | nella palla, **rotola e rimbalza** sui muri | fragola | 4 |

### Modelli 3D e animazioni
Animali e boss sono **modelli 3D cel shaded** (niente billboard: girano davvero col loro orientamento), nello stile di
Hari e dei kart di Rally: corpo morbido e tondo, testa grande, occhioni lucidi con due riflessi (grande in alto verso
l'esterno, piccolo in basso), guance rosa, contorno scuro, luce a tre fasce con l'ombra tinta verso `--mu-shade`. Ognuno
è fatto di primitive appese a ossa (root → body → head → occhi / occhi chiusi / bocca / guance gonfie, orecchie, braccia,
zampe, coda, ali, tentacoli…) in `munch-models.js`; si riconoscono dalla forma (orecchie lunghe, coda a ricciolo,
mascherina, ciuffi, becco, corna, pinne, tentacoli, palla, corona e bavaglino dei boss), non solo dal colore. Altezza ≈
1,3 × l'altezza della logica (boss 1,22 ×, il drago 0,94 × per le ali) e ingombro orizzontale **dentro il raggio di
collisione** (test: ≤ 1,06 r a riposo, ≤ 1,35 r in ogni posa).

| Stato | Posa |
|---|---|
| cammina | zampe e braccia alternate secondo la strada fatta, rimbalzo e dondolio; il **coniglio saltella** (arco, schiacciato all'atterraggio, orecchie che ballano), il **pinguino** ondeggia e **scivola** sulla pancia, la **capra** prende la mira raspando e **carica** a testa bassa (poi testa che gira), il **criceto** corre nella **palla** che rotola (traforata: si vede dentro), la **talpa** è un monticello che avanza e **spunta** salendo dal terreno, il **gufo** sbatte le ali e scende in picchiata, le **api ronzano** (ali velocissime), il **polpo** ondeggia i tentacoli e gonfia le guance prima dello spruzzo, il **panda** seduto mastica il bambù, il **procione** scappa |
| mangia | bocca che mastica, **guance gonfie**, testa che dondola, occhi felici |
| sbadiglia | testa all'indietro, boccone aperto, occhi chiusi, braccine su, poi si abbassa |
| dorme | si accoccola (più basso, testa china di lato, braccia raccolte), occhi ad arco, **respiro** lento, Zzz |
| boss | camminata pesante; **pestone**: si accuccia (0–0,35 s), salta, PUM a 0,6 s; **carica**: si tira indietro e raspa (0–0,5 s), poi a testa bassa; **spruzzo**: gonfia le guance (0–0,45 s) e apre la bocca; **balzo**: zampe raccolte; **tana**: affonda nel terreno (lo copre il pavimento) e resta il monticello; testa che gira dopo l'urto; il drago vola, la balena spruzza dallo sfiatatoio |

Il "gnam" è fatto di sola animazione (bocca, guance, briciole del lancio): nessuna stringa nuova da tradurre.

Gli animali stanno fermi finché non vedono Hari (linea di vista entro 11 caselle), non lo sentono lanciare (6
caselle) o non è vicinissimo; poi lo inseguono con un campo di flusso (BFS dalla casella di Hari, rispettando gradini
e porte; i volanti ignorano i dislivelli). Chi ha rubato si allontana un attimo.

## Collisioni (niente compenetrazione)
- **Muri**: Hari e gli animali sono cerchi controllati su tutte le caselle toccate; Hari si muove a passi ≤ 0,1 caselle,
  un asse alla volta (scivola lungo i muri, niente agganci, non attraversa niente nemmeno a 60 caselle/s).
- **Hari e animali**: gli animali svegli non entrano in Hari; Hari **sposta piano** gli animali piccoli (svegli o
  addormentati) senza spingerli nei muri o in altri animali; boss e panda seduti bloccano (ci si può sempre allontanare).
- **Animali fra loro**: un passo non entra mai in un altro animale alla stessa altezza; poi una separazione a due passate
  (chi dorme, il panda seduto e il boss non si spostano; se uno è contro il muro spinge l'altro, mai dentro un terzo).
  Chi vola non scende sulla testa di nessuno; chi si addormenta si sposta un poco se sotto c'è già qualcuno; la talpa e
  il boss che si immerge spuntano solo dove c'è posto; gli aiutanti del boss si addormentano con lui.
- **Lanci e spruzzi**: passi di 0,06 caselle e controllo degli spigoli in diagonale (non passano fra due muri).
- **Boss**: raggi grandi come i modelli (0,84–0,98); nasce nella casella libera più vicina dove ci sta tutto.
- **Disegno**: z-buffer per pixel (muri, gradini, architravi, porte coprono i modelli pixel per pixel); sotto un soffitto
  basso il modello si schiaccia un poco invece di spuntare; piano vicino 0,08 per i modelli; Hari mai a meno di 0,22 da
  un muro.
- Test: partite intere del bot e uno **stress** di 8 × 3000 passi con 24 animali a caso di ogni specie e Hari che corre e
  lancia a caso: nessun cerchio dentro un muro, nessuna sovrapposizione oltre 0,02 caselle, nessun lancio dentro un muro
  (controllo geometrico indipendente: cerchi esatti sulla griglia letta dall'oracolo).

## Boss (uno per livello, arena dedicata)
Barra della fame grande; tre **fasi** (a 1/3 e 2/3 della sazietà) con schemi usati a turno e sempre più spesso.
Si addormenta **solo a fame finita**; allora il cancello dell'arena si apre e l'uscita funziona.
| Boss | Liv. | Preferito | Fame | Schemi (fase 1 → 3) |
|---|---|---|---|---|
| Orsone | 1 | miele | 45 | pestone (anello di briciole) → + spruzzo → + carica |
| Gattone | 2 | biscotto | 55 | balzo → + gomitoli → + chiama procioni |
| Ranona | 3 | caramella | 62 | balzo e marmellata → + nuvola appiccicosa → + chiama scoiattoli |
| Balena di terra | 4 | torta | 72 | si immerge sotto terra e riemerge vicino con un anello di fango → + spruzzo → + talpe |
| Ippopotamone | 5 | fragola | 82 | carica e bolle → + pestone → + polpi |
| Tricheco gigante | 6 | miele | 92 | carica e palle di neve → + pestone → + pinguini |
| Tanukone | 7 | biscotto | 102 | sparisce e ricompare, foglie → + nuvola → + api |
| Drago di zucchero | 8 | caramella | 125 | vola, zucchero filato e pestone → + nuvole, gufi → + carica |

Quando il boss si addormenta si addormentano anche gli aiutanti che ha chiamato. Nell'arena ci sono due **cesti** che si riempiono di nuovo 14 s dopo averli presi: con la bandierina poco prima
dell'arena, il boss è sempre battibile.

## Livelli (mappe v2: spazi ampi)
Ridisegnati per non essere claustrofobici: **corridoi e varchi larghi almeno 3 caselle** (porte e brevi passaggi voluti
a parte, come i varchi dei panda), stanze grandi, arene grandi (da 14×13 a 31×8), soffitti al chiuso da 2,2 a 3,4 (prima
1,5), cielo aperto all'esterno. La casella resta 1 rispetto a Hari (occhi a 0,5, raggio 0,22): la scala percepita cresce
allargando tutto (circa il 64% del pavimento raggiungibile è "largo", prima 30–59%); Hari va un po' più veloce (3,4
caselle/s invece di 3,1) perché le distanze sono maggiori; la mira assistita resta uguale. Le mappe si scrivono in
`tools/munch-maps.mjs` (rettangoli scavati in una griglia di muri), che genera i file dei livelli.

| # | Nome (chiave) | Tema | Misura | Novità | Struttura |
|---|---|---|---|---|---|
| 1 | Giardino delle fragole `mu_lv_1` | giardino | 46×32 | coniglietto, scoiattolo | prato, frutteto, terrazza a gradini col biscotto cuore, orto, giardino fiorito col laghetto, capanno, segreto dietro la siepe, finestra sull'arena |
| 2 | Cucina dei biscotti `mu_lv_2` | cucina | 46×32 | orsetto, procione | cucina coi banconi, dispensa (interruttore) con l'ascensore al ripiano del biscotto stella, ala ovest col lanciabiscotti, salotto, sala da pranzo dietro la porta blu |
| 3 | Bosco dei gufi `mu_lv_3` | bosco | 46×32 | gufo, volpe | burrone largo 3 (scale a nord e a sud), ponte che sale con l'interruttore della casetta, tana del biscotto luna, sentiero sud, stagno dietro la porta luna |
| 4 | Grotta dei cristalli `mu_lv_4` | grotta | 46×32 | talpa | sala dei cristalli, sporgenza del cuore (ascensore), caverna del lago, stanza della stella, stanza del cannone (interruttore 2), segreto di cristallo |
| 5 | Spiaggia delle conchiglie `mu_lv_5` | spiaggia | 46×32 | polpo | mare basso, spiaggia grande, capanna del biscotto luna, faro (porta luna) con la scala larga fino all'interruttore, dune, nascondiglio |
| 6 | Picchi innevati `mu_lv_6` | montagna | 46×34 | capra, pinguino | valle, scala larga all'altopiano con la baita della stella, funivia alla vetta della luna, lago ghiacciato (porta stella), grotta di Tricheco (porta luna) |
| 7 | Giardino di bambù `mu_lv_7` | giardino giapponese | 46×32 | panda, api | corsie di bambù larghe 3–4 coi panda nei varchi stretti, casa del tè (interruttore), cortile della pagoda (ascensore al cuore), giardino sud |
| 8 | Castello di caramelle `mu_lv_8` | castello | 46×36 | criceto | cortile, torre con la scala larga fino all'interruttore, biblioteca con l'ascensore, cucina (stella), tesoro (luna), salone (cuore), due segreti |

Ogni livello ha almeno un segreto, una bandierina prima del boss e due cesti nell'arena. Curva (normale,
`MUNCH_STATS=1 node --test tests/munch.test.mjs`): animali 13 → 12 → 15 → 15 → 15 → 16 → 31 → 27; fame totale (animali
\+ boss) 81 → 114 → 123 → 141 → 160 → 178 → 203 → 242, sempre crescente; cibo raggiungibile da 233 a 368 (≥ 1,3 × fame);
il bot finisce in 101–250 s contro tempi di riferimento da 320 a 600 s. Facile toglie un animale su tre, fame ×0,85,
velocità ×0,82, merenda rubata ×0,6, munizioni ×1,25; difficile aggiunge gli animali segnati `+`, fame ×1,1, velocità
×1,15, merenda rubata ×1,35.

**Salvataggi**: lo stato ha `mv` (versione delle mappe, oggi 2). Un salvataggio di mappe diverse (per esempio della
v0.36.0) non si riprende a metà: `restore()` riparte dall'inizio di quel livello con la stessa difficoltà (test).

Livello 1 (griglia generata):
```
##############################################
#.............#...............#.............*#
#.*.........j.#.............*.#..1111111111..#
#.......O.....#.......s.......#..1222222221..#
#.................O......O.......1233333321..#
#..........b.....................1233333321..#
#...@............b...............12333x3321..#
#................................1233333321..#
#................................1233333321..#
#.......O.....#...O......O....#..1222222221..#
#.....b.......#......s.....b..#..1111111111..#
#...........*.#.*.............#.........s....#
#.............#...............#..............#
#####D#############.....############WWWW######
#.........#...................#..............#
#.c.....l.#.c...b.....+.......#............*.#
#.........#..O.............O..#..E...........#
#.........#.........b.........#..............#
#.........D................F..R..............#
#.........#...................#..............#
#.........#..I..........s.....#.......Z......#
#...*...j.#.................*.#..............#
#.........#...................#..............#
###############.....###########..............#
#.........#...................#...........E..#
#.J.......#........p......ps..#..............#
#.........#.........~~~~~~....#..............#
#....*....S...b.....~~~~~~....#######G########
#.........#.........~~~~~~....#..............#
#.......c.#......+............#......X.......#
#.........#.*...............c.#..............#
##############################################
```
x = biscotto cuore in cima alla terrazza (0,75) · W = finestra sull'arena · S = siepe segreta · R = porta col cuore ·
G = cancello del boss · E = cesti · Z = Orsone · I = spara-caramelle · + = coniglietto in più (difficile)

## Formato dei dati di un livello
```js
HH.munchLevels[n] = {
  id: n, name: 'mu_lv_n', theme: 'garden', boss: 'bear', extra: 'bunny', news: ['bunny', 'squirrel'], par: 260,
  start: 0,                       // angolo iniziale (0 = est, −π/2 = nord)
  sky: 1, ceil: 1.5, light: 1,    // cielo, soffitto e luce predefiniti
  tex: { '#': 'hedge', '%': 'fence', '&': 'brick', O: 'trunk', floor: 'grass', ceil: 'beams', step: 'brick', door: 'door', win: 'fence', tdoor: 'tdoor' },
  lifts: { L: [0, 1] },           // ascensori: carattere → [basso, alto]
  raise: { '^': [-1, 0, 1] },     // ponti/pavimenti che salgono: [da, a, interruttore]
  zones: [{ r: [x0, y0, x1, y1], sky, ceil, light, floor, ctex, secret: 1, arena: 1 }],   // rettangoli inclusivi
  map: ['####…', …],              // griglia: geometria e cose, caratteri distinti
};
```
**Geometria**: `#` `%` `&` `O` muri (texture da `tex`) · `.` pavimento 0 · `1`…`8` pavimento a 0,25…2 · `_` −0,25 ·
`-` −0,5 · `;` −0,75 · `,` −1 · `~` acqua bassa (−0,25, rallenta) · `W` finestra (si vede attraverso, non si passa) ·
`D` porta · `R` `B` `Y` porte col biscotto cuore/stella/luna · `G` cancello del boss · `T` `t` porte degli
interruttori 1 e 2 · `S` porta segreta (sembra un muro) · `!` `?` interruttori 1 e 2 (sono muri) · `X` uscita ·
caratteri di `lifts` e `raise`.
**Cose** (stanno sul pavimento della casella libera più vicina a sinistra, o a destra): `@` inizio · animali `b` `s`
`u` `r` `o` `f` `m` `q` `g` `n` `a` `e` `h` (coniglietto, scoiattolo, orsetto, procione, gufo, volpe, talpa, polpo,
capra, pinguino, panda, api, criceto) · `+` animale `extra` solo a difficile · `Z` boss · cibo `*` fragole, `c`
caramelle, `k` biscotti, `y` miele, `C` torte · lanciatori `I` caramelle, `K` biscotti, `H` miele, `N` torte · chiavi
`x` cuore, `v` stella, `i` luna · `j` kit merenda, `J` cestino da picnic · `F` bandierina · `E` cesto dell'arena ·
`p` vaso di fiori, `l` lanterna (decorazioni).

Regole fisiche (le stesse ridichiarate dall'oracolo): si sale al massimo **0,3** per passo, si scende di quanto si
vuole; per passare servono **0,7** di spazio sopra il pavimento più alto fra quello di partenza e quello d'arrivo; le
porte si aprono (salendo come in Doom) e restano aperte; gli ascensori salgono quando Hari ci sale in basso,
aspettano 2 s in cima e tornano giù da soli; l'interruttore apre le porte `T`/`t` e alza i `raise` del suo numero.

### Aggiungere un livello
1. Disegna il livello in `tools/munch-maps.mjs` (`LV[9]`), fai scrivere un file dati (per esempio `munch-levels-c.js`) e
   aggiungilo a `extra` nel catalogo e a `LEVEL_FILES` in `munch-ui.js`; alza `NLEV` in `munch-logic.js`.
2. Chiavi i18n `mu_lv_9` (e, se servono, animali/boss nuovi `mu_a_*`, `mu_b_*` con sprite in `munch-art.js`) in tutte le 43 lingue.
3. `node --test tests/munch.test.mjs`: l'oracolo dice esattamente cosa non va (caselle non raggiungibili, posizioni
   senza uscita con le coordinate, cibo che non basta) e il bot deve finirlo. `npm run bench` per i numeri.

## Oracolo e bot
- **Oracolo** (`tests/_munch-oracle.mjs`, indipendente dal gioco): rilegge la griglia con regole proprie e fa una BFS
  sugli stati *casella × chiavi (3 bit) × interruttori (2 bit) × boss addormentato*. Verifica, per ogni livello e
  difficoltà: chiavi, arena e uscita raggiungibili rispettando porte, interruttori, ascensori (presi a qualsiasi
  altezza fra basso e alto), ponti e altezze; **nessuna posizione senza uscita** (raggiungibilità all'indietro
  dall'uscita su tutti gli stati esplorati, cadute a senso unico comprese); tutti i segreti e gli oggetti raggiungibili;
  **cibo raggiungibile ≥ 1,3 × fame** di tutti gli animali e del boss (solo munizioni di lanciatori posseduti o
  raggiungibili, cesti dell'arena esclusi). **Larghezza minima** (`widthCheck`): erosione della mappa (una casella è
  "larga" se lei e le 8 vicine sono aperte) e BFS sugli stati che conta le caselle strette di fila: tutto ciò che serve
  deve essere raggiungibile passando per al massimo 4 caselle strette di fila (porte e brevi varchi sì, corridoi larghi
  1 o 2 no; zone segrete escluse). Ha già trovato un ascensore che lasciava Hari bloccato sotto un soffitto
  basso (ora gli ascensori tornano giù da soli).
- **Bot** (`tests/_munch-bot.mjs`): senza cibo non punta gli animali ma va a cercarne facendosi strada; usa gli stessi comandi del giocatore (gira al massimo a 5 rad/s), percorsi propri
  sul modello dell'oracolo; si gira verso l'animale sveglio più vicino in vista e lancia col cibo adatto (preferito,
  caramelle per gli sciami, torte per i boss), altrimenti va all'obiettivo più vicino (oggetti, chiavi, interruttori,
  porte segrete, animali, arena, uscita). Finisce tutti gli 8 livelli a normale; nei test anche facile e difficile.
- Altri test (`tests/munch.test.mjs`): determinismo col seme, ripresa da JSON a metà livello identica, compenetrazione
  (vedi "Collisioni"), Hari velocissimo, lanci contro uno spigolo, boss dentro l'arena, aiutanti che dormono col boss,
  salvataggi delle mappe vecchie, modelli 3D (ingombro in ogni posa, z-buffer, contorno, sagoma da ogni lato, tempi), boss che si addormenta solo a fame finita, cibo preferito
  doppio, chi dorme non ruba, stanchezza e bandierina, ascensore, porte e chiavi, progress/rate, partita nuova < 10 ms.

## Motore e prestazioni
Raycasting a caselle con altezze (`munch-render.js`): per ogni colonna il raggio attraversa le caselle, disegna
pavimento e soffitto texturizzati della casella (per pixel, sfumati verso la nebbia del tema), gradini e architravi ai
bordi con la successiva e stringe una finestra di ritaglio come i portali; finestre, porte che salgono, ascensori e
cielo panoramico. Ogni pixel scrive anche la sua **profondità** (z-buffer in 1/distanza; cielo 0): oggetti (billboard) e
modelli 3D si disegnano solo dove sono più vicini. Buffer Uint32 a **risoluzione interna adattiva** (120–360 righe,
secondo il tempo di disegno misurato), ingrandito sul canvas (al massimo 1,5× la densità del display).

Modelli 3D (`toon3d.js`, `munch-models.js`): tre livelli di dettaglio secondo l'altezza a schermo in pixel interni
(> 110 px pieno, solo per i due più vicini se in vista ci sono più di 6 animali; > 36 px medio; sotto lontano), ossa
nascoste saltate, disegno dal più vicino al più lontano (lo z-buffer scarta subito i pixel coperti), **un solo passaggio
di contorno** per tutti i modelli, palette per specie × livello di nebbia in cache (colori letti dai token una volta per
tema). Triangoli per animale: ~2000–3800 vicino, ~800–1300 medio, ~400–700 lontano.

Misure (`tools/munch-e2e.mjs`, Chromium headless, densità 1, scena pesante: boss sveglio + 10 animali svegli che si
ammassano davanti a Hari): ~45–57 fps (il compositore software di headless limita), fotogramma 5,6–7,4 ms di cui modelli
3D 2,7–5 ms; con la CPU rallentata 4× (telefono medio) fotogramma 13–25 ms (modelli 9–21 ms) con la risoluzione interna
al minimo, cioè 40–60 fps nel caso peggiore. In Node (480×270, 10 animali + boss a 2,5–11 m) i modelli costano ~2,8 ms.
Simulazione: 10–50 µs a passo (1/60 s).

## Audio
Brano `munch` (Mi bemolle, 134 bpm, pluck + marimba): `progress` sale con gli animali addormentati e va a ≥ 0,86 col
boss sveglio (campanelle e tempo più svelto). Effetti: `muThrow` (per lanciatore), `muGnam` (doppio col preferito),
`muYawn`, `muKey`, `muDoor`, `muSecret`, `muBoss`, `muSteal`, `muSplat`, `muClear`.

## Prove nel browser
`node tools/serve.mjs 5283 & node tools/munch-e2e.mjs --port 5283 --shots DIR`: presentazione e "Gioca" con un tocco
vero, levetta, sguardo e lancio con tocchi veri (anche due dita insieme), un coniglietto sfamato, mappa, una foto per
livello (tema) in orizzontale e verticale, chiaro e scuro, ogni animale e boss da vicino (fronte, tre quarti, profilo) e
mentre dorme, gallerie, occlusione attraverso la finestra dell'arena, boss sveglio → addormentato → uscita → fine livello e vittoria, verticale, scuro,
arabo (pannelli da destra a sinistra), ripresa dopo la chiusura, pausa automatica, prestazioni, nessun errore in console.
