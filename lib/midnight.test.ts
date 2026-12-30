// A shift that goes on past midnight: its driver has played on both days, and its time and rides stay with the day it began.
import '../tools/clock.mjs';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { fresh } from './fresh';

Object.assign(process.env, { LOCAL_DB: 'memory://', DATABASE_URL: '' });
const { players, rides, sessions } = await import('../db/schema'), { sofar } = await import('./sofar'), { byCity, daily, stats } = await import('./stats'), { came, reach } = await import('./back'), { day } = await import('./towns'), { TODAY } = await import('./period');
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, [OVER, GONE] = [1, 2].map(id), MIN = 60e3, now = Date.now();
const midnight = now - new Date(new Date(now).toLocaleString('sv', { timeZone: 'Europe/Athens' }).replace(' ', 'T') + 'Z').getTime() % 86400e3;

before(async () => {
  const d = await fresh(), began = new Date(midnight - 10 * MIN);
  await d.insert(players).values([OVER, GONE].map((p) => ({ id: p, createdAt: began })));
  await d.insert(sessions).values([[10, OVER, now], [11, GONE, midnight - 5 * MIN]].map(([n, p, seen]) => ({ id: id(n as number), playerId: p as string, seconds: 300, startedAt: began, seenAt: new Date(seen as number) })));
  await d.insert(rides).values({ id: id(100), sessionId: id(10), playerId: OVER, outcome: 'paid', startedAt: began });
});

test('today has whoever drove on past midnight, from its first hour, and not who stopped before it', async () => {
  const t = await sofar(), one = await day();
  assert.deepEqual([t.now.players, t.now.fresh, t.now.rides, t.now.hours], [1, 0, 0, 0]);
  assert.deepEqual([t.came[0][0], t.came[1][23]], [1, 2]);
  assert.deepEqual([one.players, one.fresh, one.rides], [1, 0, 0]);
  assert.deepEqual(await byCity(TODAY), { list: [{ city: 'athens', players: 1, minutes: 0, rides: 0 }], players: 1, both: 0 });
});
test('day by day they are in both, and only once in the days together', async () => {
  assert.deepEqual((await daily(2)).map((d) => [d.players, d.minutes, d.rides]), [[2, 10, 1], [1, 0, 0]]);
  const { now: all, days } = await came(2);
  assert.deepEqual([days.map((d) => [d.players, d.fresh]), all.players, all.fresh], [[[2, 2], [1, 0]], 2, 2]);
  assert.deepEqual([(await stats(2)).now.players, (await stats(TODAY)).now.players, (await reach(TODAY)).players, (await reach(TODAY)).started], [2, 1, 1, 0]);
});
