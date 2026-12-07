/*
 * First time and later, without a screen: when the idle hint comes, when it stops for good, and how a scene plays on
 * arrival. The numbers are data/shell/shell.json `timing`, by help level (a player's hints: "more", the default, or
 * "less"), so they can be tuned without code.
 *
 *   hintAt(quietMs, T, { help, story? }) -> null | "glow" | "hand"
 *       the idle hint after this long with no touch: the next thing glows; later a drawn hand taps it (never, with
 *       fewer hints); story: inside a story scene the glow comes sooner
 *   hintLive(shows, wins, T) -> boolean      a screen's hint still comes: it has shown fewer than hintShows times, and
 *       the player has not yet done the thing unprompted hintWins times
 *   arrivalOf(times, T) -> "full" | "half" | "sting"     a scene on arrival, by how often this player has seen it
 *   (how often: the store counts it, js/shell/store.rules.js mark and times)
 */
const helpOf = (T, help) => T[help === "less" ? "less" : "more"];

export function hintAt(quietMs, T, { help = "more", story = false } = {}) {
  const H = helpOf(T, help);
  const glow = story ? H.storyGlowMs : H.glowMs;
  if (H.handMs != null && quietMs >= glow + H.handMs) return "hand";
  return quietMs >= glow ? "glow" : null;
}

export const hintLive = (shows, wins, T) => shows < T.hintShows && wins < T.hintWins;

export function arrivalOf(times, T) {
  if (times < T.arrival.fullTimes) return "full";
  return times < T.arrival.fullTimes + T.arrival.halfTimes ? "half" : "sting";
}
