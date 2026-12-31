// The terraces of London, built from about 1780 to 1890: houses in a row, four or five floors high and as wide as two or three windows, with a parapet that hides the roof, stacks of chimney pots between one and the next,
// and iron railings round the area before the basement. White stucco with a porch on columns (Bayswater, Belgravia), yellow stock brick over a white ground floor, or the red brick of Marylebone and Mayfair.
// Which kind goes by the place, so that a row is one row; no map says it. Called by chunk.worker.js as GROUND.folk; the windows are in terrace-look.js. Shapes and sizes are those of the kind and not of single houses.
import { rnd } from '../../../tools/grid.mjs';

export const LOW = 3.7, BAY = 2.5, PARAPET = 0.75;
export const STUCCO = 4, STOCK = 5, RED = 6, PORTLAND = 7, SHOPS = 4; // what stands in vBal.w for the wall shader; four more where the ground floor is shops
const WHITE = [0xf6f3ea, 0xf4efe2, 0xf8f6f0, 0xf3ecdc], YELLOW = [0x9c7d58, 0x8f7050, 0xa88a63, 0x86694c], REDS = [0x8e4630, 0x9a4f36, 0x823f2d], PALE = [0xdedacd, 0xd6d1c3, 0xe4e0d5, 0xcfcabd];
const BLOCK = 420; // square metres: from here on it is no house in a row but a hotel, a department store or a block of flats
const PLAIN = 0, BARS = 1, ORNATE = 2, IRON = 0x17181a, STONE = 0xefe9da, SLATE = 0x4d525b, POT = 0xb5653f;
const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(r * a.length))];
/** The same for some ninety metres round: rows were built by one man at a time. */
function patch(x, z, size, k) {
  const u = x / size, v = z / size, i = Math.floor(u), j = Math.floor(v), s = (t) => t * t * (3 - 2 * t), a = s(u - i), b = s(v - j), at = (p, q) => rnd(i + p + 5000, j + q + 5000, k);
  return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b;
}

/** Makes a house one of them. x, z: where it stands. */
export function mark(b, works, x, z) {
  if (b.style !== 1 || b.levels < 2 || b.levels > 11) return;
  const n = patch(x, z, 95, 861), white = x > 900 ? 0.56 : 0.34, big = b.area >= BLOCK, q = rnd(b.seed, 865), kind = big ? (x > 500 ? (q < 0.46 ? STUCCO : q < 0.8 ? RED : PORTLAND) : q < 0.6 ? PORTLAND : q < 0.9 ? RED : STUCCO) : n < white ? STUCCO : n < (x > 900 ? 0.8 : 0.6) ? STOCK : RED; // white in the west, red and yellow in Marylebone, Mayfair and Soho; the large ones of the West End of Portland stone
  const busy = b.rings[0].reduce((m, q) => Math.max(m, q[3] || 0), 0), ring = b.rings[0];
  b.folk = { w: kind, shops: big ? busy > 1 : busy > 0, big, attic: b.rings.length === 1 && b.levels > 2 && (big ? ring.length <= 10 && q < 0.75 : ring.length === 4 && b.area < 230 && patch(x, z, 60, 862) < 0.5) };
  b.tiled = {}, (b.kept = true);
  b.height = LOW + 3.15 * (b.levels - 1);
  b.paint = pick(kind === STUCCO ? WHITE : kind === PORTLAND ? PALE : kind === STOCK ? YELLOW : REDS, patch(x, z, 40, 863) * 0.7 + rnd(b.seed, 864) * 0.3);
}
/** The windows of a wall. The door is at one end, as it is in a terrace. */
export const wall = (b, flag, n) => ({ flag, n, b0: 0, b1: 0, door: flag === 1 ? 1 : 0 });
/** What is in bay k of a ground floor: bayOf in src/world/signs.js. The same sums as in `choose` in terrace-look.js. */
export function bay(b, w, k) {
  if (!b.folk.shops || w.flag !== 1 || (k === 0 && w.n > 2)) return k === 0 ? 'd' : '';
  return ((k * 29 + (b.seed & 255) * 17) % 100) / 100 < 0.62 ? 't' : 'w';
}

/** How much pavement there is before each wall, before anything is drawn. */
export function ready(b, c, toKerb) {
  if (!b.folk || b.folk.room) return;
  const R = b.rings[0];
  b.folk.room = R.map((A, i) => { const B = R[(i + 1) % R.length]; return A[2] === 1 ? toKerb([(A[0] + B[0]) / 2, 0, (A[1] + B[1]) / 2]) : 0; });
}

