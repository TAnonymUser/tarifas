// The bus stops of London, for GROUND.stop (src/world/stops.js): a slim pole with a flag at its top, and a case with the timetable lower down. The ring with a bar across it belongs to Transport for London: here there is a bus instead.
const POLE = 0xd9d9d4, RED = '#c3161c', BLUE = '#14306e', PAPER = '#f5f4ef', SANS = '"Helvetica Neue", Arial, sans-serif';
const W = 254, H = 330, WIDE = 0.24, TALL = 0.312; // of the flag: pixels, and half of it in metres

export const stop = {
  high: H + 2,
  /** The roof is flat and hangs a little towards the back. */
  arch: [[0.85, 2.36], [0.45, 2.42], [0, 2.47], [-0.4, 2.5], [-0.7, 2.5]],
  pole(P, plain, at, r, f, sign) {
    P.box(at(0, 0, -0.2), r, f, 0.045, 0.045, 3.35, plain, POLE), P.box(at(0, 0, 0), r, f, 0.065, 0.065, 0.5, plain, 0x1b1d20), P.box(at(0, 0, 3.15), r, f, 0.055, 0.055, 0.04, plain, 0xa3161b);
    const mid = 0.06 + WIDE;
    P.box(at(0, mid, 2.44), r, f, 0.014, WIDE + 0.012, 2 * TALL + 0.03, plain, 0xbfc1bf);
    for (const s of [1, -1]) sign(s * 0.017, mid, 2.455 + TALL, WIDE, TALL, [-f[0] * s, -f[1] * s]);
    P.box(at(0, 0.02, 1.15), r, f, 0.03, 0.17, 0.52, plain, 0x2a2d30), P.box(at(0.031, 0.02, 1.19), r, f, 0.003, 0.14, 0.44, plain, 0xe9e8e2), P.box(at(-0.031, 0.02, 1.19), r, f, 0.003, 0.14, 0.44, plain, 0xe9e8e2);
  },
  plate(g, u, v, name, lines) {
    (g.fillStyle = PAPER), g.fillRect(u, v, W, H), (g.fillStyle = RED), g.fillRect(u, v, W, 138), (g.textAlign = 'center'), (g.textBaseline = 'middle');
    // the front of a bus with two decks
    (g.fillStyle = PAPER), g.beginPath(), g.roundRect(u + 90, v + 14, 74, 84, 8), g.fill(), (g.fillStyle = RED), g.fillRect(u + 97, v + 22, 60, 19), g.fillRect(u + 97, v + 50, 60, 23);
    for (const x of [99, 145]) g.fillRect(u + x, v + 81, 10, 8);
    (g.fillStyle = PAPER), g.fillRect(u + 96, v + 98, 13, 8), g.fillRect(u + 145, v + 98, 13, 8);
    (g.font = `700 24px ${SANS}`), g.fillText('BUS STOP', u + W / 2, v + 123, W - 30);
    (g.fillStyle = BLUE), (g.font = `700 23px ${SANS}`), g.fillText(name || 'Bus Stop', u + W / 2, v + 158, W - 16);
    const some = lines.slice(0, 9), cols = Math.min(3, Math.max(1, some.length)), w = (W - 16) / cols;
    some.forEach((l, k) => {
      const x = u + 8 + (k % 3) * w, y = v + 178 + Math.floor(k / 3) * 48;
      (g.fillStyle = /^N/.test(l) ? BLUE : RED), g.fillRect(x + 2, y, w - 4, 43), (g.fillStyle = PAPER), (g.font = `700 32px ${SANS}`), g.fillText(l.replace('*', ''), x + w / 2, y + 23, w - 12);
    });
  },
};
