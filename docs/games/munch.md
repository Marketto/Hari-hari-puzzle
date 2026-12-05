# Hari Merenda (`munch`)

Avventura in prima persona nello spirito degli sparatutto anni '90, **senza violenza**: gli animali affamati vengono
verso Hari e lui li sfama con i *lanciamerenda*. Quando un animale ha mangiato abbastanza sbadiglia, si addormenta
(con le "Zzz") e resta lì a dormire. Nessun sangue, nessuna morte, nessun danno: se un animale raggiunge Hari gli
**ruba la merenda** (cala l'energia); i boss e i polpi lanciano al massimo briciole o pozzanghere appiccicose che
rallentano. A energia finita Hari è **stanco** e riparte dall'ultima bandierina; il mondo resta com'era (chi dorme
continua a dormire, la fame già saziata dei boss non torna).

File: `munch.css`, `munch-logic.js` (logica pura), `munch-art.js` (texture, sprite, icone, card, tutorial),
`munch-render.js` (motore), `munch-ui.js` (interfaccia); livelli in `munch-levels-a.js` (1–4) e `munch-levels-b.js`
(5–8), file *extra* scaricati in lazy load all'apertura del gioco (`HH.loadFile`). Nel file unico della build sono già dentro.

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

Gli animali stanno fermi finché non vedono Hari (linea di vista entro 11 caselle), non lo sentono lanciare (6
caselle) o non è vicinissimo; poi lo inseguono con un campo di flusso (BFS dalla casella di Hari, rispettando gradini
e porte; i volanti ignorano i dislivelli). Chi ha rubato si allontana un attimo.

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

Nell'arena ci sono due **cesti** che si riempiono di nuovo 14 s dopo averli presi: con la bandierina poco prima
dell'arena, il boss è sempre battibile.

## Livelli
| # | Nome (chiave) | Tema | Misura | Novità | Struttura |
|---|---|---|---|---|---|
| 1 | Giardino delle fragole `mu_lv_1` | giardino all'aperto | 24×18 | coniglietto, scoiattolo | terrazza a gradini col biscotto cuore, capanno, segreto dietro la siepe, finestra sull'arena |
| 2 | Cucina dei biscotti `mu_lv_2` | cucina | 26×20 | orsetto, procione | interruttore che apre la dispensa, ascensore al ripiano del biscotto stella, porta blu |
| 3 | Bosco dei gufi `mu_lv_3` | bosco | 30×22 | gufo, volpe | burrone profondo (uscita solo dalle scalette), ponte che sale con l'interruttore, biscotto luna nella tana |
| 4 | Grotta dei cristalli `mu_lv_4` | grotta buia | 28×22 | talpa | laghetto, ascensore al ripiano del cuore, porta rossa → stella, interruttore della stanza del cannone |
| 5 | Spiaggia delle conchiglie `mu_lv_5` | spiaggia | 28×22 | polpo | mare basso, capanne, faro con la scala a chiocciola fino all'interruttore |
| 6 | Picchi innevati `mu_lv_6` | montagna | 30×22 | capra, pinguino | valle, lago ghiacciato, altopiano (scala), vetta (funivia/ascensore), due chiavi |
| 7 | Giardino di bambù `mu_lv_7` | giardino giapponese | 28×22 | panda, api | labirinto di bambù coi panda nei passaggi, casa del tè, pagoda con l'ascensore |
| 8 | Castello di caramelle `mu_lv_8` | castello | 30×24 | criceto | torre con la scala, biblioteca con l'ascensore, cucina e tesoro: tre chiavi |

Ogni livello ha almeno un segreto, una bandierina prima del boss e due cesti nell'arena. Curva di difficoltà (misurata
da `npm run bench`, difficoltà normale): animali 11 → 12 → 15 → 13 → 14 → 17 → 26 → 24, fame totale degli animali
in crescita, boss da 45 a 125; il bot (tempi da riflessi umani) finisce in 87–170 s, contro tempi di riferimento da
260 a 520 s. Facile toglie un animale su tre, fame ×0,85, velocità ×0,82, merenda rubata ×0,6, munizioni ×1,25;
difficile aggiunge gli animali segnati `+`, fame ×1,1, velocità ×1,15, merenda rubata ×1,35.