const inner = (b) => {
  // the outline of the attic: the street side and the back lean in, and the walls to the neighbours go straight up
  const R = b.rings[0], n = R.length, mid = [0, 1].map((k) => R.reduce((s, q) => s + q[k], 0) / n);
  const lines = R.map((A, i) => { const B = R[(i + 1) % n], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; let nx = (B[1] - A[1]) / l, nz = -(B[0] - A[0]) / l; if ((mid[0] - A[0]) * nx + (mid[1] - A[1]) * nz > 0) (nx = -nx), (nz = -nz); return { nx, nz, c: A[0] * nx + A[1] * nz - (A[2] ? 1.05 : 0) }; });
  return R.map((_, i) => { const p = lines[(i + n - 1) % n], q = lines[i], d = p.nx * q.nz - p.nz * q.nx; return Math.abs(d) < 0.2 ? null : [(p.c * q.nz - q.c * p.nz) / d, (q.c * p.nx - p.c * q.nx) / d, R[i][2]]; });
};
const UP = 2.35;
/** What is seen from afar as well: the attic under its slates. True if there is a roof now; the flat one behind the parapet is that of every house. */
export function build(b, G) {
  const F = b.folk;
  if (!F?.attic) return false;
  const R = b.rings[0], T = inner(b), y0 = b.top, y1 = b.top + UP;
  if (T.some((q, i) => !q || Math.hypot(q[0] - R[i][0], q[1] - R[i][1]) > 3)) return (F.attic = false);
  for (let i = 0; i < R.length; i++) {
    const A = R[i], B = R[(i + 1) % R.length], C = T[(i + 1) % R.length], D = T[i], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, n = [(B[1] - A[1]) / l, -(B[0] - A[0]) / l], k = A[2] ? 0.41 : 0, m = Math.hypot(1, k);
    G.poly([[A[0], y0, A[1]], [B[0], y0, B[1]], [C[0], y1, C[1]], [D[0], y1, D[1]]], [n[0] / m, k / m, n[1] / m], null, A[2] ? SLATE : b.tint);
  }
  G.poly(T.map((q) => [q[0], y1, q[1]]), [0, 1, 0], null, 0x5a5d61);
  F.over = T;
  return true;
}

