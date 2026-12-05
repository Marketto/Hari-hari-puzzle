# Temi grafici condivisi (`src/themes/`)

Libreria di **mazzi di carte regionali** e **temi regionali** (icone di monumenti, simboli, piatti, paesaggi) disegnati a
mano in SVG, pensata per essere riusata da più giochi. Due paesi: **Italia** (20 regioni, 16 mazzi) e **Russia** (85
soggetti federali, mazzo russo da 36 carte). La usano Hari Mahjong per le tessere e i giochi di carte (Hari Scopa,
Hari Briscola, [cards.md](cards.md)); i prossimi (tresette, rubamazzo, solitario) useranno gli stessi mazzi, che per questo sono completi (40 carte e il
dorso). Ogni tema e ogni mazzo è un file piccolo scaricato in **lazy load** solo quando serve; una volta scaricato resta
nella cache offline.

## Struttura dei file
```
src/themes/
  index.js              registro: HH.THEME_INFO (temi e regioni), HH.DECK_FILES, HH.THEME_FILES, HH.loadTheme, HH.loadDeck
  themes.css            token di colore --th-* (chiaro, scuro, alto contrasto, daltonici) e la classe .th-ix dell'indice
  prims.js              primitive di disegno condivise (HH.themePrims) + HH.themePrims.region() per registrare una regione
  prims-ru.js           primitive russe, parte 1 (HH.themePrims.ru): costruzioni, paesaggi, trasporti, oggetti e strumenti, R.region
  prims-ru-life.js      primitive russe, parte 2: animali, cibi, artigianato (caricate solo dai temi russi)
  deck-kit.js           generatori parametrici dei mazzi (HH.deckKit.italian / french / german / russian), semi, figure, dorsi
  deck-<nome>.js        un file per mazzo: i parametri del generatore (17 mazzi; siciliane è disegnato a mano)
  it-<regione>.js       un file per regione: 15 icone, i loro nomi in inglese e italiano, il mazzo (20 regioni)
  ru-<soggetto>.js      un file per soggetto federale russo: 15 icone coi nomi in inglese, italiano e russo (85 file)
  mahjong-classic.js    tema "Classico" del Mahjong (cerchi, bambù, caratteri, venti, draghi, fiori, stagioni; token --mj-*)
```
Ordine di caricamento di un tema regionale (`HH.THEME_FILES['it-lazio']`):
`prims.js` → `deck-kit.js` → `deck-piacentine.js` → `it-lazio.js`. Gli script già presenti nella pagina non si
ricaricano, quindi passare da una regione all'altra scarica solo il mazzo (se diverso) e il file della regione.
Tema russo (`HH.THEME_FILES['ru-tatarstan']`): `prims.js` → `prims-ru.js` → `prims-ru-life.js` → `deck-kit.js` →
`deck-russian.js` → `ru-tatarstan.js`. Le primitive di un paese stanno in `HH.COUNTRY_CORE[paese]` (index.js): le
primitive russe sono ~95 KB e non pesano sui temi italiani.

### Dimensioni (soglie verificate da `tests/themes.test.mjs`)
| File | Dimensione | Soglia |
|---|---|---|
| `it-<regione>.js` | 6,7–8,2 KB (Sicilia 15 KB: disegni a mano originali + 4 icone nuove) | < 40 KB |
| `ru-<soggetto>.js` | 4,5–6,7 KB (85 file, ~466 KB in tutto) | < 40 KB |
| `prims-ru.js` · `prims-ru-life.js` | 37 KB · 58 KB | < 60 KB ciascuno |
| `deck-russian.js` | 1,2 KB | < 60 KB |
| `deck-<nome>.js` | 0,8–1 KB (siciliane 9 KB, disegnato a mano) | < 60 KB |
| `deck-kit.js` | 33 KB (col generatore russo) | < 60 KB |
| `prims.js` | 38 KB | < 60 KB |
| `themes.css` | 4 KB | < 12 KB |
| `index.js` | 7,5 KB (caricato con il gioco) | < 80 KB |

Primo uso di una regione: ~75 KB (nucleo + generatore + mazzo + regione, non compressi); ogni regione in più 7–9 KB.
Primo uso di una regione russa: ~170 KB (nucleo, primitive russe, generatore, mazzo russo, regione); ogni altra 5–7 KB.
Ogni file sta sotto le 800 righe.

## Interfaccia
```js
// un mazzo (deck-kit.js), riusabile da più temi e da più giochi
deck = {
  id: 'napoletane', name: 'th_d_napoletane',          // name = chiave i18n ("Carte napoletane")
  system: 'italian' | 'french' | 'german' | 'russian',
  suits: ['denari', 'coppe', 'bastoni', 'spade'],     // francesi: cuori quadri fiori picche · tedeschi: ghiande foglie cuori campanelli
  ranks: [1, 2, 3, 4, 5, 6, 7, 'fante', 'cavallo', 're'], // francesi: …'fante', 'donna', 're' · tedeschi: …'unter', 'ober', 're'
  draw(suit, rank),   // → contenuto di <svg viewBox="0 0 60 80">: il gioco disegna il fondo della carta
  back(),             // → dorso completo (anche il fondo e il bordo)
  label(suit, rank),  // → indice nell'angolo: '1'…'7', '8' '9' '10' (italiani) o 'A' 'J' 'Q' 'K' / 'A' 'U' 'O' 'K'
  value(rank),        // → 1…10, valore di presa della scopa (figure 8, 9, 10); mazzo russo 6…14 (forza nel durak)
  symbol(suit, size), // → il seme da solo, centrato in 0,0 (per segnapunti, pulsanti…)
};
// un tema regionale (registrato con HH.themePrims.region)
theme = {
  id: 'it-lazio', name: 'th_r_lazio', country: 'it', deckId: 'piacentine', deck,   // deck = HH.decks.piacentine
  icons: ['san-pietro', 'pantheon', …],               // 15, nell'ordine usato dal Mahjong (4 venti, 3 draghi, 4 fiori, 4 stagioni)
  draw(iconId),                                       // → SVG, '' per un'icona sconosciuta
  label(iconId, lang?),                               // → nome dell'icona: italiano per 'it', inglese per le altre lingue
  names: { 'san-pietro': ["St Peter's Basilica", 'San Pietro'], … },  // temi russi: [inglese, italiano, russo], russo per 'ru'
};
HH.THEME_INFO['ru-tatarstan'] // → { country: 'ru', name: 'th_ru_tatarstan', deck: 'russian', alt: [], district: 'v', disputed: false }
HH.DISTRICTS.ru               // → [{ id: 'c', name: 'th_fd_c' }, …, { id: 'cr', name: 'th_fd_cr', disputed: true }]
HH.COUNTRY_CORE.ru            // → ['src/themes/prims-ru.js', 'src/themes/prims-ru-life.js']
HH.loadTheme('it-lazio')     // → Promise del tema (scarica i file di THEME_FILES se serve; aggiunge themes.css se manca)
HH.loadDeck('napoletane')    // → Promise del mazzo da solo (nucleo + generatore + mazzo)
HH.THEME_INFO['it-lazio']    // → { country: 'it', name: 'th_r_lazio', deck: 'piacentine', alt: ['napoletane'] } (senza scaricare)
HH.themeFiles('it')          // → tutti i file dei temi italiani (per `extra` nel catalogo)
```
- `alt`: altri mazzi tipici della regione, non usati dal Mahjong ma pronti per i giochi di carte (es. Lombardia: lombarde,
  più bergamasche e bresciane).
- `index.js` è idempotente e non disegna niente: si può includere da più giochi.
- `HH.loadTheme` rifiuta se un file non si scarica (offline e mai scaricato): il gioco resta sul suo tema di riserva.

## Mazzi
Tutti hanno **40 carte** (4 semi × 10 valori) e il **dorso** (il mazzo russo: 36 carte, 4 × 9); illustrazioni nuove e kawaii *ispirate* allo stile del mazzo,
nessuna copia di editori (Modiano, Dal Negro…). Ogni mazzo si riconosce per la **forma dei semi**, le figure (cappelli,
corone, colori delle vesti, cornice) e il dorso (colori, motivo, emblema nel medaglione).

| Mazzo | Semi | Come si riconosce | Note storiche |
|---|---|---|---|
| napoletane | italiani "spagnoli" separati | spade corte **curve**, bastoni a ramo con le foglie, denari a sole rosso, coppe larghe rosse e blu; Fante col berretto, Re con la corona alta; dorso blu a rombi | il mazzo del Sud peninsulare (scopa, briscola, tressette), dal Settecento napoletano |
| piacentine | italiani "spagnoli" separati | spade **lunghe e dritte**, bastoni a randello, denari col fiore blu, coppe col coperchio; Fante col cappello alto, Re con la corona chiusa; dorso rosso a scacchi | diffuse in Emilia, Marche, Umbria e Lazio |
| romagnole | italiani "spagnoli" separati | come le piacentine ma denari con la croce, figure col turbante e la corona d'alloro; dorso verde a righe | variante romagnola del ceppo spagnolo |
| sarde | italiani "spagnoli" separati | spade dritte verticali, denari a stella, figure con la **berritta** e i colori rosso e nero, cornice rossa; dorso nero e rosso a pois | mazzo di tipo spagnolo usato in Sardegna |
| siciliane | italiani "spagnoli" separati | disegnato a mano (non col generatore): denari a rosetta, calice con la fascia rossa, randello con la fogliolina, spada azzurra; dorso rosso e oro con la Trinacria | il mazzo dell'isola |
| trevigiane | italiani **intrecciati** | spade curve che formano ovali, bastoni lunghi incrociati a ventaglio, denari ad anello verde, coppe a vaso, figure in cornice rossa; dorso rosso e arancio | il mazzo del Veneto, da cui derivano trentine e triestine |
| trentine | italiani intrecciati | come le trevigiane, denari a ruota, cornice verde, figure col **cappello alpino**; dorso verde a stelline | scelta: semi italiani (vedi sotto) |
| bergamasche | italiani intrecciati | coppe col coperchio, figure senza cornice col cappello alto; dorso marrone | Bergamo, Lombardia |
| bresciane | italiani intrecciati | denari con la croce, figure con l'**elmo piumato**, cornice blu; dorso azzurro a scacchi | Brescia, Lombardia |
| triestine | italiani intrecciati | denari a stella, coppe larghe, cornice blu notte; dorso a onde come il golfo | Trieste e Friuli-Venezia Giulia |
| toscane (fiorentine) | italiani intrecciati | denari col **giglio**, coppe a calice, cornice rossa, Fante col basco; dorso bianco a stelle rosse | Toscana |
| piemontesi | francesi | figure **a due teste** speculari, dorso azzurro a rombi | Piemonte; 40 carte per la scopa (A–7, J, Q, K) |
| genovesi | francesi | figure a due teste con vesti blu, rosse, oro e verde acqua; dorso rosso a onde | Liguria |
| lombarde (milanesi) | francesi | figure **intere** in cornice (non a due teste), dorso blu a scacchi | Milano e Lombardia |
| valdostane | francesi | figure a due teste verdi e oro, cornice verde; dorso verde a stelle | Valle d'Aosta |
| russian (carte russe) | **francesi**, 36 carte | figure **a due teste** come nelle carte "Atlas" ma disegno nuovo: Fante col berretto boiardo di pelliccia, Donna col **kokošnik**, Re con la corona di pelliccia "di Monomaco"; indici cirillici **В Д К Т**; Asso col seme dentro una corona di foglie; dorso rosso a rombi d'oro con la **cupola a cipolla** nel medaglione | il mazzo russo (durak, preferans, "Atlas" di San Pietroburgo dell'Ottocento): 6–10, Fante (Валет), Donna (Дама), Re (Король), Asso (Туз) |
| salisburghesi | **tedeschi** | ghiande, foglie, cuori, campanelli; Unter (seme in basso), Ober (seme alzato in alto), Re; cappello tirolese; asso col nastro | Alto Adige (Watten). Il mazzo vero ha 32–36 carte: qui è adattato a 40 (Asso, 2–7, Unter, Ober, Re) per i giochi italiani |

**Trentino: semi italiani o tedeschi?** Il tema `it-trentino` usa le **trentine** (semi italiani, derivate dalle
trevigiane: è il mazzo di Trento e della scopa); le **salisburghesi** (semi tedeschi) sono il mazzo alternativo
(`alt`) per l'Alto Adige, pronto per un futuro gioco di carte.

