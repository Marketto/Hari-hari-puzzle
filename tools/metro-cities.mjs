// Hari Metro — geografia delle città: genera src/games/metro-city-<id>.js (un file piccolo per città, lazy load).
//   node tools/metro-cities.mjs            scrive i file
//   import { build } from …                usato dal test che controlla che i file siano aggiornati
// Le forme sono disegnate a mano, semplificate e riconoscibili (coste, fiumi, lagune, colline), in un riquadro di
// unità di mappa (W × H, nord in alto). Ostia invece è RICAVATA dai dati OpenStreetMap già nel repo per Hari Taxi
// (src/games/drive-map-ostia.js, ODbL): mare, Tevere e Canale dei Pescatori vengono contornati e semplificati qui,
// offline; la foce del Tevere (Fiumara Grande), fuori dall'area di Hari Taxi, è aggiunta a mano.
// Formato e significato dei campi: vedi src/games/metro-geo.js.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sea = (...p) => ({ k: 'sea', p });
const lake = (...p) => ({ k: 'lake', p });
const river = (w, ...p) => ({ k: 'river', w, p });
const canal = (w, ...p) => ({ k: 'canal', w, p });
const hill = (...p) => ({ k: 'hill', p });
const park = (...p) => ({ k: 'park', p });
const isle = (...p) => ({ p });

