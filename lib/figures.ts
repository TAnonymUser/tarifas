// What a package of adverts has brought, in words. The same ones for the admin and for the advertiser, who will talk about it with each other. Everybody who is counted is a player, and a link is counted by how often it was opened: so a number is the same wherever it stands.
import type { Results } from './results';

export type Figure = [n: number, what: string];
export type Place = { is: 'radio' | 'guests' | 'posters'; title: string; figures: Figure[]; note?: string };

const of = (n: number, one: string, many: string): Figure => [n, n === 1 ? one : many], opened = (n: number) => of(n, 'φορά άνοιξε ο σύνδεσμος', 'φορές άνοιξε ο σύνδεσμος');
const HANG: Record<Results['state'], string> = { wait: 'στάσεις θα έχουν τις αφίσες', runs: 'στάσεις έχουν τώρα τις αφίσες', off: 'στάσεις είναι για τις αφίσες', over: 'στάσεις είχαν τις αφίσες' };

/** The three places where somebody can meet it. */
export function places({ state, link, radio, guests, posters }: Results): Place[] {
  return [
    { is: 'radio', title: 'Ραδιόφωνο', figures: [of(radio.people, 'παίκτης άκουσε το σποτ', 'παίκτες άκουσαν το σποτ'), of(radio.heard, 'φορά ακούστηκε συνολικά', 'φορές ακούστηκε συνολικά'), ...(radio.spots.some((s) => s.link || s.opened) ? [opened(radio.opened)] : [])], note: 'Μετράμε μόνο όσους το άκουσαν ολόκληρο. Ο ίδιος παίκτης μπορεί να το ακούσει πολλές φορές.' },
    { is: 'guests', title: 'Ειδικός επιβάτης', figures: [of(guests.people, 'παίκτης τον πήρε στο ταξί του', 'παίκτες τον πήραν στο ταξί τους'), of(guests.list.reduce((n, g) => n + g.done, 0), 'τον πήγε ως τον προορισμό του', 'τον πήγαν ως τον προορισμό του'), ...(link || guests.opened ? [opened(guests.opened)] : [])], note: 'Μπαίνει μία φορά στο ταξί κάθε παίκτη.' },
    { is: 'posters', title: 'Στάσεις λεωφορείων', figures: posters.shelters ? [[posters.shelters, HANG[state]], [posters.percent!, '% όλων των στάσεων']] : [], note: posters.shelters ? 'Πόσοι είδαν τις αφίσες δεν το μετράμε.' : 'Οι αφίσες παίρνουν σειρά με τις άλλες στις στάσεις. Πόσοι τις είδαν δεν το μετράμε.' },
  ];
}
/** Over the days, in the order of their columns: how many times each. */
export const DAILY = { heard: 'Ακούστηκε το σποτ', met: 'Μπήκε ο επιβάτης', opened: 'Άνοιξε ο σύνδεσμος' } as const;