**Mazzi francesi da 40 carte**: A, 2–7, J, Q, K (senza 8, 9, 10, come nell'uso italiano per scopa e briscola); `value`
dà 8, 9, 10 alle figure.

## Temi regionali
Nel Mahjong i tipi di tessera diventano: i **primi tre semi** del mazzo con i valori 1–7 e le **ultime due figure**
(Cavallo e Re; Donna e Re; Ober e Re) al posto di cerchi, bambù e caratteri; le 15 icone del tema nell'ordine dichiarato:
**4 venti** (V), **3 draghi** (D), **4 fiori** (F, cornice rosa a puntini, numero 1–4), **4 stagioni** (S, cornice
doppia azzurra coi rombi, numero 1–4). Dentro le cornici l'icona si rimpicciolisce un poco per lasciare libero l'angolo
del numero. La Sicilia tiene la mappatura originale (spade come venti) e ha 4 icone in più per gli altri giochi.

| Regione | Mazzo (alt) | Icone (V · D · F · S) |
|---|---|---|
| Abruzzo | napoletane | Gran Sasso, Rocca Calascio, Collemaggio, trabocco · orso, camoscio, presentosa · arrosticini, chitarra, confetti, Montepulciano · zafferano, ceramica di Castelli, lupo, pizzelle |
| Basilicata | napoletane | Sassi di Matera, Cristo di Maratea, Tavole Palatine, castello di Melfi · Vulture, pino loricato, Dolomiti lucane · peperone crusco, pane di Matera, lucanica, Aglianico · cuccù, maschera di Tricarico, Volo dell'Angelo, caciocavallo |
| Calabria | napoletane | Bronzi di Riace, Tropea, Le Castella, Cattolica di Stilo · pesce spada, Sila, peperoncino · 'nduja, cipolla di Tropea, tartufo di Pizzo, liquirizia · bergamotto, cedro, fichi secchi, lira calabrese |
| Campania | napoletane | Castel dell'Ovo, Reggia di Caserta, Faraglioni, Paestum · Vesuvio, Pulcinella, cornicello · pizza, sfogliatella, babà, mozzarella · limoncello, cuccumella, presepe, tombola |
| Emilia-Romagna | romagnole (piacentine) | Due Torri, mosaico di Ravenna, Castello Estense, ombrelloni · Parmigiano, prosciutto di Parma, aceto balsamico · tortellini, lasagne, piadina, mortadella · Lambrusco, portici, ceramica di Faenza, sale di Cervia |
| Friuli-Venezia Giulia | triestine | Miramare, piazza Unità, Aquileia, Palmanova · Alpi Giulie, bora, faro della Vittoria · frico, San Daniele, gubana, jota · caffè, Ribolla, sedia di Manzano, scarpets |
| Lazio | piacentine (napoletane) | San Pietro, Pantheon, Fontana di Trevi, Castel Sant'Angelo · Colosseo, Lupa, Bocca della Verità · carbonara, supplì, carciofo, maritozzo · porchetta, gatto romano, nasone, pecorino |
| Liguria | genovesi | Lanterna, Cinque Terre, San Fruttuoso, Cristo degli Abissi · basilico, gozzo, acciughe · pesto, focaccia, farinata, pandolce · olive, balena, terrazze, garofano di Sanremo |
| Lombardia | lombarde (bergamasche, bresciane) | Duomo, Castello Sforzesco, Torrazzo, lago di Como · Madonnina, violino, risotto · panettone, cotoletta, polenta, gorgonzola · tram, Stelvio, risaia, torrone |
| Marche | piacentine | Loreto, Urbino, Conero, Frasassi · fisarmonica, Sibillini, l'Infinito · olive all'ascolana, vincisgrassi, brodetto, ciauscolo · Verdicchio, cappello di Montappone, carta di Fabriano, Rossini |
| Molise | napoletane | castello Monforte, Pietrabbondante, campane di Agnone, Termoli · Matese, 'Ndocciata, zampogna · cavatelli, pampanella, Tintilia, fiadone · tartufo bianco, pecora della transumanza, cavallo pentro, spighe |
| Piemonte | piemontesi | Mole Antonelliana, Superga, Sacra di San Michele, Monviso · tartufo d'Alba, Barolo, gianduiotto · bagna cauda, agnolotti del plin, vitello tonnato, bicerin · nocciola, grissini, Langhe, arance di Ivrea |
| Puglia | napoletane | trulli, Castel del Monte, barocco leccese, Polignano · ulivo secolare, tamburello della pizzica, pumo · orecchiette, burrata, taralli, pasticciotto · luminarie, ricci di mare, cozze, faro di Leuca |
| Sardegna | sarde | nuraghe, Roccia dell'Elefante, Saccargia, Gennargentu · mamuthones, fenicottero, asinello bianco · pane carasau, porceddu, seadas, culurgiones · launeddas, mirto, coltello pattadese, corallo |
| Sicilia | siciliane | (V = spade del mazzo) · Etna, Trinacria, carretto · cannolo, cassata, arancina, granita · fico d'India, limoni, testa di moro, lapa · *in più*: tempio della Concordia, pupo, teatro di Taormina, mandorlo |
| Toscana | toscane | torre di Pisa, Duomo di Firenze, Ponte Vecchio, San Gimignano · cipressi, Pinocchio, Palio · bistecca, Chianti, cantucci, panforte · giglio, girasole, marmo di Carrara, cinghiale |
| Trentino-Alto Adige | trentine (salisburghesi) | Buonconsiglio, Santa Maddalena, lago di Braies, maso · enrosadira, mela, stella alpina · canederli, strudel, speck, krapfen · marmotta, funivia, mercatino di Natale, caldarroste |
| Umbria | piacentine | Assisi, Duomo di Orvieto, Fontana Maggiore, Marmore · Ceri di Gubbio, Trasimeno, tartufo nero · torta al testo, lenticchie, Sagrantino, norcineria · fioritura di Castelluccio, ceramica di Deruta, uccellini di San Francesco, sassofono di Umbria Jazz |
| Valle d'Aosta | valdostane | Monte Bianco, Cervino, castello di Fénis, Forte di Bard · stambecco, grolla, fontina · fonduta, lardo di Arnad, tegole, genepì · bataille des reines, sabot, Arco d'Augusto, sci |
| Veneto | trevigiane | San Marco, Arena, Rialto, Tre Cime · gondola, leone di San Marco, maschera · tiramisù, pandoro, prosecco, sarde in saor · vetro di Murano, Burano, balcone di Giulietta, radicchio |

### Cosa rappresentano le icone
Ogni file `it-<regione>.js` ha un commento sopra ogni icona con il soggetto e i dettagli che lo rendono riconoscibile, e
i nomi in inglese e italiano (`names`). Qui il significato in breve, per regione (id dell'icona → cosa rappresenta).

- **Abruzzo** — `gran-sasso` il Corno Grande, vetta più alta dell'Appennino · `rocca-calascio` la rocca sul monte con la chiesetta ottagonale · `collemaggio` basilica dell'Aquila, facciata a scacchi rosa e bianchi coi rosoni · `trabocco` macchina da pesca su palafitte della Costa dei Trabocchi · `orso` orso bruno marsicano · `camoscio` camoscio d'Abruzzo con le corna a uncino · `presentosa` gioiello d'oro a stella col cuore, dono di fidanzamento · `arrosticini` spiedini di pecora nella canala · `chitarra` lo strumento a corde per i maccheroni · `confetti` i fiori di confetti di Sulmona · `montepulciano` il vino rosso · `zafferano` croco viola dell'Aquila con gli stimmi · `ceramica-castelli` piatto dipinto di Castelli · `lupo` lupo appenninico · `pizzelle` cialde della piastra.
- **Basilicata** — `sassi` case scavate nel tufo di Matera · `cristo-maratea` la statua sul monte San Biagio · `tavole-palatine` colonne doriche di Metaponto · `castello-melfi` castello di Federico II · `vulture` vulcano spento coi laghi di Monticchio · `pino-loricato` il pino del Pollino · `dolomiti-lucane` guglie di Pietrapertosa e Castelmezzano · `peperone-crusco` peperoni secchi in filza · `pane-matera` il cornetto di grano duro · `lucanica` salsiccia a ferro di cavallo · `aglianico` vino del Vulture · `cuccu` fischietto di terracotta a galletto · `tricarico` maschera di carnevale coi nastri · `volo-angelo` il volo col cavo tra i due paesi · `caciocavallo` formaggio appeso.
- **Calabria** — `bronzi-riace` testa di bronzo coi riccioli · `tropea` Santa Maria dell'Isola sullo scoglio · `le-castella` castello aragonese sul mare · `cattolica-stilo` chiesetta bizantina a cinque cupole · `pesce-spada` dello Stretto · `sila` lago tra i pini · `peperoncino` · `nduja` salume piccante spalmato sul pane · `cipolla-tropea` cipolla rossa · `tartufo-pizzo` gelato col cuore di cioccolato · `liquirizia` rotelline e radici · `bergamotto` di Reggio · `cedro` di Santa Maria del Cedro · `fichi` fichi secchi · `lira` lira calabrese ad arco.
- **Campania** — `castel-ovo` fortezza sull'isolotto nel golfo · `reggia-caserta` facciata e grande vasca · `faraglioni` scogli di Capri, quello di mezzo con l'arco · `paestum` tempio dorico · `vesuvio` monte Somma e cono sul golfo, col pino · `pulcinella` camicione, coppolone e mezza maschera nera · `cornicello` corno rosso portafortuna · `pizza` margherita · `sfogliatella` riccia · `baba` al rum · `mozzarella` di bufala · `limoncello` · `cuccuma` caffettiera napoletana · `presepe` pastore di San Gregorio Armeno · `tombola` cestino dei numeri col 90.
- **Emilia-Romagna** — `due-torri` Asinelli e Garisenda pendente · `mosaico-ravenna` pavone a tessere d'oro · `castello-estense` di Ferrara col fossato · `ombrelloni` la Riviera · `parmigiano` la forma con la scritta a puntini · `prosciutto` di Parma · `aceto-balsamico` di Modena · `tortellini` in brodo · `lasagne` alla bolognese · `piadina` col prosciutto · `mortadella` coi quadretti e il pistacchio · `lambrusco` · `portici` di Bologna · `ceramica-faenza` · `sale-cervia` il mucchio di sale in salina.
- **Friuli-Venezia Giulia** — `miramare` castello bianco sul golfo · `piazza-unita` di Trieste sul mare · `aquileia` basilica col campanile · `palmanova` città fortezza a stella · `alpi-giulie` Mangart e laghi di Fusine · `bora` il vento che soffia · `faro-vittoria` con la Vittoria alata · `frico` di formaggio e patate · `san-daniele` col suo zampino · `gubana` chiocciola di noci e uvetta · `jota` minestra di fagioli e crauti · `caffe` il "nero" triestino · `ribolla` gialla · `sedia` del distretto di Manzano · `scarpets` pantofole di velluto.
- **Lazio** — `san-pietro` cupola di Michelangelo e colonnato · `pantheon` pronao e cupola bassa · `trevi` la fontana con Nettuno e le monetine · `castel-sant-angelo` col ponte e l'angelo · `colosseo` anfiteatro col lato rovinato · `lupa` la lupa coi gemelli · `bocca-verita` il disco di marmo · `carbonara` · `suppli` col filo di mozzarella · `carciofo` alla romana · `maritozzo` con la panna · `porchetta` di Ariccia · `gatto` romano tra le rovine · `nasone` la fontanella · `pecorino` romano.
- **Liguria** — `lanterna` di Genova · `cinque-terre` case colorate sul mare · `san-fruttuoso` abbazia nella baia · `cristo-abissi` statua sott'acqua · `basilico` genovese · `gozzo` barca dei pescatori · `acciughe` di Monterosso · `pesto` nel mortaio · `focaccia` coi buchi · `farinata` nel testo di rame · `pandolce` · `olive` taggiasche e olio · `balena` del Santuario dei Cetacei · `terrazze` vigneti a picco · `fiori-sanremo` il garofano.
- **Lombardia** — `duomo-milano` le guglie · `castello-sforzesco` la torre del Filarete · `torrazzo` di Cremona · `lago-como` villa e barca · `madonnina` · `violino` di Cremona · `risotto` allo zafferano · `panettone` · `cotoletta` con l'osso · `polenta` sul tagliere · `gorgonzola` venato · `tram` arancione di Milano · `stelvio` i tornanti · `risaia` con l'airone · `torrone` di Cremona.
- **Marche** — `loreto` la Santa Casa · `urbino` i Torricini del Palazzo Ducale · `conero` e le Due Sorelle · `frasassi` le grotte · `fisarmonica` di Castelfidardo · `sibillini` e il lago di Pilato · `infinito` il colle di Leopardi con la siepe e la luna · `olive-ascolane` · `vincisgrassi` · `brodetto` · `ciauscolo` salame spalmabile · `verdicchio` bottiglia ad anfora · `cappello` di paglia di Montappone · `carta-fabriano` con la filigrana · `rossini` le note dell'opera.
- **Molise** — `castello-monforte` di Campobasso · `pietrabbondante` teatro sannitico · `campane-agnone` della fonderia pontificia · `termoli` castello svevo sul mare · `matese` monti e lago · `ndocciata` torce di Agnone · `zampogna` di Scapoli · `cavatelli` · `pampanella` carne al peperone · `tintilia` vino · `fiadone` · `tartufo` bianco · `pecora` della transumanza sul tratturo · `cavallo` pentro · `spiga` grano e farro.
- **Piemonte** — `mole` Antonelliana · `superga` basilica sulla collina · `sacra-san-michele` abbazia sul monte · `monviso` dove nasce il Po · `tartufo-alba` con la grattugia · `barolo` · `gianduiotto` incartato d'oro · `bagna-cauda` nel fujot · `agnolotti` del plin · `vitello-tonnato` · `bicerin` a tre strati · `nocciola` Tonda Gentile · `grissini` · `langhe` vigneti e castello · `arance-ivrea` del Carnevale.
- **Puglia** — `trullo` di Alberobello · `castel-del-monte` ottagonale · `lecce-barocco` facciata col rosone · `polignano` case sulla scogliera · `ulivo` secolare · `tamburello` della pizzica col ragnetto · `pumo` di Grottaglie · `orecchiette` con le cime di rapa · `burrata` · `taralli` · `pasticciotto` leccese · `luminarie` delle feste · `ricci-mare` · `cozze` tarantine · `faro-leuca` dove si incontrano due mari.
- **Sardegna** — `nuraghe` · `roccia-elefante` di Castelsardo · `saccargia` basilica a fasce bianche e nere · `gennargentu` col muflone · `mamuthones` di Mamoiada coi campanacci · `fenicottero` degli stagni · `asinello` bianco dell'Asinara · `carasau` · `porceddu` allo spiedo · `seadas` col miele · `culurgiones` a spighetta · `launeddas` · `mirto` · `pattadese` coltello · `corallo` di Alghero.
- **Sicilia** — vedi la tabella dettagliata più sotto (icone originali) · *in più*: `tempio-concordia` Valle dei Templi · `pupo` paladino dell'Opera dei pupi · `teatro-taormina` con l'Etna · `mandorlo` in fiore.
- **Toscana** — `torre-pisa` pendente, a loggette · `duomo-firenze` cupola del Brunelleschi e campanile di Giotto · `ponte-vecchio` con le botteghe · `san-gimignano` le torri · `cipressi` della Val d'Orcia · `pinocchio` · `palio` di Siena · `bistecca` alla fiorentina · `chianti` nel fiasco · `cantucci` e vin santo · `panforte` · `giglio` di Firenze · `girasole` · `marmo` di Carrara · `cinghiale` della Maremma.
- **Trentino-Alto Adige** — `buonconsiglio` castello di Trento · `santa-maddalena` chiesetta davanti alle Odle · `lago-braies` con la casetta delle barche · `maso` coi gerani · `enrosadira` Dolomiti rosa al tramonto · `mela` della Val di Non · `stella-alpina` · `canederli` · `strudel` · `speck` · `krapfen` · `marmotta` · `funivia` · `mercatino` di Natale · `castagne` caldarroste del Törggelen.
- **Umbria** — `assisi` basilica di San Francesco · `duomo-orvieto` facciata a punte d'oro · `fontana-maggiore` di Perugia · `marmore` la cascata · `ceri` di Gubbio · `trasimeno` con l'isola · `tartufo-nero` di Norcia · `torta-testo` · `lenticchie` di Castelluccio · `sagrantino` · `norcia` prosciutto e salame · `fioritura` di Castelluccio · `ceramica-deruta` · `uccellini` di San Francesco · `sassofono` di Umbria Jazz.
- **Valle d'Aosta** — `monte-bianco` · `cervino` la piramide · `castello-fenis` · `forte-bard` · `stambecco` · `grolla` coppa dell'amicizia · `fontina` · `fonduta` · `lardo` di Arnad · `tegole` biscotti · `genepy` · `reine` mucca della bataille des reines · `sabot` zoccolo di Sant'Orso · `arco-augusto` · `sci`.
- **Veneto** — `san-marco` le cinque cupole · `arena` di Verona con l'"ala" · `rialto` il ponte · `tre-cime` di Lavaredo · `gondola` col gondoliere · `leone` di San Marco alato col libro · `maschera` del Carnevale · `tiramisu` · `pandoro` · `prosecco` · `sarde-saor` · `murano` vaso di vetro · `burano` case colorate · `giulietta` il balcone · `radicchio` di Treviso.

### Sicilia (icone originali, disegnate a mano)
| Icona | Cosa rappresenta | Nel Mahjong |
|---|---|---|
| `etna` | l'Etna con neve, lava e fumo | drago |
| `trinacria` | testa con le spighe e tre gambe | drago |
| `carretto` | il carretto dipinto | drago |
| `cannolo`, `cassata`, `arancina`, `granita` | i dolci (granita con la brioche col tuppo) | fiori |
| `fico-india`, `limoni`, `testa-di-moro`, `lapa` | l'isola: cactus, limoni con la zagara, vaso di Caltagirone, l'Ape dei mercati | stagioni |
I quattro venti sono le spade del mazzo (Asso, Fante, Cavallo, Re).

## Russia: 85 soggetti federali (`ru-*.js`)
L'elenco segue il conteggio russo "85" (gli 83 soggetti riconosciuti a livello internazionale più Repubblica di Crimea e
Sebastopoli), diviso per **distretto federale** (`district` in `HH.THEME_INFO`, nomi localizzati `th_fd_*`): Centro (18),
Nord-Ovest (11), Sud (6), Caucaso settentrionale (7), Volga (14), Urali (6), Siberia (10), Estremo Oriente (11) e il
gruppo a parte **"Crimea (territorio conteso)"** (2). Gli id sono traslitterati in ASCII (`ru-nizhny-novgorod`,
`ru-moskva`, `ru-moskva-obl`, `ru-evrei` per l'Oblast' autonoma ebraica). Ogni file ha 15 icone: 4 venti e 3 draghi
(monumenti, simboli, paesaggi), 4 fiori e 4 stagioni (cibi, artigianato, animali, tradizioni), coi nomi
`[inglese, italiano, russo]`; il nome italiano è descrittivo e vale anche come significato dell'icona.

### Crimea e Sebastopoli (scelta di neutralità)
Crimea e Sebastopoli sono **territorio conteso**: annesse dalla Russia nel 2014, sono territorio ucraino per la maggior
parte della comunità internazionale. Sono incluse perché il proprietario ha chiesto il conteggio russo "85", ma:
- stanno in un **gruppo a parte** dell'elenco, `cr`, con l'etichetta localizzata "Crimea (territorio conteso)" (`th_fd_cr`),
  e accanto al nome del mazzo la parola "conteso" (`th_disputed`); in `HH.THEME_INFO` hanno `disputed: true`;
- il nome è neutro ("Crimea", non "Repubblica di Crimea"; "Sebastopoli");
- **solo icone culturali e geografiche** (Nido di rondine, Aj-Petri, Chersoneso, palazzi, fortezze genovesi, vigne,
  lavanda, piatti tatari di Crimea…): nessuna bandiera, stemma, simbolo politico, navale o militare (lo verifica un test);
- il commento in testa a `ru-krym.js` e `ru-sevastopol.js` riporta la stessa nota.

### Mazzo russo e Mahjong (scelta)
I 9 valori del mazzo russo (6–10, Fante, Donna, Re, Asso) coprono esattamente i 9 valori dei semi del Mahjong: **cuori,
quadri e fiori** diventano cerchi, bambù e caratteri senza scegliere figure "a metà". Le **picche** non si usano nel
Mahjong (restano ai giochi di carte): venti, draghi, fiori e stagioni sono le **15 icone della regione** (non le picche
come nel tema siciliano), così ogni tavola mostra 15 soggetti della regione. Musica: per i temi russi il brano diventa
`mahjongRussia` (minore naturale, balalajka a tremolo e carillon, `src/core/audio.js`).

### Tabella distretto → soggetto → icone (nomi italiani = significato)
I file `ru-*.js` hanno anche un commento in testa con i soggetti in breve.

#### Centro
| Soggetto | Icone (V · D · F · S) |
|---|---|
| Oblast' di Belgorod (belgorod) | Colline di gesso di Belgorod, Monastero rupestre di Cholki, Cattedrale della Trasfigurazione, Fortezza della linea di Belgorod · Querce del Vorskla, Marmotta della steppa, Steppa del Belogor'e · Girasole, Barbabietola da zucchero, Mele dei frutteti, Vareniki alle ciliegie · Ceramica di Borisovka, Terra nera (černozëm), Cava di ferro di Lebedinskij, Campanile di Prochorovka |
| Oblast' di Brjansk (bryansk) | Monastero di Svensk, Tenuta di Tjutčev a Ovstug, Cattedrale dell'Intercessione, Locomotive di Bežica · Foresta di Brjansk, Fiume Desna, Cristallo di Djat'kovo · Patate di Brjansk, Draniki di patate, Porcini del bosco, Mirtilli · Le poesie di Tjutčev, Krasnyj Rog, tenuta di A. K. Tolstoj, Cinghiale della foresta di Brjansk, Tumulo sulla Desna |
| Oblast' di Vladimir (vladimir) | Porta d'oro di Vladimir, Cattedrale della Dormizione, Cattedrale di San Demetrio, Chiesa dell'Intercessione sulla Nerl' · Cremlino di Suzdal', Il'ja Muromec a Murom, Museo del legno di Suzdal' · Cetrioli salati di Suzdal', Idromele di Suzdal', Ciliegie di Vladimir, Kalač di Murom · Cristallo di Gus'-Chrustal'nyj, Miniatura di Mstëra, Corno di Vladimir, Leone di pietra bianca scolpito |
| Oblast' di Voronež (voronezh) | Nave Goto Predestinatsija, Cattedrale dell'Annunciazione, Pilastri di gesso di Divnogor'e, Castello di Ramon' · Bim Bianco Orecchio Nero, Gattino di via Lizjukov, Castoro della riserva di Voronež · Trottatore Orlov di Chrenovoe, Monumento a Pietro il Grande, Il Don e le rive di gesso, Coro popolare di Voronež · Bunin, Platonov e Maršak, Semi di girasole, Kurnik, torta della festa, Pineta di Usman' |
| Oblast' di Ivanovo (ivanovo) | Casa-nave di Ivanovo, Ples sul Volga, Campanile di Šuja, Ivanovo, la città delle spose · Scatola laccata di Palech, Uccello di fuoco di Palech, Miniatura di Cholui · Cotone stampato di Ivanovo, Sapone di Šuja, Il cavalletto di Levitan a Ples, Fiore di lino · Telaio, Fabbrica tessile di mattoni, Conocchia dipinta, Casa di mercanti di Ivanovo |
| Oblast' di Kaluga (kaluga) | Museo della cosmonautica, Ponte di pietra di Kaluga, Monastero di Optina Pustyn', Parco d'arte di Nikola-Lenivec · Konstantin Ciolkovskij, Capsula Vostok, Obninsk, la prima centrale nucleare · Fiume Ugra, Pasta di Kaluga (dolce), Giocattolo di argilla di Chludnevo, Monastero di Borovsk · Tarusa sull'Oka, Tenuta dei Gončarov a Polotnjanyj Zavod, Querceti di Kalužskie Zaseki, Monastero di Malojaroslavec |
| Oblast' di Kostroma (kostroma) | Monastero Ipat'evskij, Torre dei pompieri di Kostroma, Gallerie commerciali di Kostroma, Il terem della Snegurochka · Monumento a Ivan Susanin, Fattoria degli alci di Sumarokovo, Battello sul Volga a Kostroma · Formaggio di Kostroma, Lino di Kostroma, Filigrana d'argento di Krasnoe-na-Volge, Burro di Kostroma · Chiesa di legno di Kostromskaja Sloboda, Ščelykovo, tenuta di Ostrovskij, Conocchia di Kostroma, Slitta d'inverno |
| Oblast' di Kursk (kursk) | Eremo della Radice di Kursk, Cattedrale del Segno, Cattedrale di San Sergio e della Madonna di Kazan', Teatro drammatico di Kursk · Usignolo di Kursk, Anomalia magnetica di Kursk, Steppa di Streleckaja con peonie · Mela antonovka, Mele in salamoia, Fiume Sejm, Fischietto di argilla di Kursk · La musica di Georgij Sviridov, Giostra della fiera di Korennaja, Ponëva, gonna di Kursk, Bliny col miele |
| Oblast' di Lipeck (lipetsk) | Cattedrale della Natività di Lipeck, Monastero di Zadonsk, Torre di Šuchov a Polibino, Cattedrale dell'Ascensione di Elec · Padiglione dell'acqua minerale di Lipeck, Tiglio (lipa), Rocce di Galič'ja Gora sul Don · Stazione Lev Tolstoj (Astapovo), Merletto di Elec, Giocattolo di argilla di Romanovo, Armonica di Elec · Miele di tiglio, Obelisco di Pietro il Grande, Parco delle fiabe Kudykina Gora, Il Don presso Zadonsk |
| Oblast' di Mosca (moskva-obl) | Lavra della Trinità di San Sergio, Monastero della Nuova Gerusalemme, Cremlino di Kolomna, Tenuta di Archangel'skoe · Porcellana di Gžel', Scialle di Pavlovskij Posad, Vassoio di Žostovo · Pastila di Kolomna, Cetriolo di Luchovicy, Matrioska di Sergiev Posad, Scatola laccata di Fedoskino · Giocattolo di legno di Bogorodskoe, Pallina di vetro di Klin, Il pianoforte di Čajkovskij a Klin, Isba su zampe di gallina ad Abramcevo |
| Oblast' di Orël (orel) | Spasskoe-Lutovinovo, tenuta di Turgenev, Cattedrale dell'Epifania di Orël, Bolchov, la città delle chiese, Confluenza dell'Oka e dell'Orlik · Bisonte europeo di Orlovskoe Poles'e, La quercia di Turgenev, Il "Nido di nobili" sull'Oka · Casa-museo di Leskov, Museo di Bunin a Orël, Armonica di Livny, Merletto di Mcensk · Canapa di Orël e olio di canapa, Trojka di trottatori, Pane e bubliki di Orël, Frutteti di Orël |
| Oblast' di Rjazan' (ryazan) | Cremlino di Rjazan', Konstantinovo, paese di Esenin, Monastero di Solotča, Minareto della moschea del Khan a Kasimov · Boschi e paludi della Meščëra, Il cane di Pavlov, Ceramica invetriata di Skopin · Merletto colorato di Michajlov, I funghi "con gli occhi" di Rjazan', Šči, zuppa di cavolo, La betulla bianca di Esenin · Covoni sui prati dell'Oka, Canoa sul fiume Pra, Mirtilli rossi della Meščëra, Ricamo rosso di Rjazan' |
| Oblast' di Smolensk (smolensk) | Mura della fortezza di Smolensk, Cattedrale della Dormizione di Smolensk, Teremok di Talaškino, Tumuli di Gnëzdovo · Michail Glinka, compositore, Jurij Gagarin, nato a Klušino, Prževal'skij e il suo cavallo · Laghi di Smolenskoe Poozer'e, Sorgente del Dnepr, Kaša di grano saraceno di Smolensk, Pan di zenzero di Vjaz'ma · Covone di lino di Smolensk, Cassapanca dipinta di Talaškino, Chiesa dei Santi Pietro e Paolo (XII sec.), Lapti, scarpe di corteccia |
| Oblast' di Tambov (tambov) | Monastero di Kazan' a Tambov, Palazzo Aseev, Cattedrale della Trasfigurazione di Tambov, Monumento a Deržavin · Lupo di Tambov, Ivanovka, tenuta di Rachmaninov, La musica di Rachmaninov · I frutteti di Mičurin a Mičurinsk, Pere e mele di Mičurin, Prosciutto di Tambov, Fiume Cna · Pinete di Tambov, Covone di segale, Miele di Tambov, Sbiten', bevanda calda al miele |
| Oblast' di Tver' (tver) | Campanile sommerso di Kaljazin, Monastero di Nil sul lago Seliger, Cappella alle sorgenti del Volga, Monumento ad Afanasij Nikitin · Palazzo imperiale di Tver', Lago Seliger, Ricamo d'oro di Toržok · Cotoletta Požarskij di Toržok, Maiolica di Konakovo, Monastero di Starica sul Volga, Acqua minerale di Kašin · Chiuse di Vyšnij Voloček, Orsetto della Riserva forestale centrale, Pesce affumicato del Seliger, Stivali di cuoio di Kimry |
| Oblast' di Tula (tula) | Cremlino di Tula, Jasnaja Poljana, Campo di Kulikovo, Palazzo Bobrinskij a Bogorodick · Samovar di Tula, Pan di zenzero di Tula, Armonica di Tula · Fischietto di Filimonovo, Il mancino (Levša) e la pulce ferrata, Pastila di Belëv, Polenovo sull'Oka · Lev Tolstoj, Viale di betulle di Jasnaja Poljana, Stampo intagliato per pan di zenzero, Il fuoco di notte del Prato di Bežin |
| Oblast' di Jaroslavl' (yaroslavl) | Chiesa del profeta Elia, Cremlino di Rostov Velikij, Chiesa di San Demetrio sul sangue a Uglič, Il Botik di Pietro a Pereslavl' · Myškin, la città del topo, L'orso della leggenda di Jaroslavl', Smalto di Rostov (finift') · Pecora Romanov, Formaggio Pošechonskij, Coregone di Pereslavl', Orologi di Uglič · Strelka, confluenza del Kotorosl' nel Volga, Karabicha, tenuta di Nekrasov, Le campane di Rostov, Monastero di Tolga sul Volga |
| Mosca (moskva) | Torre Spasskaja, San Basilio, Università MGU, Teatro Bol'šoj · Torre di Ostankino, Metropolitana, Cristo Salvatore · Torta Praga, Torta Ptič'e moloko, Kalač di Mosca, Gelato plombir · Campana dello Zar, GUM, Moskva-City, Kolomenskoe |

