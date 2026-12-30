import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';

// what the modules want of a browser before they load
const G = globalThis;
G.location ??= new URL('http://localhost/?q=light');
G.localStorage ??= { getItem: () => null, setItem() {} };
G.matchMedia ??= () => ({ matches: false, addEventListener() {} });
G.document ??= { createElement: () => ({ style: {}, getContext: () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ data: new Uint8ClampedArray(4 << 16), addColorStop() {} })), set: (t, k, v) => ((t[k] = v), true) }) }) };

let M, build, character, look, seed = 11;
const chance = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
before(async () => {
  const from = await import('./passenger.js'), file = readFileSync(new URL('../../public/photo/passenger.bin', import.meta.url));
  ({ build, character } = from);
  ({ look } = await import('../actors/people.js'));
  M = from.read(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));
});
const made = (who) => { const work = build(M, who, { data: new Uint8Array(512 * 512 * 4).fill(255) }); for (;;) { const { done, value } = work.next(); if (done) return value; } };

test('the same person has the same face every time, and two people do not', () => {
  const a = look(chance), b = look(chance);
  assert.deepEqual(character(a), character(a));
  assert.notDeepEqual(character(a).shape, character(b).shape);
});

test('every kind of person can be put together', () => {
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const who = character(look(chance), i % 2 > 0);
    if (seen.has(who.hair) && seen.has(who.wear) && seen.has(who.glasses) && !(who.beard > 0.9 && !seen.has('beard'))) continue;
    for (const k of [who.hair, who.wear, who.glasses, who.beard > 0.9 ? 'beard' : '']) seen.add(k);
    const { g, eye } = made(who), { position: p, normal, part } = g.attributes;
    assert.ok(p.count < 40000, `${who.hair}: ${p.count} corners`);
    for (const v of p.array) assert.ok(Math.abs(v) < 1.3, 'nothing sticks out, and every number is one');
    for (const v of part.array) assert.ok(Number.isFinite(v));
    assert.equal(normal.count, p.count);
    assert.ok(g.index.array.every((n) => n < p.count));
    assert.ok(eye[0] > -0.05 && eye[0] < 0.03 && Math.abs(eye[1]) < 0.02 && eye[2] > 0.02 && eye[2] < 0.045, 'the eyes are where eyes are');
  }
  for (const k of ['long', 'crop', 'jacket', 'coat', 'beard']) assert.ok(seen.has(k), k);
});

test('the rare passengers can be put together too, with what they hold', async () => {
  const { LOOKS } = await import('./guests.js'), { GUESTS } = await import('../game/guests.js');
  assert.deepEqual(Object.keys(LOOKS).sort(), Object.keys(GUESTS).sort());
  for (const [name, { look }] of Object.entries(LOOKS)) {
    const { g } = made(character({ ...look, guest: name })), { position: p, part } = g.attributes;
    assert.ok(p.count < 40000, `${name}: ${p.count} corners`);
    for (const v of p.array) assert.ok(Number.isFinite(v));
    for (const v of part.array) assert.ok(Number.isFinite(v));
    assert.ok(g.index.array.every((n) => n < p.count));
  }
});

test('children and their parents can be put together, and a child looks like one', async () => {
  const { Pair } = await import('../game/pair.js'), { NAMES } = await import('../game/pairs.js'), pair = new Pair(null);
  for (const id of NAMES) for (const { look } of [pair.two(id), pair.two(id).mate]) {
    const who = character(look, true), { g } = made(who), { position: p } = g.attributes;
    assert.ok(p.count < 40000, `${id}: ${p.count} corners`);
    for (const v of p.array) assert.ok(Math.abs(v) < 1.3);
    if (look.young) assert.deepEqual([who.age, who.beard, who.bald, who.makeup, who.lipstick, look.hair.r < 0.15], [0, 0, 0, 0, null, true], id);
  }
});
test('two sit side by side, the second no nearer than a shoulder and lower if it is a child, and they turn to each other', async () => {
  const { Passenger } = await import('./passenger.js'), THREE = await import('three'), { Pair } = await import('../game/pair.js'), cabin = new THREE.Scene(), one = new Passenger(cabin), two = new Passenger(cabin, one), p = new Pair(null).two('mama');
  one.takes(M, { data: new Uint8Array(512 * 512 * 4).fill(255), t: null });
  assert.ok(one.seat(p.look, true) && two.seat(p.mate.look, true), 'what the first has fetched is there for the second');
  while (one.work || two.work) one.update(0.01, {}), two.update(0.01, {});
  // now and then either has a look at the road: over half a minute it is most of the time that counts
  const mostly = (is, a, b) => { let n = 0; for (let i = 0; i < 1000; i++) one.update(0.03, a), two.update(0.03, b), (n += is()); return n > 600; };
  assert.ok(mostly(() => one.now.head[0] < -0.2 && two.now.head[0] > 0.2, { voice: 0.5, beside: true }, { beside: true }), 'one to the left, the other to the right');
  assert.ok(one.mesh.position.z - two.mesh.position.z > 0.45 && two.mesh.position.y < one.mesh.position.y - 0.05 && two.mesh.scale.x < 0.9);
  assert.ok(mostly(() => two.now.to === two.sights.driver, {}, { beside: true, heard: true }), 'but to the driver, who speaks to them');
  two.seat(null), assert.equal(two.mesh.visible, false);
});
test('until the model has come, and if it never does, the second is a plain figure too and nothing breaks', async () => {
  const { Passenger } = await import('./passenger.js'), THREE = await import('three'), { Pair } = await import('../game/pair.js'), cabin = new THREE.Scene(), one = new Passenger(cabin), p = new Pair(null).two('giagia');
  one.seat(null);
  const two = new Passenger(cabin, one);
  assert.deepEqual([one.seat(p.look, true), two.seat(p.mate.look, true)], [false, false]);
  one.update(0.03, {}), two.update(0.03, { voice: 0.5 });
  assert.deepEqual([one.mesh.visible, two.mesh.visible], [false, false]);
});
test('a film may be the first to show them, before any time has passed', async () => {
  const { Passenger } = await import('./passenger.js'), THREE = await import('three'), one = new Passenger(new THREE.Scene());
  one.takes(M, { data: new Uint8Array(512 * 512 * 4).fill(255), t: null });
  one.seat(look(), true);
  while (one.work) one.update(0, {});
  one.update(0, {});
  assert.ok(one.mesh.visible);
});
