// How long the live voices of the passengers keep drivers waiting. They come from ElevenLabs, and on 1 January 2027 a streamer was the first to notice that they were late.
// Each copy of the web adds up its lines and writes them down every minute (app/talk/line.ts tells it how each went). When many are late the first admin gets one letter for as long as it lasts, and the first page of /admin says so.
import { sql } from 'drizzle-orm';
import { voices } from '../db/schema';
import { type Range, stretch } from './crowd';
import { db, maybeDb, rows } from './db';
import { enough } from './guard';
import { key } from './keys';
import { type Letter, button, carry, mails, mute, para, sheet } from './letters';
import { SITE } from './site';
import { SPEAKS, VOICE } from './talk/voices';
import { why } from './why';

/** wait: milliseconds from its last written word until the first sound, null: none came. broke: it stopped in the middle. open: how many this copy had open, with this one. */
export type Told = { wait: number | null; broke: boolean; open: number };
export const SLOW = 2000; // milliseconds: from here on a line is late
const MINUTE = 60e3, WITHIN = 5, CALM = 10; // minutes that are looked at: for whether it is bad, and for whether it is over
const FEW = 40; // lines: with fewer nobody can tell
const BAD = 0.1, WELL = 0.04; // which part is late, silent or broken. On a good evening it is about one in a hundred
const MOST = 6; // letters in a day, whatever happens