/* ---------- città disegnate a mano ---------- */
export const HAND = {
  // Roma: il Tevere scende da nord con le sue anse (Ponte Milvio, Prati, l'Isola Tiberina, Testaccio) verso l'EUR;
  // l'Aniene arriva da est. 1 unità ≈ 500 m.
  roma: {
    W: 40, H: 30, c: [20.5, 15],
    water: [
      river(0.8, 23.6, 0, 24.4, 3, 24.4, 5.6, 22.5, 6.4, 20, 5.6, 17.8, 6.0, 17.6, 7.6, 18.6, 9.0, 18.6, 10.6, 17.4, 11.6, 17.0, 13.0, 17.6, 14.6, 18.8, 15.6, 19.2, 16.6, 18.4, 18.2, 17.6, 19.6, 18.0, 21.4, 16.6, 23.2, 14.4, 24.8, 12.4, 27.2, 10.5, 30),
      river(0.5, 40, 8.2, 35, 8.6, 31, 7.2, 27.5, 6.6, 24.5, 5.8),
    ],
    hills: [park(12.5, 9.5, 15, 8.5, 16, 10.5, 14, 12, 12.2, 11.5), park(20.2, 9.2, 22.8, 8.8, 23, 10, 20.6, 10.4)],
    foot: [2, 2, 38, 2, 38.5, 15, 37, 28, 22, 28.5, 8, 28.5, 1.5, 22, 1.5, 8],
    d: [['Centro', 19.8, 15], ['Termini', 23, 14.4], ['Vaticano', 15.2, 13.6], ['Prati', 16.2, 11.6], ['Trastevere', 17.6, 17.6], ['Testaccio', 19.6, 19.8],
      ['Flaminio', 19.8, 8.4], ['Parioli', 21.5, 8], ['San Lorenzo', 25, 15.6], ['Pigneto', 27.4, 17.4], ['Esquilino', 23, 16.6], ['Monti', 21.2, 16.2],
      ['Aventino', 20.4, 18.6], ['Ostiense', 20, 22], ['Garbatella', 21.6, 23.2], ['EUR', 17, 27.2], ['Monteverde', 15, 19.4], ['Aurelio', 12.4, 15.4],
      ['Balduina', 14, 7.4], ['Trieste', 23.2, 10.6], ['Nomentano', 25, 12.4], ['Tiburtina', 28, 13], ['Prenestino', 30, 17.2], ['Tuscolano', 27.4, 22.4],
      ['Appio', 24.6, 21], ['Montesacro', 27, 4.6], ['Ponte Milvio', 16.6, 4.6], ['Monte Mario', 11, 8], ['Magliana', 12.4, 24.6], ['Portuense', 15.4, 22.6],
      ['Centocelle', 32.6, 18.4], ['Cinecittà', 31, 25], ['Primavalle', 9, 10.6], ['Talenti', 30.5, 5.5], ['Laurentino', 22.4, 27], ['Boccea', 7.4, 14]],
  },
  // Milano: niente fiumi grandi; i Navigli (Grande e Pavese) dalla Darsena, la Martesana a nord-est, il Lambro a est,
  // l'Idroscalo vicino a Linate. I canali si attraversano gratis. 1 unità ≈ 300 m.
  milano: {
    W: 40, H: 30, c: [20, 15],
    water: [
      canal(0.35, 0, 23.6, 5, 22.6, 10, 21.2, 14, 20, 16.4, 19.4),
      canal(0.35, 17.2, 19.6, 17.4, 23, 17.6, 26.5, 17.9, 30),
      lake(15.8, 18.9, 17.6, 18.7, 17.9, 19.6, 16.1, 19.9),
      canal(0.3, 40, 2.6, 35, 3.6, 30, 5, 27, 6.2, 25, 8.2, 24.2, 9.2),
      river(0.45, 33.2, 0, 33.8, 6, 34.6, 12, 34, 18, 35, 24, 36.4, 30),
      lake(38.4, 15.5, 40, 15.2, 40, 23, 38.8, 23.2, 38.2, 19),
    ],
    hills: [park(15.4, 10.4, 17.6, 9.6, 18.4, 11, 16.4, 12.4)],
    d: [['Duomo', 20, 15], ['Brera', 19.2, 12.2], ['Centrale', 23.6, 8.8], ['Garibaldi', 19.6, 9.4], ['Isola', 20.4, 7.2], ['Porta Venezia', 23.2, 12],
      ['Città Studi', 27.6, 13], ['Lambrate', 31, 11.4], ['Navigli', 15.4, 21.2], ['Porta Romana', 22.4, 19], ['Corvetto', 25, 23.6], ['Bocconi', 19.8, 21.6],
      ['San Siro', 8.6, 14], ['CityLife', 13.2, 12], ['Sempione', 15, 9], ['Bovisa', 15, 4.2], ['Niguarda', 21.6, 2.6], ['Loreto', 25.4, 10],
      ['Lorenteggio', 10, 18.6], ['Barona', 12.8, 25.4], ['Rogoredo', 27.4, 27.2], ['Bicocca', 25.4, 3], ['Gorla', 27.4, 5.4], ['QT8', 9.6, 9.6],
      ['Gratosoglio', 15.4, 28.4], ['Porta Genova', 14.6, 18], ['Forlanini', 31.6, 18.6], ['Gallaratese', 5, 8], ['Baggio', 3.6, 17], ['Crescenzago', 30.6, 6.6]],
  },
  // Napoli: il golfo a sud, Posillipo che chiude a ovest, Castel dell'Ovo sull'isolotto, il porto; il Vesuvio in fondo a
  // est (niente stazioni sul vulcano), le colline del Vomero e di Capodimonte. 1 unità ≈ 400 m.
  napoli: {
    W: 40, H: 26, c: [21, 14],
    water: [
      sea(0, 22.6, 4, 22.8, 7.5, 23.8, 10.5, 22.8, 12, 21.6, 13.4, 19.4, 15.4, 17.8, 18, 17, 20, 17.4, 20.2, 18.8, 21.6, 18.8, 21.6, 17.2, 22.4, 16.2, 24, 16.6, 26.5, 16.1, 28, 16.4, 30, 16.9, 34, 16.9, 37, 18.6, 40, 20.4, 40, 26, 0, 26),
    ],
    land: [isle(1.6, 24.6, 3.4, 24.2, 3.8, 25.4, 2, 25.8)],
    hills: [hill(33, 26, 34.5, 23.2, 36.5, 21.6, 38.8, 22.2, 40, 23, 40, 26), hill(13, 8.6, 15, 7.8, 15.6, 9.8, 14, 10.8, 12.8, 10.2), park(20.4, 5.4, 22.6, 4.8, 23.2, 6.6, 21, 7.2)],
    foot: [1.5, 1, 38.5, 1, 39, 19.5, 33, 23, 1, 23],
    d: [['Plebiscito', 20.6, 15.6], ['Toledo', 21, 13.4], ['Chiaia', 18.2, 15.8], ['Vomero', 17, 12], ['Mergellina', 15, 16.6], ['Posillipo', 12, 19.4],
      ['Fuorigrotta', 10, 15], ['Bagnoli', 5.6, 20.6], ['Capodimonte', 21.4, 8.4], ['Sanità', 21.2, 10.4], ['Centro Storico', 23.4, 12.6], ['Garibaldi', 26.2, 12.8],
      ['Poggioreale', 29.4, 10], ['San Giovanni', 33.6, 15.4], ['Arenella', 17.8, 9.4], ['Rione Alto', 15.6, 6.4], ['Soccavo', 7.6, 11.6], ['Secondigliano', 24, 3],
      ['Barra', 34.4, 12.4], ['Ponticelli', 37.4, 10.6], ['Scampia', 21.6, 1.8], ['Porto', 25.4, 15.2], ['Pianura', 4, 9], ['Miano', 18, 3.6], ['Agnano', 6, 16.4]],
  },
  // Torino: il Po corre a est del centro (Murazzi, Valentino, Gran Madre) con la collina dietro; la Dora da ovest, la
  // Stura a nord, il Sangone a sud. 1 unità ≈ 350 m.
  torino: {
    W: 40, H: 30, c: [18, 14],
    water: [
      river(0.8, 24.5, 30, 23.5, 26, 23.2, 22, 22.2, 19, 21, 16.8, 21.2, 14.5, 22.4, 12.6, 22, 10.5, 21.6, 8.8, 23, 6, 24.6, 3, 25.6, 0),
      river(0.45, 0, 8.5, 5, 9.2, 10, 8.4, 14, 9.4, 17.5, 9.0, 21.6, 9.0),
      river(0.4, 0, 27, 10, 27.5, 18, 28.8, 23.4, 27.6),
      river(0.45, 8, 0, 16, 2.5, 21, 3, 24.4, 3.4),
    ],
    hills: [hill(25.6, 0, 40, 0, 40, 30, 26.6, 30, 26, 22, 25.4, 14, 26.4, 6), park(19.8, 18.4, 21.8, 17.6, 22.4, 20.6, 20.6, 21)],
    foot: [1, 1, 24, 1, 26.5, 6, 25.6, 14, 26, 22, 26.5, 29, 1, 29],
    d: [['Centro', 18, 14], ['Porta Nuova', 16.4, 17.4], ['Porta Susa', 15, 13.4], ['San Salvario', 18.6, 19.4], ['Vanchiglia', 20.4, 12.4], ['Aurora', 19.4, 10.6],
      ['Borgo Po', 23.4, 15.6], ['Crocetta', 14.6, 19.4], ['Lingotto', 17.2, 25.4], ['Mirafiori', 11, 25.6], ['Santa Rita', 11.6, 21.4], ['Pozzo Strada', 8.6, 16],
      ['Cit Turin', 13.4, 12.6], ['San Donato', 13, 10.6], ['Barriera di Milano', 19.6, 6.4], ['Regio Parco', 22.4, 7.2], ['Madonna di Campagna', 13, 6],
      ['Vallette', 7, 4.4], ['Nizza Millefonti', 20.2, 23], ['Crimea', 23.8, 19.4], ['Lucento', 9.4, 7.6], ['Parella', 6.6, 12], ['Falchera', 20, 1.6],
      ['San Paolo', 11.4, 16.4], ['Vanchiglietta', 23.2, 11.4], ['Mirafiori Sud', 14, 28.4]],
  },
  // Firenze: l'Arno attraversa la città da est a ovest (Ponte Vecchio, le Cascine); colline a sud (Oltrarno, piazzale
  // Michelangelo) e a nord (Fiesole). 1 unità ≈ 250 m.
  firenze: {
    W: 40, H: 24, c: [19.6, 11],
    water: [
      river(0.75, 40, 11.5, 34, 12, 28, 14, 24.5, 14.6, 21.5, 13.4, 19.1, 12.3, 16.5, 11.3, 12, 9.5, 7, 7.8, 3, 5.6, 0, 4.5),
      canal(0.3, 15, 0, 14.6, 4, 12.6, 7.4, 10.4, 8.8),
    ],
    hills: [hill(0, 24, 0, 17, 8, 19.6, 18, 21, 28, 20, 40, 18.6, 40, 24), hill(26, 0, 40, 0, 40, 6.6, 34, 4.6, 28, 3.4), park(15.8, 14.6, 18.4, 14.2, 18.6, 16.4, 16.2, 16.8)],
    foot: [1, 1, 30, 1.2, 38.6, 7, 39, 10, 39, 17, 28, 19, 18, 20, 8, 18.4, 1, 13],
    d: [['Duomo', 20, 10], ['Santa Maria Novella', 16.6, 9], ['San Lorenzo', 18.6, 8.2], ['Santa Croce', 22.6, 11.6], ['Oltrarno', 18.6, 14.2], ['Santo Spirito', 16.6, 13.4],
      ['San Niccolò', 22.6, 16], ['Campo di Marte', 27, 7.4], ['Rifredi', 13, 4], ['Novoli', 9, 5], ['Isolotto', 8, 12], ['Gavinana', 27.6, 16.6],
      ['Le Cure', 23, 5], ['Fortezza', 17.4, 6.4], ['Porta Romana', 15, 17.4], ['Careggi', 17.4, 1.8], ['Coverciano', 31.4, 7.6], ['Bellariva', 30.6, 12.6],
      ['Cascine', 10, 8.2], ['Legnaia', 11, 14.2], ['Galluzzo', 13, 19.2], ['Sant\'Ambrogio', 24, 10.2], ['Peretola', 3.6, 2.4], ['Rovezzano', 36.4, 9.2], ['Ponte a Greve', 4.4, 10.4]],
  },
  // Venezia: la laguna ovunque; il centro storico a forma di pesce col Canal Grande a S rovesciata, la Giudecca a sud,
  // San Giorgio, il Lido lungo e sottile a sud-est, Murano e San Michele a nord, Mestre e Marghera in terraferma.
  // Difficile: quasi ogni collegamento è un ponte. 1 unità ≈ 250 m.
  venezia: {
    W: 40, H: 32, c: [20, 18],
    water: [
      { k: 'lagoon', p: [0, 0, 40, 0, 40, 32, 0, 32] },
      river(0.55, 12.4, 16.8, 15.4, 15.0, 17.8, 15.4, 20.4, 16.6, 21.0, 17.2, 19.8, 18.2, 17.6, 18.6, 18.2, 19.6, 20.2, 20.0, 22.4, 20.6),
    ],
    land: [
      isle(10.4, 17.2, 11.6, 16.2, 14, 14.4, 16.2, 13.2, 19, 13.2, 22.4, 13.6, 23.6, 14.8, 25.6, 16, 27.4, 17, 29.2, 18.6, 31.2, 21.4, 29.6, 22.2, 27, 21, 25.4, 20.2, 22.2, 20.2, 20.4, 21.4, 17.8, 21.8, 15.2, 21, 13.8, 20.4, 12.6, 19.2, 11, 18.4),
      isle(12.6, 22.6, 16.4, 22.4, 21.8, 22.4, 22.2, 23.4, 17, 23.8, 13, 23.8),
      isle(22.8, 21.8, 24.4, 21.6, 24.6, 22.8, 23, 23),
      isle(35.2, 21.2, 37.8, 22.4, 33, 32, 29.6, 32),
      isle(24.2, 7.4, 28.4, 6.6, 29.4, 9.2, 27.4, 10.4, 25, 10.2),
      isle(24, 12.2, 25.6, 12.2, 25.6, 13.6, 24, 13.6),
      isle(0, 0, 9.6, 0, 7.6, 2.2, 4.4, 4.4, 2.6, 7.6, 1.8, 12, 1.2, 15, 0, 15.4),
      isle(32.4, 6.2, 34.8, 5.4, 35.6, 7, 33.4, 8),
    ],
    deco: [{ k: 'bridge', w: 0.35, p: [2.2, 9.2, 6, 12.6, 10.6, 16.6] }],
    hills: [],
    d: [['Santa Lucia', 13, 16], ['Piazzale Roma', 11.4, 17.6], ['Cannaregio', 17.2, 14.2], ['Rialto', 21.4, 16], ['San Marco', 22.6, 19], ['Castello', 26.4, 18.2],
      ['Arsenale', 27.8, 19.6], ['Dorsoduro', 16.4, 20.2], ['San Polo', 18.8, 17.2], ['Santa Croce', 14.6, 18.2], ['Giudecca', 17, 23.1], ['Sant\'Elena', 29.8, 21.2],
      ['Lido', 34.4, 24.6], ['Murano', 26.6, 8.6], ['Mestre', 3.6, 2.2], ['Marghera', 1.2, 11], ['Fondamente Nove', 23, 14.8], ['San Giorgio', 23.7, 22.3],
      ['Malamocco', 31.2, 30], ['San Michele', 24.8, 12.9], ['Ghetto', 15.2, 14.6], ['Burano', 34, 6.6], ['San Nicolò', 35.6, 22.8], ['Tronchetto', 10.8, 16.8]],
  },
  // Bologna: nessun fiume grande in centro (il Reno a ovest, il Savena a est, il Navile verso nord); le colline a sud
  // (San Luca) chiudono la città. 1 unità ≈ 300 m.
  bologna: {
    W: 40, H: 30, c: [20, 14.6],
    water: [
      river(0.55, 6, 30, 3, 24, 2, 21, 2.6, 14, 2.6, 7, 4, 0),
      canal(0.3, 19.6, 11, 18.6, 6, 17, 0),
      river(0.4, 31, 30, 30, 22, 31, 14, 32, 6, 31, 0),
    ],
    hills: [hill(0, 30, 0, 23.4, 8, 21, 14, 21, 20, 22.4, 24, 21.4, 30, 21, 40, 19.4, 40, 30)],
    d: [['Piazza Maggiore', 20, 15], ['Stazione', 19.4, 10.2], ['Bolognina', 19, 7], ['Università', 22.4, 13], ['Santo Stefano', 21.8, 16.6], ['Saragozza', 16.4, 16.8],
      ['San Felice', 16.2, 13.4], ['Mazzini', 25.6, 17.6], ['San Donato', 26, 10], ['San Vitale', 25.2, 13.8], ['Murri', 23.8, 19.6], ['Costa', 13.6, 18.4],
      ['Borgo Panigale', 5.4, 8], ['Navile', 16, 4], ['Corticella', 19.4, 1.8], ['Fiera', 24.6, 7.8], ['Casteldebole', 6, 15], ['Barca', 9.4, 17.6],
      ['Santa Viola', 10, 13], ['San Ruffillo', 27.4, 20.6], ['Pilastro', 33.6, 7], ['Lame', 14.6, 9.4], ['Bertalia', 12.6, 6], ['Croce del Biacco', 34.6, 11.6],
      ['Savena', 33.4, 17.4], ['Roveri', 37.4, 13.4]],
  },
  // Genova: striscia lunga tra il mare e i monti; il porto con la Lanterna, l'aeroporto sul mare a ovest, le valli del
  // Polcevera e del Bisagno che salgono verso nord, Boccadasse e Nervi a est. 1 unità ≈ 400 m.
  genova: {
    W: 40, H: 22, c: [17.5, 12],
    water: [
      sea(0, 12.4, 6.5, 12.4, 7.2, 11, 9, 11.2, 11, 13.6, 13, 14.6, 15, 13.4, 17, 13.3, 18.5, 14.6, 20, 15.6, 22, 16.4, 24.5, 17.4, 26.5, 18.1, 28.9, 17.6, 32.8, 18.4, 36, 19.4, 40, 20.9, 40, 22, 0, 22),
      river(0.5, 9.4, 11.4, 9.6, 8, 9.2, 4, 8.5, 0),
      river(0.45, 21.6, 16.2, 21.3, 13, 22, 9, 23.5, 5, 24.5, 0),
    ],
    hills: [
      hill(0, 0, 7.6, 0, 7.4, 3, 6.4, 6.4, 3, 5.2, 0, 4.8),
      hill(11, 0, 21.2, 0, 20, 6.4, 18, 9.6, 15, 9.4, 13, 8.8, 11, 5.6),
      hill(25.6, 0, 40, 0, 40, 15.8, 35, 15, 30, 13.6, 27, 12.6, 25, 8.6),
    ],
    d: [['Porto Antico', 16.4, 12.4], ['De Ferrari', 18.8, 12.6], ['Brignole', 20.8, 11.8], ['Castelletto', 17.2, 10.6], ['Principe', 15, 11.4], ['Sampierdarena', 11.6, 12.2],
      ['Cornigliano', 7.8, 9.8], ['Sestri Ponente', 2, 7.6], ['Rivarolo', 10.4, 6], ['Bolzaneto', 9.6, 2], ['Marassi', 22.8, 9.6], ['Staglieno', 23.6, 5.4],
      ['Foce', 21.2, 15], ['Albaro', 24.4, 15.4], ['Boccadasse', 26.6, 17], ['Sturla', 29, 16.2], ['Quarto', 32.6, 17.2], ['Nervi', 38.4, 19.2],
      ['Quinto', 35.4, 18], ['Lanterna', 13, 13.2], ['Carignano', 19.4, 14.2], ['San Fruttuoso', 23.8, 12.6], ['Certosa', 10.6, 9], ['Molassana', 24.4, 1.6]],
  },
  // Palermo: il mare a est con il porto e la Cala, il Monte Pellegrino a nord, la Conca d'Oro e le montagne di
  // Monreale a sud-ovest, il fiume Oreto. 1 unità ≈ 300 m.
  palermo: {
    W: 40, H: 36, c: [19.5, 19],
    water: [
      sea(23, 0, 40, 0, 40, 32.8, 37.1, 31.7, 32.9, 29.2, 28.6, 26.6, 25.1, 23.7, 24.3, 20.8, 23.2, 19.4, 22.3, 18.4, 21.8, 17, 23.4, 15.5, 22.9, 12.8, 22, 9, 22, 7.3, 22.9, 5.5),
      river(0.4, 15, 36, 17.4, 31, 21.4, 27, 25.1, 23.8),
    ],
    hills: [
      hill(14.6, 0, 22.8, 0, 22.4, 4, 21.6, 6.6, 19.4, 8.6, 16.4, 8, 14.6, 4),
      hill(0, 18, 3.6, 20, 5.4, 24, 6.4, 30, 9, 36, 0, 36),
      hill(0, 0, 6, 0, 4.6, 3, 2, 5.6, 0, 6),
      park(10.4, 9.8, 13.4, 9.4, 13.8, 11.6, 10.8, 12),
    ],
    d: [['Quattro Canti', 20.4, 19.7], ['Kalsa', 22.6, 21.4], ['Politeama', 19.4, 15.4], ['Libertà', 17.4, 12.4], ['Stazione Centrale', 21.4, 24], ['La Cala', 21.2, 17.4],
      ['Zisa', 14.2, 17.4], ['Noce', 13.4, 14.2], ['Cuba', 15, 21.6], ['Brancaccio', 26, 28.6], ['Oreto', 20.6, 28.4], ['Borgo Nuovo', 5.4, 13.6],
      ['Uditore', 9.6, 15], ['Resuttana', 14.2, 9.6], ['San Lorenzo', 9.6, 7.4], ['Arenella', 21, 9.8], ['Bandita', 31.4, 27.4], ['Settecannoli', 28.4, 24.8],
      ['Altarello', 10.6, 22], ['Villagrazia', 15, 31], ['Falsomiele', 19.4, 33], ['Borgo Vecchio', 21, 13.6], ['Mondello', 9, 2.6], ['Boccadifalco', 6.4, 19.4],
      ['Sperone', 24.6, 25.4], ['Malaspina', 15.6, 14.4]],
  },
  // Parigi: la Senna entra da sud-est (Bercy), passa davanti a Notre-Dame e al Louvre, gira sotto la Tour Eiffel ed
  // esce a sud-ovest; il canale Saint-Martin e il bacino della Villette a nord-est. 1 unità ≈ 300 m.
  parigi: {
    W: 40, H: 33, c: [23, 17.6],
    water: [
      river(0.65, 40, 32.4, 38.8, 31.3, 35, 28.4, 31.5, 25.8, 28.1, 22.4, 25.7, 19.9, 24, 19.1, 22, 17.7, 21.1, 17.3, 17, 15.1, 12.6, 15.1, 10.4, 16.2, 9, 18.4, 6.3, 21.3, 5.6, 23.9, 2.4, 27.6, 0, 28.6),
      canal(0.3, 28.6, 20.6, 28.4, 14, 28.8, 9, 29.6, 6.2),
      canal(0.45, 29.6, 6.2, 31.4, 4.4),
      canal(0.3, 31.4, 4.4, 35, 2.6, 40, 1),
    ],
    hills: [park(0, 9, 3.4, 9.6, 4.8, 15, 3.6, 19, 0, 19.6), park(36.6, 24.6, 40, 24, 40, 30, 37.6, 29.6), park(14.2, 16.6, 16.2, 16.6, 16.6, 19.6, 14.6, 20)],
    d: [['Châtelet', 23.6, 16.4], ['Louvre', 21, 16.2], ['Opéra', 19.4, 12.6], ['Montmartre', 21.6, 6.6], ['Pigalle', 20.8, 8.8], ['Gare du Nord', 24.4, 9],
      ['République', 27, 13], ['Bastille', 28.8, 18.4], ['Marais', 25.6, 15.6], ['Belleville', 31, 12], ['Nation', 35.4, 21], ['Bercy', 31, 27.6],
      ['Montparnasse', 17.6, 25], ['Quartier Latin', 23.6, 21.8], ['Place d\'Italie', 25.6, 27.4], ['Invalides', 15.4, 21.4], ['Tour Eiffel', 11, 18.4], ['Trocadéro', 10.4, 14.2],
      ['Étoile', 11, 10.6], ['Batignolles', 15.4, 6.6], ['Passy', 7, 16], ['Auteuil', 4.6, 22.2], ['Vaugirard', 12.6, 24.4], ['Montsouris', 20.2, 30.2],
      ['La Villette', 31, 3], ['Ménilmontant', 32, 15.6], ['Saint-Lazare', 17.6, 10.4], ['Gare de Lyon', 29.4, 23.4], ['Bibliothèque', 32.4, 29.6], ['Saint-Ouen', 22, 1.6],
      ['Saint-Germain', 19.6, 19.6], ['Pantin', 37, 6.6]],
  },
  // Londra: il Tamigi fa curve larghe da ovest a est (Battersea, Westminster, la City, Tower Bridge) fino al grande
  // anello dell'Isle of Dogs e a Greenwich; il fiume Lea a est. 1 unità ≈ 430 m.
  londra: {
    W: 40, H: 24, c: [22, 9.6],
    water: [
      river(0.75, 0, 15.6, 3.1, 14.7, 4.8, 17, 5.4, 19.6, 7.6, 20.4, 10, 20.6, 12, 16.7, 15.4, 15.7, 18.9, 14.7, 19.4, 13.1, 19.5, 11.3, 20.5, 9.5, 22.5, 9.3, 24.9, 9.8, 26.9, 10.2, 29.2, 10.3, 30.8, 11.1, 33.1, 9.5, 34.1, 11.6, 34.3, 14.2, 36.9, 15.7, 38.5, 13.6, 39.2, 10.3, 40, 9),
      river(0.35, 35.4, 0, 36.2, 3.4, 37.4, 6, 38.8, 9.6),
      canal(0.25, 12.4, 5.4, 16, 3.2, 19.4, 3, 23, 2.6, 27, 3.8, 30, 5.6, 32.6, 9),
    ],
    hills: [park(13.6, 6.6, 17.2, 6.4, 17.4, 8.4, 13.4, 8.8), park(15.4, 0, 18.6, 0, 18.4, 1.8, 15.6, 2), park(36.2, 17.6, 39, 17.8, 38.8, 20.4, 36, 20)],
    d: [['Westminster', 18.4, 11.6], ['Covent Garden', 20.4, 8], ['Soho', 18.8, 7.2], ['King\'s Cross', 20.8, 3.8], ['Camden', 17.6, 1.4], ['Islington', 23.4, 2],
      ['Shoreditch', 26.6, 5.4], ['City', 25, 8], ['Whitechapel', 29.6, 7.2], ['Canary Wharf', 36.2, 12.4], ['Greenwich', 37, 17], ['Southwark', 23.6, 11.6],
      ['Waterloo', 21.4, 11.4], ['Elephant & Castle', 22.6, 13.6], ['Brixton', 20.2, 20], ['Clapham', 16, 20.6], ['Battersea', 14.2, 18], ['Chelsea', 14.2, 14.6],
      ['Kensington', 11, 10.4], ['Notting Hill', 9.4, 7.4], ['Paddington', 12.8, 5.8], ['Marylebone', 15.4, 4.8], ['Hammersmith', 3.4, 12.6], ['Fulham', 7, 17.2],
      ['Bermondsey', 28.6, 13], ['Peckham', 27, 19.2], ['Deptford', 33.4, 16.6], ['Mile End', 32.8, 6.2], ['Hackney', 29, 1.6], ['Stratford', 38.8, 3.4],
      ['Shepherd\'s Bush', 5.8, 9.4], ['Victoria', 17.4, 13], ['Mayfair', 16.6, 9.6], ['Vauxhall', 19.6, 16.4]],
  },
  // Berlino: la Sprea arriva da sud-est (Treptow), passa davanti all'Isola dei Musei e al Reichstag e va verso
  // Charlottenburg; il Landwehrkanal a sud; il Tiergarten e il campo di Tempelhof senza stazioni. 1 unità ≈ 400 m.
  berlino: {
    W: 40, H: 27, c: [22, 11.8],
    water: [
      river(0.65, 40, 24.6, 37.4, 21, 35, 19.1, 30.8, 15.8, 26.3, 12.8, 23.3, 11.2, 21.3, 10.6, 19.2, 10.6, 17.8, 10.4, 15, 11.7, 11.7, 9.5, 6.7, 9.5, 0, 8.2),
      canal(0.3, 30.6, 16, 27, 16.8, 23.3, 17.2, 18.3, 15.5, 13.3, 14.2, 9.2, 10.9),
      lake(10.8, 4.8, 12.6, 4.6, 12.8, 6.2, 11, 6.4),
      river(0.3, 23.2, 27, 21, 24.4, 16, 26),
    ],
    hills: [park(13.3, 11.9, 18.3, 11.6, 18.4, 13.6, 13.3, 13.8), park(23.3, 21.8, 26.7, 21.8, 26.7, 24.5, 23.3, 24.5), park(0, 11, 3.2, 11.4, 3.4, 16, 0, 16.4), park(30.4, 20.6, 33.6, 20.4, 33.6, 22.8, 30.6, 23)],
    d: [['Alexanderplatz', 24.8, 10.2], ['Mitte', 22.2, 9], ['Brandenburger Tor', 19, 12.4], ['Potsdamer Platz', 18.8, 14.6], ['Kreuzberg', 25.6, 18.4], ['Friedrichshain', 29, 12.4],
      ['Prenzlauer Berg', 25.4, 6], ['Wedding', 18.6, 4.6], ['Moabit', 14.4, 8.6], ['Charlottenburg', 7.6, 12.4], ['Schöneberg', 17, 19], ['Neukölln', 28.6, 21.4],
      ['Treptow', 34.6, 17.4], ['Lichtenberg', 35.6, 10.4], ['Pankow', 25, 1.6], ['Wilmersdorf', 10, 18], ['Tempelhof', 21.6, 24.6], ['Westend', 3.6, 9.4],
      ['Zoo', 12.4, 15.4], ['Hauptbahnhof', 17.6, 9.2], ['Ostkreuz', 34, 14], ['Weißensee', 31, 4], ['Steglitz', 10.4, 24.6], ['Friedenau', 14.4, 22.4],
      ['Gesundbrunnen', 21.8, 3.4], ['Rummelsburg', 37.4, 15.6], ['Britz', 27.6, 25.6], ['Spandauer Damm', 4, 6]],
  },
  // Madrid: il piccolo Manzanares a ovest e a sud; la Casa de Campo (enorme) e il Retiro senza stazioni. 1 unità ≈ 300 m.
  madrid: {
    W: 40, H: 36, c: [21, 17],
    water: [
      river(0.4, 3, 0, 5.5, 3.7, 9, 8, 12, 12, 14, 15.5, 15.1, 18.7, 16.9, 24.7, 19.5, 26.8, 22.3, 27.3, 24.3, 29.9, 27.5, 33.5, 30, 36),
      lake(7.6, 17.4, 9.2, 17, 9.6, 18.4, 8, 18.8),
    ],
    hills: [park(0, 11, 10, 10, 12.8, 13, 14, 17, 15.2, 22.6, 12, 26.4, 5, 26, 0, 24), park(24.5, 16.9, 27.6, 16.9, 27.8, 21, 24.4, 21), park(13.4, 12.4, 15.6, 12, 16.2, 14.4, 14.4, 15),
      park(9, 3, 13, 2.4, 14, 5.6, 10.4, 7)],
    d: [['Sol', 20.4, 18], ['Gran Vía', 20.6, 16], ['Malasaña', 20.2, 13.8], ['Chueca', 22, 14.6], ['Lavapiés', 21.2, 21.4], ['Atocha', 23.8, 22.6],
      ['Retiro', 28.8, 18.6], ['Salamanca', 27, 13.4], ['Chamberí', 21.4, 10.4], ['Moncloa', 16.6, 10.6], ['Argüelles', 17.6, 12.8], ['Palacio Real', 17.4, 18],
      ['La Latina', 19, 20.8], ['Tetuán', 21.8, 4.4], ['Chamartín', 26.4, 3.4], ['Cuatro Caminos', 20.6, 7], ['Nuevos Ministerios', 24.6, 7.8], ['Prosperidad', 28.6, 7.4],
      ['Ventas', 31.4, 13], ['Moratalaz', 34.6, 22], ['Vallecas', 30.4, 28], ['Usera', 21, 30.2], ['Carabanchel', 13, 29.4], ['Arganzuela', 22.4, 25],
      ['Legazpi', 23.4, 27.8], ['Ciudad Universitaria', 13.6, 7.8], ['Plaza de Castilla', 24.4, 1.6], ['Pacífico', 27.4, 23.4], ['Bernabéu', 24.4, 5.4], ['Aluche', 7, 28.6],
      ['Ciudad Lineal', 33.4, 9.4], ['Delicias', 24.6, 24.8]],
  },
  // Barcellona: la costa in diagonale (porto, Barceloneta, Port Olímpic, Fòrum), Montjuïc sul mare, la collina di
  // Collserola (Tibidabo) a nord-ovest, il Besòs a nord-est. 1 unità ≈ 290 m.
  barcellona: {
    W: 40, H: 38, c: [24, 23.4],
    water: [
      sea(14, 38, 20, 36, 22.5, 33.5, 24.2, 30.6, 25.2, 28.4, 27, 29, 28.6, 29.6, 29.8, 27, 31.4, 24.4, 34.3, 21.7, 35.7, 20.2, 37.7, 17.1, 39.4, 15.2, 40, 13, 40, 38),
      river(0.5, 31, 0, 34, 3.5, 37.5, 7, 40, 10.8),
    ],
    hills: [hill(16.5, 31, 19.5, 29.5, 22.5, 30.5, 23, 33, 20.5, 35, 17, 34), hill(0, 0, 18, 0, 14, 4, 10, 8.5, 6, 12.5, 2, 16, 0, 17), park(26.4, 25, 28.4, 25, 28.4, 26.6, 26.4, 26.6),
      park(23.4, 12.4, 25.6, 12, 25.8, 13.8, 23.6, 14.2)],
    d: [['Plaça Catalunya', 23, 24], ['Rambla', 23.8, 26.6], ['El Born', 26.2, 26.8], ['Barceloneta', 28.2, 28], ['Raval', 22.4, 27.2], ['Eixample', 20.4, 21],
      ['Passeig de Gràcia', 22.6, 20.6], ['Sagrada Família', 28, 18.6], ['Gràcia', 21.4, 15], ['Sants', 14.6, 25.6], ['Poble-sec', 21.4, 29.4], ['Poblenou', 33, 20.4],
      ['Glòries', 30.6, 21], ['Clot', 32, 17.4], ['Sant Andreu', 31.6, 7.4], ['Horta', 24.6, 8], ['Sarrià', 12.6, 15], ['Les Corts', 11.4, 21],
      ['Camp Nou', 9.4, 23.4], ['Hostafrancs', 16.6, 27.6], ['Vila Olímpica', 31, 23.6], ['Nou Barris', 27.6, 5], ['Guinardó', 27, 12.6], ['Diagonal Mar', 37, 15.6],
      ['Sant Martí', 34.4, 13], ['Zona Franca', 14.4, 34], ['Pedralbes', 8.4, 18.4], ['Vallcarca', 19.4, 10.4], ['Gòtic', 25, 25.6]],
  },
  // Amsterdam: l'IJ larghissimo davanti alla stazione Centraal (Noord dall'altra parte), l'anello dei canali a mezzaluna
  // (gratis da attraversare), l'Amstel da sud. 1 unità ≈ 255 m.
  amsterdam: {
    W: 40, H: 35, c: [21, 16],
    water: [
      river(1.8, 0, 3.9, 5, 5.6, 10.7, 7.9, 16, 10.2, 21.3, 11.4, 25.4, 12, 29.3, 12.6, 34.7, 13.8, 40, 13.8),
      river(0.55, 24, 35, 23.6, 30, 22.6, 24, 22.1, 19.7, 20.6, 17.6, 19.7, 16.9),
      canal(0.3, 17.2, 12.6, 16.4, 14.6, 17, 16.8, 19, 18, 21.6, 17.8, 23.8, 16.4, 24.8, 14.2, 24.8, 12.4),
      canal(0.3, 15.4, 12, 14.4, 15, 15.4, 18.2, 18.4, 19.8, 22, 19.6, 25.2, 17.6, 26.6, 14.4, 26.6, 12.4),
      canal(0.35, 12.8, 10.4, 11.8, 14.6, 12.8, 19, 16.4, 22, 22, 22.2, 26.4, 20.6, 28.8, 16.8, 29.4, 13),
      canal(0.3, 0, 26, 6, 25.4, 12, 26.6, 18, 26.2, 23.6, 25.8, 30, 26.4, 40, 26),
    ],
    hills: [park(10.7, 19.6, 16, 19.9, 16, 21.6, 10.7, 21.4), park(29.6, 20.4, 32.4, 20.2, 32.6, 22.4, 29.8, 22.6), park(0, 30, 5, 29.6, 5.6, 35, 0, 35)],
    d: [['Dam', 19.8, 14.6], ['Centraal', 21.2, 13.2], ['Jordaan', 16.2, 13.8], ['De Pijp', 21.4, 23.6], ['Oud-West', 13.4, 17], ['Museumplein', 17.4, 21.6],
      ['Leidseplein', 16.6, 18.8], ['Rembrandtplein', 20.6, 16.4], ['Plantage', 25.6, 16], ['Oost', 29.4, 19], ['Indische Buurt', 31.6, 16.6], ['Zeeburg', 34.4, 16],
      ['Noord', 22, 6], ['Buiksloterham', 18.4, 8], ['Nieuwendam', 30, 7], ['Westerpark', 14, 10.6], ['Bos en Lommer', 8.6, 13], ['Slotervaart', 4.4, 22],
      ['Zuid', 17, 28.6], ['Rivierenbuurt', 21, 28.6], ['Watergraafsmeer', 30, 24], ['Overhoeks', 20.2, 9.4], ['Sloterdijk', 4.4, 9.2], ['Oostelijk Havengebied', 30.6, 15],
      ['Buitenveldert', 17.4, 33], ['Oud-Zuid', 12.4, 24], ['Amstelveen', 25.4, 32.4], ['Weesperzijde', 24.6, 21]],
  },
  // Vienna: il Danubio largo con la Donauinsel e la Neue Donau a nord-est, il Donaukanal più vicino al centro, il
  // Prater tra i due; il Wienerwald (colline) a ovest. 1 unità ≈ 390 m.
  vienna: {
    W: 40, H: 31, c: [19.6, 14.6],
    water: [
      river(2.4, 16.4, 0, 18.8, 2.6, 21.9, 4.6, 26.7, 9.4, 30.5, 14.5, 36.2, 21.6, 40, 25.8),
      river(0.45, 17.6, 1.6, 18.5, 6, 18.5, 9.9, 20.6, 13.5, 24.8, 18.3, 29, 21, 33.6, 22.4),
      canal(0.25, 0, 19.4, 8, 18, 14, 17.2, 18, 16.4, 21.4, 15.2),
    ],
    deco: [{ k: 'isle', w: 0.5, p: [17.2, 0.2, 19.4, 2.4, 22.4, 4.2, 27.2, 9, 31, 14.1, 36.6, 21.2, 40, 25] }],
    hills: [hill(0, 0, 13, 0, 9.4, 5, 5.4, 10, 2.4, 16, 0, 17.2), park(25, 13.4, 29, 12.6, 32.2, 17.6, 31, 20, 26.6, 18.6), park(6.4, 20.4, 9, 20.2, 9.2, 22.6, 6.4, 22.8),
      park(23.4, 19.6, 25, 19.4, 25.4, 21.2, 23.6, 21.4)],
    d: [['Stephansplatz', 19.6, 14.4], ['Karlsplatz', 18.8, 16.8], ['Westbahnhof', 13.6, 17.6], ['Hauptbahnhof', 20.4, 21], ['Schönbrunn', 8, 19.4], ['Ottakring', 8, 12.6],
      ['Hernals', 10.6, 10], ['Währing', 12.6, 7.4], ['Döbling', 14.6, 3.6], ['Alsergrund', 16, 11], ['Josefstadt', 15, 14], ['Mariahilf', 15.6, 16.6],
      ['Favoriten', 20, 25], ['Landstraße', 23, 17], ['Leopoldstadt', 22.6, 11.6], ['Brigittenau', 20, 7.4], ['Floridsdorf', 25.2, 2.4], ['Donaustadt', 32, 6.6],
      ['Kagran', 30.6, 3.4], ['Simmering', 28, 24], ['Meidling', 11.6, 22], ['Hietzing', 4.6, 22.4], ['Praterstern', 23.8, 12], ['Donau City', 30.4, 9.4],
      ['Erdberg', 26, 20.6], ['Rudolfsheim', 10, 16.6], ['Liesing', 10.4, 28.6], ['Stadlau', 35.6, 12.4], ['Aspern', 38.4, 9], ['Oberlaa', 25, 28.6]],
  },
  // Lisbona: l'estuario del Tago a sud e a est (Mar da Palha), la città sulle colline della riva nord (Baixa, Alfama,
  // Bairro Alto), Belém a ovest, il parco forestale di Monsanto. 1 unità ≈ 310 m.
  lisbona: {
    W: 40, H: 35, c: [23.6, 25],
    water: [
      sea(0, 35, 0, 34.6, 4, 34.8, 6.7, 34.4, 10, 32.5, 14.1, 30.9, 20, 29.8, 25.1, 29.3, 28.8, 27.3, 32.5, 23.1, 35.2, 16, 36.5, 8.9, 37.3, 0, 40, 0, 40, 35),
      canal(0.25, 4, 15, 8, 20, 11, 26, 14.2, 30.8),
    ],
    deco: [{ k: 'bridge', w: 0.4, p: [14.4, 30.2, 16.2, 35] }],
    hills: [park(6, 15, 12, 13, 16, 16.5, 15.5, 23, 11, 25.5, 6.5, 23), park(26.4, 25.2, 27.6, 24.8, 28, 25.8, 26.8, 26.2), park(20, 17.6, 21.6, 17.2, 22, 19.4, 20.4, 19.6)],
    d: [['Baixa', 24.6, 27.4], ['Alfama', 27.6, 26], ['Bairro Alto', 22, 26.4], ['Belém', 6.4, 32.4], ['Alcântara', 14.6, 29], ['Estrela', 19, 27],
      ['Campo de Ourique', 17.4, 24.6], ['Marquês de Pombal', 21.8, 21.2], ['Saldanha', 24, 18.4], ['Avenidas Novas', 23.6, 15.6], ['Alvalade', 25.6, 10.6], ['Campo Grande', 22.6, 8.6],
      ['Lumiar', 19, 4.6], ['Benfica', 10.6, 10], ['Areeiro', 27.4, 14.6], ['Arroios', 25.8, 20.6], ['Graça', 27.2, 23.2], ['Penha de França', 29.6, 20.4],
      ['Olivais', 32.4, 8.6], ['Oriente', 34.6, 6.4], ['Marvila', 32, 17], ['Chelas', 30.4, 14.6], ['Santa Apolónia', 28.6, 25.6], ['Cais do Sodré', 22.8, 28.6],
      ['Campolide', 18.4, 19.6], ['Sete Rios', 17.2, 15.8], ['Restelo', 5, 30], ['Ajuda', 9.6, 28.6], ['Carnide', 13.4, 4], ['Telheiras', 16.8, 6.6], ['Xabregas', 31.4, 22.2]],
  },
  // Praga: la Moldava sale da sud (Vyšehrad), passa sotto il Ponte Carlo tra Città Vecchia e Malá Strana, poi fa la
  // grande ansa di Holešovice e va a nord-ovest; il castello e Petřín sulla collina a ovest. 1 unità ≈ 360 m.
  praga: {
    W: 40, H: 34, c: [18.4, 14],
    water: [
      river(0.65, 14, 34, 14, 29.5, 17, 23.3, 17.6, 20.5, 16.6, 17.1, 16.4, 15.2, 16.3, 13.5, 16.8, 12.4, 17.6, 11.5, 19.6, 10.9, 21.4, 10.3, 24, 9.8, 25.4, 8.4, 23.6, 6.6, 20.4, 5.6, 16, 4, 13, 3.1, 10, 0),
      river(0.3, 0, 30.4, 6, 28, 11, 27.4, 14.2, 26.8),
    ],
    hills: [park(12.6, 12.2, 15, 12, 15.2, 16.2, 12.8, 16.4), park(18, 6.4, 22, 6.4, 22, 7.8, 18.2, 8), park(0, 9, 4, 8.4, 4.4, 12.4, 0, 13), park(19.8, 3.2, 23.4, 2.8, 23.2, 4.4, 20, 4.6)],
    d: [['Staroměstské náměstí', 18.6, 13.2], ['Václavské náměstí', 19.8, 15.6], ['Malá Strana', 14.8, 11.4], ['Hradčany', 12.6, 10.2], ['Nové Město', 18.6, 17.4], ['Vinohrady', 22.6, 17.6],
      ['Žižkov', 24.4, 13.6], ['Karlín', 22.6, 11.8], ['Holešovice', 21.4, 8.6], ['Letná', 17.6, 9.6], ['Dejvice', 11, 7.6], ['Smíchov', 14.4, 19.6],
      ['Vyšehrad', 19, 21.4], ['Nusle', 21, 22.2], ['Pankrác', 21.6, 26], ['Libeň', 27, 6.4], ['Vysočany', 31, 8], ['Strašnice', 29.6, 19],
      ['Vršovice', 24, 21], ['Břevnov', 7, 13.6], ['Anděl', 14.4, 17.4], ['Troja', 18.6, 2], ['Kobylisy', 24.6, 1.6], ['Florenc', 21.2, 12.8],
      ['Podolí', 18.8, 24.8], ['Barrandov', 11, 29.6], ['Michle', 24, 24.6], ['Jinonice', 8.6, 22], ['Bubeneč', 15.4, 6.6], ['Hostivař', 35, 23.4]],
  },
  // Atene: il golfo Saronico a sud-ovest (Pireo, Falero), l'Acropoli e il Licabetto in centro, l'Imetto a est e il
  // Cefiso incanalato a ovest. 1 unità ≈ 330 m.
  atene: {
    W: 40, H: 33, c: [23, 15],
    water: [
      sea(0, 25.6, 2, 26, 5, 27.4, 7.5, 28.3, 11.3, 30, 14.5, 31.5, 16.6, 33, 0, 33),
      river(0.4, 5, 0, 7, 8, 8.5, 16, 9.5, 24, 10.6, 29.6),
    ],
    hills: [hill(19.6, 15.8, 22, 15.2, 22.8, 16.4, 21.4, 17.6, 19.4, 18), hill(25, 11.6, 26.6, 11.6, 26.6, 13, 25, 13.2), hill(34, 33, 33, 25, 35, 17, 37, 10, 40, 6, 40, 33),
      hill(17.6, 17.8, 19.2, 17.6, 19.6, 19.2, 18, 19.6), park(23.4, 15.4, 25, 15.2, 25.2, 16.6, 23.6, 16.8), hill(26.4, 4, 28.6, 3.6, 29, 5.6, 26.8, 6)],
    d: [['Syntagma', 23.6, 14.4], ['Plaka', 22.6, 15.4], ['Monastiraki', 21, 14.4], ['Omonia', 21.8, 12.2], ['Exarchia', 23.4, 11], ['Kolonaki', 25, 14.2],
      ['Pangrati', 26.2, 17.6], ['Koukaki', 21.4, 19], ['Kypseli', 24, 8.4], ['Patisia', 23, 4.6], ['Ambelokipi', 28.6, 11], ['Zografou', 30.6, 15],
      ['Kaisariani', 29.6, 18.6], ['Neos Kosmos', 22.4, 21.6], ['Kallithea', 16.4, 23], ['Petralona', 17.4, 16.2], ['Gazi', 18.8, 13.2], ['Peristeri', 11.4, 8],
      ['Egaleo', 5, 14], ['Moschato', 13, 26], ['Faliro', 12, 28.4], ['Piraeus', 3, 24], ['Nea Smyrni', 20, 25], ['Ilisia', 28, 14.6],
      ['Galatsi', 27, 7.2], ['Psychiko', 31.6, 7], ['Agios Dimitrios', 24, 26.4], ['Tavros', 14.6, 19.6], ['Metaxourgeio', 19.6, 11.6], ['Vyronas', 30, 21.6], ['Sepolia', 15, 7.4]],
  },
};