/** The stone and the iron of one wall on the street. S: the wall, as facadeProps in chunk.worker.js knows it. */
export function timber(P, b, S) {
  const F = b.folk, { i, len, at, N3, R3, LL, UP: TOP, DN, fine, ground } = S, y0 = b.y + LOW, room = F.room?.[i] || 0, n = Math.max(1, Math.round(len / BAY)), w = len / n, trim = F.w === STUCCO || F.w === PORTLAND ? b.tint : STONE;
  if (S.flag !== 1 || len < 2) return;
  const belt = (y, h, out, u0 = 0, u1 = len) => {
    P.quad(at(u0, out, y), at(u1, out, y), at(u1, out, y + h), at(u0, out, y + h), N3, PLAIN, trim);
    P.quad(at(u0, out, y + h), at(u1, out, y + h), at(u1, 0, y + h), at(u0, 0, y + h), TOP, PLAIN, trim);
    P.quad(at(u0, 0, y), at(u1, 0, y), at(u1, out, y), at(u0, out, y), DN, PLAIN, trim);
    if (fine) for (const [u, s] of [[u0, LL], [u1, R3]]) P.quad(at(u, s === LL ? 0 : out, y), at(u, s === LL ? out : 0, y), at(u, s === LL ? out : 0, y + h), at(u, s === LL ? 0 : out, y + h), s, PLAIN, trim);
  };
  belt(b.top - 0.32, 0.34, 0.34), belt(b.top + PARAPET - 0.02, 0.09, 0.09), belt(y0 - 0.16, 0.2, F.shops ? 0.22 : 0.12);
  if (b.levels > 3) belt(b.top - b.fh - 0.08, F.big ? 0.24 : 0.14, F.big ? 0.32 : 0.1);
  if (F.big && len > 9) {
    // flat columns through the floors between the shops and the cornice, in pairs of windows; red ones have bays that stand out instead
    const top = b.top - (b.levels > 3 ? b.fh + 0.1 : 0.34), h = top - y0 - 0.1;
    if (h > 3 && F.w !== STUCCO) for (let k = 0; k <= n; k += 2) { const u = Math.min(len - 0.32, Math.max(0.32, k * w)); P.box(at(u, 0.02, y0 + 0.05), S.R, S.F, F.w === RED ? 0.2 : 0.3, 0.13, h, PLAIN, trim); if (fine && F.w === PORTLAND) P.box(at(u, 0.03, top - 0.42), S.R, S.F, 0.4, 0.2, 0.36, PLAIN, trim); }
    if (h > 3 && F.w === RED) for (let k = 2; k + 1 < n; k += 5) bow(P, b, S, k * w + w * 0.02, (k + 1) * w - w * 0.02, y0 + 0.05, top, trim);
  }
  if (F.shops) return;
  // the balcony of the first floor, all along, for standing on and not for sitting
  if (F.w !== RED && F.w !== PORTLAND && len > 3.5) {
    const D = 0.62, y = y0 + 0.02;
    P.quad(at(0, D, y - 0.1), at(len, D, y - 0.1), at(len, D, y + 0.04), at(0, D, y + 0.04), N3, PLAIN, trim), P.quad(at(0, 0, y - 0.1), at(len, 0, y - 0.1), at(len, D, y - 0.1), at(0, D, y - 0.1), DN, PLAIN, trim), P.quad(at(0, D, y + 0.04), at(len, D, y + 0.04), at(len, 0, y + 0.04), at(0, 0, y + 0.04), TOP, PLAIN, trim);
    P.quad(at(0, D - 0.04, y + 0.04), at(len, D - 0.04, y + 0.04), at(len, D - 0.04, y + 0.88), at(0, D - 0.04, y + 0.88), N3, ORNATE, IRON, len / 1.3, 1);
  }
  const door = w / 2, deep = Math.min(1.5, room - 1.5);
  if (deep > 0.7) {
    // the porch: a slab on two columns, and the steps up to the door
    if (F.w === STUCCO) {
      const c = at(door, deep / 2, y0 - 0.75);
      P.box(c, S.R, S.F, 1.12, deep / 2, 0.42, PLAIN, trim), P.box(at(door, deep / 2, y0 - 0.33), S.R, S.F, 1.22, deep / 2 + 0.08, 0.1, PLAIN, trim);
      for (const s of [-1, 1]) { const u = door + s * 0.92, g = ground(u, deep - 0.2); P.box(at(u, deep - 0.2, g), S.R, S.F, 0.17, 0.17, y0 - 0.75 - g, PLAIN, trim), fine && (P.box(at(u, deep - 0.2, g), S.R, S.F, 0.23, 0.23, 0.22, PLAIN, trim), P.box(at(u, deep - 0.2, y0 - 0.93), S.R, S.F, 0.23, 0.23, 0.18, PLAIN, trim)); }
    }
    P.box(at(door, deep / 2, ground(door, 0.2)), S.R, S.F, 0.8, deep / 2, 0.14, PLAIN, 0xcfc9bc);
    // the railings of the area
    const O = Math.min(1.3, deep), from = w + 0.05;
    for (const [u0, u1] of [[from, len - 0.05]]) {
      if (u1 - u0 < 0.8) continue;
      const a = ground(u0, O), z = ground(u1, O);
      P.quad(at(u0, O, a), at(u1, O, z), at(u1, O, z + 1.12), at(u0, O, a + 1.12), N3, BARS, IRON, (u1 - u0) / 1.5, 1);
      P.quad(at(u0, 0, a), at(u0, O, a), at(u0, O, a + 1.12), at(u0, 0, a + 1.12), LL, BARS, IRON, 0.9, 1);
      if (fine) for (const u of [u0, u1]) P.thin(at(u, O, u === u0 ? a : z), at(u, O, (u === u0 ? a : z) + 1.3), 0.035, N3, R3, IRON);
    }
  }
}