#### Nord-Ovest
| Soggetto | Icone (V · D · F · S) |
|---|---|
| Repubblica di Carelia (karelia) | Kiži, Monastero di Valaam, Cascata di Kivač, Canyon di marmo di Ruskeala · Petroglifi dell'Onega, Foca del Ladoga, Acque Marziali, la prima stazione termale russa · Kalitka careliana, Mirtilli rossi (brusnika), Scatola di betulla careliana, Kantele e il Kalevala · Pietra di šungite, Zuppa di pesce careliana, Scogli del Ladoga, Orso bruno della Carelia |
| Repubblica dei Komi (komi) | Pilastri di Manpupuner, Jugyd Va, foreste vergini dei Komi, Cattedrale di Stefano di Perm' a Syktyvkar, Fiume Pečora · Renna di Ižma, Festa Gorka di Ust'-Cil'ma, Muffole a maglia di Ižma · Pel'meni, il "pane-orecchio" dei Komi, Šan'ga, Salmone della Pečora, Torta di pesce komi (čerin'an') · Ornamento komi, Parma, la taiga dei Komi, Funghi salati (ryžiki), Volpe artica della tundra komi |
| Oblast' di Archangel'sk (arkhangelsk) | Monastero delle Solovki, Architettura di legno di Malye Korely, Cattedrale della Natività di Kargopol', Michail Lomonosov · Kozuli, pan di zenzero di Archangel'sk, Osso intagliato di Cholmogory, Pittura di Mezen' · Giocattolo di Kargopol' (Polkan), Mucca di Cholmogory, Beluga del Mar Bianco, Koč, la barca dei pomory · Orso polare della Terra di Francesco Giuseppe, Grotte carsiche della Pinega, Merluzzo essiccato dei pomory, Labirinto di pietra delle Solovki |
| Oblast' di Vologda (vologda) | Cattedrale di Santa Sofia a Vologda, Monastero di Kirillo-Belozerskij, Monastero di Ferapontov, gli affreschi di Dionisij, Chiesa barocca di Tot'ma · Ded Moroz di Velikij Ustjug, Ventaglio di merletto di Vologda, Burro di Vologda · Argento niellato di Velikij Ustjug, Corteccia di betulla traforata di Šemogoda, Casa di legno intagliata di Vologda, Tombolo con i fuselli · Le lettere a Ded Moroz, Monastero Spaso-Kamennyj sul lago Kubenskoe, Kissel' di mirtilli rossi, Chiese sul fiume di Velikij Ustjug |
| Oblast' di Kaliningrad (kaliningrad) | Cattedrale di Königsberg, Porta del Re, Villaggio dei pescatori, Dune dell'istmo dei Curi · Il "bosco danzante" dell'istmo dei Curi, Ambra del Baltico, Immanuel Kant · Veliero Kruzenštern, Marzapane di Königsberg, Spratti del Baltico, Torre dell'acqua di Svetlogorsk · Cicogna bianca, Spiaggia del Baltico con l'ambra, Nave da ricerca del Museo dell'Oceano, Anguilla affumicata del Baltico |
| Oblast' di Leningrado (leningrad) | Castello di Vyborg, Palazzo di Gatčina, Fortezza di Orešek a Šlissel'burg, Fortezza di Staraja Ladoga · Fortezza di Ivangorod, Monastero di Tichvin, Palazzo del Priorato a Gatčina (di terra battuta) · Parco Monrepos a Vyborg, Krendel' di Vyborg, Grotte e cascata di Sablino, Bosco di larici di Lindulovskaja · Il lago Ladoga in tempesta, Monastero dell'isola di Konevec, Ricamo vepso, Coregone del Ladoga |
| Oblast' di Murmansk (murmansk) | Rompighiaccio nucleare "Lenin", Aurora boreale, Monti Chibiny, Teriberka sul Mare di Barents · Slitta di renne dei Sami a Lovozero, Pulcinella di mare delle Sette Isole, Salmone atlantico della Varzuga · Merluzzo del Mare di Barents, Moroška (camemoro), Apatite dei Chibiny, Chiesa di legno di Varzuga · Notte polare, Tamburo sciamanico sami, Renna della Penisola di Kola, Tenda sami (kuvaksa) |
| Oblast' di Novgorod (novgorod) | Detinec, il cremlino di Novgorod, Cattedrale di Santa Sofia a Novgorod, Monumento al Millennio della Russia, Corte di Jaroslav · Monastero di San Giorgio sul Volchov, Museo del legno di Vitoslavlicy, Lettera su corteccia di betulla · Sadko e i suoi gusli, Campanello di Valdaj, Monastero di Iver sul lago Valdaj, Lago Il'men' · Sorgenti salate di Staraja Russa, Ricamo traforato di Kresttsy, Idromele di Novgorod nella coppa di legno, Parco nazionale del Valdaj |
| Oblast' di Pskov (pskov) | Il Krom di Pskov e la cattedrale della Trinità, Monastero delle Grotte di Pečory, Fortezza di Izborsk, Michajlovskoe, tenuta di Puškin · Campanile a parete di Pskov (zvonnica), Affreschi del monastero di Mirož, La campana del veče di Pskov · Snetok, pesciolini essiccati del lago dei Ciudi, Sorgenti Slovene di Izborsk, Aleksandr Puškin, I pescatori del lago dei Ciudi · Laghi di Sebež, Mulino a vento di Michajlovskoe, Rovine della città di Dovmont, La tomba di Puškin a Svjatye Gory |
| San Pietroburgo (sankt-peterburg) | Ermitage, il Palazzo d'Inverno, Fortezza di Pietro e Paolo, Cattedrale di Sant'Isacco, Chiesa del Salvatore sul Sangue Versato · Ponti levatoi alzati sulla Neva, Il Cavaliere di bronzo, Incrociatore Aurora · Peterhof, la Grande Cascata e Sansone, Colonna rostrata, Le notti bianche, Korjuška, lo sperlano che sa di cetriolo · Pyški di San Pietroburgo, Uovo Fabergé, Il gatto dell'Ermitage, Čižik-Pyžik |
| Circondario autonomo dei Nenec (nenets) | Čum dei Nenec, Mandria di renne, Narta, la slitta dei Nenec, Malica, giaccone di pelle di renna · Tynzej, il lazo dei Nenec, Vajgač, l'isola sacra, Sorgenti calde di Pym-Va-Šor · Tricheco del Mare della Pečora, Volpe artica, Oca granaiola dell'isola di Kolguev, Civetta delle nevi · La tundra d'estate, Delta della Pečora, Borsa di perline dei Nenec, Nar'jan-Mar, porto sulla Pečora |

