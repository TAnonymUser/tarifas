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
test('five ranks are in the street where a driver of the city has them, and not in the next one', async () => {
  const [{ STANDS }, { default: real }, { toX, toZ }] = await Promise.all(['../../game/stands.js', '../../../tools/cities/larissa-stands.mjs', '../../../tools/geo.mjs'].map((f) => import(f))), told = real.filter((r) => r[3]);
  assert.equal(told.length, 5);
  for (const [lat, lon, , [x, z]] of told) {
    const { e } = nav.nearest(x, z, 12, (o) => o.main), s = STANDS.find((o) => o.places.some((p) => nav.nearest(p.x, p.z, 6, (o) => o === e)));
    assert.ok(s && s.places.some((p) => Math.hypot(p.x - toX(lon), p.z - toZ(lat)) < 45), `${nav.names[e.name]?.[0]} ${x}, ${z}: CITY_ID=larissa node --import tsx tools/stands.mjs`);
  }
});
test('the traffic keeps out of the streets that are for buses and cabs, and a cab may go in', async () => {
  const { Flow } = await import('../../game/flow.js'), flow = new Flow(nav, 0);
  for (const [name, x, z] of [['Ελευθερίου Βενιζέλου', 150, -134], ['Μεγάλου Αλεξάνδρου', 14, 20], ['Μεγάλου Αλεξάνδρου', 18, 200]]) {
    const { e } = nav.nearest(x, z, 12, (o) => nav.names[o.name]?.[0] === name);
    assert.ok(e.main && !flow.leads(e, 1), `${name} ${x}, ${z}`);
    for (const o of nav.nodes[e.a].all) if (o !== e && o.cls < 5) for (const d of [1, -1]) assert.ok(!flow.goes(o, d).some((g) => g === e || g?.e === e), name);
  }
});
