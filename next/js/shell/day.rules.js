/*
 * Story mode, "A day at Nani's", without a screen. A day is data (data/shell/days.json): an ordered list of stages: the
 * morning door, the day's adventures (games at a place), the evening book. A stage that is not built is passed over; a
 * day that is not playable is not open yet, and the days after it wait behind it. A finished day's book goes on the
 * library's shelf and stays there.
 *
 *   built(stage) -> boolean                 a door and a book always are; a game's stage when its game is; nothing else yet
 *   stagesOf(day) -> the day's built stages, in order
 *   opens(day) -> boolean                   the day can be played: it is marked playable and has a built adventure
 *   today(player, days) -> { day, stages, at, stage } | { day: null, next }
 *       the first day not finished, if it can be played: its built stages, how many are done (at) and the stage now;
 *       else no day (every open day is done): next is the first day still to come, or null
 *   lightOf(player, days) -> "morning" | "afternoon" | "evening"     where the player is in their day, for the room's light
 *   stageDone(player, dayId, { words? }) -> player      the stage now is finished; the words met in it join the day's
 *   closeDay(player, day, on) -> player     the day is finished: its book goes on the shelf, with the words met and the date
 *   bookOf(player, dayId) -> the day's book on the shelf, or null
 *   opener(place, days) -> the day that opens a place, or null (open from the start)
 */
export const built = (stage) => stage.stage === "door" || stage.stage === "book" || (stage.stage === "game" && stage.built === true);

export const stagesOf = (day) => day.stages.filter(built);

export const opens = (day) => !!day.playable && stagesOf(day).some((s) => s.stage === "game");

const record = (player, dayId) => ({ at: 0, done: false, words: [], ...(player.days[dayId] || {}) });

export function today(player, days) {
  const day = days.find((d) => !record(player, d.id).done);
  if (!day || !opens(day)) return { day: null, next: day || null };
  const stages = stagesOf(day);
  const at = Math.min(record(player, day.id).at, stages.length - 1);
  return { day, stages, at, stage: stages[at] };
}

export function lightOf(player, days) {
  const now = today(player, days);
  if (!now.day) return player.books.length ? "evening" : "morning";
  return now.at === 0 ? "morning" : "afternoon";
}

const merged = (a, b) => a.concat(b.filter((w) => !a.includes(w)));

export function stageDone(player, dayId, { words = [] } = {}) {
  const r = record(player, dayId);
  return { ...player, days: { ...player.days, [dayId]: { ...r, at: r.at + 1, words: merged(r.words, words) } } };
}

export function closeDay(player, day, on) {
  const r = record(player, day.id);
  if (r.done) return player;
  return {
    ...player,
    days: { ...player.days, [day.id]: { ...r, done: true, on } },
    books: player.books.concat({ day: day.id, n: day.n, on, words: r.words }),
  };
}

export const bookOf = (player, dayId) => player.books.find((b) => b.day === dayId) || null;

export const opener = (place, days) => (place.opens ? days.find((d) => d.n === place.opens) || null : null);
