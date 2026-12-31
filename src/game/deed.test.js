// A cab of one's own: what may be asked for at all, and that none of its plates is on any other cab.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { common, LONG, lettering, PLATE, strike } from './deed.js';

test('a text is cleaned, and refused if it is too long, has other signs or could be a telephone', () => {
  assert.deepEqual(['  Μαρία \n Κ. ', '', '   ', 'Ο Μήτσος!', 'Γιώργος & Υιός'].map(lettering), ['Μαρία Κ.', '', '', 'Ο Μήτσος!', 'Γιώργος & Υιός']);
  assert.deepEqual(['α'.repeat(LONG + 1), '@maria', 'a_b', '69451', '6 9 4 5 1', '…', '!!', '😀', 'Иван'].map(lettering), Array(9).fill(null));
  assert.equal(lettering('α'.repeat(LONG)).length, LONG);
  assert.equal(lettering('Μα\u200bρία'), 'Μα ρία');
});
test('a plate that is given out looks like one, whatever the chance', () => {
  for (const chance of [0, 0.5, 0.999999]) assert.match(strike('EZ', () => chance), PLATE);
  assert.doesNotMatch('TAA-0000', PLATE);
});
test('those of the other cabs are the ones that the card draws', async () => {
  const { read } = await import('../actors/plates.js'), { CITIES } = await import('../cities/all.js');
  assert.deepEqual(common(CITIES.athens.plates.cabs), Array.from({ length: 1024 }, (_, i) => read(1024 + i)));
});