#### Sud
| Soggetto | Icone (V · D · F · S) |
|---|---|
| Repubblica di Adighezia (adygea) | Gola di Chadžoch, Altopiano di Lago-Naki, Cascate di Rufabgo, Dolmen adighè · Toro d'oro del kurgan di Majkop, Formaggio adighè, Sale adighè alle erbe · Čerkeska, il caftano circasso, Šičepšin, il violino adighè, Monte Fišt, Rafting sul fiume Belaja · Grotta di Bol'šaja Aziš, Moschea cattedrale di Majkop, Gedlibže, pollo alla circassa, Danza adighè (islamej) |
| Repubblica di Calmucchia (kalmykia) | Dimora d'oro del Buddha Śākyamuni, Pagoda dei Sette giorni a Ėlista, La Città degli scacchi di Ėlista, Il Vecchio Bianco (Cagan Aav) · Antilope saiga, Tulipani selvatici della steppa, Tè calmucco col latte e il burro · Borcog, dolcetti fritti, Kibitka, la tenda di feltro calmucca, Dombra calmucca, Il cantore del poema Džangar · Ruota delle preghiere (churdė), Aquila delle steppe, Cammello battriano della steppa calmucca, Bovini rossi calmucchi |
| Territorio di Krasnodar (krasnodar) | Palme di Soči sul Mar Nero, Piste di Krasnaja Poljana, Cattedrale di Santa Caterina a Krasnodar, Torre panoramica dell'Achun · Vulcani di fango di Taman', Valle dei loti di Taman', Cosacco del Kuban' · Boršč del Kuban', Tè di Krasnodar, il più a nord del mondo, Spumante di Abrau-Djurso, Campi di grano del Kuban' · Tursiope del Mar Nero, Risaie del Kuban', Vigneti di Taman', Faro di Anapa |
| Oblast' di Astrachan' (astrakhan) | Cremlino di Astrachan', Saraj-Batu, la capitale dell'Orda d'oro, Lago Baskunčak e monte Bogdo, I canneti del delta del Volga · Anguria di Astrachan', Vobla essiccata, Caviale nero di Astrachan' · Storione russo, Loto del delta del Volga, Pellicano riccio, Pecora karakul (pelliccia astrakan) · Pomodori di Astrachan', Steppa salata del Bol'šoe Bogdo, Ucha, zuppa di pesce di Astrachan', Moschea Rossa di Astrachan' |
| Oblast' di Volgograd (volgograd) | La Madre Patria chiama, Mamaev Kurgan, L'arco del canale Volga-Don, Cattedrale di Aleksandr Nevskij a Volgograd, Planetario di Volgograd · Antica Sarepta, la colonia tedesca, Il lago salato El'ton, Piana alluvionale Volga-Achtuba · La diga del Volga, Senape di Sarepta, Anguria di Kamyšin, Capra da piumino di Urjupinsk · Trattore della fabbrica di Volgograd, Pomodori di Volgograd, Lucioperca del Volga, Cattedrale di Kazan' a Volgograd |
| Oblast' di Rostov (rostov) | Cattedrale della Resurrezione di Starocerkassk, Cattedrale della Natività di Rostov sul Don, Taganrog, la casa natale di Čechov, Porta della fortezza di Azov · Tanais, l'antica città greca, Il Don a Rostov, Gamberi del Don · Taran'ka essiccata, Ceramica di Semikarakorsk, Il Placido Don di Šolochov, Cavallo del Don · Spumante rosso di Cimljansk, Kuren', la casa cosacca del Don, Mietitrebbia di Rostov, Campi di girasoli del Don |

