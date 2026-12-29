// Whoever shows the game live on Twitch: a link to all of them, on the first page (ui/menu.js) and in the queue (ui/door.js), only while there is at least one. The server knows (app/live/twitch.ts).
export const STREAMS = 'https://www.twitch.tv/directory/category/tarifas';
/** The link, hidden until somebody streams. In a tab of its own, so that nobody loses the page, or their place. more: what stands under it, in HTML. says: in fewer words, where there is little room. */
export const watch = (more = '', says = 'Δείτε live στο Twitch') => `<a class="tv" href="${STREAMS}" target="_blank" rel="noopener" hidden><b>${says}</b>${more}</a>`;
