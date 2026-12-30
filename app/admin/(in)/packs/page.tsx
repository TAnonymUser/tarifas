import type { Metadata } from 'next';
import { requireReader } from '@/lib/admin';
import { adverts, type Ad } from '@/lib/ads';
import { built } from '@/lib/city';
import { allPacks, called, KEPT, sponsored, typed, type Pack } from '@/lib/packs';
import { radioAdverts, type RadioAd } from '@/lib/radio';
import { results, type Results } from '@/lib/results';
import { state, type State } from '@/lib/runs';
import { SITE } from '@/lib/site';
import { SIGNS } from '@/src/cities/signs.js';
import { dropPack, renewPack } from '../../actions';
import { Switch as Hang, Upload as Poster } from '../ads/forms';
import { Fresh } from '../city/forms';
import { Copy } from '../codes/forms';
import { Head } from '../head';
import { Only } from '../only';
import { Listen, Switch as Air, Upload as Spot } from '../radio/forms';
import { Sure } from '../stories/sure';
import type { Towns } from '../updates/forms';
import { Move, Pick, Settings, Turn } from './forms';

export const metadata: Metadata = { title: 'Πακέτα διαφημίσεων' };

const n = (v: number) => v.toLocaleString('el'), when = (t: number) => new Date(t).toLocaleString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
const PILL: Record<State, [string, string]> = { off: ['pill off', 'Σβηστό'], wait: ['pill pass', 'Περιμένει'], runs: ['pill', 'Παίζει'], over: ['pill off', 'Τελείωσε'] };
type All = { posters: Ad[]; spots: RadioAd[]; towns: Towns };

