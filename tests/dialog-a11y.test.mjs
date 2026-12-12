// R22: le finestre dei giochi (role="dialog") hanno un titolo collegato per i lettori di schermo
// (aria-labelledby verso un elemento della stessa finestra, oppure aria-label).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function files(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(path.join(d, e.name)) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []);
}

test('ogni role="dialog" ha un titolo collegato', () => {
  const senza = [];
  for (const f of files('src')) {
    const testo = fs.readFileSync(f, 'utf8'), righe = testo.split('\n');
    righe.forEach((riga, i) => {
      for (const m of riga.matchAll(/<[a-z]+\b[^>]*role="dialog"[^>]*>/g)) {
        const tag = m[0], dove = `${f}:${i + 1}`;
        const id = /aria-labelledby="([^"]+)"/.exec(tag)?.[1];
        if (id) assert.ok(testo.includes(`id="${id}"`), `${dove}: aria-labelledby="${id}" senza l'elemento con quell'id`);
        else if (!/aria-label="/.test(tag)) senza.push(dove);
      }
      // finestre create da JavaScript: etichetta impostata subito dopo
      if (/setAttribute\(\s*['"]role['"]\s*,\s*['"](alert)?dialog['"]/.test(riga) && !/setAttribute\(\s*['"]aria-label(ledby)?['"]/.test(righe.slice(i, i + 4).join('\n'))) senza.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(senza, []);
});
