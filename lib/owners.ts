// Whose cab is their own, for the city server. A file of its own, because lib/deeds.ts knows all cities, and one of them has no room for that.
import { sql } from 'drizzle-orm';
import { rows } from './db';
import { settled } from './settings';
import { child } from './terms';

/** What the city tells the others who drive there. Of a child nothing: whoever is one is not to be known again by the same plate every day. */
export async function near(ids: string[]): Promise<Map<string, { plate: string; text: string }>> {
  if (!ids.length) return new Map();
  const [l, { quiet }] = await Promise.all([rows<{ id: string; plate: string; text: string }>(sql`select player_id as id, plate, text from deeds where player_id = any(${sql.param(`{${ids.join(',')}}`)}::uuid[])`), settled()]);
  return new Map(l.filter((r) => !child(quiet[r.id] || 0)).map(({ id, plate, text }) => [id, { plate, text }]));
}
