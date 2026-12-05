# Temi grafici condivisi (`src/themes/`)

Libreria di **mazzi di carte regionali** e **temi regionali** (icone di monumenti, simboli, piatti, paesaggi) disegnati a
mano in SVG, pensata per essere riusata da più giochi. Oggi la usa Hari Mahjong per le tessere; i futuri giochi di carte
(scopa, briscola, tresette, rubamazzo, solitario) useranno gli stessi mazzi, che per questo sono completi (40 carte e il
dorso). Ogni tema e ogni mazzo è un file piccolo scaricato in **lazy load** solo quando serve; una volta scaricato resta
nella cache offline.

## Struttura dei file
```
src/themes/
  index.js              registro: HH.THEME_INFO (temi e regioni), HH.DECK_FILES, HH.THEME_FILES, HH.loadTheme, HH.loadDeck
  themes.css            token di colore --th-* (chiaro, scuro, alto contrasto, daltonici) e la classe .th-ix dell'indice
  prims.js              primitive di disegno condivise (HH.themePrims) + HH.themePrims.region() per registrare una regione
  deck-kit.js           generatori parametrici dei mazzi (HH.deckKit.italian / french / german), semi, figure, dorsi
  deck-<nome>.js        un file per mazzo: i parametri del generatore (16 mazzi; siciliane è disegnato a mano)
  it-<regione>.js       un file per regione: 15 icone, i loro nomi in inglese e italiano, il mazzo (20 regioni)
  mahjong-classic.js    tema "Classico" del Mahjong (cerchi, bambù, caratteri, venti, draghi, fiori, stagioni; token --mj-*)
```
Ordine di caricamento di un tema regionale (`HH.THEME_FILES['it-lazio']`):
`prims.js` → `deck-kit.js` → `deck-piacentine.js` → `it-lazio.js`. Gli script già presenti nella pagina non si
ricaricano, quindi passare da una regione all'altra scarica solo il mazzo (se diverso) e il file della regione.

### Dimensioni (soglie verificate da `tests/themes.test.mjs`)
| File | Dimensione | Soglia |
|---|---|---|
| `it-<regione>.js` | 6,7–8,2 KB (Sicilia 15 KB: disegni a mano originali + 4 icone nuove) | < 40 KB |
| `deck-<nome>.js` | 0,8–1 KB (siciliane 9 KB, disegnato a mano) | < 60 KB |
| `deck-kit.js` | 28 KB | < 60 KB |
| `prims.js` | 38 KB | < 60 KB |
| `themes.css` | 4 KB | < 12 KB |
| `index.js` | 5 KB (caricato con il gioco) | < 80 KB |

Primo uso di una regione: ~75 KB (nucleo + generatore + mazzo + regione, non compressi); ogni regione in più 7–9 KB.
Ogni file sta sotto le 800 righe.

## Interfaccia
```js
// un mazzo (deck-kit.js), riusabile da più temi e da più giochi
deck = {
  id: 'napoletane', name: 'th_d_napoletane',          // name = chiave i18n ("Carte napoletane")
  system: 'italian' | 'french' | 'german',
  suits: ['denari', 'coppe', 'bastoni', 'spade'],     // francesi: cuori quadri fiori picche · tedeschi: ghiande foglie cuori campanelli
  ranks: [1, 2, 3, 4, 5, 6, 7, 'fante', 'cavallo', 're'], // francesi: …'fante', 'donna', 're' · tedeschi: …'unter', 'ober', 're'
  draw(suit, rank),   // → contenuto di <svg viewBox="0 0 60 80">: il gioco disegna il fondo della carta
  back(),             // → dorso completo (anche il fondo e il bordo)
  label(suit, rank),  // → indice nell'angolo: '1'…'7', '8' '9' '10' (italiani) o 'A' 'J' 'Q' 'K' / 'A' 'U' 'O' 'K'
  value(rank),        // → 1…10, valore di presa della scopa (figure 8, 9, 10)
  symbol(suit, size), // → il seme da solo, centrato in 0,0 (per segnapunti, pulsanti…)
};
// un tema regionale (registrato con HH.themePrims.region)
theme = {
  id: 'it-lazio', name: 'th_r_lazio', country: 'it', deckId: 'piacentine', deck,   // deck = HH.decks.piacentine
  icons: ['san-pietro', 'pantheon', …],               // 15, nell'ordine usato dal Mahjong (4 venti, 3 draghi, 4 fiori, 4 stagioni)
  draw(iconId),                                       // → SVG, '' per un'icona sconosciuta
  label(iconId, lang?),                               // → nome dell'icona: italiano per 'it', inglese per le altre lingue
  names: { 'san-pietro': ["St Peter's Basilica", 'San Pietro'], … },
};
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
Tutti hanno **40 carte** (4 semi × 10 valori) e il **dorso**; illustrazioni nuove e kawaii *ispirate* allo stile del mazzo,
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
- In `src/i18n/locales.js` (43 lingue, traduzioni vere): i nomi delle **20 regioni** (`th_r_<regione>`), dei **16 mazzi**
  (`th_d_<mazzo>`, es. "Carte napoletane", "Neapolitan cards"), il paese (`th_c_it`) e i testi dell'elenco dei temi
  (`th_search`, `th_close`, `th_none`, `th_offline`): 41 chiavi.
- I **nomi delle icone** (300) stanno nei file di regione (`names: { id: [inglese, italiano] }`): metterli in
  `locales.js` vorrebbe dire 300 × 43 = 12 900 valori caricati da tutti all'avvio per un testo che serve solo all'`aria-label`
  di un gioco. `label(id, lingua)` dà l'italiano per `it` e l'inglese per le altre lingue (molti sono nomi propri). Per
  aggiungere una lingua: allungare l'array (`[en, it, de…]`) e la scelta in `HH.themePrims.region`.

## Cache offline e file unico
- I file dei temi stanno negli **`extra`** del Mahjong in `src/games/catalog.js` (`THEMES_IT`, uguale a
  `HH.themeFiles('it')`: lo verifica `tests/themes.test.mjs`). Il service worker mette in cache `files` ed `extra` di ogni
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
- **Russia**: le 85 regioni russe con il **mazzo russo da 36 carte** (semi francesi, valori 6–10, J, Q, K, A = 9 ranghi:
  coprono esattamente i 9 valori dei semi del Mahjong, quindi lì niente figure scelte "a metà"). Serve
  `HH.deckKit.russian`, un paese `ru` in `HH.COUNTRIES` (l'elenco dei temi lo mostra già diviso per paese, con la
  ricerca), 85 file `ru-<regione>.js` e 86 chiavi i18n. Con 85 + 20 temi conviene dividere `THEMES_IT` / `THEMES_RU`.
- **Giochi di carte** (scopa, briscola, tresette, rubamazzo, solitario), anche a due in rete locale: usano `HH.loadDeck`,
  `value()` per le prese e `back()` per le carte coperte; la scelta del mazzo segue la regione (con gli `alt`).
- Revisione madrelingua dei nomi dei mazzi nelle lingue con la forma "Carte: Città" (agente `i18n-translator`) e,
  se un gioco li mostra, traduzione dei nomi delle icone oltre a inglese e italiano.
