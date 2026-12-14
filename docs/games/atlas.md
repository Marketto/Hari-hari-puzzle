# Hari Atlas

Gioco di geografia a livelli: ogni livello è una di **cinque prove**, alternate a caso. **3 cuori**: ogni errore ne
costa uno, al terzo si ricomincia il livello (stesse domande). Pensato anche per imparare: una risposta sbagliata si
spegne e si riprova, un tocco sbagliato sulla mappa mostra il nome del paese toccato.

File: `src/games/atlas-logic.js` (logica pura, `HH.atlas`) · `src/games/atlas-ui.js` · `src/games/atlas.css` (token `--at-*`,
tinta card `--tint-atlas`) · dati generati `atlas-data.js` (`HH.atlasData`), `atlas-map.js` (`HH.atlasMap`),
`atlas-flags.js` (`HH.atlasFlags`) · `tests/atlas.test.mjs` · prova nel browser `tools/atlas-e2e.mjs`.
Chiave regole `r_atlas`, tutorial `tu_atlas_1..4`, testi `at_*` (43 lingue), brano `atlas` in `src/core/audio.js`.

## Le cinque prove
| Prova | Cosa si fa |
|---|---|
| `quiz` | una bandiera grande e alcuni nomi: tocca il paese giusto (una risposta sbagliata diventa grigia, si riprova) |
| `pairs` | due colonne, bandiere e nomi: tocca un elemento e poi il suo compagno nell'altra colonna (in qualunque ordine) |
| `caps` | come `pairs`, a sinistra paese con bandiera, a destra le capitali |
| `map` | il nome del paese in alto, si tocca il paese sulla **mappa politica** (solo confini) |
| `mapflag` | come `map`, ma in alto c'è la bandiera |

**Alternanza** (`modeFor(level)`): a blocchi di 5 livelli, ogni blocco contiene tutte e cinque le prove in un ordine
casuale fisso (seme = numero del blocco), il primo livello di un blocco non ripete l'ultimo del blocco prima e il
livello 1 è sempre una prova con le sole bandiere (quiz o abbinamenti). Stesso livello = stessa prova (Ricomincia non la
cambia); i paesi invece cambiano a ogni Nuovo puzzle.

## Curva di difficoltà (`tierFor(level)`)
Un gradino ogni 3 livelli (dal 16 in poi resta il 6).

| Gradino | Livelli | Paesi | Quiz (domande × risposte) | Coppie | Mappa (paesi) | Risposte simili | Vista della mappa | Lato minimo del paese |
|---|---|---|---|---|---|---|---|---|
| 1 | 1–3 | molto noti | 5 × 3 | 3 | 4 | no | un continente | 7 % della vista |
| 2 | 4–6 | molto noti | 6 × 4 | 4 | 5 | no | un continente | 5 % |
| 3 | 7–9 | anche noti | 7 × 4 | 4 | 6 | no | un continente | 4 % |
| 4 | 10–12 | anche noti | 8 × 5 | 5 | 7 | stesso continente | un continente | 3 % |
| 5 | 13–15 | tutti | 9 × 6 | 5 | 8 | stesso continente | mondo (livelli dispari) · continente (pari) | 2,5 % · 2,2 % |
| 6 | 16+ | tutti | 10 × 6 | 6 | 10 | stesso continente | mondo (dispari) · continente (pari) | 1,8 % · 2,2 % |

- **Notorietà** (`tier` in `atlas-data.js`): 1 = 41 paesi molto noti (G20, grandi paesi europei…), 2 = altri 99 noti,
  3 = tutti gli altri. Elenchi in `tools/gen-atlas.mjs` (`T1`, `T2`).
- **Risposte simili**: nei primi gradini le risposte sbagliate del quiz vengono da altri continenti (facile escluderle),
  dal gradino 4 dallo stesso continente; negli abbinamenti tutti i paesi dello stesso continente.
- **Continenti di gioco**: Europa, Africa, Asia, Nord e Centro America con i Caraibi, Sud America, Oceania. Si sceglie a
  caso un continente con abbastanza paesi "toccabili" per quel gradino.
