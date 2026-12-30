import { maybeDb } from '@/lib/db';
import { IDS, cityOf } from '@/lib/city';
import { handy } from '@/lib/handy';
import { playing } from '@/lib/prompts';

// It takes a tenth of a second of a processor, so 600 pages that load again together stood still for half a minute when each had it made anew.
// A page keeps its answer until it is closed, so a few seconds more change nothing for what an admin takes out.
const none: Awaited<ReturnType<typeof playing>> = { said: [], greek: [], tourist: [], news: [] };
const words = Object.fromEntries(IDS.map((id) => [id, handy('prompts', () => playing(id), none, 20_000)]));

/** What passengers may bring up in the city that the page is in. An empty answer makes the game use the questions it came with. */
export async function GET(req: Request) {
  void req.headers; // at every request: what an admin takes out should soon be out
  try {
    if (await maybeDb()) return Response.json(await words[cityOf(new URL(req.url).searchParams.get('city'))](), { headers: { 'cache-control': 'no-store' } });
  } catch (e) {
    console.warn('[prompts]', (e as Error).message);
  }
  return Response.json(none, { headers: { 'cache-control': 'no-store' } });
}
