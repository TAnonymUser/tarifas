// What one needs to drive in London. See ../athens/roads.js.
import { CAUSES, MARCHES, MARKETS, WEEK } from './closed.js';
import { DARK } from './dark.js';
import { NARROW } from './narrow.js';
import { DOORS, EXTRA, GUARDED, HAUNTS, PLACES, SIGHTS, SOUTHERN, TOWARDS } from './doors.js';
import { STANDS } from './stands-map.js';

/** Where a shift may start. x is WEST: src/side.js. */
export const SPAWNS = [['Moscow Road', 2104, -245]];

export default {
  start: { x: 2104, z: -245, street: 'Moscow Road' },
  spawns: SPAWNS,
  lifts: [], streets: 0, narrow: NARROW, dark: DARK,
  abreast: 2,
  /** Before the lights of the larger streets there is a box for bicycles, so many metres long: cars wait behind it. */
  bikes: 4,
  beyond: {},
  level: null,
  bans: () => import('./bans.js'),
  markets: MARKETS, week: WEEK, marches: MARCHES, causes: CAUSES,
  /** The police have better things to do: no αλκοτέστ and no bloka in London. */
  checks: [],
  stands: STANDS, fuel: [], garages: [],
  doors: DOORS, places: PLACES, haunts: HAUNTS, southern: SOUTHERN, guarded: GUARDED, towns: {}, sights: SIGHTS, extra: EXTRA, towards: TOWARDS,
  middle: 1300,
  south: null,
  lines: [],
};
