// Written by tools/lanes.mjs. The lanes are those of OpenStreetMap (ODbL)
/** Which way each lane before the lights leads: [number of the street, 1 against the way it is drawn, one figure per lane as in src/game/turns.js, where that is, which light each has if not all the usual one] */
export const LANES = [[92,1,"24",[-2561,-1094]],[1223,1,"22",[-2994,-364]],[1515,0,"26",[-2634,-984]],[1766,0,"22",[-2280,992]],[1893,0,"22",[-2290,755]],[1896,0,"24",[-2264,565]],[3220,0,"224",[-115,-1346]],[3456,0,"222",[-1068,-1560]],[3591,0,"224",[-437,-1452]],[6930,0,"26",[-870,564]],[6936,0,"122",[-895,555]],[7076,0,"32",[-1315,293]],[7109,0,"24",[-1285,260]],[7110,0,"22",[-1319,318]],[7393,0,"26",[-2226,437]],[8399,0,"11",[-1365,1068]],[9443,1,"32",[960,-1329]],[9445,0,"26",[941,-1311]],[9562,0,"226",[461,-1202]],[9580,0,"226",[377,-1221]],[10206,0,"226",[52,-1312]],[11629,0,"36",[459,-773]],[11634,0,"224",[579,-893]],[13170,0,"15",[714,1502]],[13184,0,"22",[717,1487]],[14816,0,"222",[2507,84]],[14817,0,"44",[2523,101]],[14818,0,"11",[2515,98]]];
/** Junctions with more than the two usual greens: [their number, which light stands for the first and the second of those] */
export const PLANS = [];
/** Their greens: seconds of a whole round, from, to */
export const GREENS = [];
/** Which lights have to be red there before people walk over the end of a street: [street, 1 for its beginning, lights] */
export const WALKS = [];
/** All their posts, in place of those in the pieces of the map: x, z in 1/50 m, where it looks in 1/1000, junction, light, 1 without a post of its own, metres of its arm, which arrow it shows, and the light and the arrow at the end of the arm if those are others */
export const POSTS = [];
