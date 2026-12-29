// How much trouble there is on a channel of the wireless right now, as the colour of its line on the board (live.tsx): none without a strike, yellow with one, red with several.
export const WHILE = 5 * 60e3; // milliseconds after which a strike no longer colours anything
const RED = 3; // so many at once are red
/** When those of the last minutes were said, by city and channel, as «athens 2». strikes: as wireless() in lib/moderate.ts gives them, which both pages ask anyway. Not those that do not count, or that an admin has taken back. */
export function recent(strikes: { city: string; channel: number; at: number; counts: boolean }[], now: number) {
  const by: Record<string, number[]> = {};
  for (const s of strikes) if (s.counts && now - s.at < WHILE) (by[`${s.city} ${s.channel}`] ??= []).push(s.at);
  return by;
}
/** The strikes, by when each was said, the last ones as 1 and those from almost WHILE ago as nearly 0, so that the colour fades away by itself. */
export const heat = (strikes: number[], now: number) => strikes.reduce((sum, at) => sum + Math.min(1, Math.max(0, 1 - (now - at) / WHILE)), 0);
/** yellow: how much of it lies on the usual grey, and red: how much of that is red. Both 0 to 1. */
export const tint = (h: number) => ({ yellow: Math.min(1, h), red: Math.min(1, Math.max(0, (h - 1) / (RED - 1))) });
