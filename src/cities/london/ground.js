// What the workers lay over the map of London. See ../athens/ground.js.
import { ARROWS, CINEMAS, ENDS, GUIDES, OVER, WAYS } from './avenues-map.js';
import { RAILS } from './dividers.js';
import { GREENS } from './greens-map.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';
import * as terrace from './terrace.js';
import { STANDS } from './stands-map.js';
import { LOCAL, TRADES } from './trades.js';

export default {
  stands: STANDS, fuel: [], garages: [],
  gone: {}, known: {}, rim: {}, seen: {},
  levels: '', shut: [],
  /** Nothing here is written in Greek but what is in `local`: the shops that all Greek cities have are left out (src/world/signs.js). */
  abroad: true,
  quarters: false, trades: TRADES, local: LOCAL, says: {},
  folk: terrace,
  rails: RAILS, greens: GREENS, stairs: {}, bollards: {}, free: {}, yards: { GROVES, LINES, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, ways: WAYS, ends: ENDS, guides: GUIDES, cinemas: CINEMAS,
  works: { NAMES: [], RINGS: [], LINES: [], BOARDS: [], THINGS: [], SPRAYS: [], WORDS: [] },
  sites: [],
};
