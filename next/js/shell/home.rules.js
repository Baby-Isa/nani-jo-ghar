/*
 * What home and the map show for a player, without a screen: where they are in their day, which one thing is the
 * screen's "go", what is reachable yet, and each place's state. The views (and each theme's own arrangement) only draw
 * what these say.
 *
 *   homeState(player, days) -> { light, day, next, last, main, shelf, purse }
 *       last: the last day finished, { id, n, place }, or null (so "today is done" can be shown)
 *       light: "morning" | "afternoon" | "evening"
 *       day: today's day, if one can be played: { id, n, sky, place, waiting, stages: [{ kind, done, now }] }
 *            waiting: nothing of it is done yet; else null, and next is the day still to come (shown pale), or null
 *       main: the one thing that is the screen's go: "door" while a day waits or is half done; then "purse" until
 *            something has been bought; then "map"
 *       shelf: a book is on the shelf (the library is reachable)      purse: pocket money has been paid once
 *   mapState(player, places, days) -> [{ ...place, open, bell }]      bell: today's story goes there
 */
import { today, lightOf } from "./day.rules.js";
import { isOpen } from "./unlocks.rules.js";
import { times } from "./store.rules.js";

export function homeState(player, days) {
  const now = today(player, days);
  const paid = times(player, "paid") > 0;
  const day = now.day
    ? {
        id: now.day.id,
        n: now.day.n,
        sky: now.day.sky,
        place: now.day.place,
        waiting: now.at === 0,
        stages: now.stages.map((s, i) => ({ kind: s.stage, done: i < now.at, now: i === now.at })),
      }
    : null;
  const book = player.books[player.books.length - 1];
  const done = book && days.find((d) => d.id === book.day);
  const last = done ? { id: done.id, n: done.n, place: done.place } : null;
  const main = day ? "door" : paid && !player.owned.length ? "purse" : "map";
  return { light: lightOf(player, days), day, next: now.day ? null : now.next, last, main, shelf: player.books.length > 0, purse: paid };
}

export function mapState(player, places, days) {
  const now = today(player, days);
  return places.map((place) => ({ ...place, open: isOpen(player, place), bell: !!now.day && now.day.place === place.id }));
}
