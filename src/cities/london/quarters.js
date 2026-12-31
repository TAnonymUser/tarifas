// The parts of London with a look of their own (src/world/quarters.js). x is WEST here: src/side.js. The looks are those of the other cities, by number, and what makes them Greek is not used.
export const GREEKS = 11; // a number that no other city uses, so that none of their vines and terraces come along
const BRICK = [0x9a7a56, 0x8c6a4a, 0xa98a62, 0x7d5a40, 0xb08f68, 0x8f4a34], STUCCO = [0xf6f3ea, 0xf4efe2, 0xf8f6f0, 0xefe9da, 0xf6f3ea], STONE = [0xddd3bd, 0xd6cab0, 0xe3dac6, 0xcfc4ac];

export default [
  // Bayswater round Moscow Road and Saint Sophia
  [GREEKS, [[1700, -480], [2500, -480], [2500, 0], [1700, 0]], { palms: 0, paint: [...STUCCO, ...BRICK], awnings: [0.4, [0x1f4f8a, 0xf4f1e6, 0x1f4a36, 0x7a1f2b], true], sheets: [['ROOM TO LET', 'no parties, no uncles']], dishes: [['TODAY', 'moussaka', 'chips', 'moussaka and chips']] }],
];
export const PAINTS = { BRICK, STUCCO, STONE };