- **Paesi toccabili**: il pezzo principale (Francia senza la Guyana, Stati Uniti senza l'Alaska…) deve stare nella vista e
  avere il lato più lungo almeno pari alla soglia. I microstati (Vaticano, Monaco, Nauru, Tuvalu…) restano nei quiz e
  negli abbinamenti ma non si cercano sulla mappa.
- **Bandiere gemelle** mai nella stessa prova: Ciad/Romania, Indonesia/Monaco, Paesi Bassi/Lussemburgo, Mali/Guinea,
  Senegal/Mali (`LOOKALIKE`).
- **Capitali**: escluse dalla prova le capitali contese (Israele, Palestina) e quella ambigua dello Sri Lanka.

## Mappa
- SVG con la proiezione Natural Earth (larghezza 4000 unità); paesi in gioco in color sabbia, territori non in gioco
  (Groenlandia, Sahara Occidentale, Taiwan, Kosovo…) in grigio, non toccabili.
- Zoom con due dita, rotellina o pulsanti + − ⟲ (fino a 8×), trascinamento per spostarsi; la vista non esce dal
  riquadro di partenza.
- Un tocco sul mare accanto a un paese piccolo vale per quel paese (entro il 3,5 % della vista).
- Paesi trovati colorati (6 colori pastello) con il nome scritto sopra.

## Fragoline e tempo
Errori = risposte, coppie o tocchi sbagliati (il tocco sul mare conta). 3 fragoline senza errori, 2 con un errore,
1 con due; al terzo errore i cuori sono finiti e il livello si ripete. `n` = domande / coppie / paesi della prova. Tempo di riferimento: `n` × 6 s (quiz),
7 s (bandiere), 9 s (capitali e mappa con nomi), 11 s (mappa con bandiere), × 1,3 dal gradino 5.

## Dati (`node tools/gen-atlas.mjs`)
I file `atlas-data.js`, `atlas-map.js`, `atlas-flags.js` sono generati e non si modificano a mano.

| Dato | Fonte | Licenza |
|---|---|---|
| 195 paesi (193 membri ONU + Vaticano e Palestina), continente | [mledoze/countries](https://github.com/mledoze/countries) (pacchetto `world-countries` 5.1) | ODbL 1.0 |
| Nomi dei paesi in 43 lingue | Unicode CLDR tramite `Intl.DisplayNames` di Node | Unicode License v3 |
| Capitali in 43 lingue | Wikidata (P36 + etichette; Malabo per la Guinea Equatoriale, Tokyo senza «都») | CC0 1.0 |
| Confini politici | Natural Earth 1:50m via `world-atlas` 2.0 (Antartide tolta, semplificata del 50 %) | pubblico dominio |
| Bandiere | [flag-icons](https://github.com/lipis/flag-icons) 7.8, 4:3, ridotte con svgo (id con prefisso per paese): per ogni bandiera la precisione più bassa che in Chromium resta uguale all'originale (stelle e stemmi non si deformano) | MIT |

Pesi: dati 135 KB, mappa 206 KB, bandiere 1,2 MB (≈ 390 KB compressi): si scaricano solo aprendo il gioco.

Rigenerare (i pacchetti non sono dipendenze del progetto):
```sh
mkdir -p /tmp/geo && cd /tmp/geo
npm pack world-atlas world-countries flag-icons && for f in *.tgz; do mkdir -p "${f%.tgz}"; tar xzf "$f" -C "${f%.tgz}"; done
npm i svgo topojson-client topojson-simplify d3-geo   # + Playwright (Chromium) per il confronto delle bandiere
# capitali da Wikidata (query SPARQL): pick.json = { ISO2: [QID, etichetta inglese] }, caplabels.json = { QID: { lingua: etichetta } }
cd - && GEO_SRC=/tmp/geo node tools/gen-atlas.mjs           # solo le bandiere: aggiungi --flags (basta flag-icons + svgo)
```
La prima query cerca `?paese wdt:P297 ?iso; wdt:P36 ?capitale` e si sceglie la capitale con l'etichetta inglese uguale a
`capital[0]` di world-countries; la seconda chiede le etichette `rdfs:label` delle capitali scelte nelle 43 lingue
(`nb` per il norvegese, `zh-hans` per il cinese).

## Da verificare su telefono vero
Precisione dei tocchi sui paesi piccoli in Europa e nei Caraibi, comodità dello zoom con due dita, leggibilità dei nomi
lunghi nei pulsanti (tedesco, finlandese) e delle bandiere con stemma alla misura del quiz.