Livello 1 (griglia del file dati):
```
########################
#*....#j......#.......*#
#.....#.O.b.O.W.1s1111.#
#..@..D.......#.122221.#
#.....#.......D.123x21.#      x = biscotto cuore sulla terrazza (alta 0,75)
#.....#.O...O.#.122221.#
#.....#...b...#.11111s.#
##S####....b..#..F.....#      S = siepe segreta, F = bandierina
#..c###.s...*.####R##W##      R = porta col cuore, W = finestra sull'arena
#J..###.......#.......c#
#...######D####.E......#      E = cesti dell'arena
#######.......#....Z...#      Z = Orsone
#c..b.#.b..s..#........#
#.....#.......#.......E#
#..I..D...+...#.*......#      I = spara-caramelle, + = coniglietto in più (difficile)
#.....#.....s.#####G####      G = cancello del boss
#.....#......*#...X....#      X = uscita
########################
```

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
1. Scrivi la voce `HH.munchLevels[9]` in un file dati (per esempio `munch-levels-c.js`) e aggiungilo a `extra` nel
   catalogo e a `LEVEL_FILES` in `munch-ui.js`; alza `NLEV` in `munch-logic.js`.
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
  raggiungibili, cesti dell'arena esclusi). Ha già trovato un ascensore che lasciava Hari bloccato sotto un soffitto
  basso (ora gli ascensori tornano giù da soli).
- **Bot** (`tests/_munch-bot.mjs`): usa gli stessi comandi del giocatore (gira al massimo a 5 rad/s), percorsi propri
  sul modello dell'oracolo; si gira verso l'animale sveglio più vicino in vista e lancia col cibo adatto (preferito,
  caramelle per gli sciami, torte per i boss), altrimenti va all'obiettivo più vicino (oggetti, chiavi, interruttori,
  porte segrete, animali, arena, uscita). Finisce tutti gli 8 livelli a normale; nei test anche facile e difficile.
- Altri test (`tests/munch.test.mjs`): determinismo col seme, ripresa da JSON a metà livello identica, nessun animale
  dentro un muro (controllato durante le partite del bot), boss che si addormenta solo a fame finita, cibo preferito
  doppio, chi dorme non ruba, stanchezza e bandierina, ascensore, porte e chiavi, progress/rate, partita nuova < 10 ms.

## Motore e prestazioni
Raycasting a caselle con altezze (`munch-render.js`): per ogni colonna il raggio attraversa le caselle, disegna
pavimento e soffitto texturizzati della casella (per pixel, sfumati verso la nebbia del tema), gradini e architravi ai
bordi con la successiva e stringe una finestra di ritaglio come i portali; finestre, porte che salgono, ascensori e
cielo panoramico (piano del cielo unico, muri all'aperto alti 2,2). Gli sprite (billboard) si ritagliano con le
finestre salvate a ogni bordo. Buffer Uint32 a **risoluzione interna adattiva** (120–360 righe, secondo il tempo di
disegno misurato), ingrandito sul canvas (al massimo 1,5× la densità del display); nessuna allocazione nel ciclo
(sprite in un pool, eventi in un array riusato). Texture 64×64 e sprite (animali 96 px, boss 192 px) disegnati una
volta con Canvas 2D dai token `--mu-*` e convertiti in bitmap; il tema scuro è la notte (stelle, luna, nebbia prugna).
Misure (`tools/munch-e2e.mjs`, Chromium headless): ~56–60 fps e 2–3 ms a fotogramma senza rallentamento; con la CPU
rallentata 4× il nostro fotogramma resta sotto i 10 ms (il compositore software di headless limita da solo gli fps,
come per Hari Taxi). Simulazione: 10–50 µs a passo (1/60 s).

## Audio
Brano `munch` (Mi bemolle, 134 bpm, pluck + marimba): `progress` sale con gli animali addormentati e va a ≥ 0,86 col
boss sveglio (campanelle e tempo più svelto). Effetti: `muThrow` (per lanciatore), `muGnam` (doppio col preferito),
`muYawn`, `muKey`, `muDoor`, `muSecret`, `muBoss`, `muSteal`, `muSplat`, `muClear`.

## Prove nel browser
`node tools/serve.mjs 5280 & node tools/munch-e2e.mjs --port 5280 --shots DIR`: presentazione e "Gioca" con un tocco
vero, levetta, sguardo e lancio con tocchi veri (anche due dita insieme), un coniglietto sfamato, mappa, una foto per
livello, galleria di animali e boss, boss sveglio → addormentato → uscita → fine livello e vittoria, verticale, scuro,
arabo (pannelli da destra a sinistra), ripresa dopo la chiusura, pausa automatica, prestazioni, nessun errore in console.