/* ---------- Ostia: forme ricavate dai dati OSM di Hari Taxi ---------- */
// riquadro di Hari Metro (gradi): a ovest più largo di Hari Taxi per arrivare alla foce del Tevere (Fiumara Grande)
const OB = { lon0: 12.228, lon1: 12.322, lat0: 41.715, lat1: 41.755 };
const OW = 40;
function ostiaShapes() {
  const ctx = { console };
  ctx.globalThis = ctx.window = ctx; ctx.Buffer = Buffer;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'src/games/drive-map-ostia.js'), 'utf8'), ctx);
  const R = ctx.HH.driveMaps.ostia, W = R.W, H = R.H, [blon0, blat0, blon1, blat1] = R.bbox;
  const a = Buffer.from(R.area, 'base64');
  let i = 0;
  const u = () => { let v = 0, m = 1, b; do { b = a[i++]; v += (b & 127) * m; m *= 128; } while (b & 128); return v; };
  const area = new Uint8Array(W * H);
  for (let k = 0; k < W * H && i < a.length;) { const v = u(), c = v % 16, n = Math.floor(v / 16); area.fill(c, k, k + n); k += n; }
  // maschera dell'acqua (classe 3) a celle da 3 caselle (27 m), allargata di una cella: il canale resta visibile
  const S = 3, gw = Math.ceil(W / S), gh = Math.ceil(H / S);
  let m = new Uint8Array(gw * gh);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (area[y * W + x] === 3) m[Math.floor(y / S) * gw + Math.floor(x / S)]++;
  for (let k = 0; k < m.length; k++) m[k] = m[k] >= 3 ? 1 : 0;
  const dil = new Uint8Array(gw * gh);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    let v = 0;
    for (let dy = -1; dy <= 1 && !v; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < gw && Y < gh && m[Y * gw + X]) { v = 1; break; } }
    dil[y * gw + x] = v;
  }
  m = dil;
  // componenti connesse: si tengono le grandi (mare, Tevere, canale), via le piscine e i laghetti
  const comp = new Int32Array(gw * gh).fill(-1), sizes = [];
  for (let s0 = 0; s0 < m.length; s0++) {
    if (!m[s0] || comp[s0] >= 0) continue;
    const id = sizes.length, st = [s0]; comp[s0] = id; let n = 0;
    while (st.length) {
      const c = st.pop(); n++;
      const x = c % gw, y = (c / gw) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= gw || Y >= gh) continue; const j = Y * gw + X; if (m[j] && comp[j] < 0) { comp[j] = id; st.push(j); } }
    }
    sizes.push(n);
  }
  const keep = sizes.map((n) => n >= 120);
  // contorno di ogni componente (marching squares sul bordo delle celle), poi Douglas-Peucker
  const toU = (cx, cy) => {                                     // angolo di cella → unità di Hari Metro
    const lon = blon0 + ((cx * S) / W) * (blon1 - blon0), lat = blat1 - ((cy * S) / H) * (blat1 - blat0);
    return [((lon - OB.lon0) / (OB.lon1 - OB.lon0)) * OW, ((OB.lat1 - lat) / (OB.lat1 - OB.lat0)) * OH];
  };
  const OH = Math.round((OW * (OB.lat1 - OB.lat0) * 111.2) / ((OB.lon1 - OB.lon0) * 111.2 * Math.cos((41.735 * Math.PI) / 180)) * 10) / 10;
  const polys = [];
  for (let id = 0; id < sizes.length; id++) {
    if (!keep[id]) continue;
    const isIn = (x, y) => x >= 0 && y >= 0 && x < gw && y < gh && comp[y * gw + x] === id;
    // spigoli orientati del bordo (la cella dentro a sinistra), tutti in una mappa punto → spigolo
    const next = new Map();
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      if (!isIn(x, y)) continue;
      if (!isIn(x, y - 1)) next.set(`${x},${y}`, [x + 1, y]);
      if (!isIn(x + 1, y)) next.set(`${x + 1},${y}`, [x + 1, y + 1]);
      if (!isIn(x, y + 1)) next.set(`${x + 1},${y + 1}`, [x, y + 1]);
      if (!isIn(x - 1, y)) next.set(`${x},${y + 1}`, [x, y]);
    }
    // il giro più lungo = contorno esterno (i buchi, isolotti e moli, si ignorano)
    let best = [];
    const seen = new Set();
    for (const k0 of next.keys()) {
      if (seen.has(k0)) continue;
      const ring = []; let k = k0;
      while (!seen.has(k) && next.has(k)) { seen.add(k); const [x, y] = k.split(',').map(Number); ring.push([x, y]); const n = next.get(k); k = `${n[0]},${n[1]}`; }
      if (ring.length > best.length) best = ring;
    }
    const pts = dp(best.map(([x, y]) => toU(x, y)), 0.12);
    polys.push({ n: sizes[id], pts });
  }
  polys.sort((p, q) => q.n - p.n);
  return { OH, polys };
}
function dp(pts, eps) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop();
    let md = -1, mi = -1;
    for (let k = a + 1; k < b; k++) {
      const [ax, ay] = pts[a], [bx, by] = pts[b], [px, py] = pts[k];
      const L = Math.hypot(bx - ax, by - ay) || 1e-9;
      const d = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / L;
      if (d > md) { md = d; mi = k; }
    }
    if (md > eps) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, k) => keep[k]);
}
const r1 = (v) => Math.round(v * 10) / 10;
function ostia() {
  const { OH, polys } = ostiaShapes();
  // riquadro di Hari Taxi in unità: tutto a est di x0 viene dai dati, a ovest è disegnato a mano
  const x0 = r1(((12.255 - OB.lon0) / (OB.lon1 - OB.lon0)) * OW);
  const water = polys.map((p, k) => ({ k: k === 0 ? 'sea' : 'river', p: p.pts.flatMap(([x, y]) => [r1(x), r1(y)]), osm: 1 }));
  // a mano, a ovest dei dati: il mare fino alla foce e la costa di Fiumicino; la Fiumara Grande che arriva al mare
  water.push({ k: 'sea', p: [0, 5.4, 1.2, 7, 2.2, 8.6, 5, 9.4, 8.4, 10, x0 + 0.4, 10.6, x0 + 0.4, OH, 0, OH] });
  water.push({ k: 'river', w: 1.1, p: [x0 + 0.5, 5.2, 8, 6.2, 4.6, 7.2, 2, 8.6] });
  return {
    W: OW, H: OH, c: [24, 12],
    water,
    hills: [park(31.4, 15.6, 40, 13.4, 40, 22.8, 36.4, 22.8), park(27.6, 3.4, 30.6, 3, 31, 5.4, 27.8, 5.8)],
    foot: [3.5, 9, 8, 7.6, 12, 6.8, 15.5, 6.4, 18.6, 4.6, 21, 2.6, 24, 1.2, 39, 1.2, 39, 13, 31, 17.6, 22, 16.5, 12, 11.8, 3, 9.8],
    d: [['Ostia Antica', 29.4, 2.2], ['Lido Centro', 22.6, 13.6], ['Pontile', 19.8, 13.6], ['Ostia Ponente', 16, 10.8], ['Ostia Levante', 26.4, 15.2], ['Idroscalo', 6.6, 8.4],
      ['Porto Turistico', 11.2, 9.2], ['Stella Polare', 30.4, 13], ['Castel Fusano', 33.6, 10.6], ['Saline', 26, 5.6], ['Nuova Ostia', 13.6, 9], ['Piazza Gasparri', 17.6, 11.8],
      ['Lido Nord', 18.6, 10.2], ['Canale dei Pescatori', 34, 4.4], ['Stagni', 22.4, 9.4], ['Villaggio Azzurro', 34.6, 7.4], ['Infernetto', 37.4, 2.6], ['Piazza Anco Marzio', 23.6, 12.6],
      ['Dragona', 38.6, 4.2]],
    osm: 1,
  };
}

