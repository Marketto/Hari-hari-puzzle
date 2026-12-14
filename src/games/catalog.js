/* Catalogo dei giochi: l'unico file dei giochi caricato all'avvio (con cards.js, le illustrazioni delle card).
 * Ogni gioco è un modulo scaricato in lazy load solo quando lo si apre: HH.loadGame(id) inserisce in ordine
 * i suoi CSS e script classici (logic prima di ui); il gioco si registra come sempre con HH.games.push({...}).
 * Il service worker legge questo file (importScripts) per sapere quali file mettere in cache quando servono.
 * `since` = versione in cui il gioco è arrivato (per l'avviso "nuovi giochi" dopo un aggiornamento).
 * Ordine = ordine delle card in home. Nuovo gioco: aggiungi la voce qui e poi `npm run cards`.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const f = (...names) => names.map((n) => 'src/games/' + n);
  // modulo multiplayer (src/net/*, contratto HH.mp): nei file dei giochi a due nell'ordine sonic, qr, mp, mp-ui, mp.css
  const NET = ['src/net/sonic.js', 'src/net/qr.js', 'src/net/mp.js', 'src/net/mp-ui.js', 'src/net/mp.css'];
  // temi condivisi (src/themes, docs/themes.md): nucleo, generatore e mazzi regionali, temi delle 20 regioni italiane.
  // Stanno negli `extra` dei giochi che li usano: si scaricano a richiesta (HH.loadTheme), poi restano nella cache offline
  // e sono tutti nel file unico. Deve coincidere con HH.themeFiles('it') di src/themes/index.js (lo verifica un test).
  const TH = (...n) => n.map((x) => `src/themes/${x}.js`);
  const THEMES_IT = TH('prims', 'deck-kit', ...['napoletane', 'romagnole', 'piacentine', 'triestine', 'genovesi', 'lombarde', 'bergamasche', 'bresciane',
    'piemontesi', 'sarde', 'siciliane', 'toscane', 'trentine', 'salisburghesi', 'valdostane', 'trevigiane'].map((d) => 'deck-' + d),
  ...['abruzzo', 'basilicata', 'calabria', 'campania', 'emilia-romagna', 'friuli', 'lazio', 'liguria', 'lombardia', 'marche', 'molise', 'piemonte',
    'puglia', 'sardegna', 'sicilia', 'toscana', 'trentino', 'umbria', 'valle-aosta', 'veneto'].map((r) => 'it-' + r));
  // temi russi (85 soggetti federali, mazzo russo): primitive del paese, mazzo, regioni. = HH.themeFiles('ru') senza i file già in THEMES_IT
  const THEMES_RU = TH('prims-ru', 'prims-ru-life', 'deck-russian', ...['belgorod', 'bryansk', 'vladimir', 'voronezh', 'ivanovo', 'kaluga', 'kostroma', 'kursk',
    'lipetsk', 'moskva-obl', 'orel', 'ryazan', 'smolensk', 'tambov', 'tver', 'tula', 'yaroslavl', 'moskva', 'karelia', 'komi', 'arkhangelsk', 'vologda',
    'kaliningrad', 'leningrad', 'murmansk', 'novgorod', 'pskov', 'sankt-peterburg', 'nenets', 'adygea', 'kalmykia', 'krasnodar', 'astrakhan', 'volgograd',
    'rostov', 'dagestan', 'ingushetia', 'kabardino-balkaria', 'karachay-cherkessia', 'north-ossetia', 'chechnya', 'stavropol', 'bashkortostan', 'mari-el',
    'mordovia', 'tatarstan', 'udmurtia', 'chuvashia', 'perm', 'kirov', 'nizhny-novgorod', 'orenburg', 'penza', 'samara', 'saratov', 'ulyanovsk', 'kurgan',
    'sverdlovsk', 'tyumen', 'chelyabinsk', 'khanty-mansi', 'yamalo-nenets', 'altai', 'tuva', 'khakassia', 'altai-krai', 'krasnoyarsk', 'irkutsk', 'kemerovo',
    'novosibirsk', 'omsk', 'tomsk', 'buryatia', 'sakha', 'zabaykalsky', 'kamchatka', 'primorye', 'khabarovsk', 'amur', 'magadan', 'sakhalin', 'evrei',
    'chukotka', 'krym', 'sevastopol'].map((r) => 'ru-' + r));
  // giochi di carte: CSS e script comuni (src/cards) attorno alla logica e alla UI del gioco; i 16 mazzi italiani da 40 carte
  const CARDS_CSS = ['src/themes/themes.css', 'src/cards/cards.css'];
  const CARDS_JS = (id) => ['src/themes/index.js', 'src/cards/cards-core.js', `src/games/${id}-logic.js`, 'src/cards/cards-net.js', 'src/cards/cards-art.js',
    'src/cards/cards-table.js', `src/games/${id}-ui.js`];
  const DECKS_IT = THEMES_IT.filter((x) => /\/(prims|deck-[a-z]+)\.js$/.test(x));
  HH.catalog = [
    { id: 'hedgedoku', name: 'Hedgedoku', rules: 'r1', files: f('hedgedoku.css', 'hedgedoku-logic.js', 'hog-kit.js', 'hedgedoku-ui.js') },
    { id: 'boba', name: 'Boba Sort', rules: 'r2', files: f('boba-logic.js', 'boba-ui.js') },
    { id: 'lantern', name: 'Lantern Glow', rules: 'r3', plate: 'night', files: f('lantern-logic.js', 'lantern-ui.js') },
    { id: 'sushi', name: 'Sushi Bar', rules: 'r4', files: f('sushi.css', 'sushi-logic.js', 'sushi-ui.js') },
    { id: 'fixit', name: 'Fix-It House', rules: 'r5', files: f('fixit.css', 'fixit-scene-kitchen.css', 'fixit-scene-bedroom.css', 'fixit-scene-bathroom.css', 'fixit-scene-garden.css',
      'fixit-logic.js', 'fixit-kit.js', 'fixit-scene-house.js', 'fixit-scene-kitchen.js', 'fixit-scene-bedroom.js', 'fixit-scene-bathroom.js', 'fixit-scene-garden.js', 'fixit-ui.js') },
    { id: 'parade', name: 'Hari Parade', rules: 'r6', files: f('parade.css', 'parade-logic.js', 'parade-ui.js') },
    { id: 'binary', name: 'Mochi Binary', rules: 'r8', files: f('binary.css', 'binary-logic.js', 'binary-ui.js') },
    { id: 'pixel', name: 'Pixel Mochi', rules: 'r7', files: f('pixel.css', 'pixel-logic.js', 'pixel-ui.js') },
    { id: 'yarn', name: 'Yarn Link', rules: 'r9', files: f('yarn.css', 'yarn-logic.js', 'yarn-ui.js') },
    { id: 'ropes', name: 'Hari Knots', rules: 'r10c', files: f('ropes.css', 'ropes-logic.js', 'ropes-ui.js') },
    { id: 'snack', name: 'Hari Snack Rush', since: '0.10.0', rules: 'r11', files: f('snack.css', 'snack-logic.js', 'snack-ui.js') },
    // multigiocatore (contratto HH.mp, docs/multiplayer.md): i file condivisi di src/net prima della UI
    { id: 'street', name: 'Hari Snack Street', since: '0.21.0', rules: 'r20',
      rulesEn: 'Side-scrolling street adventure with Hari and Kiki the squirrel: hungry animals block the way and you "fight" by feeding them! Tap close up, toss from afar, jump, grab a dizzy one for a whole basket and charge a special. Every animal has its own trick, and at the end a big eater rolls melons. Play alone, with a CPU friend or with two players.',
      files: [...f('street.css', 'street-logic.js', 'street-art.js'), 'src/net/sonic.js', 'src/net/qr.js', 'src/net/mp.js', 'src/net/mp-ui.js', 'src/net/mp.css', ...f('street-ui.js')] },
    // mappe reali (dati OpenStreetMap, ODbL): file extra scaricati solo scegliendo quella mappa (HH.loadFile);
    // slots = progressi separati per mappa (prog:drive@ostia …), contati nel punteggio totale
    { id: 'drive', name: 'Hari Taxi', since: '0.14.0', rules: 'r13',
      rulesEn: 'Drive Hari around the city seen from above: pick up passengers with the taxi, deliver hot food by scooter and parcels by van before time runs out. Every bump into a car or an animal crossing the street costs a heart!',
      // logica in drive-osm.js + drive-traffic.js (montati da drive-logic.js); grafica in drive-art, -city, -osm-paint, -draw (montati da drive-ui.js)
      files: f('drive.css', 'drive-osm.js', 'drive-traffic.js', 'drive-logic.js', 'drive-maps.js', 'drive-art.js', 'drive-city.js', 'drive-osm-paint.js', 'drive-draw.js', 'drive-ui.js'),
      extra: f('drive-map-ostia.js', 'drive-map-desenzano.js', 'drive-map-ortigia.js'), slots: ['drive@ostia', 'drive@desenzano', 'drive@ortigia'] },
    { id: 'spot', name: 'Hari Spot', since: '0.16.0', rules: 'r16',
      rulesEn: 'Two pictures of the city or the forest, almost the same: find every difference! Tap it on either picture to circle it. The magnifier shows where to look, but costs a strawberry; random taps cost a little time.',
      files: f('spot.css', 'spot-logic.js', 'spot-art.js', 'spot-ui.js') },
    { id: 'flight', name: 'Hari Airlines', since: '0.18.0', rules: 'r17',
      rulesEn: 'Hari is the flight attendant! Count the passengers at boarding, stow the bags in the overhead bins, make sure every seatbelt is fastened, cook for the captain and heat the meals, serve what everyone asks for and collect the rubbish before landing.',
      files: f('flight.css', 'flight-logic.js', 'flight-art.js', 'flight-ui.js') },
    { id: 'sudoku', name: 'Hari Sudoku', since: '0.19.0', rules: 'r19',
      rulesEn: 'Classic sudoku with numbers: fill the 9×9 grid so that every row, every column and every 3×3 box holds 1 to 9 exactly once. Use the pencil for notes, the bulb when you are stuck, and listen to Hari: he cheers you on at every move! A wrong number costs a heart.',
      // hedgedoku.css + hog-kit.js: il riccio animato e le sue espressioni sono gli stessi di Hedgedoku
      files: f('hedgedoku.css', 'sudoku.css', 'hog-kit.js', 'sudoku-logic.js', 'sudoku-ui.js') },
    { id: 'escape', name: 'Hari Escape', since: '0.19.0', rules: 'r18',
      rulesEn: 'Hari is locked in a cute house, castle, ship or lab: help him escape! Look around, find hidden objects, combine them and solve the puzzles with the clues in the rooms to open every door. The light bulb gives a hint, but costs strawberries.',
      files: f('escape.css', 'escape-puzzles.js', 'escape-logic.js', 'escape-art.js', 'dom-patch.js', 'escape-ui.js') },
    { id: 'life', name: 'Hari Home', since: '0.12.0', rules: 'r12', endless: true,
      rulesEn: 'Hari’s life sim: start in a shabby studio with a few acorns. Fix it up and furnish it, start a business, go shopping, see the doctor, play sports and invite friends. Keep Hari happy, healthy and rested as he grows up, all the way to grandpa!',
      files: f('life.css', 'life-data.js', 'life-logic.js', 'life-art.js', 'life-draw.js', 'life-ui.js') },
    // three.js (src/vendor, ~650 KB) è solo tra i file di questo gioco: si scarica e va in cache offline solo aprendo il rally
    { id: 'rally', name: 'Hari Rally', since: '0.17.0', rules: 'r14',
      rulesEn: 'Kart rally through forests, cities, seaside and snow, by day and by night, with Hari in his strawberry kart: accelerate, brake and steer (automatic speed is an option). Follow the pace notes (6 = fast bend, 1 = hairpin), brake before tight bends or you slide onto the grass, hold a drift for a mini boost, grab surprise gifts for silly power-ups and finish in the top 3 against Bunny, Fox and Panda.',
      // a due giocatori: rally-net.js (gara in rete su HH.mp) e rally-mp.css (schermo diviso, quinto kart)
      // la grafica è divisa in moduli (art, 3d, scenery, decor, karts, view, hud, duo) montati da rally-ui.js, che va per ultimo
      files: [...f('rally.css', 'rally-mp.css'), ...NET, 'src/vendor/three.min.js', ...f('rally-logic.js', 'rally-net.js',
        'rally-art.js', 'rally-3d.js', 'rally-scenery.js', 'rally-decor.js', 'rally-karts.js', 'rally-view.js', 'rally-hud.js', 'rally-duo.js', 'rally-ui.js')] },
    // three.js è condiviso con Hari Rally (stesso file, una sola copia in cache); niente rete: si gioca da soli
    { id: 'fish', name: 'Hari Fishing', since: '0.28.0', rules: 'r_fish',
      rulesEn: 'Go fishing with Hari from the jetty, at the lake or by the sea! Cast by swinging your phone like a rod (or drag with the mouse), wait for a bite, then tip the phone up to reel in and down to let out, keeping the line in the green: too tight and it snaps, too loose and the fish slips away. Every fish goes into the album and back into the water with a little heart.',
      // la grafica è divisa in moduli (art, 3d, models, uw, view, hud) montati da fish-ui.js, che va per ultimo
      files: [...f('fish.css'), 'src/vendor/three.min.js', ...f('fish-logic.js', 'fish-art.js', 'fish-3d.js', 'fish-models.js', 'fish-uw.js', 'fish-view.js', 'fish-hud.js', 'fish-ui.js')] },
    // gestionale di trasporti in 3D (three.js condiviso con Hari Rally e Hari Fishing): logica in express-map, -net, -sim,
    // -logic; grafica in moduli (art, 3d, tracks, vehicles, hud, input) montati da express-ui.js, che va per ultimo.
    // Due posti di salvataggio: express (Campagna) ed express@free (Libera)
    { id: 'express', name: 'Hari Express', since: '0.32.0', rules: 'r_express',
      rulesEn: 'Build roads and railways between the villages of the animals and the farms, fields and forests. Buy buses, trucks and trains, choose their stops and carry passengers, milk, cheese, grain, bread, wood and toys: every delivery pays in acorns, more for long and quick trips. Serve the towns well and they grow. Reach the goal of each level, or build freely on your own map.',
      files: [...f('express.css'), 'src/vendor/three.min.js', ...f('express-map.js', 'express-net.js', 'express-sim.js', 'express-logic.js', 'express-sky.js',
        'express-art.js', 'express-3d.js', 'express-tracks.js', 'express-vehicles.js', 'express-hud.js', 'express-input.js', 'express-ui.js')],
      slots: ['express@free'] },
    // mini metro kawaii su mappe vere (canvas 2D): logica in metro-geo (città, griglie) + metro-logic (simulazione);
    // grafica in metro-art e metro-draw, montate da metro-ui.js che va per ultimo. Ogni città è un file dati piccolo
    // (extra, scaricato solo scegliendola) e un posto di salvataggio proprio (metro@<città>)
    { id: 'metro', name: 'Hari Metro', since: '0.33.0', rules: 'r_metro',
      rulesEn: 'Draw metro lines between the stations of real cities in Italy and Europe, Ostia included! Passengers want to reach any station with their own shape: drag from station to station to draw a line, drag a line end to extend it and the middle of a line onto a station to add it. Every Sunday Hari brings a gift: lines, carriages, bridges and tunnels. If a station stays too crowded the game ends: carry as many passengers as you can!',
      files: f('metro.css', 'metro-geo.js', 'metro-logic.js', 'metro-art.js', 'metro-draw.js', 'metro-ui.js'),
      extra: f(...['roma', 'ostia', 'milano', 'parigi', 'firenze', 'londra', 'bologna', 'berlino', 'torino', 'madrid', 'napoli', 'barcellona', 'genova',
        'amsterdam', 'palermo', 'vienna', 'praga', 'lisbona', 'atene', 'venezia'].map((c) => 'metro-city-' + c + '.js')),
      slots: ['metro@roma', 'metro@ostia', 'metro@milano', 'metro@parigi', 'metro@firenze', 'metro@londra', 'metro@bologna', 'metro@berlino', 'metro@torino',
        'metro@madrid', 'metro@napoli', 'metro@barcellona', 'metro@genova', 'metro@amsterdam', 'metro@palermo', 'metro@vienna', 'metro@praga', 'metro@lisbona',
        'metro@atene', 'metro@venezia'] },
    // sparatutto in prima persona SENZA violenza (raycasting su canvas 2D): logica in munch-logic, disegni in munch-art,
    // motore in munch-render, interfaccia in munch-ui (per ultima); i livelli sono dati scaricati aprendo il gioco (extra)
    { id: 'munch', name: 'Hari Merenda', since: '0.36.0', rules: 'r_munch',
      rulesEn: 'A first-person adventure without violence: hungry animals are coming and Hari feeds them with snack launchers! Each animal has a favourite food; when full it yawns and falls asleep. Find the key cookies, press switches, look for secrets and feed the giant at the end to open the exit.',
      files: f('munch.css', 'munch-logic.js', 'munch-art.js', 'toon3d.js', 'munch-models.js', 'munch-render.js', 'munch-ui.js'),
      extra: f('munch-levels-a.js', 'munch-levels-b.js') },
    // gestionale di calcio con partite dall'alto (canvas 2D): generazione in fm-gen, motore di partita in fm-match +
    // fm-rules (palle inattive, giocatore umano), carriera in fm-logic; grafica in fm-art, fm-pitch, fm-hub, fm-ui (per ultima)
    { id: 'fm', name: 'Hari Calcio Manager', since: '0.41.0', rules: 'r_fm',
      rulesEn: 'Choose a club of kawaii animals and guide it for many seasons: league with promotions and relegations, cup, formation and tactics, training, market and acorn budget. Play every match as you like: instant result, watch it from above with substitutions, or play it yourself with stick and buttons!',
      files: f('fm.css', 'fm-gen.js', 'fm-match.js', 'fm-rules.js', 'fm-logic.js', 'fm-art.js', 'fm-pitch.js', 'fm-hub.js', 'fm-ui.js') },
    { id: 'memory', name: 'Hari Memory', since: '0.15.0', rules: 'r15',
      rulesEn: 'Turn over two cards at a time and find the pairs: forest animals, nuts, berries, trees and leaves. Remember where each picture hides: fewer moves, more strawberries!',
      files: f('memory.css', 'memory-logic.js', 'memory-art.js', 'memory-ui.js') },
    // geografia: cinque prove alternate a livelli (bandiere, nomi, capitali, mappa politica). Dati generati da tools/gen-atlas.mjs:
    // paesi, nomi in 43 lingue e capitali (atlas-data), mappa Natural Earth (atlas-map), bandiere flag-icons (atlas-flags)
    { id: 'atlas', name: 'Hari Atlas', since: '0.43.0', rules: 'r_atlas',
      rulesEn: 'A trip around the world with Hari! Every level is a different geography game, chosen at random: guess the country from its flag, match flags and names, find countries on the map, match countries and capitals, put flags on the map. Levels get harder: less known countries, whole continents, then the whole world.',
      files: f('atlas.css', 'atlas-data.js', 'atlas-map.js', 'atlas-flags.js', 'atlas-logic.js', 'atlas-ui.js') },
    // tessere disegnate dai temi condivisi di src/themes (index.js = HH.loadTheme): il Classico arriva con il gioco,
    // i temi delle regioni italiane (mazzo regionale + icone) sono file extra scaricati solo quando li si sceglie
    { id: 'mahjong', name: 'Hari Mahjong', since: '0.34.0', rules: 'r_mahjong',
      rulesEn: 'Solitaire mahjong: tiles are stacked in layers. Take away pairs of identical tiles, but only free ones: nothing on top and an open left or right side. Flowers go with any flower, seasons with any season. Clear the whole shape! Choose classic tiles or a region of Italy or Russia.',
      files: [...f('mahjong.css', 'mahjong-logic.js'), 'src/themes/themes.css', 'src/themes/index.js', 'src/themes/mahjong-classic.js', ...f('mahjong-tiles.js', 'mahjong-ui.js')],
      extra: [...THEMES_IT, ...THEMES_RU] },
    // giochi di carte italiani (docs/cards.md): nucleo comune in src/cards (logica, rete, disegni, tavolo), mazzi
    // regionali della libreria temi (src/themes) scaricati a richiesta con HH.loadDeck; rete locale con src/net
    { id: 'scopa', name: 'Hari Scopa', since: '0.39.0', rules: 'r_scopa',
      rulesEn: 'The classic Italian card game with the 40-card regional decks: capture table cards of the same value or that add up to your card. Sweep the table for a scopa! Points for cards, coins, the settebello, the primiera and every scopa. 2, 3 or 4 players in pairs, against the computer or a friend.',
      files: [...CARDS_CSS, 'src/games/scopa.css', ...NET, ...CARDS_JS('scopa')], extra: DECKS_IT },
    { id: 'briscola', name: 'Hari Briscola', since: '0.39.0', rules: 'r_briscola',
      rulesEn: 'The classic Italian trick-taking game with the 40-card regional decks: the card under the deck sets the trump suit. The highest trump takes the trick, otherwise the highest card of the suit led. Aces and threes are worth the most: score more than 60 of the 120 points! 2 players, 4 in pairs, or 3.',
      files: [...CARDS_CSS, 'src/games/briscola.css', ...NET, ...CARDS_JS('briscola')], extra: DECKS_IT },
    { id: 'tresette', name: 'Hari Tresette', since: '0.40.0', rules: 'r_tresette',
      rulesEn: 'The classic Italian trick-taking game, in pairs with the 40-card regional decks: follow suit, the 3 is the strongest card, then 2 and Ace. Aces are worth a point, 2, 3 and face cards a third. Declare your accusi and signal to your partner! 4 players in pairs or 2 players.',
      files: [...CARDS_CSS, 'src/games/tresette.css', ...NET, ...CARDS_JS('tresette')], extra: DECKS_IT },
    { id: 'rubamazzo', name: 'Hari Rubamazzo', since: '0.40.0', rules: 'r_rubamazzo',
      rulesEn: 'The fun Italian card game with the 40-card regional decks: take the card of the same value from the table, or steal a whole pile when its top card matches yours! Whoever ends with the most cards wins. From 2 to 4 players, each for themselves.',
      files: [...CARDS_CSS, 'src/games/rubamazzo.css', ...NET, ...CARDS_JS('rubamazzo')], extra: DECKS_IT },
    // solitario: un posto solo, niente rete né turni (non usa cards-core/cards-net), ma i disegni e la scelta del mazzo
    // comuni (cards-art.js, HH.cardDecks in cards-table.js)
    { id: 'solitario', name: 'Hari Solitario', since: '0.40.0', rules: 'r_solitario',
      rulesEn: 'Two solitaires with the 40-card regional decks: Klondike (build the foundations from Ace to King, columns going down with different suits) and the Pyramid of 11 (remove pairs of free cards that add up to 11). By default every deal is checked by a solver: it can always be won!',
      files: [...CARDS_CSS, 'src/games/solitario.css', 'src/themes/index.js', 'src/cards/cards-art.js', 'src/cards/cards-table.js', 'src/games/solitario-logic.js', 'src/games/solitario-ui.js'], extra: DECKS_IT },
    // voce di sistema (speechSynthesis, solo voci locali) in colors-voice.js; senza voce il nome appare nel fumetto
    { id: 'colors', name: 'Hari Colors', since: '0.27.0', rules: 'r_colors',
      rulesEn: 'Hari says a colour out loud: tap the shape of that colour as fast as you can! Quick answers and streaks score more. Later, colour words appear written in a different ink: tap the INK colour you hear, not the word.',
      files: f('colors.css', 'colors-logic.js', 'colors-voice.js', 'colors-ui.js') },
  ];

  /* ---------- caricamento in lazy load ---------- */
  const loading = {};
  HH.gameMeta = (id) => HH.catalog.find((c) => c.id === id);
  HH.gameLoaded = (id) => (HH.games || []).find((g) => g.id === id);
  // file già caricati da un altro gioco (es. three.js, condiviso da Hari Rally e Hari Fishing): non si ricaricano
  const done = new Set();
  function addFile(src) {
    if (done.has(src)) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const d = G.document;
      const el = src.endsWith('.css') ? Object.assign(d.createElement('link'), { rel: 'stylesheet', href: src }) : Object.assign(d.createElement('script'), { src, async: false });
      el.onload = () => { done.add(src); resolve(); };
      el.onerror = () => { el.remove(); reject(new Error('load ' + src)); };
      (src.endsWith('.css') ? d.head : d.body).appendChild(el);
    });
  }
  // scarica (o prende dalla cache offline) i file del gioco nell'ordine del catalogo → Promise con la voce di HH.games
  HH.loadGame = function (id) {
    const ready = HH.gameLoaded(id);
    if (ready) return Promise.resolve(ready);
    if (loading[id]) return loading[id];
    const meta = HH.gameMeta(id);
    if (!meta) return Promise.reject(new Error('unknown game ' + id));
    const css = meta.files.filter((x) => x.endsWith('.css')), js = meta.files.filter((x) => !x.endsWith('.css'));
    loading[id] = Promise.all(css.map(addFile))
      .then(() => js.reduce((p, f) => p.then(() => addFile(f)), Promise.resolve()))
      .then(() => { const g = HH.gameLoaded(id); if (!g) throw new Error('game not registered ' + id); return g; })
      .finally(() => { delete loading[id]; });
    return loading[id];
  };
  // file extra di un gioco (es. una mappa reale di Hari Taxi), scaricato una volta sola su richiesta → Promise
  const extra = {};
  HH.loadFile = function (src) {
    if (!extra[src]) extra[src] = addFile(src).catch((e) => { delete extra[src]; throw e; });
    return extra[src];
  };
  // il gioco è già disponibile offline? (file nella cache del service worker o già caricato)
  HH.gameOffline = function (id) {
    if (HH.gameLoaded(id)) return Promise.resolve(true);
    const meta = HH.gameMeta(id);
    if (!meta || !G.caches) return Promise.resolve(false);
    return Promise.all(meta.files.map((f) => G.caches.match(f, { ignoreSearch: true }))).then((r) => r.every(Boolean)).catch(() => false);
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
