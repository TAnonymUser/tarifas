// What makes the streets of London those of London, and that no other city pays for it.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

process.env.CITY_ID = 'london'; // before anything asks which city it is
globalThis.location = new URL('http://localhost/?q=light');
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const { CHUNK, X0, Z0 } = await import('../../../tools/geo.mjs'), look = (await import('./look.js')).default, posts = await import('./posts.js'), terrace = await import('./terrace.js');
const MAP = new URL('../../../public/london/map/c/', import.meta.url), Q = 1 / 50, RED = 128, YELLOW = 1;

/** A section of a piece of the map, as numbers. */
const pieces = readdirSync(MAP).map((f) => {
  const b = readFileSync(new URL(f, MAP)), l = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + l)), [i, j] = f.split('.')[0].split('_').map(Number);
  return { i, j, of: (name) => { const s = head.s[name]; return s ? new Int16Array(b.buffer.slice(b.byteOffset + 4 + l + s[1], b.byteOffset + 4 + l + s[1] + s[2] * 2)) : []; } };
});
/** Metres of line of one colour within so many metres of a place. */
const painted = (x, z, r, bit) => pieces.reduce((sum, p) => { const m = p.of('mark'), ox = X0 + p.i * CHUNK, oz = Z0 + p.j * CHUNK; for (let k = 0; k < m.length; k += 6) if (m[k + 5] & bit && Math.hypot(ox + m[k] * Q - x, oz + m[k + 1] * Q - z) < r) sum += Math.hypot(m[k + 2] - m[k], m[k + 3] - m[k + 1]) * Q; return sum; }, 0);

test('no red line, partition, slab or colour of London is in the look of another city', async () => {
  const own = ['divide', 'paint', 'tar', 'fresh', 'flags', 'kept', 'shell', 'amber'];
  for (const k of own) assert.ok(look[k], k);
  for (const city of ['athens', 'thessaloniki', 'patra', 'larissa', 'volos']) { const other = (await import(`../${city}/look.js`)).default; for (const k of own) assert.equal(other[k], undefined, `${city}: ${k}`); }
});

test('Park Lane has red lines at its kerbs, and Moscow Road yellow ones', () => {
  const at = (lat, lon) => [-(lon + 0.159) * 69350, -(lat - 51.51) * 111250];
  assert.ok(painted(...at(51.508, -0.1548), 60, RED) > 100, 'Park Lane');
  assert.equal(painted(...at(51.5122, -0.1868), 60, RED), 0), assert.ok(painted(...at(51.5122, -0.1868), 60, YELLOW) > 60, 'Moscow Road');
});

test('there is a fence round the parks, and a cab does not get through it', () => {
  let fences = 0, beacons = 0;
  for (const p of pieces) {
    const s = { own: p.of('own'), iron: p.of('iron') };
    posts.tend({ s, ox: X0 + p.i * CHUNK, oz: Z0 + p.j * CHUNK }, p.i, p.j);
    (fences += s.iron.length / 6), (beacons += s.own.length / 4);
    assert.equal(posts.walls(p.i, p.j).length, s.iron.length / 6 + s.own.length / 4);
  }
  assert.ok(fences > 1500, `${fences} stretches`), assert.ok(beacons > 60, `${beacons} beacons`);
});

test('every large building is of a kind that the wall shader knows', () => {
  const seen = new Set();
  for (let seed = 1; seed < 400; seed++) {
    const ring = [[0, 0, 1, 2], [30, 0, 0, 0], [30, 20, 0, 0], [0, 20, 0, 0]], b = { style: 1, levels: 6, area: 600, seed, y: 0, rings: [ring] };
    terrace.mark(b, false, seed * 7 - 1400, seed * 3);
    assert.ok(b.folk.w >= terrace.STUCCO && b.folk.w <= terrace.PORTLAND), seen.add(b.folk.w);
  }
  assert.deepEqual([...seen].sort(), [terrace.STUCCO, terrace.RED, terrace.PORTLAND]);
  assert.ok(terrace.PORTLAND < 7.5 && terrace.STUCCO + terrace.SHOPS > 7.5, 'what `choose` in terrace-look.js takes for a house with shops');
});

test('in the mirror nothing of the partition stands before the face of a passenger', async () => {
  const THREE = await import('three'), kit = await import('../../cab/kit.js'), { Box3, Matrix4, Vector3, Ray } = THREE, parts = [], M = new Proxy({}, { get: () => ({}) });
  look.divide({ THREE, ...kit }, (g, mat, x = 0, y = 0, z = 0) => { g.applyMatrix4(new Matrix4().makeTranslation(x, y, z)), g.computeBoundingBox(), parts.push({ box: g.boundingBox, clear: !!mat.transparent }); return {}; }, M);
  const mirror = new Vector3(0.325, 1.338, -0.045);
  for (const side of [1, -1]) for (const [dy, dz] of [[0, 0], [0.06, 0.05], [0.06, -0.05], [-0.1, 0]]) {
    const to = new Vector3(-1.115, 1.262 + dy, side * 0.262 + dz), ray = new Ray(mirror, to.clone().sub(mirror).normalize()), hit = parts.filter((p) => !p.clear && ray.intersectBox(p.box, new Vector3()));
    assert.equal(hit.length, 0, `${side} ${dy} ${dz}: ${JSON.stringify(hit.map((p) => p.box))}`);
  }
  assert.ok(parts.some((p) => p.clear), 'there is glass in it');
  assert.ok(new Box3().setFromPoints(parts.flatMap((p) => [p.box.min, p.box.max])).max.x < -0.7, 'behind the headrest of the driver');
});
