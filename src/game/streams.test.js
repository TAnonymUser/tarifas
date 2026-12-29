import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as soon } from 'node:timers/promises';
import { STREAMS, watch } from './streams.js';
import { Towns } from './towns.js';

Object.assign(process.env, { TWITCH_CLIENT_ID: '', TWITCH_CLIENT_SECRET: '' });
const { streamed } = await import('../../app/live/twitch.ts');
const MIN = 60e3, asked = [];
let live = [], tokens = 0, good = '', down = false;
globalThis.fetch = async (url, { headers }) => {
  asked.push(url);
  if (down) throw new Error('nobody there');
  if (url.startsWith('https://id.twitch.tv/')) return Response.json({ access_token: (good = `t${++tokens}`) });
  return headers.authorization === `Bearer ${good}` ? Response.json({ data: live }) : new Response('{}', { status: 401 });
};
/** What the visitors after the next one are told. */
const then = async (at) => (streamed(at), await soon(), await soon(), await soon(), streamed(at));

test('Twitch is asked once in two minutes for everybody, and only with a key', async (t) => {
  t.mock.method(console, 'warn', () => {});
  assert.equal(await then(0), false);
  assert.equal(asked.length, 0, 'without a key nobody is asked');
  Object.assign(process.env, { TWITCH_CLIENT_ID: 'id', TWITCH_CLIENT_SECRET: 'secret' });
  assert.equal(await then(0), false, 'nobody streams');
  live = [{ type: 'live' }];
  for (let i = 0; i < 50; i++) assert.equal(await then(MIN), false);
  assert.equal(asked.length, 2, 'a token and one question');
  assert.equal(await then(3 * MIN), true);
  good = 'another'; // the token is over
  assert.equal(await then(6 * MIN), true);
  assert.equal(tokens, 2);
  down = true;
  assert.equal(await then(9 * MIN), false, 'no answer, no link');
  down = false;
  assert.equal(await then(12 * MIN), true);
  live = [];
  assert.equal(await then(15 * MIN), false, 'the last one has stopped');
});
test('the link opens beside the game and is hidden at first', () => {
  assert.match(watch(), new RegExp(`href="${STREAMS}" target="_blank" rel="noopener" hidden`));
});
test('in the queue it comes and goes with the answer about the other cities', async () => {
  const said = [], towns = new Towns(() => true, () => {}, () => false, (yes) => said.push(yes));
  for (const answer of [{ athens: 0, streams: true }, { athens: 0, streams: false }, { athens: 0 }]) globalThis.fetch = async () => Response.json(answer), await towns.look();
  globalThis.fetch = async () => { throw new Error('offline'); };
  await towns.look();
  assert.deepEqual(said, [true, false, false], 'and stays as it was when we do not answer');
});
