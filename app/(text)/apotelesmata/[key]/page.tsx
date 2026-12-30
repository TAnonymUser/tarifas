import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { maybeDb } from '@/lib/db';
import { behind, type Results } from '@/lib/results';
import { Fresh } from './fresh';

// What an advertiser sees of their package, at the address that they were given. What may stand here is said in lib/results.ts.
export const metadata: Metadata = { title: 'Αποτελέσματα διαφήμισης στο Ταρίφας', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const num = (n: number) => n.toLocaleString('el'), athens = { timeZone: 'Europe/Athens' } as const, players = (n: number) => (n === 1 ? '1 παίκτης' : `${num(n)} παίκτες`);
const when = (t: number) => new Date(t).toLocaleString('el', { ...athens, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false });
const weekday = (d: string) => new Date(d + 'T12:00Z').toLocaleDateString('el', { weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'UTC' });

function status({ state, starts, ends }: Results) {
  if (state === 'wait') return `Αρχίζει ${when(starts!)}${ends ? ` και τελειώνει ${when(ends)}` : ''}.`;
  if (state === 'over') return `Τελείωσε ${when(ends!)}.`;
  if (state === 'off') return 'Δεν παίζει αυτή τη στιγμή.';
  return `Παίζει τώρα${ends ? `, ως ${when(ends)}` : ''}.`;
}
function Days({ days, met }: { days: Results['days']; met: boolean }) {
  const top = Math.max(1, ...days.map((d) => d.heard));
  return (
    <>
      <h2>Ανά ημέρα</h2>
      <table className="bars days">
        <thead><tr><td /><td /><td>Ακροάσεις</td>{met && <td>Επιβάτης</td>}<td>Κλικ</td></tr></thead>
        <tbody>{days.map((d) => <tr key={d.day}><th scope="row">{weekday(d.day)}</th><td><i style={{ width: `${(d.heard / top) * 100}%` }} /></td><td>{num(d.heard)}</td>{met && <td>{num(d.met)}</td>}<td>{num(d.opened)}</td></tr>)}</tbody>
      </table>
    </>
  );
}

export default async function Page({ params }: PageProps<'/apotelesmata/[key]'>) {
  await connection();
  const { key } = await params, r = (await maybeDb()) && (await behind(key));
  if (!r) notFound();
  const { radio, guests, posters, days } = r, riders = guests.list.length > 0;
  return (
    <main>
      <h1>{r.name}</h1>
      <p>Η διαφήμισή σας στο Ταρίφας. {status(r)}</p>
      <dl className="sums">
        {riders && <div><dt>συνάντησαν τον επιβάτη</dt><dd>{num(guests.people)}</dd></div>}
        {radio.spots.length > 0 && <div><dt>άκουσαν ολόκληρο σποτ</dt><dd>{num(radio.people)}</dd></div>}
        <div><dt>κλικ στον σύνδεσμο</dt><dd>{num(radio.opened + guests.opened)}</dd></div>
      </dl>
      {riders && <>
        <h2>Ειδικός επιβάτης</h2>
        <table>
          <thead><tr><td /><td>Παίκτες</td><td>Ως το τέλος</td>{r.link && <td>Κλικ</td>}</tr></thead>
          <tbody>{guests.list.map((g) => <tr key={g.name}><th scope="row">{g.name}</th><td>{num(g.people)}</td><td>{num(g.done)}</td>{r.link && <td>{num(g.opened)}</td>}</tr>)}</tbody>
        </table>
        <p className="small">Παίκτες: σε πόσους μπήκε στο ταξί, μία φορά στον καθένα. Ως το τέλος: οι κούρσες που ολοκληρώθηκαν.{r.link && guests.openers > 0 && ` Τον σύνδεσμο άνοιξαν ${players(guests.openers)}.`}</p>
      </>}
      {radio.spots.length > 0 && <>
        <h2>Ραδιόφωνο</h2>
        <table className="narrow">
          <thead><tr><td /><td>Μεταδόσεις</td><td>Ακροάσεις</td><td>Παίκτες</td><td>Κλικ</td></tr></thead>
          <tbody>{radio.spots.map((s, i) => <tr key={i}><th scope="row">{s.name}</th><td>{num(s.times)}</td><td>{num(s.heard)}</td><td>{num(s.people)}</td><td>{s.link ? num(s.opened) : '–'}</td></tr>)}</tbody>
        </table>
        <p className="small">Μετράμε μόνο ολόκληρες ακροάσεις. Κάθε πόλη έχει δικά της διαλείμματα, γι’ αυτό οι μεταδόσεις είναι από όλες μαζί.{radio.openers > 0 && ` Τον σύνδεσμο άνοιξαν ${players(radio.openers)}.`}</p>
      </>}
      {days.length > 0 && <Days days={days} met={riders} />}
      {posters.pictures.length > 0 && <>
        <h2>Στάσεις λεωφορείων</h2>
        <p>{posters.shelters ? `${r.state === 'runs' ? 'Βρίσκεστε' : 'Το πακέτο έχει θέση'} σε ${num(posters.shelters)} στάσεις, το ${posters.percent}% όλων.` : 'Οι αφίσες σας παίρνουν σειρά με τις άλλες στις στάσεις.'} Πόσοι τις είδαν δεν το μετράμε.</p>
        <div className="posters">{posters.pictures.map((a) => <img key={a.hash} src={`/posters/${a.hash}`} width={512} height={789} alt={a.name} />)}</div>
      </>}
      <p className="small">Ενημερώθηκε στις {new Date(r.at).toLocaleTimeString('el', { ...athens, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })} και ανανεώνεται μόνη της. Όποιος έχει τον σύνδεσμο αυτής της σελίδας τη βλέπει.</p>
      <Fresh />
    </main>
  );
}
