// I brani sono partiture: 8 battute da 8 crome, gradi validi, accordi e basso coerenti.
import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.mjs';

const HH = load('src/core/audio.js');
const { TRACKS, deg } = HH.music;

test('brani: menu + uno per gioco', () => {
  assert.deepEqual(Object.keys(TRACKS).sort(), ['atlas', 'binary', 'boba', 'cards', 'colors', 'drive', 'escape', 'express', 'fish', 'fixit', 'flight', 'fm', 'hedgedoku', 'lantern', 'life', 'mahjong', 'mahjongRussia', 'mahjongSicily', 'memory', 'menu', 'metro', 'munch', 'parade', 'pixel', 'rally', 'ropes', 'snack', 'spot', 'street', 'sudoku', 'sushi', 'yarn']);
});

for (const [name, tr] of Object.entries(TRACKS)) {
  test(`brano ${name}: partitura ben formata`, () => {
    assert.equal(tr.mel.length, 8);
    assert.equal(tr.chords.length, 8);
    tr.melT.forEach((bar, b) => {
      assert.equal(bar.length, 8, `${name} battuta ${b + 1}`);
      assert.notEqual(bar[0], '-', `${name} battuta ${b + 1} inizia con una tenuta`);
      bar.forEach((tok) => assert.ok(tok === '.' || tok === '-' || (+tok >= 1 && +tok <= 14), `${name}: "${tok}"`));
    });
    assert.equal(tr.bassT.length, 8);
    tr.bassT.forEach((tok) => assert.ok(['R', 'F', 'O', '.'].includes(tok)));
    assert.ok(tr.chords.every((c) => c >= 1 && c <= 7));
    assert.ok(tr.bpm >= 60 && tr.bpm <= 140);
    // ultima battuta risolve sulla tonica
    assert.equal(tr.chords[7], 1);
  });
}

test('effetti di Hari Rally: navigatore e power-up (senza audio non fanno niente e non si rompono)', () => {
  const { sfx, engine } = HH.audio;
  for (const k of ['pace', 'gift', 'zoom', 'whee', 'squish', 'puff', 'bubble', 'pop', 'sproing', 'tink', 'plop']) {
    assert.equal(typeof sfx[k], 'function', k);
    assert.doesNotThrow(() => sfx[k](1, 2));
  }
  assert.doesNotThrow(() => engine(true, 0.5, 0.2));
});

test('effetti di Hari Fishing (senza audio non fanno niente e non si rompono)', () => {
  const { sfx } = HH.audio;
  for (const k of ['whoosh', 'splash', 'reel', 'twang', 'shutter']) {
    assert.equal(typeof sfx[k], 'function', k);
    assert.doesNotThrow(() => sfx[k](0.5));
  }
});