#### Caucaso settentrionale
| Soggetto | Icone (V · D · F · S) |
|---|---|
| Repubblica del Daghestan (dagestan) | Fortezza Naryn-Kala di Derbent, Moschea Džuma di Machačkala, Gamsutl', il villaggio fantasma, Canyon del Sulak · Duna di Sarykum, Cascata di Tobot a Chunzach, Tur del Caucaso orientale · Foca del Caspio, Argento di Kubači, Ceramica di Balchar, Tappeto di Tabasaran · Legno intarsiato di metallo di Unclukul, Chinkal daghestano, Čudu, focaccia ripiena, Urbeč, crema di semi |
| Repubblica di Inguscezia (ingushetia) | Torri di Vovnuški, Torri di Ėrzi, Rovine delle torri di Ėgikal, Tempio di Tchaba-Ërdy · Torre della Concordia a Magas, Monte Stolovaja (Monte Tavola), Gola di Džejrach · Valle dell'Assa, Galnaš con carne e salsa all'aglio, Istang, tappeto di feltro, Costume femminile inguscio · Pastore del Caucaso, Albicocche di montagna, I segni solari scolpiti sulle torri, Focaccia inguscia al formaggio |
| Repubblica di Cabardino-Balcaria (kabardino-balkaria) | Monte Elbrus, Cascate di Čegem, Lago Azzurro (Cerik-Kël'), Funivia dell'Elbrus · Torri dell'Alta Balcaria, Cavallo cabardino, Tur del Caucaso occidentale · Stella alpina del Caucaso, Chyčin balcaro, Ajran, Chaliva, fagottini cabardini · Pchačič, la raganella di legno, Acqua minerale di Nal'čik, Valle del Baksan, Burka, il mantello di feltro |
| Repubblica di Karačaj-Circassia (karachay-cherkessia) | Le vette di Dombaj, Il Volto di Cristo sulla roccia di Archyz, Tempio di Sentij, Chiesa di Šoana · Il grande telescopio BTA-6 di Zelenčukskaja, Radiotelescopio RATAN-600, Cascata di Alibek · Lago della riserva di Teberda, Cavallo del Karačaj, Pecora del Karačaj, Rododendro del Caucaso · Kijiz, tappeto di feltro del Karačaj, Formaggio del Karačaj, Sorgente del Kuban', Funivia di Dombaj |
| Repubblica dell'Ossezia del Nord-Alania (north-ossetia) | Dargavs, la "città dei morti", Il cavaliere Uastyrdži nella roccia, Moschea Muchtarov di Vladikavkaz, Rekom, il santuario di legno · Fortezza nella grotta di Dzivgis, Cascate di Midagrabin, Monte Kazbek · Il Terek a Vladikavkaz, Le tre torte ossete, Birra rituale osseta, Fændyr, il liuto osseta · Formaggio osseta, Nartamonga, il calice dei Narti, Ghiacciaio di Cej, Simd, la danza in cerchio |
| Repubblica cecena (chechnya) | Moschea "Cuore della Cecenia", Grattacieli di Groznyj-City, Le torri gemelle di Uškaloj sull'Argun, Torri di Itum-Kale · Lago Kezenoj-Am, Cascate di Nichaloj, Gola dell'Argun · Choj, il villaggio-fortezza, Žižig-galnaš, Čepalgaš, focacce col formaggio fresco, Chalva cecena · Dečig-pondar, il liuto ceceno, Papacha di astrakan, Trota del Kezenoj-Am, Lovzar, la danza delle nozze |
| Territorio di Stavropol' (stavropol) | Galleria del Narzan a Kislovodsk, Il gazebo dell'Arpa eolica a Pjatigorsk, Il lago nella grotta del Proval a Pjatigorsk, La montagna Anello presso Kislovodsk · Castello del tradimento e dell'amore, Monte Beštau, Il luogo del duello di Lermontov · Il monumento dell'aquila a Pjatigorsk, Acqua minerale di Essentuki, Padiglione della sorgente del Narzan, Pecora merino di Stavropol' · Cattedrale di Kazan' a Stavropol', La Scalinata a cascata di Kislovodsk, Grano di Stavropol', Monte Mašuk e la funivia |

#### Volga
| Soggetto | Icone (V · D · F · S) |
|---|---|
| Repubblica del Baškortostan (bashkortostan) | Monumento a Salavat Julaev a Ufa, Moschea Ljalja-Tjul'pan a Ufa, Le pitture della grotta di Šul'gan-Taš, Lo šichan Toratau · Lago Asly-Kul', Apicoltura nei tronchi (bort'), Miele baschiro · Kumys nell'otre di cuoio, Kuraj, il flauto di canna, Bešbarmak, Cavallo baschiro · Akbuzat, il cavallo alato dell'epica, Jurta baschira, Kazy, salsiccia di cavallo, Ricamo baschiro |
| Repubblica dei Mari (mari-el) | Torre dell'Annunciazione di Joškar-Ola, L'orologio con l'asinello di Joškar-Ola, Il lungofiume "di Bruges" a Joškar-Ola, Bosco sacro mari (küsoto) · Parco nazionale Marij Čodra, Ricamo mari, Šymakš, il copricapo mari · Šuvyr, la cornamusa mari, Tumyr, il tamburo mari, Podkogyl', i ravioli mari, Tuara, formaggio fresco mari · Koz'modem'jansk sul Volga, Mirtilli del bosco, Cesto di corteccia di tiglio, Fontana della Piazza del Patriarca a Joškar-Ola |
| Repubblica di Mordovia (mordovia) | Cattedrale di San Teodoro Ušakov a Saransk, Monastero di Sanaksar, Museo di Stepan Ėrz'ja (scultura in legno), Costume femminile erzja · Puláj, l'ornamento a cintura, Pačat', le frittelle mordvine, Poza, bevanda di segale e miele · Kši, il pane della festa, Ricamo mordvino, Tjuštja, l'eroe erzja e mokša, Veškema, il flauto doppio · Fiume Mokša, Parco nazionale Smol'nyj, La fontana della piazza del Millennio a Saransk, Zucca per la pappa mordvina |
| Repubblica del Tatarstan (tatarstan) | Cremlino di Kazan', Moschea Kul Šarif, Torre Sjujumbike, Isola di Svijažsk · Centro della famiglia "Kazan", Drago Zilant, Stivali ičigi · Čak-čak, Ečpočmak, Gubadija, Kystyby · Kalfak, Festa Sabantuj, Bolgar, la Moschea Bianca, Tulipano tataro |
| Repubblica di Udmurtia (udmurtia) | La casa natale di Čajkovskij a Votkinsk, Lo stagno di Iževsk, Cattedrale di Aleksandr Nevskij a Iževsk, Museo all'aperto di Ludorvaj · Le Nonne di Buranovo, Perepeči udmurti, Tabani, le focaccine udmurte · Krez, il salterio udmurto, Ricamo rosso udmurto, La moto di Iževsk, Traghetto sulla Kama · Aišon, copricapo con le monete, Cesto di corteccia con le bacche, Alce della taiga udmurta, Pel'meni udmurti (pel'n'an') |
| Repubblica di Čuvašija (chuvashia) | La Madre Protettrice di Čeboksary, La Cappella Rossa di Čeboksary, Cattedrale della Presentazione di Čeboksary, La baia di Čeboksary · Ricamo ciuvascio, Tuchja, copricapo con le monete, Chuplu, torta di carne ciuvascia · Šartan, Luppolo ciuvascio, Birra ciuvascia fatta in casa, Kusle, il salterio ciuvascio · Akatuj, la festa dell'aratro, Il segno del sole ciuvascio, Fiume Sura, Costume della festa ciuvascio |
| Territorio di Perm' (perm) | Scultura lignea di Perm', Grotta di ghiaccio di Kungur, Museo all'aperto di Chochlovka, Monastero di Belogor'e, l'"Athos degli Urali" · La Città di pietra, Il fiume Čusovaja e le sue rupi, L'orso di Perm' · Bronzo permiano in "stile animale", Posikunčiki, fagottini fritti, Opera e balletto di Perm', Trilobite del periodo Permiano · Le saline di Solikamsk, Il ponte sulla Kama a Perm', Ornamento tessuto komi-permiaco, Pigna di cembro |
| Oblast' di Kirov (kirov) | Monastero di San Trifone a Kirov, La processione della Velikaja, Fiume Vjatka, La rotonda del Giardino di Alessandro a Kirov · La signora di Dymkovo, Il tacchino di Dymkovo, I bogatyri di Vasnecov · Il pareiasauro di Kotel'nič, Scatola di radica di Vjatka (kapokoren'), Colbacco di pelliccia di Slobodskoj, Le "Vele scarlatte" di Aleksandr Grin · Casa-museo dei Vasnecov a Rjabovo, Cesto di vimini di Vjatka, La chiesa di Velikoreckoe sulla Velikaja, Lince delle foreste di Vjatka |
| Oblast' di Nižnij Novgorod (nizhny-novgorod) | Cremlino di Nižnij Novgorod, La scala di Čkalov, La Strelka e la cattedrale di Aleksandr Nevskij, La casa principale della Fiera · La funivia sul Volga, Monastero di Makar'ev sul Volga, Monastero di Diveevo · Boldino, l'autunno di Puškin, Coppa dipinta di Chochloma, Pittura di Gorodec, Matrioska di Semënov · Matrioska dipinta di Polchov-Majdan, Pan di zenzero di Gorodec, Il limone in vaso di Pavlovo, Coltello di Pavlovo |
| Oblast' di Orenburg (orenburg) | Il ponte sull'Ural fra Europa e Asia, Il Caravanserraglio di Orenburg, Cattedrale di San Nicola a Orenburg, Il lago salato di Sol'-Ileck · Lo scialle di piuma d'Orenburg, La capra da piumino d'Orenburg, Anguria di Sol'-Ileck · Diaspro di Orsk, La pineta di Buzuluk, Volpe corsac della steppa, La steppa della riserva di Orenburg · Otarda, Il fuso e la piuma di capra, Jurta kazaka della steppa di Orenburg, Vatruška alla zucca di Orenburg |
| Oblast' di Penza (penza) | Tarchany, la tenuta di Lermontov, Il monumento al Primo colono, Cattedrale del Salvatore a Penza, Monastero Trinità-Skanov · Fischietto di argilla di Abaševo, Vetro di Nikol'sk, L'orologio da tasca di Penza · La bicicletta di Penza, Vissarion Belinskij, La Sura a Penza, I ciliegi in fiore · La quercia di Lermontov a Tarchany, Il bacino della Sura, Il planetario di Penza (ex torre dell'acqua), Cuore di pan di zenzero di Penza |
| Oblast' di Samara (samara) | Teatro drammatico di Samara, Monumento della Barca (Lad'ja), Monumento al razzo Sojuz, Monastero di Iver a Samara · I monti Žiguli sul Volga, Samarskaja Luka, l'ansa del Volga, I Burlaki sul Volga di Repin a Širjaevo · Il kurgan Molodeckij, La diga di Togliatti sul Volga, Buratino di Aleksej Tolstoj, Cioccolato di Samara · Birra di Samara, Zuppa di pesce del Volga, La spiaggia sul Volga a Samara, La torre della stazione di Samara |
| Oblast' di Saratov (saratov) | Il conservatorio di Saratov, Cattedrale della Trinità di Saratov, Il ponte di Saratov sul Volga, Il luogo dell'atterraggio di Gagarin presso Ėngel's · La Sokolovaja gora sul Volga, Kalač di Saratov, L'armonica di Saratov coi campanellini · Le mele di Chvalynsk, Sterleto del Volga, Il museo d'arte Radiščev, Chiesa luterana dei tedeschi del Volga a Ėngel's · La fontana del parco Lipki, Ciliegie di Saratov, Il lago salato della steppa di Saratov, Pomodori sottaceto nel barattolo |
| Oblast' di Ul'janovsk (ulyanovsk) | Il ponte Presidenziale sul Volga, Monumento a Karamzin, Monumento alla lettera Ë, Il divano di Oblomov (Gončarov) · Ammonite di Undory, Acqua minerale di Undory, Museo dell'aviazione civile · Il parco Venec sul Volga, Il bacino di Kujbyšev, il "mare del Volga", Cattedrale della Resurrezione di Ul'janovsk, Le rupi di Undory sul Volga · Mele di Simbirsk, Lino ricamato di Simbirsk, Piatto di sterleto del Volga, Casa-museo di Gončarov |

