// Cabs of their own (src/game/deed.js): who has one, its plate, and what stands on its doors. The game money for it is taken in the browser, where all of it is; here is the one thing that counts, whether they have driven for it, and that no two have the same plate.
import { sql } from 'drizzle-orm';
import { deeds } from '../db/schema';
import { CITIES } from '../src/cities/all.js';
import { PLATE, PRICE, TRIES, common, lettering, strike } from '../src/game/deed.js';
import { mapOf } from '../src/cities/signs.js';
import type { Id } from './city';
import { db, rows } from './db';
import { count } from './guard';
import { extremist, slurs } from './shield';
import type { Kind } from './talk/lettering';
import { veterans } from './veterans';
import { why } from './why';

export type Deed = { plate: string; text: string; shut?: true };
/** Why nothing came of it: what WHY in src/game/deed.js has words for. rank, money: by our books they have not driven enough for it yet. none: they have no cab of their own. */
export type No = Exclude<Kind, 'none'> | 'signs' | 'many' | 'shut' | 'late' | 'rank' | 'money' | 'none';

const lettersOf = (city: Id): string => CITIES[mapOf(city) as keyof typeof CITIES].plates.cabs;
let taken: Set<string> | null = null;
const COMMON = () => (taken ??= new Set(Object.values(CITIES).flatMap((c) => common(c.plates.cabs)))); // an owner drives in all cities

const read = async (player: string) => (await rows<{ plate: string; text: string; shut: boolean }>(sql`select plate, text, shut from deeds where player_id = ${player}`))[0];
export async function deed(player: string): Promise<Deed | null> {
  const is = await read(player);
  return is ? { plate: is.plate, text: is.text, ...(is.shut && { shut: true as const }) } : null;
}
/** They have the money in their browser and want it. new: it is theirs from now on, and the page takes the money. Whoever asks again gets the same one. */
export async function buy(player: string, city: Id, chance = Math.random): Promise<{ deed: Deed; new?: true } | { no: No }> {
  const had = await deed(player);
  if (had) return { deed: had };
  if (!(await veterans([player])).length) return { no: 'rank' };
  const [{ brought }] = await rows<{ brought: number }>(sql`select coalesce(sum(greatest(fare + tip + story - coalesce(cut, 0), 0)), 0)::float8 as brought from rides where player_id = ${player} and outcome = 'paid'`);
  if (brought < PRICE) return { no: 'money' };
  const d = await db();
  for (let i = 0; i < 40; i++) {
    const plate = strike(i < 20 ? lettersOf(city) : 'ABEHZIKMNOPTYX', chance); // once a town has given out nearly all of its own it borrows
    if (!PLATE.test(plate) || COMMON().has(plate)) continue;
    if ((await d.insert(deeds).values({ playerId: player, plate, city }).onConflictDoNothing().returning({ plate: deeds.plate })).length) {
      await tell(), await count({ 'deed:new': 1 });
      return { deed: { plate, text: '' }, new: true };
    }
    const now = await deed(player); // two pages at once
    if (now) return { deed: now };
  }
  throw new Error('no plate');
}
/** The cities look at once. */
const tell = () => rows(sql`select pg_notify('city', '')`);

const NUMBERS = /(?<!\d)(?:14\D*)?88(?!\d)/; // of the Nazis. Whoever was born in 1988 can write all of it
/** What it may be without asking anybody. */
export const plainly = (text: string): 'hate' | null => (NUMBERS.test(text) || extremist(text, 0, []) || slurs(text) ? 'hate' : null);
/** Another text for the doors, or '' for none. ask: the small Claude (`lettering` in lib/talk/services.ts). Nothing stands there that was not checked: if nobody answers, the one before stays. */
export async function write(player: string, said: string, ask: (text: string) => Promise<Kind>): Promise<{ deed: Deed } | { no: No }> {
  const had = await deed(player), text = lettering(said);
  if (!had) return { no: 'none' };
  if (text === null) return { no: 'signs' };
  if (text === had.text) return { deed: had };
  if (text) {
    if (had.shut) return { no: 'shut' };
    const [turn] = await rows(sql`
      update deeds set tries = case when tries_at > now() - interval '1 day' then tries + 1 else 1 end, tries_at = case when tries_at > now() - interval '1 day' then tries_at else now() end
      where player_id = ${player} and (tries < ${TRIES} or tries_at is null or tries_at <= now() - interval '1 day') returning 1`);
    if (!turn) return { no: 'many' };
    const is = plainly(text) || (await ask(text).catch((e) => (console.warn('[door]', why(e)), 'late' as const)));
    await count({ [`door:${is}`]: 1 });
    if (is !== 'none') return { no: is };
  }
  const [now] = await rows(sql`update deeds set text = ${text} where player_id = ${player} and (not shut or ${text} = '') returning 1`); // an admin may have been quicker
  if (!now) return { no: 'shut' };
  await tell();
  return { deed: { ...had, text } };
}
/** An admin takes the text off, and they cannot write another one. Or they may again. False: they have no cab of their own. */
export async function wipe(player: string, shut: boolean) {
  const done = await rows(sql`update deeds set shut = ${shut}, text = case when ${shut} then '' else text end where player_id = ${player} returning 1`);
  if (done.length) await tell();
  return done.length > 0;
}