test('effetti di Hari Express: fischio, cassa, clacson (senza audio non fanno niente e non si rompono)', () => {
  const { sfx } = HH.audio;
  for (const k of ['whistle', 'cash', 'horn']) {
    assert.equal(typeof sfx[k], 'function', k);
    assert.doesNotThrow(() => sfx[k]());
  }
});
test('effetti di Hari Metro: stazione nuova, arrivo, treno, affollamento (senza audio non fanno niente e non si rompono)', () => {
  const { sfx } = HH.audio;
  for (const k of ['mtDing', 'mtPop', 'mtArrive', 'mtWarn']) {
    assert.equal(typeof sfx[k], 'function', k);
    assert.doesNotThrow(() => sfx[k]());
  }
});
test('effetti di Hari Mahjong e varianti siciliana e russa del brano', () => {
  const { sfx } = HH.audio;
  for (const k of ['mjClack', 'mjPair', 'mjNo', 'mjShuffle']) {
    assert.equal(typeof sfx[k], 'function', k);
    assert.doesNotThrow(() => sfx[k]());
  }
  // brano orientale: solo gradi della pentatonica maggiore (1 2 3 5 6 e le ottave)
  const penta = new Set([1, 2, 3, 5, 6, 8, 9, 10, 12, 13]);
  TRACKS.mahjong.melT.flat().filter((x) => /\d/.test(x)).forEach((x) => assert.ok(penta.has(+x), `mahjong: grado ${x} fuori dalla pentatonica`));
  const M = HH.music;
  M.variant('mahjong', 'mahjongSicily');
  M.play('mahjong', 0);
  assert.equal(M.current(), 'mahjongSicily');
  M.variant('mahjong', 'mahjongRussia');
  M.play('mahjong', 0);
  assert.equal(M.current(), 'mahjongRussia');
  M.variant('mahjong', null);
  M.play('mahjong', 0);
  assert.equal(M.current(), 'mahjong');
  M.variant('mahjong', 'nope');
  M.play('menu'); M.play('mahjong');
  assert.equal(M.current(), 'mahjong', 'variante inesistente ignorata');
});
test('effetti di Hari Merenda: lancio, gnam, sbadiglio, chiave, porta, segreto, boss, furto, schizzo, livello (senza audio non fanno niente e non si rompono)', () => {
  const { sfx } = HH.audio;
  for (const k of ['muThrow', 'muGnam', 'muYawn', 'muKey', 'muDoor', 'muSecret', 'muBoss', 'muSteal', 'muSplat', 'muClear']) {
    assert.equal(typeof sfx[k], 'function', k);
    assert.doesNotThrow(() => sfx[k](1));
  }
});
test('gradi della scala maggiore', () => {
  const tr = { root: 60 };
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map((d) => deg(tr, d)), [60, 62, 64, 65, 67, 69, 71, 72]);
});
test('variante russa di Hari Mahjong: balalajka in minore (centro sul sesto grado), voce balalajka esistente', () => {
  const tr = TRACKS.mahjongRussia;
  assert.equal(tr.lead, 'balalaika');
  // il brano gira attorno alla tonica minore relativa (6) e si chiude sulla tonica maggiore
  assert.equal(tr.chords[0], 6);
  assert.ok(tr.melT[0].filter((x) => x === '6').length >= 2);
  assert.doesNotThrow(() => { HH.music.variant('mahjong', 'mahjongRussia'); HH.music.play('mahjong', 0); HH.music.variant('mahjong', null); });
});

test('giochi di carte: brano da osteria (mandolino e fisarmonica) condiviso da tutti i giochi di carte, effetti', () => {
  const { sfx } = HH.audio;
  for (const k of ['cdPlay', 'cdTake', 'cdScopa', 'cdShuffle', 'cdDeal', 'cdSteal', 'cdAccuso', 'soFound']) {
    assert.equal(typeof sfx[k], 'function', k);
    assert.doesNotThrow(() => sfx[k]());
  }
  assert.equal(TRACKS.cards.lead, 'mandolin');
  assert.equal(TRACKS.cards.arp, 'accordion');
  assert.ok(TRACKS.cards.bpm >= 120, 'allegro');
  const M = HH.music;
  M.play('scopa', 0);
  assert.equal(M.current(), 'cards');
  M.play('briscola', 0.5);
  assert.equal(M.current(), 'cards');
  for (const id of ['tresette', 'rubamazzo', 'solitario']) { M.play(id, 0.3); assert.equal(M.current(), 'cards', id); }
  M.play('menu', 0);
});

test('Hari Calcio Manager: brano da stadio, coro del pubblico ed effetti (senza audio non fanno niente e non si rompono)', () => {
  const { sfx } = HH.audio, M = HH.music;
  assert.equal(TRACKS.fm.perc, 'stadium');
  for (const k of ['fmWhistle', 'fmKick', 'fmGoal', 'fmSave', 'fmPost', 'fmCheer']) {
    assert.equal(typeof sfx[k], 'function', k);
    assert.doesNotThrow(() => sfx[k](2));
  }
  M.play('fm', 0.5);
  assert.equal(M.current(), 'fm');
  M.crowd(1);
  assert.ok(M.crowdLevel() > 0.6, 'il coro sale subito con un gol');
  for (let i = 0; i < 20; i++) M.crowd(0);
  assert.ok(M.crowdLevel() < 0.05, 'e poi si calma');
});