#### Urali
| Soggetto | Icone (V · D · F · S) |
|---|---|
| Oblast' di Kurgan (kurgan) | Monastero della Dormizione di Dalmatovo, L'antico kurgan che dà il nome alla città, Cattedrale di Aleksandr Nevskij a Kurgan, Casa-museo dei decabristi · Fiume Tobol, I fanghi del lago Medvež'e, Artemia, il gamberetto delle saline · L'oca di Šadrinsk, Boschetti di betulle della steppa boscosa, Lo scuolabus di Kurgan, Il luccio del Tobol · Pesca sul ghiaccio, Favo di miele della steppa boscosa, Placca d'oro sarmatica col cervo, Olio di girasole |
| Oblast' di Sverdlovsk (sverdlovsk) | Chiesa sul Sangue a Ekaterinburg, Il monastero di legno di Ganina Jama, L'obelisco del confine Europa-Asia, La torre pendente di Nev'jansk · Cremlino di Verchotur'e, La diga Plotinka di Ekaterinburg, Il monumento alla tastiera a Ekaterinburg · Lo scrigno di malachite di Bažov, Lo Zoccolo d'argento, la capretta magica, Vassoio dipinto di Nižnij Tagil, Smeraldo degli Urali · Il parco naturale Olenyi Ruč'i, Il sidecar di Irbit, Porcellana di Sysert', Pel'meni degli Urali |
| Oblast' di Tjumen' (tyumen) | Cremlino di Tobol'sk, Il Ponte degli innamorati a Tjumen', Cattedrale del Segno di Tjumen', Le sorgenti calde di Tjumen' d'inverno · Il Cavallino gobbo di Eršov, La tavola periodica di Mendeleev, La piazza dei gatti siberiani · Osso intagliato di Tobol'sk, Tappeto dipinto di Tjumen', Muksun, il coregone siberiano, Nel'ma al forno · Fiume Tura, Balyš, la torta dei tatari siberiani, Il cedro siberiano, La scala di legno verso il cremlino di Tobol'sk |
| Oblast' di Čeljabinsk (chelyabinsk) | Scultura in ghisa di Kasli, Acciaio inciso di Zlatoust, La torre dell'orologio di Zlatoust, Parco nazionale del Taganaj · Arkaim, l'antico insediamento, Lago Turgojak, Il meteorite di Čeljabinsk · I minerali della riserva dell'Il'men', La cresta e il lago di Zjuratkul', La vecchia centrale idroelettrica di Porogi, Il monumento del cammello a Čeljabinsk · Il monte Magnitnaja di Magnitogorsk, L'oro di Miass, La siviera dell'acciaio degli Urali, Linfa di betulla |
| Circondario autonomo dei Chanty-Mansi - Jugra (khanty-mansi) | I mammut di bronzo dell'Archeopark, La confluenza dell'Ob' e dell'Irtyš, Cattedrale della Resurrezione di Chanty-Mansijsk, Il granaio su palafitte del museo Torum Maa · Il centro di biathlon di Chanty-Mansijsk, La maschera della festa dell'orso, Nars-juch, lo strumento a corde chanty · Scatola chanty di corteccia di betulla, Oblas, la canoa scavata, Il luccio dell'Ob', Zibellino della Jugra · Pinoli di cembro siberiano, La palude della Jugra con l'erioforo, Costume femminile chanty, La corsa con le slitte di renne |
| Circondario autonomo Jamalo-Nenec (yamalo-nenets) | La stele del Circolo polare artico a Salechard, Il forte di Obdorsk, Il cratere dello Jamal, Ljuba, il cucciolo di mammut · La migrazione delle renne attraverso i fiumi, Lemming, Falco pellegrino · Gli Urali polari, Sterna artica, Jukola, il pesce seccato, Intaglio in corno di renna · Kisy, gli stivali di pelliccia di renna, Chiesa dei Santi Pietro e Paolo a Salechard, I larici al confine fra taiga e tundra, Il golfo dell'Ob' |

#### Siberia
| Soggetto | Icone (V · D · F · S) |
|---|---|
| Repubblica dell'Altaj (altai) | Monte Beluha, Lago Teleckoe, La Katun' turchese, La valle di Marte (Kyzyl-Čin) · I petroglifi di Kalbak-Taš, L'ail, la casa di legno altaica, Il topšur e il canto di gola kaj · Leopardo delle nevi (irbis), Il maral dell'Altaj, Talkan, orzo tostato, Il cavallo altaico · Stambecco siberiano, La steppa di Kuraj, Il ghiacciaio Aktru, Tappeto di feltro altaico |
| Repubblica di Tuva (tuva) | L'obelisco del Centro dell'Asia a Kyzyl, Il tempio buddista Cečenling, La confluenza del Grande e del Piccolo Enisej, Aržaan, il kurgan reale scita · Il canto di gola chöömej, Igil', il violino tuvano, La danza dell'aquila della lotta chüreš · Lo yak di Tuva, Intaglio tuvano in agal'matolite, La jurta tuvana, Il lago salato Dus-Chol' · Le renne di Todža, Il tè tuvano salato col latte, Monte Mongun-Tajga, Il sole e i sassi del Capodanno Šagaa |
| Repubblica di Chakassia (khakassia) | La diga Sajano-Šušenskaja, Il cerchio di pietre del kurgan di Salbyk, La stele Ulug Churtujach Tas, I monti Sunduki ("bauli") · Lago Šira, Il lago nel crollo di Tuim, Il čatchan, la cetra chakassa · Cattedrale della Trasfigurazione di Abakan, La jurta chakassa, Il lago Belë e la sua isola, Il cavallo della steppa chakassa · Pogo, il pettorale di perline chakasso, I petroglifi di Kazanovka, Larici dorati d'autunno, Lepre variabile col manto invernale |
| Territorio dell'Altaj (altai-krai) | La colonna di Demidov a Barnaul, Il Vaso di Kolyvan', la "regina dei vasi", Le rocce di granito del lago di Kolyvan', Le terme di Belokuricha · Il monumento a Šukšin a Srostki, Miele dell'Altaj, Formaggio dell'Altaj · Olivello spinoso, Il lago salato rosa di Burlinskoe, I boschi di pini a nastro, I campi di grano saraceno in fiore · La strada della Čuja, La fortezza di Bijsk, Chiesa di San Nicola a Barnaul, La nascita dell'Ob' da Bija e Katun' |
| Territorio di Krasnojarsk (krasnoyarsk) | I pilastri di roccia Stolby, La cappella di Paraskeva Pjatnica, La diga di Krasnojarsk, Il ponte Kommunal'nyj sullo Enisej · L'altopiano di Putorana, Il bue muschiato del Tajmyr, L'evento di Tunguska · I monti Ergaki ("il Sajan addormentato"), La "Presa della fortezza di neve" di Surikov, Il possente Enisej, L'evenco a dorso di renna · Il ricamo di perline dei dolgani, Il taimen', il salmone gigante siberiano, Pigna di cedro di Krasnojarsk, Rompighiaccio sullo Enisej |
| Oblast' di Irkutsk (irkutsk) | La rupe Šamanka di Ol'chon sul Bajkal, La ferrovia Circum-Bajkal, La nerpa, la foca del Bajkal, Il ghiaccio trasparente del Bajkal · La Pietra dello sciamano alle sorgenti dell'Angara, Le case di legno ricamato del 130° quartiere, Monastero del Segno di Irkutsk · Il rompighiaccio-museo "Angara", Il museo all'aperto di Tal'cy (torre di Ilimsk), L'omul' affumicato del Bajkal, La golomjanka, il pesce trasparente del Bajkal · La nocciolaia (kedrovka), La diga di Bratsk, L'acquario del Museo del Bajkal a Listvjanka, La casa dei decabristi Volkonskij |
| Oblast' di Kemerovo - Kuzbass (kemerovo) | La fortezza di Kuzneck a Novokuzneck, I petroglifi di Tomskaja Pisanica, Le piste di Šeregeš, La lampada del minatore del Kuzbass · Il grande autocarro del carbone, Fiume Tom', Il Kuzneckij Alatau · La Šorija montana e il popolo šor, Cattedrale del Segno di Kemerovo, Il museo Krasnaja Gorka di Kemerovo, Ribes nero siberiano · Capriolo siberiano, Il kandyk, l'eritronio siberiano, Il museo della corteccia di betulla di Mariinsk, Il costume šor |
| Oblast' di Novosibirsk (novosibirsk) | Il teatro dell'Opera e del Balletto di Novosibirsk, Cattedrale di Aleksandr Nevskij a Novosibirsk, La cappella di San Nicola a Novosibirsk, La stazione Novosibirsk-Glavnyj · La Transiberiana, Il ponte della metropolitana sull'Ob', Il "mare dell'Ob'" · Il monumento al topo da laboratorio che lavora a maglia il DNA, Lo scoiattolo di Akademgorodok, Il lago Čany nella steppa di Baraba, La diga dell'Ob' a Novosibirsk · Bacche di viburno (kalina), La pesca sul ghiaccio dell'Ob', Il planetario di Novosibirsk, Valenki siberiani nella neve |
| Oblast' di Omsk (omsk) | La porta di Tara della fortezza di Omsk, Cattedrale della Dormizione di Omsk, La statua di Ljubočka sulla panchina, L'idraulico Stepanyč che esce dal tombino · Il museo di Dostoevskij nella fortezza di Omsk, Il Demone seduto di Vrubel', Il monastero di Ačair · L'Irtyš a Omsk, Il lago Danilovo di Muromcevo, La zangola del burro siberiano, Cosacco siberiano · Il boschetto di betulle siberiano, La gru delle paludi di Omsk, Pel'meni siberiani gelati, La ruota dei carri del Tratto siberiano |
| Oblast' di Tomsk (tomsk) | Le case di legno "a merletto" di Tomsk, L'Università statale di Tomsk, Lo scherzoso monumento a Čechov, Il monumento al rublo di legno · Cattedrale dell'Epifania di Tomsk, La palude di Vasjugan, la più grande del mondo, Il Tom' a Tomsk · I pinoli di cedro di Tomsk, Lo zibellino siberiano, Il tè di chaga, il fungo della betulla, La nel'ma di Narym · Mors di mirtilli rossi, La barca di corteccia dei sel'kupi, La chiesa di legno di Narym, Il Giardino Lagernyj sul Tom' |

