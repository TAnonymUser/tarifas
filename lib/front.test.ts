// The front: each copy of the web notes it, and one row a minute comes of that.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { db } = await import('./db'), { front } = await import('../db/schema'), { lately, note, past } = await import('./front');
const own = { cpu: 0.5, lent: 0.1, memory: 3000, swap: 5, disk: 40_000, busy: 0.2, used: 0.3 }, round = (v: number | null) => (v === null ? null : Math.round(v * 100) / 100);

before(async () => {
  await fresh();
});

test('several copies of the web write one row a minute: of the machine the last word, of themselves the busiest', async () => {
  const d = await db();
  for (;;) { // all within one minute
    await d.delete(front);
    for (const m of [own, { ...own, cpu: 0.6, memory: 2900, busy: 0.9, used: 1.1 }, { ...own, cpu: 0.4, memory: 2800, busy: 0.05, used: 0.01 }]) await note(m);
    if ((await d.select().from(front)).length === 1) break;
  }
  const [r] = await d.select().from(front);
  assert.deepEqual([r.cpu, r.memory, r.busy, r.used].map(round), [0.4, 2800, 0.9, 1.1]);
  assert.ok(r.connections >= 0 && r.connectionsOf > 0, JSON.stringify(r));
});
test('the last quarter of an hour, and the history', async () => {
  const d = await db(), ago = (min: number) => new Date(Math.floor(Date.now() / 60_000 - min) * 60_000), row = (min: number, cpu: number, busy: number, connections: number) => ({ ...own, at: ago(min), cpu, busy, connections, connectionsOf: 100 });
  await d.delete(front);
  await d.insert(front).values([row(1, 0.2, 0.3, 10), row(2, 0.6, 0.5, 30), row(40, 0.1, 0.1, 90), row(3 * 1440, 1, 1, 99)]);
  const l = await lately(), all = await past(7);
  assert.deepEqual([l.cpu, l.peak, l.busy, l.connections, l.connectionsOf, l.calm].map(round), [0.4, 0.6, 0.4, 30, 100, 0.15]);
  assert.deepEqual([all[0].peak, all[0].connections, Math.max(...all.slice(1).map((s) => s.connections))], [1, 99, 90]);
});
