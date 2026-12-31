// London, for the tools that make its map: what no map data says, and what this city has that others do not. What each of these is: athens.mjs.
// Mirrored: x goes WEST here (src/side.js), so Moscow Road has a positive x and Trafalgar Square a negative one.
import * as G from '../geo.mjs';

/** How many floors a house has, in quarters of a floor (0 to z), a letter for each square of 250 m, by tools/planet/heights.py with LEFT=1. See thessaloniki.mjs. */
const FLOORS = `
ospoqnnolimmmmkmmkjlkomj
oxrjlnoohknonmomppmljkol
qrommporloooonmmmppsnmnl
rnnpporqpqoonopmnooppnkk
uononppqonmnpolkomsqnmij
tpnpppopplnnnoljnmnqjmjk
qppopnnpkmmpefginonnkkjj
mnoorqproopkcefiiigdfihk
lhnkjpoqqpnlmmoljjjjjjhk
mhmmnmkgnmooqmppmnnnmhhi
qnjlqrrmmklnpmmomnkhjojk
nkjltutnolmnmomhkmmijihg`.trim().split('\n');
const story = (i, j) => parseInt(FLOORS[Math.min(Math.max(j, 0), FLOORS.length - 1)][Math.min(Math.max(i, 0), FLOORS[0].length - 1)], 36) / 4;
/** The four squares round a place, mixed. */
function levels(x, z) {
  const u = (x - G.X0) / G.CHUNK - 0.5, v = (z - G.Z0) / G.CHUNK - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  return Math.min(6, (story(i, j) * (1 - a) + story(i + 1, j) * a) * (1 - b) + (story(i, j + 1) * (1 - a) + story(i + 1, j + 1) * a) * b);
}

/** [name on the map, kind, how a passenger says it in Greek, in English, where] */
const FAMOUS = [
  ['Greek Orthodox Cathedral of St Sophia', '', 'στην Αγία Σοφία, στη Moscow Road', 'Saint Sophia, the Greek cathedral', [51.51188, -0.19035]],
  ['Trafalgar Square', '', 'στην Τραφάλγκαρ', 'Trafalgar Square', [51.50804, -0.12807]],
  ['Marble Arch', '', 'στο Μαρμπλ Αρτς', 'Marble Arch', [51.51316, -0.15895]],
  ['The Ritz London', '', 'στο Ριτζ', 'the Ritz', [51.50707, -0.14153]],
  ['Piccadilly Circus', '', 'στο Πικαντίλι Σέρκους', 'Piccadilly Circus', [51.51005, -0.13449]],
  ['Speakers’ Corner', '', 'στη γωνία των ρητόρων, στο Χάιντ Παρκ', 'Speakers’ Corner', [51.51263, -0.15951]],
  ['Queensway', '', 'στο Κουίνσγουεϊ', 'Queensway station', [51.51045, -0.18715]],
  ['Lancaster Gate', '', 'στο Λάνκαστερ Γκέιτ', 'Lancaster Gate station', [51.51174, -0.17557]],
  ['London Paddington', 'station', 'στον σταθμό του Πάντινγκτον', 'Paddington station', [51.51609, -0.17694], [51.51570, -0.17560]],
  ['Selfridges', '', 'στα μεγάλα μαγαζιά της Όξφορντ', 'the big shops on Oxford Street', [51.51443, -0.15279]],
  ['Royal Academy of Arts', '', 'στη Βασιλική Ακαδημία', 'the Royal Academy', [51.50936, -0.13945]],
  ['Hyde Park Corner', '', 'στο Χάιντ Παρκ Κόρνερ', 'Hyde Park Corner', [51.50270, -0.15270]],
  ['Royal Albert Hall', '', 'στο Ρόιαλ Άλμπερτ Χολ', 'the Royal Albert Hall', [51.50100, -0.17744]],
  ['National Gallery', '', 'στην Εθνική Πινακοθήκη', 'the National Gallery', [51.50887, -0.12834]],
];

/** Trees of the parks and squares that mappers have drawn stand; between them the streets are bare, but for the planes of the wide ones. */
export default {
  spelt: {}, latin: (name) => name,
  unbuilt: /(?!)/,
  landmarks: [],
  /** Whatever is no office and not large is one of the terraces: brick or white stucco, built between 1780 and 1880 (src/cities/london/terrace.js). */
  old: () => true,
  storeys: (x, z, seed, area) => Math.max(2, Math.min(6, Math.round(levels(x, z) - 0.4 + (G.rnd(seed, 2) - 0.5) * 0.8 - (area < 45 ? 1.4 : 0)))),
  /** Large ones are of stone, from the time of King Edward, and so are many offices. */
  grand: (name, area, x, z, style, r) => (style === 0 && area >= 420) || (style === 2 && r < 0.62),
  low: () => false,
  shed: () => false,
  levels,
  land() {},
  mounds: [],
  tended: () => false,
  strolled: [],
  peaks: [['Moscow Road', 51.5119, -0.1893], ['Marble Arch', 51.5132, -0.1590], ['Hyde Park Corner', 51.5027, -0.1527], ['Trafalgar Square', 51.5080, -0.1281]],
  ridges: 0.0025,
  famous: FAMOUS,
  tall: /^(Park Lane)$/,
  /** London planes and limes; no olive, no palm, no bitter orange. */
  trees: { avenue: [0.72, 1], main: [0.7, 1], small: [0.5, 1], single: [0.7, 1], grove: [0.04, 0.05, 0.05, 0.72, 0.72], slim: 1 },
  rows: true,
  leafy: /^(Park Lane|Bayswater Road|The Mall)$/,
  kiosks: { many: 0, apart: () => 1e9 },
  divided: [{ name: /^(Park Lane)$/, kind: 0 }],
  openAir: [],
  /** The wires are under the street. */
  poles: () => 0,
  buses: '',
  psv: false,
  steady: true,
  laned: true,
  metro: { lines: {}, line: [], latin: {}, short: {}, old: new Set(), house: new Set(), posts: [], open: {} },
  signs: { places: {
    westend: ['West End', 'West End', -0.1320, 51.5105, /^West End/i], marble: ['Marble Arch', 'Marble Arch', -0.1590, 51.5132, /^Marble Arch/i], paddington: ['Paddington', 'Paddington', -0.1755, 51.5160, /^Paddington/i],
    notting: ['Notting Hill', 'Notting Hill', -0.1960, 51.5090, /^Notting Hill/i], victoria: ['Victoria', 'Victoria', -0.1480, 51.4970, /^Victoria/i], knights: ['Knightsbridge', 'Knightsbridge', -0.1620, 51.5015, /^Knightsbridge/i],
  }, avenues: [
    [/^Bayswater Road$/, 'westend notting marble'], [/^Park Lane$/, 'victoria marble knights'], [/^Piccadilly$/, 'westend knights'], [/^(Edgware Road|Sussex Gardens)$/, 'paddington marble'], [/^(Knightsbridge|Kensington Road)$/, 'westend knights'],
  ] },
  courts: [],
  fast: () => false,
  wild: { suburbs: -99999, lawn: () => false, port: [] },
  boats: { rich: [], port: [0, 0, 0] },
  round: true,
  sunk: (t) => t.location === 'underground' || parseInt(t.layer) < 0,
  passable: true,
};