#### Estremo Oriente
| Soggetto | Icone (V · D · F · S) |
|---|---|
| Repubblica di Buriazia (buryatia) | Il datsan di Ivolga, Cattedrale Odigitrievskij di Ulan-Udė, La penisola del Sacro Naso sul Bajkal, La valle di Barguzin · Lo zibellino di Barguzin, Buuzy buriati, Morin chuur, il violino a testa di cavallo · La maschera della danza tsam, Ëchor, la danza in cerchio, La casa dipinta dei Vecchi credenti (semejskie), Il serge, il palo sacro · Il tiro con l'arco buriato, Salamat, la pappa di panna, La valle di Tunka e le vette del Sajan, Il Bajkal d'estate |
| Repubblica di Sacha (Jacuzia) (sakha) | I Pilastri della Lena, Il pozzo dei diamanti di Mirnyj, Ojmjakon, il polo del freddo, Il permafrost · Il mammut della Jacuzia, Diamante della Jacuzia, Il khomus, lo scacciapensieri jacuto · Il cavallo jacuto, Stroganina, trucioli di pesce gelato, Il choron, il calice del kumys, Il balagan, la casa jacuta · Ysyach, la festa d'estate, La gru siberiana (sterch), Il coltello jacuto, L'osuochai, la danza in cerchio |
| Territorio della Transbajkalia (zabaykalsky) | Le Sabbie di Čara, un deserto nella taiga, I monti Kodar, Il datsan di Aginskoe, La chiesa dei Decabristi a Čita · Il monte sacro Alchanaj, L'argento di Nerčinsk, I laghi di Torej della riserva Daurskij · Il manul, il gatto di Pallas, La gazzella dzeren, Le gemme di Šerlovaja Gora, Cattedrale di Kazan' a Čita · Il lago Arej, Il larice daurico, Lo šagaj, il gioco degli ossicini, Il rododendro daurico (bagul'nik) |
| Territorio della Kamčatka (kamchatka) | Il vulcano Ključevskaja Sopka, La Valle dei Geyser, Il vulcano Korjakskij sopra Petropavlovsk, Gli scogli dei Tre Fratelli · Il lago Kuril'skoe e i suoi orsi, L'orso bruno della Kamčatka col salmone, Il salmone rosso (nerka) · Il granchio reale della Kamčatka, Il caviale rosso di salmone, L'aquila di mare di Steller, La lontra marina (kalan) · La corsa delle slitte Beringia, Le pozze calde della caldera di Uzon, Le fumarole del Mutnovskij, La festa koriaka della foca Hololo |
| Territorio del Litorale (Primor'e) (primorye) | Il ponte d'Oro di Vladivostok, Il ponte Russkij, Il faro Tokarevskij, La stazione di Vladivostok, km 9288 · La funicolare di Vladivostok, La tigre dell'Amur, Il leopardo dell'Estremo Oriente · L'anatra mandarina, Il ginseng selvatico, Il trepang (cetriolo di mare), Il riccio di mare · Il Sichote-Alin' e il suo meteorite, L'orso dal collare, Le ostriche del Primor'e, Il lago Chanka |
| Territorio di Chabarovsk (khabarovsk) | Il ponte di Chabarovsk sull'Amur, Il monumento a Murav'ëv-Amurskij, La rupe dell'Amur, Cattedrale della Trasfigurazione di Chabarovsk · I petroglifi di Sikači-Aljan, La veste nanai di pelle di pesce, La canoa nanai di corteccia di betulla · La kaluga, lo storione gigante dell'Amur, La tala, il pesce crudo dei nanai, Le balene delle isole Šantar, La schisandra (limonnik) · Gli aerei di Komsomol'sk sull'Amur, Il valzer "Onde dell'Amur", La riserva di Bol'šechechcir, L'ornamento a spirale nanai |
| Oblast' dell'Amur (amur) | Il cosmodromo Vostočnyj, Il lungofiume dell'Amur a Blagoveščensk, L'arco trionfale di Blagoveščensk, Cattedrale dell'Annunciazione di Blagoveščensk · La diga della Zeja, L'amurosauro di Kundur, La soia dell'Amur · La cicogna orientale, La gru dalla corona rossa di Murav'ëvka, L'oro dell'Amur nel setaccio, Il disgelo primaverile dell'Amur · La diga della Bureja, Il cinghiale dell'Ussuri, Il miele di tiglio dell'Estremo Oriente, L'evenco della taiga dell'Amur |
| Oblast' di Magadan (magadan) | La baia di Nagaev, Cattedrale della Trinità di Magadan, La strada della Kolyma, Fiume Kolyma · Le sorgenti calde di Talaja, La pecora delle nevi della Kolyma, Il leone marino di Steller · Il pino nano siberiano (kedrovyj stlanik), La pepita d'oro della Kolyma, La renna degli eveni, Il costume eveno con le perline · Il temolo della Kolyma, Il cigno minore, La notte d'inverno sulla Kolyma, Il granchio delle nevi del Mare di Ochotsk |
| Oblast' di Sachalin (sakhalin) | Il faro di Aniva, Il capo Velikan, L'"Isola di Sachalin" di Čechov, Il museo regionale di Sachalin (edificio dell'epoca giapponese) · Il vulcano Tjatja delle Curili, Il parco marino dell'isola di Moneron, Le piante giganti di Sachalin · Il salmone rosa (gorbuša), Il kelp (cavolo di mare), La capasanta di Sachalin, La balena grigia occidentale · Le piste del Gornyj Vozduch, La barca dei nivchi, La laguna Tunajča, La cascata Il'ja Muromec a Iturup |
| Oblast' autonoma ebraica (evrei) | La sinagoga Beit Menachem a Birobidžan, Il monumento della menorah sulla piazza della stazione di Birobidžan, La stazione di Birobidžan con le scritte in yiddish, Chiesa dell'Annunciazione di Birobidžan · Fiume Bira, La riserva naturale di Bastak, I laghi dei loti del Chingan · Il violino klezmer, Il pane challah, Il gefilte fish, Il libro dell'alfabeto yiddish · La cicogna orientale della piana dell'Amur, Il lekach, il dolce al miele, La fontana della piazza del Teatro a Birobidžan, Il marmo del Londoko |
| Circondario autonomo della Čukotka (chukotka) | Il capo Dežnëv, il punto più orientale, La cattedrale di legno della Trinità di Anadyr', Il Viale delle ossa di balena di Yttygran, Gli orsi polari dell'isola di Wrangel · La colonia dei trichechi, La jaranga dei čukči, L'avorio di tricheco intagliato di Uėlen · Il jarar, il tamburo dei čukči, La balena della Groenlandia, Lo stretto di Bering e le isole Diomede, La renna dei čukči · Le sorgenti calde di Čaplino, Il pulcinella cornuto, La kamleika dei čukči, Il salmerino artico |

#### Crimea (territorio conteso)
| Soggetto | Icone (V · D · F · S) |
|---|---|
| Crimea (krym) | Nido di rondine, Le guglie dell'Aj-Petri e la funivia, Palazzo di Livadija, Palazzo Voroncov ad Alupka · Palazzo del Khan a Bachčisaraj, Fortezza genovese di Sudak, Čufut-Kale, la città rupestre · Il massiccio vulcanico del Karadag e la Porta d'oro, Campi di lavanda di Crimea, Cipolla rossa di Jalta, Čebureki tatari di Crimea · Uva e vino di Massandra, Orto botanico Nikitskij, Il lago salato rosa Sasyk-Sivaš, Grand Canyon di Crimea |
| Sebastopoli (sevastopol) | Rovine di Chersoneso Taurico, La campana della nebbia di Chersoneso, Cattedrale di San Vladimiro a Chersoneso, Il colonnato del Molo del Conte · Baia di Balaklava e fortezza di Cembalo, Spiaggia di diaspro del capo Fiolent, Monastero rupestre di Inkerman · Valle di Bajdary, Faro di Chersoneso, Delfino comune del Mar Nero, Cozze del Mar Nero · Conchiglia di rapana, Triglia (barabul'ka), Spumante di Balaklava, Vigneti di Inkerman |

## Primitive (`prims.js`, `HH.themePrims`)
Tutte restituiscono stringhe SVG nel riquadro 60×80; i colori si passano per **nome di token** (`'red'` → `var(--th-red)`).
Niente `id` né `clipPath` (più disegni stanno nella stessa pagina): le forme si sovrappongono nell'ordine giusto.

| Gruppo | Funzioni (parametri principali, tutti facoltativi) |
|---|---|
| base | `path(d, fill, w)`, `line(d, color, w)`, `circ(x, y, r, fill, w)`, `ell(x, y, rx, ry, fill, w, rot)`, `rect(x, y, w, h, fill, sw, rx)`, `g(inner, transform)`, `poly(pts)`, `each(n, fn)`, `dots(pts, r, fill)`, `ix(testo)` |
| faccine | `face(x, y, k, bocca)`, `eyes`, `blush`, `smile`, `happy` (occhi a ^ ^), `sparkle(x, y, s, colore)`, `steam(x, y)` (vapore), `flag(x, y, colore, colore2)` |
| paesaggio | `mountain({ pts, fill, snow })` (cresta e cappuccio di neve sopra la quota `snow`), `volcano({ x, base, w, h, crater, smoke, lava, snow })`, `hills({ y, fill, fill2, vines })`, `sea({ y, fill, foam })`, `waves(y, x1, x2, colore)`, `lake({ x, y, rx, ry })`, `sun(x, y, r)`, `cloud(x, y, k)`, `ground(y, fill)`, `tree({ x, base, h, kind: cypress·pine·fir·olive·palm·round })` |
| costruzioni | `tower({ x, base, w, h, top: merlons·swallow·cone·pyramid·spire·lantern·flat, windows, bands, belfry, tilt })`, `dome({ x, base, w, h, fill, drum, ribs, lantern })`, `facade({ x, base, w, h, gable: triangle·round·step·flat, stripes, rose, door })`, `castle({ x, base, w, h, towers, merlon, roof })`, `bridge({ x1, x2, y, h, n })`, `column(x, base, h, w)`, `temple({ x, base, w, h, cols, broken })`, `houses({ x, base, w, n, h[], colors[] })`, `lighthouse({ x, base, h, stripe })`, `arches(x, y, w, h, n)`, `windows(x, y, w, h, colonne, righe)`, `merlons(x, y, w, n, fill, kind)`, `nuraghe`, `trullo` |
| mare | `gondola({ x, y, w })`, `boat({ x, y, w, fill, sail })`, `fish({ x, y, len, fill, dir, sword })` |
| cibi e oggetti | `plate`, `bowl({ food, band })`, `bottle({ kind: wine·slim·fiasco, fill, label })`, `glass({ kind: wine·flute·tumbler·cup, drink })`, `cheese({ fill, rind, cut, holes })`, `bread`, `fruit({ kind: round·lemon·pear·apple·olive })`, `leaf({ x, y, len, rot })`, `flower({ r, petals })`, `grapes`, `salami` |
| animali | `critter({ x, y, k, fill, belly, horns: ibex·chamois·cow·deer, ears: round·point·long, tail: short·long·bushy, mane, snout: long·colore })` (quadrupede di profilo), `bird({ kind: small·flamingo })` |
| simboli e costumi | `shield({ fill, fill2, split })`, `mask({ kind: venetian·half })`, `person({ robe, hat: cap·beret·cone·crown·hood, hatFill, hair, mood })` |
| registrazione | `region({ id, name, deck, icons, names })` |

Esempi:
```js
const P = HH.themePrims;
P.mountain({ pts: [[4, 68], [16, 50], [26, 30], [30, 12], [36, 16], [40, 30], [56, 68]], fill: 'rock' })   // il Cervino
P.tower({ x: 30, base: 70, w: 16, h: 46, fill: 'marble', top: 'flat', tilt: 9 })                         // una torre pendente
P.volcano({ x: 37, base: 62, w: 38, h: 32, crater: 9, lava: false }) + P.sea({ y: 60 })                  // il Vesuvio sul golfo
P.critter({ x: 36, y: 42, k: 1.05, fill: 'tan', horns: 'ibex', ears: 'point' })                          // uno stambecco
P.bottle({ kind: 'fiasco' }) + P.glass({ x: 46, drink: 'wine' })                                         // un fiasco di Chianti
```
### Primitive russe (`prims-ru.js`, `prims-ru-life.js`, `HH.themePrims.ru`)
| Gruppo | Funzioni |
|---|---|
| costruzioni | `onion({ x, y, w, fill, stripes, stars, top: cross·ball·crescent })` cupola a cipolla, `church({ domes: 1·3·5, dome, dome2, stars, wall })`, `belfry({ tiers, top: onion·spire·tent·ball })`, `tentChurch({ wood })` (Kolomenskoe, chiese di legno), `kizhi({ rows })`, `ktower({ top: tent·onion·spire·cone, tiers, clock })` torre di cremlino, `kwall`, `kremlin({ fill, roof, center: tent·gate·spire })`, `isba({ shutter, snow })`, `mosque({ minarets: 1·2·4 })`, `datsan({ tiers })`, `yurt`, `chum` (tenda dei popoli del Nord), `stalin` (grattacielo staliniano), `tvtower`, `statue({ kind: person·rider·raised·sword·bust })`, `gate`, `obelisk`, `windmill` |
| trasporti | `ship({ kind: cruiser·ice·sail·steamer·barge })`, `train`, `rocket`, `drawbridge({ open })`, `cablebridge` |
| paesaggi | `birch`, `taiga`, `night`, `aurora`, `geyser`, `river`, `pillars({ cols })` (Manpupuner, Stolby, Lena), `waterfall`, `steppe`, `dunes`, `tundra`, `ice`, `flake`, `range({ peaks })` |
| oggetti e strumenti | `samovar`, `matryoshka({ kids })`, `balalaika`, `garmon`, `gusli`, `khomus`, `flute` (kuraj), `drum` (tamburo sciamanico), `bell({ crack })` |
| animali | `bear({ fish, collar })`, `beast({ antlers: reindeer·moose·maral, horns: argali·goat·bison·saiga·yak, coat: stripes·spots·rosettes, hump })`, `horse({ socks, spots })`, `tiger`, `seal`, `walrus`, `whale({ kind: beluga·humpback·orca })`, `mammoth`, `camel`, `crab`, `sturgeon`, `salmon`, `bird2({ kind: crane·eagle·owl·swan·puffin·duck·falcon·goose·rooster·grouse })`, `bee` |
| cibi | `dumplings({ kind: pelmeni·vareniki·pozy·khinkal·manti·chuchvara })`, `bliny({ top })`, `soup({ soup: beet·cabbage·fish… })`, `pie({ kind: pirozhok·triangle·round·kurnik·shanga·fish·cheburek·kalitka·chak })`, `caviar`, `honey`, `pryanik({ shape })`, `bread2({ kind: kalach·karavai·bubliki·baton })`, `pastila`, `veg`, `berries`, `mushroom`, `tea` (bicchiere nel portabicchiere), `jug`, `skewer`, `fishdish({ kind: smoked·dried·stroganina·sprats·herring })`, `cake`, `icecream`, `candy` |
| artigianato | `paint({ obj: bowl·spoon·plate·teapot·tray·box·vase·board·egg·jug, style: khokhloma·gzhel·zhostovo·palekh·mstyora·kholuy·fedoskino·gorodets·mezen·polkhov·finift·malachite·kubachi·birchbark·tagil… })`, `toy({ kind: dymkovo·filimonovo·abashevo·bogorodsk·kargopol })`, `cloth({ kind: shawl·down·lace·carpet·embroidery·towel })`, `gem({ kind: diamond·amber·gold·crystal·malachite·jasper… })`, `blade`, `wear({ kind: valenki·lapti·ushanka·kokoshnik·papakha·tubeteika })`, `carving`, `egg` (Fabergé) |
| registrazione | `R.region('ru-…', [[id, () => svg, inglese, italiano, russo], …])` |
Token nuovi in `themes.css`: `--th-beet` (boršč), `--th-aurora` (anche nella palette per daltonici).

Le primitive danno coerenza e tengono piccoli i file; i soggetti importanti hanno comunque **disegni specifici** nel file
della regione (il profilo rovinato del Colosseo, le loggette della torre di Pisa, le cinque cupole di San Marco, la
stella di Palmanova…).

## Convenzioni di disegno
- **Formato**: contenuto di `<svg viewBox="0 0 60 80">` (proporzione 3:4 di tessere e carte). Il gioco disegna il fondo;
  i dorsi disegnano anche il fondo. Margine ~4 unità; angolo in alto a sinistra libero per l'indice (`.th-ix`);
  nelle icone di fiori e stagioni il Mahjong rimpicciolisce il disegno per il numero in basso a destra.
- **Colori solo da token** `var(--th-*)` di `themes.css`: mai colori letterali. I token sono di tre tipi: base (inchiostro,
  carta, luci, guance), colori dei semi e delle vesti, **palette delle icone** per materia (`tomato`, `basil`, `cypress`,
  `marble`, `lagoon`, `terracotta`, `pasta`, `wine`…), riusabile da tutte le regioni. Tema scuro: carta, neve e marmo un
  po' meno bianchi (le tessere restano chiare); alto contrasto: inchiostro nero e colori scuri; daltonici (`[data-cvd]`,
  Okabe-Ito): rossi e verdi sostituiti. I test rifiutano `#rrggbb`, `rgb()`, `hsl()`, `fill`/`stroke` fuori dai token e
  token non definiti. Il tema Classico del Mahjong usa ancora i suoi `--mj-*` di `mahjong.css`.
- **Contorni** in `--th-ink`, spessore ~1–1,4; **faccine** kawaii (occhi, guance) su cibi e oggetti, non sui monumenti.
- **Accessibilità senza colore**: semi diversi per forma; gruppi del Mahjong con cornici di forma diversa; nomi delle icone
  per l'`aria-label` delle tessere.
- **Originalità**: illustrazioni nuove. Vietato ricalcare grafiche di editori di carte, loghi, marchi o stemmi ufficiali
  (niente Quattro Mori, niente biscione, niente marchi di prodotti: lo spritz o lo scooter non hanno etichette). Simboli
  tradizionali (semi, Trinacria, giglio, leone marciano) ridisegnati da zero e stilizzati.

## i18n (scelta)
- Russia: `th_c_ru`, `th_d_russian`, `th_disputed`, i 9 gruppi `th_fd_*` e gli 85 `th_ru_<soggetto>` (97 chiavi × 43
  lingue). Cinese, giapponese, coreano e arabo con la resa standard scritta a mano; le altre lingue generate con la
  traslitterazione propria di ogni lingua (es. tedesco "Oblast Wolgograd", polacco "Obwód lipiecki", finlandese
  "Smolenskin alue", ucraino "Брянська область") e gli esonimi noti delle repubbliche e delle città (Tchétchénie,
  Tschetschenien, Petrohrad, Szentpétervár…). Da far rivedere a un madrelingua (agente `i18n-translator`), soprattutto
  per le lingue con declinazioni (lettone, lituano, ungherese, bielorusso) e le repubbliche nelle lingue minori.
- In `src/i18n/locales.js` (43 lingue, traduzioni vere): i nomi delle **20 regioni** (`th_r_<regione>`), dei **16 mazzi**
  (`th_d_<mazzo>`, es. "Carte napoletane", "Neapolitan cards"), il paese (`th_c_it`) e i testi dell'elenco dei temi
  (`th_search`, `th_close`, `th_none`, `th_offline`): 41 chiavi.
- I **nomi delle icone** (300) stanno nei file di regione (`names: { id: [inglese, italiano] }`): metterli in
  `locales.js` vorrebbe dire 300 × 43 = 12 900 valori caricati da tutti all'avvio per un testo che serve solo all'`aria-label`
  di un gioco. `label(id, lingua)` dà l'italiano per `it` e l'inglese per le altre lingue (molti sono nomi propri). Per
  aggiungere una lingua: allungare l'array (`[en, it, de…]`) e la scelta in `HH.themePrims.region`.

## Cache offline e file unico
- I file dei temi stanno negli **`extra`** del Mahjong in `src/games/catalog.js` (`THEMES_IT` + `THEMES_RU`, uguali a
  `HH.themeFiles('it')` + `HH.themeFiles('ru')`: lo verifica `tests/themes.test.mjs`). Il service worker mette in cache `files` ed `extra` di ogni
  gioco **quando vengono scaricati** (`GAME_FILES` in `sw.js`) e l'autoriparazione li tiene se c'erano già.
- **Non** si scarica tutto all'apertura del gioco: il Mahjong scarica solo il tema scelto (all'apertura, se è una
  regione) e gli altri quando li si sceglie. Così una regione usata una volta funziona offline; una mai usata, offline,
  mostra l'avviso `th_offline` e il gioco resta sul Classico. Scaricarli tutti costerebbe ~200 KB a ogni giocatore per
  vedere un'anteprima: per questo l'elenco mostra le tessere vere solo dei temi già scaricati e l'iniziale per gli altri.
- `themes.css` e `index.js` sono tra i `files` del Mahjong (piccoli, servono subito). `npm run cards` copia i token
  `--th-*` anche in `tokens.css` (caricato all'avvio), come per gli altri CSS dei giochi.
- I file di `src/themes/` **non** vanno in `SHELL` né in `index.html` (regola d'oro 1).
- **File unico** (`npm run build`, `tools/build-inline.mjs`): include tutti i `files` e gli `extra` del catalogo, quindi
  tutti i temi; `HH.loadTheme` risponde subito.

## Usare i temi da un altro gioco
1. Nel catalogo: `index.js` (e `themes.css`) tra i `files`, i file dei temi negli `extra` (`THEMES_IT` o una parte).
2. Nel gioco: `HH.loadTheme(id)` o `HH.loadDeck(id)` e poi `draw`.

Un **Memory** con le icone di una regione:
```js
// catalog.js
{ id: 'memo', name: 'Hari Memo', since: 'X.Y.Z', rules: 'r_memo',
  files: [...f('memo.css', 'memo-logic.js'), 'src/themes/themes.css', 'src/themes/index.js', ...f('memo-ui.js')], extra: THEMES_IT },

// memo-ui.js
HH.loadTheme('it-campania').then((t) => {
  const pics = t.icons.slice(0, 8);                                   // 8 coppie
  const card = (k) => `<button class="mm-c" aria-label="${t.label(k)}"><svg viewBox="0 0 60 80" aria-hidden="true">${t.draw(k)}</svg></button>`;
  el.innerHTML = shuffle([...pics, ...pics]).map(card).join('');
  // dorso delle carte coperte: il dorso del mazzo della regione
  el.style.setProperty('--back', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 80">${t.deck.back()}</svg>`)}")`);
}).catch(() => { /* offline e mai scaricato: tema di riserva */ });
```
(Nota: un SVG usato come immagine `data:` non vede le variabili CSS della pagina; per il dorso conviene un `<svg>` in linea.)

Una **scopa** con un mazzo:
```js
HH.loadDeck('napoletane').then((d) => {
  const deck = d.suits.flatMap((s) => d.ranks.map((r) => ({ s, r, v: d.value(r) })));   // 40 carte, valori di presa 1–10
  const face = (c) => `<svg viewBox="0 0 60 80" role="img" aria-label="${d.label(c.s, c.r)} ${c.s}">${d.draw(c.s, c.r)}</svg>`;
  const back = `<svg viewBox="0 0 60 80" aria-hidden="true">${d.back()}</svg>`;
  // … il gioco disegna il fondo della carta (var(--th-card), bordo var(--th-card-line)) e sopra face(c) o back
});
// il mazzo tipico di una regione: HH.loadTheme('it-lombardia').then((t) => t.deck), alternative in HH.THEME_INFO['it-lombardia'].alt
```

## Aggiungere un mazzo, passo per passo
1. Se il sistema esiste (italiano spagnolo o intrecciato, francese, tedesco): crea `src/themes/deck-<nome>.js` con
   `HH.registerDeck(HH.deckKit.italian({ id, name: 'th_d_<nome>', family, shapes, robe, figures, frame, back }))`
   (vedi i file esistenti; forme dei semi in `DENARI`, `COPPE`, `BASTONI`, `SPADE` di `deck-kit.js`, cappelli in
   `hatOf`, corone in `crownOf`, motivi del dorso in `back`). Se servono una forma di seme o un cappello nuovi, aggiungili
   al generatore. Un sistema nuovo (es. il **mazzo russo** da 36 carte) è una funzione nuova `HH.deckKit.<sistema>`.
2. Il mazzo deve restare riconoscibile **per forma** (non solo per colore) e avere un dorso diverso da tutti gli altri.
3. Aggiungi il nome a `DECKS` in `index.js`, a `THEMES_IT` (o a una lista nuova) in `catalog.js` e la chiave
   `th_d_<nome>` in tutte le 43 righe di `locales.js`.
4. Test: aggiorna l'elenco dei mazzi in `tests/themes.test.mjs` (40 carte distinte, semi e valori del sistema, dorso,
   token); guarda la tavola con `node tools/themes-e2e.mjs --only decks --shots DIR`.

## Aggiungere una regione, passo per passo
1. Scegli il mazzo (esistente o nuovo) e **15 icone** ben riconoscibili a ~28 px di larghezza (sagoma forte): 4 per i
   venti e 3 per i draghi (monumenti, simboli, paesaggi), 4 per i fiori e 4 per le stagioni (due gruppi omogenei: cibi,
   prodotti, tradizioni). Mai soggetti con loghi o marchi.
2. Crea `src/themes/<paese>-<regione>.js` con `HH.themePrims.region({ id, name: 'th_r_<regione>', deck, icons, names })`
   (stesso schema di `it-lazio.js`), un commento per icona e i nomi `[inglese, italiano]`.
3. Aggiungi la regione a `IT` (o a una lista del suo paese, con `HH.COUNTRIES`) in `index.js` e a `THEMES_IT` in
   `catalog.js`; chiave `th_r_<regione>` (e `th_c_<paese>` per un paese nuovo) in tutte le 43 righe di `locales.js`.
4. Il Mahjong la prende da solo (`mahjong-tiles.js` legge `HH.THEME_INFO`), e l'elenco dei temi la mette nel suo paese.
5. Test: `tests/themes.test.mjs` (aggiorna l'elenco delle regioni); guarda le tavole a 44 e 28 px con
   `node tools/themes-e2e.mjs --only tables --shots DIR` in chiaro e scuro.
6. Documenta le icone nella tabella e nell'elenco qui sopra.

## Prossimi passi (piano deciso)
- **Giochi di carte**: fase 1 fatta (**Hari Scopa** e **Hari Briscola**, nucleo comune `src/cards/`, vedi
  [cards.md](cards.md)): usano i 16 mazzi italiani da 40 carte con `HH.loadDeck` (scelta condivisa, elenco con ricerca,
  `draw` per le facce, `back()` per le carte coperte, `label` per le etichette), multigiocatore in rete locale con
  `src/net/`. Fase 2: **tresette**, **rubamazzo** e **solitario** sullo stesso nucleo; poi, col **mazzo russo**, il
  **durak** (`value()` dà la forza 6–14, `label(s, r, 'ru')` gli indici cirillici) e un solitario; proporre il mazzo della
  regione (con gli `alt`) come primo della lista.
- Revisione madrelingua dei nomi dei soggetti russi e dei mazzi (agente `i18n-translator`) e, se un gioco li mostra,
  traduzione dei nomi delle icone oltre a inglese, italiano e russo.
- Ritocchi alle icone segnate come meno riconoscibili nel resoconto della revisione (giocattoli di argilla, alcune
  composizioni di cibi e paesaggi piatti) guardando le tavole a 28 px (`node tools/themes-e2e.mjs --only ru-sheets`).
- Altri paesi con lo stesso schema: lista in `index.js`, primitive del paese in `HH.COUNTRY_CORE`, file `<paese>-*.js`.
