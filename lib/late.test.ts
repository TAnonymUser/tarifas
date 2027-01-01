// The voices are late: one letter for as long as it lasts, whichever copy of the web finds out, and the panel knows how it goes. Letters are played by functions.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '', SESSION_SECRET: 'x'.repeat(40), ELEVENLABS_API_KEY: 'sk_test' });
const { rows } = await import('./db'), { bad, lately, note, past, room, slow, watch } = await import('./late');

const MINUTE = 60e3, start = Math.floor(Date.now() / MINUTE) * MINUTE - 120 * MINUTE, at = (m: number) => start + m * MINUTE, sent: string[] = [];
let works = true;
const by = { can: () => true, send: async (to: string, name: string) => (sent.push(`${to} ${name}`), works ? 'sent' as const : 'failed' as const) };
const good = { n: 50, slow: 0, silent: 0, broke: 0, ms: 25_000, open: 4 }, late = { n: 50, slow: 10, silent: 2, broke: 1, ms: 96_000, open: 9 };

before(async () => {
  await fresh();
  await rows(sql`insert into accounts (id, email, role) values ('one', 'first@example.com', 'admin') returning id`);
});

test('the copies of the web add up to one row a minute', async () => {
  assert.deepEqual(await lately(15, at(0)), { n: 0, late: null, broke: null, wait: null, open: 0, held: null, most: null });
  await note(good, at(0)), await note({ ...late, slow: 5, silent: 0 }, at(0));
  const l = await lately(15, at(0));
  assert.deepEqual([l.n, l.late, l.broke, l.wait, l.open], [100, 0.05, 0.01, 1210, 9]);
  assert.equal((await past(1)).reduce((n, s) => n + s.n, 0), 100);
});
test('a good evening, or a few lines only, is no reason for a letter', async () => {
  await note(good, at(20));
  assert.equal(await watch(at(20), by), 'well');
  await note({ ...late, n: 12 }, at(30));
  assert.equal(await watch(at(30), by), 'well');
  assert.deepEqual([await bad(), sent, slow(null, await lately(15, at(30)))], [null, [], []]);
});
test('when many are late one letter goes out, and the next one only after it was over', async () => {
  await note(late, at(40));
  assert.deepEqual((await Promise.all([watch(at(40), by), watch(at(40), by), watch(at(40), by)])).sort(), ['sent', 'told', 'told']);
  assert.equal(await bad(), at(40));
  assert.match(slow(at(40), await lately(15, at(40)))[0], /39% of 62/);
  await note(good, at(44)), await watch(at(46), by);
  assert.equal(await bad(), at(40), 'the calm has to last');
  await note(good, at(52)), await watch(at(52), by);
  assert.equal(await bad(), null);
  works = false;
  await note({ ...good, broke: 9 }, at(60));
  assert.equal(await watch(at(60), by), 'failed');
  works = true;
  assert.equal(await watch(at(61), by), 'sent');
  assert.deepEqual([sent.length, await bad()], [3, at(60)]);
});
test('how much room there is at the service is read from what it answers, and kept', async () => {
  const says = (headers: Record<string, string>, status = 200) => (async () => new Response('sound', { status, headers })) as unknown as typeof fetch;
  assert.deepEqual(await room(says({ 'current-concurrent-requests': '3', 'workspace-concurrent-requests': '14', 'maximum-concurrent-requests': '15' })), { held: 14, most: 15 });
  await assert.rejects(room(says({})), /200/);
  await assert.rejects(room(says({ 'maximum-concurrent-requests': '15' }, 429)), /429/);
  await note({ ...late, held: 14, most: 15 }, at(100)), await note(good, at(100));
  const l = await lately(5, at(100));
  assert.deepEqual([l.held, l.most], [14, 15]);
  assert.match(slow(at(100), l)[0], /14 requests at once of 15/);
});