/** A bay window through several floors, as the mansion blocks of red brick have them: white frames, and bands of brick between the floors. */
function bow(P, b, { at, N3, R3, LL, UP: TOP, DN }, u0, u1, y0, y1, trim) {
  const D = 0.75, s = 0.5, floors = Math.max(1, Math.round((y1 - y0) / b.fh)), h = (y1 - y0) / floors, sides = [[u0, 0, u0 + s, D, LL], [u0 + s, D, u1 - s, D, N3], [u1 - s, D, u1, 0, R3]];
  if (u1 - u0 < 1.6) return;
  const clay = [16, 8, 0].reduce((s, k) => s | (Math.round(((b.tint >> k) & 255) * 0.62) << k), 0); // the bricks of the wall have dark ones and joints among them (terrace-look.js), a plain colour has not
  for (let k = 0; k < floors; k++) for (const [a, p, c, q, n] of sides) {
    const y = y0 + k * h, mix = (t, f) => at(a + (c - a) * t + 0, p + (q - p) * t, f), N = n === N3 ? N3 : [N3[0] + n[0], 0, N3[2] + n[2]].map((v) => v * 0.7071);
    P.quad(mix(0, y), mix(1, y), mix(1, y + h * 0.3), mix(0, y + h * 0.3), N, PLAIN, clay), P.quad(mix(0, y + h * 0.3), mix(1, y + h * 0.3), mix(1, y + h * 0.92), mix(0, y + h * 0.92), N, PLAIN, 0xf1eee6), P.quad(mix(0, y + h * 0.92), mix(1, y + h * 0.92), mix(1, y + h), mix(0, y + h), N, PLAIN, trim);
    const l = Math.hypot(c - a, q - p), m = l > 1 ? 2 : 1, out = [N[0] * 0.012, N[2] * 0.012];
    for (let g = 0; g < m; g++) for (const [v0, v1] of [[0.34, 0.6], [0.625, 0.885]]) { const t0 = (g + 0.09 / (l / m)) / m, t1 = (g + 1 - 0.09 / (l / m)) / m, pane = [mix(t0, y + h * v0), mix(t1, y + h * v0), mix(t1, y + h * v1), mix(t0, y + h * v1)].map(([x, y_, z]) => [x + out[0], y_, z + out[1]]); P.quad(...pane, N, PLAIN, 0x1f2a31); }
  }
  P.quad(at(u0, 0, y1), at(u0 + s, D, y1), at(u1 - s, D, y1), at(u1, 0, y1), TOP, PLAIN, trim), P.quad(at(u1, 0, y0), at(u1 - s, D, y0), at(u0 + s, D, y0), at(u0, 0, y0), DN, PLAIN, trim);
}

/** The chimneys, on the walls between the houses, and the windows of the attic. */
export function above(P, b, fine) {
  const F = b.folk, R = b.rings[0], n = R.length;
  if (!F) return;
  const col = F.w === STUCCO ? 0xa88a63 : b.tint, base = b.top + (F.attic ? UP - 0.3 : 0);
  let many = 0;
  R.forEach((A, i) => {
    const B = R[(i + 1) % n], l = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (A[2] || l < 5 || many > 1) return;
    many++;
    const r = [(A[0] - B[0]) / l, (A[1] - B[1]) / l], f = [-r[1], r[0]];
    for (const t of l > 9 ? [0.3, 0.72] : [0.5]) {
      const x = B[0] + r[0] * l * t - f[0] * 0.3, z = B[1] + r[1] * l * t - f[1] * 0.3, h = 1.5 + 0.4 * rnd(b.seed, i, 871) + (F.attic ? 0 : 0.7);
      P.box([x, base, z], r, f, 0.95, 0.28, h, PLAIN, col);
      if (fine) P.box([x, base + h, z], r, f, 1.02, 0.35, 0.1, PLAIN, 0xb8aa90);
      if (fine) for (const u of [-0.66, -0.22, 0.22, 0.66]) P.box([x + r[0] * u, base + h + 0.1, z + r[1] * u], r, f, 0.1, 0.1, 0.42 + 0.14 * rnd(b.seed, u * 100 + i * 7, 872), PLAIN, POT);
    }
  });
  if (!F.attic) return;
  R.forEach((A, i) => {
    const B = R[(i + 1) % n], l = Math.hypot(B[0] - A[0], B[1] - A[1]), some = Math.max(1, Math.round(l / BAY) - (l > 6 ? 1 : 0));
    if (A[2] !== 1 || l < 3) return;
    const r = [(A[0] - B[0]) / l, (A[1] - B[1]) / l], f = [-r[1], r[0]];
    for (let k = 0; k < some; k++) {
      const u = (l * (k + 0.5)) / some, at = (o, y) => [B[0] + r[0] * u + f[0] * o, b.top + y, B[1] + r[1] * u + f[1] * o];
      P.box(at(-0.75, 0.45), r, f, 0.56, 0.45, 1.45, PLAIN, 0x62676f, PLAIN, 0xf1eee6);
      const g = at(-0.285, 0.62), s = (v, y) => [g[0] + r[0] * v, g[1] + y, g[2] + r[1] * v];
      for (const [v0, v1] of [[-0.42, -0.03], [0.03, 0.42]]) P.quad(s(v0, 0), s(v1, 0), s(v1, 1.08), s(v0, 1.08), [f[0], 0, f[1]], PLAIN, 0x1b2329);
    }
  });
}