/* ---------- file generati ---------- */
const NAMES = { roma: 'Roma', ostia: 'Ostia', milano: 'Milano', napoli: 'Napoli', torino: 'Torino', firenze: 'Firenze', venezia: 'Venezia', bologna: 'Bologna',
  genova: 'Genova', palermo: 'Palermo', parigi: 'Paris', londra: 'London', berlino: 'Berlin', madrid: 'Madrid', barcellona: 'Barcelona', amsterdam: 'Amsterdam',
  vienna: 'Wien', lisbona: 'Lisboa', praga: 'Praha', atene: 'Athína' };
export function build() {
  const out = {};
  const all = Object.assign({}, HAND, { ostia: ostia() });
  for (const [id, D] of Object.entries(all)) {
    const osm = !!D.osm;
    const head = osm
      ? ` * Mare, Tevere e Canale dei Pescatori RICAVATI dai dati OpenStreetMap di Hari Taxi (src/games/drive-map-ostia.js):
 * © OpenStreetMap contributors, licenza ODbL 1.0 (https://opendatacommons.org/licenses/odbl/1-0/). La foce del Tevere
 * (Fiumara Grande), fuori dall'area di Hari Taxi, è disegnata a mano. Vedi docs/osm-attribution.md.`
      : ' * Forme disegnate a mano, semplificate (nessun dato esterno).';
    out[`src/games/metro-city-${id}.js`] = `/* Hari Metro — città "${NAMES[id]}" (GENERATO da tools/metro-cities.mjs: non modificare a mano).
${head}
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  (HH.metroCities = HH.metroCities || {})[${JSON.stringify(id)}] = ${JSON.stringify(D)};
})(typeof globalThis !== 'undefined' ? globalThis : window);
`;
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [f, txt] of Object.entries(build())) { fs.writeFileSync(path.join(root, f), txt); console.log(`${f}: ${txt.length} byte`); }
}
