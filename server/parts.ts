// What the main thread of the city spends its time on, for lib/box.ts, which notes the longest standstill of every minute: Node's memory and the processors alone did not explain those of 300 to 800 ms (29 Dec 2026).
import { performance } from 'node:perf_hooks';

let parts: Record<string, number> = {}; // since `lately` was last asked
/** That has taken all the time since `from`. */
export const spent = (what: string, from: number) => void (parts[what] = (parts[what] || 0) + performance.now() - from);
/** The same for all that f does. */
export const timed = <A extends unknown[]>(what: string, f: (...a: A) => void) => (...a: A) => {
  const from = performance.now();
  try { f(...a); } finally { spent(what, from); }
};
/** What it did, or waited for (threads), since this was last asked, in milliseconds. */
export const lately = () => {
  const was = parts;
  parts = {};
  return Object.fromEntries(Object.entries(was).filter(([, ms]) => ms >= 20).map(([k, ms]) => [k, Math.round(ms)]));
};
