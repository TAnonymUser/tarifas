// London: the few facts that every page, the city server and the tools need. What the others are for: src/cities/README.md.
import quarters from './quarters.js';

export default {
  id: 'london',
  of: 'ΛΟΝΔΙΝΟΥ',
  /** They drive on the left here. The map is laid out as in a mirror, x = metres WEST, everybody on it keeps to the right as in every other city, and whatever a person sees, hears, says or does with their hands is turned round at the edge: src/side.js. */
  left: true,
  /** Signs and dials are in miles. The game itself counts in km/h everywhere. */
  miles: true,
  /** The names of its streets are written one way only, in English: there is no Greek beside them (tools/planet/raw.mjs). */
  plain: true,
  /** The middle of the world, x = z = 0: Hyde Park Corner end of the park, half way between Moscow Road and Trafalgar Square. */
  lat: 51.51, lon: -0.159,
  /** From Notting Hill to the Strand, and from Marylebone down to Knightsbridge and St James's: what the first drive needs. */
  x0: -3000, z0: -1500,
  centre: { sheet: [0, 0, 24, 12], far: [0, 0, 5] },
  south: null,
  dytika: null,
  yard: () => false,
  sea: false,
  land: { half: 30000, net: 512 }, // flat, and nothing drawn on it yet: LOOK.hills
  cab: { shape: 'blackcab', paint: 0x0b0c0f, roof: null, line: [0.02, 0.02, 0.025], bonnet: 0x0b0c0f }, // black, and no line along the doors
  police: 'POLICE', // on white cars with a chequered band of blue and yellow
  poster: { cab: '#1b1d22', ink: '#f6f1e4', red: '#a3162a', warm: '#ffcf4a' },
  plates: { british: true, cars: 'LB LD LF LK LR LX', cabs: 'LV' },
  late: false,
  quarters,
  small: { x: -3000, z: -3000, size: 6000, picture: '/icons/london.svg' },
  heart: { x: 0, z: 0, round: 1500 },
  air: { city: 'London', meet: 'στη Moscow Road', names: ['Moscow Road', 'Bayswater', 'Hyde Park', 'Marble Arch', 'Oxford Street', 'Piccadilly', 'Trafalgar Square', 'Mayfair'] },
  heard: ['Moscow Road', 'Bayswater', 'Queensway', 'Hyde Park', 'Marble Arch', 'Park Lane', 'Oxford Street', 'Mayfair', 'Piccadilly', 'Soho', 'Trafalgar Square', 'Paddington', 'Notting Hill'],
  files: 'london/',
};
