// The colour of a channel on the board of the wireless: how it goes from grey over yellow to red and back, and which strikes give it one.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { heat, recent, tint } from './heat';

const NOW = 1e12, min = (m: number) => NOW - m * 60e3, ago = (...mins: number[]) => tint(heat(mins.map(min), NOW));

test('none without a strike, yellow with one, red with three, and it fades within five minutes', () => {
  assert.deepEqual([ago(), ago(0), ago(0, 0, 0), ago(0, 0, 0, 0, 0)], [{ yellow: 0, red: 0 }, { yellow: 1, red: 0 }, { yellow: 1, red: 1 }, { yellow: 1, red: 1 }]);
  assert.deepEqual([ago(2.5), ago(5), ago(60)], [{ yellow: 0.5, red: 0 }, { yellow: 0, red: 0 }, { yellow: 0, red: 0 }]);
  assert.ok(ago(0, 1).red > ago(1, 2).red, 'newer ones count for more');
  assert.deepEqual(ago(-1), ago(0), 'a clock that is a little behind makes nothing hotter');
});

test('those of the last minutes that count, each on its own channel', () => {
  const s = (city: string, channel: number, m: number, counts = true) => ({ city, channel, at: min(m), counts });
  assert.deepEqual(recent([s('athens', 1, 1), s('athens', 1, 4), s('patra', 2, 2), s('athens', 1, 6), s('athens', 2, 1, false)], NOW), { 'athens 1': [min(1), min(4)], 'patra 2': [min(2)] });
});
