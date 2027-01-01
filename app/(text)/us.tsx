import { seller } from '@/lib/seller';
import { MAIL } from '@/lib/site';

/** The day since which the company has the game and sells its passes. Before that it was one person. */
export const MOVED = '2 Ιανουαρίου 2027';
/** The day of the last change to what the two pages below say: move it along with every change that means something. */
export const CHANGED = MOVED;

/** Who makes the game. */
export async function Us() {
  return <p style={{ whiteSpace: 'pre-line' }}>{(await seller()).map((line) => line + '\n')}<a href={`mailto:${MAIL}`}>{MAIL}</a></p>;
}