export type Minute = { n: number; slow: number; silent: number; broke: number; ms: number; open: number };
/** How many requests the whole account has at work at ElevenLabs, and how many it may have: over that they wait. Only the headers of an answer with sound say so, so this has one short word said, which costs a few letters. Whether the live lines of the game are in that count the docs do not say. */
export type Room = { held: number; most: number };
export async function room(get: typeof fetch = fetch): Promise<Room | null> {
  const own = key('ELEVENLABS_API_KEY');
  if (!own) return null;
  const r = await get(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE.anna}/stream`, { method: 'POST', signal: AbortSignal.timeout(10_000), headers: { 'xi-api-key': own, 'content-type': 'application/json' }, body: JSON.stringify({ text: 'Ναι.', model_id: SPEAKS }) });
  const of = (name: string) => Number(r.headers.get(name)) || 0, most = of('maximum-concurrent-requests'), held = Math.max(of('current-concurrent-requests'), of('workspace-concurrent-requests'));
  void r.body?.cancel().catch(() => {});
  if (!r.ok || !most) throw new Error(`ElevenLabs does not say how much room there is: ${r.status}`);
  return { held, most };
}
const ASKS = 5; // minutes between two such questions of one copy. Every minute while the voices are bad
let asked = 0;
const ask = async (now: number): Promise<Room | null> => {
  if (now - asked < ASKS * MINUTE && (await bad()) === null) return null;
  asked = now;
  return room().catch((e) => (console.warn('[voices]', why(e)), null));
};
const none = (): Minute => ({ n: 0, slow: 0, silent: 0, broke: 0, ms: 0, open: 0 });
let sum = none(), since = 0;
/** One line more. Nobody waits for it, and what goes wrong here is nobody else's trouble. */
export function told({ wait, broke, open }: Told, now = Date.now()) {
  since ||= now;
  sum.n++;
  if (wait === null) sum.silent++;
  else (sum.ms += wait), wait > SLOW && sum.slow++;
  if (broke) sum.broke++;
  sum.open = Math.max(sum.open, open);
  if (now - since < MINUTE) return;
  const m = sum;
  (sum = none()), (since = now);
  void (async () => { if (await maybeDb()) await note({ ...m, ...(await ask(now)) }, now), await watch(); })().catch((e) => console.warn('[voices]', why(e)));
}
export async function note(m: Minute & Partial<Room>, now = Date.now()) {
  const add = (col: 'n' | 'slow' | 'silent' | 'broke' | 'ms') => sql`${voices[col]} + excluded.${sql.identifier(col)}`;
  await (await db()).insert(voices).values({ ...m, ms: Math.round(m.ms), at: new Date(Math.floor(now / MINUTE) * MINUTE) })
    .onConflictDoUpdate({ target: voices.at, set: { n: add('n'), slow: add('slow'), silent: add('silent'), broke: add('broke'), ms: add('ms'), open: sql`greatest(${voices.open}, excluded.open)`, held: sql`greatest(${voices.held}, excluded.held)`, most: sql`coalesce(excluded.most, ${voices.most})` } });
}

/** held, most: requests of the whole account at ElevenLabs, and its limit. late: which part was late or silent. broke: which part stopped in the middle. wait: milliseconds on average. Null: nobody was spoken to. */
export type Lately = { n: number; late: number | null; broke: number | null; wait: number | null; open: number; held: number | null; most: number | null };
const SUMS = sql.raw(`coalesce(sum(n), 0)::int as n, (sum(slow + silent)::float8 / nullif(sum(n), 0))::float8 as late, (sum(broke)::float8 / nullif(sum(n), 0))::float8 as broke, (sum(ms)::float8 / nullif(sum(n - silent), 0))::float8 as wait, coalesce(max(open), 0)::int as open, max(held)::int as held, max(most)::int as most`);
export const lately = async (minutes = 15, now = Date.now()) => (await rows<Lately>(sql`select ${SUMS} from voices where at > ${new Date(now - minutes * MINUTE).toISOString()}::timestamptz and at <= ${new Date(now).toISOString()}::timestamptz`))[0];
export type Stretch = Lately & { from: number };
export async function past(days: Range): Promise<Stretch[]> {
  const { start, step } = stretch(days);
  const list = await rows<Lately & { i: number }>(sql`select floor((extract(epoch from at) * 1000 - ${start}::float8) / ${step}::float8)::int as i, ${SUMS} from voices where at >= ${new Date(start).toISOString()}::timestamptz group by 1 order by 1`);
  return list.map(({ i, ...m }) => ({ from: start + i * step, ...m }));
}

/** Since when the voices have been bad, if they still are. */
export const bad = async (): Promise<number | null> => (await rows<{ since: number }>(sql`select (value ->> 'since')::float8 as since from settings where key = 'voices' and value ->> 'over' is null`))[0]?.since ?? null;
const clock = (t: number) => new Date(t).toLocaleTimeString('el', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export function letter(l: Lately, now: number): Letter {
  const is = 'Οι φωνές των πελατών αργούν', of = (v: number | null) => `${Math.round((v || 0) * 100)}%`, to = `${SITE}/admin/system`;
  const says = `Στις ${clock(now)}, μέσα σε ${WITHIN} λεπτά, το ${of(l.late)} από ${l.n} απαντήσεις άργησε πάνω από ${SLOW / 1000} δευτερόλεπτα να ακουστεί ή δεν ακούστηκε καθόλου, και το ${of(l.broke)} κόπηκε στη μέση.${l.most ? ` Στην ElevenLabs είχαμε ως ${l.held} φωνές μαζί, με όριο ${l.most}.` : ''}`, then = 'Οι φωνές έρχονται από την ElevenLabs. Δείτε αν έχει βλάβη, και αν φτάσαμε το όριό της για φωνές την ίδια στιγμή. Άλλο γράμμα δεν έρχεται όσο κρατάει.';
  return { subject: is, text: `${is}\n\n${says}\n\n${then}\n\n${to}\n`, html: sheet(`<strong style="font-size:22px;line-height:1.25;font-weight:900">${is}</strong>`, `${para(says)}\n${para(then)}\n${button(to, 'Δείτε το σύστημα')}`) };
}
/** Looks at the last minutes, and writes to whoever was the first to have an account once they are bad. If the letter could not be sent, the next minute tries once more. */
export async function watch(now = Date.now(), { send = carry, can = mails }: { send?: typeof carry; can?: typeof mails } = {}): Promise<'well' | 'sent' | 'failed' | 'many' | 'nobody' | 'told'> {
  const l = await lately(WITHIN, now), part = Math.max(l.late || 0, l.broke || 0);
  if (l.n < FEW || part < BAD) {
    const calm = await lately(CALM, now);
    if (calm.n >= FEW && Math.max(calm.late || 0, calm.broke || 0) < WELL) await rows(sql`update settings set value = value || ${JSON.stringify({ over: now })}::jsonb, updated_at = now() where key = 'voices' and value ->> 'over' is null returning key`);
    return 'well';
  }
  const fresh = JSON.stringify({ since: now });
  await rows(sql`insert into settings (key, value) values ('voices', ${fresh}::jsonb) on conflict (key) do update set value = excluded.value, updated_at = now() where settings.value ->> 'over' is not null returning key`);
  const [to] = can() ? await rows<{ email: string }>(sql`select email from accounts where role = 'admin' order by created_at limit 1`) : [];
  if (!to) return 'nobody';
  const [first] = await rows<{ since: number }>(sql`update settings set value = value || ${JSON.stringify({ told: now })}::jsonb where key = 'voices' and value ->> 'told' is null returning (value ->> 'since')::float8 as since`); // of all copies that find out together only one gets this
  if (!first) return 'told';
  if (await enough('mail:voices', MOST)) return 'many';
  const went = await send(to.email, `voices/${first.since}`, letter(l, now)).catch((e) => (mute(why(e)), 'failed' as const));
  if (went === 'failed') await rows(sql`update settings set value = value - 'told' where key = 'voices' returning key`);
  return went;
}
/** What somebody should look at, in words, as worries() in lib/box.ts. */
export const slow = (since: number | null, l: Lately): string[] => since === null ? [] : [`the live voices of the passengers have been late since ${clock(since)}: over the last 15 minutes ${Math.round((l.late || 0) * 100)}% of ${l.n} took more than ${SLOW / 1000} s or never came, and ${Math.round((l.broke || 0) * 100)}% broke off in the middle. They come from ElevenLabs${l.most ? `, where the account had up to ${l.held} requests at once of ${l.most}` : ''}`];
