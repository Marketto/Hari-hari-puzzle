# toon3d — modelli 3D cel shaded in software

`src/games/toon3d.js` (`HH.toon3d`) è un piccolo motore 3D **su CPU**, senza DOM né WebGL, per i giochi che disegnano in
un buffer di pixel `Uint32` (oggi Hari Merenda: animali e boss sopra il raycaster). Si carica in lazy load con i file del
gioco che lo usa (in `catalog.js` prima dei file che ne hanno bisogno) e si prova in Node (`tests/munch.test.mjs`).

## Stessa tecnica di Hari Rally
I kart e i piloti di Hari Rally (`rally-3d.js`, `rally-karts.js`) sono fatti di **primitive** (ellissoidi, coni,
cilindri, scatole) messe in posa con `M4(x, y, z, rx, ry, rz, sx, sy, sz)`, fuse in una mesh con il colore nei vertici,
illuminate con `MeshToonMaterial` e una gradientMap a **tre livelli** (128/196/255) e con un **contorno** fatto da un
guscio rovesciato (BackSide) ingrandito di `ol`. toon3d rifà la stessa ricetta in software:

| Rally (three.js, GPU) | toon3d (CPU) |
|---|---|
| `M4(...)` con Eulero XYZ | `M4(...)` identica (stesso ordine delle rotazioni), `MQ` per orientare lungo una direzione |
| `merge(parts)`: parti fuse, colore per vertice | `builder().part(osso, primitiva, token, matrice, opzioni)` → `build(lod)`: mesh fusa, colore per triangolo |
| gradientMap 128/196/255 | `BANDS` = 128/196/255 e due soglie (`CUT`) sull'intensità mezza-Lambert → 3 fasce; l'ombra è tinta verso `--mu-shade` |
| guscio rovesciato con `ol` | passaggio in **spazio schermo** su z-buffer e buffer degli id: silhouette verso ciò che è più lontano e pieghe fra parti con `ol` (gruppi diversi) quando c'è un salto di profondità; 1 px, 2 px se il modello è grande |
| sole alle spalle della camera | luce dall'alto a sinistra e un po' da dietro chi guarda (`renderer().light(f, r, u)`) |

Rally non è stato toccato: i suoi file, i suoi test e il suo aspetto restano identici.

## API
```js
const T3 = HH.toon3d;
const b = T3.builder();
b.bone('head', 'root', 0, 0.6, 0);                       // osso: nome, padre, perno
b.part('head', 'sph', 'bunny', T3.M4(0, 0.6, 0, 0, 0, 0, 0.27, 0.25, 0.25), { ol: 1 });
// opzioni: ol (contorno proprio), u (senza luce: riflessi degli occhi), lod: 1 (dettaglio che sparisce da lontano),
//          dit: 1 (traforato 50%), 2 (traforato 25%: la palla del criceto), grp (gruppo del contorno forzato)
const mesh = b.build(0), far = b.build(1);              // vicino e lontano (sfere 12×8 → 8×5, dettagli tolti)
const mats = new Float32Array(12 * mesh.nb);
T3.poseMats(mesh, { head: { rx: 0.2 }, earL: { rz: 0.3 } }, mats);   // posa: T(perno + t) · R · S · T(−perno), gerarchica
const r = T3.renderer();
r.target(buf, zb, idb, W, H);                            // colori, profondità (1/distanza, 0 = cielo), id
r.camera(px, py, angolo, quotaOcchi, proj, orizzonte);  // stessa camera del raycaster
const o = { x, y, z, a, s: scala, sy: schiacciamento, id: 1..255, dit: false };
r.draw(mesh, mats, o, palette);                         // palette: Uint32 per colore × 3 fasce
r.outline(o, inchiostro, piega, spessore);
r.project(o, lx, ly, lz, out);                          // un punto del modello sullo schermo (Zzz, barre)
```
Primitive (`geo(nome, lod)`): `sph` (corpi, teste), `sm` (pezzi piccoli), `cone`, `cyl`, `trunc` (tronco di cono),
`box`. Avvolgimento esterno con la regola della mano destra; una matrice a specchio lo rovescia da sola.

## Profondità e occlusione
Chi disegna il mondo scrive per ogni pixel la sua profondità in **1/distanza** (pavimenti e soffitti per pixel, muri,
gradini, architravi e porte per colonna, cielo 0). Il modello vince un pixel solo se è più vicino: muri, gradini e porte lo
coprono pixel per pixel, anche a metà; un modello sotto il pavimento (la talpa, la Balena che si immerge) sparisce da solo
sotto il piano. I triangoli dietro il piano vicino (0,08) si scartano; quelli girati (area ≤ 0) pure.

## Prestazioni
Rasterizzazione a tratti di riga (per ogni riga il tratto dentro il triangolo, profondità e luce lineari sullo schermo),
ossa nascoste (scala 0: occhi chiusi, guance gonfie) saltate in blocco, nessuna allocazione nel disegno. Misure in
`docs/games/munch.md` (sezione "Motore e prestazioni").
