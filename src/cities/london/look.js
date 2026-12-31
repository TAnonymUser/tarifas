// How London looks, apart from its map. See ../athens/look.js.
import life from './life.js';
import march from './march.js';
import { folk } from './terrace-look.js';
import talk from './talk.js';

export default {
  lean: [-0.0544, 0.007],
  seen: [],
  life, march, folk,
  metro: null,
  heavy: {
    double: true, // red, with an upstairs
    buses: ['3 PICCADILLY - NEVER MIND', '9 HAMMERSMITH', '23 WESTBOURNE PARK', '94 ACTON GREEN', '148 WHITE CITY', '274 LANCASTER GATE', '390 VICTORIA', 'SORRY NOT IN SERVICE'],
    trolleys: [],
    coaches: ['OXFORD', 'BRIGHTON', 'ATHENS VIA DOVER', 'PRIVATE HIRE'],
    boards: ['HERCULES REMOVALS', 'FRESH FISH DAILY', 'SCONES & SONS', 'WINDOWS, REGRETTABLY', 'TEA FOR THE TRADE', 'SKIP HIRE', 'PARCELS, EVENTUALLY', 'WASTE & RECYCLING'],
  },
  marble: false,
  climber: 'vine',
  /** How thick the air is, a day for each of these. */
  airs: [1.6, 1.2, 2.4, 1.4, 3.4],
  degrees: [5.5, 6, 8, 10.5, 14, 17, 19.5, 19, 16, 12.5, 8.5, 6],
  says: {},
  town: 'CITY OF WESTMINSTER',
  hills: null,
  slogans: talk.walls,
  /** St James's, St George's, St Martin's, Saint Sophia. */
  bells: [[-1550, 160], [-1080, -260], [-2230, 130], [2175, -205]],
};
