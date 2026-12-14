# Documentazione

| Documento | Contenuto |
|---|---|
| [architecture.md](architecture.md) | Struttura, flusso di avvio, contratto dei giochi, offline |
| [design-system.md](design-system.md) | Token colore, font, mascotte, animazioni |
| [i18n.md](i18n.md) | 43 lingue, RTL, come tradurre |
| [android.md](android.md) | PWA, GitHub Pages, APK/AAB con Bubblewrap, Play Store |
| [audio.md](audio.md) | Musica dinamica, effetti, messaggi di Hari |
| [tools.md](tools.md) | Script in `tools/` e struttura agentica (router, agenti, skill) |
| [games/hedgedoku.md](games/hedgedoku.md) | Regole e generatore Hedgedoku |
| [games/boba-sort.md](games/boba-sort.md) | Regole e generatore Boba Sort |
| [games/lantern-glow.md](games/lantern-glow.md) | Regole e generatore Lantern Glow |
| [games/sushi-bar.md](games/sushi-bar.md) | Sushi Bar: ricette, clienti, difficoltà, bot di test |
| [games/fixit.md](games/fixit.md) | Fix-It House: guasti, dipendenze, attrezzi, livelli |
| [games/parade.md](games/parade.md) | Hari Parade: sfilata tipo Snake, prato, garanzie del generatore, controlli, animazioni |
| [games/ropes.md](games/ropes.md) | Hari Knots: corde, incroci, attorcigliamenti, lastre, risolutore |
| [games/pixel.md](games/pixel.md) | Pixel Mochi: disegni, risolutore di linea, unicità |
| [games/binary.md](games/binary.md) | Mochi Binary: regole takuzu, generatore, cuori |
| [games/yarn.md](games/yarn.md) | Yarn Link: fili, generatore, unicità, fragoline |
| [games/drive.md](games/drive.md) | Hari Taxi: città dall'alto, missioni taxi/cibo/pacchi, traffico e pedoni, incidenti senza violenza, curva di difficoltà, bot di test |
| [games/rally.md](games/rally.md) | Hari Rally: rally 3D in prima persona nel bosco (three.js locale), note del navigatore dalla curvatura, avversari animali, sensori/tocco, curva di difficoltà, bot di test |
| [games/fish.md](games/fish.md) | Hari Fishing: pesca 3D cel shading (three.js condiviso), sensori (gesto del lancio, inclinazione → mulinello, permesso iOS) o mouse e pulsanti, fisica della lenza, specie e album, curva di difficoltà, bot di test |
| [games/colors.md](games/colors.md) | Hari Colors: colore detto dalla voce del telefono (scelta della voce locale, fumetto di riserva), sagome, parole ed effetto Stroop, palette accessibile e simboli, curva di difficoltà |
| [games/mahjong.md](games/mahjong.md) | Hari Mahjong: 8 disposizioni a strati, regola delle tessere libere, generatore all'indietro (sempre risolvibile), rimescolo, risolutore del suggerimento, temi Classico e Siciliano, oracolo dei test |
| [themes.md](themes.md) | Temi grafici condivisi `src/themes/`: interfaccia `HH.themes`/`HH.loadTheme`, mazzi e temi regionali, cache offline, convenzioni di disegno, temi esistenti, prossimi passi |
| [cards.md](cards.md) | Giochi di carte italiani: nucleo comune `src/cards/` (partita, viste per posto, bot, tavolo, animazioni, scelta del mazzo), protocollo di rete con ospite autoritativo e anti-trucco, come aggiungere un gioco |
| [games/scopa.md](games/scopa.md) | Hari Scopa: regole, varianti (scopone scientifico e classico, re bello, napola), punti, bot, oracolo dei test |
| [games/briscola.md](games/briscola.md) | Hari Briscola: regole a 2, 3 e 4, segnali tra compagni, bot con ricerca del finale, oracolo dei test |
| [games/atlas.md](games/atlas.md) | Hari Atlas: cinque prove di geografia alternate, curva di difficoltà, mappa politica e zoom, dati (CLDR, Wikidata, Natural Earth, flag-icons) e come rigenerarli |
| [games/memory.md](games/memory.md) | Hari Memory: 49 soggetti del bosco, varianti (simili, a tema, carte che scivolano), curva di difficoltà, fragoline, bot di test |
| [games/spot.md](games/spot.md) | Hari Spot: scene città/bosco generate da seme, 8 tipi di differenze, soglie di visibilità, hitbox, curva di difficoltà, oracolo dei test |
| [games/flight.md](games/flight.md) | Hari Airlines: volo a fasi (imbarco, bagagli, cinture, cucina, servizio, rifiuti), regole, curva di difficoltà, generatore, bot di test |
| [games/sudoku.md](games/sudoku.md) | Hari Sudoku: sudoku classico 9×9, risolutore a tecniche, curva di difficoltà, semi curati, Hari che reagisce a ogni mossa |
| [games/escape.md](games/escape.md) | Hari Escape: escape room a stanze, 18 tipi di enigmi visivi, generazione all'indietro con grafo delle dipendenze, bot esploratore dei test, aiuti, curva di difficoltà |
| [games/street.md](games/street.md) | Hari Snack Street: picchiaduro a scorrimento senza violenza (si sfama), Hari e Kiki, animali con comportamenti diversi, golosoni a schema, modalità 1/2 giocatori e CPU, integrazione multigiocatore (contratto HH.mp), curva di difficoltà, bot di test |
| [games/snack.md](games/snack.md) | Hari Snack Rush: sentiero in prospettiva, merende, porte, animalone goloso, curva di difficoltà, bot di test |
| [games/life.md](games/life.md) | Hari Home: simulazione di vita isometrica senza fine (bisogni, casa da ristrutturare, attività, quartiere, età, traguardi, scala del tempo, bilanciamento) |
| [games/proposals.md](games/proposals.md) | Altri giochi di logica proposti |
| [multiplayer.md](multiplayer.md) | Gioco in due sulla rete locale senza internet: abbinamento con la melodia di Hari, QR di riserva, 4 frutti di conferma, WebRTC, sessione host-autoritativa, limiti |
- [Privacy e statistiche](privacy.md): cosa resta sul telefono, statistiche anonime facoltative con consenso
- [Avviso legale e licenze](legal.md): avviso al primo avvio, pagina "Privacy e condizioni", testi in 43 lingue, componenti di terze parti
