import type { Voice } from '@/lib/talk/services';

const PATIENCE = 700; // milliseconds. By then it is mostly known whether a recorded word will do, and Claude's first word takes about a second
const SLOW = 2000; // milliseconds from the last word written until the first sound
let busy = 0; // lines to the voice service that are open now, in this copy of the web

/** A live voice that only takes a line at the service when there is something to say: `need` opens it, or the first word, or waiting for long. ElevenLabs lets an account have only so many at once, and lets the others wait.
 *  Until 1 January 2027 every answer held one from its first moment, a second before its first word, and so did those for which a recorded word was enough.
 *  counts: how many were open when one began, in fives, and how many of those were slow. */
export function patient(open: () => Voice, count: (what: string, n: number) => void, ms = PATIENCE): Voice & { need: () => void } {
  let line: Voice | undefined, shut = false, error: string | undefined, hear: Voice['onaudio'] = null, ended = 0, heard = false, group = '', free = () => {}, done = () => {};
  const over = new Promise<void>((ok) => (done = ok));
  const need = () => {
    clearTimeout(timer);
    if (line || shut) return;
    line = open();
    const from = Math.floor(busy++ / 5) * 5, one = line;
    group = `lines:${from}`;
    free = () => (busy--, (free = () => {}));
    count(group, 1);
    one.onaudio = (a) => {
      if (!heard && ended && performance.now() - ended > SLOW) count(group + ':slow', 1);
      heard = true;
      hear?.(a);
    };
    void one.over.then(() => {
      if (!heard && ended && !shut) count(group + ':silent', 1), (ended = 0);
      free(), done();
    });
  };
  const timer = setTimeout(need, ms);
  timer.unref();
  const begun = () => (need(), line);
  return {
    need, over,
    get onaudio() { return hear; },
    set onaudio(f) { hear = f; },
    get error() { return line?.error ?? error; },
    set error(e) { error = e; },
    get whole() { return !!line?.whole; },
    write: async (text) => void (await begun()?.write(text)),
    now: async () => void (await begun()?.now()),
    end: async () => { const one = begun(); ended = performance.now(); await one?.end(); },
    close: () => {
      if (!heard && ended && !shut && line && !line.whole && performance.now() - ended > SLOW) count(group + ':silent', 1);
      shut = true;
      clearTimeout(timer), free(), line?.close(), done();
    },
  };
}
