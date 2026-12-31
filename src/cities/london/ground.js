// What the workers lay over the map of London. See ../athens/ground.js.
import { ARROWS, CINEMAS, ENDS, GUIDES, OVER, WAYS } from './avenues-map.js';
import { RAILS } from './dividers.js';
import { GREENS } from './greens-map.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';
import * as terrace from './terrace.js';
import * as things from './things.js';
import { STANDS } from './stands-map.js';
import { LOCAL, TRADES } from './trades.js';

export default {
  stands: STANDS, fuel: [], garages: [],
  gone: {}, known: {}, rim: {}, seen: {},
  levels: '', shut: [],
  /** Nothing here is written in Greek but what is in `local`: the shops that all Greek cities have are left out (src/world/signs.js). */
  abroad: true,
  quarters: false, trades: TRADES, local: LOCAL, says: {},
  /** The name of a street at its corner: black on white, with the district in red. */
  plate(g, w, h, name, x) {
    (g.fillStyle = '#17181a'), g.fillRect(0, 0, w, h), (g.fillStyle = '#f6f5f0'), g.fillRect(3, 3, w - 6, h - 6), (g.textAlign = 'center'), (g.fillStyle = '#17181a');
    (g.font = '700 31px "Helvetica Neue", Arial, sans-serif'), g.fillText(name.toUpperCase().replace(/’S\b/g, '’S'), w / 2, 35, w - 24);
    (g.font = '700 15px "Helvetica Neue", Arial, sans-serif'), (g.fillStyle = '#b5141b'), g.fillText(x > 750 ? 'W2   CITY OF WESTMINSTER' : x > -1500 ? 'W1   CITY OF WESTMINSTER' : 'SW1   CITY OF WESTMINSTER', w / 2, 55, w - 24);
  },
  folk: terrace,
  rails: RAILS, greens: GREENS, stairs: {}, bollards: {}, free: {}, yards: { GROVES, LINES, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, ways: WAYS, ends: ENDS, guides: GUIDES, cinemas: CINEMAS,
  works: { NAMES: [], RINGS: [], LINES: [], BOARDS: [], THINGS: [], SPRAYS: [], WORDS: [] },
  sites: [things],
};
