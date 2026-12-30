// Lanes and taxi ranks as drivers of the city and photographs have them.
import assert from 'node:assert/strict';
import test from 'node:test';

process.env.CITY_ID = 'larissa'; // before anything asks which city it is: every test file is a process of its own
const [{ whole }, { stretch }, { PLACE }, { lines }] = await Promise.all(['halfup', 'renew', 'cities/index', 'halfup'].map((f) => import(`../../../tools/${f}.mjs`))), nav = whole();

test('streets have the lanes that photographs show, and no line where there is one lane only', () => {
  for (const s of PLACE.renewed) for (const e of stretch(nav, s)) {
    if (s.lanes) assert.equal(e.fwd.length, s.lanes, `${s.name} #${e.i}: CITY_ID=larissa node tools/renew.mjs`), assert.equal(lines(e).length, s.lanes - 1);
    if (s.speed) assert.equal(e.speed, s.speed);
    if (s.cabs) assert.ok(e.main, s.name);
  }
});