function One({ p, r, all: { posters, spots, towns }, admin }: { p: Pack; r: Results; all: All; admin: boolean }) {
  const mine = posters.filter((a) => a.pack?.id === p.id), airs = spots.filter((a) => a.pack?.id === p.id), is = state(p), known = sponsored(), page = `${SITE}/apotelesmata/${p.key}`;
  return (
    <section id={p.id} className="pack">
      <header><h2>{p.name}</h2><span className={PILL[is][0]}>{PILL[is][1]}</span><Turn id={p.id} what="on" on={p.on} name={`Παίζει: ${p.name}`} /></header>
      <p className="soft">{p.starts ? `Από ${when(p.starts)}` : 'Από τη στιγμή που ανάβει'}{p.ends ? ` ως ${when(p.ends)}` : ', χωρίς τέλος'}. {p.share ? `Οι αφίσες του έχουν μαζί το ${p.share}% των στάσεων.` : 'Οι αφίσες του παίρνουν σειρά με τις άλλες.'}</p>
      <div className="wide table"><table>
        <thead><tr><th>Ως τώρα</th><th className="n">Φορές</th><th className="n">Παίκτες</th><th className="n">Άνοιξαν τον σύνδεσμο</th></tr></thead>
        <tbody>
          <tr><td>Άκουσαν ολόκληρο σποτ</td><td className="n">{n(r.radio.heard)}</td><td className="n">{n(r.radio.people)}</td><td className="n">{n(r.radio.openers)}</td></tr>
          <tr><td>Συνάντησαν ειδικό επιβάτη</td><td className="n">{n(r.guests.met)}</td><td className="n">{n(r.guests.people)}</td><td className="n">{n(r.guests.openers)}</td></tr>
        </tbody>
      </table></div>
      {admin && <div className="link"><b>Σελίδα του διαφημιστή</b><Turn id={p.id} what="shared" on={p.shared} name={`Ανοίγει η σελίδα: ${p.name}`} />
        {p.shared ? <><Copy text={page}>Αντιγράψτε τον σύνδεσμο</Copy><a className="plain" href={page} target="_blank" rel="noopener">Δείτε την</a></> : <span className="soft">κλειστή</span>}
        <form action={renewPack}><input type="hidden" name="id" value={p.id} /><Sure ask="Ο τωρινός σύνδεσμος θα πάψει να ανοίγει, όπου κι αν έχει σταλεί. Να γίνει άλλος;">Άλλος σύνδεσμος</Sure></form>
      </div>}

      <h3>Σποτ στο ραδιόφωνο <span className="soft">ένα σε κάθε διάλειμμα, με τη σειρά</span></h3>
      {airs.length > 0 ? <ul className="list">{airs.map((a) => (
        <li key={a.id} className={'item' + (a.on ? '' : ' off')}>
          <div><p className="q">{a.name}</p><p className="soft small">{a.secs.toLocaleString('el', { maximumFractionDigits: 1 })} δευτερόλεπτα. Ακούστηκε ολόκληρο {n(a.heard)} φορές, ο σύνδεσμος άνοιξε {n(a.opened)}.</p></div>
          <div className="act"><Listen hash={a.hash} gain={a.gain} /><Only><Move what="radio" id={a.id}>Βγάλτε το</Move></Only><Air id={a.id} name={a.name} on={a.on} /></div>
        </li>))}</ul> : <p className="soft">Κανένα ακόμα.</p>}

      <h3>Αφίσες στις στάσεις <span className="soft">μοιράζονται τις στάσεις του και αλλάζουν θέση κάθε ώρα</span></h3>
      {mine.length > 0 ? <ul className="ads">{mine.map((a) => (
        <li key={a.id} className={a.on ? undefined : 'off'}><img className="panel" src={`/posters/${a.hash}`} alt={a.name} loading="lazy" /><Hang id={a.id} name={a.name} on={a.on} /><Only><Move what="poster" id={a.id}>Βγάλτε την</Move></Only></li>))}</ul> : <p className="soft">Καμία ακόμα.</p>}

      <h3>Ειδικοί επιβάτες <span className="soft">μία φορά σε κάθε παίκτη, ποτέ στην πρώτη κούρσα</span></h3>
      {p.guests.length > 0 ? <ul className="list">{p.guests.map((g) => (
        <li key={g} className="item"><p className="q">{called(g)}{!known.some((k) => k.id === g) && <span className="soft small"> δεν υπάρχει πια στον κώδικα</span>}</p><div className="act"><Only><Move what="guest" id={g}>Βγάλτε τον</Move></Only></div></li>))}</ul>
        : <p className="soft">Κανένας. {known.length ? '' : 'Γράφονται στον κώδικα, και μετά φαίνονται εδώ.'}</p>}

      <Only>
        <details>
          <summary>Βάλτε κάτι μέσα</summary>
          <div className="two">
            <div><Spot towns={towns} pack={p.id} /><Pick what="radio" pack={p.id} label="Ή ένα σποτ που υπάρχει" from={spots.filter((a) => !a.pack).map(({ id, name }) => ({ id, name }))} /></div>
            <div><Poster pack={p.id} /><Pick what="poster" pack={p.id} label="Ή μια αφίσα που υπάρχει" from={posters.filter((a) => a.hash && !a.pack).map(({ id, name }) => ({ id, name }))} />
              <Pick what="guest" pack={p.id} label="Ειδικός επιβάτης" from={known.filter((g) => !p.guests.includes(g.id))} /></div>
          </div>
        </details>
        <details>
          <summary>Αλλάξτε τις ρυθμίσεις</summary>
          <Settings key={JSON.stringify([p.name, p.link, p.small, p.adults, p.starts, p.ends, p.share])} passengers={known.length > 0} pack={{ id: p.id, name: p.name, link: p.link, small: p.small, adults: p.adults, starts: p.starts ? typed(p.starts) : '', ends: p.ends ? typed(p.ends) : '', share: p.share }} />
          <form action={dropPack}><input type="hidden" name="id" value={p.id} /><Sure ask={`Να σβηστεί το πακέτο «${p.name}»; Οι αφίσες και τα σποτ μένουν, σβηστά. Η σελίδα του διαφημιστή και όσα μετρήθηκαν για τους επιβάτες χάνονται.`}>Σβήστε το</Sure></form>
        </details>
      </Only>
    </section>
  );
}

export default async function Page() {
  const { role } = await requireReader(), [packs, posters, spots] = await Promise.all([allPacks(), adverts(), radioAdverts()]), sums = await Promise.all(packs.map(results));
  const all = { posters, spots, towns: built().map((id) => ({ id, is: SIGNS[id].is })) };
  return (
    <>
      <Head title="Περιεχόμενο" />
      <p className="soft" style={{ maxWidth: '86ch' }}>Όλα ενός διαφημιστή μαζί: σποτ, αφίσες και ειδικοί επιβάτες. Αρχίζουν και τελειώνουν μόνα τους, και από κάθε είδος μπορεί να έχει πολλά, που εναλλάσσονται. Τα σποτ και οι αφίσες έξω από πακέτα μένουν όπως είναι.</p>
      {packs.map((p, i) => <One key={p.id} p={p} r={sums[i]} all={all} admin={role === 'admin'} />)}
      {packs.length < KEPT && <Only><div className="forms"><Settings passengers={sponsored().length > 0} /></div></Only>}
      <Fresh />
    </>
  );
}
