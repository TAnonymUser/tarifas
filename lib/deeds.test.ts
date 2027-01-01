// A cab of their own: who gets one, that each plate is there once, and that nothing stands on the doors that was not checked.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { common, PRICE, TRIES } from '../src/game/deed.js';
import { VETERAN } from '../src/game/saved.js';
import type { Kind } from './talk/lettering';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const s = await import('../db/schema'), { buy, deed, plainly, wipe, write } = await import('./deeds'), { near } = await import('./owners'), { rows } = await import('./db'), { CITIES } = await import('../src/cities/all.js');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
/** Good rides, and what each of them brought. */
const WHO = [[VETERAN, 50], [VETERAN - 1, 100], [VETERAN, 1], [VETERAN, 50], [VETERAN, 50]];
const [RICH, NEW, POOR, OTHER, LAST] = WHO.map((_, i) => id(i));
const no = async (is: Promise<object>) => ((await is) as { no?: string }).no, says = (kind: Kind) => async () => kind;

before(async () => {
  const d = await fresh();
  await d.insert(s.players).values(WHO.map((_, i) => ({ id: id(i) })));
  await d.insert(s.sessions).values(WHO.map((_, i) => ({ id: id(100 + i), playerId: id(i) })));
  let n = 1000;
  await d.insert(s.rides).values(WHO.flatMap(([good, fare], i) => Array.from({ length: good }, () => ({ id: id(n++), sessionId: id(100 + i), playerId: id(i), outcome: 'paid' as const, stars: 5, fare, tip: 0, story: 0 }))));
});

test('only whoever has the last rank and has earned that much, and only once', async () => {
  assert.deepEqual([await no(buy(NEW, 'athens')), await no(buy(POOR, 'athens')), await deed(NEW)], ['rank', 'money', null]);
  assert.ok(VETERAN * 50 >= PRICE);
  const is = await buy(RICH, 'athens') as { deed: { plate: string }; new?: true }, again = await buy(RICH, 'volos') as typeof is;
  assert.equal(is.new, true), assert.deepEqual(again, { deed: is.deed });
});
test('no two have the same plate, and none has one of the ordinary cabs', async () => {
  const had = (await deed(RICH))!.plate, cabs = CITIES.athens.plates.cabs, at = (plate: string) => [(cabs.indexOf(plate[2]) + 0.5) / cabs.length, (+plate.slice(4) - 1000 + 0.5) / 9000];
  const chances = [...at(had), ...at(common(cabs)[5]), ...at(`TA${cabs[0]}-9999`)], got = await buy(OTHER, 'athens', () => chances.shift()!) as { deed: { plate: string } };
  assert.equal(got.deed.plate, `TA${cabs[0]}-9999`);
});
test('a text stands there once somebody has looked at it, and the old one stays if nobody does', async () => {
  let asked = 0;
  assert.equal(await no(write(NEW, 'Μαρία', says('none'))), 'none');
  assert.deepEqual(await write(RICH, ' Μαρία ', async (t) => (asked++, assert.equal(t, 'Μαρία'), 'none')), { deed: { ...(await deed(RICH))!, text: 'Μαρία' } });
  await write(RICH, 'Μαρία', async () => (asked++, 'none')), assert.equal(asked, 1);
  assert.deepEqual([await no(write(RICH, 'κακό', says('rude'))), await no(write(RICH, 'Άννα', async () => { throw new Error('down'); })), await no(write(RICH, '@anna', says('none'))), await no(write(RICH, 'Κώστας 88', says('none')))], ['rude', 'late', 'signs', 'hate']);
  assert.equal((await deed(RICH))!.text, 'Μαρία');
  await write(RICH, '', async () => assert.fail()), assert.equal((await deed(RICH))!.text, '');
});
test('hard rules', () => {
  assert.deepEqual(['1488', '14 88', 'Νίκος 88', 'Νίκος 1988', 'Ταρίφας 14', '188'].map(plainly), ['hate', 'hate', 'hate', null, null, null]);
});
test('so many tries in a day, and then again', async () => {
  await buy(LAST, 'athens');
  for (let i = 0; i < TRIES; i++) assert.equal(await no(write(LAST, 'α' + i, says('rude'))), 'rude');
  assert.equal(await no(write(LAST, 'Εύα', says('none'))), 'many');
  await rows(sql`update deeds set tries_at = now() - interval '25 hours' where player_id = ${LAST}`);
  assert.equal(await no(write(LAST, 'Εύα', says('none'))), undefined);
});
test('what an admin takes off is gone, and they write nothing more until they may', async () => {
  assert.equal(await wipe(NEW, true), false);
  assert.equal(await wipe(LAST, true), true);
  const is = (await deed(LAST))!;
  assert.deepEqual([is.text, is.shut, await no(write(LAST, 'Εύα', says('none')))], ['', true, 'shut']);
  await wipe(LAST, false), assert.equal(await no(write(LAST, 'Εύη', says('none'))), undefined);
});
test('the city hears plate and text of those who are there', async () => {
  const all = await near([RICH, LAST, NEW]);
  assert.deepEqual([all.size, all.get(LAST)!.text, await near([])], [2, 'Εύη', new Map()]);
});
