// Genera le icone SVG dell'app dal disegno della mascotte:
//   node tools/gen-icons.mjs   -> assets/icons/*.svg
// Poi rasterizza in PNG (192/512/maskable) con:
//   python3 tools/rasterize-icons.py
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
vm.runInThisContext(fs.readFileSync(path.join(root, 'src/core/mascot.js'), 'utf8'));
const inner = globalThis.HH.mascot.svg({ cls: 'icon' })
  .replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  .replace(/<ellipse class="hari-shadow"[^>]*\/>/, '')
  .replace(/<!--tw-->[\s\S]*?<!--\/tw-->/, '')
  .replace(/<g class="hari-happy"[\s\S]*?<\/g>/, '')
  .replace(/<g class="hari-sad"[\s\S]*?<\/g>/, '')
  .replace(/<g class="hari-sweat"[\s\S]*?<\/g>\s*<\/g>/, '</g>');
const out = path.join(root, 'assets/icons');
fs.mkdirSync(out, { recursive: true });

const bg = `<defs><linearGradient id="bgx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9e3"/><stop offset="1" stop-color="#c9f2e6"/></linearGradient></defs>`;
// Icona e maskable disegnate con app-forge (R04, proposte del 2026-12-08: modello Ottoteca): se lo sono, non si sovrascrivono.
const protetta = f => { try { return fs.readFileSync(path.join(out, f), 'utf8').includes('data-app-forge='); } catch { return false; } };
// icona standard: riccio su tondo pastello
if (!protetta('icon.svg')) fs.writeFileSync(path.join(out, 'icon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${bg}<rect width="200" height="200" rx="44" fill="url(#bgx)"/><g transform="translate(10 8) scale(.75)">${inner}</g></svg>`);
// maskable: margine di sicurezza 20%
if (!protetta('maskable.svg')) fs.writeFileSync(path.join(out, 'maskable.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${bg}<rect width="200" height="200" fill="url(#bgx)"/><g transform="translate(32 30) scale(.57)">${inner}</g></svg>`);
fs.writeFileSync(path.join(out, 'hari.svg'), globalThis.HH.mascot.svg({ cls: 'hari' }));
console.log('Icone SVG scritte in assets/icons');
