// Buying a cab of one's own and writing on its doors, as the page does it: the money goes only for a new one, and nobody loses any of it to a bad connection.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => void kept.set(k, v), removeItem: (k) => void kept.delete(k) };
const { Own } = await import('./own.js'), { Bench } = await import('../ui/bench.js'), { Garage } = await import('./garage.js'), { PRICE } = await import('./deed.js');

const DEED = { plate: 'TAE-1358', text: '' };
function open({ money = 700, good = 20, busy = false, says } = {}) {
  kept.clear();
  const asked = [], own = new Own(async (q) => (asked.push(q), says(q))), fares = { money, good, spent: [], spend(n, t) { (this.money -= n), this.spent.push(t); } }, notes = [];
  const bench = new Bench({ garage: new Garage(), fares, pass: () => 0, busy: () => busy, note: (n) => notes.push(n), own });
  return bench.open('own'), { asked, own, fares, bench, notes };
}
test('whoever is not there yet reads how far it is, and can try all the same', async () => {
  const a = open({ good: 11 }), b = open({ money: 386 });
  assert.deepEqual([a.bench.offer.off, a.bench.offer.why], [true, 'Σας λείπουν 4 καλές κούρσες για τον βαθμό «Ταρίφας».']);
  assert.deepEqual([b.bench.offer.off, b.bench.offer.why], [true, 'Σας λείπουν 214 €.']);
  a.bench.says = 'Μαρία', assert.deepEqual(a.bench.look.deed, { plate: 'TAA-0000', text: 'Μαρία' });
  assert.equal(await a.bench.owns(), null), assert.deepEqual(a.asked, []);
  a.bench.open('wheels'), assert.equal(a.bench.look.deed, undefined);
});
test('it is paid for once, when it is new', async () => {
  const { bench, own, fares, notes } = open({ says: () => ({ deed: DEED, new: true }) });
  assert.equal(await bench.owns(), 'mine');
  assert.deepEqual([fares.money, own.deed, notes, new Own().deed], [700 - PRICE, DEED, [{ deed: true, euros: PRICE }], DEED]);
  const had = open({ says: () => ({ deed: DEED }) });
  assert.equal(await had.bench.owns(), 'mine'), assert.equal(had.fares.money, 700);
});
test('no answer, or no cab: the money stays', async () => {
  for (const says of [() => { throw new Error('gone'); }, () => ({ no: 'rank' })]) {
    const { bench, fares } = open({ says });
    assert.equal(await bench.owns(), null);
    assert.deepEqual([fares.money, bench.own.deed, bench.offer.off], [700, null, false]), assert.ok(bench.offer.why.length > 20);
  }
  const { bench, asked } = open({ busy: true, says: () => ({ deed: DEED, new: true }) });
  assert.equal(await bench.owns(), 'busy'), assert.deepEqual(asked, []);
});
test('a text is on the doors when our server says so, and the log never hears it', async () => {
  const { bench, own, notes } = open({ says: ({ text }) => (text === undefined ? { deed: DEED, new: true } : text === 'κακό' ? { no: 'rude' } : { deed: { ...DEED, text } }) });
  await bench.owns();
  bench.says = 'κακό', assert.equal(bench.offer.does, 'letter'), assert.equal(await bench.owns(), null);
  assert.deepEqual([own.deed.text, /παιδιά/.test(bench.offer.why)], ['', true]);
  bench.says = '@maria', assert.equal(bench.offer.off, true);
  bench.says = 'Μαρία', assert.equal(await bench.owns(), 'door');
  assert.equal(own.deed.text, 'Μαρία'), assert.ok(!JSON.stringify(notes).includes('Μαρία'));
  bench.says = '', assert.equal(bench.offer.text, 'Σβήστε το');
});
